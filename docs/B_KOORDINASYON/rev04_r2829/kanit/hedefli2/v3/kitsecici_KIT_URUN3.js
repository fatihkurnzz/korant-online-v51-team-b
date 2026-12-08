// B2 Ö2 — Meydan düello kit seçicisi: sürümlü, tek kaynak, belirlenimci (REV02 §2).
// Ürün botu (bots.js botDuelBuild) ve deneysel ölçüm koşucusu (tools/denge/meydan_kalibre_kit.mjs) AYNI işlevi çağırır; dondurulmuş
// resmî koşucu (0c24d83 meydan_kalibre.mjs) kendi satır içi v1 puanlayıcısıyla değişmeden kalır (v1 burada birebir aynıdır; kit_esitlik testi).
//   v1: eski doğrusal puan — şifa etkisine büyüklüğünden bağımsız sabit puan (Minor Heal = Heal > Greater Heal; rahipte ölü yuva).
//   v2: YALNIZ rahip uzmanlıkları (otaci, bozan) için; diğer altı uzmanlıkta v2 ≡ v1 (kapsam dışı değişiklik yok).
//       - Şifa puanı, sabit temsilî senaryoda gerçekleşebilecek ETKİN solo şifaya göre: etkin = min(şifa × solo çarpanı × (1+healPct),
//         SENARYO.eksik × azami can); azami canın SENARYO.islevsiz payından küçük şifa işlevsiz sayılır (0 puan).
//         Senaryo savaş durumundan okunmaz; yalnız kurulumun kendi azami canı ve seviyesiyle sabittir (oto eylem seçimi `smart` değişmez).
//       - Şifa ailesi tekrarı: düz şifa yeteneklerinden en çok SENARYO.sifaTavan[profil] tanesi kite girer (en etkili olanlar).
//       - Açık yasal saldırı korunur: kitte en az SENARYO.saldiriAsgari[profil] doğrudan saldırı (hasar/patlatma) bulunur (açıksa).
//   Solo şifa çarpanları motordakiyle aynı sabitlerdir (battle.js defSoloHealMult, v ≥ 55); bu dosya onları DEĞİŞTİRMEZ, yalnız okur.
import { SKILLS } from './skills.js';

export const KIT_SURUMLERI = [1, 2, 3];
export const KIT_URUN = 3; // ürün botunun kullandığı sürüm (07.12.2026 Ö2 kararı: v2 → v1 kontrollü dönüş, r2829_v2/../o2/O2_OLCUM.md; v2 kodu replay/kayıt izi için korunur) (eski kayıtlar etkilenmez: kayıtlı savaş kurulumu birimin tam yetenek listesini taşır)
export const SENARYO = Object.freeze({ eksik: 0.10, islevsiz: 0.02, sifaTavan: Object.freeze({ control: 2, other: 1 }),
  saldiriAsgari: Object.freeze({ control: 2, other: 3 }) });
const RAHIP = new Set(['otaci', 'bozan']);
// battle.js defSoloHealMult (v ≥ 55): şifa ağacı Bozan 0,44, öbürleri 0,29
const soloSifaCarpani = (yol, S) => (S?.tree === 'sifa' ? (yol === 'bozan' ? 0.44 : 0.29) : 1);
const saldiri = s => s.fx.some(f => f.k === 'dmg' || f.k === 'det');
const duzSifa = s => s.fx.some(f => f.k === 'heal') && !saldiri(s);

function v1Puan(s, ctl) {
  return s.fx.reduce((v, f) => v + (f.k === 'dmg' ? (f.m || 0) * (f.hits || 1) : f.k === 'det' ? 1.1 : f.k === 'heal' ? (ctl ? 1.6 : 0.55) : f.k === 'st' ? (ctl ? 0.9 : 0.25) : f.k === 'strip' || f.k === 'cleanse' || f.k === 'shield' ? (ctl ? 1.2 : 0.15) : 0), 0) / (1 + 0.12 * (s.cd || 0));
}
const sirala = (liste, puan) => liste.sort((a, b) => puan(b) - puan(a) || a.id.localeCompare(b.id));

/**
 * @param {object[]} acik     açık ve solo PvP'ye uygun aktif yetenekler (SKILLS nesneleri)
 * @param {boolean} ctl       kontrol/can kurulumu (bots 'vital' profili; koşucuda KIT=control)
 * @param {number} surum      1 | 2
 * @param {{yol:string, maxHp:number, healPct?:number}} kahraman  v2 temsilî senaryo girdisi (savaş durumu DEĞİL)
 * @param {number} n          kit uzunluğu (LOADOUT_ACTIVES)
 * @returns {string[]} yetenek kimlikleri
 */
export function duelKit(acik, ctl, surum, kahraman, n = 5) {
  if (!KIT_SURUMLERI.includes(surum)) throw new RangeError(`kit-surum ${surum}`);
  const v1 = s => v1Puan(s, ctl);
  if (surum === 1 || !RAHIP.has(kahraman?.yol)) return sirala([...acik], v1).slice(0, n).map(x => x.id);
  if (surum === 3) return v3Kit(acik, ctl, kahraman, n);
  const prof = ctl ? 'control' : 'other', can = Math.max(1, kahraman.maxHp || 1), hp = 1 + (kahraman.healPct || 0);
  const sifaPayi = s => s.fx.filter(f => f.k === 'heal').reduce((a, f) => a + (f.flat || 0) + (f.pct || 0) * can, 0) * soloSifaCarpani(kahraman.yol, s) * hp / can;
  const etkin = s => { const p = sifaPayi(s); return p < SENARYO.islevsiz ? 0 : Math.min(p, SENARYO.eksik) / SENARYO.eksik; };
  const puan = s => s.fx.reduce((v, f) => v + (f.k === 'heal' ? (ctl ? 1.6 : 0.55) * etkin(s) : f.k === 'dmg' ? (f.m || 0) * (f.hits || 1) : f.k === 'det' ? 1.1 : f.k === 'st' ? (ctl ? 0.9 : 0.25) : f.k === 'strip' || f.k === 'cleanse' || f.k === 'shield' ? (ctl ? 1.2 : 0.15) : 0), 0) / (1 + 0.12 * (s.cd || 0));
  const aday = sirala([...acik].filter(s => !(duzSifa(s) && etkin(s) === 0)), puan); // işlevsiz düz şifa kite girmez
  const kit = [];
  const saldirilar = sirala(aday.filter(saldiri), puan);
  for (const s of saldirilar.slice(0, SENARYO.saldiriAsgari[prof])) kit.push(s);
  let sifa = 0;
  for (const s of aday) {
    if (kit.length >= n) break;
    if (kit.includes(s)) continue;
    if (duzSifa(s)) { if (sifa >= SENARYO.sifaTavan[prof]) continue; sifa++; }
    kit.push(s);
  }
  for (const s of sirala([...acik], v1)) if (kit.length < n && !kit.includes(s) && !(duzSifa(s) && (etkin(s) === 0 || sifa >= SENARYO.sifaTavan[prof]))) kit.push(s);
  return sirala(kit, puan).map(x => x.id);
}
// v3 (REV04 R29, 08.12.2026): v1 ile BİREBİR aynı; tek istisna — rahip (otaci/bozan) KONTROL kitinde hiç doğrudan saldırı (dmg/det) kalmamışsa
// ve açık yasal saldırı varsa, kitteki en düşük etkin şifalı düz şifa yeteneği v1 sırasındaki en iyi saldırıyla değiştirilir.
// Kusur (ölçüldü, REV04 T1 548000000): v1 şifayı büyüklüğünden bağımsız sabit puanladığından otaci kontrol kiti Sv54–65'te 5 düz şifa,
// 0 saldırı olur (ikisi azami canın %2'si altında); kurulum rakibe hasar veremez → Sv65 standard4 otaci–alaz %0,5 (mutlak duvar).
// Kapsam: v1 kiti ≥1 saldırı içeren her kurulum değişmez (statik tarama: yalnız otaci:kontrol Sv54–65). Fren imzası (q, silah, c) kitten
// bağımsızdır; tablo, cap, ww, güçlendirme yasağı DEĞİŞMEZ. Etkin şifa payı v2 ile aynı sabit senaryodan okunur (savaş durumu değil).
function v3Kit(acik, ctl, kahraman, n) {
  const v1 = s => v1Puan(s, ctl), kit = sirala([...acik], v1).slice(0, n);
  if (!ctl || kit.some(saldiri)) return kit.map(x => x.id);
  const aday = sirala(acik.filter(s => saldiri(s) && !kit.includes(s)), v1)[0];
  const sifalar = kit.filter(duzSifa); if (!aday || !sifalar.length) return kit.map(x => x.id);
  const can = Math.max(1, kahraman?.maxHp || 1), hp = 1 + (kahraman?.healPct || 0);
  const pay = s => s.fx.filter(f => f.k === 'heal').reduce((a, f) => a + (f.flat || 0) + (f.pct || 0) * can, 0) * soloSifaCarpani(kahraman?.yol, s) * hp / can;
  const cik = sifalar.reduce((a, s) => (pay(s) < pay(a) || (pay(s) === pay(a) && s.id.localeCompare(a.id) > 0) ? s : a));
  return sirala(kit.map(s => (s === cik ? aday : s)), v1).map(x => x.id);
}
export const skillObjs = ids => ids.map(k => SKILLS[k]).filter(Boolean);
