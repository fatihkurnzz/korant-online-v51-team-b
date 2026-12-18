// Bu sürümde yerel kayıt etkin. Karakter listesi ACC, seçilen karakterin kaydı S içindedir.
// Uzak istemci çevrimiçi sürüm için korunur. Yerel kayıtlar sunucuya taşınmaz.
import { applyFactionNames } from '../shared/content.js';
const params = new URLSearchParams(location.search);
import { LOCAL, K_TOKEN } from './api-temel.js'; // açılış ekranıyla ortak (api-temel.js)
export { LOCAL };
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } }, del: k => { try { localStorage.removeItem(k); } catch { } } };

export let S = null;      // seçili karakterin kaydı (sunucudan gelen son hâl); karakter seçilmeden null
export let ACC = null;    // hesap: { chars: [kart], max, cur } (char.list sonucu; karakter seçme ekranı bunu çizer)
export let DEV = false;   // test komutları açık mı
// Test araçları ve deneme rozeti yalnız geliştiriciye görünür (denetim Y4): ?dev=1 ya da localStorage dd_dev='1'.
// Komutlar (ACT.dev*) yine çalışır; denetim betikleri onları doğrudan çağırır.
// Play Store (yayın) profili: window.DD_STORE = true ya da ?store=1 → her durumda gizli, ?dev=1 / dd_dev AÇAMAZ (G2-10). DD_STORE'u Play Store paketi ayarlar (henüz paket yok).
/** Mağaza (Play Store) derlemesi mi: window.DD_STORE = true ya da ?store=1. */
export const storeBuild = () => window.DD_STORE === true || params.get('store') === '1';
/** Tek kapı: test araçları ve DENEME rozeti görünsün mü. Yalnız GÖRÜNÜR arayüzü yönetir; denetim betikleri ACT.dev* komutlarını doğrudan çağırabilir. */
// Son oyuncuya varsayılanda GÖRÜNMEZ: yalnız açık geliştirici bayrağıyla (?dev=1 ya da localStorage dd_dev='1') açılır; ?dev=0 her durumda kapatır.
// Mağaza derlemesinde asla. Sunucuya bağlı derlemede ayrıca sunucunun geliştirici kipi (DEV) gerekir; yetkili sunucu dev.* işlemlerini zaten reddeder (F-002).
export const devUI = () => !storeBuild() && (LOCAL || DEV) && params.get('dev') !== '0' && (params.get('dev') === '1' || ls.get('dd_dev') === '1');
let offset = 0;
export const now = () => Date.now() + offset;
const subs = new Set();
export const taps = new Set(); // (tür, istek, söz): her işlemi ve sonucunu dinleyenler (ses paketi: ui-ses.js)
export const onState = fn => { subs.add(fn); return () => subs.delete(fn); };
function setState(state, time, dev) { S = state; if (S?.faction) applyFactionNames(S.faction); if (time) offset = time - Date.now(); DEV = !!dev; subs.forEach(fn => fn(S)); }

// info: reddin taşıdığı ek veri (ör. done: yinelenen savaş bildiriminde ilk sonuç · mute: susturmanın nedeni ve bitişi)
export class ApiError extends Error { constructor(code, message, info) { super(message || code); this.code = code; this.info = info || null; } }

// ---- Kilit: oyunun geri kalanını kapatan tam ekran durum (ekranı ui-guvenlik.js çizer) ----
//  kind 'ban': hesap yasaklı · 'session': hesap başka bir cihazda ya da sekmede açıldı · 'stale': oyun güncellendi, sekme eski
// Kilitliyken hiçbir işlem gönderilmez ve bekleyen çağrılar sonuçlanmaz (arkadaki ekranlar hata göstermez, sunucu yoklanmaz);
// kilitten yalnızca sayfa yenilenerek çıkılır.
let lock = null;
const lockSubs = new Set(), never = () => new Promise(() => {});
export const locked = () => lock;
export const onLock = fn => { lockSubs.add(fn); if (lock) fn(lock); return () => lockSubs.delete(fn); };
function setLock(b) { if (lock && !(lock.kind === 'ban' && b.kind === 'ban')) return; lock = b; lockSubs.forEach(fn => fn(lock)); }
// Oturum kimliği: sekme başına rastgele. Sunucu, açılışı (/api/me) en son yapan oturumu geçerli sayar (X-DD-Session);
// aynı tarayıcıdaki diğer sekmeler bunu localStorage olayıyla hemen, başka cihazlar ilk isteklerinde öğrenir.
const SID = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join('');
const K_SESS = 'dd_session_v1' + (LOCAL ? '_local' : '');
const claimTab = () => ls.set(K_SESS, SID);
window.addEventListener('storage', e => { if (e.key === K_SESS && e.newValue && e.newValue !== SID && S) setLock({ kind: 'session', message: 'Hesabın başka bir cihazda açıldı.' }); });
let build = ''; // sunucunun açılışta verdiği derleme kimliği; her isteğe eklenir (X-DD-Build), değiştiyse sunucu yenileme ister
const TIMEOUT = 20000; // yanıtsız kalan istek bağlantı hatası sayılır (çağıran yeniden dener; sunucu aynı savaşı bir kez öder)

const remote = {
  async call(path, body) {
    let r;
    const ac = typeof AbortController === 'function' ? new AbortController() : null, t = ac && setTimeout(() => ac.abort(), TIMEOUT);
    try { r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-DD-Session': SID, ...(build ? { 'X-DD-Build': build } : {}), ...(ls.get(K_TOKEN) ? { Authorization: 'Bearer ' + ls.get(K_TOKEN) } : {}) }, body: JSON.stringify(body || {}), signal: ac?.signal }); }
    catch { throw new ApiError('network', 'Sunucuya ulaşılamadı. Bağlantını kontrol et.'); }
    finally { clearTimeout(t); }
    const j = await r.json().catch(() => null);
    if (j && !j.ok && j.block) { if (j.time) offset = j.time - Date.now(); setLock({ ...j.block, code: j.code, message: j.message }); return never(); } // yasak, devredilen oturum, eski sürüm
    if (!j || !j.ok) throw new ApiError(j?.code || 'server', j?.message || 'Sunucu hatası.', j);
    return j;
  },
  async boot() {
    if (!ls.get(K_TOKEN)) return null;
    try {
      const j = await this.call('/api/me');
      if (j.build) build = j.build;
      if (j.result?.block) { setState(j.state, j.time, j.dev); setLock(j.result.block); return null; } // yasaklı hesap: oyun açılmaz, yasak ekranı gösterilir
      if (j.chars) return j.chars; // yeni sunucu: { chars, max, cur }
      // eski sunucu: hesabın tek kaydı tek karakter sayılır (seçilince bu kayıt yüklenir)
      this.legacy = j; const p = j.state;
      return { chars: p ? [{ id: '1', name: p.name, race: p.faction, cls: p.char?.cls || p.heroes?.h0?.cls || 'warrior', lvl: p.lvl, look: p.char || null, at: p.createdAt || 0 }] : [], max: 3, cur: '1' };
    }
    catch (e) { if (e.code === 'auth') ls.del(K_TOKEN); throw e; }
  },
  // ve jeton döner. ESKİ SUNUCU (char uçları yok): /api/me'nin kaydı tek karakter sayılır.
  async char(type, a) {
    if (!ls.get(K_TOKEN)) {
      if (type === 'char.list') return { chars: [], max: 3, cur: null };
      throw new ApiError('auth', 'Bağlantı kurulamadı.');
    }
    if (this.legacy && (type === 'char.select' || type === 'char.list')) { const L = this.legacy; if (type === 'char.list') return this.boot(); setState(L.state, L.time, L.dev); claimTab(); return { id: '1' }; } // eski sunucu
    const j = await this.call('/api/char', { type, ...a });
    if (j.state) { setState(j.state, j.time, j.dev); claimTab(); }
    return j.result;
  },
  async act(action) { const j = await this.call('/api/act', action); setState(j.state, j.time, j.dev); return j.result; },
  async nufus() { try { return (await this.call('/api/nufus')).result || null; } catch { return null; } }, // ırk nüfusu (sunucuda uç yoksa null: kartlar açık, ret sunucudan gelir)
};

// Yerel (deneme) arka ucu: sunucudaki dağıtıcı ve bellek deposu tarayıcıda çalışır; "dünya" yapay oyuncularla dolar.
let W = null, G = null, N = null, AC = null, store = null, pid = null, saveT = null;
let savePending = false, yazHata = false;
export const SAVE_V = 2, K_WORLD = 'dd_local_world_v2';
// ---- V51 F-001: yerel kayıt koruması ----
// Okunamayan ya da sürümü uyumsuz kayıt SESSİZCE YOK SAYILMAZ ve EZİLMEZ: ham veri K_BOZUK_<zaman> anahtarına kopyalanır,
// yazım kilitlenir (yazKapali), açılışta kurtarma kartı (ui-kayit.js) çıkar: Yeniden dene · Yedekten yükle · Dışa aktar ·
// (onaylı) Yeni başla. Her başarılı yazımda bir önceki geçerli kayıt K_YEDEK'te durur. Göç tablosu: GOC[v](d) → v+1.
export const K_BOZUK = K_WORLD + '_bozuk_', K_YEDEK = K_WORLD + '_yedek';
const GOC = {
  // v1 (tek oyunculu eski deneme kaydı) ile v2 aynı depo dökümünü taşır; fark hesap belgesidir ve acctAdopt ilk açılışta kurar.
  1: d => (d && d.dump && Array.isArray(d.dump.players) ? { v: 2, dump: d.dump } : null),
};
/** Kayıt dökümünün İÇERİK biçimi: var olan alan yanlış türdeyse (liste yerine metin, nesne yerine null, sayı yerine dize, çözülemeyen belge)
 *  kayıt "bozuk" sayılır ve kurtarma kartına gider; yoksa açılış sonsuz "Yeniden deneniyor…" döngüsünde kalıyordu (kart hiç çıkmıyordu).
 *  Sayı alanında null kabul edilir (NaN kayıtta null olur; kurallar `|| 0` ile onarır), yalnız sayı olmayan tür reddedilir.
 *  Yalnız VAR OLAN alanın türüne bakar: eksik alan eski kayıt demektir ve göçe bırakılır; geçerli hiçbir kayıt reddedilmez. Saf işlev. */
export function kayitSekli(dump) {
  const nesne = x => x !== null && typeof x === 'object' && !Array.isArray(x), var_ = x => x !== undefined;
  const DIZI = ['items'], NESNE = ['heroes', 'daily'], SAYI = ['lvl', 'xp', 'akce', 'yakut'];
  for (const r of dump.players) {
    if (!nesne(r) || !nesne(r.state) || typeof r.state.name !== 'string') return false;
    const st = r.state;
    if (DIZI.some(k => var_(st[k]) && !Array.isArray(st[k])) || NESNE.some(k => var_(st[k]) && !nesne(st[k])) || SAYI.some(k => st[k] != null && typeof st[k] !== 'number')) return false;
  }
  for (const c of dump.docs || []) {
    if (!Array.isArray(c) || typeof c[0] !== 'string' || !Array.isArray(c[1])) return false;
    for (const row of c[1]) { if (!nesne(row)) return false; if (var_(row.json)) { if (typeof row.json !== 'string') return false; try { JSON.parse(row.json); } catch { return false; } } }
  }
  return true;
}
/** Ham kayıt metnini çözer: { ok, dump, goc } ya da { ok:false, neden: 'bozuk'|'surum'|'yeni' }. Saf işlev (test edilir). */
export function kayitCoz(raw, gocTablo = GOC, hedef = SAVE_V) {
  let d; try { d = JSON.parse(raw); } catch { return { ok: false, neden: 'bozuk' }; }
  if (!d || typeof d !== 'object' || !Number.isInteger(d.v)) return { ok: false, neden: 'bozuk' };
  const ilk = d.v;
  while (d.v < hedef) { const g = gocTablo[d.v]; const y = g ? g(d) : null; if (!y || !(y.v > d.v)) return { ok: false, neden: 'surum', v: ilk }; d = y; }
  if (d.v > hedef) return { ok: false, neden: 'yeni', v: ilk };
  if (!d.dump || !Array.isArray(d.dump.players) || !Array.isArray(d.dump.docs || [])) return { ok: false, neden: 'bozuk', v: ilk };
  if (!kayitSekli(d.dump)) return { ok: false, neden: 'bozuk', v: ilk };
  return { ok: true, dump: d.dump, goc: ilk !== hedef ? ilk : null };
}
let kayitSorun = null, yazKapali = false;
function kayitBeklemesiniBirak() { clearTimeout(saveT); saveT = null; savePending = false; }
function flushSave() {
  if (!savePending) return;
  clearTimeout(saveT); saveT = null;
  if (!store || yazKapali || lock || (ls.get(K_SESS) || SID) !== SID) return;
  const onceki = ls.get(K_WORLD), yeni = JSON.stringify({ v: SAVE_V, dump: store.dump() });
  if (onceki && onceki !== yeni && kayitCoz(onceki).ok) ls.set(K_YEDEK, onceki);
  if (ls.set(K_WORLD, yeni)) savePending = false;
  else if (!yazHata) { yazHata = true; window.dispatchEvent(new CustomEvent('dd-kayit-yazilamadi')); }
}
// Mobilde sekme gizlenirken bekleyen değişiklikleri aynı oturum/yedek/kota korumasıyla tamamla.
window.addEventListener('pagehide', flushSave);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushSave(); });
/** Açılışta kayıt okunamadıysa ayrıntı ({ neden, anahtar, bayt, yedek, v }), yoksa null. */
export const kayitSorunu = () => kayitSorun;
export const kayitHam = k => ls.get(k);
/** Kurtarma kartının seçimleri. 'yedek': son geçerli yedeği asıl kayda koyar · 'yeni': (onaylı) boş dünyayla devam, bozuk veri yedek anahtarında kalır. */
export function kayitKarar(secim, zorla = false) {
  if (secim === 'yedek') { const y = ls.get(K_YEDEK); if (!y || !kayitCoz(y).ok) return false; if (!ls.set(K_WORLD, y)) return false; yazKapali = true; kayitBeklemesiniBirak(); location.reload(); return true; }
  if (secim === 'yeni') { if (kayitSorun?.anahtar === K_WORLD && !zorla) return false; yazKapali = false; kayitSorun = null; store?.dirty?.(); return true; } // ham veri ayrı anahtara alınamadıysa (kota) yalnız ikinci, açık onayla
  return false;
}
const local = {
  // V51 (F-002): mağaza profilinde (DD_STORE / ?store=1) geliştirici işlemleri (dev.*) kurallarda da kapalı; yalnız arayüzü gizlemek yetmiyordu
  env: () => ({ now: Date.now(), rand: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296, dev: !storeBuild(), bots: true, kor: true, localRunes: true, nonce: () => crypto.getRandomValues(new Uint32Array(1))[0] }), // kor: sunucuyla aynı hamle kaydı yolu (yerel derlemede de sınanır)
  async boot() {
    let M;
    try { [W, M, G, N, AC] = await Promise.all([import('../shared/world.js'), import('../shared/memstore.js'), import('../shared/game.js'), import('../shared/nufus.js'), import('../shared/account.js')]); }
    catch { throw new ApiError('local-off', 'Çevrimdışı deneme modu bu sunucuda kapalı.'); }
    store = new M.MemoryStore();
    const raw = ls.get(K_WORLD);
    if (raw) {
      let c = kayitCoz(raw);
      if (c.ok) { try { store.load(c.dump); } catch { store = new M.MemoryStore(); c = { ok: false, neden: 'bozuk' }; } }
      if (c.ok && c.goc) console.info('[korant] yerel kayıt v' + c.goc + ' → v' + SAVE_V + ' göçü');
      if (!c.ok) { // ham veri ayrı anahtara; o yazılamazsa (kota) asıl anahtar yine ezilmez, kart dışa aktarmayı önerir
        const anahtar = K_BOZUK + Date.now(), saklandi = ls.set(anahtar, raw) && ls.get(anahtar) === raw;
        kayitSorun = { neden: c.neden, v: c.v ?? null, anahtar: saklandi ? anahtar : K_WORLD, bayt: raw.length, yedek: !!(ls.get(K_YEDEK) && kayitCoz(ls.get(K_YEDEK)).ok) };
        yazKapali = true;
      }
    }
    // Kayıt bu cihazdadır: başka bir sekme devraldıysa (K_SESS) bu sekme artık yazmaz, yoksa iki sekme birbirinin kaydını ezerdi.
    // F-001: yazım kilitliyken (okunamayan kayıt, karar bekleniyor) hiç yazmaz; yazmadan önce önceki geçerli kayıt K_YEDEK'e geçer.
    kayitBeklemesiniBirak(); yazHata = false;
    store.dirty = () => { savePending = true; clearTimeout(saveT); saveT = setTimeout(flushSave, 250); };
    // Duyuru panosu yerel kipte boş kalmasın: iki gerçek yazı (karşılama + bu sürümün notu). Yönetici duyurusu değildir, yalnız bu cihazdadır;
    // metinler bunu açıkça söyler. Eski kayıtlardaki yer tutucu "Örnek duyuru: bakım notu" da sürüm notuyla değiştirilir.
    {
      const t = Date.now(), SURUM = { title: 'Sürüm notu: V51', body: 'Bu sürümde iki halkın başkent arayüzü yenilendi; Keşif ve Hızlı Av eklendi; yeni müzikler, ortam sesleri ve Türkçe NPC seslendirmeleri geldi.\nBu derleme yerel kipte çalışır: dünya bu cihazda yapay oyuncularla işler ve gerçek parayla satın alma yoktur.' };
      if (!(await store.query('news', { k1: 'n', limit: 1 })).length) {
        await store.commit([
          { t: 'put', coll: 'news', id: 'ornek00001', doc: { title: 'Hoş geldin, yiğit!', body: 'Korant Online\'a hoş geldin. İlerlemen bu cihazda tutulur.\nYeni bir şey çıktığında duyurular burada görünür.', at: t - 60000 }, ver: null, k1: 'n', n1: t - 60000 },
          { t: 'put', coll: 'news', id: 'ornek00002', doc: { ...SURUM, at: t - 120000 }, ver: null, k1: 'n', n1: t - 120000 },
        ]);
      } else {
        const e = await store.get('news', 'ornek00002').catch(() => null);
        if (e?.doc && /^Örnek duyuru/.test(e.doc.title || '')) await store.commit([{ t: 'put', coll: 'news', id: 'ornek00002', doc: { ...SURUM, at: e.doc.at }, ver: e.ver, k1: 'n', n1: e.doc.at }]).catch(() => { });
      }
    }
    return this.char('char.list'); // karakter seçilmeden oyun kaydı yüklenmez
  },
  // Hesap işlemleri (shared/account.js): hesap anahtarı 'local'; her karakter depoda ayrı kayıttır ('local#n' jetonu).
  // Eski deneme kaydı (tek oyuncu, jeton 'local') ilk açılışta hesabın ilk karakteri olur (acctAdopt).
  async char(type, a) {
    try {
      const r = await AC.charOp(store, 'local', type, a || {}, this.env());
      if (type === 'char.select' || type === 'char.create') { pid = +r.id; claimTab(); await this.act({ type: 'ping' }); }
      return r;
    } catch (e) { if (e instanceof G.GameError) throw new ApiError(e.code, e.message, e.info); throw e; }
  },
  async nufus() { return N && store ? N.nufusView(await N.nufusStatus(store, this.env())) : null; },
  async act(action) {
    try { const r = await W.dispatch(store, pid, action, { ...this.env(), acct: 'local' }); setState(r.state, 0, true); return r.result; }
    catch (e) { if (e instanceof G.GameError) throw new ApiError(e.code, e.message, e.info); throw e; }
  },
};

const backend = LOCAL ? local : remote;
// Açılış: hesabın karakter listesi (ACC). Uzak modda jeton yoksa boş liste.
export const boot = async () => { const r = await backend.boot(); ACC = r && Array.isArray(r.chars) ? r : { chars: [], max: 3, cur: null }; return ACC; };
export const accountInfo = () => ACC;
export const nufusInfo = () => backend.nufus(); // kayıt ekranı: ırkların nüfusu, Bereket, dolu ırk
let queue = Promise.resolve();
// İşlemler sırayla gönderilir (çift dokunuş aynı kaynağı iki kez harcamaya çalışmasın)
export function act(type, payload = {}) {
  const charOp = typeof type === 'string' && type.startsWith('char.');
  const run = () => (lock ? never() : charOp ? backend.char(type, payload).then(async r => { ACC = type === 'char.list' ? r : await backend.char('char.list'); return r; }) : backend.act({ type, ...payload }));
  const p = queue.then(run, run);
  for (const fn of taps) { try { fn(type, payload, p); } catch { } } // dinleyenin hatası işlemi düşürmez
  queue = p.catch(() => {});
  return p;
}
export function resetLocal() { yazKapali = true; kayitBeklemesiniBirak(); const r = ls.get(K_WORLD); if (r) ls.set(K_YEDEK, r); ls.del(K_WORLD); location.reload(); } // geç kalan işlem kapanışta eski kaydı geri yazamaz; son kayıt yedekte kalır
// Gerçek parayla satın alma uçları (/api/pay/order, /api/pay/confirm): yalnızca sunucuda vardır. Çevrimdışı denemede
// ödeme alınamaz; arayüz bunu oyuncuya açıklar (ui-odeme.js). Diğer işlemlerle aynı sırada gönderilir.
export function payCall(path, body = {}) {
  const run = async () => {
    if (lock) return never();
    if (LOCAL) throw new ApiError('pay-off', 'Bu sürümde satın alma yok; mağaza yakında açılıyor.');
    const j = await remote.call('/api/pay/' + path, body);
    if (j.state) setState(j.state, j.time, j.dev);
    return j.result;
  };
  const p = queue.then(run, run);
  queue = p.catch(() => {});
  return p;
}
// Yasak ekranının yoklaması: yasak sürüyorsa güncel bilgisini, bittiyse null döndürür (sıra ve kilit dışında çalışır).
// Sunucuya ulaşılamazsa ApiError('network') fırlatır.
export async function recheckBan() {
  if (LOCAL) return null;
  const j = await remote.call('/api/me');
  if (j.time) offset = j.time - Date.now();
  const b = j.result?.block || null;
  if (b) setLock(b);
  return b;
}
