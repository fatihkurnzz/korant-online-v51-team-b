// 23 Kas (görev C3/C5, GPT G1+G2): savaşta boyalı 2B birimler. 3B karakterin (models.js Character) yerine geçen, aynı
// arayüzü taşıyan bir pano: yere oturan, kameraya dönen düzlem + poz resimleri (bekleme, hazırlık, vuruş, büyü, vurulma,
// düşüş, zafer). Yalnız çizim katmanıdır; savaşın kuralına, sırasına ve sonucuna dokunmaz (combat.js aynı yöntemleri çağırır).
// Resimler gömülü JS'tedir (kahramanlar + bandikutlar b2d-sancak.js / b2d-ocak.js, b2d-gom.py; G3 yaratık ve bosslar b2d-y1…y4.js, b2d-yb.js,
// b2d-g3-gom.py) ve yalnız savaşta, gereken paket yüklenir.
// Eski 3B çizime dönmek: localStorage dd_b2d = '0' (ya da adres ?b2d=0).
import { THREE, camera, to, tween, wait, ease, camRig, hitStop } from './engine3d.js';
import { play as fxPlay } from './fx.js';
import { EVENT_FX } from './fx-table.js';
import { A as A11Y } from './a11y.js';
import { charLookFor } from './gorunus.js';

import { B2D, YARATIK, halkAd, paket, HAZIR, p23Portre, t3Mi, r4Mob, r4Olcu } from './yaratik2d.js';
import { r4Url, r4Hazir } from './rev04.js';
import { ZEMIN, zeminTon } from './savas-arka.js'; // P31-G3: sahne tonu ve temas gölgesi koyuluğu
export { B2D };

const azHareket = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const SINIF = { warrior: 'savasci', rogue: 'suikastci', mage: 'buyucu', priest: 'sifaci' };
const SILAH = { savasci: 'sword', suikastci: 'dagger', buyucu: 'staff', sifaci: 'mace' };

// ---- Paket ve doku önbelleği ----
const DOKU = new Map();
// Düşman çerçevesi için yaratık/boss portresi (base64 WebP) ya da null; paket henüz inmediyse indirmeye başlar
export function portre(u) { const s = cozum(u); if (!s || s.hero) return null; const p23 = u.mob && p23Portre(u.mob); if (p23) return p23; const P = HAZIR[s.ad]; if (!P) { paket(s.ad); return null; } return P[s.anahtar]?.portre || null; }
const yukleyici = new THREE.TextureLoader();
function doku(ad, anahtar, poz, b64, adres = false) { // adres: b64 yerine hazır adres (REV04 Blob adresi)
  const k = `${ad}/${anahtar}/${poz}`;
  let t = DOKU.get(k);
  if (!t) { let tamam;
    const hazir = new Promise(resolve => { tamam = resolve; });
    t = yukleyici.load(adres ? b64 : 'data:image/webp;base64,' + b64, () => tamam(true), undefined, () => {
      if (DOKU.get(k) === t) DOKU.delete(k);
      tamam(false);
    });
    t.userData.hazir = hazir; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; DOKU.set(k, t); }
  return t;
}
// Savaş açılmadan önce paketleri ısıt (açılış kartı sürerken iner)
export function onYukle(units) { if (!B2D.on) return; for (const u of units) { const s = cozum(u); if (s) paket(s.ad, s.anahtar); } }

// ---- REV04 (K03): yaratık sprite'ı ----
// Tek duruşlu yeni sprite + kimlik başına dönüşüm (yaratik-olcu.js) + kod devinimi. Kayıt yalnız `bekleme` taşır: saldırı/vurulma/2. evrede
// eski G3 çizimine sıçrama olmaz (set() eksik pozda beklemeye düşer). Poz motoru ve b2d-* paketleri yerinde durur (geri dönüş yolu).
/** Birimin REV04 çizim verisi { url, o, id } ya da null (paket inmemiş / kapalı / geri alınmış / kahraman). */
export function r4Spec(u) { if (!u || u.mon) return null; if (u.cls) return r4KahSpec(cozum(u)); const k = r4Mob(u.mob), url = k && r4Url(k); return url ? { url, o: r4Olcu(u.mob), id: u.mob } : null; }
/** Savaş kararı: sahadaki (bütün dalgalar) 2B yaratıkların HEPSİNİN REV04 sprite'ı hazırsa true. Biri bile eksikse savaşın tamamı
 *  eski çizimle oynar (karışık görünüm yok). */
export function r4Savas(units) { let n = 0; for (const u of units) { if (!u || u.cls || u.mon || !YARATIK[u.mob] || !B2D.on) continue; if (!r4Spec(u)) return false; n++; } return n > 0; }
// Düzlem ve ankrajlar: düzlem kimlik ölçeğiyle büyür/küçülür (look.scale'e dokunulmaz: yakın dövüş mesafesi, dokunma kutusu, seçkin ×1,2
// ve boss giriş animasyonu aynı kalır); taban sprite'ın gerçek ayak çizgisinden; baş/göğüs görünür boydan.
const r4O = (T, o, boss) => { const h = T.h * o[0], boy = o[3] * h; return { w: T.w * o[0], h, taban: o[1], bas: boss ? boy * 0.67 : boy * 0.9 + 0.12, gogus: boss ? boy * 0.4 : boy * 0.45 }; };
/** Kamera kestirimi için (combat.js açılış kadrajı): REV04 biriminin yerel baş yüksekliği; yoksa null. */
export function r4Bas(u) { const R = r4Spec(u); if (!R) return null; const T = u.boss ? OLCU.boss : OLCU.mob; return u.boss ? T.h * R.o[0] * 0.88 : r4O(T, R.o, false).bas; }
// ---- REV04 (K03): kahraman sprite'ı ----
// 16 kimliğin tam boyları ve üçer hareket pozu aynı 512×768 koordinat uzayını paylaşır.
// B savaşçılar dahil, eksik harekette yalnız güncel kimliğin bekleme duruşu kullanılır.
// [düzlem boyu (dünya), taban (ayak çizgisinin alttan oranı), yön (1 doğal sağa: düşman tarafında çevrilir · 2 cepheden: çevrilmez),
//  baş tepesi (dünya), gölge x (ayak bandı merkezi − 0,5), ayak bandı eni (tuval oranı)]
export const KOLCU = {
  'sancak.warrior.m': [2.23,0.0182,2,2.04,0,0.38],
  'sancak.warrior.f': [2.24,0.0182,2,2.00,0,0.38],
  'ocak.warrior.m': [2.42,0.0182,2,2.04,0,0.52],
  'ocak.warrior.f': [2.23,0.0182,2,1.99,0,0.46],
  'sancak.rogue.m': [2.234,0.0169,2,1.880,0.002,0.471],
  'sancak.rogue.f': [2.119,0.0169,1,1.918,-0.061,0.447],
  'sancak.mage.m': [2.201,0.0182,2,1.880,0.032,0.488],
  'sancak.mage.f': [2.184,0.0182,2,1.891,0.028,0.488],
  'sancak.priest.m': [2.222,0.0182,2,2.040,0.084,0.537],
  'sancak.priest.f': [2.226,0.0169,2,2.040,0.062,0.461],
  'ocak.rogue.m': [2.234,0.0169,2,1.880,0.002,0.467],
  'ocak.rogue.f': [2.074,0.0182,2,1.928,0.019,0.562],
  'ocak.mage.m': [2.171,0.0182,2,1.880,0.014,0.533],
  'ocak.mage.f': [2.338,0.0182,2,2.019,-0.011,0.488],
  'ocak.priest.m': [2.205,0.0169,2,1.880,0.059,0.518],
  'ocak.priest.f': [2.120,0.0182,2,1.971,0.069,0.465],
};
/** Kahraman çözümünün (cozum) REV04 çizim verisi { url, o, id, kah } ya da null (t3 / paket inmemiş / ?r4_kahraman=0 / geri alınmış). */
export function r4KahSpec(s) {
  if (!s?.hero) return null;
  const guest = s.konuk && r4Url(s.konuk);
  // P031 kare tuval. Şifacı sınıfının pozları bu çizimin yerine geçmemeli.
  if (guest) return { url: guest, o: [2.12, 25 / 768, 2, 1.98, 0, .47], id: s.konuk, kah: 1, konuk: true };
  const o = s.kim && KOLCU[s.kim], url = o && r4Url('kahraman:' + s.kim);
  return url ? { url, o, id: s.kim, kah: 1 } : null;
}
/** Savaş kararı (kahraman): REV04 kapsamındaki kahraman çözümlerinin HEPSİNİN sprite'ı hazırsa true; biri eksikse hepsi eski poz setiyle
 *  oynar. `cozumler`: cozum() sonuçları (combat.js gerçek görünüş modeliyle üretir; yaratıklar sayılmaz). */
export function r4KahSavas(cozumler) { let n = 0; for (const s of cozumler) { if (!s || !s.hero || !s.kim || !KOLCU[s.kim]) continue; if (!r4KahSpec(s)) return false; n++; } return n > 0; }
const r4KO = (o, kare) => ({ w: kare ? o[0] : o[0] * 512 / 768, h: o[0], taban: o[1], bas: Math.max(2.25, o[3] + 0.22), gogus: o[3] * 0.73 });
let halkaGeo = null;
const yerDuzlemi = () => (halkaGeo ||= new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
const VDOKU = new Map();
function vfxDoku(ad) { const u = r4Url('vfx:' + ad); if (!u) return null; let t = VDOKU.get(u); if (!t) { t = yukleyici.load(u); t.colorSpace = THREE.SRGBColorSpace; VDOKU.set(u, t); } return t; }
const katman = (map, renk = 0xffffff) => new THREE.MeshBasicMaterial({ map, color: renk, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });

// Birimin 2B karşılığı: { ad: paket, anahtar, hero, tint } ya da null (çizimi yoksa 3B kalır)
export function cozum(u) {
  if (!B2D.on || !u || u.mon) return null;
  if (u.cls) {
    const s = SINIF[u.cls]; if (!s) return null;
    const f = u.faction === 'sancak' ? 'sancak' : 'ocak';
    // P26 (G1): Sv.45+ Savaşçı yüksek kademe görünümüyle çizilir (tek kare; hareket ileri atılma/sarsılmadan gelir)
    // P28 M1: yalnız o halk+sınıf+cinsiyet için çizim varsa (kadın karakter asla erkek t3 çizimine düşmez)
    // Perde ve sahne aynı oyuncu görünümünü çözer. Rakipleri charLookFor ayırır.
    const L = charLookFor(u.model?.hero ? u : { ...u, model: { hero: true } }), g = L?.gender || u.gender || cinsTahmin(u);
    const kim = !L && u.ai && KIMLIK_SAVAS[u.name]; // YASHKA: adı bilinen hikâye yoldaşının kendi çizimi (yoksa yedek: halkın kadın Şifacı'sı)
    if (kim && kim.sinif === s) return { ad: kim.ad, anahtar: kim.anahtar, yedek: kim.yedek, hero: true, sinif: s, kim: kim.r4, konuk: kim.konuk };
    const id = `${f}.${u.cls}.${g === 'f' ? 'f' : 'm'}`;
    if (t3Mi(u.cls, u.lvl, g, f)) return { ad: 'p26', anahtar: `t3-${f}`, hero: true, sinif: s, t3: true, kim: id };
    return { ad: f, anahtar: `${s}-${g === 'f' ? 'kadin' : 'erkek'}`, hero: true, sinif: s, kim: id }; // kim: REV04 kimliği (KOLCU)
  }
  const Y = YARATIK[u.mob]; if (!Y) return null;
  return { ad: Y[0] === 'halk' ? halkAd() : Y[0], anahtar: Y[1], hero: false, tint: Y[2], boss: !!u.boss }; // bandikutlar iki halk dosyasında da var
}
// Görünüşü bilinmeyen kahraman (yapay zekâ yoldaşı, rakip parti): addan kararlı bir cinsiyet (her savaşta aynı kalır)
// İÇERİK: adı bilinen hikâye karakterleri (Destan yoldaşları) her zaman kanonik cinsiyetiyle çizilir; ad karması
// Yashka/Lira'yı erkek, Volgar/Edran'ı kadın çiziyordu. Anahtar: adın son sözcüğü (unvan önekleri: Şaman, Prenses, Kral…).
const KANON_CINS = { Yashka: 'f', Lira: 'f', Nessa: 'f', Thrak: 'm', Volgar: 'm', Demirdiş: 'm', Edran: 'm', Bran: 'm', Ugrath: 'm', Marven: 'm' };
// YASHKA (q_yashka, 2 Ara 2026): Şaman Yashka = Kragmir'in YAŞLI ORK KADIN şamanı (docs/fable/YASHKA_GORSEL_SARTNAME.md).
// Destan VII yoldaşında önce P031. REV04 kapalıyken b2d-ocak kadın şaman yedekleri korunur.
// test/icerik/yashka_kimlik.mjs bu tabloyu denetler.
export const KIMLIK_SAVAS = { 'Şaman Yashka': { ad: 'ocak', anahtar: 'yashka-saman', yedek: 'sifaci-kadin', sinif: 'sifaci', r4: 'ocak.priest.f', konuk: 'vahran:yashka' } };
function cinsTahmin(u) { const ad = String(u.name || ''), k = KANON_CINS[ad.split(/\s+/).pop()] || KANON_CINS[ad.split(/\s+/)[1]]; if (k) return k; let h = 7; for (const c of String(u.name || u.id || '')) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 3) & 1 ? 'f' : 'm'; }

// Kahraman tuvali 1086x1448, karakter ~1250 px, ayak alttan 64 px. Yaratık tuvali 1024x1024, ayak alttan 48 px.
const OLCU = {
  hero: { w: 2.72 * 1086 / 1448, h: 2.72, taban: 64 / 1448, bas: 2.25, gogus: 1.45 },
  mob: { w: 3.0, h: 3.0, taban: 48 / 1024, bas: 1.2, gogus: 0.75 },
  boss: { w: 4.2, h: 4.2, taban: 48 / 1024, bas: 2.4, gogus: 1.4 }, // G3 bosslar (1536 tuval, zemin aynı oranda); boss birimi kadrajda büyük
};
const V0 = new THREE.Vector3();
// P31-G3: ayak altı temas gölgesi. Ortak doku (kodla çizilen radyal degrade); boyutu birim genişliğiyle orantılı:
// en = w * en, derinlik = en * der (kamera alçak açıdan baktığı için yerde ~4:1 basık elips görünür).
const GOLGE = { hero: { en: 0.56, der: 0.85 }, mob: { en: 0.5, der: 0.8 }, boss: { en: 0.52, der: 0.75 } };
let golgeDoku = null;
function golgeTex() {
  if (golgeDoku) return golgeDoku;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.35, 'rgba(0,0,0,0.82)'); r.addColorStop(0.7, 'rgba(0,0,0,0.32)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  golgeDoku = new THREE.CanvasTexture(c); return golgeDoku;
}

// Hazırlık perdesi kamera açılmadan önce çözmeyi başlatır. Hareketler
// isteğe bağlıdır. Tek bir kare eksikse aynı kişinin bekleme pozu görünür.
export function pozHazirla(id, goster) {
  for (const poz of ['saldiri-hazirlik', 'saldiri-vurus', 'vurulma']) {
    const key = 'poz:' + id + '.' + poz;
    r4Hazir(key).then(async url => {
      if (!url || r4Url(key) !== url) return;
      const d = doku('r4', id, poz, url, true);
      if (goster && (d.image?.naturalWidth || await d.userData.hazir) && r4Url(key) === url) goster(poz, url);
    }).catch(() => {});
  }
}

export class Birim2D {
  constructor(spec, look = {}, sag = true) {
    this.spec = spec; this.hero = spec.hero;
    const T = spec.hero ? OLCU.hero : spec.boss ? OLCU.boss : OLCU.mob;
    const R = this.r4 = spec.r4 || null, RK = R && R.kah ? R : null; // REV04 sprite'ı (combat.js savaş kararıyla verir); RK: kahraman
    const O = this.O = RK ? r4KO(R.o, RK.konuk) : R ? r4O(T, R.o, spec.boss) :
      spec.ad === 'p26orman' ? { ...T, bas: 2.46, gogus: 1.27 } : T;
    this.scale = look.scale || 1; this.fx = look.fx || (spec.hero ? 0 : 0); this.phase = Math.random() * 6;
    this.weaponKind = spec.hero ? SILAH[spec.sinif] : 'club'; this.deathN = 0; this.poseSeq = 0; this.darbe = null; this.dead = false; this.flash = 0;
    this.root = new THREE.Group(); this.root.scale.setScalar(this.scale);
    this.bb = new THREE.Group(); this.root.add(this.bb);
    const geo = new THREE.PlaneGeometry(O.w, O.h); geo.translate(0, O.h / 2 - O.h * O.taban, 0);
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, alphaTest: 0.03, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    this.taban = new THREE.Color(spec.tint ?? 0xffffff).multiplyScalar(0.96);
    this.mat.color.copy(this.taban);
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.renderOrder = 2;
    // Kahraman resimleri sağa, yaratıklar sola bakar. Birim öbür yöne bakacaksa yatay çevrilir.
    // REV04: yön kimlikten. Doğal sola bakan sprite düşman tarafında (sag=false) çevrilmez; doğal sağa bakan çevrilir; cepheden
    // duran hiçbir tarafta çevrilmez (silah eli/kalkan yer değiştirmesin). Ortak scaleX(-1) yok.
    // REV04 kahraman: cepheden duran (yön 2) hiçbir tarafta çevrilmez (asa/kalkan eli yer değiştirmez); doğal sağa bakan düşman tarafında çevrilir.
    this.yon = RK ? (R.o[2] === 2 || sag ? 1 : -1) : spec.hero ? (sag ? 1 : -1) : R ? (R.o[2] === 2 ? 1 : (R.o[2] === 0) === sag ? -1 : 1) : (sag ? -1 : 1);
    this.ileri = sag ? 1 : -1; // atılma yönü (aynalamadan bağımsız): parti sağa, düşman sola atılır
    this.egim = spec.hero && !RK ? this.yon : -this.ileri; // eğim işareti (aynalamadan bağımsız; eski değerle aynı). REV04 kahraman: + öne eğilme (yaratıkla aynı kural)
    this.gerim = 0; this.isik = 0;
    this.mesh.scale.x = this.yon;
    this.bb.add(this.mesh);
    // P31-G3: temas gölgesi (world.js'in ortak lekesi bu birimde gizlenir: kendiGolge)
    const G = spec.hero ? GOLGE.hero : spec.boss ? GOLGE.boss : GOLGE.mob, gen = R ? O.w * Math.max(0.3, Math.min(0.85, R.o[5] * 1.15)) : O.w * G.en;
    this.golgeX = R ? Math.max(-0.12, Math.min(0.12, R.o[4])) * O.w * this.yon : 0; this.golgeC = R && !RK ? R.o[6] : 1; // REV04: gölge ayak bandının altında; süzülen türlerde soluk
    this.golge = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: golgeTex(), color: 0x000000, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    this.golge.scale.set(gen, 1, gen * G.der); this.golge.position.y = 0.03; this.golge.renderOrder = 1; this.golgeEn = gen; this.kendiGolge = true;
    this.bb.add(this.golge);
    this.tint = new THREE.Color(spec.tint ?? 0xffffff).multiplyScalar(0.96); this.tonId = null;
    this.poz = 'bekleme'; this.lunge = 0; this.tilt = 0; this.hop = 0;
    if (R) { this.d = { bekleme: R.url, r4: 1 }; this.set('bekleme');
      if (RK && !RK.konuk) this.pozlariYukle(RK.id);
      to(this.mat, { opacity: 1 }, 0.25); return; }
    paket(spec.ad, spec.anahtar).catch(() => null).then(P => (P?.[spec.anahtar] || !spec.yedek) ? P : paket(spec.ad, spec.yedek).catch(() => null)).then(P => { const k = P?.[spec.anahtar] ? spec.anahtar : spec.yedek, d = k && P?.[k]; if (!d) return; if (k !== spec.anahtar) this.spec = { ...spec, anahtar: k }; this.d = d; this.set(this.poz, true); if (!this.dead) to(this.mat, { opacity: 1 }, 0.25); });
  }
  pozlariYukle(id) {
    pozHazirla(id, (poz, url) => {
      if (this.birakildi) return;
      this.d[poz] = url;
      if (!this.dead && this.poz === poz) this.set(poz, true);
    });
  }
  set(poz, yenile = false) {
    if (!yenile) this.poseSeq++;
    this.poz = poz;
    const d = this.d; if (!d) return;
    let p = d[poz] ? poz : this.hero ? 'bekleme' : ({ 'saldiri-hazirlik': 'bekleme', 'saldiri-vurus': 'saldiri', buyu: 'saldiri', 'yere-dusus': 'vurulma', zafer: 'saldiri' }[poz] || 'bekleme');
    if (!d[p]) p = 'bekleme'; // 23 Kas: yalnız bekleme pozu olan türler
    if (this.evre2 && d[p + '2']) p += '2'; // G3 bosslar: canı yarıya inince (ya da evre/öfke) 2. evre çizimi
    const m = d.r4 ? doku('r4', this.r4.id, p, d[p], true) : doku(this.spec.ad, this.spec.anahtar, p, d[p], !!d.adres);
    if (this.mat.map !== m) { this.mat.map = m; this.mat.needsUpdate = true; }
  }
  update(dt, t) {
    const U = this.spec.canli; // canlı savaş birimi (combat.js verir); yalnız okunur
    if (this.r4 && U && U.phases?.length && (this.fazN | 0) !== Math.min(U.phase | 0, U.phases.length)) { this.fazN = Math.min(U.phase | 0, U.phases.length); this.tonId = null; } // gerçek motor evresi (zones.js/bestiary.js phases)
    if (U && !this.evre2 && this.d?.bekleme2 && (U.phase > 0 || U.enrage > 0 || U.hp <= U.maxHp / 2)) { this.evre2 = true; this.set(this.poz, true); }
    // Kameraya dön (yalnız dikey eksende): düzlem her zaman ekrana paralel durur
    // Koru'daki tekli izci çizimini yana doğru genişletmeden göster.
    // Gölge zeminde kalır, yalnızca karakter düzlemi kameraya paraleldir.
    const scout = this.spec.ad === 'p26orman';
    const axis = camera.matrixWorld.elements;
    const ry = scout ? Math.atan2(axis[8], axis[10]) :
      Math.atan2(camera.position.x - this.root.position.x, camera.position.z - this.root.position.z);
    if (scout) this.mesh.rotation.x = -Math.asin(Math.max(-1, Math.min(1, axis[9])));
    this.bb.rotation.y = ry - this.root.rotation.y;
    if (this.tonId !== ZEMIN.aktif) { // P31-G3: zemin değişince ortam tonu (renk çarpanı) ve gölge koyuluğu yenilenir
      this.tonId = ZEMIN.aktif; const Z = zeminTon(); this.golgeK = Z.golge;
      const F = this.fazN | 0; // REV04 boss evresi: kalıcı ton kayması (ısınan kızıl); zemin tonuyla birlikte hesaplanır
      this.taban.setRGB(this.tint.r * Z.ton[0] * (1 + 0.07 * F), this.tint.g * Z.ton[1] * (1 - 0.07 * F), this.tint.b * Z.ton[2] * (1 - 0.11 * F)); if (!(this.flash > 0)) this.mat.color.copy(this.taban);
    }
    if (this.r4 && !this.hero && U) this.fazGor(U, dt, t);
    // Darbe, kök konumunu değiştirmeden kamera düzlemine yansır.
    // İkinci isabet o anki uzaklıktan başlar ve yeni konuma geri söner.
    let dx = 0, dz = 0, donus = 0;
    const d = this.darbe;
    if (d) {
      d.t += dt;
      const ileri = d.t < .08;
      const k = ileri ? 1 - (1 - d.t / .08) ** 2 :
        .5 + .5 * Math.cos(Math.PI * Math.min(1, (d.t - .08) / .30));
      const once = ileri ? 1 - k : 0;
      d.x = d.x0 * once + d.hedefX * k;
      d.z = d.z0 * once + d.hedefZ * k;
      d.aci = d.aci0 * once + d.hedefAci * k;
      const cos = Math.cos(ry), sin = Math.sin(ry);
      dx = d.x * cos - d.z * sin;
      dz = d.x * sin + d.z * cos;
      donus = d.aci;
      if (d.t >= .38) this.darbe = null;
    }
    const F = this.fazN | 0, nefes = this.dead ? 0 : Math.sin(t * (2.2 + 0.55 * F) + this.phase), g = this.gerim + (this.r4 ? donus : 0); // evre: nefes hızlanır ve derinleşir
    this.mesh.scale.y = (1 + nefes * (scout ? 0.0035 : 0.009 + 0.005 * F)) * (1 - g * 0.6); this.mesh.scale.x = this.yon * (1 - nefes * 0.004) * (1 + g);
    this.mesh.position.set(this.lunge * this.ileri * 0.35 + dx, this.hop, dz);
    this.mesh.rotation.z = (this.tilt + donus) * this.egim;
    { const h = Math.max(0, Math.min(0.4, this.hop * 0.7)); // havadayken gölge küçülür ve açılır; vuruşta figürle kayar
      this.golge.position.x = this.mesh.position.x + this.golgeX;
      this.golge.position.z = this.mesh.position.z;
      this.golge.material.opacity = (this.golgeK ?? 0.55) * this.golgeC * this.mat.opacity * (1 - h);
      this.golge.scale.x = this.golgeEn * (1 - h * 0.5); }
    if (A11Y.noFlash && (this.flash || this.isik)) {
      this.flash = this.isik = 0;
      this.mat.color.copy(this.taban);
    }
    if (this.flash > 0) {
      this.flash = Math.max(0, this.flash - dt * 3.5);
      const k = this.flash; this.mat.color.setRGB(this.taban.r * (1 + k * 0.18), this.taban.g * (1 - k * 0.42), this.taban.b * (1 - k * 0.42));
    } else if (this.isik > 0) { // REV04: büyü/kükreme anında kısa aydınlanma (poz karesinin yerine)
      this.isik = Math.max(0, this.isik - dt * 2.4);
      const k = this.isik * 0.38; this.mat.color.setRGB(this.taban.r * (1 + k), this.taban.g * (1 + k), this.taban.b * (1 + k));
      if (!this.isik) this.mat.color.copy(this.taban);
    }
  }
  // ---- REV04: boss evresi ve öfke katmanları (yalnız çizim; eşik/hasar/süre motorun) ----
  // Evre (yalnız gerçek `phases` tanımı olan bosslar): ayak altında kalıcı kor halkası (vfx:boss_phase2_aura; gölgenin üstünde, figürün
  // altında, yavaş döner), 2. geçişte büyür ve parlar. Öfke (`enrage`, motorun tur sayacı): figürün arkasında ayrı duman katmanı.
  fazGor(U, dt, t) {
    const F = this.fazN | 0, of = U.boss && U.enrage > 0 ? Math.min(U.enrage, 4) : 0, gor = this.dead ? 0 : this.mat.opacity;
    if (F > 0 && !this.aura) { const m = vfxDoku('boss_phase2_aura'); if (m) { this.aura = new THREE.Mesh(yerDuzlemi(), katman(m, new THREE.Color(2.4, 1.5, 1.1))); this.aura.position.y = 0.05; this.aura.renderOrder = 1.5; this.bb.add(this.aura); this.auraK = 0; } }
    if (this.aura) {
      this.auraK = Math.min(1, (this.auraK || 0) + dt * 1.6);
      const b = this.O.w * (1.2 + 0.22 * (F - 1)) * (0.7 + 0.3 * this.auraK);
      this.aura.scale.set(b, 1, b); this.aura.position.x = 0; this.aura.rotation.y += dt * (0.35 + 0.25 * F);
      this.aura.material.opacity = gor * Math.min(1, 0.78 + 0.22 * F) * (0.85 + 0.15 * Math.sin(t * (2.6 + F)));
    }
    if (of > 0 && !this.ofke) { const m = vfxDoku('16_boss_enrage_aura'); if (m) { const b = this.O.h * 1.2; this.ofke = new THREE.Mesh(new THREE.PlaneGeometry(b, b), katman(m, new THREE.Color(5, 1.3, 0.45))); this.ofke.position.set(0, this.O.gogus, -0.04); this.ofke.renderOrder = 1.8; this.bb.add(this.ofke); } }
    if (this.ofke) { this.ofke.rotation.z += dt * 0.5; const k = 1 + 0.05 * Math.sin(t * 4.2); this.ofke.scale.set(k, k, 1); this.ofke.material.opacity = gor * (of > 0 ? Math.min(1, 0.7 + 0.1 * of) : 0); }
  }
  /** Haberci halkası: boss güçlü yetenek hazırlarken / evre geçerken ayak altında genişleyip sönen rün halkası (vfx:boss_telegraph_ring). */
  haberci(boy = 1, sure = 0.75) {
    if (!this.r4 || this.dead) return; const m = vfxDoku('boss_telegraph_ring'); if (!m) return;
    const h = new THREE.Mesh(yerDuzlemi(), katman(m)); h.position.set(0, 0.06, 0); h.renderOrder = 1.6; this.bb.add(h);
    const b = this.O.w * boy;
    tween(sure, k => { const e = 0.55 + 0.75 * k; h.scale.set(b * e, 1, b * e); h.rotation.y = k * 0.9; h.material.opacity = (k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8) * 0.95; }, ease.out).then(() => { this.bb.remove(h); h.material.dispose(); });
  }
  get pos() { return this.root.position; }
  headTo(v) { return v.copy(this.root.position).setY(this.root.position.y + this.O.bas * this.scale); }
  chestTo(v) { return v.copy(this.root.position).setY(this.root.position.y + this.O.gogus * this.scale); }
  headPos() { return this.headTo(new THREE.Vector3()); }
  chestPos() { return this.chestTo(new THREE.Vector3()); }
  handPos() { // eli: göğüs hizasında, baktığı yöne yarım adım
    const r = this.root.rotation.y; return this.chestTo(new THREE.Vector3()).add(V0.set(Math.sin(r), 0.15, Math.cos(r)).multiplyScalar(0.6 * this.scale));
  }
  face(target) { this.root.rotation.y = Math.atan2(target.x - this.pos.x, target.z - this.pos.z); }
  async moveTo(target, dur = 0.35) {
    this.face(target);
    const from = this.pos.clone(), back = target.distanceTo(from) > 0.2 && this.poz !== 'bekleme';
    if (this.hero && !back) this.set('saldiri-hazirlik');
    await tween(dur, k => { this.pos.lerpVectors(from, target, k); this.hop = Math.abs(Math.sin(k * Math.PI * 2)) * 0.08; }, ease.inOut);
    this.hop = 0;
  }
  relax() { } ready() { if (!this.dead && !this.birakildi) this.set('bekleme'); }
  // Bir hareketin ikinci karesi ve bekleme dönüşü, araya başka
  // bir eylem girdiğinde yeni pozu değiştiremez.
  devam(seq, poz) {
    if (seq === this.poseSeq && !this.dead && !this.birakildi) this.set(poz, true);
  }
  async swing() {
    this.set(this.hero ? 'saldiri-hazirlik' : 'bekleme');
    const seq = this.poseSeq;
    if (this.r4?.kah) {
      await to(this, { lunge: -0.32, tilt: -0.035 }, 0.18, ease.out);
      this.devam(seq, 'saldiri-vurus');
      await to(this, { lunge: 0.86, tilt: 0.035 }, 0.07, ease.in);
      to(this, { lunge: 0, tilt: 0 }, 0.4, ease.out);
    } else if (this.r4) {
      await to(this, { lunge: -0.3, tilt: -0.06, gerim: -0.035 }, 0.18, ease.out);
      await to(this, { lunge: 0.62, tilt: 0.11, gerim: 0.07 }, 0.07, ease.in);
      to(this, { lunge: 0, tilt: 0, gerim: 0 }, 0.4, ease.out);
    } else {
      await to(this, { lunge: -0.25 }, 0.18, ease.out);
      this.devam(seq, this.hero ? 'saldiri-vurus' : 'saldiri');
      await to(this, { lunge: 0.55 }, 0.07, ease.in);
      to(this, { lunge: 0 }, 0.4, ease.out);
    }
    this.toparlan(.45, seq);
    return seq;
  }
  async whirl() {
    const seq = await this.swing();
    this.devam(seq, this.hero ? 'saldiri-vurus' : 'saldiri');
    await to(this, { tilt: 0.12 }, 0.12);
    await to(this, { tilt: 0 }, 0.2);
    if (seq === this.poseSeq) this.ready();
  }
  async castSpell() {
    this.set(this.r4?.kah ? 'saldiri-hazirlik' : this.hero ? 'buyu' : 'saldiri');
    const seq = this.poseSeq;
    if (this.r4) { this.isik = 1; to(this, { gerim: -0.04 }, 0.22, ease.out).then(() => to(this, { gerim: 0 }, 0.2)); }
    await to(this, { lunge: 0.15, hop: 0.04 }, 0.25, ease.out);
    if (this.r4?.kah) this.devam(seq, 'saldiri-vurus');
    await to(this, { lunge: 0, hop: 0 }, 0.1);
    this.toparlan(.35, seq);
  }
  async raiseArms() {
    this.set(this.r4?.kah ? 'saldiri-hazirlik' : this.hero ? 'buyu' : 'saldiri');
    const seq = this.poseSeq;
    if (this.r4) { this.isik = 1; to(this, { gerim: -0.05 }, 0.28, ease.out).then(() => to(this, { gerim: 0 }, 0.3)); }
    await to(this, { hop: 0.08 }, 0.3, ease.out);
    wait(0.35).then(() => {
      if (!this.dead && !this.birakildi) to(this, { hop: 0 }, 0.3);
      if (seq === this.poseSeq) this.ready();
    });
  }
  async shoot() {
    this.set(this.hero ? 'saldiri-hazirlik' : 'bekleme');
    const seq = this.poseSeq;
    if (this.r4) to(this, { tilt: -0.05, gerim: -0.03 }, 0.16, ease.out)
      .then(() => to(this, { tilt: 0.04, gerim: 0.04 }, 0.08))
      .then(() => to(this, { tilt: 0, gerim: 0 }, 0.3));
    await wait(0.18);
    this.devam(seq, this.hero ? 'saldiri-vurus' : 'saldiri');
    await to(this, { lunge: 0.2 }, 0.12);
    to(this, { lunge: 0 }, 0.3);
    this.toparlan(.45, seq);
  }
  async stomp() {
    this.set(this.hero ? 'saldiri-hazirlik' : 'bekleme');
    const seq = this.poseSeq;
    await to(this, { hop: 0.55 }, 0.22, ease.out);
    this.devam(seq, this.hero ? 'saldiri-vurus' : 'saldiri');
    await to(this, { hop: 0 }, 0.12, ease.in);
    if (this.r4) to(this, { gerim: -0.09 }, 0.06).then(() => to(this, { gerim: 0 }, 0.28, ease.back));
    camRig.shake = Math.max(camRig.shake, 0.25);
    this.toparlan(.3, seq);
  }
  // Vurulma: kırmızı parlama, geri savrulma, vurulma pozu. Ağır vuruşta (kritik, özel yetenek) kısa donma ve ekran sarsıntısı (M2 bulgusu)
  hit(from, heavy = false) {
    if (this.dead) return;
    this.flash = A11Y.noFlash ? 0 : 1;
    const dir = from ? this.pos.clone().sub(from).setY(0).normalize() : null;
    const n = azHareket?.matches ? .18 : 1;
    const k = (heavy ? .45 : .22) * n / this.scale;
    const old = this.darbe;
    this.darbe = {
      t: 0, x0: old?.x || 0, z0: old?.z || 0, aci0: old?.aci || 0,
      hedefX: (dir?.x || 0) * k, hedefZ: (dir?.z || 0) * k, hedefAci: (heavy ? -.08 : -.04) * n
    };
    this.set('vurulma');
    if (heavy) { hitStop(0.06); camRig.shake = Math.max(camRig.shake, 0.18); }
    this.toparlan(.42);
  }
  toparlan(sure, seq = this.poseSeq) {
    wait(sure).then(() => {
      if (seq === this.poseSeq && !this.birakildi) this.ready();
    });
  }
  async die() {
    this.dead = true;
    const n = ++this.deathN;
    this.set(this.hero ? 'yere-dusus' : 'vurulma');
    if (!this.hero) await to(this, { tilt: -0.5, hop: -0.05 }, 0.45, ease.in);
    else if (this.r4) { this.flash = 0.6; to(this, { gerim: -0.05 }, 0.2, ease.out); await to(this, { tilt: -0.62, hop: -0.04, lunge: -0.25 }, 0.45, ease.in); } // REV04 kahraman: düşüş pozu karesinin yerine geriye devrilme
    else await wait(0.45);
    await wait(0.25);
    if (n !== this.deathN) return;
    fxPlay(EVENT_FX.kill, this);
    await tween(0.9, k => { if (n === this.deathN) this.mat.opacity = 1 - k; });
    if (n === this.deathN) this.root.visible = false;
  }
  revive(face, home) {
    this.darbe = null; this.flash = this.isik = 0; this.mat.color.copy(this.taban);
    this.deathN++; this.dead = false; this.tilt = 0; this.hop = 0; this.lunge = 0; this.gerim = 0;
    this.root.visible = true; this.root.rotation.set(0, face, 0); if (home) this.pos.copy(home);
    this.mat.opacity = this.d ? 1 : 0; this.set('bekleme');
  }
  cheer() { if (this.dead) return; this.set(this.hero ? 'zafer' : 'saldiri'); if (this.r4) this.isik = 1;
    if (this.r4 && this.hero) { to(this, { gerim: -0.035 }, 0.25, ease.out).then(() => to(this, { gerim: 0 }, 0.35)); to(this, { hop: 0.16 }, 0.25, ease.out).then(() => to(this, { hop: 0 }, 0.3)).then(() => to(this, { hop: 0.09 }, 0.2, ease.out)).then(() => to(this, { hop: 0 }, 0.3)); return; } // REV04 kahraman: zafer pozu karesinin yerine çift sıçrama + aydınlanma
    to(this, { hop: 0.12 }, 0.25, ease.out).then(() => to(this, { hop: 0 }, 0.35)); }
  dispose() { this.birakildi = true; this.root.parent?.remove(this.root); this.mesh.geometry.dispose(); this.mat.dispose(); this.golge.geometry.dispose(); this.golge.material.dispose(); this.aura?.material.dispose(); if (this.ofke) { this.ofke.geometry.dispose(); this.ofke.material.dispose(); } }
}
