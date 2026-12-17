// Kül Kulesi (20 Kas, kullanıcı): bölgeler 65. seviyede bitiyor (Sisli Çukur, 60–65); sonrası için sonsuz katlı kule.
// Katlar oyuncu başına kalıcıdır (sezonla sıfırlanmaz): p.kule = geçilen en yüksek kat. Her kat Küllerin Tarikatı'nın
// yaratıklarıyla (bestiary.js `cult` aileleri) kurulur ve kat kat sertleşir; her 10. katta Tarikat'ın bir "adsız"ı bekler.
// Kat ödülü yalnız ilk geçişte (kat yalnızca bir kez geçilebildiği için ayrıca kayıt gerekmez).
import { MOBS, mobUnit } from './zones.js';
import { GAME } from './content.js';
import { pickFrom } from './rng.js';

export const KULE = {
  unlock: 65,          // açılış seviyesi (bölgelerin bittiği yer)
  energy: 8,           // kat başına enerji
  bossEvery: 10,       // her 10 katta bir adsız
  hp0: 0.6, atk0: 0.7, // 1. katın çarpanı (Sisli Çukur'un son aşamalarından biraz hafif; Sv.65 test botlarıyla ayarlandı)
  hpStep: 0.04,        // kat başına yaratık canı artışı
  atkStep: 0.025,      // kat başına yaratık saldırısı artışı
  bossHp: 0.81, bossAtk: 0.76, // adsızın aile bossu (Adsız, Tarikat Lideri) üstündeki payı; kat çarpanı ayrıca uygulanır
  akce: [2400, 180],   // kat ödülü: taban + kat × artış
  stone: [2, 10],      // her kat taban taş, +1 her bu kadar katta
  bossYakut: 15,       // adsız katı ilk geçiş yakutu
  // pve4 (2026-12-01) kule muhafızlarının denetim (sersemletme/dondurma) direnci. Kök neden (PVE_TOPLU_SAVAS_4.md A3): Boran Bilgesi
  // kulede düşman hamlelerinin ~%28'ini sersemletmeyle kaybettiriyor (öbür yollar ~%0; test/pve/kule_kontrol.mjs). Kat ölçeği
  // yaratık saldırısını katla büyüttüğü için yüksek katlar hayatta kalma yarışıdır; hamle kaybettirmek gelen hasarı aynı oranda keser ve
  // ~%40 etkili can artışı gibi davranır (bölgelerdeki hasar yarışında bu kadar değerli değil). Ablasyon: Boran'ın sersemletmeleri
  // çıkarılınca %50 katı Nadir +5 105,7 → 85, Nadir +7 >110 → 101,4 (öbür yollar 68–104). Zincirleme kilit değil: bağışıklık penceresi
  // denemesi 105,7 → 102,5. Avcı Seferi kaptanlarındaki gibi (avci.js ccRes 0,4) muhafızlara direnç verilir; denetimi kullanan her yolu
  // aynı ölçüde etkiler (bugün yalnız Boran). Temiz ablasyon (ccRes 1: denetim hiç tutmaz, zar aynı çekilir): Boran 78,8 / 95,7 —
  // üstünlüğün tamamı denetimden. Ayar (OFF 7700011, N=16, Boran %50 katı Nadir +5 / +7): 0,4 → 103,8 / >110; 0,6 → 101,1 / >110;
  // 0,8 → 86 / 108,3; 0,9 → 83,3 / 105,6. 0,85: Boran en iyi denetimci kalır, üstünlüğü öbür yolların aralığına iner.
  ccRes: 0.85,
  // pve5 (2026-12-01) denetim direnci kat ile artar (PVE_TOPLU_SAVAS_5.md A2): ccRes katta lerp(ccResKat, kat), ccRes altına inmez.
  // Kök neden aynı (hamle kaybettirmenin değeri kat ölçeğiyle büyür): 4. turdan sonra Boran Nadir +7'de %50 katı 107,5 (Alazcı 100),
  // Nadir +5'te 84,3 (öbür yolların aralığında). Sabit direnci artırmak Nadir +5'i de aşağı iter; artış yalnız Nadir +7'nin vardığı
  // yüksek katlarda. Ayar: test/pve/merdiven.mjs KULEOVR (OFF 7800000), doğrulama OFF 9800000.
  ccResKat: [[80, 0.85], [100, 0.95]],
};
const lerpK = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, ya] = pts[i - 1], [b, yb] = pts[i]; return ya + (yb - ya) * (x - a) / (b - a); } return pts.at(-1)[1]; };
// Katın muhafız denetim direnci (dalga kurulumuna, dolayısıyla savaş kaydına yazılır)
export const kuleCcRes = f => Math.max(KULE.ccRes, KULE.ccResKat?.length ? +lerpK(KULE.ccResKat, f).toFixed(4) : 0);
// Adsızların lakapları (her 10 katta sıradaki; liste bitince Roma rakamıyla yeniden başlar)
export const ADSIZ = ['Kül Dilli', 'Sönmüş Ocak', 'Yemin Yiyen', 'Gölge Kâtibi', 'Kırık Mühür', 'Soğuk Kazan', 'Sisli Gözcü', 'Kör Rün', 'Taş Yarığı', 'Son Kül'];
const ROMAN = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'];
export const adsizName = f => { const k = f / KULE.bossEvery - 1; return `Adsız · ${ADSIZ[k % ADSIZ.length]}${ROMAN[Math.floor(k / ADSIZ.length)] || ` ${Math.floor(k / ADSIZ.length) + 1}`}`; };
export const isBossFloor = f => f % KULE.bossEvery === 0;
export const kuleScale = f => ({ hp: KULE.hp0 * (1 + KULE.hpStep * (f - 1)), atk: KULE.atk0 * (1 + KULE.atkStep * (f - 1)) });
// V7 GK3-05: üst katlar yalnız Kaba taş veriyordu (kat 50/100/150). Ödülün akçe değeri aynı kalır; 50. kattan 4 Kaba yerine
// 1 İnce, 100. kattan itibaren her 15 Kaba yerine 1 Usta (items.js STONES akçe oranları 200/800/3000; yeni katsayı yok).
// Kat 100–129'da taş sayısı 12–14 olduğundan Usta çıkmaz (3 İnce + kalan Kaba); ilk Usta 130. katta gelir. Değer korunur, bilinçlidir.
export function kuleStones(f) {
  let n = KULE.stone[0] + Math.floor(f / KULE.stone[1]); const out = [];
  if (f >= 100) { const k = Math.floor(n / 15); if (k) { out.push({ t: 'stone', g: 2, n: k }); n -= 15 * k; } }
  if (f >= 50) { const k = Math.floor(n / 4); if (k) { out.push({ t: 'stone', g: 1, n: k }); n -= 4 * k; } }
  if (n) out.push({ t: 'stone', g: 0, n });
  return out;
}
export const kuleRewards = f => [{ t: 'akce', n: KULE.akce[0] + KULE.akce[1] * f }, ...kuleStones(f), ...(isBossFloor(f) ? [{ t: 'yakut', n: KULE.bossYakut }, { t: 'gear' }] : [])];

const CULT = () => Object.entries(MOBS).filter(([, m]) => m.cult && !m.boss && !m.event).map(([id]) => id);
const sc = (u, hp, atk) => ({ ...u, maxHp: Math.round(u.maxHp * hp), atk: Math.round(u.atk * atk), mag: Math.round(u.mag * atk) });
// Katın dalgaları (deterministik: tohum zarı çağıranın)
export function kuleWaves(rand, f) {
  const lvl = GAME.maxLevel, S = kuleScale(f), pool = CULT(), cr = kuleCcRes(f);
  const mob = (rank = 'n') => ({ ...sc(mobUnit(pickFrom(rand, pool), lvl, rank), S.hp, S.atk), ccRes: cr });
  if (!isBossFloor(f)) return [[mob('e'), mob(), mob(), mob()], [mob('e'), mob('e'), mob(), mob()]];
  // pve3 (2026-12-01): adsız, Tarikat Lideri'nin gövdesini alır ama onun element profilini (ateşe zayıf; kılıç/yay %10, buz %15
  // direnç) almaz. Kök neden: bu profil adsız katlarında Alazcı'ya +%25, Sur/Yaran ve Haydut yaylarına −%10 veriyordu; kat ölçeği
  // (can +%4/kat) sabit hasar farkını 15–40 katlık %50 zafer farkına çeviriyordu (PVE_TOPLU_SAVAS_3.md E).
  const boss = { ...sc(mobUnit('bozdag', lvl), KULE.bossHp * S.hp, KULE.bossAtk * S.atk), name: adsizName(f), cult: true, weak: null, res: {}, ccRes: cr };
  return [[sc(mob('e'), 0.92, 0.88), sc(mob(), 0.92, 0.88), sc(mob(), 0.92, 0.88)], [sc(mob(), 0.92, 0.88), boss, sc(mob(), 0.92, 0.88)]];
}
