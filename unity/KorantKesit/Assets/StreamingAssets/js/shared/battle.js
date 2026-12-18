// Belirlenimci sıra tabanlı savaş motoru. 3D'den ve ağdan bağımsızdır; istemci animasyon için,
// sunucu hile denetimi için aynı kodu çalıştırır: aynı tohum + aynı oyuncu hamleleri = aynı sonuç.
// Yalnızca toplama/çarpma/bölme ve Math.round/floor kullanılır (motorlar arası bit bit aynı).
import { opening, match, options } from './muhur.js';
import { rng } from './rng.js';
import { SKILLS } from './skills.js';
import { STATUS } from './content.js';
import { COEF, WFX_PCT, WEAPON_CLASS } from './items.js';
const WC_KEYS = Object.keys(WEAPON_CLASS); // silah sınıfları (Meydan savunma ortalaması)
const WFX_RES = { flame: 'fire', glacier: 'ice', lightning: 'bolt' }; // silah efekti → hedefin direnç anahtarı
import { RULES } from './rules.js';
import { POT } from './mana.js';
import { validPath } from './paths.js';
import { duelMult, duelMultSpec } from './meydan-denge.js';
const WEAK_MULT = (100 + RULES.weak) / 100; // zayıf olduğu elementten alınan hasarın çarpanı

const K_DEF = 120, K_LVL = 3; // hasar azaltma: K / (K + savunma), K = 120 + 3 × (saldıranın seviyesi − 1)
// Savunma katsayıları (birim şablonundan): u.wt saldıranın silah sınıfı · u.pen savunma delme · t.res savunanın katsayıları
//   savunma = savunma × (1 − yeteneğin delmesi) × (1 − min(penCap, delme))
//   hasar   = hasar × (1 − min(resCap, res[silah sınıfı] + res[yeteneğin elementi]))
// Alanı olmayan (eski kayıt, yaratık) birimde hepsi 0 sayılır.
const TM_FULL = 1000;     // sıra çubuğu dolunca birim oynar
// Motor sürümü. Savaş kaydı başladığı sürümü taşır (modes.js: p.battle.eng) ve tekrar o sürümle doğrulanır.
//   1: ilk motor · 2: uzmanlık yolları (yapay zekâ yeni etkileri tanır: himaye, patlatma, sökme, fırsat vuruşu, arındırma).
// Yeni etkilerin kendisi veriye bağlıdır (yeteneğin fx listesi, birimin mods alanı): eski kayıttaki birimlerde bulunmadıkları
// için sürüm 1 savaşı bit bit eskisi gibi oynar. Sürüme bağlı olan yalnızca yapay zekânın seçimleridir.
//   3: mana ve iksir (sürüm 12). Birim şablonu maxMp / mpr / mpc taşıyorsa yetenek bedeli düşülür, tur başında mana yenilenir,
//   bedeli karşılanamayan yetenek kullanılamaz. pot = { hp, mp } taşıyan birim iksir içebilir: seçim ['@hp', 0] ya da
//   ['@mp', 0]; serbest hamledir (tur bitmez, sıra aynı birimde kalır). Alanları olmayan birim (eski kayıt, yaratık) eskisi gibi.
// Büyücü büyü vuruşunda yok sayılan savunma payı (1 = tamamı; testle ayarlanır)
export let MAGE_AC_IGNORE = 0.8; // 19 Kas testi: 1 → Büyücü %64–96 (fazla), 0,8 → oyun sonu %50–64
export const setMageAcIgnore = v => { MAGE_AC_IGNORE = v; };
const A55_SKILL_DAMAGE = Object.freeze({"hucum6":0.67,"hucum7":0.775,"hucum8":0.775,"hucum9":0.775,"hucum10":0.475,"hucum11":0.7,"hucum12":0.58,"hucum13":0.43,"hucum14":0.43,"yaran_um1":0.4,"yaran_um2":0.67,"yaran_um3":0.4,"hancer1":0.8,"hancer2":0.85,"hancer3":0.9,"hancer7":1.18,"hancer8":1.2,"hancer10":1.2,"hancer13":1.2,"agu_um3":1.15,"yay1":0.85,"yay5":0.85,"yay11":0.85,"yay13":0.85,"nisanci_um1":0.8,"ates8":1.15,"ates9":1.12,"ates13":1.12,"alaz_um1":1.12,"alaz_um2":1.08,"yildirim11":0.88,"yildirim13":0.92,"boran_um2":0.9});
export const LS93 = { A: true, B: true, C: true, D: true }; // v93 deney anahtarları: YALNIZ ölçüm betikleri değiştirir (ürün varsayılanı hepsi açık)
export const ENGINE_V = 94; // 94: V7 GK3-03 salt Hız hamlesi (Çabukluk/Yavaşlık) bire bir düello dışındaki kiplerde de yapay zekâ/oto seçiminden elenir (soloPvp değişmez). 93: 93: B2 Ö1 "tek öldürücü olay" (yalnız soloPvp son karşılık, [A65-V43] kuralı korunur): öldürücü olaydan sonra aynı eylemin kalan vuruşları/etkileri o birime işlemez (A), son karşılık verenin bekleyen süren hasarı işlenmez ve sayılmaz (B), öldürücü vuruşta silah efekti/kritik yanık çalışmaz (C), patlatma da son karşılığı tetikler (D). LS93 yalnız ölçüm deneyleri içindir. 92: 92: B2-01 (K12) akıllı oto kopyası (fork) düello denge çarpanını (duelM) uygulamaz: denge tablosu yalnız gerçek hasarı ölçekler, oto kararını değiştirmez (yalnız soloPvp'de etkili; PvE'de duelM zaten 1). (K13) soloPvp oto değerlemesinde son karşılığa düşen rakibin aşırı hasarı da sayılır (ilk hamle dengesi). 91: kör tohum (hamle başına sunucu nonce'u; advance(choice, nz)) — nonce verilmezse davranış 90 ile aynıdır. 90: 90: Meydan eşleşme dengesi tablosu (meydan-denge.js; yalnız bire bir düello). 83–89 araştırma dallarında kullanıldı, üretimde yok. 82: A107 F1–F3. // 31: A50 ortak solo PvP oto kararı (iki taraf aynı akıllı karar, zar tüketmez). 20–30 deneysel dallara ayrılmıştı, üretimde yok. 19: 19: Anıt/Sancak sıra eşitliğinde taraf dönüşümü (A32). 15: Anıt raunt kapanışı tamamlanan hamleden sonra. V14 deneysel dal değildir.
// 13: // 13: düşük can değerlendirmesinde kesintisiz eşik.
// 12: saf arındırma hedefi.
// 11: Sancak üç bağımsız kontrol noktası; kesin hamle sınırı. v10 ve öncesinin tekrarları korunur.
// v8 (kullanıcı 20 Kas): element zayıflığı yalnız PvE — yaratığa vuran kahraman vuruşunun elementi, yetenekte `el` yoksa yeteneğin
// ağacından (Ateş/Alaz → ateş, Yıldırım/Boran → yıldırım, Buz → buz) ya da fiziksel vuruşta silah efektinden (alev/buz/yıldırım) gelir.
// Hedefin zayıflığına denk gelirse ×WEAK_MULT. Kahramanların zayıflığı yok (weak: null): PvP'de hiç işlemez.
// v7 (kullanıcı 19 Kas): hız faktörü askıda — bütün birimler sıra çubuğunu eşit doldurur (SPD_FLAT); hız statı, Çabukluk/Yavaşlık
// sırayı etkilemez. Kimin önce başlayacağı yine kurulumdaki rastgele başlangıç çubuğuyla belirlenir. Geri açmak: SPEED_OFF = false.
// v94 (V7 GK3-03): Hız askıdayken yalnız Çabukluk/Yavaşlık etkisi taşıyan yetenek bire bir düello dışındaki kiplerde de
// yapay zekâ ve oto seçiminden elenir (eskiden yalnız soloPvp). Karma yeteneğin çalışan etkisi olduğundan kalır. Kışkırtma
// grup savaşında işlevli olduğu için yalnız düelloda elenir (soloPvp kuralı aynı). Seçenek kalmazsa liste değişmez.
const SPD_ONLY = new Set(['spdUp', 'spdDown']);
const dropSpdOnly = ids => { const live = ids.filter(id => !SKILLS[id].fx.every(f => f.k === 'st' && SPD_ONLY.has(f.s))); return live.length ? live : ids; };
export const SPEED_OFF = true, SPD_FLAT = 100; // 6: Büyücünün büyü vuruşu savunmayı yok sayar (KO; yalnız direnç keser) · 4: zehirli silah (2 tur zehir) · 5: silah efektleri (isabet hasarının %1'i, tek seferlik, türlü)
export const POT_IDS = { '@hp': 'hp', '@mp': 'mp' }; // iksir seçimleri
const DOTS = ['burn', 'poison', 'bleed']; // tur başında işleyen süren hasarlar
const STRIP_MAX_T = 90;   // bundan uzun süreli güçlendirme (boss evresinin kalıcı öfkesi) sökülemez
// v91 Yorgunluk (pve2, Hisar kilitlenmesi): kahramana karşı kahraman grup savaşlarında (Hisar Kuşatması, Sancak, Anıt, Destan
// kahraman rakipleri; Meydan / Canlı Meydan HARİÇ: drawOnCap) bir birimin aldığı şifa, o dalgadaki kendi tur sayısı DAMP_AT'ı
// geçince doğrusal azalır ve DAMP_AT + DAMP_LEN'de sıfırlanır. Düz şifanın vuruştan büyük olduğu rahip↔rahip eşleşmesi
// tur sınırına kadar kilitlenmesin; kısa savaşlar (Sancak puanı ~10, Anıt ~20 kendi turu) neredeyse etkilenmez.
const DAMP_AT = 20, DAMP_LEN = 40;
// v91 grup Can Artışı dolumu (pve2, Sancak/Anıt Otacı): aynı savaş türünde Can Artışı (hpUp) azami canı tam artırır ama gelen
// artışın yalnız HPUP_FILL_GRP payı cana dolar (Meydan'daki defSoloHpUpFill ile aynı ilke). Tam dolum, takımın dört üyesine
// birden giden Massiveness (+1500) / Undying (%60) yenilemelerini sayılmayan bir toplu şifaya çeviriyordu.
const HPUP_FILL_GRP = 0.42;
// v91 grup kutsama takım güçlendirmesi (pve2): kahramana karşı kahraman grup savaşında Güçlendirici ağacının (kutsama) düz takım
// güçlendirmeleri — Zırh (armorUp: Holy Bulwark +300, Steel Skin +200 …) ve Can Artışı (hpUp: Massiveness +1500, Undying %60 …) —
// alıcı sayısıyla bölüşülür: kişi başı değer × min(1, KUT_GRP_N / alıcı). Dört alıcıda ×0,32 (Meydan'daki kutsama Zırh değeri,
// defSoloStatusVal), tek alıcıda (Hisar'da tek kahraman) tam değer. Dört yoldaşa birden giden düz değer, karşı takımın tek ya da
// iki hedefli zayıflatmalarına karşı ~4 kat iş görüyordu (Sancak/Anıt Otacı↔Büyübozan rolü %77–96; ablasyon: pve2 raporu).
// pve3 (2026-12-01): 1,28 → 0,8. N=240 çiftle (önceki tur N=48) Sancak Sv 40–50'de Otacı rol skoru %57–60 kaldı; rahip çifti
// GRUP çarpanına duyarsız (eğim ≈ 0) olduğundan fark tabloyla kapanmıyor. Kök neden aynı: dört yoldaşa giden düz takım
// güçlendirmesinin toplamı tek hedefli karşılığının 1,28 katıydı; 0,8 ile toplam tek hedefin altında kalır (Sancak Sv 40–65'te
// rol −3…−6 puan; ayar tohumu OFF 7700000, N=200). Tek alıcıda (Hisar'da tek kahraman, tek hedefli güçlendirme) pay değişmez: 1.
const KUT_GRP_N = 0.8;
const kutShare = n => (n <= 1 ? 1 : Math.min(1, KUT_GRP_N / n));
// v91 yarış disiplini (pve2; Akın ve Çetin/Yaman boss'u): süreli yarışta (kurulumda race) oyuncunun oto kararı, kendi canı ve yoldaşlarınınki
// RACE_HP'nin üstündeyken vurmayan hamle (güçlendirme, şifa, kalkan) seçmez. Önce: Otacı Akın'da tam canla (%85–98) Zırh /
// Massiveness / şifa yapıp hamlelerinin ~1/3'ünü harcıyor, 130 tur sınırına dayanıyordu. Yalnız oto seçim (autoChoice → smart);
// yaratıkların YZ'si, elle oynayan oyuncu ve tekrar doğrulaması (replay) etkilenmez.
const RACE_HP = 0.5;
export class BattleError extends Error { constructor(code) { super(code); this.code = code; } }

const has = (u, s) => u.st.some(x => x.s === s);
// pAtk / pWeak (v10, yoldaş): sahibinin 1 tur +%v saldırısı / düşmanın 1 tur −%v saldırısı (yalnız yoldaşlı savaşta yazılır)
const atkMod = u => (has(u, 'atkUp') ? 1.3 : 1) * (has(u, 'atkDown') ? 0.7 : 1) * (u.pAtk ? 1 + u.pAtk.v : 1) * (u.pWeak ? 1 - u.pWeak.v : 1);
// Büyücü element gücü: uzmanlık ağacının (ve o yolun usta) yetenekleri büyü gücüne kendi element hasarını ekler
const ELEM_OF = { ates: 'fire', yildirim: 'bolt', alaz: 'fire', boran: 'bolt' };
export const elemOf = S => ELEM_OF[S.tree] || (S.pm ? ELEM_OF[S.path] : null) || null;
const HIT_EL = { ...ELEM_OF, buz: 'ice' }; // v8: zayıflık için vuruşun elementi (güç hesabına girmez)
export const hitElOf = S => HIT_EL[S.tree] || (S.pm ? HIT_EL[S.path] : null) || null;
const stv = (u, s, d) => { const x = u.st.find(y => y.s === s); return x ? (x.v || d) : 0; }; // etkinin değeri (yoksa 0)
const defMod = u => (has(u, 'defUp') ? 1.4 : 1) * (has(u, 'defDown') ? 0.6 : 1);
const spdMod = u => (has(u, 'spdUp') ? 1.25 : 1) * (has(u, 'spdDown') ? 0.75 : 1);

// Yeteneğin yapay zekâ açısından türü
function kindOf(S) {
  if (S.fx.some(f => f.k === 'revive')) return 'revive';
  const friendly = S.target === 'ally' || S.target === 'allies' || S.target === 'self';
  if (friendly && S.fx.some(f => f.k === 'heal')) return 'heal';
  if (friendly) return 'buff';
  return 'attack';
}

export class Battle {
  // party: kahraman birimleri · waves: dalga dalga yaratık birimleri · seed: 32 bit tohum
  // restoreOnWave: her yeni dalgada A takımı dirilir ve canı dolar (raunt usulü modlar)
  // lead: açılış turu partinindir (yaratıklara karşı savaşlar). Partinin her kahramanı, hiçbir düşman oynamadan önce birer
  //   hamle yapar; kendi aralarındaki sıra yine hız çubuğunun başlangıç değerine, eşitlikte dizilişe göredir. Sonrası
  //   olağan hız çubuğudur. Oyuncuya karşı modlarda (meydan, sancak, kuşatma) verilmez: orada sırayı hız belirler.
  // v: motor sürümü (ENGINE_V); verilmezse 1 (güncellemeden önce başlamış savaş kaydı)
  // bdw: Sınır Anıtı savaşı (anit.js; iki ırkın partisi + ortada iki tarafın da vurabildiği anıt). { mon: anıt birimi, respawn,
  //   regenEvery, regenPct, rounds, monPick }. Raunt = sahadaki her canlı kahramanın bir hamlesi; ölen kahraman `respawn` raunt sonra
  //   tam canla döner; anıt her `regenEvery` rauntta azami canının regenPct'i kadar iyileşir; öldürme 1 puan.
  constructor({ party, waves, seed, runes = 0, enrageTurn = 0, turnCap = 400, restoreOnWave = false, lead = false, v = 1, bdw = null, drawOnCap = false, bannerRounds = false, race = false, kz = false, damp = null }) {
    this.v = v;
    if (v >= 91 && race === true) this.race = true; // v91 yarış disiplini (yalnız oto seçim)
    // v91 katkı kaydı (Köz katkı sistemi, shared/katki.js): kurulumda kz varsa oyuncu tarafına gelen her vuruşun olayına, etkin
    // savunma etkilerinin (Sağlamlık defUp, Zırh armorUp; saldıranda Zayıflık atkDown, Atak Kırığı weakP, yoldaş pWeak) önlediği
    // hasar `mit` olarak yazılır. Yalnız olay akışına not düşer: zar çekmez, durumu değiştirmez (sonuç ve özet aynı kalır).
    if (v >= 91 && kz === true) this.kz = true;
    // v91 kipe özgü Yorgunluk penceresi [başlangıç, uzunluk] (kendi tur sayısı; yalnız grup savaşı). Verilmezse DAMP_AT / DAMP_LEN.
    if (v >= 91 && Array.isArray(damp) && damp.length === 2 && damp.every(x => Number.isFinite(x) && x > 0)) this.damp = [damp[0], damp[1]];
    if (runes === 1) { this.board = opening(seed); this.moves = 0; }
    this.seed0 = seed >>> 0; this.nzI = 0; // v91 kör tohum: hamle başına yeniden anahtarlama (rekey)
    this.rand = rng(seed);
    this.autoRand = rng((seed ^ 0x9e3779b9) >>> 0); // oyuncunun oto seçimi; ana akışı etkilemez
    this.units = [];
    this.nextId = 1;
    this.waves = waves;
    this.wave = -1;
    this.turns = 0;
    this.enrageTurn = enrageTurn;
    this.turnCap = turnCap;
    this.drawOnCap = drawOnCap;
    this.restoreOnWave = restoreOnWave;
    if (v >= 91 && !drawOnCap && (waves || []).some(w => (w || []).some(x => x && x.cls && !x.mon && !x.npc))) this.grp = true; // v91 grup PvP savaşı (kahramana karşı kahraman, Meydan değil): Yorgunluk + grup kutsama/Can Artışı kuralları
    if (v >= 11 && bannerRounds && restoreOnWave && waves.length === 3) {
      this.bannerResults = [];
      this.bannerStart = 0;
    }
    this.over = null;      // 'A' | 'B'
    if (v >= 19 && (bdw || this.bannerResults)) this.lastSide = (seed & 1) ? 'A' : 'B'; // v19: ilk eşitlikte öncelik tohumdan (zar tüketmez)
    this.pending = null;   // hamlesi beklenen oyuncu birimi
    this.kills = [];
    this.events = [];
    party.forEach((u, i) => this.addUnit(u, 'A', i));
    if (lead) for (const u of this.units) u.tm += TM_FULL; // çubuk dolu başlar: zar aynı kalır, yalnızca üstüne bir tam tur eklenir
    this.spawnWave();
    if (bdw) {
      const m = this.addUnit({ ...bdw.mon, skills: [] }, 'N', 0); m.mon = true; m.tm = 0;
      this.bdw = { respawn: bdw.respawn ?? 5, regenEvery: bdw.regenEvery ?? 5, regenPct: bdw.regenPct ?? 0.01, rounds: bdw.rounds ?? 30, monPick: bdw.monPick ?? 0.3,
        mon: m.id, round: 0, left: this.units.filter(x => x.alive && !x.mon).length, pts: { A: 0, B: 0 }, dmg: { A: 0, B: 0 }, monDown: false };
      if (this.v >= 16) this.bdw.remaining = this.units.filter(x => x.alive && !x.mon).map(x => x.id);
    }
  }
  // ---- Sınır Anıtı savaşı ----
  // v16: Bir rauntta her uygun canlı kahraman en fazla bir hamle alır.
  // Raunt başında canlı olanlar sıraya dahil edilir; düşenler çıkar, dirilenler sonraki rauntta katılır.
  bdwTurn(actor) {
    const B = this.bdw;
    if (this.v >= 16) {
      B.remaining = B.remaining.filter(id => id !== actor?.id && this.get(id)?.alive);
      B.left = B.remaining.length;
      if (B.left > 0) return;
    } else if (--B.left > 0) return;
    B.round++;
    for (const x of this.units) if (!x.alive && !x.mon && x.rise && x.rise <= B.round) {
      x.alive = true; x.hp = x.maxHp; x.st = []; x.tm = 0; x.rise = 0; x.hpb = 0; x.hpd = 0; for (const k of x.skills) k.cd = 0; if (x.maxMp > 0) x.mp = x.maxMp;
      this.events.push({ t: 'bdw', k: 'rise', u: x.id, hp: x.hp });
    }
    const m = this.get(B.mon);
    // v18: Anıt sıra almaz; geçici etkiler her tamamlanan rauntta yaşlanır.
    // DOT hasarı için yeni bir kural getirmez; yalnız kalıcılaşan durumları önler.
    if (this.v >= 18 && m.alive) this.endTurn(m);
    if (m.alive && B.round % B.regenEvery === 0 && m.hp < m.maxHp) {
      const amt = Math.min(m.maxHp - m.hp, Math.max(1, Math.round(m.maxHp * B.regenPct))); m.hp += amt;
      this.events.push({ t: 'bdw', k: 'mend', u: m.id, amt, hp: m.hp });
    }
    B.left = this.units.filter(x => x.alive && !x.mon).length || 1;
    if (this.v >= 16) B.remaining = this.units.filter(x => x.alive && !x.mon).map(x => x.id);
    this.events.push({ t: 'bdw', k: 'round', n: B.round, of: B.rounds });
    if (B.round >= B.rounds) this.finish(this.bdwWinner(false));
  }
  // Kazanan: anıt kesildiyse toplam anıt hasarının en az %50,1'ini veren taraf; değilse (ya da eşitse) öldürme puanı, o da eşitse
  // anıta verilen toplam hasar; hepsi eşitse savunan (B)
  bdwWinner(monDown) {
    const { pts, dmg } = this.bdw, tot = dmg.A + dmg.B;
    if (monDown && tot > 0) { if (dmg.A / tot >= 0.501) return 'A'; if (dmg.B / tot >= 0.501) return 'B'; }
    if (pts.A !== pts.B) return pts.A > pts.B ? 'A' : 'B';
    if (dmg.A !== dmg.B) return dmg.A > dmg.B ? 'A' : 'B';
    return 'B';
  }

  addUnit(tpl, side, slot) {
    const u = {
      ...tpl, id: this.nextId++, side, slot, wave: this.wave, hp: tpl.maxHp, alive: true, st: [], enrage: 0, phase: 0,
      mods: { dr: 0, healPct: 0, steal: 0, burnPct: 0, debuffAcc: 0, ccAcc: 0, dotPct: 0, shieldPct: 0, cutIgnore: 0, elPct: 0, tmKill: 0, critBurn: 0, ...(tpl.mods || {}) },
      skills: tpl.skills.filter(id => SKILLS[id]).map(id => ({ id, cd: 0 })), tm: Math.floor(this.rand() * 200),
    };
    if (this.v >= 91) { u.gx = Math.log(Math.max(1, tpl.maxHp || 1) * Math.max(1, tpl.atk || 0, tpl.mag || 0)); u.gq = Math.log(Math.max(1, tpl.atk || 0, tpl.mag || 0) / Math.max(1, tpl.maxHp || 1)); const sk = (tpl.skills || []).map(k => SKILLS[k]).filter(Boolean); u.gw = tpl.wty || tpl.wt || ''; u.gc = sk.length ? sk.filter(S => S.fx.some(f => f.k === 'heal' || f.k === 'st' || f.k === 'strip' || f.k === 'cleanse' || f.k === 'shield')).length / sk.length : 0; } // kurulum imzası (Meydan kurulum freni; meydan-denge.js) // v91: ekipman gücü göstergesi (Meydan uzmanlık katsayısının kademe ara değeri; meydan-denge.js)
    if (tpl.maxMp > 0) u.mp = tpl.maxMp; // mana (alanları olmayan birimde hiç yazılmaz)
    if (tpl.pot) { u.potHp = tpl.pot.hp | 0; u.potMp = tpl.pot.mp | 0; u.cdHp = 0; u.cdMp = 0; u.usedHp = 0; u.usedMp = 0; delete u.pot; }
    this.units.push(u);
    return u;
  }
  spawnWave() {
    this.wave++;
    const restore = this.restoreOnWave && this.wave > 0;
    if (restore) for (const u of this.units) if (u.side === 'A') { u.alive = true; u.hp = u.maxHp; u.st = []; for (const s of u.skills) s.cd = 0; if (u.maxMp > 0) u.mp = u.maxMp; }
    if (restore && this.bannerResults) {
      this.bannerStart = this.turns;
      for (const u of this.units) if (u.side === 'A') {
        this.syncHp(u); u.hp = u.maxHp; u.tm = Math.floor(this.rand() * 200);
        u.enrage = 0; u.phase = 0; delete u.pAtk; delete u.pWeak; delete u.pt;
      }
      this.calm = {};
    }
    if (this.grp && this.wave > 0) for (const u of this.units) if (u.side === 'A') u.ft = 0; // v91: yeni dalga, yeni yorgunluk sayacı
    const ids = this.waves[this.wave].map((t, i) => this.addUnit(t, 'B', i).id);
    this.events.push({ t: 'wave', n: this.wave, of: this.waves.length, ids, restore });
  }

  get(id) { return this.units.find(u => u.id === id); }
  dampOf(t) { const [at, len] = this.damp || [DAMP_AT, DAMP_LEN]; return this.grp && t ? Math.max(0, Math.min(1, 1 - ((t.ft || 0) - at) / len)) : 1; } // v91 Yorgunluk: alınan şifa çarpanı (this.damp: kipe özgü pencere, kurulumdan)
  alive(side) { return this.units.filter(u => u.alive && u.side === side); }
  foes(u) { const f = this.alive(u.side === 'A' ? 'B' : 'A'); return this.bdw && !u.mon ? [...f, ...this.alive('N')] : f; } // anıt iki tarafın da hedefidir
  // pve yeteneği (skills.js pve: true) yalnız yaratıklara iner: kahraman birimleri (cls taşıyan) hedef olamaz
  // v91 (pve2): hikâye askerleri (destan.js, npc: true) kahraman gövdeli ama oyuncu değil; pve yetenekleri onlara da iner
  foesFor(u, S) { const f = this.foes(u); return S?.pve ? f.filter(x => !x.cls || (this.v >= 91 && x.npc)) : f; }
  allies(u) { return this.alive(u.side); }
  dead(u) { return this.units.filter(x => !x.alive && x.side === u.side && (x.side === 'A' || x.wave === this.wave)); }

  // ---- Sıra ----
  nextActor() {
    for (;;) {
      if (this.bdw && !this.units.some(x => x.alive && !x.mon && (this.v < 16 || this.bdw.remaining.includes(x.id)))) { this.bdw.left = 1; this.bdwTurn(); if (this.over) return null; continue; } // herkes düştü: raunt ilerler, dirilenler gelir
      let best = null;
      // v19 (A32): Anıt ve Sancak'ta iki taraftan birimler aynı çubuk değerinde beklerken eşitlik dizilişe (hep A) değil,
      // son oynayanın karşı tarafına verilir. Zar akışı değişmez; aynı taraf içindeki sıra dizilişle kalır.
      const fair = this.v >= 19 && (this.bdw || this.bannerResults), last = this.lastSide;
      for (const u of this.units) if (u.alive && !u.mon && (!this.bdw || this.v < 16 || this.bdw.remaining.includes(u.id)) && u.tm >= TM_FULL && (!best || u.tm > best.tm || (fair && u.tm === best.tm && best.side === last && u.side !== last))) best = u; // anıt sıra almaz
      if (best) { best.tm -= TM_FULL; if (fair) this.lastSide = best.side; return best; }
      for (const u of this.units) if (u.alive) {
        const gain = SPEED_OFF && this.v >= 7 ? SPD_FLAT : Math.round(u.spd * spdMod(u));
        u.tm = this.bdw && this.v >= 16 && !this.bdw.remaining.includes(u.id) ? Math.min(2 * TM_FULL - 1, u.tm + gain) : u.tm + gain;
      }
    }
  }

  // Oyuncu hamlesi bekleniyorsa choice = [skillId, targetId]; değilse parametresiz çağrılır.
  // Bir sonraki oyuncu kararına ya da savaş sonuna kadar ilerler; olayları döndürür.
  // v91 KÖR TOHUM: sunucu, oyuncunun hamlesini KAYDETTİKTEN SONRA o hamle için bir nonce verir; rastgele akış o nonce ile
  // yeniden anahtarlanır. Böylece istemci, seçeceği hamlenin (ve sonraki rakip hamlelerinin) zarlarını seçimden önce bilemez;
  // "hamle dizisi deneyip kazananı gönderme" araması işe yaramaz. nz verilmezse (testler, simülasyon, eski kayıtlar) akış değişmez.
  rekey(nz) { this.nzI++; this.rand = rng((this.seed0 ^ Math.imul(((nz >>> 0) + 0x9e3779b9) | 0, 0x85ebca6b) ^ Math.imul(this.nzI, 0xc2b2ae35)) >>> 0); }
  advance(choice, nz) {
    if (this.v >= 91 && nz !== undefined && nz !== null && this.pending && !this.over) { if (!Number.isInteger(nz) || nz < 0 || nz > 0xffffffff) throw new BattleError('bad-nonce'); this.rekey(nz); }
    if (this.started) this.events = []; // ilk çağrı, kurulumdaki dalga olayını da döndürür
    this.started = true;
    if (this.over) return this.out();
    if (this.pending && Array.isArray(choice) && Object.hasOwn(POT_IDS, choice[0])) { // iksir: serbest hamle, sıra oyuncuda kalır
      this.drink(this.pending, POT_IDS[choice[0]]);
      return this.out();
    }
    if (this.pending) {
      const u = this.pending;
      if (this.board) choice = this.resolveRunes(u, choice);
      const [skillId, targetId] = this.validate(u, choice);
      this.pending = null;
      this.perform(u, skillId, targetId);
      if (this.board) this.runeActor = null;
      this.endTurn(u);
      if (this.v >= 15 && this.bdw && !this.over) this.bdwTurn(u);
    }
    while (!this.over && !this.pending) {
      // Tamamlanan son hamle (DOT/CC dahil) önce sonuçlanır. Eski kayıtların motor davranışı değişmez.
      if (this.bannerResults) {
        const budget = Math.floor((this.wave + 1) * this.turnCap / this.waves.length) - Math.floor(this.wave * this.turnCap / this.waves.length);
        if (this.turns - this.bannerStart >= budget) { this.finishBannerPoint(this.bannerTimeoutWinner()); continue; }
      } else if (this.turns >= this.turnCap && (this.drawOnCap || this.v >= 11)) {
        this.finish(this.drawOnCap ? 'D' : 'B'); break;
      }
      const u = this.nextActor();
      if (!u) break;
      if (!this.startTurn(u)) { if (u.alive) this.endTurn(u); if (this.v >= 15 && this.bdw && !this.over) this.bdwTurn(u); continue; }
      if (u.side === 'A' && !u.ai) { this.pending = u; break; } // ai: yapay zekânın oynadığı müttefik
      const c = this.soloPvp() ? this.soloChoice(u) : this.ai(u, this.rand);
      this.perform(u, c[0], c[1]);
      this.endTurn(u);
      if (this.v >= 15 && this.bdw && !this.over) this.bdwTurn(u);
    }
    return this.out();
  }
  out() { return { events: this.events, pending: this.pending ? this.pending.id : null, over: this.over }; }

  // ---- İksir (mana.js POT) ----
  potLeft(u, k) { return k === 'hp' ? u.potHp || 0 : u.potMp || 0; }
  canDrink(u, k) {
    if (!u || !u.alive || this.over || u.potHp === undefined) return false;
    if (k === 'mp' && !(u.maxMp > 0)) return false;
    return this.potLeft(u, k) > 0 && (k === 'hp' ? u.cdHp : u.cdMp) === 0;
  }
  drink(u, k) {
    if (u.potHp === undefined) throw new BattleError('no-potion');
    if (this.potLeft(u, k) <= 0) throw new BattleError('no-potion');
    if ((k === 'hp' ? u.cdHp : u.cdMp) > 0) throw new BattleError('potion-cooldown');
    if (k === 'mp' && !(u.maxMp > 0)) throw new BattleError('no-mana');
    const P = POT[k];
    let amt;
    if (k === 'hp') { amt = Math.min(u.maxHp - u.hp, Math.round(u.maxHp * P.pct * (has(u, 'rot') ? 0.5 : 1))); u.hp += amt; u.potHp--; u.usedHp++; u.cdHp = POT.cd; }
    else { amt = Math.min(u.maxMp - u.mp, Math.round(u.maxMp * P.pct)); u.mp += amt; u.potMp--; u.usedMp++; u.cdMp = POT.cd; }
    this.events.push({ t: 'pot', u: u.id, k, amt, hp: u.hp, ...(u.maxMp > 0 ? { mp: u.mp } : {}), left: this.potLeft(u, k) });
  }
  // Oto mod için iksir kararı (yalnızca iksiri olan birim; sürüm 3): can %40 altında ve tehlike sürüyorsa Can iksiri; mana
  // açık yeteneğin bedelini karşılamıyor ya da %20 altındaysa ve savaş daha sürecekse Mana iksiri.
  // v9 (20 Kas, kullanıcı): Mana iksiri yalnız mana %15 altındayken; noAutoPot (istemcinin 'Oto İksir' kapalı tercihi) iksir içirmez.
  // Oyuncunun hamleleri sunucuda kayıttan doğrulandığı için bu tercih tekrar oynatmayı etkilemez.
  potChoice(u) {
    if (!u || u.potHp === undefined || this.v < 3 || this.noAutoPot) return null;
    const foes = this.foes(u);
    if (!foes.length) return null;
    if (this.v >= 9 && foes.some(f => f.cls && !f.mon && !(this.v >= 91 && f.npc))) return null; // yalnız PvE (v91: hikâye askeri NPC sayılır): karşıda kahraman varsa oto iksir yok (iksir zaten yalnız PvE modlarında verilir)
    const fhp = foes.reduce((a, f) => a + f.hp, 0), more = this.wave + 1 < this.waves.length;
    const threat = more || foes.length > 1 || foes.some(f => f.boss || f.captain) || fhp > u.maxHp * 0.25;
    if (this.canDrink(u, 'hp') && u.hp / u.maxHp < 0.4 && threat) return ['@hp', 0];
    if (this.canDrink(u, 'mp') && u.mpc) {
      const want = u.skills.filter(s => s.cd === 0 && u.mpc[s.id] > 0).map(s => u.mpc[s.id]);
      const short = want.length && Math.min(...want) > u.mp;
      if ((this.v >= 9 ? u.mp / u.maxMp < 0.15 : short || u.mp / u.maxMp < 0.2) && (more || fhp > u.maxHp * 0.5)) return ['@mp', 0];
    }
    return null;
  }

  startTurn(u) {
    if (this.bdw && this.v < 15) { this.bdwTurn(); if (this.over) return false; }
    this.turns++;
    if (this.grp) u.ft = (u.ft || 0) + 1;
    for (const s of u.skills) if (s.cd > 0) s.cd--;
    const ev = { t: 'turn', u: u.id, ticks: [] };
    this.events.push(ev);
    if (this.v >= 93) this.actN = (this.actN || 0) + 1;
    if (u.maxMp > 0) { u.mp = Math.min(u.maxMp, u.mp + (u.mpr || 0)); ev.mp = u.mp; } // tur başı mana yenilenmesi
    if (u.potHp !== undefined) { if (u.cdHp > 0) u.cdHp--; if (u.cdMp > 0) u.cdMp--; }
    for (const x of u.st) {
      if (!u.alive) break;
      if (x.s === 'burn' || x.s === 'poison' || x.s === 'bleed') {
        if (u.lastStand && this.ls93('B')) continue; // v93 B: öldürücü olaydan sonra süren hasar işlenmez ve son karşılık kıyasına sayılmaz
        const dv = this.v >= 90 ? Math.max(1, Math.round(x.v * this.duelM(this.duelFoe(u), u))) : x.v; // v90: süren hasar da aynı eşleşme çarpanını alır
        const prevHp = u.hp, amt = Math.min(u.hp, dv);
        u.hp -= amt;
        let killed = u.hp <= 0;
        if (killed && (this.v === 44 || this.v >= 55) && u.lastStand) { u.hp = 1; u.alive = true; u.lsOverkill = (u.lsOverkill || 0) + Math.max(0, Math.round(dv)); killed = false; }
        else if (killed && this.canLastStand(u)) { this.triggerLastStand(u, dv - prevHp); killed = false; }
        else if (killed && this.lsActive()) { u.lsOverkill = Math.max(u.lsOverkill || 0, Math.max(0, dv - prevHp)); }
        ev.ticks.push({ s: x.s, amt, killed, hp: u.hp });
        if (killed) this.kill(u);
      } else if (x.s === 'regen') {
        const amt = Math.min(u.maxHp - u.hp, Math.round(x.v * (has(u, 'rot') ? 0.5 : 1) * (this.grp ? this.dampOf(u) : 1)));
        u.hp += amt;
        if (amt > 0) ev.ticks.push({ s: 'regen', amt, hp: u.hp });
      }
    }
    if (!u.alive) { this.settle(); return false; }
    if (this.lsActive()) u.acts = (u.acts || 0) + 1;
    if (this.v < 17 && !this.bannerResults && !this.drawOnCap && this.turns >= this.turnCap) { this.finish('B'); return false; }
    // v10 Ahır yoldaşı: sahibinin her `every`. turunda (kendi tur sayısı) destek hamlesi; sersemlemiş olsa da işler
    if (u.pet && this.v >= 10) { u.pt = (u.pt || 0) + 1; if (u.pt % u.pet.every === 0) { this.petMove(u); if (this.over || !u.alive) return false; } }
    if (u.boss && this.enrageTurn && this.turns > this.enrageTurn) { u.enrage++; ev.enrage = u.enrage; }
    const cc = u.st.find(x => STATUS[x.s].cc);
    if (cc) { ev.skip = cc.s; return false; }
    return true;
  }
  // Tur sonu: bu turda kendine verdikleri dışındaki etkilerin süresi azalır
  endTurn(u) {
    for (const x of u.st) { if (x.fresh) x.fresh = false; else x.t--; }
    u.st = u.st.filter(x => x.t > 0);
    for (const k of ['pAtk', 'pWeak']) if (u[k]) { if (u[k].t > 1) u[k] = { ...u[k], t: u[k].t - 1 }; else delete u[k]; } // kopya savaşla (fork) paylaşılmasın diye yeni nesne
    this.syncHp(u);
    this.resolveLastStandEnd(u);
  }

  // ---- Hamle doğrulama ----
  usable(u) {
    return u.skills.filter(s => s.cd === 0 && this.affords(u, s.id) && this.targetsFor(u, s.id).length > 0).map(s => s.id);
  }
  // Mana bedeli (mpc taşımayan birimde her yetenek bedelsiz)
  costOf(u, id) { return (u.mpc && u.mpc[id]) || 0; }
  affords(u, id) { return !(u.maxMp > 0) || this.costOf(u, id) <= u.mp; }
  // Seçilebilir hedefler (hedef gerektirmeyen yeteneklerde [0])
  targetsFor(u, skillId) {
    const S = SKILLS[skillId];
    if (S.target === 'enemy') {
      const foes = this.foesFor(u, S), taunters = foes.filter(f => has(f, 'taunt'));
      // Kışkırtılmış (Provoke): yalnız onu kışkırtan birime vurabilir (o yaşıyor ve hedef olabiliyorsa)
      const pv = u.st.find(x => x.s === 'provoked'), by = pv && foes.find(f => f.id === pv.by);
      if (by) return [by.id];
      return (taunters.length ? taunters : foes).map(f => f.id);
    }
    if (S.target === 'ally') return this.allies(u).map(a => a.id);
    if (S.target === 'dead') return this.dead(u).map(a => a.id);
    return this.foesFor(u, S).length ? [0] : [];
  }
  validate(u, choice) {
    if (!Array.isArray(choice) || typeof choice[0] !== 'string') throw new BattleError('bad-choice');
    const [skillId, targetId = 0] = choice;
    const sk = u.skills.find(s => s.id === skillId);
    if (!sk) throw new BattleError('skill-not-equipped');
    if (sk.cd > 0) throw new BattleError('skill-on-cooldown');
    if (!this.affords(u, skillId)) throw new BattleError('no-mana');
    const legal = this.targetsFor(u, skillId);
    if (!legal.length) throw new BattleError('no-target');
    if (legal[0] === 0) return [skillId, 0];
    if (!legal.includes(targetId)) throw new BattleError('bad-target');
    return [skillId, targetId];
  }

  // ---- Yapay zekâ (yaratıklar ve oyuncunun oto modu) ----
  // Sürüm 2 (v2) eklemeleri yalnızca yeni etkileri taşıyan yetenekleri ilgilendirir; öbür yeteneklerde seçim ve zar sırası
  // sürüm 1 ile aynıdır (yaratıkların ve yolu olmayan kahramanların savaşı değişmez).
  aiOk(u, id, allies, foes) {
    const S = SKILLS[id];
    if (S.need === 'dot') { const f = S.fx.find(x => x.k === 'det'), legal = S.target === 'enemy' ? this.targetsFor(u, id).map(t => this.get(t)) : foes; if (!legal.some(t => f.s.some(s => has(t, s)))) return false; }
    if (S.fx.some(f => f.k === 'guard') && S.target === 'ally' && !allies.some(a => a !== u && !has(a, 'guard'))) return false;
    return true;
  }
  ai(u, rand) {
    const v2 = this.v >= 2, allies = this.allies(u), foes = this.foes(u);
    let ids = v2 ? this.usable(u).filter(id => this.aiOk(u, id, allies, foes)) : this.usable(u);
    if (this.v >= 43 && this.soloPvp()) {
      if (SPEED_OFF) { const inert = f => f.k === 'st' && ['spdUp', 'spdDown', 'taunt', 'provoked'].includes(f.s); const live = ids.filter(id => !SKILLS[id].fx.every(inert)); if (live.length) ids = live; }
      if ((this.calm?.[u.id] || 0) >= 2 || u.lastStand) { const hit = ids.filter(id => SKILLS[id].fx.some(f => f.k === 'dmg' || f.k === 'det')); if (hit.length) ids = hit; }
    }
    if (this.v >= 94 && SPEED_OFF && !this.soloPvp()) ids = dropSpdOnly(ids); // v94 GK3-03: salt Hız hamlesi öbür kiplerde de elenir
    const ratio = a => a.hp / a.maxHp;
    const byCd = (a, b) => SKILLS[b].cd - SKILLS[a].cd;
    const of = kind => ids.filter(id => kindOf(SKILLS[id]) === kind).sort(byCd);
    const rev = of('revive')[0];
    if (rev) return [rev, this.dead(u)[0].id];
    const low = [...allies].sort((a, b) => ratio(a) - ratio(b))[0];
    const hurt = a => a.st.some(x => !STATUS[x.s].good); // zararlı etki taşıyor
    for (const id of of('heal')) {
      const S = SKILLS[id];
      if (v2 && S.path && S.fx.some(f => f.k === 'cleanse')) { // arındıran yol şifası: sırasını kaybeden ya da zararlı etki taşıyan yoldaş da gerekçedir
        const sick = allies.filter(hurt).sort((a, b) => ratio(a) - ratio(b))[0];
        if (sick && S.target === 'ally' && ratio(low) >= 0.6) return [id, (allies.find(a => a.st.some(x => STATUS[x.s].cc)) || sick).id];
        if (sick && S.target !== 'ally' && (S.target === 'self' ? hurt(u) : allies.filter(hurt).length >= 2)) return [id, 0];
      }
      if (S.target === 'self') { if (ratio(u) < 0.55) return [id, 0]; continue; }
      if (S.target === 'ally') { if (ratio(low) < 0.6) return [id, low.id]; continue; }
      if (ratio(low) < 0.45 || allies.filter(a => ratio(a) < 0.75).length >= 2) return [id, 0];
    }
    for (const id of of('buff')) {
      if (this.v >= 12 && SKILLS[id].target === 'ally' && SKILLS[id].fx.every(f => f.k === 'cleanse')) {
        const sick = allies.filter(hurt).sort((a, b) => ratio(a) - ratio(b));
        if (sick.length) return [id, (sick.find(a => a.st.some(x => STATUS[x.s].cc)) || sick[0]).id];
        continue;
      }
      if (v2 && SKILLS[id].target === 'ally' && SKILLS[id].fx.some(x => x.k === 'guard')) { // himaye: kendisi dışındaki en yaralı, himayesiz yoldaşa
        return [id, allies.filter(a => a !== u && !has(a, 'guard')).sort((a, b) => ratio(a) - ratio(b))[0].id];
      }
      const S = SKILLS[id], f = S.fx.find(x => x.k === 'st' || x.k === 'shield');
      const s = f ? (f.k === 'shield' ? 'shield' : f.s) : null;
      const who = S.target === 'self' ? [u] : allies;
      if (s && who.every(a => has(a, s))) continue;
      if (S.target === 'ally') return [id, (who.find(a => !has(a, s)) || low).id];
      return [id, 0];
    }
    // fırsat vuruşu (dmg.vs) ve patlatma (det): koşulu sağlayan hedef var mı
    const vsOf = id => { const S = SKILLS[id], f = S.fx.find(x => (x.k === 'dmg' && x.vs) || x.k === 'det'); return f ? (f.k === 'det' ? f.s : f.vs.s) : null; };
    const ripe = (id, t) => vsOf(id).some(s => has(t, s));
    const pickTarget = id => {
      let legal = this.targetsFor(u, id).map(t => this.get(t));
      if (v2 && vsOf(id) && legal.some(t => ripe(id, t))) legal = legal.filter(t => ripe(id, t)); // koşulu sağlayan hedefler arasından
      if (legal.length === 1) return legal[0].id;
      if (this.bdw) { const m = legal.find(t => t.mon); if (m) { if (rand() < this.bdw.monPick) return m.id; legal = legal.filter(t => !t.mon); if (legal.length === 1) return legal[0].id; } } // anıt savaşı: arada anıta vurur
      return (rand() < (u.focus ?? 0.65) ? [...legal].sort((a, b) => a.hp - b.hp)[0] : legal[Math.floor(rand() * legal.length)]).id;
    };
    let attacks = of('attack').filter(id => SKILLS[id].cd > 0);
    if (v2 && attacks.some(vsOf)) { // koşulu şu an sağlanan fırsat vuruşu öne, sağlanmayan sona (öbürlerinin sırası değişmez)
      const rank = id => { if (!vsOf(id)) return 1; const S = SKILLS[id]; return (S.target === 'enemy' ? this.targetsFor(u, id).map(t => this.get(t)) : foes).some(t => ripe(id, t)) ? 0 : 2; };
      attacks = attacks.map((id, i) => [id, rank(id), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
    }
    for (const id of attacks) {
      const S = SKILLS[id], area = S.target === 'enemies' || S.target === 'random';
      if (area && foes.length < 2 && attacks.some(x => SKILLS[x].target === 'enemy')) continue;
      if (v2 && S.fx.some(f => f.k === 'strip') && !S.fx.some(f => f.k === 'dmg' && f.m >= 1) && !foes.some(e => e.st.some(x => STATUS[x.s].good && x.t < STRIP_MAX_T))) continue; // sökülecek güçlendirme yok
      if (!S.fx.some(f => f.k === 'dmg')) { // saf zayıflatma: herkes zaten etkilenmişse atla
        const f = S.fx.find(x => x.k === 'st');
        if (f && foes.every(e => has(e, f.s))) continue;
      }
      return [id, S.target === 'enemy' ? pickTarget(id) : 0];
    }
    const basic = u.skills[0].id;
    return [basic, SKILLS[basic].target === 'enemy' ? pickTarget(basic) : 0];
  }
  // Oyuncunun oto modu: kurallı yapay zekâ yerine bir hamle ileriye bakan değerlendirici (smart). Yaratıkların ve yapay zekâ
  // müttefiklerinin seçimi (ai) değişmez; oyuncu hamleleri zaten sunucuda doğrulandığı için tekrar oynatma etkilenmez.
  // calm: oyuncu biriminin üst üste vurmadan geçirdiği turlar (şifa/güçlendirme). Üçüncüde vuran yeteneğe zorlanır: tek başına
  // şifacı, gelen hasarı iyileştirerek sonsuza dek oyalanmasın (tur sınırına takılıp kaybetmesin). Yalnızca oto seçimi etkiler.
  // v31 (A50): solo PvP (Meydan / Canlı Meydan) oto kararı. Saldıran (oto) ve savunan (YZ) aynı karar yolunu kullanır;
  // ana zar akışı tüketilmez (yedek: kurallı YZ sabit 0,5 zarıyla), hız kapalıyken işlevsiz hamleler (saf hız, 1'e 1 sataşma) elenir,
  // calm her iki taraf için fiilen yapılan hamleyle (manuel dahil) güncellenir. Eski sürüm kayıtları değişmez.
  soloPvp() { return this.v >= 31 && this.drawOnCap && !this.bdw && !this.bannerResults && this.waves.length === 1 && this.units.length === 2 && this.units.every(x => !!x.cls); }
  duelFoe(u) { return this.units.length === 2 ? this.units.find(x => x !== u) : null; }
  duelM(u, t) { if (this.aiFork && this.v >= 92) return 1; return u && t && u !== t && u.specPath && t.specPath && this.soloPvp() ? (this.v >= 91 ? duelMultSpec : duelMult)(u.specPath, t.specPath, ((u.lvl || 1) + (t.lvl || 1)) / 2, u.gx, t.gx, [u.gq, u.gw, u.gc], [t.gq, t.gw, t.gc], this.v) : 1; } // v90: eşleşme tablosu (yalnız v90 kayıtları) · v91+: uzmanlık düello katsayısı
  soloChoice(u) { return this.smart(u) || this.ai(u, () => 0.5); }
  // [GEMINI-A53-D7-PORT] Savunma uzmanlıkları (sur/otaci/bozan) solo PvP mekanik yardımcısı (yalnız soloPvp)
  defSpec(u) {
    if (!u || !u.skills) return null;
    // A82: server-derived path identity, independent of active loadout; old snapshot fallback.
    if (this.v >= 62 && Object.hasOwn(u, 'specPath')) {
      const path = u.specPath;
      return validPath(u.cls, path) && ['sur', 'otaci', 'bozan'].includes(path) ? path : null;
    }
    if (u.cls === 'warrior' && u.skills.some(s => SKILLS[s.id]?.tree === 'siper')) return 'sur';
    if (u.cls === 'priest' && u.skills.some(s => SKILLS[s.id]?.tree === 'kutsama')) return 'otaci';
    if (u.cls === 'priest' && u.skills.some(s => SKILLS[s.id]?.tree === 'lanet')) return 'bozan';
    return null;
  }
  a78Mult(u, i) {
    const L = Math.max(12, Math.min(65, u?.lvl || 12));
    const xs = [12,30,50,65], ys = [[1.12, 0.94, 0.75, 0.86, 0.94, 1.32, 1.02, 1.35], [0.84, 1.12, 1.08, 1.0, 1.18, 1.03, 1.04, 1.0], [1.02, 1.25, 0.92, 1.1, 1.13, 1.17, 0.94, 0.86], [1.12, 0.94, 0.9, 1.14, 0.88, 0.94, 1.3, 1.12]];
    let j = 0; while (j < 2 && L > xs[j+1]) j++;
    const t=(L-xs[j])/(xs[j+1]-xs[j]); return ys[j][i]*(1-t)+ys[j+1][i]*t;
  }
  a79Mult(u, i) {
    const L = Math.max(12, Math.min(65, u?.lvl || 12));
    const xs = [12,30,50,65], ys = [[1.12, 0.929, 0.684, 0.915, 0.929, 1.4465, 1.1025, 1.24], [0.8785, 1.109, 0.97, 1.0, 1.147, 1.14, 1.04, 1.066], [0.954, 1.2225, 0.9915, 1.1, 1.13, 1.17, 0.94, 0.86], [1.021, 1.017, 0.9, 1.074, 0.968, 1.05, 1.278, 1.0925]];
    let j = 0; while (j < 2 && L > xs[j+1]) j++;
    const t=(L-xs[j])/(xs[j+1]-xs[j]); return ys[j][i]*(1-t)+ys[j+1][i]*t;
  }
  a80Mult(u, i) {
    const L = Math.max(12, Math.min(65, u?.lvl || 12));
    const xs = [12,30,50,65], ys = [[1.0752, 0.929, 0.65664, 0.915, 0.95222, 1.4465, 1.1025, 1.24], [0.85214, 1.109, 0.97, 1.0, 1.147, 1.14, 1.04, 1.066], [0.954, 1.2225, 0.97167, 1.1, 1.2995, 1.17, 0.94, 0.86], [0.99037, 1.017, 0.9, 1.074, 1.00672, 1.05, 1.278, 1.0925]];
    let j = 0; while (j < 2 && L > xs[j+1]) j++;
    const t=(L-xs[j])/(xs[j+1]-xs[j]); return ys[j][i]*(1-t)+ys[j+1][i]*t;
  }
  // Silah sınıfı savunması. v91 Meydan (bire bir düello) kuralı: savunanın silah sınıfı savunmalarının ORTALAMASI işler
  // (saldıranın silah sınıfından bağımsız). Neden: kolye kademesine göre dönen tek sınıf savunması, her kademe aralığında bir
  // silah sınıfını rakipsiz cezalandırıyordu (ör. Sv40–49 kılıç). Kural Meydan rehberinde yazılıdır. PvE ve grup kipleri değişmez.
  wcCut(u, R) { return this.v >= 91 && this.soloPvp() ? WC_KEYS.reduce((a, k) => a + (R[k] || 0), 0) / WC_KEYS.length : (R[u.wt] || 0); }
  // v91: Keskin Nişancı (yay ağacı) hasarı yalnız saldırıyla doğrusal ölçeklenir. v47–v81 araştırma çarpanları (A68 yay payı, A71 yay,
  // A101) yay vuruşunu azami can / saldırı oranına bağlıyordu: can yığan nişancı daha çok vuruyor, saldırı kurulumu işlevsiz kalıyordu
  // (Sv30 ölçümü: saldırı kurulumu olağan rakiplere karşı %4–6). v≤90 kayıtları eski yoldan oynar.
  yayStat() { return this.v < 91; }
  defLvlT(u) { return Math.max(0, Math.min(1, ((u?.lvl || 12) - 12) / 53)); }
  defSoloHpUpFill() { return 0.42; }
  defSoloHealMult(u, S) {
    if (!this.soloPvp() || this.v < 43) return 1;
    const sp = this.defSpec(u);
    if (S?.tree === 'sifa') return sp === 'bozan' ? 0.44 : ((this.v === 44 || this.v >= 55) ? 0.29 : (this.v >= 43 ? 0.46 : 0.54));
    if (S?.id === 'siper8') return (this.v === 44 || this.v >= 55) ? 0.26 : (this.v >= 43 ? 0.40 : 0.46);
    return 1;
  }
  defSoloShieldMult(u, S) {
    if (!this.soloPvp() || this.v < 43) return 1;
    if (S?.id === 'ofke5' && this.defSpec(u) === 'sur') return (this.v === 44 || this.v >= 55) ? 0.60 : 0.82;
    return 1;
  }
  defSoloStatusVal(u, S, f, v) {
    if (!this.soloPvp() || this.v < 43) return v;
    if (f.s === 'armorUp' && S?.tree === 'kutsama') return Math.round(v * ((this.v === 44 || this.v >= 55) ? 0.32 : (this.v >= 43 ? 0.42 : 0.58)));
    if (f.s === 'defUp' && S?.id === 'siper7') return v * ((this.v === 44 || this.v >= 55) ? 0.62 : 0.82);
    return v;
  }
  defSoloHurtMod(u, t, f, def) {
    if (!this.soloPvp() || this.v < 43) return { def, dmgMult: 1 };
    const su = this.defSpec(u), lv = this.defLvlT(u);
    let d = def, m = 1;
    if (su === 'bozan') {
      if ((this.v === 44 || this.v >= 55)) {
        d *= f.magic ? (0.27 - 0.06 * lv) : (0.55 - 0.11 * lv);
        m = 1.38 + 0.05 * lv + 0.22 * lv * lv;
      } else if (this.v >= 43) {
        d *= f.magic ? (0.27 - 0.07 * lv) : (0.55 - 0.12 * lv);
        m = 1.15 + 0.22 * lv + 0.50 * lv * lv;
      } else {
        d *= f.magic ? (0.26 - 0.06 * lv) : (0.54 - 0.10 * lv);
        m = 1.44 + 0.56 * lv;
      }
    } else if (su === 'otaci') {
      if ((this.v === 44 || this.v >= 55)) {
        d *= 0.26 + 0.03 * lv;
        m = 1.41 - 0.03 * lv;
      } else if (this.v >= 43) {
        d *= 0.31 - 0.10 * lv;
        m = 1.16 + 0.46 * lv;
      } else {
        d *= 0.43 - 0.08 * lv;
        m = 1.52 + 0.50 * lv;
      }
    } else if (su === 'sur') {
      m = (this.v === 44 || this.v >= 55) ? (0.93 + 0.05 * lv) : (this.v >= 43 ? (0.90 + 0.15 * lv) : (0.98 + 0.22 * lv));
    }
    // A77 candidate E: bounded direct damage correction for defensive paths.
    if (this.v >= 57) { const i=({sur:5,otaci:6,bozan:7})[su]; if(i!==undefined) m *= (this.v >= 59 ? this.a80Mult(u,i) : this.v >= 58 ? this.a79Mult(u,i) : this.a78Mult(u,i)); }
    else if (this.v >= 56) m *= ({sur:1.15,otaci:1.08,bozan:1.08})[su] || 1;
    // A83: continuous early Sur correction; version 62 replays preserved.
    if (this.v >= 63 && su === "sur") {
      const L = Math.max(12, Math.min(30, u.lvl || 12));
      const xs = [12,18,23,30], ys = [0.86, 0.84, 0.76, 1];
      let j=0; while(j<2 && L>xs[j+1]) j++;
      const t=(L-xs[j])/(xs[j+1]-xs[j]); m *= ys[j]*(1-t)+ys[j+1]*t;
    }
    // A84: early priest damage scale by own specialization, not opponent.
    if (this.v >= 64 && (su === "otaci" || su === "bozan")) m *= 1 - (su === "otaci" ? 0.15 : 0.16) * Math.max(0, 1 - Math.abs((u.lvl || 12) - 23) / 7);
    if(this.v>=70 && this.defSpec(t)==='otaci') {
      const w=Math.max(0,Math.min(1,(t.lvl-25)/15,(61-t.lvl)/10)) * (this.v>=73 ? (t.lvl<50 ? Math.max(0,Math.min(1,(t.lvl-44)/4)) : 0) : 1);
      const k=f.magic ? 0.94 : (0.86+(0.67-0.86)*(Math.max(0,1-Math.abs(t.lvl-49)/8)));
      m*=1+w*(k-1+0.08*Math.max(0,Math.min(1,(500-t.atk)/150)));
    }
    // A93: post-tier Otaci physical damage intake; no attacker-path condition.
    if(this.v>=74 && this.defSpec(t)==='otaci' && !f.magic && t.lvl>=50) { const w=Math.max(0,Math.min(1,(61-t.lvl)/6)); m*=1+w*(0.96-1); }
    // A97 experimental, solo only: tier-local Sur attack scaling and Otaci magic ward.
    if(this.v>=78) {
      const w=Math.max(0,1-Math.abs(u.lvl-50)/8);
      if(su==='sur' && !f.magic) {
        const x=Math.max(0,Math.min(1,(u.atk-16*u.lvl)/(11*u.lvl)));
        m*=1+w*(0.895+(1.44-0.895)*x-1);
      }
      if(this.defSpec(t)==='otaci' && f.magic) {
        const wt=Math.max(0,1-Math.abs(t.lvl-50)/8);
        m*=1+wt*(0.64-1);
      }
    }
    // A98 candidate: bounded, monotone base-stat ward and local Sur outgoing scaling.
    if(this.v>=79) {
      if(su==='sur' && !f.magic) m*=1-0.085*Math.max(0,1-Math.abs(u.lvl-55)/5);
      if(this.defSpec(t)==='otaci' && f.magic) {
        const w=Math.max(0,Math.min(1,(t.lvl-60)/5));
        const x=Math.max(0,Math.min(1,(t.def-9*t.lvl)/(4*t.lvl)));
        m*=1-w*0.28*x;
      }
    }
    // A100 research: smooth own-stat corrections; no gear or opposing-path labels.
    if(this.v>=80) {
      const ws=Math.max(0,1-Math.abs(u.lvl-30)/7);
      if(su==='sur' && !f.magic) {
        const x=Math.max(0,Math.min(1,(u.atk-13*u.lvl)/(8*u.lvl)));
        m*=1-ws*(1-0.86)*(1-x);
      }
      if(this.defSpec(t)==='bozan' && f.magic) {
        const w=Math.max(0,1-Math.abs(t.lvl-50)/7);
        m*=1-w*0.25;
      }
      if(t.specPath==='yaran' && f.magic) {
        const w=Math.max(0,Math.min(1,(t.lvl-58)/7));
        const x=Math.max(0,Math.min(1,(t.def-10*t.lvl)/(9*t.lvl)));
        m*=1-w*0.4*x;
      }
    }
    // A101 experimental tier-local direct damage adjustment; no opposing-path conditions.
    if(this.v>=81) {
      const w30=Math.max(0,1-Math.abs(u.lvl-30)/6);
      if(this.v<82 && su==='otaci' && !f.magic) {
        const floor=325*u.lvl/30;
        m*=1+w30*Math.max(0,floor/Math.max(1,u.atk)-1);
      }
      if(u.specPath==='yaran' && !f.magic) m*=1-0.14*Math.max(0,1-Math.abs(u.lvl-50)/5);
      if(u.specPath==='nisanci' && !f.magic && this.yayStat()) {
        const w=Math.max(0,Math.min(1,(u.lvl-58)/7));
        const x=Math.max(0,Math.min(1,(u.atk-12*u.lvl)/(5*u.lvl)));
        m*=1-w*0.16*(1-x);
      }
    }
    return { def: d, dmgMult: m };
  }
  // [A65-V43] Saf eşit raunt son karşılık: ikinci aktör eşit raunt hamlesini almadan düşerse 1 HP ile son karşılık verir.
  // Aynı rauntta iki taraf da düşerse aşırı hasar (overkill) karşılaştırılır. Açılış kalkanı ve bekleyen DOT ilavesi yoktur.
  // Yalnız v>=43 soloPvp; 45 hamle ve hız kapalı korunur.
  lsActive() { return this.v >= 43 && this.soloPvp(); }
  // v93 (B2 Ö1): tek öldürücü olay. k: 'A' | 'B' | 'C' | 'D' (LS93 deney anahtarı; ürün varsayılanı hepsi açık)
  ls93(k) { return this.v >= 93 && LS93[k] && this.lsActive(); }
  lsCut(t) { return !!t && t.lastStand && t.lsAct === this.actN && this.ls93('A'); } // bu eylemde öldürücü olay yaşamış birim
  canLastStand(t) {
    if (!this.lsActive() || !t || t.lastStand || this.turns >= this.turnCap) return false;
    const foe = this.units.find(x => x.id !== t.id);
    return !!(foe && foe.alive && !foe.lastStand && (t.acts || 0) < (foe.acts || 0));
  }
  triggerLastStand(t, overDmg) {
    t.hp = 1; t.alive = true; t.lastStand = true;
    if (this.v >= 93) t.lsAct = this.actN;
    t.lsOverkill = Math.max(t.lsOverkill || 0, Math.max(0, Math.round(overDmg || 0)));
    this.events.push({ t: 'lastStand', u: t.id, overkill: t.lsOverkill });
  }
  resolveLastStandEnd(u) {
    if (!this.lsActive() || !u || !u.lastStand || this.over) return;
    u.lastStand = false;
    u.alive = false; u.hp = 0;
    this.settle();
  }
  // Her geçerli takas bir normal kahraman hamlesi. Taş ve bonus istemciden alınmaz.
  resolveRunes(u, choice) {
    if (!Array.isArray(choice) || choice.length !== 2 || choice[0] !== '@rune' ||
        !Number.isInteger(choice[1]) || choice[1] < 0 || choice[1] >= 49*49) throw new BattleError('bad-rune');
    const result = match(this.board, Math.floor(choice[1]/49), choice[1]%49, this.seed0, this.moves);
    if (!result) throw new BattleError('bad-swap');
    this.board = result.grid;
    this.moves++;
    const [red, blue, green, gold, violet] = result.colors;
    const share = n => Math.min(.16, n * .02);
    if (green) u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * share(green) * (has(u,'rot') ? .5 : 1)));
    if (blue && u.maxMp) u.mp = Math.min(u.maxMp, u.mp + Math.ceil(u.maxMp * share(blue) * 2));
    if (gold) this.setStatus(u, {s:'shield', t:1, fresh:true, v:Math.ceil(u.maxHp * share(gold))});
    if (violet) for (const s of u.skills) s.cd = Math.max(0, s.cd - Math.ceil(violet/3));
    const attacks = this.usable(u).filter(id => SKILLS[id].fx.some(f => ['dmg','det'].includes(f.k)));
    const id = violet ? attacks.at(-1) : attacks[0];
    this.runeActor = u;
    this.runePower = 1 + Math.min(.85, red*.06 + violet*.035 + (result.frames.length-1)*.09);
    return id ? [id, this.targetsFor(u,id)[0]] : this.ai(u, () => .5);
  }
  autoChoice() {
    if (this.board) { const [a,b] = options(this.board)[0]; return ['@rune',a*49+b]; }
    if (this.soloPvp()) return this.soloChoice(this.pending);
    const u = this.pending, c = this.potChoice(u) || this.smart(u) || this.ai(u, this.autoRand);
    if (u && c && !Object.hasOwn(POT_IDS, c[0])) { const hurts = SKILLS[c[0]].fx.some(f => f.k === 'dmg' || f.k === 'det'); this.calm = { ...this.calm, [u.id]: hurts ? 0 : ((this.calm || {})[u.id] || 0) + 1 }; }
    return c;
  }

  // ---- Akıllı oto: her yasal (yetenek, hedef) çifti savaşın bir kopyasında denenir, sonuç puanlanır ----
  // Kopyada zar hep ortadan gelir (0,5): hasar ortalama, %50'den düşük olasılıklı kritik ve etkiler tutmaz ("beklenen" sonuç).
  // Puan: düşmana verilen hasar ve öldürme (tehdidine göre ağırlıklı), düşmana tutan zararlı etkiler, yoldaşların canı ve
  // ölümü (en düşük canlı yoldaş daha ağır basar), yoldaşa verilen güçlendirme/kalkan, hız çubuğu değişimi; uzun bekleme
  // süreli yeteneği boşa harcamak küçük bir eksi alır. Bir insanın düşüneceği gibi: ölecek olanı bitir, can düşükse iyileştir,
  // tehlikeli düşmanı sersemlet, gereksiz yere büyük yeteneği yakma.
  fork() {
    const b = Object.create(Battle.prototype);
    Object.assign(b, this);
    b.units = this.units.map(x => ({ ...x, st: x.st.map(y => ({ ...y })), skills: x.skills.map(k => ({ ...k })) }));
    b.events = []; b.kills = [...this.kills]; b.rand = () => 0.5; b.pending = null;
    b.aiFork = true; // v92: değerlendirme kopyası (duelM bu kopyada 1)
    if (this.bannerResults) b.bannerResults = [...this.bannerResults];
    if (this.bdw) b.bdw = { ...this.bdw, pts: { ...this.bdw.pts }, dmg: { ...this.bdw.dmg }, ...(this.v >= 16 ? { remaining: [...this.bdw.remaining] } : {}) };
    return b;
  }
  worth(b, me) {
    const side = me.side, solo31 = b.v >= 31 && b.soloPvp(), foes = b.units.filter(x => x.side !== side && (x.wave === b.wave || solo31)), mine = b.units.filter(x => x.side === side);
    const thr = x => (x.atk || 0) + (x.mag || 0) + (x.spd || 0) * 0.5, top = Math.max(1, ...foes.map(thr));
    let v = 0;
    for (const f of foes) {
      const w = 0.6 + 0.4 * thr(f) / top + (f.boss ? 0.3 : 0);
      if (!f.alive || f.lastStand) { v += (f.alive ? 1.95 + (b.v >= 92 && solo31 ? 0.2 * Math.min(1, (f.lsOverkill || 0) / Math.max(1, f.maxHp)) : 0) : 2.2) * w; continue; } // v92 (K13): son karşılığa düşen rakipte aşırı hasar da değerlenir (ilk oynayan da kıyası gözetir)
      v += (1 - f.hp / f.maxHp) * 1.6 * w;
      for (const x of f.st) { const I = STATUS[x.s]; if (!I || I.good || (solo31 && SPEED_OFF && ['spdUp', 'spdDown', 'taunt', 'provoked'].includes(x.s))) continue; v += (I.cc ? 0.55 : x.v ? Math.min(0.5, x.v * x.t / f.maxHp) : 0.12) * Math.min(3, x.t) * w * 0.5; }
      for (const x of f.st) if (STATUS[x.s]?.good) v -= 0.08 * Math.min(3, x.t);
      v -= (f.tm / TM_FULL) * 0.25 * w;
    }
    const low = Math.min(...mine.filter(x => x.alive).map(x => x.hp / x.maxHp), 1);
    for (const a of mine) {
      if (!a.alive || a.lastStand) { v -= a.alive ? 2.1 : 2.6; continue; }
      const r = a.hp / a.maxHp;
      const lowHealth = this.v >= 13 ? Math.min(0, r - 0.35) : (r < 0.35 ? r : 0);
      v += r * 1.4 + lowHealth * 1.2;
      for (const x of a.st) { const I = STATUS[x.s]; if (!I || (solo31 && SPEED_OFF && ['spdUp', 'spdDown', 'taunt', 'provoked'].includes(x.s))) continue; if (I.good) { const gv = x.s === 'shield' ? Math.min(0.6, x.v / a.maxHp) : (b.v >= 43 && solo31 && (x.s === 'atkUp' || x.s === 'critUp' || x.s === 'defUp') ? 0.14 : 0.1); v += gv * Math.min(3, x.t); } else v -= (I.cc ? 0.45 : 0.13) * Math.min(3, x.t); }
      if (b.v >= 43 && solo31 && a.maxMp > 0) v += 0.08 * (a.mp / a.maxMp);
      v += (a.tm / TM_FULL) * 0.2;
    }
    if (b.bannerResults) v += 50 * (b.bannerResults.filter(x => x === side).length - b.bannerResults.filter(x => x !== side && x !== 'D').length);
    if (b.over === side) v += 50; else if (b.over) v -= 50;
    return v + (low < 0.3 ? -0.5 : 0);
  }
  smart(u) {
    if (!u || this.over) return null;
    const allies = this.allies(u), foes = this.foes(u), v2 = this.v >= 2;
    let ids = this.usable(u).filter(id => !v2 || this.aiOk(u, id, allies, foes));
    if (this.soloPvp() && SPEED_OFF) { const inert = f => f.k === 'st' && ['spdUp', 'spdDown', 'taunt', 'provoked'].includes(f.s); const live = ids.filter(id => !SKILLS[id].fx.every(inert)); if (live.length) ids = live; }
    else if (this.v >= 94 && SPEED_OFF) ids = dropSpdOnly(ids); // v94 GK3-03
    if (this.v >= 3 && (this.calm?.[u.id] || 0) >= 2) { const hit = ids.filter(id => SKILLS[id].fx.some(f => f.k === 'dmg' || f.k === 'det')); if (hit.length) ids = hit; }
    if (this.race && u.side === 'A' && allies.every(a => a.hp / a.maxHp >= RACE_HP)) { const hit = ids.filter(id => SKILLS[id].fx.some(f => f.k === 'dmg' || f.k === 'det')); if (hit.length) ids = hit; } // v91 yarış disiplini
    if (!ids.length) return null;
    const base = this.worth(this, u);
    let best = null, bs = -Infinity;
    for (const id of ids) for (const t of this.targetsFor(u, id)) {
      // A60 (v>=38) 5-noktalı ilintisiz deterministik beklenti (ana zar tüketmez); v34..37 A57 3-nokta korunur.
      if (this.v >= 34 && this.soloPvp()) {
        const S = SKILLS[id], c = this.costOf(u, id), hits = S.fx.some(f => f.k === 'dmg' || f.k === 'det');
        const qs = this.v >= 43 ? [0.1, 0.3, 0.5, 0.7, 0.9] : [0.1, 0.5, 0.9];
        let total = 0, valid = true;
        for (let qi = 0; qi < qs.length; qi++) {
          const sim = this.fork(), su = sim.get(u.id);
          let step = 0;
          sim.rand = this.v >= 43 ? () => ((qs[qi] + (step++) * 0.38196601125) % 1) : () => qs[qi];
          try { sim.perform(su, id, t); if ((this.v === 44 || this.v >= 55) && su.lastStand && !sim.over) sim.resolveLastStandEnd(su); } catch { valid = false; break; }
          total += this.worth(sim, u) - base + (hits ? 1e-7 * sim.events.reduce((a,e) => a + (e.fx || []).reduce((x,f) => x + (f.k === 'dmg' && f.amt > 0 ? f.amt : 0), 0), 0) : 0);
        }
        if (!valid) continue;
        const s = total / qs.length - (hits ? 0 : (S.cd || 0) * 0.015 + (c && u.maxMp > 0 ? 0.6 * c / u.maxMp : 0));
        if (s > bs + 1e-9) { bs = s; best = [id,t]; }
        continue;
      }
      const sim = this.fork(), su = sim.get(u.id);
      try { sim.perform(su, id, t); } catch { continue; }
      const S = SKILLS[id], c = this.costOf(u, id);
      // mana: bedelin havuza oranı kadar küçük bir eksi (gereksiz yere pahalı yeteneği yakmasın; mana alanı yoksa 0)
      // v9 (20 Kas, kullanıcı: 'oto en yüksek hasarı önce versin'): vuran yeteneğe bekleme/mana eksisi yok; aynı puanda daha çok hasar veren seçilir.
      // Eksi büyük canlı hedefte (boss) hasar payını bastırıp otoyu temel saldırıya itiyordu (oyun testi: hamlelerin %50–80'i temel saldırı).
      const hits = this.v >= 9 && S.fx.some(f => f.k === 'dmg' || f.k === 'det');
      const s = this.worth(sim, u) - base - (hits ? -1e-7 * sim.events.reduce((a, e) => a + (e.fx || []).reduce((x, f) => x + (f.k === 'dmg' && f.amt > 0 ? f.amt : 0), 0), 0) : (S.cd || 0) * 0.015 + (c && u.maxMp > 0 ? 0.6 * c / u.maxMp : 0));
      if (s > bs + 1e-9) { bs = s; best = [id, t]; }
    }
    return best;
  }

  // ---- Ahır yoldaşı (v10) ----
  // Olay: { t: 'pet', u: sahibi, pet, name, tag: '[Ad]', kind, fx: [...] } (fx biçimi 'skill' olayıyla aynı). Hedef: canı en düşük
  // düşman (zar yok). Güç: sahibinin saldırı ya da büyü gücünün büyüğü × atkMod. Hasar olağan hasar yolundan (hurt) geçer.
  petMove(u) {
    const P = u.pet, ev = { t: 'pet', u: u.id, pet: P.id, name: P.name, tag: `[${P.name}]`, kind: P.kind, fx: [] };
    this.events.push(ev);
    if (this.v >= 93) this.actN = (this.actN || 0) + 1;
    const pw = Math.max(u.atk || 0, u.mag || 0) * atkMod(u);
    if (P.kind === 'shield') {
      const v = Math.max(1, Math.round(u.maxHp * P.pct / 100));
      this.setStatus(u, { s: 'shield', t: P.t, v, fresh: true });
      ev.fx.push({ k: 'st', u: u.id, s: 'shield', t: P.t, v });
    } else if (P.kind === 'rally') {
      const amt = Math.min(u.maxHp - u.hp, Math.round(u.maxHp * P.healPct / 100 * (this.grp ? this.dampOf(u) : 1)));
      if (amt > 0) { u.hp += amt; ev.fx.push({ k: 'heal', u: u.id, amt, hp: u.hp }); }
      u.pAtk = { v: P.atkPct / 100, t: P.t };
      ev.fx.push({ k: 'pet', u: u.id, s: 'atkUp', v: P.atkPct, t: P.t });
    } else {
      const foes = this.foes(u);
      if (!foes.length) return;
      const t = foes.reduce((a, b) => (b.hp < a.hp ? b : a));
      if (P.kind === 'bleed') {
        this.setStatus(t, { s: 'bleed', t: P.t, v: Math.max(1, Math.round(pw * P.pct / 100)), fresh: false });
        ev.fx.push({ k: 'st', u: t.id, s: 'bleed', t: P.t });
      } else {
        this.damage(u, t, pw, { k: 'dmg', m: P.pct / 100, ...(P.magic ? { magic: 1 } : {}) }, ev);
        if (P.weakPct && t.alive) { t.pWeak = { v: P.weakPct / 100, t: P.t }; ev.fx.push({ k: 'pet', u: t.id, s: 'atkDown', v: P.weakPct, t: P.t }); }
      }
    }
    this.settle();
  }

  // ---- Hamle ----
  perform(u, skillId, targetId) {
    const S = SKILLS[skillId];
    u.skills.find(s => s.id === skillId).cd = S.cd;
    const ev = { t: 'skill', u: u.id, skill: skillId, target: targetId, fx: [] };
    if (this.v >= 93) this.actN = (this.actN || 0) + 1;
    if (this.soloPvp()) { const hurts = S.fx.some(f => f.k === 'dmg' || f.k === 'det'); this.calm = { ...this.calm, [u.id]: hurts ? 0 : ((this.calm || {})[u.id] || 0) + 1 }; } // v31: iki taraf, fiilen yapılan hamle
    if (u.maxMp > 0) { u.mp = Math.max(0, u.mp - this.costOf(u, skillId)); ev.mp = u.mp; }
    this.events.push(ev);
    let targets;
    if (S.target === 'enemy' || S.target === 'ally' || S.target === 'dead') targets = [this.get(targetId)];
    else if (S.target === 'enemies') { // share: düşmanların yalnız bu payı (yukarı yuvarlanır) rastgele seçilir (toplu zayıflatmalar %60)
      targets = this.foesFor(u, S);
      if ((S.share || S.pick) && targets.length > 1) { const k = S.pick ? Math.min(S.pick, targets.length) : Math.max(1, Math.ceil(targets.length * S.share)), pool = [...targets]; targets = []; while (targets.length < k) targets.push(pool.splice(Math.floor(this.rand() * pool.length), 1)[0]); }
    }
    else if (S.target === 'allies') targets = this.allies(u);
    else if (S.target === 'self') targets = [u];
    else targets = []; // random: vuruş başına seçilir
    const hit = new Set(targets);
    for (const f of S.fx) this.applyFx(u, S, f, targets, hit, ev);
    this.settle();
  }

  applyFx(u, S, f, targets, hit, ev) {
    // Güç Artışı (strUp): saldırıya düz ekleme · Atak Kırığı (weakP): yalnız fiziksel (saldırı tabanlı) hasarı v kadar kısar
    const E = elemOf(S), ev2 = E ? (u[E] || 0) : 0; // Alev/Yıldırım Hasarı (eşya)
    const power = S.sc === 'mag' ? (E ? 0.8 * u.mag + ev2 : u.mag) * atkMod(u) : (u.atk + stv(u, 'strUp', 0)) * atkMod(u) * (1 - stv(u, 'weakP', 0.2));
    let group = f.to === 'self' ? [u] : f.to === 'allies' ? this.allies(u) : f.to === 'foes' ? this.foes(u) : [...hit];
    if (this.v >= 93 && this.lsActive()) { group = group.filter(x => !this.lsCut(x)); targets = targets.filter(x => !this.lsCut(x)); } // v93 A
    if (f.k === 'dmg') {
      // A55 research only: named offensive skill coefficients, solo PvP v32+.
      if (this.v >= 32 && this.soloPvp()) { const m = A55_SKILL_DAMAGE[S.id]; if (m !== undefined) f = { ...f, m: f.m * m }; }
      // A56 research only: selected offensive skills; preserve v32 replay.
      if (this.v >= 33 && this.soloPvp()) {
        const m = /^(hancer(7|8|10|13)|agu_um3)$/.test(S.id) ? 0.92 : /^(ates(3|5|7|8|9|13)|alaz_um[12])$/.test(S.id) ? 0.86 : /^(yildirim(8|9|11|12|13)|boran_um[12])$/.test(S.id) ? 0.9 : 1;
        if (m !== 1) f = { ...f, m: f.m * m };
      }
      // A59 research: coupled skill-family tuning, solo only, earlier replay unchanged.
      if (this.v >= 36 && this.soloPvp()) {
        const m = ['hancer13','hancer10'].includes(S.id) ? 0.79 : /^(hucum(10|11|12|13|14))$/.test(S.id) ? 0.9 : /^(yay(10|11|12|13))$/.test(S.id) ? 0.8 : ['ates13','ates9','ates8'].includes(S.id) ? 1.04 : /^(yildirim(8|9|10|11|12|13))$/.test(S.id) ? 1.18 : 1;
        if (m !== 1) f = { ...f, m: f.m * m };
      }
      // A61: smooth level-dependent offensive tree scaling. Undo v36 for lv37 candidate only.
      if (this.v >= 37 && this.soloPvp()) {
        const L = Math.max(12, Math.min(65, u.lvl || 12));
        const knots = [[12,0.88,0.88,0.88,1.28,1.28],[30,0.82,0.95,0.95,1.0,1.0],[50,.86,1,1,1,1],[65,.90,.79,.80,1.04,1.18]];
        const i = L <= 30 ? 0 : L <= 50 ? 1 : 2, a = knots[i], b = knots[i+1], t = (L-a[0])/(b[0]-a[0]);
        const lerp = k => a[k]+t*(b[k]-a[k]);
        const old = ['hancer13','hancer10'].includes(S.id) ? .79 : /^(hucum(10|11|12|13|14))$/.test(S.id) ? .90 : /^(yay(10|11|12|13))$/.test(S.id) ? .80 : ['ates13','ates9','ates8'].includes(S.id) ? 1.04 : /^(yildirim(8|9|10|11|12|13))$/.test(S.id) ? 1.18 : 1;
        const family = S.tree === 'hucum' ? 1 : S.tree === 'hancer' ? 2 : S.tree === 'yay' ? 3 : S.tree === 'ates' ? 4 : S.tree === 'yildirim' ? 5 : 0;
        const target = family ? (L <= 30 ? lerp(family) : (L <= 50 ? lerp(family) : a[family]+(old-a[family])*t)) : 1;
        if (target !== old) f = {...f, m: f.m * target / old};
      }
      // A62 research only: additional smooth correction on the five offensive trees.
      if (this.v >= 38 && this.soloPvp()) {
        const L = Math.max(12, Math.min(65, u.lvl || 12));
        const knots = [[12,1.08,1.12,.85,1,1],[20,1.10,1.25,.88,.93,.90],[30,1,1,1,1,1],[65,1,1,1,1,1]];
        const i = Math.max(0, knots.findIndex((x,j) => j>0 && L<=x[0])-1), a=knots[i], b=knots[i+1];
        const t=(L-a[0])/(b[0]-a[0]);
        const family = S.tree === 'hucum' ? 1 : S.tree === 'hancer' ? 2 : S.tree === 'yay' ? 3 : S.tree === 'ates' ? 4 : S.tree === 'yildirim' ? 5 : 0;
        if (family) f = {...f,m:f.m*(a[family]+t*(b[family]-a[family]))};
      }
      // A63 experimental: early fire damage soft scaling, from actual magic stat (not item labels).
      if (this.v >= 39 && this.soloPvp() && S.tree === 'ates' && S.sc === 'mag') {
        const L = u.lvl || 12;
        const weight = Math.max(0, Math.min(1, (L-12)/8, (30-L)/10));
        const excess = Math.max(0, u.mag - 16*L);
        const factor = 1 - 0.5*weight*excess/Math.max(1,u.mag);
        f = {...f,m:f.m*factor};
      }
      // A63 joint experiment: early dagger attack scaling beyond level-relative reference.
      if (this.v >= 39 && this.soloPvp() && S.tree === 'hancer') {
        const L = u.lvl || 12;
        const weight = Math.max(0, Math.min(1, (L-12)/8, (30-L)/10));
        const excess = Math.max(0, u.atk - 14*L);
        const factor = 1 + 2.4*weight*excess/Math.max(1,u.atk);
        f = {...f,m:f.m*factor};
      }
      // A64 research: separate early equipment tier, preserving A63 from level 20.
      if (this.v >= 40 && this.soloPvp()) {
        const L = u.lvl || 12;
        const w = L < 20 ? 1 : 0;
        const family = ['hucum','hancer','yay','ates','yildirim'].indexOf(S.tree);
        const factors = L === 19 ? [1.05, 0.43, 0.5, 1.15, 1.22] : [1, 0.45, 0.5, 1.15, 1.22];
        if (family >= 0 && w > 0) f = {...f,m:f.m*(1+w*(factors[family]-1))};
      }
      // A67 V45 research: offensive-only level curve; V43 and levels <=20 unchanged.
      if (this.v >= 45 && this.soloPvp() && u.lvl > 20) {
        const L = Math.min(65,u.lvl);
        const knots = [[20, 1, 1, 1, 1, 1], [25, 1, 1.16, 1.1, 1, 0.92], [30, 1.13, 1.17, 1.12, 0.96, 0.88], [50, 1.18, 1.12, 1.16, 0.88, 0.94], [65, 1.12, 1.15, 1.12, 1, 0.92]];
        const i = knots.findIndex((k,j) => j>0 && L<=k[0])-1;
        const a = knots[i], b = knots[i+1], t = (L-a[0])/(b[0]-a[0]);
        const k = ['hucum','hancer','yay','ates','yildirim'].indexOf(S.tree)+1;
        if (k>0) f = {...f,m:f.m*(a[k]+t*(b[k]-a[k]))};
      }
      // A68 research: bound excessive build-dependent offensive scaling, solo only.
      if (this.v >= 47 && this.soloPvp() && u.lvl > 20) {
        const w = Math.min(1,(u.lvl-20)/10) * Math.max(0,Math.min(1,(65-u.lvl)/10));
        const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
        const k = 0.55;
        let m=1;
        if (['hancer','yay'].includes(S.tree) && !(this.v >= 50 && S.tree==='hancer' && S.sc!=='mag') && !(S.tree==='yay' && !this.yayStat())) m+= k*w*clamp(u.maxHp/Math.max(1,u.atk)/5-1,0,1);
        if (S.tree==='hucum' && (this.v<82 || u.specPath!=='yaran' || S.sc==='mag')) m+= .65*k*w*clamp(u.maxHp/Math.max(1,u.atk)/6-1,0,1);
        if (this.v<82 && ['ates','yildirim'].includes(S.tree) && S.sc==='mag') m-=k*w*clamp(u.maxHp/Math.max(1,u.mag)/4-1,0,.65);
        if (m!==1) f={...f,m:f.m*m};
      }
      // A69 experimental: bounded ratio interpolation, solo only; not yet accepted.
      if (this.v === 49 && this.soloPvp() && u.lvl > 20 && S.tree === 'hancer') {
        const w = Math.max(0,1-Math.abs(u.lvl-50)/10);
        const knots = [[2, 0.87], [2.5, 0.94], [3, 0.88], [3.8, 0.76], [5.4, 1.3], [7.1, 1.0], [10, 1.0]];
        const x=Math.max(2,Math.min(10,u.maxHp/Math.max(1,u.atk)));
        const i=knots.findIndex((k,j)=>j>0&&x<=k[0])-1;
        const a=knots[i], b=knots[i+1];
        const m=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
        f={...f,m:f.m*(1+w*(m-1))};
      }
      // A70: direct dagger damage only, monotone attack/HP surface; no opponent or gear labels.
      let damagePower = power;
      if (this.v >= 50 && this.soloPvp() && u.lvl > 20 && S.tree === 'hancer' && S.sc !== 'mag') {
        const eff = a70DaggerAttack(u.atk,u.maxHp,u.lvl);
        damagePower = (eff + stv(u,'strUp',0))*atkMod(u)*(1-stv(u,'weakP',0.2));
      }
      // A71 research: offensive trees only; no opponent, equipment or AI labels.
      if (this.v >= 51 && this.soloPvp() && u.lvl > 20) {
        const L=u.lvl, w=Math.max(0,Math.min(1,(L-20)/15));
        if (S.tree==='hucum' && S.sc!=='mag') f={...f,m:f.m*(1+w*(.35-.25*Math.max(0,1-Math.abs(L-50)/10)))};
        if (S.tree==='yay' && S.sc!=='mag' && this.yayStat()) {
          const w47=Math.min(1,(L-20)/10)*Math.max(0,Math.min(1,(65-L)/10));
          const old=u.atk+0.55*w47*Math.max(0,Math.min(u.atk,u.maxHp/5-u.atk));
          const eff=Math.max(.65*u.atk,Math.min(1.8*u.atk,0.8*u.atk+0.09*u.maxHp));
          f={...f,m:f.m*(1+w*(eff/Math.max(1,old)-1))};
        }
        if (S.tree==='yildirim' && S.sc==='mag') {
          const x=Math.max(40,Math.min(60,L)), m=x<=50?0.9+(1.0-0.9)*(x-40)/10:1.0+(1.12-1.0)*(x-50)/10;
          f={...f,m:f.m*(1+w*(m-1))};
        }
      }
      // A72: middle-level offensive scaling. All factors positive; magic power soft compression.
      if (this.v >= 52 && this.soloPvp()) {
        const L=u.lvl,w=Math.max(0,Math.min(1,(L-25)/12,(50-L)/10));
        if (S.sc!=='mag') {const m=({hucum:1.02,hancer:0.9,yay:0.92})[S.tree];if(m) f={...f,m:f.m*(1+w*(m-1))};}
        if (S.sc==='mag' && ['ates','yildirim'].includes(S.tree)) {
          const q=Math.max(1,u.mag), k=12*L, low=S.tree==='ates'?1.55:1.7, high=S.tree==='ates'?0.18:0.2;
          const eff=low*Math.min(q,k)+high*Math.max(0,q-k);
          f={...f,m:f.m*(1+w*(eff/q-1))};
        }
      }
      // A74 research: bounded early and upper tier offensive tree correction.
      if (this.v >= 53 && this.soloPvp() && S.sc !== 'mag') {
        const L=u.lvl, early=Math.max(0,Math.min(1,(L-20)/2,(29-L)/5)), late=Math.max(0,Math.min(1,(L-61)/3));
        const m=S.tree==='hucum' ? (1+early*(0.85-1))*(1+late*(0.72-1)) : S.tree==='hancer' ? 1+early*Math.min(.35,.045*u.maxHp/Math.max(1,u.atk)) : S.tree==='yay' ? 1+early*(1.15-1) : 1;
        if(m!==1) f={...f,m:f.m*m};
      }
      // A75: research, only solo offensive trees; continuous level and stat surface.
      if (this.v >= 54 && this.soloPvp()) {
        const L=u.lvl, w=Math.max(0,Math.min(1,(L-29)/8,(63-L)/5))*Math.min(1,Math.max(0,(Math.abs(L-50)-2)/5));
        if(S.tree==='hucum' && S.sc!=='mag' && (this.v<82 || u.specPath!=='yaran')) {
          const add=Math.max(0,Math.min(1.0*u.atk,u.maxHp/5-0.6*u.atk));
          f={...f,m:f.m*(1+w*0.16*add/Math.max(1,u.atk))};
        }
        if(S.tree==='hancer' && S.sc!=='mag') f={...f,m:f.m*(1+w*0.18)};
        if(S.tree==='yay' && S.sc!=='mag') f={...f,m:f.m*(1+w*0.18)};
        if(['ates','yildirim'].includes(S.tree) && S.sc==='mag') f={...f,m:f.m*(1-w*0)};
      }
      // A77 candidate E: positive, opponent-independent offensive tree multiplier.
      if (this.v >= 57 && this.soloPvp()) { const i=({hucum:0,hancer:1,yay:2,ates:3,yildirim:4})[S.tree]; if(i!==undefined) f={...f,m:f.m*(this.v >= 59 ? this.a80Mult(u,i) : this.v >= 58 ? this.a79Mult(u,i) : this.a78Mult(u,i))}; }
      else if (this.v >= 56 && this.soloPvp()) { const k=({hucum:0.95,hancer:1.11,yay:0.9,ates:1.0,yildirim:1.0})[S.tree]; if(k) f={...f,m:f.m*k}; }
      // A86 research: monotone mixed-stat damage floor; solo only; preserve v64.
      if (this.v >= 65 && this.soloPvp()) {
        const L=u.lvl, wp=Math.max(0,Math.min(1,(L-50)/15)), ww=Math.max(0,1-Math.abs(L-50)/12);
        if (this.defSpec(u)==='otaci' && S.sc!=='mag') {
          const eff=Math.max(u.atk,1.02*u.mag+(this.v>=66 ? 1.2*Math.max(0,u.mag-720) : 0));
          damagePower=(u.atk+wp*(eff-u.atk)+stv(u,'strUp',0))*atkMod(u)*(1-stv(u,'weakP',0.2));
        }
        if (u.specPath==='yaran' && S.tree==='hucum' && S.sc!=='mag') {
          const eff=Math.max(u.atk,Math.min(1.8*u.atk,0.7*u.atk+0.1*u.maxHp));
          if(this.v<82) damagePower*=1+ww*(eff/Math.max(1,u.atk)-1);
          else {
            const w47=Math.max(0,Math.min(1,(L-20)/10,(65-L)/10));
            const w54=Math.max(0,Math.min(1,(L-29)/8,(63-L)/5))*Math.min(1,Math.max(0,(Math.abs(L-50)-2)/5));
            const a=u.atk;
            const b=a+.65*.55*w47*Math.max(0,Math.min(a,u.maxHp/6-a));
            const c=b+w54*.16*Math.max(0,Math.min(b,u.maxHp/5-.6*b));
            const d=Math.max(c,Math.min(1.8*c,.7*c+.1*u.maxHp));
            damagePower=(c+ww*(d-c)+stv(u,'strUp',0))*atkMod(u)*(1-stv(u,'weakP',0.2));
          }
        }
      }
      // A91 research: bounded own-path direct damage; no opponent-path bonuses.
      if(this.v>=70 && this.soloPvp()) {
        const w=Math.max(0,Math.min(1,(u.lvl-25)/15,(61-u.lvl)/10)) * (this.v>=73 ? (u.lvl<50 ? Math.max(0,Math.min(1,(u.lvl-44)/4)) : 0) : 1);
        if(u.specPath==='agu' && S.tree==='hancer') f={...f,m:f.m*(1+w*(0.89-1))};
        if(this.defSpec(u)==='otaci') f={...f,m:f.m*(1+w*(0.98-1))};
      }
      // A107 F1: bounded monotone permanent floor, before temporary modifiers.
      if(this.v>=82 && this.soloPvp() && this.defSpec(u)==='otaci' && S.sc!=='mag' && u.lvl<50) {
        const w=Math.max(0,1-Math.abs(u.lvl-30)/6), a=u.atk;
        const base=a+w*Math.max(0,Math.min(.15*a,325*u.lvl/30-a));
        damagePower=(base+stv(u,'strUp',0))*atkMod(u)*(1-stv(u,'weakP',0.2));
      }
      // A93: monotone physical power compression above the Sv50 equipment transition.
      if(this.v>=74 && this.soloPvp() && this.defSpec(u)==='otaci' && S.sc!=='mag' && u.lvl>=50) {
        const w=Math.max(0,Math.min(1,(61-u.lvl)/6));
        const a=535+5*(u.lvl-50), p=damagePower;
        const q=a+0.08*(p-a);
        if (this.v>=75) {
          // A94: compress permanent power first, apply temporary buffs/debuffs afterward.
          const wp=Math.max(0,Math.min(1,(u.lvl-50)/15));
          const eff=Math.max(u.atk,1.02*u.mag+1.2*Math.max(0,u.mag-720));
          const raw=u.atk+wp*(eff-u.atk);
          const compressed=raw+w*(a+.08*(raw-a)-raw);
          damagePower=(compressed+stv(u,'strUp',0))*atkMod(u)*(1-stv(u,'weakP',0.2));
        } else damagePower=p+w*(q-p);
      }
      // A95: bounded own-path correction around the middle/late gear transition.
      if(this.v>=76 && this.soloPvp()) {
        const w=Math.max(0,Math.min(1,(u.lvl-46)/4,(62-u.lvl)/5));
        if(this.defSpec(u)==='otaci') f={...f,m:f.m*(1+w*0.045)};
        if(u.specPath==='nisanci' && S.tree==='yay') f={...f,m:f.m*(1+w*0.05)};
        if(u.specPath==='yaran' && S.tree==='hucum') f={...f,m:f.m*(1-w*0.06)};
        if(u.specPath==='boran' && S.tree==='yildirim') f={...f,m:f.m*(1+w*0.035)};
      }
      const HE = this.v >= 8 && !f.el ? hitElOf(S) : null;
      if (HE) f = { ...f, hel: HE }; // v8: yeteneğin ağaç elementi (yalnız zayıflık)
      const hits = f.hits || 1;
      if (S.target === 'random') {
        for (let i = 0; i < hits; i++) {
          let foes = this.foesFor(u, S);
          if (this.v >= 93) foes = foes.filter(x => !this.lsCut(x)); // v93 A: öldürücü olay yaşamış birim aynı eylemde yeniden seçilmez
          if (!foes.length) break;
          const t = foes[Math.floor(this.rand() * foes.length)];
          hit.add(t);
          this.damage(u, t, damagePower, S.sc === 'mag' ? { ...f, magic: 1 } : f, ev);
        }
      } else for (const t of targets) for (let i = 0; i < hits && t.alive; i++) this.damage(u, t, damagePower, S.sc === 'mag' ? { ...f, magic: 1 } : f, ev);
    } else if (f.k === 'st') {
      const info = STATUS[f.s];
      const kutN = this.grp && S?.tree === 'kutsama' && (f.s === 'armorUp' || f.s === 'hpUp') ? kutShare(group.filter(x => x.alive).length) : 1; // v91 grup takım güçlendirmesi payı (pve3: KUT_GRP_N 0,8; tek alıcı tam)
      for (const t of group) {
        if (!t.alive) continue;
        let c = f.c;
        if (!info.good) c += u.mods.debuffAcc;
        if (f.pvpc !== undefined && t.cls) c = f.pvpc; // PvP'de (hedef kahraman) ayrı şans
        if (f.s === 'stun' && E === 'bolt' && u.mag > 0) c += (this.v >= 9 ? Math.min(0.1, 0.3 * ev2 / u.mag) : Math.min(0.15, 0.4 * ev2 / u.mag)) + (u.lock || 0); // Yıldırım Hasarı kilidi artırır (v9: en çok +10 puan, 20 Kas kullanıcı: 'biraz düşür'; v8 ve öncesi +15) + Fırtına takısının kilit şansı
        if (info.cc) c = (c + u.mods.ccAcc) * (1 - (t.ccRes || 0));
        if (f.s === 'stun' && has(t, 'resUp') && S.fx.some(x => x.el === 'bolt')) c *= 0.75; // Büyü Direnci: yıldırım kilidi %25 az tutar
        if (this.v >= 33 && this.soloPvp() && ['stun','freeze'].includes(f.s) && /^(yildirim|buz|boran_um)/.test(S.id)) c *= 0.7;
        if (c < 1 && this.rand() >= c) { ev.fx.push({ k: 'resist', u: t.id, s: f.s }); continue; }
        if (!info.good) { // Sakınma: tutacak olan ilk zararlı etkiyi savuşturur ve harcanır
          const w = t.st.find(x => x.s === 'ward');
          if (w) { t.st = t.st.filter(x => x !== w); ev.fx.push({ k: 'ward', u: t.id, s: f.s }); continue; }
        }
        let v = 0;
        if (f.s === 'burn') v = Math.max(1, Math.round(power * 0.35 * (1 + u.mods.burnPct) * (E === 'fire' && u.mag > 0 ? 1 + ev2 / u.mag : 1))); // Alev Hasarı yanığı ayrıca büyütür
        else if (f.s === 'poison') v = Math.max(1, Math.round(power * 0.25 * (1 + u.mods.dotPct)));
        else if (f.s === 'bleed') v = Math.max(1, Math.round(power * 0.3 * (1 + u.mods.dotPct)));
        else if (f.s === 'regen') v = Math.round(u.mag * 0.4 + t.maxHp * 0.04);
        else if (f.s === 'hpUp' || f.s === 'hpDown') v = f.p || 0.2; // azami can payı (syncHp uygular)
        if (f.p !== undefined) v = f.p; // etkinin açık değeri (Güç Artışı +15, Sağlamlık %40, sabit yenilenme 100…)
        if (this.v >= 33 && this.soloPvp() && f.s === 'burn' && /^(ates|alaz_um)/.test(S.id)) v = Math.max(1, Math.round(v * 0.8));
        v = this.defSoloStatusVal(u, S, f, v);
        if (kutN !== 1) v = v >= 1 ? Math.round(v * kutN) : v * kutN; // v91: grup PvP'de kutsama takım güçlendirmesi alıcılara bölüşülür
        this.setStatus(t, { s: f.s, t: f.t, v, fresh: t === u, ...(f.s === 'provoked' ? { by: u.id } : {}) });
        ev.fx.push({ k: 'st', u: t.id, s: f.s, t: f.t });
      }
    } else if (f.k === 'heal') {
      for (const t of group) {
        if (!t.alive) continue;
        const raw = ((f.m || 0) * u.mag + (f.pct || 0) * t.maxHp + (f.flat || 0)) * (1 + u.mods.healPct) * (has(t, 'rot') ? 0.5 : 1) * this.defSoloHealMult(u, S) * (this.grp ? this.dampOf(t) : 1);
        const amt = Math.min(t.maxHp - t.hp, Math.round(raw));
        t.hp += amt;
        ev.fx.push({ k: 'heal', u: t.id, amt, hp: t.hp });
      }
    } else if (f.k === 'shield') {
      const v = Math.round((f.m ? u.mag * f.m : u.maxHp * f.pctSelf) * (1 + u.mods.shieldPct) * this.defSoloShieldMult(u, S));
      for (const t of group) {
        if (!t.alive) continue;
        this.setStatus(t, { s: 'shield', t: f.t, v, fresh: t === u });
        ev.fx.push({ k: 'st', u: t.id, s: 'shield', t: f.t, v });
      }
    } else if (f.k === 'tm') {
      for (const t of group) {
        if (!t.alive) continue;
        t.tm = Math.max(0, Math.min(2 * TM_FULL - 1, t.tm + Math.round(f.v * TM_FULL)));
        ev.fx.push({ k: 'tm', u: t.id, v: f.v });
      }
    } else if (f.k === 'cleanse') {
      for (const t of group) {
        if (!t.alive) continue;
        const n = t.st.length;
        t.st = t.st.filter(x => STATUS[x.s].good);
        if (t.st.length !== n) ev.fx.push({ k: 'cleanse', u: t.id });
      }
    } else if (f.k === 'revive') {
      for (const t of targets) {
        if (t.alive) continue;
        t.alive = true; t.hp = Math.max(1, Math.round(t.maxHp * f.pct)); t.st = []; t.tm = 0;
        ev.fx.push({ k: 'revive', u: t.id, hp: t.hp });
      }
    } else if (f.k === 'guard') { // himaye: hedefin aldığı hasarın bir kısmını kullanan üstlenir (kendine verilemez)
      for (const t of group) {
        if (!t.alive || t === u) continue;
        this.setStatus(t, { s: 'guard', t: f.t, v: f.share, by: u.id, fresh: false });
        ev.fx.push({ k: 'st', u: t.id, s: 'guard', t: f.t, by: u.id });
      }
    } else if (f.k === 'det') { // patlatma: süren hasarın kalan turları × m hemen verilir (süren hasar gibi kalkanı ve katsayıları aşar)
      for (const t of group) {
        if (!t.alive) continue;
        const dots = t.st.filter(x => f.s.includes(x.s));
        if (!dots.length) continue;
        const raw = Math.max(1, Math.round(dots.reduce((a, x) => a + x.v * x.t, 0) * f.m)), prevHp = t.hp, amt = Math.min(t.hp, raw);
        t.st = t.st.filter(x => !dots.includes(x));
        t.hp -= amt;
        // v18: Patlatma da anıta verilen gerçek hasardır; öldürme kararı öncesi kredilendir.
        if (this.v >= 18 && this.bdw && t.mon) this.bdw.dmg[u.side] += amt;
        let killed = t.hp <= 0;
        if (killed && this.ls93('D')) { // v93 D: patlatma da [A65-V43] son karşılığını tetikler; aşırı hasar vuruşla aynı biçimde sayılır
          if (this.canLastStand(t)) { this.triggerLastStand(t, raw - prevHp); killed = false; } else t.lsOverkill = Math.max(t.lsOverkill || 0, Math.max(0, raw - prevHp));
        }
        ev.fx.push({ k: 'det', u: t.id, s: dots.map(x => x.s), amt, killed, hp: t.hp });
        if (killed) { this.kill(t); this.onKill(u, ev); }
      }
    } else if (f.k === 'mpBurn') { // mana yakma: hedefin manasından n silinir (manası olmayan birime etkisiz)
      for (const t of group) if (t.alive && t.maxMp > 0) { const n = Math.min(t.mp || 0, f.n); t.mp = (t.mp || 0) - n; ev.fx.push({ k: 'mpBurn', u: t.id, n }); }
    } else if (f.k === 'purge') { // belirli güçlendirmeleri siler (Parasite: can artışları)
      for (const t of group) { if (!t.alive) continue; const gone = t.st.filter(x => f.s.includes(x.s)); if (gone.length) { t.st = t.st.filter(x => !gone.includes(x)); ev.fx.push({ k: 'strip', u: t.id, s: gone.map(x => x.s) }); this.syncHp(t); } }
    } else if (f.k === 'strip') { // sökme: önce Sakınma, sonra en eski güçlendirmeler; n tanesi silinir (boss evresinin kalıcı öfkesi hariç)
      for (const t of group) {
        if (!t.alive) continue;
        const good = t.st.filter(x => STATUS[x.s].good && x.t < STRIP_MAX_T);
        const gone = [...good.filter(x => x.s === 'ward'), ...good.filter(x => x.s !== 'ward')].slice(0, f.n);
        if (!gone.length) continue;
        t.st = t.st.filter(x => !gone.includes(x));
        ev.fx.push({ k: 'strip', u: t.id, s: gone.map(x => x.s) });
      }
    }
  }
  setStatus(t, x) {
    if (x.s === 'defDown') t.st = t.st.filter(y => y.s !== 'armorUp'); // savunma kırıcı etki Zırh'ı siler (geri gelmez)
    const old = t.st.find(y => y.s === x.s);
    if (!old) { t.st.push(x); return; }
    old.t = Math.max(old.t, x.t); old.v = Math.max(old.v, x.v); old.fresh = x.fresh;
    if (x.by !== undefined) old.by = x.by;
  }
  // Öldüren birimin pasifi (tmKill): sıra çubuğu ilerler
  onKill(u, ev) {
    if (!u.mods.tmKill || !u.alive) return;
    u.tm = Math.min(2 * TM_FULL - 1, u.tm + Math.round(u.mods.tmKill * TM_FULL));
    ev.fx.push({ k: 'tm', u: u.id, v: u.mods.tmKill });
  }

  damage(u, t, power, f, ev) {
    if (this.v >= 93 && this.lsCut(t)) return; // v93 A: öldürücü olaydan sonra aynı eylemin kalan vuruşları işlemez
    if (!this.bdw || !t.mon) return this.hurt(u, t, power, f, ev);
    const h0 = t.hp, r = this.hurt(u, t, power, f, ev);
    this.bdw.dmg[u.side] += Math.max(0, h0 - Math.max(0, t.hp)); // anıta verilen hasar tarafa yazılır
    return r;
  }
  hurt(u, t, power, f, ev) {
    if (u === this.runeActor && this.board && u.side !== t.side) power *= this.runePower;
    // Sağlamlık (defUp) yalnız fiziksel hasara işler; büyü hasarında hedefin savunma artışı sayılmaz
    const dm = has(t, 'defUp') ? (f.magic ? 1 : 1 + stv(t, 'defUp', 0.4)) * (has(t, 'defDown') ? 0.6 : 1) : defMod(t);
    // Zırh (armorUp, Güçlendirici; 19 Kas): fiziksel vuruşta hedefin savunmasına düz eklenir
    // v6 (kullanıcı 19 Kas, KO mantığı): Büyücünün büyü vuruşu savunmayı (AC) yok sayar; yalnız element ve büyü direnci keser
    const ignAC = f.magic && u.cls === 'mage' && this.v >= 6;
    const rawDef = (t.def + (f.magic ? 0 : stv(t, 'armorUp', 0))) * dm * (ignAC ? 1 - MAGE_AC_IGNORE : 1) * (1 - (f.pierce || 0)) * (1 - Math.min(COEF.penCap, u.pen || 0));
    const dmDef = this.defSoloHurtMod(u, t, f, rawDef);
    const def = dmDef.def;
    const crit = this.rand() < u.crit + (f.crit || 0) + (has(u, 'critUp') ? 0.25 : 0);
    const K = K_DEF + K_LVL * ((u.lvl || 1) - 1); // savunma seviyeyle büyüdüğü için eşik de büyür; yoksa üst seviyede savaşlar uzar
    let dmg = power * f.m * dmDef.dmgMult * (K / (K + def)) * (0.95 + this.rand() * 0.1);
    if (this.v >= 90) dmg *= this.duelM(u, t); // v90: Meydan eşleşme dengesi (yalnız bire bir düello)
    if (crit) dmg *= u.critDmg;
    if (f.exec && t.hp / t.maxHp < f.exec.below) dmg *= 1 + f.exec.bonus;
    if (has(t, 'mark')) dmg *= 1.2;
    const wEl = f.el || (this.v >= 8 && !t.cls ? f.hel || (f.magic ? null : WFX_RES[u.wfx]) || null : null), weak = !!(wEl && t.weak === wEl);
    if (weak) dmg *= WEAK_MULT;
    const combo = !!(f.vs && f.vs.s.some(s => has(t, s))); // fırsat vuruşu: hedef aranan etkilerden birini taşıyor
    if (combo) dmg *= 1 + f.vs.bonus;
    if (f.wt && u.wt === f.wt.k) dmg *= 1 + f.wt.bonus;     // silah ustalığı: yeteneğin istediği silah sınıfı kuşanılmış
    if (f.el && u.mods.elPct) dmg *= 1 + u.mods.elPct;
    if (f.el && f.el !== 'ice' && has(t, 'resUp')) dmg *= 1 - stv(t, 'resUp', 0.2); // Büyü Direnci: ateş ve yıldırım hasarı azalır
    const R = t.res;
    let cut = R ? Math.min(COEF.resCap, this.wcCut(u, R) + (f.el ? R[f.el] || 0 : 0) + (f.magic ? R.magic || 0 : 0)) : 0; // magic: büyü hasarı direnci (Holy Animor)
    if (cut > 0 && u.mods.cutIgnore) cut *= 1 - u.mods.cutIgnore; // saldıranın pasifi hedefin katsayısını kısmen yok sayar
    if (cut > 0) dmg *= 1 - cut;
    dmg *= 1 - t.mods.dr;
    if (u.enrage) {
      // Kül Öfkesi (yalnız Dünya Baskını kurulumu boss birimine `ofke` yazar: modes.js baskin.build; D-1/S1): basamak başına +s,
      // en çok c basamak; öfke tek vuruşu hedefin azami canının h kesrinin üstüne çıkaramaz. Alan yoksa eski yol (bayt eş).
      const O = u.ofke;
      if (O && t.side === 'A') dmg = Math.min(dmg * (1 + O.s * Math.min(u.enrage, O.c)), Math.max(dmg, O.h * t.maxHp));
      else dmg *= 1 + 0.5 * u.enrage;
    }
    dmg = Math.max(1, Math.round(dmg));
    let mit = 0; // v91 katkı kaydı (this.kz): etkin savunma etkileri olmasaydı gelecek fazladan hasar (karşı-olgusal; pasif savunma ve kalkan hariç)
    if (this.kz && t.side === 'A') {
      const aF = (has(u, 'atkDown') ? 1 / 0.7 : 1) * (u.pWeak ? 1 / (1 - u.pWeak.v) : 1) * (!f.magic && has(u, 'weakP') ? 1 / (1 - Math.min(0.9, stv(u, 'weakP', 0.2))) : 1);
      const raw0 = t.def * (has(t, 'defDown') ? 0.6 : 1) * (ignAC ? 1 - MAGE_AC_IGNORE : 1) * (1 - (f.pierce || 0)) * (1 - Math.min(COEF.penCap, u.pen || 0));
      const cf = aF * (K + def) / (K + Math.min(def, raw0));
      if (cf > 1) mit = Math.round(dmg * (cf - 1));
    }
    // Himaye: hasarın bir kısmı koruyana geçer (onun hasar azaltması ve kalkanı işler); kalanı hedefe vurur
    const gd = t.st.find(x => x.s === 'guard'), G = gd ? this.get(gd.by) : null;
    let moved = null;
    if (G && G.alive && G !== t) {
      const part = Math.round(dmg * gd.v);
      if (part > 0) { dmg -= part; moved = { G, amt: Math.max(1, Math.round(part * (1 - G.mods.dr))) }; }
    }
    let abs = 0;
    const sh = t.st.find(x => x.s === 'shield');
    if (sh) { abs = Math.min(sh.v, dmg); sh.v -= abs; if (sh.v <= 0) t.st = t.st.filter(x => x !== sh); }
    const prevHp = t.hp, netDmg = Math.max(0, dmg - abs), taken = Math.min(t.hp, netDmg), overDmg = Math.max(0, netDmg - prevHp);
    t.hp -= taken;
    let killed = t.hp <= 0;
    if (killed && (this.v === 44 || this.v >= 55) && t.lastStand) { t.hp = 1; t.alive = true; t.lsOverkill = (t.lsOverkill || 0) + Math.max(0, Math.round(netDmg)); killed = false; }
    else if (killed && this.canLastStand(t)) { this.triggerLastStand(t, overDmg); killed = false; }
    else if (killed && this.lsActive()) { t.lsOverkill = Math.max(t.lsOverkill || 0, overDmg); }
    const lethal = killed || (t.lastStand && t.lsAct === this.actN && this.ls93('C')); // v93 C: son karşılığı tetikleyen vuruş yan etkiler için öldürücü sayılır
    ev.fx.push({ k: 'dmg', u: t.id, amt: dmg, abs, crit, killed, hp: t.hp, weak, ...(cut > 0 ? { cut } : {}), ...(combo ? { combo: true } : {}), ...(mit > 0 ? { mit } : {}) });
    if (moved) {
      const g = moved.G, gs = g.st.find(x => x.s === 'shield');
      let ga = 0;
      if (gs) { ga = Math.min(gs.v, moved.amt); gs.v -= ga; if (gs.v <= 0) g.st = g.st.filter(x => x !== gs); }
      g.hp -= Math.min(g.hp, moved.amt - ga);
      const gk = g.hp <= 0;
      ev.fx.push({ k: 'guard', u: g.id, for: t.id, amt: moved.amt, abs: ga, killed: gk, hp: g.hp });
      if (gk) { this.kill(g); this.onKill(u, ev); }
    }
    const steal = (f.steal || 0) + u.mods.steal;
    if (steal > 0 && taken > 0 && u.alive) {
      const amt = Math.min(u.maxHp - u.hp, Math.round(taken * steal * (has(u, 'rot') ? 0.5 : 1) * (this.grp ? this.dampOf(u) : 1)));
      if (amt > 0) { u.hp += amt; ev.fx.push({ k: 'heal', u: u.id, amt, hp: u.hp }); }
    }
    // MP Recovery (eşya mpRec): verilen hasarın payı kadar mana döner
    if (u.mpRec > 0 && taken > 0 && u.alive && u.maxMp > 0 && u.mp < u.maxMp) {
      u.mp = Math.min(u.maxMp, u.mp + Math.max(1, Math.round(taken * u.mpRec)));
      if (ev.u === u.id) ev.mp = u.mp;
    }
    // Set etkisi (items.js SET_FX): kritik vuruş hedefi yakabilir. Zar yalnızca etkisi olan birimde atılır (eski kayıtlar aynı kalır).
    if (crit && !lethal && u.mods.critBurn > 0 && this.rand() < u.mods.critBurn) {
      this.setStatus(t, { s: 'burn', t: 2, v: Math.max(1, Math.round(power * 0.35 * (1 + u.mods.burnPct))), fresh: false });
      ev.fx.push({ k: 'st', u: t.id, s: 'burn', t: 2 });
    }
    // Silah efekti (v5, items.js WEAPON_FX): vurulan hasarın %1'i kadar tek seferlik ek hasar; türü efektin adı, hedefin
    // aynı adlı direnci azaltır. Birikmez, süresi yoktur, zar atılmaz.
    // pdmg: eşyanın sabit zehir hasarı (items.js SPECIAL, ör. Raptor artı başına 10) aynı vuruşa eklenir.
    if (!lethal && taken > 0 && u.wfx && this.v >= 5) {
      const rs = Math.min(COEF.resCap, t.res?.[WFX_RES[u.wfx] || u.wfx] || 0), rawEx = Math.max(1, Math.round((taken * WFX_PCT + (u.pdmg || 0)) * (1 - rs))), exPrev = t.hp, extra = Math.min(t.hp, rawEx);
      t.hp -= extra; killed = t.hp <= 0;
      if (killed && (this.v === 44 || this.v >= 55) && t.lastStand) { t.hp = 1; t.alive = true; t.lsOverkill = (t.lsOverkill || 0) + Math.max(0, Math.round(rawEx)); killed = false; }
      else if (killed && this.canLastStand(t)) { this.triggerLastStand(t, rawEx - exPrev); killed = false; }
      else if (killed && this.lsActive()) { t.lsOverkill = Math.max(t.lsOverkill || 0, Math.max(0, rawEx - exPrev)); }
      ev.fx.push({ k: 'dmg', u: t.id, amt: extra, abs: 0, crit: false, killed, hp: t.hp, el: u.wfx, efx: true, ...(rs > 0 ? { cut: rs } : {}) });
    }
    // Eski zehirli silah (yalnızca v4 kayıtları): +7 ve üstü silah isabet ettiği hedefi 2 tur zehirlerdi
    if (!lethal && taken > 0 && u.venom && this.v === 4) {
      const v = Math.max(1, Math.round(power * (0.12 + 0.03 * (u.venom - 7)) * (1 + (u.mods.dotPct || 0))));
      this.setStatus(t, { s: 'poison', t: 2, v, fresh: false });
      ev.fx.push({ k: 'st', u: t.id, s: 'poison', t: 2 });
    }
    if (killed) { this.kill(t); this.onKill(u, ev); }
    else if (!lethal && t.phases && t.phase < t.phases.length && t.hp / t.maxHp <= t.phases[t.phase].at) {
      const ph = t.phases[t.phase++];
      this.setStatus(t, { s: 'atkUp', t: 99, v: 0, fresh: false });
      t.st = t.st.filter(x => STATUS[x.s].good);
      for (const s of t.skills) s.cd = 0;
      ev.fx.push({ k: 'phase', u: t.id, text: ph.text });
    }
  }
  kill(t) {
    t.alive = false; t.hp = 0; t.st = [];
    if (this.bdw) { // anıt kesildi: kazanan hamle bitince (settle) anıt hasarına göre belirlenir · kahraman: karşı tarafa 1 puan, `respawn` raunt sonra döner
      if (t.mon) this.bdw.monDown = true;
      else { this.bdw.pts[t.side === 'A' ? 'B' : 'A']++; t.rise = this.bdw.round + this.bdw.respawn; }
      return;
    }
    if (t.side === 'B') this.kills.push({ mob: t.mob, rank: t.rank, lvl: t.lvl, ...(t.xr ? { xr: t.xr } : {}) }); // xr: tek kahraman dalgasında budanan yaratıkların ödül payı (solo.js)
  }
  // Ölümlerden sonra: dalga geçişi ya da savaş sonu
  // Can Artışı (hpUp): azami can, kalıcı tabanın v payı kadar artar; etki gelince can da o kadar artar, gidince azami can
  // geri iner ve can taşıyorsa kırpılır. Etkinin hangi yoldan geldiği/gittiği önemsizdir: her hamle sonunda eşitlenir.
  // Can Kaybı (hpDown, Parasite): azami can v payı kadar azalır, can yeni sınıra kırpılır; etki bitince azami can geri gelir
  // ama kaybedilen can geri eklenmez (şifa/iksirle doldurulur).
  syncHp(u) {
    const up = u.alive ? u.st.find(y => y.s === 'hpUp') : null, dn = u.alive ? u.st.find(y => y.s === 'hpDown') : null;
    const cu = u.hpb || 0, cd = u.hpd || 0, base = u.maxHp - cu + cd;
    const amt = (x, b) => Math.round(x.v >= 1 ? x.v : b * x.v); // v ≥ 1: düz can (+250), v < 1: pay
    const wu = up ? amt(up, base) : 0, wd = dn ? amt(dn, base) : 0;
    if (wu === cu && wd === cd) return;
    u.maxHp = base + wu - wd; u.hpb = wu; u.hpd = wd;
    if (wu > cu) u.hp += (this.soloPvp() && this.v >= 43) ? Math.round((wu - cu) * this.defSoloHpUpFill()) : this.grp ? Math.round((wu - cu) * HPUP_FILL_GRP * this.dampOf(u)) : (wu - cu); // v91 Yorgunluk: can artışının doldurduğu can da şifadır
    u.hp = Math.min(u.hp, u.maxHp);
  }
  settle() {
    for (const u of this.units) if (u.hpb || u.hpd || u.st.some(y => y.s === 'hpUp' || y.s === 'hpDown')) this.syncHp(u);
    if (this.over) return;
    if (this.bdw) { if (this.bdw.monDown) this.finish(this.bdwWinner(true)); return; } // anıt savaşında taraflar dirilir: yok olma bitirmez
    if (this.bannerResults) {
      const a = this.alive('A').length, b = this.alive('B').length;
      if (!a || !b) this.finishBannerPoint(a ? 'A' : b ? 'B' : 'D');
      return;
    }
    if (this.lsActive()) {
      const aU = this.units.find(x => x.side === 'A'), bU = this.units.find(x => x.side === 'B');
      if (aU && bU && ((aU.lastStand && !bU.alive) || (bU.lastStand && !aU.alive))) {
        const okA = bU.lsOverkill || 0, okB = aU.lsOverkill || 0;
        aU.lastStand = false; bU.lastStand = false;
        return this.finish(okA === okB ? 'D' : okA > okB ? 'A' : 'B');
      }
    }
    if (!this.alive('A').length) return this.finish('B');
    if (!this.alive('B').length) {
      if (this.wave + 1 < this.waves.length) this.spawnWave();
      else this.finish('A');
    }
  }
  bannerTimeoutWinner() {
    // Süre dolarsa iki takımın ortalama kalan can yüzdesi karşılaştırılır; ölü kahraman 0 sayılır.
    const score = side => {
      const team = this.units.filter(u => u.side === side && (side === 'A' || u.wave === this.wave));
      return team.reduce((n, u) => n + (u.alive ? Math.max(0, u.hp) / Math.max(1, u.maxHp) : 0), 0) / Math.max(1, team.length);
    };
    const a = score('A'), b = score('B');
    return Math.abs(a - b) <= 1e-9 ? 'D' : a > b ? 'A' : 'B';
  }
  finishBannerPoint(w) {
    this.bannerResults = [...this.bannerResults, w];
    this.events.push({ t: 'bannerPoint', n: this.wave, winner: w });
    if (this.wave + 1 < this.waves.length) {
      // Kalan rakipler silinir; zaman aşımı veya mağlubiyet sahte öldürme üretmez.
      for (const u of this.alive('B')) { u.alive = false; u.hp = 0; u.st = []; }
      this.spawnWave();
    } else {
      const a = this.bannerResults.filter(x => x === 'A').length;
      const b = this.bannerResults.filter(x => x === 'B').length;
      this.finish(a >= 2 ? 'A' : b >= 2 ? 'B' : 'D');
    }
  }
  finish(w) { this.over = w; this.pending = null; this.events.push({ t: 'end', winner: w }); }

  summary() {
    const boss = this.units.find(u => u.boss);
    return {
      winner: this.over, turns: this.turns, wave: this.wave,
      deaths: this.units.filter(u => u.side === 'A' && !u.alive).length,
      kills: this.kills,
      hpFrac: (() => { const a = this.units.filter(u => u.side === 'A'), mx = a.reduce((s, u) => s + u.maxHp, 0); return mx ? Math.round(1000 * a.reduce((s, u) => s + (u.alive ? Math.max(0, u.hp) : 0), 0) / mx) / 1000 : 0; })(),
      bossDamage: boss ? 1 - boss.hp / boss.maxHp : 0,
      ...(this.bdw ? { bdw: { pts: { ...this.bdw.pts }, dmg: { ...this.bdw.dmg }, round: this.bdw.round, monDown: this.bdw.monDown } } : {}),
      ...(this.bannerResults ? { bannerResults: [...this.bannerResults] } : {}),
      ...this.potsUsed(),
    };
  }
  // Oyuncu tarafının içtiği iksirler (sunucu bunları sayaçtan düşer); iksirsiz savaşta alan yazılmaz
  potsUsed() {
    const us = this.units.filter(u => u.side === 'A' && u.potHp !== undefined);
    return us.length ? { pots: { hp: us.reduce((a, u) => a + u.usedHp, 0), mp: us.reduce((a, u) => a + u.usedMp, 0) } } : {};
  }
}

// Sunucu tarafı: oyuncunun gönderdiği hamle listesini aynı tohumla yeniden oynatır.
// sink(battle, olaylar): verilirse her ilerleyişin olayları ona da aktarılır (savaş raporu: report.js); sonucu etkilemez.
export function replay(setup, actions, sink, nz) { // nz: v91 kör tohum nonce listesi (hamle başına bir tane) ya da yok
  if (!Array.isArray(actions) || actions.length > setup.turnCap + 4 * POT.cap || (nz && (!Array.isArray(nz) || nz.length !== actions.length))) return { ok: false, reason: 'bad-actions' }; // iksirler ayrı hamle sayılır
  const b = new Battle(setup);
  let r = b.advance(), i = 0;
  if (sink) sink(b, r.events);
  try {
    while (!r.over) {
      if (i >= actions.length) return { ok: false, reason: 'incomplete' };
      r = b.advance(actions[i], nz ? nz[i] : undefined); i++;
      if (sink) sink(b, r.events);
    }
  } catch (e) {
    if (e instanceof BattleError) return { ok: false, reason: e.code };
    throw e;
  }
  if (i !== actions.length) return { ok: false, reason: 'extra-actions' };
  return { ok: true, summary: b.summary() };
}
// Tamamen yapay zekâyla oynatır (denge simülasyonu ve testler için); hamle listesini de döndürür.
export function autoPlay(setup) {
  const b = new Battle(setup), actions = [];
  let r = b.advance();
  while (!r.over) { const c = b.autoChoice(); actions.push(c); r = b.advance(c); }
  return { summary: b.summary(), actions };
}

// Research candidate A70 monoB; exported for property tests.
export function a70DaggerAttack(atk,hp,L) {
  const A=[0.0, 5.0, 9.46, 13.0, 14.54, 15.22, 19.34, 22.34, 30.0, 50.0], H=[0.0, 25.0, 38.28, 45.66, 49.4, 58.48, 67.06, 78.86, 100.0, 180.0], grid=[[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[4.35,5.825,6.4608,7.085,7.085,7.75,7.75,7.75,7.75,7.75],[8.2302,8.2302,8.2302,8.646,8.646,11.656604,11.656604,12.9316,14.663,14.663],[9.885,9.885,9.885,9.885,9.885,12.895604,14.4966,16.85,16.85,20.15],[12.6498,12.6498,12.6498,12.6498,12.6498,13.434604,15.0356,19.714345,19.714345,22.537],[13.2414,13.2414,14.2742,14.2742,14.2742,14.2742,15.2736,19.952345,19.952345,23.591],[16.8258,16.8258,16.8258,16.9502,16.9502,16.9502,16.9502,21.394345,21.394345,28.503],[19.4358,19.4358,19.4358,19.573,20.0966,20.0966,20.0966,22.444345,22.444345,29.853],[26.1,26.1,26.1,26.1,26.1,26.1,27.0884,27.0884,27.0884,36.5],[43.5,43.5,43.5,43.5,43.5,43.5,43.5,43.5,43.5,43.5]];
  const a=Math.max(0,atk), h=Math.max(0,hp), level=Math.max(21,L);
  const x=Math.min(A.at(-1),a/level), y=Math.min(H.at(-1),h/level);
  const i=A.findIndex((v,k)=>k>0&&x<=v)-1, j=H.findIndex((v,k)=>k>0&&y<=v)-1;
  const t=(x-A[i])/(A[i+1]-A[i]), q=(y-H[j])/(H[j+1]-H[j]);
  const lo=grid[i][j]*(1-q)+grid[i][j+1]*q, hi=grid[i+1][j]*(1-q)+grid[i+1][j+1]*q;
  const lattice=level*(lo*(1-t)+hi*t)+Math.max(0,a-level*A.at(-1));
  const w47=Math.min(1,(L-20)/10)*Math.max(0,Math.min(1,(65-L)/10));
  const old=a+0.55*w47*Math.max(0,Math.min(a,h/5-a));
  const w=Math.max(0,1-Math.abs(L-50)/10);
  return old*(1-w)+lattice*w;
}
