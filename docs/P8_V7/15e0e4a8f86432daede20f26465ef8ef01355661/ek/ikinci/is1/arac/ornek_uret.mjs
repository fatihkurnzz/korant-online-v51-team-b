// Unity/Jint tekrar örnekleri: web dışa aktarım kaydından başlayıp Unity köprüsünün ortam kuralıyla (her komutta
// rand = rng(tohum), nonce = rng(tohum ^ 0x5bd1e995); DunyaMotoru.cs `ortam`) düz komut listesi üretir ve Node'da çalıştırır.
// Kural dışı hiçbir şey yok: komutlar oyuncunun gönderebildiği dünya işlemleridir; kayıt alanı düzenlenmez.
// Kullanım: node ornek_uret.mjs <oyun-son> <senaryo.json> <çıktı.json>
//   senaryo: { ad, aciklama, baslangic: <web kaydı yolu>, t0, tohum0, adimlar: [ {ping} | {cmd:{...}} | {savas:{...}} | {tekrarBitir:1} | {tekrar:{...}, beklenenKod} | {yeniden_ac:1} ] }
// Doğrulama: node ornek_uret.mjs <oyun-son> --dogrula <örnek.json>  (komut listesini baştan oynatır, her sonucu ve son durumu karşılaştırır)
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const [ROOT, A, B] = process.argv.slice(2);
const R = resolve(ROOT), imp = n => import(pathToFileURL(resolve(R, 'shared', n + '.js')));
const M = Object.assign({}, ...await Promise.all(['memstore', 'world', 'battle', 'modes', 'rng'].map(imp)));
const api = readFileSync(resolve(R, 'js/api.js'), 'utf8');
const SAVE_V = Number(/export const SAVE_V = (\d+)/.exec(api)?.[1]);

const sha = s => createHash('sha256').update(s).digest('hex');
// kanonik JSON: anahtarlar sıralı (Jint/Node anahtar sırası farkı karşılaştırmayı bozmasın)
const kanon = v => Array.isArray(v) ? '[' + v.map(kanon).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + kanon(v[k])).join(',') + '}' : JSON.stringify(v);
const ortam = (now, tohum) => { const r = M.rng(tohum >>> 0), z = M.rng((tohum ^ 0x5bd1e995) >>> 0); return { now, rand: r, nonce: () => Math.floor(z() * 4294967296), dev: false, bots: true, kor: true, localRunes: true, guard: false, acct: 'local' }; };

async function ac(raw) { const d = JSON.parse(raw); if (d.v !== SAVE_V) throw new Error('kayıt sürümü'); const s = new M.MemoryStore(); s.load(d.dump); return s; }
async function gonder(s, json, now, tohum) {
  Date.now = () => now;
  try { const r = await M.dispatch(s, 1, JSON.parse(json), ortam(now, tohum)); return { ok: true, sonuc: r.result }; }
  catch (e) { if (!e?.code) throw e; return { ok: false, kod: e.code, done: e.info?.done ? 1 : 0 }; }
}
const ozetle = p => ({ lvl: p.lvl, xp: p.xp, akce: p.akce, yakut: p.yakut, energy: p.energy, stones: p.stones, wins: p.stats?.wins, tut: p.tut?.end || p.tut?.s,
  mq: Object.keys(p.mq?.done || {}).sort(), destan: Object.keys(p.destan?.done || {}).sort(), olagan: Object.keys(p.stages || {}).length, items: p.items.length, battle: p.battle ? p.battle.id : null });

async function uret(sen) {
  const raw = readFileSync(resolve(dirname(B === undefined ? '.' : A), sen.baslangic), 'utf8');
  let s = await ac(raw); const komutlar = []; let t = sen.t0, tohum = sen.tohum0 >>> 0, son = null;
  const kos = async (obj, not) => { const json = JSON.stringify(obj); t += 3000; tohum = (tohum + 1) >>> 0; const r = await gonder(s, json, t, tohum);
    komutlar.push({ json, zaman: t, tohum, ok: r.ok, kod: r.ok ? null : r.kod, ...(not ? { not } : {}) }); return r; };
  const adim = async a => {
    if (a.ping) await kos({ type: 'ping' });
    else if (a.cmd) await kos(a.cmd);
    else if (a.kusanTut) { const q = (await s.byId(1)).state; await kos({ type: 'item.equip', id: q.tut?.f?.buyId, slot: 'wr' }, 'tüccardan alınan öğretici silahı (kimlik kayıttan)'); }
    else if (a.tekrarSavas) { const once = ozetle((await s.byId(1)).state); await adim({ savas: a.tekrarSavas }); const sonra = ozetle((await s.byId(1)).state);
      komutlar.at(-1).not = 'bitmiş bölüme yeniden giriş: ilk bitiriş ödülü ikinci kez verilmemeli'; komutlar.at(-1).fark = Object.fromEntries(['akce', 'yakut', 'xp', 'lvl', 'items', 'energy'].filter(k => once[k] !== sonra[k]).map(k => [k, [once[k], sonra[k]]])); }
    else if (a.savas) {
      const st = await kos({ type: 'battle.start', ...a.savas }, 'savaş başı'); if (!st.ok) return;
      const b = st.sonuc.battle, m = new M.Battle(M.setupOf(b)); let r = m.advance(); const acts = [];
      while (!r.over) { const c = m.autoChoice(); const h = await kos({ type: 'battle.act', id: b.id, i: acts.length, c }); if (!h.ok) break; acts.push(c); r = m.advance(c, h.sonuc.nz); }
      son = { id: b.id, acts }; const f = await kos({ type: 'battle.finish', id: b.id, actions: acts }, 'savaş sonu (oto seçim, istemcinin göreceği motor)');
      komutlar.at(-1).kazandi = !!f.sonuc?.win;
    } else if (a.tekrarBitir) { const once = ozetle((await s.byId(1)).state); const r = await kos({ type: 'battle.finish', id: son.id, actions: son.acts }, 'çift sonuç: ödül ikinci kez verilmemeli');
      const sonra = ozetle((await s.byId(1)).state); komutlar.at(-1).cuzdanAyni = JSON.stringify([once.akce, once.yakut, once.xp, once.items, once.stones]) === JSON.stringify([sonra.akce, sonra.yakut, sonra.xp, sonra.items, sonra.stones]); }
    else if (a.tekrar) { const once = ozetle((await s.byId(1)).state); await kos(a.tekrar, 'yeniden giriş/ikinci talep'); const sonra = ozetle((await s.byId(1)).state);
      komutlar.at(-1).cuzdanAyni = JSON.stringify([once.akce, once.yakut, once.xp, once.items]) === JSON.stringify([sonra.akce, sonra.yakut, sonra.xp, sonra.items]); }
    else if (a.yeniden_ac) { const d = JSON.stringify({ v: SAVE_V, dump: s.dump() }); s = await ac(d); komutlar.push({ yeniden_ac: 1, kayit_sha256: sha(d) }); }
  };
  for (const a of sen.adimlar) await adim(a);
  const p = (await s.byId(1)).state;
  return { ad: sen.ad, aciklama: sen.aciklama, motor: 'Node (web shared, aday 15e0e4a8)', ortam: 'Unity DunyaOrtami: rand=rng(tohum), nonce=rng(tohum^0x5bd1e995), bots/kor açık, guard/dev kapalı, acct=local',
    baslangic: { dosya: sen.baslangic, sha256: sha(raw), v: SAVE_V }, komutlar, beklenen: { ozet: ozetle(p), durum_kanonik_sha256: sha(kanon(p)) } };
}
async function dogrula(o, dosya) {
  const raw = readFileSync(resolve(dirname(dosya), o.baslangic.dosya), 'utf8'); if (sha(raw) !== o.baslangic.sha256) throw new Error('başlangıç SHA farklı');
  let s = await ac(raw), hata = 0;
  for (const k of o.komutlar) {
    if (k.yeniden_ac) { const d = JSON.stringify({ v: SAVE_V, dump: s.dump() }); if (sha(d) !== k.kayit_sha256) { hata++; console.log('FARK yeniden açma kaydı'); } s = await ac(d); continue; }
    const r = await gonder(s, k.json, k.zaman, k.tohum);
    if (r.ok !== k.ok || (r.ok ? null : r.kod) !== k.kod) { hata++; console.log('FARK', k.json.slice(0, 80), r.ok, r.kod); }
  }
  const p = (await s.byId(1)).state, h = sha(kanon(p));
  if (h !== o.beklenen.durum_kanonik_sha256) { hata++; console.log('FARK son durum', h); }
  console.log(JSON.stringify({ ornek: o.ad, komut: o.komutlar.length, fark: hata })); return hata;
}
if (A === '--dogrula') process.exit(await dogrula(JSON.parse(readFileSync(B, 'utf8')), B) ? 1 : 0);
const sen = JSON.parse(readFileSync(A, 'utf8'));
const o = await uret(sen); writeFileSync(B, JSON.stringify(o, null, 1));
console.log(JSON.stringify({ ornek: o.ad, komut: o.komutlar.length, ozet: o.beklenen.ozet, sha: o.beklenen.durum_kanonik_sha256 }));
