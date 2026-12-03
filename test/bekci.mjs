// Test bekçisi (docs/fable/regresyon/DUZELTME.md): duvar saati sınırı YERİNE CPU süresi sınırı + ilerleme bekçisi.
// Kullanım: node test/bekci.mjs --cpu <CPU-sn> [--durgun <sn>=120] [--tavan <sn>=3600] [--ad <ad>] -- komut arg...
//  - CPU sınırı: komut bir alt kabukta `ulimit -t <CPU-sn>` ile çalışır (RLIMIT_CPU; yükten bağımsız, sonsuz döngüyü yakalar).
//  - Bekçi: komutun ÇIKTISI (bayt) VE süreç grubunun CPU sayacı (/proc/*/stat utime+stime) birlikte <durgun> sn ilerlemezse
//    "ASKI" der; kanıt yazar (son ilerleme anı, son çıktı satırları, süreçlerin durum/wchan'ı, node süreçlerinden JS yığını
//    raporu: --report-on-signal SIGUSR2) ve grubu öldürür (çıkış 124).
//  - Yavaş ama ilerleyen test öldürülmez: yükte CPU payı düşük olsa da CPU sayacı ilerler.
//  - <tavan> yalnız yedek duvar saati sınırıdır (çok geniş); aşılırsa "TAVAN (yedek)" (çıkış 124).
// Komutun stdout/stderr'i olduğu gibi aktarılır; bekçi kendi satırlarını stderr'e "BEKCI " önekiyle yazar.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const a = process.argv.slice(2), ayrac = a.indexOf('--'); if (ayrac < 0) { console.error('kullanım: bekci.mjs --cpu N [--durgun S] [--tavan T] [--ad AD] -- komut ...'); process.exit(2); }
const opt = {}; for (let i = 0; i < ayrac; i += 2) opt[a[i].replace(/^--/, '')] = a[i + 1];
const komut = a.slice(ayrac + 1), CPU = opt.cpu !== undefined ? +opt.cpu : 0, DURGUN = +(opt.durgun || 120), TAVAN = opt.tavan !== undefined ? +opt.tavan : 0, AD = opt.ad || path.basename(komut.at(-2) || komut[0] || '?');
const HZ = 100; // /proc stat saat tıkı (Linux varsayılan USER_HZ)
const RAPOR = fs.mkdtempSync(path.join(os.tmpdir(), 'bekci-'));
const env = { ...process.env, NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --report-on-signal --report-signal=SIGUSR2 --report-directory=${RAPOR}`.trim() };
const t0 = Date.now(), sn = () => +((Date.now() - t0) / 1000).toFixed(1), load = () => fs.readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ');
const yaz = s => process.stderr.write(`BEKCI ${AD}: ${s}\n`);
const c = CPU > 0
  ? spawn('bash', ['-c', 'ulimit -t "$0" || exit 97; exec "$@"', String(CPU), ...komut], { detached: true, stdio: ['ignore', 'pipe', 'pipe'], env })
  : spawn(komut[0], komut.slice(1), { detached: true, stdio: ['ignore', 'pipe', 'pipe'], env });
let bayt = 0, son = []; const al = (hedef) => d => { bayt += d.length; hedef.write(d); son = son.concat(String(d).split('\n').filter(Boolean)).slice(-6); };
c.stdout.on('data', al(process.stdout)); c.stderr.on('data', al(process.stderr));
// süreç grubunun (pgid = c.pid) süreçleri ve CPU'su; ölen süreçlerin CPU'su son okunan değerle korunur (sayaç geri gitmesin)
const gorulen = new Map();
function grup() { const r = []; for (const d of fs.readdirSync('/proc')) { if (!/^\d+$/.test(d)) continue; try { const s = fs.readFileSync(`/proc/${d}/stat`, 'utf8'), k = s.lastIndexOf(') '), f = s.slice(k + 2).split(' ');
  if (+f[2] !== c.pid) continue; const cpu = (+f[11] + +f[12]) / HZ; gorulen.set(d, cpu); r.push({ pid: +d, ad: s.slice(s.indexOf('(') + 1, k), durum: f[0], cpu }); } catch { } } return r; }
const toplamCpu = () => [...gorulen.values()].reduce((x, y) => x + y, 0);
let sonBayt = 0, sonCpu = -1, sonIlerleme = Date.now(), sonIlerlemeSn = 0, bitti = false, hukum = null;
const kanit = async () => { const g = grup(); const sur = g.map(p => { let wchan = ''; try { wchan = fs.readFileSync(`/proc/${p.pid}/wchan`, 'utf8'); } catch { } return `${p.pid} ${p.ad} durum=${p.durum} cpu=${p.cpu.toFixed(2)}s wchan=${wchan || '-'}`; });
  for (const p of g) if (/node/.test(p.ad)) try { process.kill(p.pid, 'SIGUSR2'); } catch { }
  await new Promise(r => setTimeout(r, 3000)); const yig = [];
  for (const f of fs.readdirSync(RAPOR)) try { const j = JSON.parse(fs.readFileSync(path.join(RAPOR, f), 'utf8')); const st = (j.javascriptStack?.stack || []).filter(x => x && !/^Unavailable/.test(x));
    const tut = (j.libuv || []).filter(h => h.is_active && h.type !== 'async').map(h => h.type + (h.remoteEndpoint ? `→${h.remoteEndpoint.host}:${h.remoteEndpoint.port}` : ''));
    yig.push(`pid ${j.header?.processId}: ` + (st.length ? st.slice(0, 8).join(' | ') : `JS yığını boş (olay döngüsü boşta bekliyor); etkin libuv tutamakları: ${tut.join(', ') || '-'}`)); } catch { }
  return { sur, yig: yig.length ? yig : ['(JS yığını alınamadı: süreç durdurulmuş ya da rapor yazılamadı)'] }; };
const oldur = () => { try { process.kill(-c.pid, 'SIGKILL'); } catch { } };
const iv = setInterval(async () => { if (bitti || hukum) return; grup(); const cpu = toplamCpu();
  if (bayt !== sonBayt || cpu > sonCpu + 0.005) { sonBayt = bayt; sonCpu = Math.max(sonCpu, cpu); sonIlerleme = Date.now(); sonIlerlemeSn = sn(); }
  const durgun = (Date.now() - sonIlerleme) / 1000;
  if (durgun > DURGUN || (TAVAN > 0 && sn() > TAVAN)) { hukum = durgun > DURGUN ? 'ASKI' : 'TAVAN';
    yaz(`${hukum === 'ASKI' ? `ASKI: ${DURGUN} sn boyunca ne çıktı ne CPU sayacı ilerledi` : `TAVAN (yedek duvar saati ${TAVAN} sn) aşıldı; test hâlâ ilerliyordu`}. duvar=${sn()}s cpu=${cpu.toFixed(2)}s son_ilerleme=${sonIlerlemeSn}s (çıktı ${bayt} bayt) load=${load()}`);
    yaz('son çıktı: ' + (son.length ? son.map(s => s.slice(0, 200)).join(' ⏎ ') : '(hiç çıktı yok)'));
    const k = await kanit(); for (const s of k.sur) yaz('süreç ' + s); for (const s of k.yig) yaz('JS yığını ' + s.slice(0, 900));
    oldur(); } }, 1000);
c.on('exit', (kod, sinyal) => { bitti = true; clearInterval(iv); grup(); const cpu = toplamCpu();
  let rc = kod ?? 1;
  if (hukum) rc = 124;
  else if (sinyal === 'SIGXCPU' || (sinyal === 'SIGKILL' && cpu >= CPU - 1) || kod === 152) { yaz(`CPU SINIRI AŞILDI (ulimit -t ${CPU}): cpu=${cpu.toFixed(1)}s duvar=${sn()}s — sonsuz döngü ya da beklenmedik iş artışı. son çıktı: ${son.join(' ⏎ ').slice(0, 400)}`); rc = 152; }
  else if (sinyal) rc = 128;
  yaz(`bitti rc=${rc} duvar=${sn()}s cpu=${cpu.toFixed(1)}s (sınır ${CPU}) load=${load()}`);
  try { fs.rmSync(RAPOR, { recursive: true, force: true }); } catch { }
  // çıktı akışları boşalsın
  setTimeout(() => process.exit(rc), 50); });
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { oldur(); process.exit(130); });
