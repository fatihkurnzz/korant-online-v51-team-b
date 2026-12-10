// Gerçek PostgreSQL yarış testleri (TECH-01 / TECH-02 / TECH-09). Ürün kodu DEĞİŞTİRİLMEZ; yalnız içe aktarılır.
// Kullanım: node pg_yaris.mjs <ürün kökü> <DATABASE_URL> <çıktı.json>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const [KOK, URL_, OUT] = process.argv.slice(2);
const pg = createRequire(KOK + '/sunucu/package.json')('pg');
const { PgStore } = await import(KOK + '/sunucu/store-pg.mjs');
const { MemoryStore } = await import(KOK + '/oyun-son/shared/memstore.js');
const { createServer } = await import(KOK + '/sunucu/sunucu.mjs');
const AUTHM = await import(KOK + '/sunucu/auth.mjs');
// Kayıt freni adres başınadır (tek süreçte bütün istekler 127.0.0.1): ayrı adreslerden gelen saldırganı canlandırmak için yükseltilir.
AUTHM.AUTH.maxRegIp = 100000;
let SUNUCU_500 = []; const _ce = console.error; console.error = (...a) => { SUNUCU_500.push(String(a[1]?.message || a[1] || a[0]).slice(0, 160)); };
const R = { aday: process.env.ADAY || '', zaman: new Date().toISOString(), db: URL_.replace(/\/\/[^@]*@/, '//***@'), testler: [] };
const kayit = (ad, o) => { R.testler.push({ ad, ...o }); console.log(ad, JSON.stringify(o)); };
async function fresh() { const s = new PgStore(URL_); await s.pool.query('DROP TABLE IF EXISTS dd_players, dd_docs, dd_meta'); return s.init(); }
const listen = srv => new Promise(ok => srv.listen(0, '127.0.0.1', () => ok(srv.address().port)));
const call = async (port, path, body, tok, sid) => { const r = await fetch(`http://127.0.0.1:${port}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...(sid ? { 'X-DD-Session': sid } : {}) }, body: JSON.stringify(body || {}) }); let j; try { j = await r.json(); } catch { j = null; } return { status: r.status, j }; };

// 1) Depo düzeyi: aynı (coll,id) için eşzamanlı N adet ver:null yazımı. Beklenen anlam (MemoryStore): tam 1 true.
for (const N of [2, 10, 50]) {
  for (const tur of [1, 2, 3]) {
    const p = await fresh();
    const r = await Promise.all(Array.from({ length: N }, (_, i) => p.commit([{ t: 'put', coll: 'auth_user', id: 'kurban', doc: { yazan: i }, ver: null, k1: 'u', n1: i }])));
    const son = await p.get('auth_user', 'kurban'); await p.close();
    const m = new MemoryStore(); const rm = await Promise.all(Array.from({ length: N }, (_, i) => m.commit([{ t: 'put', coll: 'auth_user', id: 'kurban', doc: { yazan: i }, ver: null }])));
    kayit(`depo_ver_null_N${N}_tur${tur}`, { pg_true: r.filter(Boolean).length, pg_son_ver: son.ver, pg_son_yazan: son.doc.yazan, mem_true: rm.filter(Boolean).length, beklenen_true: 1, sonuc: r.filter(Boolean).length === 1 ? 'GECTI' : 'KALDI' });
  }
}

// 2) HTTP, iki sunucu örneği + PG: aynı kullanıcı adına eşzamanlı kayıt (farklı şifreler). Hesap ele geçirme denetimi.
{
  const s0 = await fresh(); await s0.close();
  const stA = await new PgStore(URL_).init(), stB = await new PgStore(URL_).init();
  const A = createServer(stA, { bots: false, static: false, sweepMs: 0, build: 'yaris' }), B = createServer(stB, { bots: false, static: false, sweepMs: 0, build: 'yaris' });
  const pa = await listen(A), pb = await listen(B);
  const turlar = [];
  for (let t = 0; t < 20; t++) {
    const u = 'yaris' + t, N = 4;
    const res = await Promise.all(Array.from({ length: N }, (_, i) => call(i % 2 ? pb : pa, '/api/auth/register', { user: u, pass: 'sifre' + i + 'xxxxx' })));
    const ok = res.map((x, i) => x.j?.ok ? i : -1).filter(i => i >= 0);
    // Kayıt başarılı yanıtı alan her istemcinin şifresiyle giriş dene
    const giris = [];
    for (const i of ok) giris.push((await call(pa, '/api/auth/login', { user: u, pass: 'sifre' + i + 'xxxxx' })).j?.ok === true);
    // Başarılı kayıt yanıtı almış birinin oturum jetonu hâlâ geçerli mi (ve hangi hesap belgesine bağlı)
    const tokOk = []; for (const i of ok) tokOk.push((await call(pa, '/api/me', {}, res[i].j.token)).j?.ok === true);
    turlar.push({ u, kayit_ok: ok.length, giris_basarili: giris.filter(Boolean).length, giris_basarisiz: giris.filter(x => !x).length, jeton_gecerli: tokOk.filter(Boolean).length, kodlar: res.map(x => x.j?.code || 'ok') });
  }
  const cift = turlar.filter(x => x.kayit_ok > 1).length, ele = turlar.filter(x => x.giris_basarisiz > 0).length;
  kayit('http_eszamanli_kayit_ayni_ad', { tur: turlar.length, birden_fazla_basarili_kayit: cift, sifresi_ezilen_tur: ele, ornek: turlar.slice(0, 5), sonuc: cift === 0 ? 'GECTI' : 'KALDI' });
  A.close(); B.close(); await stA.close(); await stB.close();
}

// 3) HTTP: aynı hesapta eşzamanlı char.create (farklı adlar) — atomiklik, yetim kayıt, kalıcı bozulma
const LOOK = { race: 'ocak', cls: 'mage', gender: 'm' };
{
  const s0 = await fresh(); await s0.close();
  const stA = await new PgStore(URL_).init(), stB = await new PgStore(URL_).init();
  const A = createServer(stA, { bots: false, static: false, sweepMs: 0, build: 'yaris' }), B = createServer(stB, { bots: false, static: false, sweepMs: 0, build: 'yaris' });
  const pa = await listen(A), pb = await listen(B);
  const turlar = [];
  for (let t = 0; t < 10; t++) {
    const u = 'kar' + t; const tok = (await call(pa, '/api/auth/register', { user: u, pass: 'gizli12345' })).j.token;
    const res = await Promise.all(Array.from({ length: 3 }, (_, i) => call(i % 2 ? pb : pa, '/api/char', { type: 'char.create', ...LOOK, name: `K${t}x${i}a` }, tok, 's' + i)));
    const liste = (await call(pa, '/api/char', { type: 'char.list' }, tok)).j?.result;
    const satir = (await stA.pool.query("SELECT id, token FROM dd_players WHERE token LIKE $1 ORDER BY id", [`%#%`])).rows.filter(r => true);
    // bu hesabın jeton öneki: acctKey(user) — hesap anahtarını belgeden oku
    const acct = (await stA.pool.query("SELECT id, doc FROM dd_docs WHERE coll='acct' AND k1 IS NOT NULL")).rows.map(r => ({ id: r.id, doc: JSON.parse(r.doc) }));
    const benim = acct.find(a => (liste?.chars || []).some(c => a.doc.chars.map(String).includes(String(c.id)))) || null;
    const kayitlar = benim ? (await stA.pool.query('SELECT id, token FROM dd_players WHERE token LIKE $1', [benim.id + '#%'])).rows : [];
    const yetim = kayitlar.filter(r => !benim.doc.chars.map(String).includes(String(r.id)));
    // sonra tek başına yeni karakter açılabiliyor mu?
    const sonra = await call(pa, '/api/char', { type: 'char.create', ...LOOK, name: `K${t}sonra` }, tok, 'sZ');
    turlar.push({ kodlar: res.map(x => x.status + ':' + (x.j?.code || 'ok')), hesapta: liste?.chars?.length, depoda_satir: kayitlar.length, yetim: yetim.length, sonra: sonra.status + ':' + (sonra.j?.code || 'ok') });
  }
  const s500 = turlar.reduce((a, x) => a + x.kodlar.filter(k => k.startsWith('500')).length, 0);
  const yetim = turlar.reduce((a, x) => a + x.yetim, 0), kalici = turlar.filter(x => !x.sonra.endsWith(':ok') && x.hesapta < 3).length;
  kayit('http_eszamanli_char_create', { tur: turlar.length, http500: s500, yetim_satir: yetim, sonradan_karakter_acilamayan_tur: kalici, turlar, sonuc: s500 === 0 && yetim === 0 && kalici === 0 ? 'GECTI' : 'KALDI' });
  A.close(); B.close(); await stA.close(); await stB.close();
}

// 4) Promosyon kodu: hesap başına bir kez mi? (açıklama "hesap başına bir kez")
{
  const s0 = await fresh(); await s0.close();
  const st = await new PgStore(URL_).init(); const A = createServer(st, { bots: false, static: false, sweepMs: 0, build: 'yaris' }); const pa = await listen(A);
  const tok = (await call(pa, '/api/auth/register', { user: 'promo1', pass: 'gizli12345' })).j.token;
  const sonuc = [];
  for (let i = 0; i < 3; i++) {
    const c = await call(pa, '/api/char', { type: 'char.create', ...LOOK, name: `Promo${i}a` }, tok, 'p');
    const r = await call(pa, '/api/act', { type: 'promo.redeem', code: 'DEMIRDIYARI' }, tok, 'p');
    sonuc.push({ karakter: c.j?.ok, redeem: r.j?.ok ? 'ok' : r.j?.code, yakut: r.j?.state?.yakut ?? r.j?.state?.gems ?? null });
  }
  const tekrar = await call(pa, '/api/act', { type: 'promo.redeem', code: 'DEMIRDIYARI' }, tok, 'p');
  // aynı karakterde eşzamanlı 10 kullanım
  const tok2 = (await call(pa, '/api/auth/register', { user: 'promo2', pass: 'gizli12345' })).j.token;
  await call(pa, '/api/char', { type: 'char.create', ...LOOK, name: 'PromoEs' }, tok2, 'q');
  const es = await Promise.all(Array.from({ length: 10 }, () => call(pa, '/api/act', { type: 'promo.redeem', code: 'DEMIRDIYARI' }, tok2, 'q')));
  const basari = sonuc.filter(x => x.redeem === 'ok').length;
  kayit('promo_hesap_basina', { karakter_basina: sonuc, ayni_karakter_tekrar: tekrar.j?.code, hesapta_basarili_kullanim: basari, ayni_karakter_eszamanli_10_basarili: es.filter(x => x.j?.ok).length, sonuc: basari === 1 ? 'GECTI' : 'KALDI' });
  A.close(); await st.close();
}

// 3b) Neon TECH-02 senaryosu: char.create ile aynı anda char.select (hesap belgesi sürümü değişir) → acctPut çakışır.
//     Beklenen: karakter kaydı ya hesaba bağlanır ya hiç oluşmaz; sonraki char.create çalışır.
{
  const s0 = await fresh(); await s0.close();
  const stA = await new PgStore(URL_).init(), stB = await new PgStore(URL_).init();
  const A = createServer(stA, { bots: false, static: false, sweepMs: 0, build: 'yaris' }), B = createServer(stB, { bots: false, static: false, sweepMs: 0, build: 'yaris' });
  const pa = await listen(A), pb = await listen(B);
  const turlar = [];
  for (let t = 0; t < 15; t++) {
    const u = 'sec' + t; const tok = (await call(pa, '/api/auth/register', { user: u, pass: 'gizli12345' })).j.token;
    const ilk = await call(pa, '/api/char', { type: 'char.create', ...LOOK, name: `S${t}ilk` }, tok, 's');
    const id0 = ilk.j?.result?.id;
    const isler = [call(pb, '/api/char', { type: 'char.create', ...LOOK, name: `S${t}iki` }, tok, 's2')];
    for (let k = 0; k < 6; k++) isler.push(call(k % 2 ? pa : pb, '/api/char', { type: 'char.select', id: id0 }, tok, 's'));
    const res = await Promise.all(isler);
    const acct = (await stA.pool.query("SELECT id, doc FROM dd_docs WHERE coll='acct'")).rows.map(r => ({ id: r.id, doc: JSON.parse(r.doc) })).find(a => a.doc.chars.map(String).includes(String(id0)));
    const kay = (await stA.pool.query('SELECT id FROM dd_players WHERE token LIKE $1', [acct.id + '#%'])).rows.map(r => String(r.id));
    const yetim = kay.filter(id => !acct.doc.chars.map(String).includes(id));
    const sonra = []; for (let k = 0; k < 2; k++) sonra.push(await call(pa, '/api/char', { type: 'char.create', ...LOOK, name: `S${t}son${k}` }, tok, 'sZ'));
    turlar.push({ create: res[0].status + ':' + (res[0].j?.code || 'ok'), select_kodlar: res.slice(1).map(x => x.j?.code || 'ok').join(','), hesapta: acct.doc.chars.length, depoda: kay.length, yetim: yetim.length, acct_next: acct.doc.next, sonra: sonra.map(x => x.status + ':' + (x.j?.code || 'ok')) });
  }
  const yetim = turlar.reduce((a, x) => a + x.yetim, 0), kalici = turlar.filter(x => x.sonra.every(k => !k.endsWith(':ok'))).length;
  kayit('http_char_create_select_yarisi', { tur: turlar.length, yetim_satir: yetim, kalici_bozulan_hesap: kalici, turlar, sonuc: yetim === 0 && kalici === 0 ? 'GECTI' : 'KALDI' });
  A.close(); B.close(); await stA.close(); await stB.close();
}
R.sunucu_beklenmeyen_hata = { n: SUNUCU_500.length, ornek: [...new Set(SUNUCU_500)].slice(0, 5) };
fs.writeFileSync(OUT, JSON.stringify(R, null, 1));
process.exit(0);
