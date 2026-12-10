// Korant Online yetkili oyun sunucusu (V51). İstemci (oyun-son/js/api.js uzak kip) hiçbir sonucu kendisi hesaplamaz;
// her işlem buradan shared/world.js dispatch ile, çevrimdışı deneme kipindeki AYNI kurallarla uygulanır.
// Çalıştırma:  node sunucu/sunucu.mjs                       → bellek+dosya deposu (sunucu/veri/dunya.json), port 8080
//              DATABASE_URL=postgres://… node sunucu/sunucu.mjs → PostgreSQL (çoklu sunucu: aynı veritabanına birden çok örnek)
// Ortam: PORT, DATABASE_URL, DD_FILE, DD_YEREL=1 (index değiştirilmez: yerel kayıtlı derleme), DD_BUILD (derleme kimliği; boşsa oyun dosyalarının özeti), DD_BOTS=0|1 (yapay dünya),
//        DD_STATIC=0 (yalnız API), DD_SWEEP_MS (ortak oda süpürme aralığı).
//        DD_KOR=0: ZAYIF KİP — savaş istemcinin hamle listesiyle doğrulanır (tohum istemcide; kazanan dizi aranabilir). Yalnız eski istemciyle
//        geçiş dönemi içindir; varsayılan (1) sunucu otoriteli kör tohumdur. DD_BOTS=1 (varsayılan) yapay pazarı da açar (bkz. world.js BOT_MARKET).
// Yanıt kodları: oyun kuralı reddi 200 + {ok:false, code} (olağan akış; konsolu kirletmez) · kimlik 401 · oturum/sürüm kilidi 409 · protokol 400/404/405/413 · fren 429 · beklenmeyen 500.
// Gerçek ödeme KAPALI: /api/pay/* her zaman 'pay-off' döner. Geliştirici işlemleri (dev.*) sunucuda KAPALI (env.dev=false).
import http from 'node:http'; import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { dispatch, sweepCoop } from '../oyun-son/shared/world.js';
import { charOp, charCurrent, charList, CHAR_ACTIONS } from '../oyun-son/shared/account.js';
import { GameError } from '../oyun-son/shared/util.js';
import { publicState } from '../oyun-son/shared/guard.js';
import { nufusStatus, nufusView } from '../oyun-son/shared/nufus.js';
import * as AUTH from './auth.mjs';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'oyun-son');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.glb': 'model/gltf-binary' };
const BODY_MAX = 64 * 1024;
const SIKISTIR = new Set(['.js', '.mjs', '.css', '.html', '.json', '.svg', '.txt']);
const SK = new Map(); // anahtar: yol|kodlama → { m: mtimeMs, b: Buffer }
function sikistir(f, st, enc) {
  const k = f + '|' + enc, c = SK.get(k); if (c && c.m === st.mtimeMs) return c.b;
  const raw = fs.readFileSync(f);
  const b = enc === 'br' ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw.length } }) : zlib.gzipSync(raw, { level: 9 });
  SK.set(k, { m: st.mtimeMs, b }); return b;
}

// Derleme kimliği: istemciye giden etkin kodun özeti — oyun kuralları (shared/), arayüz ve üretilmiş paketler (js/, css/ → pk-*.js,
// pk-stil-*.css dahil) ve giriş sayfası. Değişince açık sekmeler 'stale' kilidi alır. (Eskiden yalnız shared/ karılıyordu: yalnız arayüz
// ya da paket değişen bir yayında açık sekmeler eski kodla kalıyordu.) Kaynak dışı klasör (_tasarim) ve ikili varlıklar katılmaz.
export function buildId(root = KOK) {
  const h = crypto.createHash('sha256');
  const gez = (d, on) => { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) { const p = path.join(d, e.name); if (e.isDirectory()) gez(p, on + e.name + '/'); else if (/\.(js|css)$/.test(e.name)) h.update(on + e.name).update(fs.readFileSync(p)); } };
  for (const k of ['shared', 'js', 'css']) gez(path.join(root, k), k + '/');
  const ix = path.join(root, 'index.html'); if (fs.existsSync(ix)) h.update('index.html').update(fs.readFileSync(ix));
  return h.digest('hex').slice(0, 12);
}

export async function makeStore(opts = {}) {
  const url = opts.databaseUrl ?? process.env.DATABASE_URL;
  if (url) { const { PgStore } = await import('./store-pg.mjs'); return new PgStore(url).init(); }
  const { FileStore } = await import('./store-file.mjs');
  return new FileStore(opts.file || process.env.DD_FILE || path.join(path.dirname(fileURLToPath(import.meta.url)), 'veri', 'dunya.json')).init();
}

export function createServer(store, opts = {}) {
  const BUILD = opts.build || process.env.DD_BUILD || buildId();
  const BOTS = (opts.bots ?? process.env.DD_BOTS ?? '1') !== '0' && opts.bots !== false;
  const STATIC = (opts.static ?? process.env.DD_STATIC ?? '1') !== '0' && opts.static !== false;
  const clock = opts.now || Date.now;
  const rand = () => crypto.randomInt(0, 2 ** 32) / 2 ** 32;
  // kor: sunucu otoriteli savaş (hamle başına battle.act + kör tohum); DD_KOR=0 yalnız eski istemciyle geçiş dönemi içindir
  const KOR = String(opts.kor ?? process.env.DD_KOR ?? '1') !== '0', nonce = () => crypto.randomInt(0, 4294967296);
  const envOf = (req, extra = {}) => ({ now: clock(), rand, dev: false, bots: BOTS, guard: true, kor: KOR, nonce, rules: BUILD, build: BUILD, cbuild: req.headers['x-dd-build'] || '', sid: String(req.headers['x-dd-session'] || '').slice(0, 40) || '', ...extra });
  // Sayfa (index.html = paketli yayın; kaynak.html = geliştirme kaynakları, docs/fable/PERFORMANS.md): değişim zamanına göre bellekte;
  // sunucuya bağlı derlemede DD_LOCAL false yapılır. ETag (içerik özeti) ile koşullu istek 304 döner.
  const sayfalar = new Map(); // ad → { m, ham, br, gz, etag }
  // DD_YEREL=1: index.html olduğu gibi (çevrimdışı/yerel kayıtlı derleme) — yalnız sıkıştırmalı statik barındırma ve ölçüm için
  const YEREL = (opts.yerel ?? process.env.DD_YEREL ?? '0') === '1' || opts.yerel === true;
  const sayfa = ad => { const f = path.join(KOK, ad), m = fs.statSync(f).mtimeMs; let c = sayfalar.get(ad);
    if (!c || c.m !== m) { const s = fs.readFileSync(f, 'utf8'), ham = Buffer.from(YEREL ? s : s.replace('window.DD_LOCAL = true;', 'window.DD_LOCAL = false;'));
      c = { m, ham, etag: '"' + crypto.createHash('sha256').update(ham).digest('hex').slice(0, 20) + '"' }; sayfalar.set(ad, c); }
    return c; };
  const send = (res, status, obj, hdr = {}) => { const b = JSON.stringify(obj); res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(b), ...SEC, ...hdr }); res.end(b); };
  const SEC = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY', 'Cross-Origin-Opener-Policy': 'same-origin' };
  // B-25: 64 KB üstü gövde → 413 yanıtı (bağlantı hemen kesilmez; fazlası BODY_DRAIN'e dek okunup atılır, yanıttan sonra bağlantı kapanır).
  // BODY_DRAIN'i (1 MB) aşan ya da öyle bildirilen gövdede bağlantı kesilir (bant genişliği israfı yok).
  const BODY_DRAIN = 1024 * 1024, tooBig = () => Object.assign(new GameError('too-large', 'İstek çok büyük.'), { status: 413, close: true });
  const body = req => new Promise((ok, no) => {
    let n = 0, big = false; const parts = [];
    if (+req.headers['content-length'] > BODY_DRAIN) { no(tooBig()); req.on('data', () => {}); setTimeout(() => req.destroy(), 2000).unref(); return; }
    req.on('data', c => { n += c.length; if (n > BODY_DRAIN) { no(tooBig()); req.destroy(); } else if (n > BODY_MAX) { big = true; parts.length = 0; } else parts.push(c); });
    req.on('end', () => { if (big) return no(tooBig()); if (!n) return ok({}); try { const j = JSON.parse(Buffer.concat(parts).toString('utf8')); ok(j && typeof j === 'object' && !Array.isArray(j) ? j : {}); } catch { no(Object.assign(new GameError('bad-json', 'Geçersiz istek.'), { status: 400 })); } });
    req.on('error', no);
  });
  const bearer = req => { const a = req.headers.authorization || ''; return a.startsWith('Bearer ') ? a.slice(7) : ''; };
  // İstemci adresi: X-Forwarded-For yalnız güvenilen ters vekil arkasında (DD_PROXY=1) ve EN SAĞDAKİ kayıttan okunur
  // (vekilin kendi eklediği değer). Aksi hâlde başlık istemci tarafından serbestçe yazılabildiği için frenler aşılırdı.
  const PROXY = (opts.proxy ?? process.env.DD_PROXY ?? '0') === '1' || opts.proxy === true;
  const ipOf = req => { const x = PROXY ? String(req.headers['x-forwarded-for'] || '').split(',').map(v => v.trim()).filter(Boolean).pop() : ''; return x || String(req.socket.remoteAddress || ''); };
  // İstek freni (jeton kovası; adres başına): API saniyede API_RPS, patlama API_BURST. Aşan istek 429 alır.
  const API_RPS = +(opts.apiRps ?? process.env.DD_API_RPS ?? 25), API_BURST = +(opts.apiBurst ?? process.env.DD_API_BURST ?? 80), kova = new Map();
  const fren = req => { if (!(API_RPS > 0)) return; const k = ipOf(req), t = Date.now(), b = kova.get(k) || { n: API_BURST, t }; b.n = Math.min(API_BURST, b.n + (t - b.t) / 1000 * API_RPS); b.t = t; if (kova.size > 100000) kova.clear(); kova.set(k, b); if (b.n < 1) throw Object.assign(new GameError('rate', 'Çok hızlı istek. Biraz yavaşla.'), { status: 429 }); b.n -= 1; };
  async function need(req) { const s = await AUTH.session(store, bearer(req), clock()); if (!s) throw Object.assign(new GameError('auth', 'Oturumun sona erdi. Yeniden giriş yap.'), { status: 401 }); return s; }
  // Seçili karakterle oturumu devral (açılış / karakter seçimi): ping, env.claim → p.sess bu sekmeye geçer, yasak bilgisi gelir
  async function claim(req, s) { const pid = await charCurrent(store, s.key); if (pid == null) return null; return dispatch(store, pid, { type: 'ping' }, envOf(req, { claim: true })); }
  const out = (r, extra = {}) => ({ ok: true, result: r?.result ?? null, state: r?.state ? publicState(r.state) : null, time: clock(), dev: false, build: BUILD, ...extra });

  const API = {
    '/api/auth/register': async (req, j) => { const r = await AUTH.register(store, j, clock(), ipOf(req)); return { ok: true, token: r.token, user: r.user, build: BUILD, time: clock() }; },
    '/api/auth/login': async (req, j) => { const r = await AUTH.login(store, j, clock(), ipOf(req)); return { ok: true, token: r.token, user: r.user, build: BUILD, time: clock() }; },
    '/api/auth/logout': async req => { await AUTH.logout(store, bearer(req)); return { ok: true }; },
    '/api/auth/password': async (req, j) => { const s = await need(req); const r = await AUTH.changePassword(store, s, j, clock(), ipOf(req)); return { ok: true, token: r.token }; },
    '/api/me': async req => { const s = await need(req); const r = await claim(req, s); const chars = await charList(store, s.key); return out(r, { chars, user: s.user }); },
    '/api/char': async (req, j) => {
      const s = await need(req); const type = String(j.type || '');
      if (!CHAR_ACTIONS.includes(type)) throw Object.assign(new GameError('bad-action', 'Geçersiz işlem.'), { status: 400 });
      const { type: _, ...a } = j; const result = await charOp(store, s.key, type, a, envOf(req));
      const r = type === 'char.create' || type === 'char.select' ? await claim(req, s) : null;
      return { ...out(r), result };
    },
    '/api/act': async (req, j) => {
      const s = await need(req); const type = String(j.type || '');
      if (!type || type.startsWith('char.') || type.startsWith('dev.')) throw Object.assign(new GameError('bad-action', 'Geçersiz işlem.'), { status: 400 });
      const pid = await charCurrent(store, s.key); if (pid == null) throw Object.assign(new GameError('no-char', 'Önce bir karakter seç.'), { status: 400 });
      return out(await dispatch(store, pid, j, envOf(req, { acct: s.key }))); // acct: hesap düzeyi kurallar (promosyon kodu hesap başına bir kez)
    },
    '/api/nufus': async req => ({ ok: true, result: nufusView(await nufusStatus(store, envOf(req))) }),
  };
  // Fable güvenlik denetimi G-04: işleyicideki her beklenmeyen hata (bozuk mutlak URL, NUL baytlı yol …) yakalanır; yakalanmamış
  // söz reddi Node 22'de süreci kapatıyordu (kimliksiz tek istekle sunucu düşüyordu).
  const server = http.createServer((req, res) => { handle(req, res).catch(e => { console.error('[sunucu] beklenmeyen hata', e?.stack || e); try { if (!res.headersSent) send(res, 500, { ok: false, code: 'server', message: 'Sunucu hatası.' }); else res.destroy(); } catch { } }); });
  async function handle(req, res) {
    let u; try { u = new URL(req.url, 'http://x'); } catch { return send(res, 400, { ok: false, code: 'bad-url' }); }
    if (u.pathname.startsWith('/api/')) {
      try {
        if (req.method !== 'POST') throw Object.assign(new GameError('method', 'Yalnızca POST.'), { status: 405 });
        if (u.pathname.startsWith('/api/pay/')) return send(res, 403, { ok: false, code: 'pay-off', message: 'Bu sürümde satın alma yok; mağaza yakında açılıyor.' });
        fren(req);
        const h = API[u.pathname]; if (!h) throw Object.assign(new GameError('not-found', 'Bilinmeyen uç.'), { status: 404 });
        return send(res, 200, await h(req, await body(req)));
      } catch (e) {
        if (e instanceof GameError) return send(res, e.status || (e.block ? 409 : 200), { ok: false, code: e.code, message: e.message, ...(e.info ? { info: e.info } : {}), ...(e.block ? { block: e.block, time: clock() } : {}) }, e.close ? { Connection: 'close' } : {});
        console.error('[sunucu] beklenmeyen hata', u.pathname, e?.stack || e);
        return send(res, 500, { ok: false, code: 'server', message: 'Sunucu hatası.' });
      }
    }
    if (!STATIC || (req.method !== 'GET' && req.method !== 'HEAD')) return send(res, 404, { ok: false, code: 'not-found' });
    let rel; try { rel = decodeURIComponent(u.pathname); } catch { return send(res, 400, { ok: false }); }
    if (rel.includes('\0')) return send(res, 400, { ok: false });
    const ae = req.headers['accept-encoding'] || '';
    if (rel === '/' || rel === '/index.html' || rel === '/kaynak.html') {
      const c = sayfa(rel === '/kaynak.html' ? 'kaynak.html' : 'index.html');
      const kod = /\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gzip' : null;
      const b = kod === 'br' ? (c.br ??= zlib.brotliCompressSync(c.ham)) : kod === 'gzip' ? (c.gz ??= zlib.gzipSync(c.ham, { level: 9 })) : c.ham;
      const h = { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-cache', 'Vary': 'Accept-Encoding', 'ETag': c.etag, ...SEC };
      if (req.headers['if-none-match'] === c.etag) { res.writeHead(304, h); return res.end(); }
      res.writeHead(200, { ...h, 'Content-Length': b.length, ...(kod ? { 'Content-Encoding': kod } : {}) }); return res.end(req.method === 'HEAD' ? undefined : b); }
    const f = path.resolve(KOK, '.' + rel);
    if (!f.startsWith(KOK + path.sep) || /[\\/]_tasarim([\\/]|$)/.test(f) || /[\\/]\./.test(path.relative(KOK, f))) return send(res, 404, { ok: false, code: 'not-found' });
    fs.stat(f, (err, st) => {
      if (err || !st.isFile()) return send(res, 404, { ok: false, code: 'not-found' });
      // Önbellek (PERFORMANS.md): içerik karmalı paketler (pk-<ad>-<karma>.js/css) ve ?v=<karma> ile istenen dosyalar değişmez → 1 yıl;
      // sw.js her açılışta denetlenir; geri kalanı 5 dk taze, sonra ETag (boyut+değişim zamanı) ile koşullu istek (değişmediyse 304).
      const surumlu = /[\\/]pk-[a-z]+-[0-9a-f]{10}\.(js|css)$/.test(f) || /^[0-9a-f]{10}$/.test(u.searchParams.get('v') || '');
      const etag = `W/"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`;
      const ext = path.extname(f).toLowerCase(), hdr = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': /sw\.js$/.test(f) ? 'no-cache' : surumlu ? 'public, max-age=31536000, immutable' : 'public, max-age=300', 'ETag': etag, 'Vary': 'Accept-Encoding', ...SEC };
      if (req.headers['if-none-match'] === etag) { res.writeHead(304, hdr); return res.end(); }
      // F-013: metin türleri (JS, CSS, gömülü base64 paketleri) brotli/gzip ile; sıkıştırılmış hâl dosya+değişim zamanına göre bellekte saklanır
      const enc = SIKISTIR.has(ext) && st.size > 1024 ? (/\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gzip' : null) : null;
      if (enc) { const buf = sikistir(f, st, enc); res.writeHead(200, { ...hdr, 'Content-Encoding': enc, 'Content-Length': buf.length }); return res.end(req.method === 'HEAD' ? undefined : buf); }
      // Range (ses/video akışı, iOS Safari şartı): yalnız istenen bayt aralığı gönderilir
      const rg = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (rg && (rg[1] || rg[2])) {
        let a = rg[1] ? +rg[1] : Math.max(0, st.size - +rg[2]), b = rg[1] && rg[2] ? Math.min(+rg[2], st.size - 1) : st.size - 1;
        if (a > b || a >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}`, ...SEC }); return res.end(); }
        res.writeHead(206, { ...hdr, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1 });
        if (req.method === 'HEAD') return res.end();
        return fs.createReadStream(f, { start: a, end: b }).on('error', () => res.destroy()).pipe(res);
      }
      res.writeHead(200, { ...hdr, 'Accept-Ranges': 'bytes', 'Content-Length': st.size });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(f).on('error', () => res.destroy()).pipe(res);
    });
  }
  // Ortak oda (coop) süresi dolanları kapat: her sunucu örneği süpürür; iyimser sürüm denetimi çift işlemeyi önler
  const sweepMs = +(opts.sweepMs ?? process.env.DD_SWEEP_MS ?? 30000);
  const timer = sweepMs > 0 ? setInterval(() => { sweepCoop(store, { now: clock(), rand, bots: BOTS, dev: false }, 20).catch(e => console.error('[sunucu] süpürme', e?.message)); }, sweepMs) : null;
  timer?.unref?.();
  server.on('close', () => clearInterval(timer));
  server.build = BUILD;
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const store = await makeStore();
  const s = createServer(store); const port = +(process.env.PORT || 8080);
  s.listen(port, () => console.log(`[sunucu] Korant ${s.build} · ${process.env.DATABASE_URL ? 'PostgreSQL' : 'dosya deposu'} · http://localhost:${port}`));
  const kapat = async () => { s.close(); await store.close?.(); process.exit(0); };
  process.on('SIGINT', kapat); process.on('SIGTERM', kapat);
}
