// İÇERİK KAPANIŞI (1 Ara 2026): savaş efekti ve animasyon bağlantı denetimi. Eksik bağlantı = KALDI.
//  1. Her yetenek (shared/skills.js): anim değeri ANIM_FX'te; elementi ELEMENT_FX'te; fx satırlarının durumları STATUS_FX'te,
//     işaretleri MARKS'ta; etkin (aktif) yeteneğin anim'i yoksa combat.js 'buff' yedeğine düşer → hasar veren yetenekte UYARI.
//  2. fx-table EVENT_FX'teki her efekt adı fx.js IMPL'inde uygulanmış (kaynak metninden), fx.js'in çağırdığı her şerit adı
//     vfx-png.js'te var ve çözülebilir WebP; ELEMENT_FX impact/proj ve STATUS_FX mark şeritleri de.
//  3. combat.js VFX26 anahtarları p26-savas-png.js'te WebP.
//  4. Her yaratık (shared/zones.js MOBS) için yaratik2d.js YARATIK eşlemesi, paket dosyası (b2d-<ad>.js / p26), anahtar ve
//     bekleme pozu (WebP) var; saldırı/vurulma/yere-düşüş pozları sayılır (yoksa Birim2D beklemeyi kullanır: UYARI değil, sayım).
//  5. Kahraman çizimleri: 2 halk × 4 sınıf × 2 cinsiyet, bekleme + poz sayımı.
// Kullanım: node test/icerik/efekt_animasyon.mjs oyun-son [--json çıktı.json]
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const R = resolve(process.argv[2] || 'oyun-son'), JO = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null;
const imp = p => import(pathToFileURL(join(R, p)).href);
let n = 0, kaldi = [], uyari = [];
const t = (ok, ad, ek = '') => { n++; if (!ok) kaldi.push(ad + (ek ? ' · ' + ek : '')); };
const u = (ok, ad) => { if (!ok) uyari.push(ad); };
const webp = b64 => { if (typeof b64 !== 'string' || b64.length < 40) return false; const h = Buffer.from(b64.slice(0, 24), 'base64'); return h.slice(0, 4).toString() === 'RIFF' && h.slice(8, 12).toString() === 'WEBP'; };

const FT = await imp('js/fx-table.js');
const { SKILLS } = await imp('shared/skills.js');
const { STATUS } = await imp('shared/content.js');
const { MOBS } = await imp('shared/zones.js');

// 1) yetenekler
const rapor = { yetenek: 0, etkin: 0, animYok: [], animYedekHasar: [] };
for (const [id, S] of Object.entries(SKILLS)) {
  rapor.yetenek++;
  const aktif = S.type !== 'passive';
  if (S.anim !== undefined) t(Object.hasOwn(FT.ANIM_FX, S.anim), `yetenek ${id}: anim ANIM_FX'te`, S.anim);
  if (aktif) {
    rapor.etkin++;
    t(Object.hasOwn(FT.ELEMENT_FX, FT.skillElement(S)), `yetenek ${id}: element ELEMENT_FX'te`, FT.skillElement(S));
    if (S.anim === undefined) { rapor.animYok.push(id); if ((S.fx || []).some(f => f.k === 'dmg')) rapor.animYedekHasar.push(id); }
  }
  for (const f of S.fx || []) {
    for (const s of [].concat(f.s || [])) if (typeof s === 'string') { t(Object.hasOwn(STATUS, s), `yetenek ${id}: durum ${s} STATUS'ta`); t(Object.hasOwn(FT.STATUS_FX, s), `yetenek ${id}: durum ${s} STATUS_FX'te (görsel)`); }
    if (f.k === 'dmg' && f.el) t(Object.hasOwn(FT.ELEMENT_FX, f.el), `yetenek ${id}: hasar elementi ${f.el}`);
  }
}
for (const [s, F] of Object.entries(FT.STATUS_FX)) { t(FT.MARKS.includes(F.mark), `durum ${s}: işaret ${F.mark} MARKS'ta`); if (F.hold) t(FT.MARKS.includes(F.hold), `durum ${s}: süren iz ${F.hold}`); }
for (const s of Object.keys(STATUS)) u(Object.hasOwn(FT.STATUS_FX, s), `durum ${s}: STATUS_FX görseli yok (statusMark sessiz geçer)`);
u(rapor.animYedekHasar.length === 0, `hasar veren ${rapor.animYedekHasar.length} etkin yetenekte anim yok → combat.js ANIM_FX.buff yedeği (yerinde büyü pozu)`);

// 2) efekt uygulamaları ve şeritler
const fxSrc = readFileSync(join(R, 'js/fx.js'), 'utf8');
const implBlok = fxSrc.slice(fxSrc.indexOf('const IMPL = {'), fxSrc.indexOf('export const FX_MISSING'));
for (const ad of FT.FX_NAMES) t(new RegExp(`(^|[\\s,{])${ad}\\s*[(:]`, 'm').test(implBlok), `efekt ${ad}: fx.js IMPL'de uygulanmış`);
const V = await imp('js/vfx-png.js');
const serit = new Set([...fxSrc.matchAll(/strip\('([a-zA-Z]+)'/g)].map(m => m[1]));
for (const E of Object.values(FT.ELEMENT_FX)) { if (['burst', 'blast', 'shatter', 'arc', 'holy', 'shadow'].includes(E.impact)) serit.add(E.impact); if (['orb', 'fireball', 'shard'].includes(E.proj)) serit.add(E.proj); if (E.proj === 'zap') serit.add('zap'); }
for (const F of Object.values(FT.STATUS_FX)) if (['flame', 'crystal', 'drip', 'orbit', 'mote'].includes(F.mark)) serit.add(F.mark);
for (const s of serit) { t(V.KEYS.includes(s), `şerit ${s}: vfx-png.js'te`); }
const vfxSrc = readFileSync(join(R, 'js/vfx-png.js'), 'utf8');
for (const s of V.KEYS) { const m = new RegExp(`"${s}":"([A-Za-z0-9+/=]{0,40})`).exec(vfxSrc); t(!!m && webp(m[1]), `şerit ${s}: WebP`); }

// 2b) motorun ürettiği her olay türü combat.js'te oynatılıyor (end: sonuç ekranı ayrı yoldan)
const bSrc = readFileSync(join(R, 'shared/battle.js'), 'utf8');
const olay = new Set([...bSrc.matchAll(/events\.push\(\{ t: '(\w+)'/g)].map(m => m[1]));
for (const o of olay) if (o !== 'end') t(new RegExp(`ev\\.t === '${o}'`).test(readFileSync(join(R, 'js/combat.js'), 'utf8')), `motor olayı ${o}: combat.js'te oynatılıyor`);
// 3) P26 savaş VFX
const cSrc = readFileSync(join(R, 'js/combat.js'), 'utf8');
const V26 = Object.fromEntries([...(/const VFX26 = \{([^}]*)\}/.exec(cSrc)?.[1] || '').matchAll(/(\w+): '(\w+)'/g)].map(m => [m[1], m[2]]));
const P26 = (await imp('js/p26-savas-png.js')).default;
t(Object.keys(V26).length >= 4, 'combat.js VFX26 tablosu okundu');
for (const [k, v] of Object.entries(V26)) t(webp(P26[v]), `VFX26 ${k} → ${v}: p26-savas-png.js'te WebP`);

// 4) yaratıklar
const Y2 = await imp('js/yaratik2d.js');
const PK = {}; const paket = async ad => (PK[ad] ||= ad === 'p26' ? null : existsSync(join(R, `js/b2d-${ad}.js`)) ? (await imp(`js/b2d-${ad}.js`)).B : null);
const POZ = ['saldiri', 'vurulma', 'yere-dusus'];
const yrt = { tur: 0, ozgunPoz: {}, yalnizBekleme: [] };
for (const id of Object.keys(MOBS)) {
  yrt.tur++;
  const Y = Y2.YARATIK[id];
  t(!!Y, `yaratık ${id}: YARATIK eşlemesi`);
  if (!Y) continue;
  if (Y[0] === 'p26') { const k = { 'kul-lordu': 'boss_kul_lordu', kadim: 'boss_kadim' }[Y[1]]; t(webp(P26[k]), `yaratık ${id}: p26 ${Y[1]} bekleme WebP`); continue; }
  const pkler = Y[0] === 'halk' ? ['sancak', 'ocak'] : [Y[0]];
  for (const ad of pkler) {
    const B = await paket(ad);
    t(!!B, `yaratık ${id}: paket b2d-${ad}.js`);
    const K = B?.[Y[1]];
    t(!!K, `yaratık ${id}: b2d-${ad} anahtarı ${Y[1]}`);
    if (!K) continue;
    t(webp(K.bekleme), `yaratık ${id}: bekleme pozu WebP`);
    const var_ = POZ.filter(p => webp(K[p]));
    for (const p of var_) yrt.ozgunPoz[p] = (yrt.ozgunPoz[p] || 0) + 1;
    if (!var_.length) yrt.yalnizBekleme.push(id);
  }
}
// 5) kahramanlar
const SIN = ['savasci', 'suikastci', 'buyucu', 'sifaci'], kah = { cizim: 0, poz: {} };
for (const h of ['sancak', 'ocak']) { const B = await paket(h); for (const s of SIN) for (const g of ['erkek', 'kadin']) {
  const K = B?.[`${s}-${g}`]; kah.cizim++;
  t(!!K && webp(K.bekleme), `kahraman ${h} ${s}-${g}: bekleme WebP`);
  for (const p of ['saldiri', 'saldiri-hazirlik', 'saldiri-vurus', 'vurulma', 'yere-dusus', 'buyu', 'zafer']) if (K && webp(K[p])) kah.poz[p] = (kah.poz[p] || 0) + 1;
} }

const out = { betik: 'efekt_animasyon', denetlenen: n, kaldi: kaldi.length, uyari: uyari.length, yetenek: rapor.yetenek, etkinYetenek: rapor.etkin,
  animsizEtkin: rapor.animYok.length, animsizHasar: rapor.animYedekHasar.length, efekt: FT.FX_NAMES.length, serit: serit.size, yaratik: yrt.tur,
  yaratikOzgunPoz: yrt.ozgunPoz, yaratikYalnizBekleme: yrt.yalnizBekleme.length, kahramanCizim: kah.cizim, kahramanPoz: kah.poz };
if (JO) writeFileSync(JO, JSON.stringify({ ...out, kaldiListe: kaldi, uyariListe: uyari, animsizHasarListe: rapor.animYedekHasar, yalnizBeklemeListe: yrt.yalnizBekleme }, null, 1));
for (const k of kaldi) console.log('KALDI', k);
for (const k of uyari) console.log('UYARI', k);
console.log(JSON.stringify(out));
process.exit(kaldi.length ? 1 : 0);
