// Savaş efekt eşlemesini web istemcisinden (oyun-son) ÇIKARIR: fx anahtarı → efekt tanımı (şerit / parçacık / mermi / ışık / sarsıntı).
// Kullanım (depo kökünden): node unity/tools/EfektTest/efekt_eslemesi.mjs [--denetle]
// Çıktı: unity/KorantKesit/Assets/_Korant/Savas/Efekt/efekt_eslemesi.json (+ Seritler/*.png kopyaları)
// Editördeki "Korant/Savaş efekt katalogunu üret" menüsü katalogu (EfektKatalogu + EfektTanimi varlıkları) bu dosyadan kurar.
//
// Kaynaklar (yalnız OKUNUR):
//   js/fx-table.js    ELEMENT_FX, STATUS_FX, ANIM_FX, SPARK_FX, EVENT_FX, CRIT_FX, skillElement
//   js/fx.js          IMPL içindeki v14('<şerit>', …, { size, gain, alpha, rot, loop, dur }) çağrıları ve V14_EL (metin olarak ayrıştırılır)
//   js/combat.js      mermi süreleri / yay, gökten düşüş, tepinme gecikmesi, hazırlık rengi kuralı (metin)
//   js/savas-kamera.js  DUR / VIEW / focusAttack / focusSkill sabitleri (metin)
//   js/p35-fx-dizin.js  22 şeridin kare sayısı / süresi / boyu
//   shared/skills.js, shared/content.js (STATUS), shared/ahir.js (COMPANIONS), shared/items.js (WEAPON_FX)
//   unity/tools/varlik_listesi.json + unity/cikti/gorsel/bin/p35/** (şerit PNG'leri; varlik_cikar.mjs üretir)
// Web'de görseli olmayan anahtarlar (ör. mpBurn, silah etkisi) "turetilen" listesinde açıkça işaretlenir.
// --denetle: hiçbir şey yazmaz; JSON ya da şerit kopyaları güncel değilse 1 ile çıkar.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const OS = resolve(ROOT, 'oyun-son');
const EFEKT = resolve(ROOT, 'unity', 'KorantKesit', 'Assets', '_Korant', 'Savas', 'Efekt');
const OUT = join(EFEKT, 'efekt_eslemesi.json');
const SERIT_DIZINI = join(EFEKT, 'Seritler');
const DENETLE = process.argv.includes('--denetle');

const imp = p => import(pathToFileURL(join(OS, p)).href);
const { SKILLS } = await imp('shared/skills.js');
const { STATUS } = await imp('shared/content.js');
const { COMPANIONS } = await imp('shared/ahir.js');
const { WEAPON_FX: SILAH_EFEKTI } = await imp('shared/items.js');
const FT = await imp('js/fx-table.js');
const { FXP } = await imp('js/p35-fx-dizin.js');
const metin = p => readFileSync(join(OS, p), 'utf8');
const FX_JS = metin('js/fx.js'), COMBAT_JS = metin('js/combat.js'), KAMERA_JS = metin('js/savas-kamera.js');

const hata = m => { console.error('efekt_eslemesi: ' + m); process.exit(2); };
const hex = n => '#' + (n >>> 0).toString(16).padStart(6, '0').slice(-6);
const sayi = (s, ad) => { const v = Number(s); if (!Number.isFinite(v)) hata(`${ad}: sayı değil (${s})`); return v; };
const bul = (re, kaynak, ad) => { const m = re.exec(kaynak); if (!m) hata(`${ad} bulunamadı (web kaynağı değişmiş olabilir): ${re}`); return m; };
const nesne = (lit, ad) => { try { return Function(`"use strict"; return (${lit});`)(); } catch (e) { hata(`${ad} ayrıştırılamadı: ${e.message}`); } };

// ---------- 1. Şeritler (p35-fx-dizin.js) ----------
const seritler = [];
for (const [grup, G] of [['fx-savas', FXP.savas], ['fx-ui', FXP.ui]])
  for (const [ad, , , kare, ms, g, y] of G.v) seritler.push({ ad, grup, dosya: `${grup}_${ad}.png`, kare, kareMs: ms, genislik: g, yukseklik: y });
if (seritler.length !== 22) hata(`22 şerit bekleniyordu, ${seritler.length} bulundu`);
const SERIT = Object.fromEntries(seritler.map(s => [s.ad, s]));

// ---------- 2. fx.js: v14 şerit çağrıları ve V14_EL ----------
const V14_EL = nesne(bul(/const V14_EL = (\{[^}]*\});/, FX_JS, 'V14_EL')[1], 'V14_EL');
const ustSeviyeBol = s => { const p = []; let d = 0, b = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '(' || c === '[' || c === '{') d++; else if (c === ')' || c === ']' || c === '}') d--; else if (c === ',' && d === 0) { p.push(s.slice(b, i)); b = i + 1; } } p.push(s.slice(b)); return p.map(x => x.trim()).filter(Boolean); };
const ilkSayi = s => { const m = /-?\d+(\.\d+)?/.exec(s); return m ? Number(m[0]) : null; };
// "(o.heavy ? 2.6 : 2.0) * (c.scale || 1)" → olağan dal (2.0); "rnd(-0.5, 0.5)" → 0.5
const deger = v => { if (/\?/.test(v)) { const m = /\?\s*(-?[\d.]+)\s*:\s*(-?[\d.]+)/.exec(v); if (m) return Number(m[2]); } if (/^rnd\(/.test(v)) { const n = v.match(/-?[\d.]+/g).map(Number); return Math.max(...n.map(Math.abs)); } if (/^(true|false)$/.test(v)) return v === 'true'; return ilkSayi(v); };
const webSerit = {};   // IMPL yöntemi → { serit, boyut, gain, alpha, rot, loop, dur, y, zemin }
{
  const satirlar = FX_JS.split('\n');
  let yontem = null;
  const imlBas = satirlar.findIndex(l => /^const IMPL = \{/.test(l));
  if (imlBas < 0) hata('fx.js IMPL bulunamadı');
  for (let i = imlBas; i < satirlar.length; i++) {
    const l = satirlar[i];
    if (/^\};/.test(l)) break;
    const y = /^ {2}(\w+)\(/.exec(l); if (y) yontem = y[1];
    for (const m of l.matchAll(/v14\('(\w+)',\s*([^,]+),\s*([^,]+),\s*([^,]+),\s*\{([^}]*)\}/g)) {
      const o = {}; for (const p of ustSeviyeBol(m[5])) { const k = p.indexOf(':'); o[p.slice(0, k).trim()] = deger(p.slice(k + 1).trim()); }
      const yIfade = m[3];
      const zemin = !/v2\.y/.test(yIfade);   // bossEntrance: y = 0.9 * k (yerden)
      const yo = zemin ? (ilkSayi(yIfade) ?? 0) : (/\+\s*([\d.]+)/.exec(yIfade)?.[1] ? Number(/\+\s*([\d.]+)/.exec(yIfade)[1]) : 0);
      if (!SERIT[m[1]]) hata(`fx.js bilinmeyen şerit: ${m[1]}`);
      webSerit[yontem] = { serit: m[1], boyut: o.size ?? 2, gain: o.gain ?? 1, alfa: o.alpha ?? 1, rot: o.rot ?? 0, dongu: !!o.loop, donguSuresi: o.dur ?? 0, y: yo, zemin };
    }
  }
  const elSatir = bul(/const vk = V14_EL\[el\];[^\n]*/, FX_JS, 'elementImpact v14')[0];
  const b = bul(/vk === 'yildirim' \? ([\d.]+) : ([\d.]+)\) \* k/, elSatir, 'elementImpact boyut');
  const yy = bul(/vk === 'yildirim' \? ([\d.]+) \* k : 0/, elSatir, 'elementImpact y');
  const gn = bul(/gain: ([\d.]+)/, elSatir, 'elementImpact gain');
  webSerit.elementImpact = { yildirimBoyut: sayi(b[1]), boyut: sayi(b[2]), yildirimY: sayi(yy[1]), gain: sayi(gn[1]) };
  const kucuk = bul(/const E = elOf\(el, color\), k = big \? 1 : ([\d.]+);/, FX_JS, 'elementImpact küçük ölçek');
  webSerit.elementImpact.kucuk = sayi(kucuk[1]);
}
for (const y of ['hit', 'critHit', 'shieldHit', 'dissolve', 'heal', 'resist', 'phase', 'poisonTick', 'enrage', 'bossEntrance'])
  if (!webSerit[y]) hata(`fx.js IMPL.${y} içinde v14 şeridi bulunamadı`);

// ---------- 3. combat.js / fx.js sabitleri ----------
const okSatir = bul(/arc: ([\d.]+), dur: big \? ([\d.]+) : ([\d.]+) \}\);/, COMBAT_JS, 'ok mermisi');
const OK = { yay: sayi(okSatir[1]), buyuk: sayi(okSatir[2]), normal: sayi(okSatir[3]) };
const buyuSatir = bul(/projectile\(c\.handPos\(\), at, \{ el, color, dur: ([\d.]+), arc: ([\d.]+) \}\)/, COMBAT_JS, 'büyü mermisi');
const BUYU = { sure: sayi(buyuSatir[1]), yay: sayi(buyuSatir[2]) };
const METEOR_SARSINTI = sayi(bul(/camRig\.shake = Math\.max\(camRig\.shake, ([\d.]+)\); hitAll\(\{ \.\.\.spell, zemin: true \}\)/, COMBAT_JS, 'meteor sarsıntısı')[1], 'meteor');
const METEOR_ARALIK = sayi(bul(/wait\(i \* ([\d.]+)\)\.then\(\(\) => skyStrike/, COMBAT_JS, 'meteor aralığı')[1], 'meteor aralık');
const TEPINME_GECIKME = sayi(bul(/wait\(([\d.]+)\)\.then\(\(\) => hitAll\(\{ \.\.\.ctx, kind: 'club'/, COMBAT_JS, 'tepinme gecikmesi')[1], 'tepinme');
const skyBlok = bul(/export async function skyStrike\([^]*?\n\}/, FX_JS, 'skyStrike')[0];
const SKY = {
  sure: sayi(bul(/size: [\d.]+, dur: ([\d.]+), arc: 0 \}/, skyBlok, 'skyStrike süre')[1]),
  ofset: bul(/\.add\(v1\.set\(([-\d.]+), ([-\d.]+), ([-\d.]+)\)\)/, skyBlok, 'skyStrike başlangıç').slice(1, 4).map(Number),
  zap: sayi(bul(/E\.proj === 'zap'\) \{[^\n]*await wait\(([\d.]+)\)/, skyBlok, 'skyStrike zap')[1]),
};
const swBlok = bul(/export function shockwave\([^]*?\n\}/, FX_JS, 'shockwave')[0];
const TEPINME_SARSINTI = sayi(bul(/camRig\.shake = Math\.max\(camRig\.shake, ([\d.]+)\)/, swBlok, 'tepinme sarsıntısı')[1]);
const detBlok = bul(/ {2}detonate\(c, o = \{\}\) \{[^]*?\n {2}\},/, FX_JS, 'detonate')[0];
const DET_SARSINTI = sayi(bul(/camRig\.shake = Math\.max\(camRig\.shake, ([\d.]+)\)/, detBlok, 'det sarsıntısı')[1]);
const BOSS_SARSINTI = sayi(bul(/bossEntrance\(c\) \{\s*const k[^\n]*\n\s*camRig\.shake = Math\.max\(camRig\.shake, ([\d.]+)\)/, FX_JS, 'boss giriş sarsıntısı')[1]);

// ---------- 4. Kamera (savas-kamera.js) ----------
const DUR = nesne(bul(/const DUR = (\{[^}]*\});/, KAMERA_JS, 'DUR')[1], 'DUR');
const VIEW = nesne(bul(/export const VIEW = (\{[^}]*\});/, KAMERA_JS, 'VIEW')[1], 'VIEW');
const fa = bul(/focusAttack\(att, targets\) \{ focusOn\(\[att, \.\.\.targets\], ([\d.]+), 0, 0, DUR\.attack, 'FOCUS_ATTACK', ([\d.]+)\)/, KAMERA_JS, 'focusAttack');
const fs = bul(/focusOn\(\[att, \.\.\.targets\], master \? ([\d.]+) : ([\d.]+), ([\d.]+) \* s, (-?[\d.]+), master \? DUR\.master : DUR\.skill, 'FOCUS_SKILL', master \? ([\d.]+) : ([\d.]+)\)/, KAMERA_JS, 'focusSkill');
const kamera = {
  acilis: DUR.establish, saldiri: DUR.attack, beceri: DUR.skill, usta: DUR.master, boss: DUR.boss, toparlanma: DUR.recompose, donus: DUR.recover,
  yaw: VIEW.yaw, pitch: VIEW.pitch, odakYaklasma: sayi(fa[1]), odakZoom: sayi(fa[2]), beceriYaklasma: sayi(fs[2]), beceriZoom: sayi(fs[6]),
  sarsintiKritik: FT.CRIT_FX.shake, sarsintiKritikOzel: FT.CRIT_FX.special.shake,
};

// ---------- 5. Tanım kurucular ----------
const EL = FT.ELEMENT_FX;
const S = (serit, boyut, o = {}) => {
  if (!SERIT[serit]) hata(`bilinmeyen şerit ${serit}`);
  return { serit, boyut: +boyut.toFixed(3), an: o.an || 'baslangic', yer: o.yer || 'hedef', nokta: o.nokta || 'cagri', yOfset: o.y || 0, renk: o.renk || '', parlaklik: o.gain ?? 1, alfa: o.alfa ?? 1, dongu: !!o.dongu, donguSuresi: o.donguSuresi || 0, gecikme: o.gecikme || 0, rastgeleDonus: o.rot || 0 };
};
const W = (yontem, o = {}) => { const w = webSerit[yontem]; return S(w.serit, w.boyut, { gain: w.gain, alfa: w.alfa, rot: w.rot, dongu: w.dongu, donguSuresi: w.donguSuresi, y: w.y, nokta: w.zemin ? 'ayak' : 'gogus', ...o }); };
const P = (bicim, sayi_, renk, o = {}) => ({ bicim, sayi: sayi_, renk: renk == null ? '' : typeof renk === 'number' ? hex(renk) : renk, boyut: o.boyut ?? 0.08, hiz: o.hiz ?? 2.5, omur: o.omur ?? 0.5, yercekimi: o.g ?? 0, yayilma: o.yayilma ?? 1, an: o.an || 'baslangic', yer: o.yer || 'hedef', nokta: o.nokta || 'cagri', yOfset: o.y || 0, gecikme: o.gecikme || 0 });
const YOK_MERMI = { tur: 'yok', sabitSure: 0, hiz: 0, enAz: 0, enCok: 0, yay: 0, boyut: 0, renk: '', serit: '', iz: 0, ofset: [0, 0, 0] };
const YOK_ISIK = { renk: '', yogunluk: 0, menzil: 0, sure: 0, an: 'baslangic' };
const I = (renk, yogunluk, menzil, sure, an = 'baslangic') => ({ renk: hex(renk), yogunluk, menzil, sure, an });
const tanimlar = {};
const T = (ad, aciklama, o) => {
  if (tanimlar[ad]) hata(`tanım iki kez: ${ad}`);
  const s = o.s || [], p = o.p || [];
  const sure = Math.max(0.2, ...s.map(k => k.gecikme + (k.dongu && k.donguSuresi ? k.donguSuresi : SERIT[k.serit].kareMs / 1000)), ...p.map(k => k.gecikme + k.omur * 1.3), o.isik ? o.isik.sure : 0);
  tanimlar[ad] = { ad, aciklama, sure: +sure.toFixed(3), eszamanli: o.es ?? 2, sarsinti: o.sarsinti || 0, ekBekleme: o.ek || 0, seritler: s, parcaciklar: p, mermi: o.m || YOK_MERMI, isik: o.isik || YOK_ISIK };
  return ad;
};
const turetilen = new Set();   // web'de görseli olmayan, burada türetilen tanımlar

// Hasar ailesi
const SP = FT.SPARK_FX;
T('darbe', 'web hit: darbe şeridi + kıvılcım (fx.js IMPL.hit, SPARK_FX.slash)', { es: 6, s: [W('hit')], p: [P('kivilcim', SP.slash.sparks ?? 10, SP.slash.color, { hiz: SP.slash.speed, g: SP.slash.gravity, omur: SP.slash.life, boyut: SP.slash.size })] });
T('kritik', 'web critHit: kritik şeridi + altın halka + ışık (sarsıntı çekirdekte)', { es: 3, s: [W('critHit')], p: [P('patlama', 16, 0xffd23a, { hiz: 5, omur: 0.3, boyut: 0.06 })], isik: I(0xffe0a0, 3, 6, 0.3) });
T('zayif', 'web weakHit (+hit): darbe şeridi + yükselen sarı işaret', { es: 4, s: [W('hit')], p: [P('yukselen', 6, 0xffe066, { hiz: 1.6, omur: 0.5, y: 0.7, boyut: 0.1 }), P('kivilcim', 8, SP.slash.color, { hiz: SP.slash.speed, g: SP.slash.gravity, omur: SP.slash.life, boyut: SP.slash.size })] });
const EI = webSerit.elementImpact;
const SILAH_SERIT = { poison: 'zehir', flame: 'ates', lightning: 'yildirim', glacier: 'buz' };
for (const [k, v] of Object.entries(SILAH_EFEKTI)) {
  const sr = SILAH_SERIT[k] || 'darbe';
  const yil = sr === 'yildirim';
  T('silah.' + k, `silah etkisi ${v.name}: küçük element çarpması (web yalnız yazı; elementImpact küçük ölçek ${EI.kucuk})`, { es: 3, s: [S(sr, (yil ? EI.yildirimBoyut : EI.boyut) * EI.kucuk, { gain: EI.gain, y: yil ? EI.yildirimY * EI.kucuk : 0, nokta: 'gogus' })], p: [P('kivilcim', 6, v.color, { hiz: 2.4, omur: 0.4, boyut: 0.05 })] });
  turetilen.add('silah.' + k);
}
T('silah.genel', 'bilinmeyen silah etkisi: renkli kıvılcım', { es: 3, p: [P('kivilcim', 8, 0xd63cff, { hiz: 2.4, omur: 0.4, boyut: 0.05 })] });
turetilen.add('silah.genel');

// Koruma / şifa / diriliş
// web shieldHit (kalkan emişi, EVENT_FX.absorb): çekirdekte ayrı anahtar yok ("dmg" emişi taşımaz) → tanım üretilmez.
T('himaye', 'web guardHit: shieldHit(renk guard); şerit türetildi', { es: 3, s: [W('shieldHit', { renk: hex(FT.STATUS_FX.guard.color) })] });
T('sakinma', 'web wardOff: shieldHit(renk ward); şerit türetildi', { es: 3, s: [W('shieldHit', { renk: hex(FT.STATUS_FX.ward.color) })] });
T('blok', 'web resist: blok şeridi + gri halka', { es: 3, s: [W('resist')], p: [P('halka', 10, 0xc8d2e0, { hiz: 2.2, omur: 0.3, boyut: 0.06, nokta: 'gogus' })] });
T('sifa', 'web heal: şifa şeridi + yeşil aura + ışık', { es: 4, s: [W('heal')], p: [P('aura', 12, 0x6dff8a, { hiz: 0.9, omur: 0.9, g: -1, nokta: 'ayak', boyut: 0.07 })], isik: I(0x6dff8a, 2, 5, 0.4) });
T('dirilis', 'web revive: altın aura + ışın (şifa şeridi altın renkle türetildi)', { es: 2, s: [W('heal', { renk: '#fff0a0' })], p: [P('aura', 16, 0xfff0a0, { hiz: 1, omur: 1, g: -1, nokta: 'ayak', boyut: 0.08 }), P('yukselen', 10, 0xffffff, { hiz: 3, omur: 0.8, nokta: 'ayak', boyut: 0.05 })], isik: I(0xfff0a0, 3, 6, 0.8) });
T('sokme', 'web strip: düşen mor kırıntılar + halka', { es: 3, p: [P('dusen', 12, 0xc8b8e0, { hiz: 2, omur: 0.6, g: 4, boyut: 0.06, nokta: 'gogus' }), P('halka', 10, 0xc8b8e0, { hiz: 2.4, omur: 0.3, boyut: 0.05, nokta: 'gogus' })] });
T('arindirma', 'web cleanse: beyaz kıvılcım + zemin halkası', { es: 3, p: [P('kivilcim', 14, 0xeafaff, { hiz: 2.2, omur: 0.6, g: 1, boyut: 0.06, nokta: 'gogus' }), P('halka', 16, 0xbfe6ff, { hiz: 3, omur: 0.5, boyut: 0.06, nokta: 'ayak' })] });
T('patlatma', 'web detonate: durum renginde patlama + sarsıntı', { es: 3, sarsinti: DET_SARSINTI, p: [P('patlama', 18, 0xff8a3a, { hiz: 3.6, omur: 0.5, boyut: 0.08, nokta: 'gogus' })], isik: I(0xff8a3a, 3, 6, 0.35) });
T('mana.yakma', 'mpBurn: web görselsiz (yalnız yazı); mavi içe çekim türetildi', { es: 3, p: [P('icecekim', 10, 0x5aa8ff, { hiz: 2, omur: 0.5, boyut: 0.06, nokta: 'gogus' }), P('dusen', 6, 0x5aa8ff, { hiz: 1, omur: 0.6, g: 2, boyut: 0.05, nokta: 'gogus' })] });
turetilen.add('mana.yakma');
T('tempo', 'web tempo: yükselen yeşil işaretler (motor anahtarı yönsüz; artış rengi)', { es: 3, p: [P('yukselen', 8, 0x8fffd0, { hiz: 1.4, omur: 0.5, boyut: 0.09, nokta: 'gogus' })] });
T('evre', 'web phase: bossdalga şeridi + şok dalgası + kızıl ışık (sarsıntı çekirdekte)', { es: 1, s: [W('phase')], p: [P('patlama', 20, 0xff5a3a, { hiz: 3.4, omur: 0.7, g: 1, boyut: 0.08, nokta: 'gogus' }), P('halka', 24, 0xff5a3a, { hiz: 4, omur: 0.5, boyut: 0.08, nokta: 'ayak' })], isik: I(0xff5a3a, 4, 10, 0.6) });

// Durum işaretleri (STATUS_FX.mark) — renk anahtar başına ezilir
const ISARET = {
  up: () => T('durum.up', 'işaret up: yükselen oklar', { es: 4, p: [P('yukselen', 8, null, { hiz: 1.6, omur: 0.6, boyut: 0.09, nokta: 'gogus' })] }),
  down: () => T('durum.down', 'işaret down: alçalan oklar', { es: 4, p: [P('dusen', 8, null, { hiz: 1.4, omur: 0.6, g: 1, boyut: 0.09, nokta: 'bas', y: 0.3 })] }),
  dome: () => T('durum.dome', 'işaret dome: kalkan kubbesi (kalkan şeridi)', { es: 3, s: [S('kalkan', 2.6, { alfa: 0.7, nokta: 'gogus' })] }),
  ring: () => T('durum.ring', 'işaret ring: zemin halkası', { es: 4, p: [P('halka', 18, null, { hiz: 2.2, omur: 0.5, boyut: 0.07, nokta: 'ayak', y: 0.1 })] }),
  reticle: () => T('durum.reticle', 'işaret reticle: nişan çemberi', { es: 3, p: [P('halka', 14, null, { hiz: -1.2, omur: 0.5, boyut: 0.06, nokta: 'gogus' })] }),
  wisp: () => T('durum.wisp', 'işaret wisp: koyu duman', { es: 3, p: [P('toz', 6, null, { hiz: 0.6, omur: 0.9, g: -0.4, boyut: 0.35, nokta: 'gogus' })] }),
  flame: () => T('durum.flame', 'işaret flame: küçük alev (ateş şeridi)', { es: 3, s: [S('ates', 1.6, { nokta: 'gogus' })], p: [P('yukselen', 6, null, { hiz: 1.4, omur: 0.5, boyut: 0.07, nokta: 'gogus' })] }),
  drip: () => T('durum.drip', 'işaret drip: damlalar', { es: 4, p: [P('dusen', 8, null, { hiz: 0.8, omur: 0.6, g: 5, boyut: 0.07, nokta: 'gogus' })] }),
  orbit: () => T('durum.orbit', 'işaret orbit: başın çevresinde dönen noktalar', { es: 3, p: [P('yorunge', 6, null, { hiz: 2.5, omur: 0.9, boyut: 0.09, nokta: 'bas', y: 0.25 })] }),
  crystal: () => T('durum.crystal', 'işaret crystal: buz kristalleri (buz şeridi)', { es: 3, s: [S('buz', 1.8, { nokta: 'gogus', alfa: 0.9 })] }),
  mote: () => T('durum.mote', 'işaret mote: yükselen zerreler', { es: 4, p: [P('yukselen', 10, null, { hiz: 1.2, omur: 0.9, boyut: 0.05, nokta: 'ayak', y: 0.4 })] }),
  glint: () => T('durum.glint', 'işaret glint: keskin parıltı', { es: 3, p: [P('kivilcim', 8, null, { hiz: 3.5, omur: 0.25, boyut: 0.06, nokta: 'bas' })] }),
  gust: () => T('durum.gust', 'işaret gust: hız çizgileri', { es: 3, p: [P('kivilcim', 8, null, { hiz: 3, omur: 0.35, g: 0, yayilma: 0.3, boyut: 0.06, nokta: 'gogus' })] }),
};
for (const m of FT.MARKS) { if (!ISARET[m]) hata(`MARKS içinde karşılığı olmayan işaret: ${m}`); ISARET[m](); }
T('durum.genel', 'bilinmeyen durum: beyaz halka', { es: 4, p: [P('halka', 12, 0xffffff, { hiz: 2, omur: 0.4, boyut: 0.06, nokta: 'ayak', y: 0.1 })] });

// Tikler
T('tik.burn', 'web burnTick: turuncu kıvılcım + parıltı', { es: 4, p: [P('yukselen', 8, 0xff6a1a, { hiz: 1.4, omur: 0.5, boyut: 0.08, nokta: 'gogus' })], isik: I(0xff6a1a, 1.5, 3, 0.3) });
T('tik.poison', 'web poisonTick: zehir şeridi + kabarcık + duman', { es: 4, s: [W('poisonTick')], p: [P('yukselen', 7, 0x8aff3a, { hiz: 1, omur: 0.8, boyut: 0.08, nokta: 'gogus' }), P('toz', 3, 0x3a5a1e, { hiz: 0.6, omur: 0.9, boyut: 0.2, nokta: 'gogus' })] });
T('tik.bleed', 'web bleedTick: kırmızı damlalar', { es: 4, p: [P('dusen', 7, 0xd0202a, { hiz: 1.2, omur: 0.6, g: 5, boyut: 0.06, nokta: 'gogus' })] });
T('tik.regen', 'web regenTick: yükselen yeşil zerreler', { es: 4, p: [P('yukselen', 8, 0x7dff8a, { hiz: 1.2, omur: 0.9, boyut: 0.05, nokta: 'ayak', y: 0.4 })] });
T('tik.genel', 'bilinmeyen tik: küçük kıvılcım', { es: 4, p: [P('kivilcim', 6, 0xffffff, { hiz: 1.2, omur: 0.4, boyut: 0.05, nokta: 'gogus' })] });

// Olaylar
T('yenilgi', 'web dissolve (ölüm): yenilgi şeridi + kor + duman (sarsıntı çekirdekte)', { es: 4, s: [W('dissolve')], p: [P('yukselen', 10, 0xff8a3a, { hiz: 1.2, omur: 0.9, boyut: 0.05, nokta: 'gogus' }), P('toz', 6, 0x3a3030, { hiz: 0.6, omur: 1, boyut: 0.3, nokta: 'gogus' })] });
T('giris', 'web waveIn: ayak tozu', { es: 6, p: [P('toz', 5, 0x8a7a66, { hiz: 1.4, omur: 0.7, g: 0.3, boyut: 0.2, nokta: 'ayak', y: 0.25 })] });
T('giris.boss', 'web bossEntrance: bossyer şeridi + toz + kıvılcım + halkalar + sarsıntı', { es: 1, sarsinti: BOSS_SARSINTI, s: [W('bossEntrance')], p: [P('toz', 14, 0x6a5a4a, { hiz: 2.6, omur: 1.1, g: 0.3, boyut: 0.3, nokta: 'ayak', y: 0.3 }), P('yukselen', 22, 0xff5a3a, { hiz: 3, omur: 0.9, g: 1.5, boyut: 0.07, nokta: 'ayak', y: 0.4 }), P('halka', 24, 0xff5a3a, { hiz: 4, omur: 0.7, boyut: 0.08, nokta: 'ayak', y: 0.16 })] });
T('sira', 'web turnMark: altın zemin halkası', { es: 2, p: [P('halka', 12, 0xffd36a, { hiz: -1.5, omur: 0.35, boyut: 0.07, nokta: 'ayak', y: 0.16 })] });
T('ofke', 'web enrage: bossofke şeridi (döngü) + kızıl kıvılcım + halka', { es: 1, s: [W('enrage')], p: [P('yukselen', 16, 0xff3a2a, { hiz: 2.4, omur: 0.7, g: 2.5, boyut: 0.08, nokta: 'gogus' }), P('halka', 16, 0xff3a2a, { hiz: 3.4, omur: 0.5, boyut: 0.08, nokta: 'ayak', y: 0.16 })] });
T('zafer', 'zafer: zafer şeridi (fx-ui) savaş ortasında + altın zerreler (web victory: altın parçacık + pozlama)', { es: 1, s: [S('zafer', 4, { yer: 'merkez', y: 2.4, gain: 1.1 })], p: [P('yukselen', 40, 0xffd36a, { hiz: 2.2, omur: 1.4, boyut: 0.07, yer: 'merkez', y: 0.3, yayilma: 3 })] });
turetilen.add('zafer');
T('genel', 'genel varsayılan: küçük beyaz parıltı', { es: 4, p: [P('kivilcim', 8, 0xffffff, { hiz: 1.8, omur: 0.4, boyut: 0.05, nokta: 'gogus' })] });

// Hazırlık (ANIM_FX.cast) — elementCast: el rengi, içe çekim, ışık
const HAZ_EL = ['arcane', 'fire', 'ice', 'bolt', 'holy', 'dark'];
for (const e of HAZ_EL) {
  const E = EL[e];
  T('hazirlik.' + e, `web cast (${E.cast}): ${E.name} hazırlığı`, { es: 3, p: [P('icecekim', 12, E.color, { hiz: 1.6, omur: 0.45, boyut: 0.06 }), P(e === 'bolt' ? 'kivilcim' : 'aura', 6, E.core, { hiz: e === 'bolt' ? 3.5 : 0.6, omur: 0.3, boyut: 0.05 })], isik: E.light ? I(E.light, 2, 4, 0.35) : YOK_ISIK });
}
T('hazirlik.yoldas', 'web playPet: altın hazırlık', { es: 2, p: [P('icecekim', 12, 0xffd36a, { hiz: 1.6, omur: 0.45, boyut: 0.06, nokta: 'gogus' })], isik: I(0xffd36a, 1.5, 4, 0.3) });

// Vuruş (ANIM_FX.travel / proj / area)
T('vurus.yakin', 'melee: savurma kıvılcımı (çarpma efekti dmg ile gelir)', { es: 4, p: [P('kivilcim', 6, SP.slash.color, { hiz: 3, omur: 0.2, boyut: 0.05, nokta: 'gogus' })] });
T('vurus.kasirga', 'whirl: dönen halka (ANIM_FX area ring)', { es: 2, p: [P('halka', 20, EL.phys.color, { hiz: 3.2, omur: 0.35, boyut: 0.07, yer: 'kaynak', nokta: 'gogus' })] });
const okMermi = (sure, renk) => ({ tur: 'ok', sabitSure: sure, hiz: 0, enAz: 0.1, enCok: 1.2, yay: OK.yay, boyut: 0.18, renk: hex(renk), serit: '', iz: 14, ofset: [0, 0, 0] });
T('vurus.ok', `arrow: ok mermisi ${OK.normal} s, yay ${OK.yay}`, { es: 4, m: okMermi(OK.normal, EL.phys.color) });
T('vurus.ok.buyuk', `arrowBig: ok mermisi ${OK.buyuk} s (renk ffe066)`, { es: 3, m: okMermi(OK.buyuk, 0xffe066) });
const etki = (e, kucuk) => {   // elementImpact (büyük): V14 şeridi + parlama + ışık
  const k = kucuk ? EI.kucuk : 1, vk = V14_EL[e], s = [], E = EL[e];
  if (vk) s.push(S(vk, (vk === 'yildirim' ? EI.yildirimBoyut : EI.boyut) * k, { an: 'varis', gain: EI.gain, y: vk === 'yildirim' ? EI.yildirimY * k : 0, nokta: 'gogus' }));
  return { s, p: [P('patlama', 14, E.color, { hiz: 2.6, omur: 0.4, boyut: 0.06, an: 'varis', nokta: 'gogus' })], isik: E.light ? I(E.light, kucuk ? 2 : 3, kucuk ? 4 : 6, 0.35, 'varis') : YOK_ISIK };
};
const BUYU_EL = ['phys', 'arcane', 'fire', 'ice', 'bolt', 'holy', 'dark'];
for (const e of BUYU_EL) {
  const E = EL[e], x = etki(e, false);
  T('vurus.buyu.' + e, `bolt: ${E.name} mermisi ${BUYU.sure} s, yay ${BUYU.yay}; varışta elementImpact${V14_EL[e] ? ' (' + V14_EL[e] + ' şeridi)' : ''}`, { es: 3, m: { tur: 'top', sabitSure: BUYU.sure, hiz: 0, enAz: 0.1, enCok: 1.2, yay: BUYU.yay, boyut: 0.45, renk: hex(E.color), serit: '', iz: 18, ofset: [0, 0, 0] }, ...x });
}
for (const e of ['arcane', 'fire', 'ice', 'bolt', 'holy', 'dark']) {
  const E = EL[e], x = etki(e, false);
  x.p.push(P('halka', 20, E.color, { hiz: 3.6, omur: 0.45, boyut: 0.08, an: 'varis', nokta: 'ayak', y: 0.16 }), P('toz', 6, 0x6a5a4a, { hiz: 1.6, omur: 0.8, boyut: 0.3, an: 'varis', nokta: 'ayak', y: 0.3 }));
  const zap = E.proj === 'zap';   // yıldırım gökten anında iner (web: halka + bekleme, mermi yok)
  T('vurus.meteor.' + e, `meteor: gökten ${E.name} (${zap ? SKY.zap : SKY.sure} s${zap ? ', şimşek' : ''}) + patlama + sarsıntı ${METEOR_SARSINTI}`, { es: 4, sarsinti: METEOR_SARSINTI, m: { tur: 'gokten', sabitSure: zap ? SKY.zap : SKY.sure, hiz: 0, enAz: 0.1, enCok: 1.2, yay: 0, boyut: zap ? 0.3 : 0.8, renk: hex(E.color), serit: '', iz: zap ? 40 : 24, ofset: SKY.ofset }, ...x });
}
T('vurus.tepinme', `stomp: şok dalgası + toz, sarsıntı ${TEPINME_SARSINTI}, isabet ${TEPINME_GECIKME} s sonra`, { es: 2, sarsinti: TEPINME_SARSINTI, ek: TEPINME_GECIKME, p: [P('halka', 26, 0xc8a060, { hiz: 4.2, omur: 0.5, boyut: 0.09, yer: 'kaynak', nokta: 'ayak', y: 0.16 }), P('toz', 8, 0x8a7a66, { hiz: 1.8, omur: 0.8, boyut: 0.3, yer: 'kaynak', nokta: 'ayak', y: 0.25 })] });
T('vurus.genel', 'bilinmeyen vuruş: küçük kıvılcım (mermisiz)', { es: 4, p: [P('kivilcim', 6, 0xffffff, { hiz: 2.4, omur: 0.25, boyut: 0.05, nokta: 'gogus' })] });

// ---------- 6. Anahtarlar ----------
const anahtarlar = [];
const A = (anahtar, tanim, kaynak, renk = '') => {
  if (tanim !== 'bos' && !tanimlar[tanim]) hata(`anahtar ${anahtar}: tanım yok ${tanim}`);
  if (anahtarlar.some(a => a.anahtar === anahtar)) hata(`anahtar iki kez: ${anahtar}`);
  anahtarlar.push({ anahtar, tanim, renk: typeof renk === 'number' ? hex(renk) : renk, kaynak });
};
A('dmg', 'darbe', 'EVENT_FX.dmg=hit');
A('dmg.kritik', 'kritik', 'EVENT_FX.crit=critHit');
A('dmg.zayif', 'zayif', 'EVENT_FX.weak=weakHit');
for (const k of Object.keys(SILAH_EFEKTI)) A('dmg.efx:' + k, 'silah.' + k, 'items.js WEAPON_FX (web: yalnız yazı)', SILAH_EFEKTI[k].color);
A('guard', 'himaye', 'EVENT_FX.guard=guardHit');
A('heal', 'sifa', 'EVENT_FX.heal=heal');
A('revive', 'dirilis', 'EVENT_FX.revive=revive');
A('strip', 'sokme', 'EVENT_FX.strip=strip');
A('cleanse', 'arindirma', 'EVENT_FX.cleanse=cleanse');
A('det', 'patlatma', 'EVENT_FX.det=detonate');
A('mpBurn', 'mana.yakma', 'combat.js applyFx: mpBurn görselsiz → türetildi');
A('tm', 'tempo', 'EVENT_FX.tm=tempo');
A('phase', 'evre', 'EVENT_FX.phase=phase');
A('olum', 'yenilgi', 'EVENT_FX.kill=dissolve');
A('giris', 'giris', 'EVENT_FX.wave=waveIn');
A('giris.boss', 'giris.boss', 'EVENT_FX.boss=bossEntrance (oynatıcı boss/kaptan girişinde kullanır)');
A('sira', 'sira', 'EVENT_FX.turn=turnMark');
A('ofke', 'ofke', 'EVENT_FX.enrage=enrage');
A('sonkarsilik', 'blok', 'combat.js: lastStand → resist');
A('zafer', 'zafer', 'EVENT_FX.victory=victory (zafer şeridi türetildi)');
A('sancak', 'bos', 'combat.js: bannerPoint yalnız afiş (arayüz)');
A('anit:rise', 'dirilis', 'combat.js: rise → revive');
A('anit:mend', 'sifa', 'combat.js: mend → heal(0xffd27a)', 0xffd27a);
A('anit:round', 'bos', 'combat.js: round yalnız afiş (arayüz)');
A('pot:hp', 'sifa', 'combat.js: pot hp → heal(0xff5a4a)', 0xff5a4a);
A('pot:mp', 'sifa', 'combat.js: pot mp → heal(0x5aa8ff)', 0x5aa8ff);

const durumlar = [...new Set([...Object.keys(STATUS), ...Object.keys(FT.STATUS_FX)])].sort();
let durumSayisi = 0;
for (const s of durumlar) {
  const F = FT.STATUS_FX[s];
  if (!F) continue;   // görseli olmayan durum: tür varsayılanına düşer (raporda görünür)
  durumSayisi++;
  A('st:' + s, 'durum.' + F.mark, `STATUS_FX.${s}.mark=${F.mark}`, F.color);
  const kotu = F.tone === 'debuff' || F.tone === 'dot' || F.tone === 'cc';
  if (kotu) {
    A('resist:' + s, 'blok', 'EVENT_FX.resist=resist');
    A('ward:' + s, 'sakinma', 'EVENT_FX.ward=wardOff');
  }
  if (F.tone === 'dot' || F.tone === 'hot') {
    const t = 'tik.' + s;
    A('tick:' + s, tanimlar[t] ? t : 'tik.genel', `EVENT_FX['tick.${s}']=${FT.EVENT_FX['tick.' + s] ?? '-'}`, tanimlar[t] ? '' : F.color);
  }
  if (STATUS[s]?.cc) A('skip:' + s, 'durum.' + F.mark, `EVENT_FX.skip=skipTurn → statusMark(${s})`, F.color);
}
// Yoldaş etkileri (battle.js: k:'pet' s:atkUp / atkDown) — web yalnız yazı; durum işareti türetildi
for (const s of ['atkUp', 'atkDown']) A('pet:' + s, 'durum.' + FT.STATUS_FX[s].mark, 'battle.js pet etkisi (web yalnız yazı) → durum işareti', FT.STATUS_FX[s].color);
for (const k of [...new Set(Object.values(COMPANIONS).map(C => C.skill.kind))].sort()) A('yoldas:' + k, 'hazirlik.yoldas', `ahir.js COMPANIONS kind=${k}; combat.js playPet → cast 0xffd36a`);

// Beceriler
const beceriler = Object.keys(SKILLS).filter(id => SKILLS[id].type !== 'passive').sort();
let hazirlikGorselli = 0, vurusGorselli = 0;
for (const id of beceriler) {
  const Sk = SKILLS[id], anim = Sk.anim && FT.ANIM_FX[Sk.anim] ? Sk.anim : 'buff', AF = FT.ANIM_FX[anim];
  let el = FT.skillElement(Sk);
  if (el === 'arcane' && Sk.cls === 'priest') el = 'holy';   // fxElement (birim yerine becerinin sınıfı)
  const tint = ['fire', 'ice', 'bolt', 'holy', 'dark'].includes(el);
  // combat.js castFx: tint ? el : arcane(renk: heal 0x6dff8a / buff 0xffd36a / mag 0x9a6aff / diğer 0xff6a1a)
  if (AF.cast) {
    hazirlikGorselli++;
    if (tint) A('hazirlik:' + id, 'hazirlik.' + el, `ANIM_FX.${anim}.cast; el=${el}`);
    else A('hazirlik:' + id, 'hazirlik.arcane', `ANIM_FX.${anim}.cast; arcane renk kuralı`, anim === 'heal' ? 0x6dff8a : anim === 'buff' ? 0xffd36a : Sk.sc === 'mag' ? 0x9a6aff : 0xff6a1a);
  } else A('hazirlik:' + id, 'bos', `ANIM_FX.${anim}.cast=false`);
  const renk = tint ? EL[el].color : 0;
  switch (anim) {
    case 'melee': A('vurus:' + id, 'vurus.yakin', 'ANIM_FX.melee (dash)', renk || ''); break;
    case 'whirl': A('vurus:' + id, 'vurus.kasirga', 'ANIM_FX.whirl (area ring)', renk || ''); break;
    case 'arrow': A('vurus:' + id, 'vurus.ok', 'ANIM_FX.arrow (proj arrow)', renk || ''); break;
    case 'arrowBig': A('vurus:' + id, 'vurus.ok.buyuk', 'ANIM_FX.arrowBig (proj arrow, cast)', renk || ''); break;
    case 'bolt': A('vurus:' + id, 'vurus.buyu.' + el, 'ANIM_FX.bolt (proj element)'); break;
    case 'meteor': A('vurus:' + id, 'vurus.meteor.' + (el === 'phys' ? 'arcane' : el), 'ANIM_FX.meteor (sky, blast)'); break;
    case 'stomp': A('vurus:' + id, 'vurus.tepinme', 'ANIM_FX.stomp (quake)', renk || ''); break;
    default: A('vurus:' + id, 'bos', `ANIM_FX.${anim} (self; görsel heal/st satırıyla gelir)`);
  }
  if (!['heal', 'buff'].includes(anim)) vurusGorselli++;
}

// ---------- 7. Tür varsayılanları ----------
const turVarsayilanlari = [
  ['hazirlik', 'hazirlik.arcane'], ['vurus', 'vurus.genel'], ['yoldas', 'hazirlik.yoldas'], ['dmg.efx', 'silah.genel'], ['dmg', 'darbe'],
  ['heal', 'sifa'], ['guard', 'himaye'], ['revive', 'dirilis'], ['st', 'durum.genel'], ['resist', 'blok'], ['ward', 'sakinma'],
  ['strip', 'sokme'], ['cleanse', 'arindirma'], ['det', 'patlatma'], ['mpBurn', 'mana.yakma'], ['tm', 'tempo'], ['phase', 'evre'],
  ['pet', 'durum.genel'], ['tick', 'tik.genel'], ['skip', 'durum.orbit'], ['pot', 'sifa'], ['anit', 'genel'], ['olum', 'yenilgi'],
  ['giris', 'giris'], ['sira', 'sira'], ['ofke', 'ofke'], ['sonkarsilik', 'blok'], ['zafer', 'zafer'], ['sancak', 'genel'],
].map(([tur, tanim]) => { if (!tanimlar[tanim]) hata(`tür ${tur}: tanım yok ${tanim}`); return { tur, tanim, renk: '' }; });

// ---------- 8. Şerit PNG'leri ----------
const varlik = JSON.parse(readFileSync(resolve(ROOT, 'unity', 'tools', 'varlik_listesi.json'), 'utf8')).varliklar;
const sha = b => createHash('sha256').update(b).digest('hex');
let eskiSerit = 0;
for (const s of seritler) {
  const v = varlik.find(x => x.anahtar === `p35/${s.grup}/${s.ad}`);
  if (!v) hata(`varlik_listesi.json'da yok: p35/${s.grup}/${s.ad}`);
  if (v.kare !== s.kare || v.kare_ms !== s.kareMs || v.kare_genislik !== s.genislik || v.kare_yukseklik !== s.yukseklik) hata(`şerit ölçüleri uyuşmuyor: ${s.ad}`);
  const hedef = join(SERIT_DIZINI, s.dosya), kaynak = resolve(ROOT, 'unity', 'cikti', v.cikti);
  const guncel = existsSync(hedef) && sha(readFileSync(hedef)) === v.sha256;
  if (guncel) continue;
  if (DENETLE) { console.error(`şerit eksik ya da eski: ${s.dosya}`); eskiSerit++; continue; }
  if (!existsSync(kaynak)) hata(`şerit PNG yok: ${kaynak} (önce: node unity/tools/varlik_cikar.mjs --yalniz=gorsel)`);
  if (sha(readFileSync(kaynak)) !== v.sha256) hata(`şerit PNG özeti uyuşmuyor: ${kaynak}`);
  mkdirSync(SERIT_DIZINI, { recursive: true });
  copyFileSync(kaynak, hedef);
  console.log('kopyalandı: ' + s.dosya);
}

// ---------- 9. Çıktı ----------
const kullanilan = new Set([...anahtarlar.map(a => a.tanim), ...turVarsayilanlari.map(t => t.tanim), 'genel']);
// Element başına kurulan ama hiçbir anahtarın kullanmadığı tanımlar (ör. elementli olmayan sınıf) katalogu şişirmesin
const budanan = Object.keys(tanimlar).filter(ad => !kullanilan.has(ad)).sort();
const tanimListesi = Object.values(tanimlar).filter(t => kullanilan.has(t.ad));
const kaynakOzeti = sha([FX_JS, COMBAT_JS, KAMERA_JS, metin('js/fx-table.js'), metin('js/p35-fx-dizin.js'), metin('shared/skills.js')].join('\u0000')).slice(0, 16);
const veri = {
  surum: 1,
  uretici: 'unity/tools/EfektTest/efekt_eslemesi.mjs',
  kaynakOzeti,
  seritler,
  tanimlar: tanimListesi,
  anahtarlar,
  turVarsayilanlari,
  genelVarsayilan: 'genel',
  kamera,
  kapsam: {
    anahtar: anahtarlar.length,
    tanim: tanimListesi.length,
    bos: anahtarlar.filter(a => a.tanim === 'bos').length,
    beceri: beceriler.length,
    beceriHazirlikGorselli: hazirlikGorselli,
    beceriVurusGorselli: vurusGorselli,
    durum: durumSayisi,
    webSeritKullanimi: Object.keys(webSerit).length,
    turetilen: [...turetilen].filter(t => kullanilan.has(t)).sort(),
    budanan,
  },
};
const json = JSON.stringify(veri, null, 1) + '\n';
const eski = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
if (DENETLE) {
  if (eski !== json || eskiSerit) { console.error('efekt_eslemesi.json güncel değil: node unity/tools/EfektTest/efekt_eslemesi.mjs'); process.exit(1); }
  console.log(`efekt_eslemesi.json güncel (${anahtarlar.length} anahtar, ${tanimListesi.length} tanım, ${seritler.length} şerit)`);
} else {
  mkdirSync(EFEKT, { recursive: true });
  if (eski !== json) writeFileSync(OUT, json);
  console.log(`${eski === json ? 'değişmedi' : 'yazıldı'}: ${OUT}`);
  console.log(`  ${anahtarlar.length} anahtar (${veri.kapsam.bos} bilerek boş), ${tanimListesi.length} tanım, ${turVarsayilanlari.length} tür varsayılanı, ${seritler.length} şerit`);
  if (budanan.length) console.log(`  kullanılmadığı için budanan tanımlar: ${budanan.join(', ')}`);
  console.log(`  beceri ${beceriler.length}: hazırlık görselli ${hazirlikGorselli}, vuruş görselli ${vurusGorselli}; durum ${durumSayisi}; türetilen: ${veri.kapsam.turetilen.join(', ')}`);
}
