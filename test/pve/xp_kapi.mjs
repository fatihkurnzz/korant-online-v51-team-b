// son2 (2026-12-02) XP_POLICY benzetiminde ilerleme kapısı günlüğü. XP_POLICY.mjs kaynağını değiştirmeden, her bölüm savaşına
// (ön cephe ya da tekrar) bir günlük satırı ekleyerek koşar: {path, tier, day, lvl, stage, frontier, win, il, wr}.
// Rastgelelik ve karar akışı aynı (yalnız okuma). Kullanım (XP_POLICY ortam değişkenleri geçerli):
//   KAPI_LOG=/tmp/x.jsonl node test/pve/xp_kapi.mjs <oyun-son kökü>
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
let src = readFileSync(join(here, 'XP_POLICY.mjs'), 'utf8');
const hook = "const win=fight('stage',{stage:st.id},100000+d*1000+v*100+i);";
if (!src.includes(hook)) throw new Error('XP_POLICY.mjs kancası bulunamadı');
src = src.replace(hook, hook + "{const wr=p.items.find(x=>x.id===h.eq.wr);appendFileSync(process.env.KAPI_LOG,JSON.stringify({path,tier,day:d+1,lvl:p.lvl,stage:st.id,frontier:!failed&&st===frontier,win,il:globalThis.__HIL(p,'h0'),wr:wr?.b||null,wp:wr?.p??null})+'\\n');}");
if (!/import\s*\{[^}]*appendFileSync/.test(src)) src = "import { appendFileSync } from 'node:fs';\n" + src;
globalThis.__HIL = (await import(pathToFileURL(join(process.argv[2].startsWith('/') ? process.argv[2] : join(process.cwd(), process.argv[2]), 'shared', 'hero.js')))).heroItemLevel;
const tmp = join('/tmp', `xp_kapi_${process.pid}.mjs`);
writeFileSync(tmp, src);
await import(pathToFileURL(tmp));
