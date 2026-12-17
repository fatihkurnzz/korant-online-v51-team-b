// arena.list eşitliği + CPU (docs/fable/regresyon/DUZELTME.md, adım 5): pvpops.js botInBand ırkı botParty'den ÖNCE tohumdan türetir.
// Davranış aynı kalmalı: 500 farklı oyuncu durumu için arena.list (önbelleksiz, refresh) sonucu ve yazılan kayıt ÖNCEKİ kaynakla bayt bayt aynı.
// Önceki kaynak: ORTAM ONCE_KOK (varsayılan /tmp/r_once/oyun-son) ya da git'ten (`git archive <ONCE_REV|HEAD~> oyun-son/shared`).
// Önceki kaynak bulunamazsa test ATLANDI yazar ve başarısız çıkar (V7 F06: atlanan kontrol geçti sayılmaz).
// Kullanım: node --experimental-default-type=module test/birim/arena_liste_esit.mjs oyun-son [N=500]
import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import fs from 'node:fs'; import { execSync } from 'node:child_process'; import os from 'node:os';
// N: kanıt koşusu 500 (DUZELTME.md); varsayılan 500 (önceki kaynakla ~0,3 sn CPU/çağrı; artık sınırsız: varsayılan 500)
const yeniKok = resolve(process.argv[2] || 'oyun-son'), N = +(process.argv[3] || process.env.ARENA_ESIT_N || 500);
let yeniKokSinanan = yeniKok;
let onceKok = process.env.ONCE_KOK || '/tmp/r_once/oyun-son', kaynak = 'ONCE_KOK';
let yeniEtiket = 'çalışma ağacı';
if (!fs.existsSync(join(onceKok, 'shared/pvpops.js'))) {
  // V7 F06 düzeltmesi: eski yol, yeni shared/ ağacına yalnız eski pvpops.js'i koyuyordu; eski dosya artık var olmayan
  // pvp.js dışa aktarımlarına (FARM…) bağlı olduğundan taban hiç yüklenmiyor, test sessizce "kendi içinde" kipine düşüyordu.
  // Şimdi değişikliğin kendisi tutarlı tarihsel ağaçlarla sınanır: shared/ @ TABAN~ (önce) ↔ shared/ @ TABAN (sonra).
  // Taban tam SHA; sığ klonda nesne yoksa uzaktan getirilir; bulunamazsa ATLANDI yazılır ve test BAŞARISIZ çıkar.
  const TABAN = process.env.ONCE_REV || '1051e43fb1d7acf89e06a65be202e4a6268994c5', kok0 = resolve(yeniKok, '..');
  try { execSync(`git cat-file -e ${TABAN}~^{commit}`, { cwd: kok0, stdio: 'ignore' }); }
  catch { try { execSync(`git fetch -q --depth=2 origin ${TABAN}`, { cwd: kok0, stdio: 'ignore' }); } catch { } }
  const cikar = rev => { const d = fs.mkdtempSync(join(os.tmpdir(), 'arena-esit-'));
    try { execSync(`git archive ${rev} oyun-son/shared | tar -x -C ${d}`, { cwd: kok0, stdio: ['ignore', 'ignore', 'ignore'], shell: '/bin/bash' }); } catch { }
    return join(d, 'oyun-son'); };
  onceKok = cikar(TABAN + '~'); kaynak = 'git ' + TABAN + '~';
  const sonra = cikar(TABAN);
  if (fs.existsSync(join(sonra, 'shared/pvpops.js'))) { yeniKokSinanan = sonra; yeniEtiket = 'git ' + TABAN; } else onceKok = '/yok';
}
const onceVar = fs.existsSync(join(onceKok, 'shared/pvpops.js'));
const yukle = async kok => { const L = n => import(pathToFileURL(join(kok, 'shared', n + '.js')).href); const [W, M, B, R, C] = await Promise.all([L('world'), L('memstore'), L('bots'), L('rng'), L('content')]); return { dispatch: W.dispatch, MemoryStore: M.MemoryStore, botPlayer: B.botPlayer, rng: R.rng, UNLOCK: C.UNLOCK }; };
const Y = await yukle(yeniKokSinanan), O = onceVar ? await yukle(onceKok) : Y;
const now = Date.parse('2026-12-02T12:00:00+03:00'), cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
// oyuncu durumu k: seviye, kalite, ırk, puan tohumdan; yapay oyuncu iskeleti gerçek oyuncuya çevrilir
function durum(M, k) { const r = M.rng(0x51a7e + k * 7919); const lvl = Math.max(M.UNLOCK.arena || 1, 12 + Math.floor(r() * 54)), q = r(), f = r() < 0.5 ? 'ocak' : 'sancak';
  const p = M.botPlayer((900001 + k * 104729) >>> 0, lvl, q, f, 'default'); delete p.bot; p.tut.end = 'skip'; p.createdAt = now - 20 * 86400000; p.name = 'Esit' + k; p.arena.rating = 800 + Math.floor(r() * 900);
  if (k % 3 === 0) { for (const h of Object.values(p.heroes)) h.eq = {}; p.items = []; } // üçte biri kuşanmamış (yeni hesap / sunucu kipi testi gibi: eşya seviyesi aralığı uzak, arama uzun)
  return p; }
async function liste(M, k) { const st = new M.MemoryStore(), { id } = await st.create('t' + k, durum(M, k)); const env = { now, rand: M.rng(0xa11ce + k), dev: false };
  const t = cpu(); const out = await M.dispatch(st, id, { type: 'arena.list', refresh: true }, env); const ms = cpu() - t;
  return { s: JSON.stringify({ result: out.result, state: out.state }), ms }; }
const sonuc = { n: N, once_kaynak: onceVar ? kaynak : 'YOK (ATLANDI)', yeni_kaynak: yeniEtiket, esit: 0, farkli: [], cpu_ms: { once: [], yeni: [] } };
await liste(O, 0); await liste(Y, 0); // ısınma (modül/JIT) ölçüme girmesin
for (let k = 0; k < N; k++) {
  const a = await liste(O, k), b = await liste(Y, k);
  if (a.s === b.s) sonuc.esit++; else if (sonuc.farkli.length < 5) { let i = 0; while (a.s[i] === b.s[i]) i++; sonuc.farkli.push({ k, konum: i, once: a.s.slice(i - 80, i + 80), yeni: b.s.slice(i - 80, i + 80) }); }
  sonuc.cpu_ms.once.push(a.ms); sonuc.cpu_ms.yeni.push(b.ms);
}
const oz = l => { const s = [...l].sort((x, y) => x - y); return { ort: +(s.reduce((x, y) => x + y, 0) / s.length).toFixed(1), p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * 0.95)].toFixed(1), maks: +s.at(-1).toFixed(1) }; };
sonuc.cpu_ms = { once: oz(sonuc.cpu_ms.once), yeni: oz(sonuc.cpu_ms.yeni) };
console.log(JSON.stringify(sonuc, null, 1));
if (!onceVar) { console.error('ATLANDI: önceki kaynak yok; kendi içinde eşitlik kabul kanıtı değildir'); process.exit(1); }
process.exit(sonuc.esit === N ? 0 : 1);
