// CONT-01: Ana görev DAG analizi (gerçek MQ verisi): bölüm sırası ile önkoşul bölümü çelişkisi, seviye kapıları, zorunlu (sefer) düğümlerin
// klan/sosyal şartı, tanıtılmayan sistemler. node anagorev_dag.mjs <oyun-son> <çıktı.json>
import fs from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const ROOT = resolve(process.argv[2]); const load = n => import(pathToFileURL(resolve(ROOT, 'shared', n + '.js')));
const A = await load('anagorev'), C = await load('content');
const by = A.MQ_BY, out = { n: A.MQ.length, ileri_bagimlilik: [], seviye_kapisi: [], klan_bagimli: [], go_dagilim: {} };
const ch = id => by[id]?.ch;
for (const n of A.MQ) {
  for (const q of n.pre || []) if (ch(q) > n.ch) out.ileri_bagimlilik.push(`${n.id}(b${n.ch}) ← ${q}(b${ch(q)})`);
  const L = A.mqMinLevel(n); if (L > 1) out.seviye_kapisi.push({ id: n.id, b: n.ch, ad: n.ad, sv: L, go: n.go, zorunlu: A.mqRequired(n) });
  out.go_dagilim[n.go] = (out.go_dagilim[n.go] || 0) + 1;
}
// klan şartı: düğümün kendisi ya da önkoşul zinciri klana bağlı mı (go/v içinde clan)
const klan = id => { const n = by[id]; return /clan|klan/i.test(n.go || '') || /clanJoined|p\.clan/.test(String(n.v)); };
const zincir = (id, s = new Set()) => { for (const q of by[id].pre || []) if (!s.has(q)) { s.add(q); zincir(q, s); } return s; };
for (const n of A.MQ) { const kz = [...zincir(n.id)].filter(klan); if (klan(n.id) || kz.length) out.klan_bagimli.push({ id: n.id, b: n.ch, kendisi: klan(n.id), zincirde: kz }); }
out.klan_UNLOCK = C.UNLOCK.clan; out.ilk_bolum_seviye = out.seviye_kapisi.filter(x => x.b <= 2);
// sistemler: UNLOCK anahtarları ile go dağılımı — ana görevde hiç geçmeyen açılışlar
const goSet = new Set(Object.keys(out.go_dagilim).map(x => String(x).toLowerCase()));
out.unlock_anahtarlari = Object.keys(C.UNLOCK); out.ana_gorevde_gecmeyen = Object.keys(C.UNLOCK).filter(k => ![...goSet].some(g => g.includes(k.toLowerCase())));
fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1)); console.log(JSON.stringify({ ...out, go_dagilim: undefined, seviye_kapisi: out.seviye_kapisi.length }, null, 1).slice(0, 3000));
