// O-11 (B3 isteği, B2 uyguladı): mail.delete — kendi postasını ekleri VERİLMEDEN siler; satış/sistem postası reddedilir;
// başkasının postası silinemez; çanta doluyken eşyalı posta silinir; eşzamanlı 24 istekte tek başarı; ulus postası gizlenir.
//   node test/birim/posta_sil.mjs <oyun-son>
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son'), load = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [{ MemoryStore }, { dispatch }, { newPlayer, tick }, { rng }, { BAG_LIMIT }] = await Promise.all(['memstore', 'world', 'state', 'rng', 'content'].map(load));
const D = 86400000, now = Date.UTC(2026, 11, 7, 12);
const store = new MemoryStore();
const yeni = async (ad, f) => { const p = newPlayer({ name: ad, faction: f, cls: 'warrior' }, now - 10 * D); p.tut.end = 'skip'; p.lvl = 30; p.akce = 5000; tick(p, now); return (await store.create(ad, p)).id; };
const A = await yeni('Posta A', 'sancak'), B = await yeni('Posta B', 'ocak');
const act = async (pid, type, args = {}, s = 7) => (await dispatch(store, pid, { type, ...args }, { now, rand: rng(s), dev: false, bots: false })).result;
const hata = async (f, kod) => { await assert.rejects(f, e => e.code === kod, kod); };
const kayit = async id => (await store.byId(id)).state;
let n = 0; const ok = (v, m) => { assert.ok(v, m); n++; };
// Depoya doğrudan posta belgeleri (mail() biçimi: k1 = alıcı)
let sira = 1;
const koy = async (to, doc) => { const id = 'tm' + sira++; const ops = [{ t: 'put', coll: 'mail', id, doc: { to, text: 'deneme', give: [], at: now, ...doc }, ver: null, k1: String(to), n1: now }]; await store.commit(ops); return id; };
const listele = async pid => (await act(pid, 'mail.list')).mail;
const ilk = await koy(A, {}); ok((await listele(A)).some(m => m.id === ilk), 'fikstür: depoya yazılan posta listede');

// 1) ekli posta (akçe + eşya) ekleri verilmeden silinir; akçe/çanta değişmez
const a0 = await kayit(A);
const ekli = await koy(A, { give: [{ t: 'akce', n: 777 }], item: { b: 'w:sword:2', g: 1, p: 5 } });
await act(A, 'mail.delete', { id: ekli });
const a1 = await kayit(A);
ok(a1.akce === a0.akce, 'akçe verilmedi'); ok(a1.items.length === a0.items.length, 'eşya verilmedi');
ok(!(await listele(A)).some(m => m.id === ekli), 'posta listeden kalktı');
ok(await store.get('mail', ekli) === null, 'depodan silindi');
await hata(() => act(A, 'mail.delete', { id: ekli }), 'no-mail'); n++;

// 2) çanta doluyken eşyalı posta: claim 'bag-full', delete çalışır
const lim = BAG_LIMIT;
{ const s = await store.byId(A); const st = s.state; while (st.items.length < lim) st.items.push({ id: st.nextItem++, b: 'w:sword:2', g: 1, p: 5 }); await store.save(A, st, s.ver); }
const dolu = await kayit(A);
assert.ok(dolu.items.length >= lim, 'fikstür: çanta dolu');
{
  const es = await koy(A, { item: { b: 'w:sword:2', g: 1, p: 5 } });
  await hata(() => act(A, 'mail.claim', { id: es }), 'bag-full'); n++;
  await act(A, 'mail.delete', { id: es }); ok(!(await listele(A)).some(m => m.id === es), 'çanta doluyken silindi');
}

// 3) başkasının postası silinemez
const baska = await koy(B, { give: [{ t: 'akce', n: 5 }] });
await hata(() => act(A, 'mail.delete', { id: baska }), 'no-mail'); n++;
ok((await listele(B)).some(m => m.id === baska), 'B postası duruyor');

// 4) pazar satış postası reddedilir, akçe korunur
const satis = await koy(A, { give: [{ t: 'akce', n: 1234 }], listing: 'L1' });
await hata(() => act(A, 'mail.delete', { id: satis }), 'mail-listing'); n++;
ok((await listele(A)).some(m => m.id === satis), 'satış postası duruyor');

// 5) sistem postaları reddedilir (hoş geldin, tek karakter iadesi)
await hata(() => act(A, 'mail.delete', { id: 'welcome' }), 'mail-system'); n++;
await hata(() => act(A, 'mail.delete', { id: 'solo-iade' }), 'mail-system'); n++;
ok((await listele(A)).some(m => m.id === 'welcome'), 'hoş geldin postası duruyor');

// 6) ulus postası gizlenir (claim ile aynı davranış)
await act(A, 'mail.delete', { id: 'f:x1' }); ok((await kayit(A)).mfHide.includes('f:x1'), 'ulus postası gizlendi');

// 7) eşzamanlı 24 silme isteği → tam bir başarı
const es2 = await koy(A, { give: [{ t: 'akce', n: 50 }] });
const rs = await Promise.allSettled(Array.from({ length: 24 }, (_, i) => act(A, 'mail.delete', { id: es2 }, 100 + i)));
ok(rs.filter(r => r.status === 'fulfilled').length === 1, 'tek başarı: ' + rs.filter(r => r.status === 'fulfilled').length);
ok(rs.filter(r => r.status === 'rejected').every(r => r.reason.code === 'no-mail' || r.reason.code === 'conflict' || r.reason.code === 'busy'), 'diğerleri reddedildi');

// 8) yazma işlemi: READ_ONLY değil (kayıt sürümü artar)
const v0 = (await store.byId(A)).ver; const es3 = await koy(A, {}); await act(A, 'mail.delete', { id: es3 }); ok((await store.byId(A)).ver !== v0, 'yazma işlemi olarak işlendi');
console.log(`posta_sil: ${n} denetim GECTI`);
