// Veri bütünlüğü yarış testleri (B02: TECH01 / TECH02 / TECH09). Her senaryo İKİ depoda aynı beklentiyle koşar:
// MemoryStore (her zaman) ve gerçek PostgreSQL (DATABASE_URL varsa; yoksa PG testleri ATLANIR ve geçti sayılmaz:
// test/calistir.sh çıktıda '# skipped 0' arar). Saldırılar gerçek HTTP'den, aynı depoya bağlı İKİ sunucu örneğine yapılır.
//   export DATABASE_URL=$(bash test/sunucu/pg-hazirla.sh) ; (cd sunucu && node --test --test-concurrency=1 ../test/sunucu/yaris.test.mjs)
// Düzeltmeden önceki ölçüm (gerçek PG, aynı senaryolar): ver:null N=50'de 4 başarı; aynı ada kayıtta 20 turun 6'sında çift
// başarı + şifre ezilmesi; char.create 30 istekte 20 HTTP 500; create+select 15 turun 10'unda kalıcı bozuk hesap; promosyon 3/3.
import test from 'node:test'; import assert from 'node:assert/strict';
import { MemoryStore } from '../../oyun-son/shared/memstore.js';
import { GameError } from '../../oyun-son/shared/util.js';
import { createServer } from '../../sunucu/sunucu.mjs';
import { charOp, acctGet, ACCT_COLL } from '../../oyun-son/shared/account.js';
import { dispatch } from '../../oyun-son/shared/world.js';
import { promoKey, PROMO_COLL } from '../../oyun-son/shared/promo.js';
import { newPlayer } from '../../oyun-son/shared/state.js';
import { CHAR } from '../../oyun-son/shared/roster.js';
import { rng } from '../../oyun-son/shared/rng.js';
const AUTHM = await import('../../sunucu/auth.mjs');

const URL_ = process.env.DATABASE_URL; const pgYok = !URL_ && 'DATABASE_URL yok (bash test/sunucu/pg-hazirla.sh)';
let PgStore; if (URL_) ({ PgStore } = await import('../../sunucu/store-pg.mjs'));
// Depo düzeneği: ac() aynı veriye bağlı yeni bir depo nesnesi verir (PG: ayrı bağlantı havuzu = ayrı sunucu; bellek: aynı nesne)
const DEPOLAR = [
  { ad: 'MemoryStore', skip: false, async kur() { const m = new MemoryStore(); return { ac: async () => m, kapat: async () => {}, jetonlar: async on => [...m.tokens].filter(([t]) => t.startsWith(on)).map(([, id]) => String(id)), oyuncuSayisi: async () => m.players.size }; } },
  { ad: 'PostgreSQL', skip: pgYok, async kur() {
    const s0 = new PgStore(URL_); await s0.pool.query('DROP TABLE IF EXISTS dd_players, dd_docs, dd_meta'); await s0.init(); const acik = [s0];
    return { ac: async () => { const s = await new PgStore(URL_).init(); acik.push(s); return s; }, kapat: async () => { for (const s of acik) await s.close(); },
      jetonlar: async on => (await s0.pool.query('SELECT id FROM dd_players WHERE left(token, $2) = $1 ORDER BY id', [on, on.length])).rows.map(r => String(r.id)), oyuncuSayisi: async () => s0.count() };
  } },
];
const T0 = Date.parse('2026-12-10T09:00:00Z');
const listen = srv => new Promise(ok => srv.listen(0, '127.0.0.1', () => ok(srv.address().port)));
const LOOK = { race: 'ocak', cls: 'mage', gender: 'm' };
// İki sunucu örneği + istek yardımcıları; beklenmeyen sunucu hatası (console.error) sayılır
async function ikiSunucu(D) {
  AUTHM._resetThrottle(); const eskiReg = AUTHM.AUTH.maxRegIp; AUTHM.AUTH.maxRegIp = 1e6; // bütün istekler 127.0.0.1'den gelir
  const hatalar = [], eskiErr = console.error; console.error = (...a) => { hatalar.push(a.map(x => String(x?.message || x)).join(' ').slice(0, 200)); };
  const stA = await D.ac(), stB = await D.ac();
  const o = { bots: false, static: false, sweepMs: 0, build: 'yaris', apiRps: 0, now: () => T0 };
  const A = createServer(stA, o), B = createServer(stB, o); const port = [await listen(A), await listen(B)];
  const call = async (k, path, body, tok, sid) => { const r = await fetch(`http://127.0.0.1:${port[k % 2]}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-DD-Build': 'yaris', ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...(sid ? { 'X-DD-Session': sid } : {}) }, body: JSON.stringify(body || {}) }); let j = null; try { j = await r.json(); } catch { } return { status: r.status, j: j || {} }; };
  const hesap = async u => { const r = await call(0, '/api/auth/register', { user: u, pass: 'gizli12345' }); assert.equal(r.j.ok, true, JSON.stringify(r.j)); return r.j.token; };
  const kapat = async () => { console.error = eskiErr; AUTHM.AUTH.maxRegIp = eskiReg; await new Promise(ok => A.close(ok)); await new Promise(ok => B.close(ok)); };
  return { st: stA, call, hesap, hatalar, kapat };
}
// Hesabın depodaki bütün karakter kayıtları hesap belgesine bağlı mı (yetim yok) ve belge depoda olmayan kimlik taşımıyor mu
async function tutarli(D, st, user) {
  const key = AUTHM.acctKey(user), A = await acctGet(st, key), kay = await D.jetonlar(key + '#'), bagli = A.doc.chars.map(String);
  assert.deepEqual([...kay].sort(), [...bagli].sort(), `${user}: depodaki kayıtlar ${kay} ≠ hesaptakiler ${bagli}`);
  assert.equal(new Set(bagli).size, bagli.length, 'aynı karakter iki kez bağlanmış'); assert.ok(bagli.length <= CHAR.slots);
  if (bagli.length) assert.ok(bagli.includes(String(A.doc.cur)), 'seçili karakter hesapta değil');
  return A;
}
// Geçerli bir promosyon kodu üretimi: kodlar depoda düz yazı tutulmaz, bu testte de yazılmaz. promoKey 32 bit FNV-1a'dır
// (adım adım tersinir); hedef özete ortada buluşarak ulaşan 8 karakterlik bir dizge bulunur ve promoKey ile doğrulanır.
function kodBul(hedef36) {
  const AB = 'ABCDEFGHJKLMNOPQRSTUVWXYZ0123456789', P = 16777619; let inv = P; for (let i = 0; i < 5; i++) inv = Math.imul(inv, 2 - Math.imul(P, inv)); // P'nin 2^32'deki tersi
  const ileri = new Map(); const hedef = parseInt(hedef36, 36) | 0;
  for (const a of AB) for (const b of AB) for (const c of AB) for (const d of AB) { let x = 2166136261 | 0; for (const ch of [a, b, c, d]) x = Math.imul(x ^ ch.charCodeAt(0), P); ileri.set(x, a + b + c + d); }
  for (const a of AB) for (const b of AB) for (const c of AB) for (const d of AB) { let x = hedef; for (const ch of [d, c, b, a]) x = Math.imul(x, inv) ^ ch.charCodeAt(0); const on = ileri.get(x | 0); if (on) { const kod = on + a + b + c + d; if (promoKey(kod) === hedef36) return kod; } }
  throw new Error('kod bulunamadı');
}
const ACILIS = '3r8rv2'; let KOD; // açılış kodunun özeti (shared/promo.js CODES): +100 Yakut

for (const DT of DEPOLAR) {
  const t = (ad, fn) => test(`[${DT.ad}] ${ad}`, { skip: DT.skip }, async () => { const D = await DT.kur(); try { await fn(D); } finally { await D.kapat(); } });

  t('TECH01 depo: aynı belgeye eşzamanlı N adet ver:null yazımından TAM biri tutar, belge kazananındır', async D => {
    const p = await D.ac(), q = await D.ac();
    for (const N of [2, 10, 50]) for (let tur = 0; tur < 4; tur++) {
      const id = `kurban-${N}-${tur}`;
      const r = await Promise.all(Array.from({ length: N }, (_, i) => (i % 2 ? q : p).commit([{ t: 'put', coll: 'auth_user', id, doc: { yazan: i }, ver: null, k1: 'u', n1: i }])));
      const kazanan = r.map((v, i) => (v ? i : -1)).filter(i => i >= 0), son = await p.get('auth_user', id);
      assert.equal(kazanan.length, 1, `N=${N} tur=${tur}: ${kazanan.length} başarı`); assert.equal(son.ver, 1); assert.equal(son.doc.yazan, kazanan[0]);
    }
    // çok işlemli commit: ver:null çakışırsa işlemin TAMAMI geri alınır (yanındaki yazım da olmaz)
    await p.commit([{ t: 'put', coll: 'x', id: 'var', doc: { a: 1 }, ver: null }]);
    assert.equal(await p.commit([{ t: 'put', coll: 'x', id: 'yan', doc: { a: 2 }, ver: null }, { t: 'put', coll: 'x', id: 'var', doc: { a: 3 }, ver: null }]), false);
    assert.equal(await p.get('x', 'yan'), null); assert.deepEqual((await p.get('x', 'var')).doc, { a: 1 });
  });

  t('TECH02 depo: aynı jetonla ikinci kayıt token-taken (500 değil); eşzamanlı 10 denemeden tam biri kayıt açar', async D => {
    const p = await D.ac(), q = await D.ac();
    await p.create('h#1', { name: 'Ilk' });
    await assert.rejects(() => q.create('h#1', { name: 'Ikinci' }), e => e instanceof GameError && e.code === 'token-taken');
    assert.equal((await p.byToken('h#1')).state.name, 'Ilk'); assert.equal(await p.nameTaken?.('Ikinci') ?? p.names?.has('ikinci'), false, 'reddedilen kaydın adı ayrılmış kalmamalı');
    const r = await Promise.allSettled(Array.from({ length: 10 }, (_, i) => (i % 2 ? q : p).create('h#2', { name: 'Yarisci' + i })));
    assert.equal(r.filter(x => x.status === 'fulfilled').length, 1);
    for (const x of r) if (x.status === 'rejected') assert.equal(x.reason?.code, 'token-taken', String(x.reason));
    assert.equal(await D.oyuncuSayisi(), 2);
  });

  t('TECH01 HTTP: iki sunucuda aynı ada eşzamanlı kayıt → tam bir hesap; kazananın şifresi geçerli, öbürlerininki değil', async D => {
    const S = await ikiSunucu(D);
    try {
      for (let tur = 0; tur < 12; tur++) {
        const u = 'yaris' + tur, sifre = i => `sifre${i}xxxxx`;
        const res = await Promise.all(Array.from({ length: 4 }, (_, i) => S.call(i, '/api/auth/register', { user: u, pass: sifre(i) })));
        const ok = res.map((x, i) => (x.j.ok ? i : -1)).filter(i => i >= 0);
        assert.equal(ok.length, 1, `tur ${tur}: ${res.map(x => x.status + ':' + (x.j.code || 'ok'))}`);
        for (const [i, x] of res.entries()) if (i !== ok[0]) { assert.equal(x.status, 409); assert.equal(x.j.code, 'user-taken'); }
        for (let i = 0; i < 4; i++) assert.equal((await S.call(0, '/api/auth/login', { user: u, pass: sifre(i) })).j.ok === true, i === ok[0], `tur ${tur}: şifre ${i}`);
        assert.equal((await S.call(1, '/api/me', {}, res[ok[0]].j.token)).j.ok, true);
      }
      assert.deepEqual(S.hatalar, []);
    } finally { await S.kapat(); }
  });

  t('TECH02 HTTP: aynı hesapta eşzamanlı char.create → 500 yok, yetim kayıt yok, yer sınırı aşılmaz', async D => {
    const S = await ikiSunucu(D);
    try {
      for (let tur = 0; tur < 8; tur++) {
        const u = 'kar' + tur, tok = await S.hesap(u), N = CHAR.slots + 2; // yer sayısından fazla istek
        const res = await Promise.all(Array.from({ length: N }, (_, i) => S.call(i, '/api/char', { type: 'char.create', ...LOOK, name: `K${tur}x${i}a` }, tok, 's' + i)));
        for (const x of res) { assert.equal(x.status, 200, JSON.stringify(x)); if (!x.j.ok) assert.ok(['slots-full', 'conflict'].includes(x.j.code), x.j.code); }
        const A = await tutarli(D, S.st, u), okN = res.filter(x => x.j.ok).length;
        assert.ok(okN >= 1 && okN <= CHAR.slots, `başarı ${okN}`);
        assert.ok(A.doc.chars.length >= okN, 'başarı yanıtı alan karakter hesapta yok'); // 'conflict' alıp sonradan bağlanan kayıt olabilir (kaybolmaz)
        for (const x of res) if (x.j.ok) assert.ok(A.doc.chars.map(String).includes(String(x.j.result.id)));
        const liste = (await S.call(0, '/api/char', { type: 'char.list' }, tok)).j.result; assert.equal(liste.chars.length, A.doc.chars.length);
        const sonra = await S.call(0, '/api/char', { type: 'char.create', ...LOOK, name: `K${tur}sonra` }, tok, 'sZ');
        assert.equal(sonra.status, 200); assert.equal(sonra.j.ok ? 'ok' : sonra.j.code, A.doc.chars.length >= CHAR.slots ? 'slots-full' : 'ok');
        await tutarli(D, S.st, u);
      }
      assert.deepEqual(S.hatalar, []);
    } finally { await S.kapat(); }
  });

  t('TECH02 HTTP: char.create ile eşzamanlı char.select → hesap bozulmaz, sonraki char.create çalışır', async D => {
    const S = await ikiSunucu(D);
    try {
      for (let tur = 0; tur < 10; tur++) {
        const u = 'sec' + tur, tok = await S.hesap(u), H = 'ABCDEFGHJK'[tur]; // adda rakam dizisi küfür süzgecine takılabiliyor
        const ilk = await S.call(0, '/api/char', { type: 'char.create', ...LOOK, name: `Secim${H}ilk` }, tok, 's'); assert.equal(ilk.j.ok, true, JSON.stringify(ilk.j));
        const isler = [S.call(1, '/api/char', { type: 'char.create', ...LOOK, name: `Secim${H}iki` }, tok, 's2')];
        for (let k = 0; k < 6; k++) isler.push(S.call(k, '/api/char', { type: 'char.select', id: ilk.j.result.id }, tok, 's'));
        const res = await Promise.all(isler);
        for (const x of res) { assert.equal(x.status, 200, JSON.stringify(x)); if (!x.j.ok) assert.equal(x.j.code, 'conflict'); }
        await S.call(0, '/api/char', { type: 'char.list' }, tok); // yarıda kalan varsa burada bağlanır
        const A = await tutarli(D, S.st, u); assert.equal(A.doc.chars.length, res[0].j.ok ? 2 : A.doc.chars.length);
        const once = A.doc.chars.length, sonra = await S.call(0, '/api/char', { type: 'char.create', ...LOOK, name: `Secim${H}son` }, tok, 'sZ');
        assert.equal(sonra.status, 200); assert.equal(sonra.j.ok ? 'ok' : sonra.j.code, once >= CHAR.slots ? 'slots-full' : 'ok', JSON.stringify(sonra.j));
        await tutarli(D, S.st, u);
      }
      assert.deepEqual(S.hatalar, []);
    } finally { await S.kapat(); }
  });

  t('TECH02 geçmiş bozuk hesap: yarıda kalmış kayıt (next jetonunda, hesaba bağlı değil) silinmeden bağlanır; next alanı olmayan eski belge çalışır', async D => {
    const st = await D.ac(), env = { now: T0, rand: rng(7), dev: false, bots: false };
    // a) eski sürümün bıraktığı durum: bir karakter bağlı, ikinci kayıt 'h1#2' jetonuyla depoda ama belge next=2'de kalmış
    const c1 = await charOp(st, 'h1', 'char.create', { ...LOOK, name: 'BozukBir' }, env);
    const yetim = newPlayer({ name: 'BozukIki', faction: 'ocak', cls: 'mage', look: LOOK }, T0); yetim.akce = 4321; // ilerlemesi olan kayıt
    const yid = (await st.create('h1#2', yetim)).id;
    assert.equal((await acctGet(st, 'h1')).doc.next, 2); assert.equal((await acctGet(st, 'h1')).doc.chars.length, 1);
    const L = await charOp(st, 'h1', 'char.list', {}, env);
    assert.deepEqual(L.chars.map(c => c.id), [c1.id, String(yid)]); assert.equal(L.cur, c1.id, 'seçili karakter değişmemeli');
    const r = await st.byId(yid); assert.equal(r.state.akce, 4321, 'kaydın verisi korunmalı'); assert.equal(r.state.char.id, String(yid));
    const c3 = await charOp(st, 'h1', 'char.create', { ...LOOK, name: 'BozukUc' }, env); // eski sürümde burada kalıcı hata vardı
    assert.deepEqual((await acctGet(st, 'h1')).doc.chars.map(String), [c1.id, String(yid), c3.id]);
    assert.deepEqual((await D.jetonlar('h1#')).sort(), [c1.id, String(yid), c3.id].sort());
    // b) onarım olmadan doğrudan char.create: aynı sonuç (yetim bağlanır, yeni karakter bir sonraki numarayı alır)
    await charOp(st, 'h2', 'char.create', { ...LOOK, name: 'DogruBir' }, env); const y2 = (await st.create('h2#2', newPlayer({ name: 'DogruIki', faction: 'ocak', cls: 'mage', look: LOOK }, T0))).id;
    const d3 = await charOp(st, 'h2', 'char.create', { ...LOOK, name: 'DogruUc' }, env);
    const A2 = await acctGet(st, 'h2'); assert.ok(A2.doc.chars.map(String).includes(String(y2))); assert.ok(A2.doc.chars.map(String).includes(d3.id)); assert.equal(A2.doc.chars.length, 3);
    // c) next alanı olmayan eski belge: sayaç 1 sayılır ama 'h3#1' bağlı bir karaktere aittir → sayaç ilerler, çakışma olmaz
    const e1 = await charOp(st, 'h3', 'char.create', { ...LOOK, name: 'EskiBir' }, env); const A3 = await st.get(ACCT_COLL, 'h3');
    assert.equal(await st.commit([{ t: 'put', coll: ACCT_COLL, id: 'h3', doc: { chars: A3.doc.chars, cur: A3.doc.cur }, ver: A3.ver, k1: 'h3', n1: 0 }]), true);
    const e2 = await charOp(st, 'h3', 'char.create', { ...LOOK, name: 'EskiIki' }, env);
    assert.deepEqual((await acctGet(st, 'h3')).doc.chars.map(String), [e1.id, e2.id]);
    // d) yer doluyken fazladan kayıt: dokunulmaz (silinmez, bağlanmaz), hesap çalışmaya devam eder
    const c4 = await assert.rejects(() => charOp(st, 'h1', 'char.create', { ...LOOK, name: 'BozukDort' }, env), e => e.code === 'slots-full');
    assert.equal(c4, undefined); assert.equal(CHAR.slots, 3, 'test üç yer varsayar');
    const fazla = (await st.create('h1#4', newPlayer({ name: 'FazlaKayit', faction: 'ocak', cls: 'mage', look: LOOK }, T0))).id;
    assert.equal((await charOp(st, 'h1', 'char.list', {}, env)).chars.length, 3); assert.ok(await st.byId(fazla), 'fazla kayıt silinmemeli');
    assert.deepEqual(await charOp(st, 'h1', 'char.select', { id: c1.id }, env), { id: c1.id });
  });

  t('TECH09 promosyon: hesap başına bir kez (3 karakter → 1 ödül); eşzamanlı iki karakterde tam bir ödül; eski kullanım kaydı sayılır ve korunur', async D => {
    KOD ||= kodBul(ACILIS);
    const S = await ikiSunucu(D);
    try {
      // a) HTTP, sırayla üç karakter
      const tok = await S.hesap('promo1'), sonuc = [], yakut = [];
      for (let i = 0; i < 3; i++) {
        const c = await S.call(0, '/api/char', { type: 'char.create', ...LOOK, name: `Promo${i}a` }, tok, 'p'); assert.equal(c.j.ok, true, JSON.stringify(c.j));
        const y0 = c.j.state.yakut, r = await S.call(i, '/api/act', { type: 'promo.redeem', code: KOD }, tok, 'p');
        sonuc.push(r.j.ok ? 'ok' : r.j.code); yakut.push((r.j.ok ? r.j.state.yakut : (await S.st.byId(+c.j.result.id)).state.yakut) - y0);
      }
      assert.deepEqual(sonuc, ['ok', 'used-code', 'used-code']); assert.deepEqual(yakut, [100, 0, 0]);
      assert.equal((await S.call(0, '/api/act', { type: 'promo.redeem', code: KOD }, tok, 'p')).j.code, 'used-code');
      assert.equal((await S.st.query(PROMO_COLL, { k1: AUTHM.acctKey('promo1') })).length, 1);
      // geçersiz kod hesap kaydı bırakmaz
      assert.equal((await S.call(0, '/api/act', { type: 'promo.redeem', code: 'OLMAYANKOD' }, tok, 'p')).j.code, 'bad-code');
      // b) aynı karakterde 12 eşzamanlı istek (iki sunucu) → tam bir ödül
      const tok2 = await S.hesap('promo2'); const c2 = await S.call(0, '/api/char', { type: 'char.create', ...LOOK, name: 'PromoEs' }, tok2, 'q');
      const es = await Promise.all(Array.from({ length: 12 }, (_, i) => S.call(i, '/api/act', { type: 'promo.redeem', code: KOD }, tok2, 'q')));
      assert.equal(es.filter(x => x.j.ok).length, 1); assert.equal((await S.st.byId(+c2.j.result.id)).state.yakut - c2.j.state.yakut, 100);
      // c) aynı hesabın İKİ karakteriyle eşzamanlı kullanım (seçili karakter hesap düzeyinde olduğundan depo üstünden, iki depo bağlantısıyla)
      const stB = await D.ac(), env = { now: T0, rand: rng(3), dev: false, bots: false };
      for (let tur = 0; tur < 6; tur++) {
        const key = 'u:cift' + tur, a = await charOp(S.st, key, 'char.create', { ...LOOK, name: `Cift${tur}a` }, env), b = await charOp(S.st, key, 'char.create', { ...LOOK, name: `Cift${tur}b` }, env);
        const y0 = (await S.st.byId(+a.id)).state.yakut;
        const r = await Promise.allSettled(Array.from({ length: 8 }, (_, i) => dispatch(i % 2 ? stB : S.st, +(i % 2 ? b.id : a.id), { type: 'promo.redeem', code: KOD }, { ...env, acct: key })));
        assert.equal(r.filter(x => x.status === 'fulfilled').length, 1, `tur ${tur}`);
        for (const x of r) if (x.status === 'rejected') assert.ok(['used-code', 'conflict'].includes(x.reason?.code), String(x.reason?.stack || x.reason));
        assert.equal((await S.st.byId(+a.id)).state.yakut + (await S.st.byId(+b.id)).state.yakut - 2 * y0, 100, `tur ${tur}: hesaba toplam ödül`);
      }
      // d) geçmiş kayıt: eski sürümde iki karakter de kodu kullanmış (işaret yalnız karakterde, hesap belgesi yok). Ödüller geri
      //    alınmaz, işaretler durur; hesabın üçüncü karakteri artık kullanamaz.
      const key = 'u:eski', k = [];
      for (let i = 0; i < 3; i++) k.push(await charOp(S.st, key, 'char.create', { ...LOOK, name: `Eski${i}k` }, env));
      for (const c of k.slice(0, 2)) { const r = await S.st.byId(+c.id); r.state.promo = { [ACILIS]: T0 - 86400000 }; r.state.yakut += 100; assert.equal(await S.st.commit([{ t: 'player', id: r.id, state: r.state, ver: r.ver }]), true); }
      const once = []; for (const c of k) once.push((await S.st.byId(+c.id)).state.yakut);
      for (const c of k) await assert.rejects(() => dispatch(S.st, +c.id, { type: 'promo.redeem', code: KOD }, { ...env, acct: key }), e => e.code === 'used-code');
      const sonra = []; for (const c of k) sonra.push((await S.st.byId(+c.id)).state.yakut);
      assert.deepEqual(sonra, once); assert.equal((await S.st.byId(+k[0].id)).state.promo[ACILIS], T0 - 86400000);
      assert.deepEqual(S.hatalar, []);
    } finally { await S.kapat(); }
  });
}
