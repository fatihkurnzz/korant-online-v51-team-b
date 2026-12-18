// P8 A2-05: kural kimliği sıralaması yerel ayardan bağımsız. node --experimental-default-type=module test/birim/p8_kimlik_sira.mjs <oyun-son>
// Denetler: kimlikSira, yazdırılabilir ASCII'nin bütün 2 karakterlik çiftlerinde ve gerçek kimlik kümelerinde (beceri, eşya, yaratık,
// yapay rakip adı) en-US localeCompare işaretiyle birebir aynı (mevcut sonuçlar değişmez); tr-TR'de değişen 'I'/'i' örneğinde
// kimlikSira en-US sırasını verir; kurallarda seçeneksiz localeCompare kalmadı.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
const K = resolve(process.argv[2] || 'oyun-son');
let ok = 0, bad = 0; const t = (k, m) => { if (k) ok++; else { bad++; console.log('KALDI', m); } };
const { kimlikSira } = await import(join(K, 'shared/rng.js'));
const en = new Intl.Collator('en-US'), tr = new Intl.Collator('tr-TR'), sg = x => Math.sign(x);
const A = []; for (let c = 32; c < 127; c++) A.push(String.fromCharCode(c));
const ikili = []; for (const a of A) for (const b of A) ikili.push(a + b);
let fark = 0; for (let i = 0; i < ikili.length; i += 7) for (let j = 0; j < ikili.length; j += 11) { const a = ikili[i], b = ikili[j]; if (sg(kimlikSira(a, b)) !== sg(en.compare(a, b))) { if (fark++ < 3) console.log('fark', JSON.stringify(a), JSON.stringify(b)); } }
t(fark === 0, `ASCII çiftleri en-US ile ${fark} farklı`);
const { SKILLS } = await import(join(K, 'shared/skills.js')); const { MOBS } = await import(join(K, 'shared/zones.js'));
const items = await import(join(K, 'shared/items.js'));
const kume = [...Object.keys(SKILLS), ...Object.keys(MOBS || {}), ...Object.keys(items.ITEM_BASES || items.ITEMS || {}), 'Ia', 'ia', 'IA', 'iA', 'bot_I', 'bot_i', 'b1', 'B1', 'a_b', 'a-b', 'ab'];
let kf = 0; for (const a of kume) for (const b of kume) if (sg(kimlikSira(a, b)) !== sg(en.compare(a, b))) kf++;
t(kf === 0 && kume.length > 200, `gerçek kimlik kümesi (${kume.length}) en-US ile ${kf} farklı`);
t(sg(tr.compare('Ia', 'ia')) !== sg(en.compare('Ia', 'ia')), 'tr-TR farkı bu Node ICU ile gözlenemedi (örnek geçersiz)');
t(sg(kimlikSira('Ia', 'ia')) === sg(en.compare('Ia', 'ia')) && sg(kimlikSira('Ib', 'ia')) === sg(en.compare('Ib', 'ia')), 'tr örneğinde en-US sırası verilmedi');
t(JSON.stringify(['ib', 'Ia', 'ia', 'Ib'].sort(kimlikSira)) === JSON.stringify(['ia', 'Ia', 'ib', 'Ib']), 'örnek sıralama');
let kalan = []; for (const f of readdirSync(join(K, 'shared'))) if (f.endsWith('.js')) { const s = readFileSync(join(K, 'shared', f), 'utf8'); if (/\.localeCompare\(/.test(s.replace(/a\.localeCompare\(b\);\n  const n/, ''))) kalan.push(f); }
t(kalan.length === 0, 'kurallarda seçeneksiz localeCompare kaldı: ' + kalan.join(','));
console.log(JSON.stringify({ betik: 'p8_kimlik_sira', gecti: ok, kaldi: bad, ascii_cift_ornek: Math.ceil(ikili.length / 7) * Math.ceil(ikili.length / 11), kimlik: kume.length }));
process.exit(bad ? 1 : 0);
