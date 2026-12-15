import { heroBust } from './astra.js';
import { dailyBonusReady } from '../shared/meta.js';
// Hesap açılışı ve Vahran Sınırı (ana üs). Yerleşim yataydır:
//  - meydanın ortasında Kapı (portal), çevresinde dokunulabilir binalar
//  - sol üstte oyuncu kartı, altında üyelik şeridi, onun altında Menü ve Kapı kısayolu
//  - sağ üstte kaynaklar, altta kısayol çubuğu (başta Sıralama, sonda Kervan), çubuğun üstünde sohbet şeridi
import './sahne.js'; // 23 Kas: G4–G6 görselleri arkada yüklenir (--sc-* CSS değişkenleri)
import { CAPITALS, capitalOf, dayKey } from '../shared/content.js';
import { serverTag, serverEmblem } from './ui-sunucu.js';
import { FRAMES } from '../shared/rankper.js';
import { rankIdx, rankName, nextRank, sanTotal } from '../shared/rutbe.js';
import { playFragman } from './ui-fragman.js';
import { S, now, DEV, devUI, LOCAL, resetLocal, onState } from './api.js';
import { NUFUS_LINE, FULL_TEXT, blessed } from '../shared/nufus.js'; // nüfus dengesi: Bereket rozeti, dolu ırk kartı
import { ACT, $, hud, cur, openWin, lockNote, chatbar, esc, fmt, toast, clearToast, run, showModal, closeModal, confirmBox, closeWin, hooks, heroImg, mobImg, avatarImg, faceImg, ico, slotIco, myTier, DEF_W, energyNow, rewardBand, locked, me, titleChip, bonusBox, tName, rkBadge, lootToast } from './ui-core.js';
import { camRig, project, setShift, setHfov, THREE, RENDER } from './engine3d.js';
import { show2d, pos2d, hub2dOn, active2d, onHit, onHitOk, sehir2Aktif, S2, S2_BG, k11On } from './hub2d.js'; // 20 Kas Aşama 3: 2B başkent
import { gfx, TIER_NAMES } from './gfx.js';
import { view } from './orient.js';
import { world, clearScene, ensureEnv, spawn, setUpdater } from './world.js';
import { hideBattleUI, unitLook } from './combat.js';
import { showTown, hideTown, updateTown, onTownTap, CARSI_SPOT, KLAN_SPOT } from './town.js';
import { botParty } from '../shared/bots.js';
import { childHere } from './ui-ogretici.js';
import { ilvTag } from './esya-parts.js';
import { showChatBar, hideChatBar } from './ui-social.js';
import { CLASSES, GAME, FACTIONS, CLASS_KEYS, UNLOCK, ENERGY, QUESTS, PREMIUM, xpNeed, BAG_LIMIT, FACTION_BONUS, WAR_BONUS, bonusLines, warBonusLine } from '../shared/content.js';
import { partyUnits, partyPower, statPointsFree, skillPointsFree, itemLevel, equippedIds, ownerOf, itemOf } from '../shared/hero.js';
import { itemBase, SLOT_KEYS, SLOTS, itemName, gradeOf, GRADES } from '../shared/items.js';
import { partyIds, clsOf, mainId } from '../shared/roster.js';
import { dressedFigure } from './kahraman-renk.js'; // B3: profilde boyalı tam boy portre
import { mineStock, mineRate, questProgress, stageOpen } from '../shared/calc.js';
import { ZONES, MOBS, zoneStages } from '../shared/zones.js';
import { svg, ri } from './icons.js';
import { DESTAN, chapterOpen, chapterDone } from '../shared/destan.js'; // 20 Kas: Görevler panelinde sıradaki Destan bölümü
import { unitFrame, hotbarHtml, expHtml, minimapHtml, drawMinimap, plate, ROLE } from './hud17.js'; // 19 Kas ana merkez arayüzü (css/v17-hub.css)
import { bannerSvg } from './banner.js';
import P23IMG from './p23-anaekran-png.js'; // 23 Kas (P23 K4/K5): çerçeveler, hava ve premium simgeleri, menü glifleri (WebP base64)
import { WEATHER, weatherAt, forecast, clockOf, phaseOf } from '../shared/realm.js';
import { v15Url, v15Yukle } from './p35-v15.js'; // B3 G5: V15 portre (HUD/Profil) ve hava simgeleri
import { SERVER } from '../shared/content.js';
import { seriesNewCount as diziSay, SERIES_ACIK } from '../shared/minidizi.js';
const seriesNewCount = p => (SERIES_ACIK ? diziSay(p) : 0); // videolar yokken Mini Dizi girişi/rozeti gizli
import { weeklyReady, monthlyReady } from '../shared/meta.js';
import { supportBadge } from './ui-destek.js'; // okunmamış duyuru / yanıt rozeti
import { achTitle, tutActive, WEEKLY, MONTHLY, weeklyProgress, monthlyProgress, ACH, achHeld } from '../shared/meta.js';
import { mqReady, mqNextMain, mqState, mqProg } from '../shared/anagorev.js'; // ana görev ağacı: dock rozeti ve izleyici

// Binalar (açılış seviyeleri content.js UNLOCK tablosunda). Kapı meydanın ortasındadır.
// Sürüm 13: Kapı'nın yanında Yemin Pazarı'na götüren ışıklı geçit (Çarşı; eski sol sütun düğmesinin yerine). Pazar ve Tüccar Yemin Pazarı'na
// taşındı; başkentte onların yerinde İksir ve Parşömen dükkânı durur (ui-town.js: ACT.iksir).
const PORTAL = { id: 'portal', name: 'Işınlanma Kapısı', act: 'portalMenu', cls: 'portal' };
const BUILDINGS = [
  { id: 'gate', name: 'Kapı', act: 'gateMenu' }, { id: 'carsi', name: 'Çarşı', act: 'goCarsi', cls: 'portal' },
  { id: 'clanhq', name: 'Kral Otağı', act: 'otag' }, // 19 Kas: başkentteki büyük çadır Kral Otağı'na açılır (eski Klan Karargâhı; klan evi Klan düğmesinden ve klan toprağından)
  { id: 'anvil', name: 'Örs', act: 'anvil', key: 'anvil' }, { id: 'mine', name: 'Maden', act: 'mine', key: 'mine' },
  { id: 'iksir', name: 'İksir ve Parşömen', act: 'iksir' },
  { id: 'wheel', name: 'Kader Çarkı', act: 'wheel', key: 'wheel' },
  { id: 'monument', name: 'Taş Yemini', act: 'monument' },
];
// P28 (TALIMAT §2): yeni başkent (sehir2) binaları. Çarşı, Kapı ve Savaş Çadırı başkentten kalktı; Han, Ahır ve Zafer Anıtı geldi
// (ACT.han / ACT.ahir / ACT.zaferAniti başka modülde; tanımsızsa ACT.building "Yakında" der). Eski 3B/2B başkent BUILDINGS'i kullanır.
const BUILDINGS2 = [...BUILDINGS.filter(b => b.id !== 'gate' && b.id !== 'carsi'),
  { id: 'han', name: 'Han', act: 'han' }, { id: 'ahir', name: 'Ahır', act: 'ahir' }, { id: 'zaferAniti', name: 'Zafer Anıtı', act: 'zaferAniti' }];
/** Zafer Anıtı günlük ödülü bugün alındı mı (S.zafer.claimDay = dayKey ya da 'YYYY-AA-GG'; alan yoksa alınmadı sayılır). */
const zaferAlindi = () => { const d = S?.zafer?.claimDay, t = now(); return d != null && (d === dayKey(t) || d === new Date(t + 3 * 3600000).toISOString().slice(0, 10)); };

// ---- Başkent ve Yemin Pazarı ----
// Ana üs ırkın başkentidir (Kragmir: Kragmir Dağ Salonları, isli ocaklar · Elentha: Elentha Ak Kuleleri, beyaz surlar). Yemin Pazarı iki ırkın buluştuğu
// tarafsız pazar kasabasıdır: Pazar (oyuncu ilanları) ve Tüccar (NPC dükkânı) iki ayrı tezgâhtır; Taş Yemini ve iskele de oradadır;
// ortadaki geçit başkente döndürür. Tüccar tezgâhının etiketi yoktur: önünde duran Tüccar Halvor'un etiketi onu açar (nolabel).
export const CAPITAL = CAPITALS;
// 19 Kas: Yemin Pazarı'nda da ışıklı geçit (Başkente dön) ve Karaborsa (ui-karaborsa.js)
const CARSI = [{ id: 'gate', name: 'Kapı', act: 'gateMenu' }, { id: 'carsi', name: 'Başkente dön', act: 'goCapital', cls: 'portal' }, { id: 'karaborsa', name: 'Karaborsa', act: 'karaborsa' }, { id: 'yashka', name: 'Şaman Yashka', act: 'yashka' }, { id: 'pazar', name: 'Pazar', act: 'pazar', key: 'market' }, { id: 'tuccar', name: 'Tüccar', act: 'tuccar', nolabel: true }, { id: 'monument', name: 'Taş Yemini', act: 'monument' }, { id: 'pier', name: 'Balık Tut', act: 'balik' }]; // iskele: balık tutma (ui-balik.js) · Kader Çarkı yalnız başkentte
// 22 Kas (GPT "VAHRAN Haritalar"): 2B çarşıda dört satış noktası Tüccar'ın raflarına ve Pazar'ın takı süzgecine açılır;
// ışınlanma kapısı (portal) yer seçimini açar. Pazar, Karaborsa, Şaman Yashka ve Balık Tut çarşıda kalır (yalnız yerleri değişti).
// REV04 (10.12 kullanıcı kararı): Yemin Pazarı'nda 6 etkileşim noktası. Sahne aynı; eski 10 sabit noktanın işlevleri alt seçimlerde
// birleşti, hiçbir ACT silinmedi: Tezgâhlar → Silah ve Kalkan / Zırh / Takı / Sarf ve Malzeme (tcWeapons, tcArmors, tcJewels, tcMats);
// Pazar ve İskele → Pazar (pazar; kilit anahtarı market) / Balık Tut (balik). Halvor (tuccar), Karaborsa, Şaman Yashka, Işınlanma Kapısı doğrudan.
// Küçük Bran sabit nokta değildir: yalnız öğretici görevinin üç adımında (childHere) görünen geçici görev kişisi.
const CARSI2 = [{ id: 'c_silah', name: 'Tezgâhlar', act: 'tezgahMenu' }, { id: 'pazar', name: 'Pazar ve İskele', act: 'pazarMenu' }, { id: 'karaborsa', name: 'Karaborsa', act: 'karaborsa' },
  { id: 'yashka', name: 'Şaman Yashka', act: 'yashka' }, PORTAL];
const PLACE = { cur: 'capital' };
// NPC'ler (ui-ogretici.js): bina değil, meydanda duran kişiler; etiketleri binalarınki gibi dokunulabilir. Tüccar kendi tezgâhının önünde
const NPC_SPOT = { merchant: [5.6, -0.9, -0.6], child: [3.6, 1.2, -0.4] };
const npcs = () => [{ id: 'merchant', name: 'Tüccar Halvor', act: 'tuccar', npc: true }, ...(childHere() ? [{ id: 'child', name: 'Küçük Bran', act: 'npcChild', npc: true }] : [])];
// Krallar (VAHRAN): oyuncunun başkentinde kendi kralı durur. Kragmir'de Kral Volgar Demirdiş, Elentha'da Kral Edran.
// Şimdilik konuşma penceresi açar; kralların vereceği görevler sonra eklenecek (KING.quest boş).
export const KINGS = {
  ocak: { name: 'Kral Volgar Demirdiş', spot: [-5.6, 2.8, 0.7], cls: 'warrior', seed: 4101, color: '#c2321e',
    lines: ['Toprak, çekice boyun eğer. Bunu ocak başında öğrenir her Kragmir çocuğu.', 'Babam Ugrath o ovada yatıyor; dedem de, onun babası da. Üç yüz yıldır Vahran kanla sulanıyor.', 'Şamanım Yashka rünlerde bir el görüyor; ne ork eli ne insan eli, diyor. Kemikleri yaşlandı… belki de değil.', 'Şimdilik sana verecek bir işim yok, savaşçı. Örsünü bile, silahını hazır tut. Çağırdığımda gel.'] },
  sancak: { name: 'Kral Edran', spot: [-5.6, 2.8, 0.7], cls: 'warrior', seed: 4207, color: '#3d6fb6',
    lines: ['Derler ki kral, kılıcından çok verdiği söze güvenir. Kimi bunu övgü diye söyler, kimi yergi diye.', 'Savaşı kazanmak istemiyorum. Savaşı bitirmek istiyorum. Sarayda bu ikisinin aynı şey olmadığını bilen az.', 'Kız kardeşim Lira ile arşivde yarısı yanmış bir tutanak bulduk. Kızıl Ay gecesi… kül renkli yabancılar. Kimseye söyleme.', 'Şimdilik sana verecek bir işim yok. Hazır ol; güvenebileceğim birine ihtiyacım olacak.'] },
};
const kingOf = () => KINGS[S?.faction] || null;
const kingNpc = () => { const k = kingOf(); return k ? [{ id: 'king', name: k.name, act: 'npcKing', npc: true }] : []; };
const KING_SVG = (c, orc) => `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="8" fill="#1a1612"/><path d="M8 64c3-14 12-19 24-19s21 5 24 19z" fill="${c}"/>${orc ? '<path d="M18 26l-6-4 7 8zM46 26l6-4-7 8z" fill="#5e7a3e"/>' : ''}<ellipse cx="32" cy="30" rx="11" ry="13" fill="${orc ? '#6f8a4a' : '#e2bf98'}"/><path d="M20 20l4-9 4 6 4-8 4 8 4-6 4 9z" fill="${orc ? '#8a8f96' : '#e8c25a'}" stroke="${orc ? '#3a3c40' : '#7a5a14'}"/><path d="M26 28l4 1M38 28l-4 1" stroke="#1a1612" stroke-width="1.6"/><circle cx="27.5" cy="31" r="1.5" fill="${orc ? '#e8b030' : '#2a3a5a'}"/><circle cx="36.5" cy="31" r="1.5" fill="${orc ? '#e8b030' : '#2a3a5a'}"/>${orc ? '<path d="M26 38q6 3 12 0" stroke="#2a1a10" fill="none" stroke-width="1.8"/><path d="M27 38l1-4 1 4M35 38l1-4 1 4" fill="#e8e0cc"/><rect x="31" y="37" width="2.4" height="2.6" fill="#8a8f96"/>' : '<path d="M27 38q5 3 10 0" stroke="#5a2a1a" fill="none" stroke-width="1.6"/><path d="M25 40q7 6 14 0" stroke="#8a6a3a" fill="none" stroke-width="2"/>'}</svg>`;
ACT.npcKing = async () => { const k = kingOf(); if (!k) return; // 23 Kas (C8): görsel roman diyaloğu, GPT G4 yarım boy portre
  const { diyalog } = await import('./ui-diyalog.js'), orc = S.faction === 'ocak';
  diyalog({ kim: orc ? 'volgar' : 'edran', ad: k.name, unvan: orc ? 'Kragmir Kralı' : 'Elentha Kralı', halk: orc ? 'ocak' : 'sancak', satirlar: k.lines, svg: KING_SVG(k.color, orc), son: [{ t: 'Destan', a: 'gateDestan' }, { t: 'Emrindeyim', a: 'closeModal', ana: true }] }); };
// Klan haritası: binalar klan penceresinin sekmelerini açar (ui-klan.js ACT.clan({ tab }))
// REV04 (10.12 kullanıcı kararı): Klan Obası'nda 8 etkileşim noktası (eski 10). Klan Salonu Karargâh noktasında, Hisar Oba Avı noktasında
// alt seçim oldu (klanMenu); klan penceresinin sekmeleri (ui-klan.js) aynen durur, hiçbir sekme/ACT silinmedi.
const KLAN_ALT = { k_hq: ['Karargâh ve Salon', [['Karargâh', 'hq', 'Klan yönetimi ve katkı'], ['Klan Salonu', 'genel', 'Genel durum ve üyeler']]],
  k_av: ['Oba Avı ve Hisar', [['Oba Avı', 'av', 'Klan bossu'], ['Hisar', 'hisar', 'Hisar savunması ve kuşatma']]] };
const KLAN = [{ id: 'gate', name: 'Kapı', act: 'gateMenu' }, { id: 'portal', name: 'Işınlanma Kapısı', act: 'portalMenu', cls: 'portal' }, { id: 'k_hq', name: 'Karargâh ve Salon', act: 'klanMenu' },
  { id: 'k_gorev', name: 'Görev Panosu', tab: 'gorev' }, { id: 'k_dukkan', name: 'Klan Dükkânı', tab: 'dukkan' }, { id: 'k_sancak', name: 'Sancak Direği', tab: 'sancak' },
  { id: 'k_av', name: 'Oba Avı ve Hisar', act: 'klanMenu' }, { id: 'k_hazine', name: 'Klan Hazinesi', tab: 'hazine' }].map(b => b.tab ? { ...b, act: 'klanTab' } : b);
hooks.placeName = () => PLACE.cur === 'carsi' ? 'Yemin Pazarı' : PLACE.cur === 'klan' ? 'Klan toprağı' : (CAPITAL[S.faction] || GAME.hub); // sonuç ekranının dönüş düğmesi (en son bulunulan yer)
const blds = () => (PLACE.cur === 'carsi' ? [...(hub2dOn() ? CARSI2 : CARSI), ...npcs()] : PLACE.cur === 'klan' ? KLAN : SEHIR2 && hub2dOn() ? [...BUILDINGS2, PORTAL, { id: 'karaborsa', name: 'Karaborsa', act: 'karaborsa' }, ...kingNpc()] : [...BUILDINGS, ...(hub2dOn() ? [PORTAL, { id: 'karaborsa', name: 'Karaborsa', act: 'karaborsa' }, { id: 'arena', name: 'Savaş Çadırı', act: 'savas' }] : []), ...kingNpc()]); // P28: sehir2 başkentinde BUILDINGS2 // 2B başkentte Karaborsa da var (Aşama 3; işlev Çarşı'dakiyle aynı)
// Etiketin ekran noktası: 2B başkentte resim koordinatından, 3B'de sahne izdüşümünden
const posOf = id => active2d() ? pos2d(id) : (anchors[id] ? project(anchors[id]) : null);
// REV04 alt seçim penceresi (Kapı penceresinin kalıbı): [başlık, [[ad, eylem, açıklama, veri?, kilit notu?]]]
const altSecim = (baslik, sec) => routePanel(esc(baslik),
  sec.map(([t, a, sub, veri, kilit]) => routeCard(a, esc(t), esc(kilit || sub),
    kilit ? 'Kilitli' : 'Aç', veri ? `data-id="${esc(veri)}"` : '', !!kilit)), 'altsecim');
const altAc = a => { closeModal(); ACT[a]?.(); };
ACT.tezgahMenu = () => altSecim('Tezgâhlar', [['Silah ve Kalkan', 'altTcWeapons', 'Silah Ustası Demirhan'], ['Zırh', 'altTcArmors', 'Zırhçı Korhan'], ['Takı', 'altTcJewels', 'Mücevherci Selin'], ['Sarf ve Malzeme', 'altTcMats', 'İksir, erzak ve malzeme']]);
ACT.altTcWeapons = () => altAc('tcWeapons'); ACT.altTcArmors = () => altAc('tcArmors'); ACT.altTcJewels = () => altAc('tcJewels'); ACT.altTcMats = () => altAc('tcMats');
ACT.pazarMenu = () => altSecim('Pazar ve İskele', [['Pazar', 'altPazar', 'Oyuncu ilanları', '', locked('market') ? `Seviye ${UNLOCK.market} olunca açılır` : ''], ['Balık Tut', 'altBalik', 'Şelalenin dibindeki iskele']]);
ACT.altPazar = () => altAc('pazar'); ACT.altBalik = () => altAc('balik');
ACT.klanMenu = d => { const k = KLAN_ALT[d?.id || LAST_BLD]; if (!k) return ACT.clan({ tab: 'hq' }); altSecim(k[0], k[1].map(([t, tab, sub]) => [t, 'altKlanTab', sub, tab])); };
ACT.altKlanTab = d => { closeModal(); ACT.clan({ tab: d?.id || 'hq' }); };
ACT.klanTab = d => { const b = KLAN.find(x => x.id === (d?.id || LAST_BLD)); ACT.clan({ tab: b?.tab || 'hq' }); };
let LAST_BLD = null;
ACT.goKlan = () => { if (!S.clan) return ACT.clanhq(); if (PLACE.cur === 'klan') return showHub(); portalFlash(); PLACE.cur = 'klan'; document.documentElement.dataset.place = 'klan'; showHub(); toast(`Klan toprağı: ${S.clanTag?.n || 'klanının'} binaları.`); };
export const placeNow = () => PLACE.cur;
ACT.goCarsi = () => { if (PLACE.cur !== 'carsi') ACT.travel(); else showHub(); };
// Geçiş: kısa bir geçit parıltısı (yalnızca görünüm; v13-hub.css .tp-flash)
const portalFlash = () => { const g = document.getElementById('game') || document.body, el = document.createElement('div'); el.className = 'tp-flash'; el.setAttribute('aria-hidden', 'true'); g.appendChild(el); setTimeout(() => el.remove(), 900); };
ACT.travel = () => { portalFlash(); PLACE.cur = PLACE.cur === 'carsi' ? 'capital' : 'carsi'; document.documentElement.dataset.place = PLACE.cur; showHub(); toast(PLACE.cur === 'carsi' ? 'Yemin Pazarı: iki ırkın buluştuğu tarafsız pazar kasabası.' : `${CAPITAL[S.faction] || GAME.hub}: ırkının başkenti.`); };
// Kapı (VAHRAN): her yerde ortadaki geçit; nereye gidileceği seçilir. CZ - PK'ya da buradan girilir (ayrı binası yok).
// Öğretici sürerken doğrudan sefere açılır (öğretici ipuçları 'Kapı'ya dokun' der).
// R009 · Gidilecek yerin kilidi ve konumu tek seçim kartında gösterilir.
const routeCard = (action, title, desc, enter, attrs = '', disabled = false) =>
  `<button class="route-card" data-a="${action}" ${attrs} ${disabled ? 'disabled' : ''}><b>${title}</b><small>${desc}</small><em>${enter}</em></button>`;
const routePanel = (title, cards, cls) => {
  clearToast();
  showModal(`<h2>${title}</h2>
    <div class="in"><div class="route-grid">${cards.join('')}</div></div>
    <button data-a="closeModal" class="route-close">Kapat</button>`, 'gatemenu route-select ' + cls);
};
ACT.gateMenu = () => {
  const here = PLACE.cur, cz = locked('arena');
  const opt = (a, ic, t, sub, off) => routeCard(a, t, sub, off ? 'Kilitli' : 'Aç', `data-art="${ic}"`, off);
  routePanel('Kapı · Savaş seçimi', [
    opt('gateGo', 'battle', 'Sefer', 'Bölgeler ve zindanlar'),
    opt('gateDestan', 'book', 'Destan', 'Tarihin Külleri: sekiz bölüm'),
    ...(hub2dOn() ? [] : [ // 2B haritalarda yer değiştirme ışınlanma kapısındadır (sur kapısı yalnız savaşa açılır)
    here !== 'capital' ? opt('gateCapital', 'gate', esc(CAPITAL[S.faction] || GAME.hub), 'Irkının başkenti') : '',
    here !== 'carsi' ? opt('gateCarsi', 'market', 'Yemin Pazarı', 'İki ırkın buluştuğu tarafsız pazar') : '',
    S.clan && here !== 'klan' ? opt('gateKlan', 'clan', 'Klan toprağı', 'Klanının binaları') : '']),
    opt('gateCz', 'arena', 'CZ - PK', cz ? lockNote('arena') : 'Meydan ve Şan Divanı', cz),
  ], 'route-gate');
};
ACT.gateGo = () => { closeModal(); ACT.gate(); };
ACT.portalMenu = () => {
  const here = ['klan', 'carsi'].includes(PLACE.cur) ? PLACE.cur : 'capital';
  const location = (id, action, title, desc, locked = false) => {
    const current = here === id;
    return routeCard(action, title, desc, current ? 'Mevcut konum' : locked ? 'Kilitli' : 'Işınlan',
      `data-pt="${id}"${current ? ' aria-current="location"' : ''}`, current || locked);
  };
  routePanel('Işınlanma Kapısı · Hedef', [
    location('capital', 'gateCapital', esc(CAPITAL[S.faction] || GAME.hub), SEHIR2 && hub2dOn() ? 'Örs, Kral, Han ve Ahır' : 'Örs, Kral ve Kapı'),
    location('carsi', 'gateCarsi', 'Yemin Pazarı', 'Silah, zırh, takı ve erzak tezgâhları'),
    location('klan', 'gateKlan', 'Klan Obası', S.clan ? esc(S.clanTag?.n || 'Klanının otağı') : 'Bir klana katılınca açılır', !S.clan)
  ], 'portalm');
};
// Çarşı tezgâhları (yalnız yönlendirme: Tüccar'ın rafı ya da Pazar'ın süzgeci seçili açılır)
ACT.tcWeapons = () => ACT.tuccarSub?.('weapons'); ACT.tcArmors = () => ACT.tuccarSub?.('armors'); ACT.tcMats = () => ACT.tuccarSub?.('mats');
ACT.pzTaki = () => ACT.marketKindOpen?.('jewel');
ACT.tcJewels = () => ACT.tuccarSub?.('jewels'); // 24 Kas: Çarşı'daki Takı etiketi ve Lira figürü Takı dükkânını (npcTaki) açar; öğreticide ilk alım Halvor'da kalır
ACT.gateDestan = () => { closeModal(); ACT.destan(); };
ACT.gateCapital = () => { closeModal(); ACT.goCapital(); };
ACT.gateCarsi = () => { closeModal(); ACT.goCarsi(); };
ACT.gateKlan = () => { closeModal(); ACT.goKlan(); };
ACT.gateCz = () => {
  if (locked('arena')) return toast(`CZ - PK: ${lockNote('arena')}`);
  routePanel('CZ - PK · Meydan', [
    routeCard('czArena', 'Meydan', 'Rakipler, savunma ve rövanş', 'Rakip seç'),
    routeCard('czHall', 'Şan Divanı', locked('hall') ? esc(lockNote('hall')) : 'Kalıcı özellik güçlendirmeleri', locked('hall') ? 'Kilitli' : 'Divanı aç', '', locked('hall')),
    routeCard('czMarket', 'Meydan Marketi', 'Şan ile alınabilen günlük ürünler', 'Marketi aç')
  ], 'route-cz');
};
ACT.goCapital = () => { if (PLACE.cur === 'carsi') return ACT.travel(); if (PLACE.cur === 'klan') { portalFlash(); PLACE.cur = 'capital'; document.documentElement.dataset.place = 'capital'; showHub(); toast(`${CAPITAL[S.faction] || GAME.hub}: ırkının başkenti.`); } };

// Taraf havası: arayüz kabuğu kök öznitelikle (html[data-faction]) renklenir; 3B sahne ensureEnv'e verilen havayla kurulur.
// Hesap varken oyuncunun tarafı geçerlidir; açılış ekranında dokunulan taraf önizlenir.
const setMood = f => { const r = document.documentElement; if (f) { if (r.dataset.faction !== f) r.dataset.faction = f; } else delete r.dataset.faction; };
onState(s => { if (s) setMood(s.faction); });

// ---------- Hesap açılışı ----------
// Karakter oluşturma ve seçme ui-karakter.js'tedir (sürüm 12). Eski ad: showCreate.
export const showCreate = () => ACT.charCreate();

// ---------- Vahran Sınırı ----------
let hudTimer = null, anchors = {};
// Kadraj: yatay görüş açısı sabittir (binalar her ekran oranında aynı yatay konuma düşer); sahne, sol sütuna yer
// açmak için biraz sağa alınır. Dikeyde, Karargâh etiketinden meydanın ön kenarına kadar olan blok kaynak çubuğu
// ile alt çubuk arasına ortalanır; sığmıyorsa üste yaslanır (meydanın önü alt çubuğun arkasında kalır).
const HUB_FOV = 79, HUB_X = -0.07, FRONT = { x: 0, y: 0, z: 5.6 };
let fitY = -0.02;
// Omuz üstü kadraj (19 Kas, kullanıcının referansı): kamera karakterin arkasında, kapıya ve kale duvarına bakar
const HUB_CAM = [0.6, 7, 14.8], HUB_LOOK = [0, 2.2, -4];
function drawMm() {
  const cv = hud.querySelector('.mm-cv'); if (!cv) return;
  const pts = Object.entries(anchors).filter(([id]) => id !== 'me').map(([id, v]) => ({ id, x: v.x, z: v.z }));
  drawMinimap(cv, pts, { x: HERO_SPOT[0][0], z: HERO_SPOT[0][1] }, PLACE.cur === 'carsi' ? 'orta' : S.faction);
}
function fitHub() {
  const top0 = PLACE.cur === 'carsi' ? 'monument' : PLACE.cur === 'klan' ? 'k_hq' : 'clanhq';
  const el = hud.querySelector(`.blabel[data-id="${top0}"]`), res = hud.querySelector('.res'), dock = hud.querySelector('.dock');
  if (!el || !res || !dock) return;
  const top = project(anchors[top0]).y - el.offsetHeight, bottom = project(FRONT).y;
  const a = res.offsetTop + 32, b = dock.offsetTop - 6, want = a + Math.max(0, (b - a - (bottom - top)) / 2);
  if (Math.abs(top - want) > 2) { fitY = Math.max(-0.25, Math.min(0.25, fitY + (want - top) / view.h)); setShift(HUB_X, fitY); }
}
// Bina etiketleri binanın ekrandaki yerine konur; bir arayüz parçasının (sohbet kutusu, şeritler, kaynak çubuğu) ya da
// başka bir etiketin üstüne düşen etiket en kısa yoldan kenara itilir. Plan birkaç karede bir yapılır, itme yumuşakça uygulanır.
const NUDGE_UI = ['.pcard', '.premrow', '.lrail', '.krail', '.res', '.wclock', '.wterr', '.dock', '.mmap', '.hotbar', '.qtrk', '.expbar', '.wsrv', '.dev', '.savas2d', '.rrail'], NUDGE_GAP = 3, NUDGE_MAX = 140; // 21 Kas: sunucu rozeti, deneme şeridi, İlk Alım, Savaş düğmesi de korunur
let nudges = {};
function planNudges() {
  if (sehir2Aktif()) { nudges = {}; return; } // sehir2: etiketler referans yerinde kalır (itme yok)
  const rot = document.documentElement.classList.contains('rot'), iw = innerWidth;
  const box = e => { const r = e.getBoundingClientRect(); return rot ? [r.top, iw - r.right, r.bottom, iw - r.left] : [r.left, r.top, r.right, r.bottom]; };
  const ui = [...NUDGE_UI.map(q => hud.querySelector(q)), chatbar].filter(e => e && !e.hidden && e.getClientRects().length).map(box);
  const L = [...hud.querySelectorAll('.blabel')].filter(el => posOf(el.dataset.id)).map(el => { const q = posOf(el.dataset.id), w = el.offsetWidth, h = el.offsetHeight; return { id: el.dataset.id, r: [q.x - w / 2, q.y - h, q.x + w / 2, q.y], dx: 0, dy: 0 }; });
  const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  const move = (l, dx, dy) => { l.dx += dx; l.dy += dy; l.r = [l.r[0] + dx, l.r[1] + dy, l.r[2] + dx, l.r[3] + dy]; };
  const fits = (l, dx, dy) => l.r[0] + dx >= 2 && l.r[1] + dy >= 2 && l.r[2] + dx <= view.w - 2 && l.r[3] + dy <= view.h - 2 && Math.abs(l.dx + dx) <= NUDGE_MAX && Math.abs(l.dy + dy) <= NUDGE_MAX;
  for (const l of L) for (let pass = 0; pass < 3; pass++) for (const u of ui) { // bir parçadan kaçan etiket komşusuna girebilir: birkaç tur
    if (!hit(l.r, u)) continue;
    const way = [[u[0] - l.r[2] - NUDGE_GAP, 0], [u[2] - l.r[0] + NUDGE_GAP, 0], [0, u[1] - l.r[3] - NUDGE_GAP], [0, u[3] - l.r[1] + NUDGE_GAP]].filter(d => fits(l, d[0], d[1])).sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]))[0];
    if (way) move(l, way[0], way[1]);
  }
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j];
    if (!hit(a.r, b.r)) continue;
    const ox = Math.min(a.r[2], b.r[2]) - Math.max(a.r[0], b.r[0]), oy = Math.min(a.r[3], b.r[3]) - Math.max(a.r[1], b.r[1]);
    const v = oy <= ox, k = v ? 1 : 0, d = (v ? oy : ox) / 2 + NUDGE_GAP / 2, first = a.r[k] <= b.r[k] ? a : b, second = first === a ? b : a;
    const d1 = v ? [0, -d] : [-d, 0], d2 = v ? [0, d] : [d, 0];
    if (fits(first, d1[0], d1[1])) move(first, d1[0], d1[1]);
    if (fits(second, d2[0], d2[1])) move(second, d2[0], d2[1]);
  }
  for (const l of L) { const n = nudges[l.id] || (nudges[l.id] = { x: 0, y: 0, tx: 0, ty: 0 }); n.tx = l.dx; n.ty = l.dy; }
}
/** V51 HUD V2.1 (css/v51-hud21.css): bina levhalarının yeri. Levha binanın noktasında kalır; yalnız gerekirse en kısa yoldan kaydırılır:
 *  üst şeridin altına, ekranın içine, sol rayın sağına; yan yana iki levha birbirinden yatayda ayrılır (en çok 48 px).
 *  Sonuç el._h21 = [x, y] (levha merkezi, binanın noktası gibi). Şerit yoksa (HUD V2.1 kapalı) hiçbir şey yapmaz ve false döner. */
// B3 T7 (ortak, G5 isteği): Kragmir başkentinde Kader Çarkı binası sağ üst köşede, saat/hava/sunucu çipinin hemen altında; çip binayı
// kısmen örtüyordu. Yalnız orada çip Premium düğmesinin altına (sol üst, aynı sol hiza) taşınır: yer düzen ölçüsünden (offset*, dönmüş
// kipte de doğru) hesaplanır ve translate ile uygulanır (yerleşim akışı değişmez; levha kaçınması ölçülen kutuyu kullanır). Başka yerde sıfır.
function hvYer(s2) {
  const hv = s2.querySelector(':scope > .s2-res > .s2-hv'), pr = s2.querySelector(':scope > .s2-prem'); if (!hv) return;
  const sol = !!pr && PLACE.cur === 'capital' && S.faction === 'ocak' && document.documentElement.classList.contains('h21');
  hv.classList.toggle('s2-hv-sol', sol);
  if (!sol) { if (hv.style.translate) hv.style.translate = ''; return; }
  const yer = e => { let x = 0, y = 0; for (let n = e; n && n !== s2; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x, y]; };
  const [hx, hy] = yer(hv), [px, py] = yer(pr), t = `${Math.round(px - hx)}px ${Math.round(py + pr.offsetHeight + 2 - hy)}px`;
  if (hv.style.translate !== t) hv.style.translate = t;
}
function h21Yerlesim() {
  const s2 = hud.querySelector('.s2hud'), st = getComputedStyle(hud, '::before');
  if (s2) hvYer(s2);
  const L = [...hud.querySelectorAll('#blabels .blabel.s2y')].filter(el => el.getClientRects().length && posOf(el.dataset.id));
  if (!s2 || !L.length || !document.documentElement.classList.contains('h21') || getComputedStyle(s2).display === 'none' || st.content === 'none') { for (const el of L) el._h21 = null; return false; }
  const W = hud.clientWidth, ph = parseFloat(getComputedStyle(L[0], '::before').height) || 24, top = (parseFloat(st.height) || 0) + ph / 2 + 3, MAX = 48, GAP = 4;
  // V51 B3 dikey (412×915): döndürülmüş kipte (html.rot) ekran kutuları mantıksal yatay eksene çevrilir (planNudges ile aynı);
  // çevrilmezse levhalar ekranın altına (y≈850–990) itilip kayboluyordu. Yatayda kutu olduğu gibi kullanılır.
  const R = e => { const r = e.getBoundingClientRect(), iw = innerWidth; return view.rot ? { left: r.top, top: iw - r.right, right: r.bottom, bottom: iw - r.left, width: r.height, height: r.width } : r; };
  const keep = [...hud.querySelectorAll('.s2hud > .s2-lr')].filter(e => e.getClientRects().length).map(R);
  const it = L.map(el => { const p = posOf(el.dataset.id); return { el, w: el.offsetWidth, x0: p.x, x: p.x, y: Math.max(p.y, top) }; });
  const sinir = t => { t.x = Math.min(Math.max(t.x, t.x0 - MAX, t.w / 2 + GAP), t.x0 + MAX, W - t.w / 2 - GAP);
    for (const k of keep) if (t.y + ph / 2 > k.top && t.y - ph / 2 < k.bottom && t.x - t.w / 2 < k.right + GAP) t.x = k.right + GAP + t.w / 2; };
  // B3: sağ üst kaynak/saat/sunucu kutularının altında kalan levha (Klan Obası "Hisar") kutuların altına iner
  const resEl = hud.querySelector('.s2hud > .s2-res'), res = resEl && R(resEl);
  if (res && res.width) for (const t of it) if (t.x + t.w / 2 > res.left - GAP && t.y - ph / 2 < res.bottom + GAP) t.y = res.bottom + GAP + ph / 2;
  // B3 tur 3: dokunma kutusu (levha düğmesi, 44 px; levha ortası = t.y) saat/sunucu kutularına ve sohbet sekmelerine binmesin; komşu levhalar
  // görünür levha (ph) değil dokunma kutusu yüksekliği (HH) kadar ayrılır: yatay itme pahalıysa dikeyde az aralanır
  const kr = s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length).map(R).filter(k => k.width && k.height);
  const HH = Math.max(ph + 2, ...L.map(el => el.offsetHeight + 1)), ust = kr('#hud > .s2hud :is(.s2-caps > *, .s2-hv > *, .s2-prem)'), sohbet = kr('#chatbar :is(.cb-tabs > button, .cb-msgs)');
  const kutu = t => { for (const k of ust) if (t.x + t.w / 2 > k.left && t.x - t.w / 2 < k.right && t.y - HH / 2 < k.bottom && t.y > k.top) t.y = k.bottom + HH / 2;
    for (const k of sohbet) if (t.x + t.w / 2 > k.left && t.x - t.w / 2 < k.right && t.y + HH / 2 > k.top && t.y < k.bottom) t.y = k.top - HH / 2; };
  it.forEach(sinir); it.forEach(kutu);
  for (let tur = 0; tur < 12; tur++) { it.sort((a, b) => a.x - b.x);
    for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) { const a = it[i], b = it[j];
      const ovy = HH - Math.abs(a.y - b.y); if (ovy <= 0) continue; const ov = a.x + a.w / 2 + GAP - (b.x - b.w / 2); if (ov <= 0) continue;
      if (ovy < ov || (ph + 2 <= Math.abs(a.y - b.y))) { const [u, d] = a.y <= b.y ? [a, b] : [b, a]; u.y -= ovy / 2 + .5; d.y += ovy / 2 + .5; if (u.y < top) { d.y += top - u.y; u.y = top; } }
      else { a.x -= ov / 2; b.x += ov / 2; sinir(a); sinir(b); } }
    it.forEach(kutu); }
  for (const t of it) t.el._h21 = [t.x, t.y];
  return true;
}
// Karakter portalın önünde durur
const HERO_SPOT = [[0, 2.8]]; // 19 Kas: kapının önünde ortada, biraz ileride (sohbet kutusu sola uzadı)
export function showHub() {
  if (hooks.orman?.()) return; // açılış ormanı (orman.js): öğreticinin ilk görevi bitene dek ana üs yerine orman kurulur
  closeWin(true); hideBattleUI(); closeModal();
  clearScene(); if (!hub2dOn()) ensureEnv('hub', S.faction); setMood(S.faction); // 2B başkentte 3B ortam kurulmaz
  if (S.battle) run('battle.abandon', { id: S.battle.id }); // sonucu gönderilemeyen savaş kaydı açık kalmasın
  if (PLACE.cur === 'klan' && !S.clan) { PLACE.cur = 'capital'; document.documentElement.dataset.place = 'capital'; } // klandan çıkınca
  const carsi = PLACE.cur === 'carsi', klan = PLACE.cur === 'klan';
  if (hub2dOn()) { // 22 Kas: klan toprağı da 2B (GPT Klan Otağı haritası) // 20 Kas Aşama 3: 2B başkent (21 Kas: Yemin Pazarı da 2B) — şehir resmi + dokunma alanları; 3B sahne çizilmez (pil)
    hideTown(); anchors = {}; show2d(carsi ? 'carsi' : klan ? 'klan-' + (S.faction === 'ocak' ? 'ocak' : 'sancak') : S.faction); RENDER.off = true; nudges = {};
    let f2 = 0, h21 = false;
    setUpdater(() => {
      if (++f2 > 1 && f2 % 6 === 2) { planNudges(); h21 = h21Yerlesim(); }
      for (const el of hud.querySelectorAll('.blabel')) {
        const k11c = K11() && !carsi && !klan, p = posOf(el.dataset.id), n = k11c ? null : nudges[el.dataset.id]; // v11 başkenti: etiket sahne noktasına kilitli (itme/sıkıştırma yok), merkezden tutunur
        if (!p) { if (el.style.display !== 'none') el.style.display = 'none'; continue; }
        if (el.style.display === 'none') el.style.display = '';
        if (n) { n.x += (n.tx - n.x) * 0.5; n.y += (n.ty - n.y) * 0.5; }
        let [x, y] = h21 && el._h21 ? el._h21 : [p.x, p.y]; // V51 HUD V2.1: levha şeridin altında, ekranın içinde, raydan ve komşusundan ayrık (h21Yerlesim)
        if (k11c) { if (el._hw == null || f2 % 30 === 2) el._hw = el.offsetWidth / 2; if (el._hw && el._hw * 2 < view.w - 8) x = Math.min(Math.max(x, el._hw + 4), view.w - el._hw - 4); } // geniş olmayan ekranlarda (4:3, 16:10) kenar etiketi ekran dışına taşmasın; 16:9 ve daha geniş telefonda değişmez
        // Kısa ekranda sohbetin üst sınırı anıtın dokunma alanını kesebilir.
        if (k11c && el.dataset.id === 'zaferAniti' && el._hw && !chatbar.hidden &&
            x - el._hw < Math.max(182, view.w * .239) + view.w * .0052 + 2) {
          y = Math.min(y, view.h * .9947 - Math.max(88, view.w * .0956) - 24);
        }
        const tf = `translate(${Math.round((x + (n ? n.x : 0)) * 2) / 2}px, ${Math.round((y + (n ? n.y : 0)) * 2) / 2}px) translate(-50%,${k11c ? '-50%' : '-100%'})`;
        if (el._tf !== tf) { el._tf = tf; el.style.transform = tf; }
      }
    });
    hud.hidden = false; renderHud(); showChatBar();
    clearInterval(hudTimer); hudTimer = setInterval(() => { if (!hud.hidden) renderEnergy(); }, 1000);
    return;
  }
  anchors = showTown(blds().filter(b => !b.npc).map(b => b.id), carsi ? 'orta' : S.faction, S.clan ? S.clanTag?.b : null, carsi ? CARSI_SPOT : klan ? KLAN_SPOT : null); setHfov(HUB_FOV); setShift(HUB_X, fitY);
  if (carsi) for (const n of npcs()) { // tüccar: kaftanlı yetişkin · çocuk: küçük boylu; ikisi de silahsız, yalnızca görünüm
    const [x, z, f] = NPC_SPOT[n.id], u = botParty(n.id === 'child' ? 77 : 55, 10, 0.3, 'sancak').units[0], L = unitLook(u);
    const k = n.id === 'child' ? 0.6 : 1.05;
    spawn({ ...u, look: { ...L.look, scale: k, weapon: 'none', shield: false, helmet: n.id === 'child' ? 'none' : 'hood' }, model: { ...L.model, weapon: 'none', shield: false, hero: false } }, x, z, f);
    anchors[n.id] = new THREE.Vector3(x, 0.4 + 2.5 * k, z);
  }
  if (!carsi && !klan && kingOf()) { // kral: tarafının savaşçısı, iri ve taçlı görünüm (yalnızca görünüm; konuşma ACT.npcKing)
    const k = kingOf(), [x, z, f] = k.spot, u = botParty(k.seed, 80, 0.9, S.faction).units[0], L = unitLook(u);
    spawn({ ...u, look: { ...L.look, scale: 1.25 }, model: { ...L.model, hero: false } }, x, z, f);
    anchors.king = new THREE.Vector3(x, 0.4 + 2.5 * 1.25, z);
  }
  partyUnits(S).slice(0, 1).forEach((u, i) => { spawn({ ...u, ...unitLook(u) }, HERO_SPOT[i][0], HERO_SPOT[i][1], Math.PI); }); // karakter: sırtı kameraya, yüzü kapıya (19 Kas omuz üstü kadraj)
  if (!carsi && !klan && anchors.wheel) anchors.wheel = anchors.wheel.clone().setY(1.6); // omuz üstü kadrajda çark etiketi sağ üst panellerin altına düşsün
  anchors.me = new THREE.Vector3(HERO_SPOT[0][0], 3.25, HERO_SPOT[0][1]);
  if (carsi) { // Yemin Pazarı'nda iki ırktan gezginler tezgâhların önünde durur (yalnızca görünüm)
    const spots = [[-5.2, 1.8, 0.6], [-4.6, -2.4, 0.9], [6.8, 2.2, -0.6], [9.6, 0.4, -0.9]];
    ['sancak', 'sancak', 'ocak', 'ocak'].forEach((f, i) => { const u = botParty(900 + i * 37 + (S.lvl | 0), Math.max(5, S.lvl), 0.5, f).units[0]; spawn({ ...u, ...unitLook(u) }, spots[i][0], spots[i][1], spots[i][2]); });
  }
  let next = 2, frame = 0;
  nudges = {};
  setUpdater((dt, t) => {
    camRig.pos.set(HUB_CAM[0] + Math.sin(t * 0.12) * 0.35, HUB_CAM[1], HUB_CAM[2]); camRig.look.set(HUB_LOOK[0], HUB_LOOK[1], HUB_LOOK[2]);
    updateTown(dt, t);
    if (++frame > 2 && frame % 20 === 3) planNudges();
    if (mmDirty || frame % 45 === 0) { mmDirty = false; drawMm(); }
    for (const el of hud.querySelectorAll('.blabel')) {
      if (!anchors[el.dataset.id]) { if (el.style.display !== 'none') el.style.display = 'none'; continue; } // sahnesi henüz kurulmamış NPC etiketi (öğretici adımı değişti; ui-ogretici yeniden kurar)
      const p = project(anchors[el.dataset.id]), n = nudges[el.dataset.id];
      if (n) { n.x += (n.tx - n.x) * 0.3; n.y += (n.ty - n.y) * 0.3; }
      // yarım piksele yuvarlanır ve yalnızca değişince yazılır: her karede stil yazmak sürekli stil hesabı demektir
      const tf = `translate(${Math.round((p.x + (n ? n.x : 0)) * 2) / 2}px, ${Math.round((p.y + (n ? n.y : 0)) * 2) / 2}px) translate(-50%,-100%)`;
      if (el._tf !== tf) { el._tf = tf; el.style.transform = tf; }
    }
    next -= dt;
    if (next < 0 && world.actors.length) { next = 2.5 + Math.random() * 2; const c = world.actors[Math.floor(Math.random() * world.actors.length)].char; Math.random() < 0.5 ? c.swing() : c.cheer(); }
  });
  hud.hidden = false; renderHud(); showChatBar();
  clearInterval(hudTimer); hudTimer = setInterval(() => { if (!hud.hidden) renderEnergy(); }, 1000);
}
ACT.hub = showHub;
function renderEnergy() {
  const el = $('#enr');
  const { e, left } = energyNow();
  const h = `<b>${e}/${ENERGY.max}</b>${left ? `<small>${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}</small>` : ''}`;
  if (el && el._h !== h) { el._h = h; el.innerHTML = h; }
  for (const x of hud.querySelectorAll('.s2-enr')) x.textContent = `${e}/${ENERGY.max}`; // 23 Kas: yeni ana ekran kapsülü
  if (P23() || SEHIR2) p23Tick();
}
const freePoints = () => partyIds(S).reduce((a, c) => a + statPointsFree(S, c) + skillPointsFree(S, c), 0); // karakterin dağıtılmamış puanı
const questReady = () => QUESTS.filter(q => questProgress(S, q) >= q.need && !S.daily.qdone[q.id]).length + (S.daily.gift ? 0 : 1) + (dailyBonusReady(S) ? 1 : 0) + mqReady(S);
function buildingBadge(id) {
  if (id === 'mine' && !locked('mine')) return mineStock(S, now()) >= mineRate(S, now()) * 2;
  return false;
}
// ---------- P23 ana ekran (html.p23; ?p23=0 eski görünüme döner) ----------
const P23 = () => document.documentElement.classList.contains('p23');
let p23Css = false;
/** Gömülü görselleri --p23-<ad> CSS değişkeni olarak bir kez yazar (css/p23-anaekran.css kullanır). */
function p23Images() {
  if (p23Css) return; p23Css = true;
  const st = document.createElement('style'); st.id = 'p23-img';
  st.textContent = ':root{' + Object.entries(P23IMG).map(([k, v]) => `--p23-${k}:url(data:image/webp;base64,${v})`).join(';') + '}';
  document.head.appendChild(st);
}
// B3 G5 (V15-03): oyuncunun kendi sınıf/cinsiyet portresi (v15-portre-<halk>; 640×854). Oyuncu profil fotoğrafı olarak başka bir yüz
// seçtiyse o kalır. Kragmir'de iki portre bilerek yok (büyücü erkek, şifacı kadın): v15Url '' döner → mevcut portre kalır.
const V15_SINIF = { warrior: 'savasci', mage: 'buyucu', priest: 'sifaci', rogue: 'suikastci' };
function v15Portre() {
  if (!S) return '';
  const c = S.char?.cls || clsOf(S, mainId(S)), av = String(S.avatar || '').split(':'), k = V15_SINIF[c];
  if (!k || (S.avatar && !(av[0] === 'h' && av[1] === c))) return '';
  const portre = heroBust(S.faction,c,(S.char?.look?.gender ?? S.char?.gender)==='f'?'f':'m');
  if (portre) return portre;
  const u = v15Url(`portre-${k}-${(S.char?.look?.gender ?? S.char?.gender) === 'f' ? 'kadin' : 'erkek'}`);
  if (!u) v15Yukle('portre'); // inince 'dd-v15' → HUD yeniden çizilir (aşağıda); ikinci çağrı olay yaymaz
  return u;
}
const v15PortreImg = (cls = 'v15por') => { const u = v15Portre(); return u ? `<img class="${cls}" src="${u}" alt="" draggable="false" decoding="async">` : ''; };
if (typeof window !== 'undefined') window.addEventListener('dd-v15', e => { if (/^portre-/.test(e.detail?.paket || '')) { try { hooks.hud(); } catch { /* HUD yok */ } } });
// B3 G5 (V15-14): HUD hava simgesi; açık havada gece evresinde ay (hava-gece), şafak/akşamda hava-safak
const v15Hava = (k, t) => k === 'rain' ? 'yagmur' : k === 'fog' ? 'sis' : k === 'wind' ? 'poyraz' : (p => p === 'night' ? 'gece' : p === 'day' ? 'gunes' : 'safak')(phaseOf(t));
// Hava kutusu: saat + hava adı + bonus/bedel; dokununca açıklama balonu (WEATHER[k].line) ve sonraki 6 saatlik dilimin tahmini
let hvOpen = false;
const HV_ICON = { clear: 'acik', rain: 'yagmur', fog: 'sis', wind: 'poyraz' };
function havaHtml(s2) {
  const t = now(), k = weatherAt(t), W = WEATHER[k], F = forecast(t), cur = F.find(f => f.now), nx = F.find(f => !f.now);
  const parts = k === 'clear' ? [] : String(W.short).split(' · ');
  const eff = k === 'clear' ? '<span class="n">Hava dingin · Etkisi yok</span>' : parts.map((x, i) => `<span class="${i ? 'c' : 'b'}">${esc(x)}</span>`).join('');
  const nxt = nx ? `Sonraki dilim (${clockOf(nx.from)}): ${WEATHER[nx.k].name}${nx.k === 'clear' ? ' · Etkisi yok' : ' · ' + WEATHER[nx.k].short}` : '';
  return `<button class="ph-main" data-a="p23Hava" aria-expanded="${hvOpen}"><i class="ph-ico" style="background-image:var(--v15-hava-${v15Hava(k, t)}, var(--p23-hava-${HV_ICON[k]}))"></i><span class="ph-t"><b>${clockOf(t)} · <span class="ph-wn">${esc(W.name)}</span></b><span class="ph-e">${eff}</span></span></button>
    ${hooks.avHud?.() || '<button class="ph-srv" data-a="server" title="Sunucu bilgileri">▾</button>'}
    <div class="ph-tip" role="tooltip"><b>${esc(W.name.toLocaleUpperCase('tr'))} · ${clockOf(cur.from)}–${clockOf(cur.to)}</b><span>${esc(W.line)}</span><em>${esc(nxt)}</em></div>`;
}
const havaBox = () => `<div class="p23-hv ${hvOpen ? 'open' : ''}">${havaHtml()}</div>`;
/** Saat ve hava değişince kutuyu tazeler (elemanı değiştirmez; açık balon kapanmaz). */
function p23Tick() {
  const sky = hud.querySelector('[data-a="realmWeather"]');
  if (sky) sky.textContent = WEATHER[weatherAt(now())].name;
  for (const el of hud.querySelectorAll('.p23-hv, .s2-hv')) {
    const h = el.classList.contains('k11-hv') ? k11Hava(el.classList.contains('k11-hvd')) : havaHtml(el.classList.contains('s2-hv')); if (el._h !== h) { el._h = h; el.innerHTML = h; }
    el.classList.toggle('open', hvOpen);
  }
}
ACT.p23Hava = () => { hvOpen = !hvOpen; p23Tick(); };
ACT.realmWeather = () => {
  const info = k11Hava(true);
  showModal('<h2>Hava Durumu · '+clockOf(now())+'</h2>'+info.slice(info.indexOf('<div')).replace('ph-tip k11-tip','in r-forecast'), 'realm-weather');
};
document.addEventListener('click', e => { if (hvOpen && !e.composedPath().some(n => n.classList?.contains('p23-hv') || n.classList?.contains('s2-hv'))) { hvOpen = false; p23Tick(); } }, true);

// Oyuncu kartının hemen altında üyelik şeridi: kademe ve kalan gün, yoksa çağrı
function premBar() {
  const t = myTier(), days = t ? Math.max(1, Math.ceil((S.premium.until - now()) / 86400000)) : 0;
  if (P23()) return `<div class="premrow p23prem"><button class="prem t${t}" data-a="premium"><i style="background-image:var(--p23-premium-simge)"></i><b>PREMİUM</b><small>${t ? `${days} gün kaldı` : 'Avantajları gör'}</small></button></div>`; // ödeme ilk sürümde kapalı ("Yakında"): Premium penceresi karşılar
  return `<div class="premrow"><button class="prem t${t}" data-a="premium"><i>${svg(t ? 'san' : 'gem')}</i><b>${t ? PREMIUM[t].name + ' Premium' : 'Premium'}</b><small>${t ? `${days} gün kaldı` : `+%${Math.round(PREMIUM.at(-1).xp * 100)} XP`}</small></button></div>`; // yanındaki bayraklı çip (.wterr, ui-dunya.js) bölge hâkimiyetidir: Diyar Haritası'nı açar. Premium'un geniş dokunma alanı (::after) çipin üstüne taşmasın diye v13-hub.css .prem'i konumlu yapar
}
// Görev izleyici (19 Kas, 2. sürüm): sol üstte, Premium şeridinin altında. Kapalıyken (varsayılan) yalnız ana görev satırı;
// açıkken geniş ve alçak bir pano: ana görev + iki sütunda günlük görevler + Tümünü gör. Durum dd_qtrk'ta saklanır.
let qOpen = (() => { try { return localStorage.getItem('dd_qtrk') === '1'; } catch { return false; } })();
// Ana görevin istediği iş (acik alanının ilk cümlesi): izleyicide görevin adı değil ne istediği yazar (kullanıcı 19 Kas)
const mqAsk = n => String(n.acik || n.ad).split(/[;.]/)[0].trim();
const qRow = (a, id, label, cur, need, rd, cls = '') => `<button class="qt-row ${cls} ${rd ? 'rdy' : ''}" data-a="${a}" data-id="${id}"><b>${esc(label)}</b><em>${rd ? 'Al' : `${cur}/${need}`}</em><i style="width:${Math.min(100, 100 * cur / need)}%"></i></button>`;
function questBox() {
  if (!S.tut?.end) return '';
  const n = mqNextMain(S);
  const dq = QUESTS.filter(q => !S.daily.qdone?.[q.id]).map(q => ({ q, c: questProgress(S, q) })).sort((a, b) => (b.c >= b.q.need) - (a.c >= a.q.need) || b.c / b.q.need - a.c / a.q.need);
  const ready = dq.filter(x => x.c >= x.q.need).length;
  const main = n ? qRow('mqTrack', n.id, mqAsk(n), mqProg(S, n), n.need, mqState(S, n) === 'ready', 'main') : `<span class="qt-none">Ana sefer tamam</span>`;
  const tog = `<button class="qt-tog" data-a="qboxToggle" title="${qOpen ? 'Küçült' : 'Görevleri aç'}">${qOpen ? '−' : '+'}${!qOpen && ready ? `<span class="badge">${cap9(ready)}</span>` : ''}</button>`;
  return `<div class="qtrk ${qOpen ? 'open' : ''}"><div class="qt-hd" data-a="questLog">Görevler</div><div class="qt-top"><span class="qt-k"><i>${svg('quest')}</i>Ana görev</span>${main}${tog}</div>${qOpen ? `<div class="qt-grid">${dq.slice(0, 4).map(({ q, c }) => qRow(c >= q.need ? 'quests' : 'questGo', q.id, q.name, c, q.need, c >= q.need)).join('')}</div><button class="qt-all" data-a="questLog">Tümünü gör</button>` : ''}</div>`;
}
// görev izleyici sohbet kutusunun hemen üstünde durur: sohbetin yüksekliği CSS'e --chath olarak verilir
try { new ResizeObserver(() => document.documentElement.style.setProperty('--chath', `${chatbar.offsetHeight || 92}px`)).observe(chatbar); } catch {}
ACT.qboxToggle = () => { qOpen = !qOpen; try { localStorage.setItem('dd_qtrk', qOpen ? '1' : '0'); } catch {} renderHud(); };
// Savaş düğmesi: savaş kapılarını tek pencerede toplar
// P27 3.1: her kart tam boy sahne (img/p27/card_<k>.webp, css/p27-savas.css); kilitli kartta kilit rozeti
/** Savaş seçim modalını açar: Sefer, Hızlı Av, Meydan, Şan Divanı (Meydan/Şan Divanı arena kilidine bağlı). */
ACT.savas = () => {
  const cz = locked('arena');
  const opt = (a, k, t, sub, off) => `<button class="sv-opt sv-${k} ${off ? 'off' : ''}" data-a="${a}" ${off ? 'disabled' : ''}><span><b>${t}</b><small>${sub}</small></span>${off ? `<em class="sv-kilit" aria-label="Kilitli">${svg('lock')}</em>` : ''}</button>`;
  showModal(`<h2>Savaş</h2><div class="in"><div class="sv-grid">${[
    opt('svGo', 'sefer', 'Sefer', 'Bölgeler, bosslar ve zindanlar'),
    opt('svQuick', 'hizli_av', 'Hızlı Av', 'Açık en yüksek bölümde tek savaş'),
    opt('svCz', 'meydan', 'Meydan', cz ? lockNote('arena') : 'Oyunculara karşı (PvP)', cz),
    opt('svDivan', 'san_divani', 'Şan Divanı', cz ? lockNote('arena') : 'CZ - PK ve rütbe', cz),
  ].join('')}</div></div>`, 'p27sv');
};
ACT.svGo = () => { closeModal(); ACT.gateGo(); };
ACT.svQuick = () => { closeModal(); ACT.quick(); };
ACT.svCz = () => { closeModal(); ACT.gate({ tab: 'pvp' }); };
ACT.svDivan = () => { closeModal(); ACT.czHall ? ACT.czHall() : ACT.czpk(); };
// Tümünü gör: alınmış bütün görevler (ana + günlük + haftalık + aylık) tek listede
ACT.questLog = () => {
  const tab = cur()?.title === 'Görevler' ? cur().tab : 'main';
  openWin({ title: 'Görev Defteri', scr: 'taskLog', back: 'logReturn', fromTab: tab, render: questLogHtml });
};
ACT.logReturn = () => ACT.quests({ tab: cur()?.fromTab || 'main' });
function questLogHtml() {
  const sec = (key, t, sub, rows) => `<section class="log-section" data-list-scroll="journal-${key}" aria-label="${t}">
    <h3>${t}<small>${sub}</small></h3>${rows.join('') || '<p class="log-empty">Bu bölümde açık görev yok.</p>'}</section>`;
  const row = (a, tab, id, name, cur, need, done, ask = '') => `<button class="log-row ${done ? 'done' : cur >= need ? 'rdy' : ''}" data-a="${a}" data-tab="${tab}" data-id="${id}"><b>${esc(name)}${ask ? `<small>${esc(ask)}</small>` : ''}</b><span class="log-progress" aria-hidden="true"><i style="width:${Math.min(100, 100 * cur / need)}%"></i></span><em>${done ? 'Alındı' : cur >= need ? 'Ödül hazır' : `${fmt(cur)}/${fmt(need)}`}</em></button>`;
  const n = mqNextMain(S);
  const wd = S.weekly?.done || {}, md = S.monthly?.done || {};
  return `<div class="social-room log-index">${[
    sec('main', 'Ana görev', 'Hikâye sırasıyla', n ? [row('mqTrack', 'main', n.id, n.ad, mqProg(S, n), n.need, false, n.acik)] : []),
    sec('daily', 'Günlük', '00:00’da yenilenir', QUESTS.map(q => row('qlOpen', 'daily', q.id, q.name, questProgress(S, q), q.need, !!S.daily.qdone?.[q.id]))),
    sec('weekly', 'Haftalık', 'Pazartesi yenilenir', WEEKLY.filter(q => q.id !== 'daily').map(q => row('qlOpen', 'weekly', q.id, q.name, weeklyProgress(S, q), q.need, !!wd[q.id]))),
    sec('monthly', 'Aylık', 'Ayın 1’inde yenilenir', MONTHLY.filter(q => q.id !== 'daily').map(q => row('qlOpen', 'monthly', q.id, q.name, monthlyProgress(S, q), q.need, !!md[q.id]))),
  ].join('')}</div>`;
}
ACT.qlOpen = d => ACT.quests({ tab: d.tab, quest: d.id });
// Mini harita başlığı ve koordinatı (görsel: "Kragmir – Demirçukur (349, 611)"); koordinat yere göre sabit
const MAP_NAME = { ocak: 'Kragmir – Demirçukur', sancak: 'Elentha – Işık Meydanı' };
const mapTitle = () => PLACE.cur === 'carsi' ? 'Yemin Pazarı – Ortaçarşı' : PLACE.cur === 'klan' ? `Klan Toprağı – ${S.clanTag?.n || 'Karargâh'}` : MAP_NAME[S.faction] || capitalOf(S.faction);
const mapXY = () => PLACE.cur === 'carsi' ? [512, 498] : PLACE.cur === 'klan' ? [208, 377] : S.faction === 'ocak' ? [349, 611] : [664, 402];
let mmDirty = true;
ACT.hotbar = () => ACT.party({ tab: 'skill' });
// ---------- Yeni başkent ana ekranı (html.sehir2; ?sehir=0 ya da dd_sehir=0 kapatır) ----------
// Yalnızca ana başkent görünümünde (html[data-hub2d=ocak|sancak]) css/p23-anaekran.css gösterir; çarşı ve klan eski HUD'u korur.
const SEHIR2 = (() => { try { return new URLSearchParams(location.search).get('sehir') !== '0' && localStorage.getItem('dd_sehir') !== '0'; } catch { return true; } })();
if (SEHIR2) document.documentElement.classList.add('sehir2');
let s2Fac = '';
const S2_SPRITE = /^(g[1-4]|m[1-4]|bu|bs|cf|ce|cark)$/; // P28: başkentten kalkan canlı sprite/çark anahtarları (paket içinde kalır, CSS'e yazılmaz)
/** Irkın HUD parçalarını (WebP base64) --s2-<ad> CSS değişkeni olarak yazar; data-faction değişince yenilenir. */
async function s2Images() {
  if (!SEHIR2 || !document.documentElement.dataset.hub2d) return; // P28 yuk: paket yalnız başkentte (oluşturma ekranında öteki halkınki inmesin); mevcut karakterde main.js önden ısıtır
  const f = document.documentElement.dataset.faction === 'sancak' || (!document.documentElement.dataset.faction && S?.faction === 'sancak') ? 'sancak' : 'ocak';
  if (f === s2Fac) return; s2Fac = f;
  try {
    // V51 HUD V2.1: halkın parçaları (js/v51-hud21-<halk>.js — paketle.mjs v51-hud21-png.js'ten halk başına üretir, teslim baytları aynen) aynı stil bloğuna --h21-<ad> olarak yazılır; şehir paketiyle birlikte uygulanır (yarım giydirilmiş kare yok)
    // V51 HUD v11 (2737/2739): halkın parçaları js/v51-hud11-<halk>.js (tools/hud11/uret.py) → --k11-<ad>. Yüklenirse html.k11 konur ve HUD V2.1 (h21) devre dışı kalır; yüklenemezse V2.1 aynen çalışır.
    // Başlangıç yükü (ön denetim TECH-06): HUD V2.1 paketi (~750 KB) artık yalnız GEREKİNCE iner — v11 kapalıysa (?k11=0 / dd_k11='0') ya da v11 paketi
    // yüklenemediyse. Varsayılan yolda (v11) hiç istenmez; eskiden her başkent girişinde inip hemen devre dışı kalıyordu.
    const [m, k11] = await Promise.all([(f === 'sancak' ? import('./p23-sehir2-sancak.js') : import('./p23-sehir2-ocak.js')).then(x => x.default), k11On() ? (f === 'sancak' ? import('./v51-hud11-sancak.js') : import('./v51-hud11-ocak.js')).then(x => x.default).catch(() => null) : null]);
    const h21 = k11 ? null : await (f === 'sancak' ? import('./v51-hud21-sancak.js') : import('./v51-hud21-ocak.js')).then(x => x.default).catch(() => null);
    if (s2Fac !== f) return;
    let st = document.getElementById('s2-img'); if (!st) { st = document.createElement('style'); st.id = 's2-img'; document.head.appendChild(st); }
    const h21v = h21 ? Object.entries({ ...h21.ortak, ...h21[f] }).map(([k, v]) => `--h21-${k.replace(/_/g, '-')}:url(data:image/webp;base64,${v})`) : [];
    const k11v = k11 ? Object.entries(k11).map(([k, v]) => `--k11-${k}:url(data:image/webp;base64,${v})`) : [];
    st.textContent = 'html{' + Object.entries(m).filter(([k, v]) => typeof v === 'string' && k !== 'bg' && !S2_SPRITE.test(k)).map(([k, v]) => `--s2-${k.replace(/_/g, '-')}:url(data:image/webp;base64,${v})`).concat(`--s2-bg:url(${S2_BG[f]})`, h21v, k11v).join(';') + '}'; // P29: başkent sahnesi sahneler/ (Işınlanma menüsü kartı); canlı sprite anahtarları değişkene yazılmaz
    { const once = K11(); document.documentElement.classList.toggle('k11', !!k11); if (once !== K11()) queueMicrotask(() => hooks.hud?.()); }
    document.documentElement.classList.toggle('h21', !!h21 && !k11); // css/v51-hud21.css yalnız parçalar yüklüyse devreye girer (yoksa önceki şehir2 görünümü kalır)
  } catch { s2Fac = ''; }
}
if (SEHIR2) try { // --s2u: bir referans pikseli (1376x768 kompozisyon); yükseklikten, dar-uzun ekranda genişlikten
  const ro = () => { const w = hud.clientWidth, h = hud.clientHeight; if (w && h) { document.documentElement.style.setProperty('--s2u', Math.min(w / 1376, h / 768).toFixed(5) + 'px'); { const ku = Math.min(w / 1536, h / 864).toFixed(5); document.documentElement.style.setProperty('--ku', ku + 'px'); document.documentElement.style.setProperty('--kun', ku); } queueMicrotask(k11Olc); } };
  new ResizeObserver(ro).observe(hud); ro();
} catch {}
if (SEHIR2) { s2Images(); try { new MutationObserver(() => s2Images()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-faction', 'data-hub2d'] }); } catch {} }
/** Sayı rozeti sınırı (P26 D4): 9'dan büyük sayılar "9+" yazılır; sayı olmayan rozet ('!') aynen kalır. */
export const cap9 = n => (typeof n === 'number' && n > 9 ? '9+' : n);
/** Yeni ana ekran HUD'u: sol üst profil, sol 5 düğme, sağ üst kaynaklar, alt sohbet + EXP + 6 menü + SAVAŞ. */
function s2Html(u0, pts, qr) {
  const t = myTier(), days = t ? Math.max(1, Math.ceil((S.premium.until - now()) / 86400000)) : 0;
  const prem = t ? `${PREMIUM[t].name} Premium · ${days} gün` : 'Premium · Avantajlar';
  const need = xpNeed(S.lvl), xp = need > 0 ? Math.max(0, Math.min(100, 100 * S.xp / need)) : 0;
  const bd = n => n ? `<span class="badge">${cap9(n)}</span>` : '';
  const rb = (a, k, label, badge = '') => `<button class="s2-rb s2-rb-${k}" data-a="${a}" aria-label="${label}" title="${label}">${bd(badge)}</button>`;
  const mb = (a, k, label, badge = '') => `<button class="s2-m s2-m-${k}" data-a="${a}"><i aria-hidden="true"></i><span>${label}</span>${bd(badge)}</button>`;
  const cap = (a, k, title, inner) => `<button class="s2-cap s2-cap-${k}" data-a="${a}" title="${title}"><b>${inner}</b><em aria-hidden="true">+</em></button>`;
  const wk = weeklyReady(S) + monthlyReady(S), news = supportBadge().news;
  return `<div class="s2hud">
    <div class="s2-sancak" aria-hidden="true"></div>
    <button class="s2-pf" data-a="profile" aria-label="Profil"><span class="s2-av">${v15PortreImg() || avatarImg('ava')}</span><b class="s2-lv">Sv.${S.lvl}</b></button>
    <div class="s2-nm">${tName(S.name, S.ach?.title, rankIdx(S))}</div>
    <div class="s2-bar s2-hp"><span>${fmt(u0.maxHp || 0)} / ${fmt(u0.maxHp || 0)}</span></div>
    ${u0.maxMp > 0 ? `<div class="s2-bar s2-mp"><span>${fmt(u0.maxMp)} / ${fmt(u0.maxMp)}</span></div>` : ''}
    <button class="s2-prem t${t}" data-a="premium"><b>${prem}</b><i aria-hidden="true">›</i></button>
    ${hooks.p28Hud?.() || ''}
    <div class="s2-lr">${rb('drawer', 'menu', 'Menü', me.req || '')}${rb('news', 'duyuru', 'Duyurular', news ? (typeof news === 'number' ? news : 1) : '')}${rb('mail', 'posta', 'Posta')}${rb('codex', 'rehber', 'Rehber')}${rb('diyarMap', 'harita', 'Harita')}</div>
    <div class="s2-res">
      <div class="s2-caps">${cap('shop', 'enerji', 'Enerji', `<span class="s2-enr">${energyNow().e}/${ENERGY.max}</span>`)}${cap('shop', 'akce', 'Akçe', fmt(S.akce))}${cap('yakutAl', 'yakut', 'Yakut al', fmt(S.yakut))}</div>
      <div class="s2-hv ${hvOpen ? 'open' : ''}">${havaHtml(true)}</div>
    </div>
    <div class="s2-dock">${mb('party', 'karakter', 'Karakter', pts || '')}${mb('hotbar', 'yetenek', 'Yetenek')}${mb('bag', 'canta', 'Çanta', S.items.length >= BAG_LIMIT ? '!' : '')}${mb('quests', 'gorev', 'Görevler', qr + wk || '')}${mb('clan', 'klan', 'Klan')}${mb('shop', 'kervan', 'Kervan')}</div>
    <button class="s2-savas" data-a="savas" aria-label="Savaş"><b>SAVAŞ</b></button>
    <div class="s2-exp" title="Deneyim ${fmt(S.xp)} / ${fmt(need)}"><b>XP %${xp.toFixed(2).replace('.', ',')}</b><span><i style="width:${xp}%"></i></span></div>
  </div>`;
}
// ---------- V51 HUD v11 (kullanıcı onaylı 2737.jpg Elentha / 2739.jpg Kragmir; css/v51-hud11.css + css/v51-hud11-geo.css) ----------
// Parçalar (.k11p) referans pikseliyle yerleşir (--ku = bir referans pikseli); yazılar ve sayılar canlıdır. Dokunma kutuları (.k11h) ayrı,
// saydam ve en az 44×44 CSS pikseldir. Referansta 44 pikselden sık duran küçük düğmeler (Posta/Başarım/Ayarlar; Arkadaşlar/Avantajlar;
// sohbet sekmeleri) dar ekranda tek dokunma kutusunda toplanır: kutu, aynı eylemleri büyük düğmelerle sunan kısa bir liste açar.
// Yer varsa (düğme adımı >= 44 px) her düğme doğrudan çalışır. Hiçbir eylem kalkmadı: Duyurular ve Harita Menü'de, Yetenek Karakter'de.
const K11 = () => document.documentElement.classList.contains('k11');
const K11_KUME = {
  sag: () => [['mail', 'Posta'], ['achs', 'Başarımlar'], ['settings', 'Ayarlar']],
  kart: () => [['friendsMenu', me.req ? `Arkadaşlar · ${me.req} yeni istek` : 'Arkadaşlar'], ['avantaj', 'Aktif Avantajlar']],
  sekme: () => [['g', 'Genel'], ['f', 'Irk'], ['c', 'Klan'], ['p', 'Özel']].map(([t, n]) => ['k11Sekme', n, t]),
};
ACT.k11Kume = d => { const L = K11_KUME[d.k]?.(); if (!L) return;
  showModal(`<h2>${d.k === 'sekme' ? 'Sohbet kanalı' : d.k === 'kart' ? 'Arkadaşlar ve avantajlar' : 'Kısayollar'}</h2><div class="in"><div class="k11-liste">${L.map(([a, t, id]) => `<button class="btn k11-lb" data-a="${a}"${id ? ` data-tab="${id}"` : ''}>${t}</button>`).join('')}</div></div>`, 'k11m diyar-dialog'); };
ACT.k11Sekme = d => { closeModal(); ACT.cbTab?.(d); };
/** Küme kutuları: üyelerden biri 44 pikselden darsa küme kutusu açılır, üyeler dokunma almaz (tek hedef); değilse tersine. */
function k11Olc() {
  if (!K11() || hud.hidden) return;
  for (const k of [...hud.querySelectorAll('.k11-kume'), ...chatbar.querySelectorAll('.k11-kume')]) {
    const uye = [...(k.dataset.k === 'sekme' ? chatbar.querySelectorAll('.cb-tabs > button') : hud.querySelectorAll(`[data-kume="${k.dataset.k}"]`))];
    const dar = uye.some(u => { const r = u.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; }) || uye.some((u, i) => uye.slice(i + 1).some(v => { const a = u.getBoundingClientRect(), b = v.getBoundingClientRect(); return a.left < b.right - .5 && b.left < a.right - .5 && a.top < b.bottom - .5 && b.top < a.bottom - .5; }));
    k.hidden = !dar; for (const u of uye) { u.classList.toggle('k11-pasif', dar); u.tabIndex = dar ? -1 : 0; if (dar) u.setAttribute('aria-hidden', 'true'); else u.removeAttribute('aria-hidden'); }
  }
}
// Posta noktası: alınmamış posta varsa (mail.list; salt okunur) görünür. Dakikada en çok bir sorgu; HUD yeniden kurulmaz.
const K11P = { n: 0, at: 0, is: false };
function k11Posta(zorla) {
  const boya = () => { const e = document.getElementById('k11posta'); if (e) e.hidden = !K11P.n; hud.querySelector('.k11h-posta')?.setAttribute('aria-label', K11P.n ? `Posta: ${K11P.n} yeni` : 'Posta'); };
  boya(); if (K11P.is || (!zorla && Date.now() - K11P.at < 60000)) return; K11P.is = true; K11P.at = Date.now();
  run('mail.list').then(r => { K11P.n = r?.mail?.length || 0; }).catch(() => {}).finally(() => { K11P.is = false; boya(); });
}
hooks.k11PostaN = n => { K11P.n = n; K11P.at = Date.now(); const e = document.getElementById('k11posta'); if (e) e.hidden = !n; };
/** Sohbet şeridinin v11 dokunma kutuları (bir kez eklenir): mesaj satırı (tam sohbet) ve sekme kümesi. */
function k11Sohbet() {
  chatbar.dataset.region = 'sohbet_cercevesi';
  const messages = chatbar.querySelector('.cb-msgs');
  if (messages) {
    messages.setAttribute('role','button');
    messages.setAttribute('aria-label','Sohbeti aç');
    messages.tabIndex = 0;
    messages.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); messages.click(); }
    };
  }
}
function k11Html(pts, qr) {
  const face = S.char?.cls === 'warrior' ? ((S.char.look?.gender ?? S.char.gender) === 'f' ? 'warrior-f' : 'warrior-m') : '';
  const t = myTier(), need = xpNeed(S.lvl), xp = need > 0 ? Math.max(0, Math.min(100, 100 * S.xp / need)) : 0, f = S.faction === 'ocak' ? 'ocak' : 'sancak';
  const wk = weeklyReady(S) + monthlyReady(S), en = energyNow();
  const nav = [['party', 'karakter', 'Karakter', pts || ''], ['bag', 'canta', 'Çanta', S.items.length >= BAG_LIMIT ? '!' : ''], ['codex', 'ansiklopedi', 'Ansiklopedi', ''], ['quests', 'gorev', 'Görevler', qr + wk || ''], ['clan', 'klan', 'Klan', ''], ['shop', 'kervan', 'Kervan', '']];
  const av = hooks.avSay?.() || { n: 0, hazir: false }, menuNk = me.req || supportBadge().tickets || supportBadge().news || seriesNewCount(S);
  const title = PLACE.cur === 'carsi' ? 'Yemin Pazarı' : PLACE.cur === 'klan' ? (S.clanName ? esc(S.clanName) + ' · ' : '') + 'Klan Obası' : f === 'ocak' ? 'Kragmir Başkenti' : 'Elentha Başkenti';
  const seal = n => n ? `<em>${cap9(n)}</em>` : '';
  const links = [
    ['shop', 'Akçe', 'akce', fmt(S.akce)],
    ['shop', 'Enerji', 'enerji', en.e + '/' + ENERGY.max],
    ['yakutAl', 'Yakut', 'yakut', fmt(S.yakut)]
  ];
  const utilities = [['mail','Posta'], ['achs','Başarımlar'], ['settings','Ayarlar']];
  const profile = `<div class="r-profile" data-region="karakter_karti">
    <button data-a="profile" class="r-identity k11h-pf" aria-label="${esc(S.name)} · Seviye ${S.lvl}">
      <span class="r-face ${face}">${v15PortreImg() || avatarImg('ava')}</span>
      <strong translate="no">${esc(S.name)}</strong>
      <span class="r-level"><span>Sv.</span>${S.lvl}</span>
      <span class="r-power"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="m2 2 5 1 18 19 3-2 1 2-3 3 4 4-2 2-4-4-3 3-2-2 3-3L3 7Zm28 0-1 5-8 9-4-4L25 3ZM4 20l3 2 5-5 3 3-5 5 3 3-2 2-3-3-4 4-2-2 4-4-3-3Z"/></svg> <span>Güç</span> ${fmt(partyPower(S))}</span>
    </button>
    <button data-a="premium" class="r-prem"><span>Premium${t ? ' '+t : ''}</span></button>
    <div class="r-tools">
      <button data-a="friends" aria-label="Arkadaşlar"><svg aria-hidden="true" viewBox="0 0 40 32"><circle cx="14" cy="8" r="7"/><circle cx="28" cy="9" r="6"/><path d="M1 30v-3c0-14 26-14 26 0v3zM25 18q14-3 14 10H29q0-6-4-10Z"/></svg>${seal(me.req)}</button>
      <button data-a="avantaj" aria-label="Avantajlar"><i></i>${seal(av.n)}</button>
    </div>
    <div class="r-exp" role="meter" aria-valuemin="0" aria-valuemax="100" aria-label="Deneyim" aria-valuenow="${Math.round(xp)}"><i style="width:${xp}%"></i></div>
  </div>`;
  const resources = `<div class="r-wallet" data-region="kaynak_grubu">
    ${links.map(([a,label,key,value],i) => `<button data-a="${a}" class="r-value r-${key}${String(value).length > (key === 'yakut' ? 3 : 9) ? ' r-long' : ''}"><i aria-hidden="true" style="--cell:${i * 20}%"><span class="r-glyph"></span></i><span>${label}</span><b class="${key==='enerji'?'s2-enr':''}">${value}</b></button>`).join('')}
    ${utilities.map(([a,label],i) => `<button data-a="${a}" class="r-shortcut ${a==='mail'?'k11h-posta':''}"><i aria-hidden="true" style="--cell:${(i + 3) * 20}%"><span class="r-glyph"></span></i><span>${label}</span>${a==='mail'?'<em id="k11posta" hidden>!</em>':''}</button>`).join('')}
  </div>`;
  const quick = nav.map(([a,k,ad,n],i)=>`<button class="k11h-nav-${k}" data-a="${a}">
    <i aria-hidden="true" style="--cell:${i * 20}%"><span class="r-glyph"></span></i>
    <span>${ad}</span>${seal(n)}</button>`).join('');
  const trim = '<b aria-hidden="true" class="r-crown"></b><b aria-hidden="true" class="r-rim"></b>';
  return `<div class="realm k11hud" data-irk="${f}">
    ${profile}
    <div class="r-city" data-region="sehir_basligi">${f === 'ocak' ? trim : ''}<button data-a="drawer" class="k11h-menu" aria-label="${title} · Menü"><span>${title}</span><i aria-hidden="true">≡</i>${seal(menuNk)}</button></div>
    ${resources}
    <div class="r-side">
      <button data-a="onlineOpen" class="k11-sandik" aria-label="Çevrimiçi ödül"><b class="k11-suret">Ödül</b></button>
      <button data-a="realmWeather">${esc(WEATHER[weatherAt(now())].name)}</button>
    </div>
    <nav data-region="alt_kisayol_bari">${quick}</nav>
    <button data-region="savas_butonu" class="k11h-savas" data-a="savas"><b class="r-glaze" aria-hidden="true"></b>${trim}<span>Savaş</span></button>
  </div>`;
}
/** v11 hava hapı: saat · evre simgesi · hava adı. dok=false: ölçekli yazı katmanı; dok=true: dokunma kutusu + açıklama balonu (önceki hava kutusuyla aynı veri). */
function k11Hava(dok) {
  const t = now(), k = weatherAt(t), W = WEATHER[k], ik = v15Hava(k, t);
  if (!dok) return `<b class="k11t k11-saat">${clockOf(t)}</b><i class="k11p k11-ay k11-hvi-${phaseOf(t) === 'night' ? 'gece' : 'gun'}" style="--hvi:var(--v15-hava-${ik}, var(--p23-hava-${HV_ICON[k]}))"></i><span class="k11t k11-havat">${esc(W.name)}</span>`;
  const F = forecast(t), cur = F.find(f => f.now), nx = F.find(f => !f.now);
  const nxt = nx ? `Sonraki dilim (${clockOf(nx.from)}): ${WEATHER[nx.k].name}${nx.k === 'clear' ? ' · Etkisi yok' : ' · ' + WEATHER[nx.k].short}` : '';
  return `<button class="k11h k11h-hava" data-a="p23Hava" aria-expanded="${hvOpen}" aria-label="Saat ${clockOf(t)}, hava ${esc(W.name)}"></button>
    <div class="ph-tip k11-tip" role="tooltip"><b>${esc(W.name.toLocaleUpperCase('tr'))} · ${clockOf(cur.from)}–${clockOf(cur.to)}</b><span>${k === 'clear' ? 'Hava dingin · Etkisi yok' : esc(W.short)}</span><span>${esc(W.line)}</span><em>${esc(nxt)}</em></div>`;
}
function renderHud() {
  if (hud.hidden || !S) return;
  const pts = freePoints(), qr = questReady(), p23 = P23(); if (p23 || SEHIR2) p23Images();
  const btn = (a, icon, label, badge, cls = '') => `<button class="dbtn ${cls}" data-a="${a}"><i>${svg(icon)}</i><span>${label}</span>${badge ? `<span class="badge">${cap9(badge)}</span>` : ''}</button>`;
  const u0 = partyUnits(S)[0] || {}, carsi = PLACE.cur === 'carsi', klan = PLACE.cur === 'klan';
  const lbl = b => { const lk = b.key && locked(b.key);
    if (sehir2Aktif() && S2[b.id]) { const dot = b.id === 'zaferAniti' ? !zaferAlindi() : !lk && buildingBadge(b.id); // P28/P29: başkent, Yemin Pazarı ve Klan Obası etiketi yalnız beyaz yazı (kutu/simge yok); .s2n yazı boyunu taşır
      return `<button class="blabel s2 s2y ${lk ? 'lock' : ''} s2-${b.id}" data-a="building" data-id="${b.id}"><b class="s2t"><span class="s2n">${b.id === 'king' ? 'Kral ' + (S.faction === 'ocak' ? 'Volgar' : 'Edran') : esc(b.name)}</span></b>${lk ? `<em class="s2lk">Sv.${UNLOCK[b.key]}</em>` : ''}${dot ? `<span class="dot${b.id === 'zaferAniti' ? ' s2y-altin' : ''}"></span>` : ''}</button>`; }
    if (sehir2Aktif() && S2[b.id]) return `<button class="blabel s2 ${lk ? 'lock' : ''} s2-${b.id}" data-a="building" data-id="${b.id}"><u class="s2tp" aria-hidden="true"></u>${S2[b.id][2] ? `<i class="s2i" style="--ic:var(--s2-i${S2[b.id][2]})" aria-hidden="true"></i>` : ''}<b class="s2t">${b.id === 'king' ? 'Kral ' + (S.faction === 'ocak' ? 'Volgar' : 'Edran') : esc(b.name)}</b>${lk ? `<em class="s2lk">${svg('lock')}Sv.${UNLOCK[b.key]}</em>` : ''}${!lk && buildingBadge(b.id) ? '<span class="dot"></span>' : ''}</button>`; // 23 Kas: sehir2 etiketi (elmas ikon + koyu plaka)
    return `<button class="blabel ${lk ? 'lock' : ''} ${b.cls || ''}" data-a="building" data-id="${b.id}">${b.cls === 'portal' ? '<i class="bl-glow" aria-hidden="true"></i>' : ''}${plate(ROLE[b.id] ?? '', b.name)}${lk ? `<small><i>${svg('lock')}</i>Sv. ${UNLOCK[b.key]}</small>` : ''}${!lk && buildingBadge(b.id) ? '<span class="dot"></span>' : ''}</button>`; };
  hud.innerHTML = `
    <div id="blabels">${blds().filter(b => !b.nolabel).map(lbl).join('')}<button class="blabel plate me" data-a="profile" data-id="me"><b><i class="me-sh">${svg('shield')}</i>${esc(S.name)}</b><span class="me-bar"><i></i></span></button></div>
    <button class="pcard uf" data-a="profile">${unitFrame({ avatar: avatarImg('ava'), name: tName(S.name, S.ach?.title, rankIdx(S)), lvl: S.lvl, hp: u0.maxHp || 0, mp: u0.maxMp || 0 })}</button>
    ${premBar()}
    ${p23 ? havaBox() : ''}
    <div class="lrail"><button class="lbtn" data-a="drawer"><i>${svg('grid')}</i><span>Menü</span>${me.req ? `<span class="badge">${cap9(me.req)}</span>` : supportBadge().tickets || seriesNewCount(S) ? '<span class="badge dot md-dot"></span>' : ''}</button><button class="lbtn" data-a="news"><i>${svg('news')}</i><span>Duyuru</span>${supportBadge().news ? '<span class="badge dot"></span>' : ''}</button><button class="lbtn" data-a="mail"><i>${svg('mail')}</i><span>Posta</span></button><button class="lbtn" data-a="codex"><i>${svg('book')}</i><span>${p23 ? 'Rehber' : 'Ansiklopedi'}</span></button><button class="lbtn" data-a="diyarMap" title="Diyar Haritası"><i>${svg('map')}</i><span>Harita</span></button></div>
    <div class="res">
      <div class="pill" title="Enerji" data-a="shop">${ri('energy', '#7fe08a')}<span id="enr" style="display:contents"></span><button data-a="shop">+</button></div>
      <div class="pill" title="Akçe">${ri('akce')}<b>${fmt(S.akce)}</b></div>
      <div class="pill" title="Yakut" data-a="yakutAl">${ri('gem', '#ff5a6a')}<b>${fmt(S.yakut)}</b><button data-a="yakutAl" title="Yakut al">+</button></div>
    </div>
    ${''/* 20 Kas (kullanıcı): mini harita ana ekrandan kalktı; Diyar Haritası sol rayda */}
    ${active2d() ? '<button class="savas2d sv3" data-a="savas" aria-label="Savaş" title="Savaş"><i aria-hidden="true"></i><b>Savaş</b></button>' : ''}<div class="dock">${btn('party', 'party', 'Karakter', pts || '')}${btn('bag', 'bag', 'Çanta', S.items.length >= BAG_LIMIT ? '!' : '')}${btn('quests', 'quest', 'Görevler', qr || '')}${btn('clan', 'clan', 'Klan')}${btn('shop', 'cart', 'Kervan', '', 'shop')}${btn('savas', 'battle', 'Savaş', '', 'savas-d')}</div>
    ${''/* 20 Kas (kullanıcı): alttaki yetenek çubuğu kalktı (yetenekler Karakter → Yetenek'te) */}
    ${expHtml(S.xp, xpNeed(S.lvl))}
    ${SEHIR2 ? (K11() ? k11Html(pts, qr) : s2Html(u0, pts, qr)) : ''}
    ${questBox()}
    ${devUI() && !(SEHIR2 && K11()) ? `<div class="dev">${LOCAL ? 'DENEME SÜRÜMÜ<span> · kayıt bu cihazda</span>' : 'TEST SUNUCUSU'}</div>` : ''}`;
  mmDirty = true;
  { const s2 = hud.querySelector('.s2hud'); if (s2) try { hvYer(s2); } catch { /* düzen yok */ } } // B3 T7: Kragmir başkenti çip yeri (titreme olmasın)
  renderEnergy(); if (K11()) { k11Sohbet(); k11Posta(); } k11Olc();
}
hooks.hud = renderHud;
// Binanın 3B modeline dokunmak da etiketine dokunmakla aynıdır (town.js seçimi yapar; pencere ya da modal açıkken çalışmaz)
onHitOk(id => blds().some(b => b.id === id)); // 2B sahnede işlevi olmayan bina parlamaz
onHit(id => { if (!hud.hidden && blds().some(b => b.id === id)) { ACT.building({ id }); hooks.sfx?.('tap', 'building'); } });
onTownTap(id => { if (!hud.hidden && blds().some(b => b.id === id)) ACT.building({ id }); });
ACT.czpk = () => showModal(`<h2>CZ - PK</h2><div class="in"><div class="mbtns" style="flex-direction:column;align-items:stretch"><button class="btn red" data-a="czHall">Şan Divanı</button><button class="btn" data-a="czArena">Meydan</button><button class="btn" data-a="czMarket">Meydan Marketi</button></div></div>`);
ACT.czHall = () => { closeModal(); ACT.hall(); };
ACT.czArena = () => { closeModal(); ACT.gate({ tab: 'pvp' }); };
ACT.czMarket = () => { closeModal(); ACT.meydan({ tab: 'shop' }); };
// REV04: alt seçime inen eski nokta kimlikleri (eski harita figürleri/kısayollar bunlarla çağırabilir) aynı işleve gider
const ESKI_NOKTA = { c_zirh: () => ACT.tcArmors(), c_taki: () => ACT.tcJewels(), c_sarf: () => ACT.tcMats(), pier: () => ACT.balik?.(), k_salon: () => ACT.clan({ tab: 'genel' }), k_hisar: () => ACT.clan({ tab: 'hisar' }) };
ACT.building = d => { const b = d?.id && blds().find(x => x.id === d.id); if (!b) { if (d?.id && ESKI_NOKTA[d.id] && (PLACE.cur === 'carsi' || PLACE.cur === 'klan')) ESKI_NOKTA[d.id](); return; } if (!ACT[b.act]) return toast('Yakında'); LAST_BLD = d.id; // C13: kimliksiz bina sessiz döner; P28: eylemi henüz yüklenmemiş bina "Yakında"
  if (b.key && locked(b.key)) return toast(`${b.name}, seviye ${UNLOCK[b.key]} olunca açılır.`); ACT[b.act](); };
// Sıradaki (geçilmemiş ilk açık) aşamanın savaş öncesi ekranı — "5 savaş kazan" görevinin Git düğmesi kullanır
ACT.quick = () => {
  for (const Z of ZONES) for (const s of zoneStages(Z.id)) if (!S.stages[s.id] && stageOpen(S, s.id)) return ACT.stage({ id: s.id });
  ACT.stage({ id: S.lastStage });
};
// Çanta penceresi: ui-envanter.js
ACT.drawer = () => showModal(`<h2>Menü</h2><div class="in">
  ${[['rankMenu', 'rank', 'Sıralama'], ['rehber', 'book', 'Rehber: oyunun bütün sistemleri'], ['friendsMenu', 'party', `Arkadaşlar${me.req ? ` · ${me.req} yeni istek` : ''}`], ['promoMenu', 'gift', 'Promosyon kodu kullan'], ['supportMenu', 'mail', 'Sorun / Teknik Destek'], ...(SERIES_ACIK ? [['seriesOpen', 'film', 'Mini Dizi']] : []), ['server', 'clan', 'Sunucu: Ares'], ['fullscreen', 'expand', 'Tam ekran'], ['charSwitchMenu', 'party', 'Karakter değiştir']].map(([a, i, t]) => `<button class="ibtn" data-a="${a}"><span class="ico g1 sm">${svg(i)}</span><span><b>${t}</b></span>${a === 'seriesOpen' && seriesNewCount(S) ? '<span class="badge dot md-dot"></span>' : ''}</button>`).join('')}
  </div>`, 'menu');
// R006. Şehir görünür kalır. Kısayollar da HUD'un kullandığı oyun eylemlerini çağırır.
const drawerOld = ACT.drawer;
ACT.drawer = () => P23() ? cityDrawer(false) : drawerOld();
ACT.drawerMore = () => cityDrawer(true);
// İki sayfada aynı konumda duran kısayollar. Görsel anahtar yalnız dahili eylemden gelir.
const drawerArt = {
  eq: 'simge-karakter_256', bag: 'simge-canta_256',
  quests: 'simge-gorevler_256', achs: 'simge-basarim_256', codex: 'simge-ansiklopedi_256',
  clan: 'simge-klan_256',
  mail: 'simge-posta_256', calendar: 'simge-takvim_256', settings: 'ui_halk_icon_btn_settings',
  notifs: 'simge-bildirim_256', news: 'simge-duyuru_256', supportMenu: 'ui-icon-info_256',
  avantaj: 'icon_charm_ugur_muskasi_256', onlineOpen: 'icon_sandik_odul_256', promoMenu: 'icon_berat_256',
  diyarMap: 'simge-diyar-haritasi_256', rehber: 'simge-ana-gorev_256',
  server: 'icon_crystal_256', seriesOpen: 'simge-mini-dizi_256'
};
const drawerSigns = {
  fullscreen: 'M4 10V4h6m12 0h6v6m0 12v6h-6M10 28H4v-6M5 5l8 8m14-8-8 8M5 27l8-8m14 8-8-8',
  k11Kume: 'M3 5h21v15H13l-6 5v-5H3ZM8 10h11M8 15h7M28 12v13h-4v4l-5-4h-4',
  skill: 'M16 3l4 9-4 4-4-4ZM16 16v12M4 11l8 7v5l-8-6Zm24 0-8 7v5l8-6Z',
  rankMenu: 'M3 27h26M4 24V14h7v10m2 0V8h6v16m2 0v-7h7v7M13 4h6',
  friendsMenu: 'M16 11a5 5 0 1 0-10 0 5 5 0 0 0 10 0ZM2 27c0-12 18-12 18 0ZM21 7a4 4 0 0 1 0 8m0 4q8 0 8 8h-5',
  realmWeather: 'M8 26a5 5 0 1 1 1-10 7 7 0 0 1 14 1 4.5 4.5 0 1 1 1 9ZM5 12a6 6 0 0 1 10-5M10 2v2M2 6l2 2M19 3l-1 2'
};
const drawerKit = {skill:'talent',rankMenu:'rank',friendsMenu:'friends',supportMenu:'help',rehber:'guide'};
function drawerIcon(key) {
  if (drawerKit[key] && document.documentElement.classList.contains('r4-kit')) {
    return `<i class="drawer-icon" aria-hidden="true" style="--art:var(--r-nb3_menu_${drawerKit[key]})"></i>`;
  }
  const shape = drawerSigns[key];
  return shape ? `<i class="drawer-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${shape}"/></svg></i>`
    : `<i class="drawer-icon" aria-hidden="true" style="--art:var(--a-${drawerArt[key]})"></i>`;
}
function cityDrawer(more) {
  const main = [
    ['party', 'Karakter', 'eq'], ['bag', 'Çanta'], ['party', 'Yetenekler', 'skill'],
    ['quests', 'Görevler'], ['achs', 'Başarımlar'], ['codex', 'Ansiklopedi'],
    ['rankMenu', 'Sıralama'], ['clan', 'Klan'], ['friendsMenu', 'Arkadaşlar', null, me.req],
    ['mail', 'Posta'], ['calendar', 'Takvim'], ['settings', 'Ayarlar']
  ];
  const extra = [
    ['notifs', 'Bildirimler'], ['news', 'Duyurular', null, supportBadge().news],
    ['supportMenu', 'Destek', null, supportBadge().tickets],
    ['avantaj', 'Avantajlar'], ['onlineOpen', 'Çevrimiçi Ödül'], ['promoMenu', 'Promosyon Kodu'],
    ['realmWeather', 'Hava Durumu'], ['diyarMap', 'Diyar Haritası'], ['rehber', 'Rehber'],
    ['server', 'Sunucu bilgileri'], ['fullscreen', 'Tam Ekran'], ['k11Kume', 'Sohbet kanalı'],
    ...(SERIES_ACIK ? [['seriesOpen', 'Mini Dizi', null, seriesNewCount(S)]] : [])
  ];
  const links = (more ? extra : main).filter(([key]) => typeof ACT[key] === 'function');
  const link = ([action,label,tab,notice]) =>
    `<button type="button" data-a="${action}"${action === 'k11Kume' ? ' data-k="sekme"' : ''}${tab ? ` data-tab="${tab}"` : ''} data-dismiss-modal>
      ${drawerIcon(tab || action)}
      <span>${label}</span>${notice ? '<i class="drawer-gem" role="img" aria-label="Yeni"></i>' : ''}
    </button>`;
  showModal(`<header><h2>${more ? 'Diğer' : 'Menü'}</h2></header>
    <nav aria-label="${more ? 'Diğer kısayollar' : 'Ana kısayollar'} · ${links.length}">${links.map(link).join('')}</nav>
    <footer>
      <button type="button" data-a="${more ? 'drawer' : 'drawerMore'}">
        <span>${more ? 'Kısayollar' : 'Diğer'}</span><i aria-hidden="true">${more ? '‹' : '›'}</i>
        ${!more && extra.some(a => a[3]) ? '<i class="drawer-gem" aria-hidden="true"></i>' : ''}
      </button>
      <button type="button" data-a="charSwitchMenu"><span>Karakter Değiştir</span></button>
    </footer>`, 'realm-menu');
}
ACT.rankMenu = () => { closeModal(); ACT.rank(); };
// Menü kısayolları: pencereyi kapatıp ilgili ekranı açar
// Tam ekran aç/kapa (tarayıcı izin vermezse, ör. iPhone Safari ya da gömülü çerçeve, kısa uyarı)
ACT.fullscreen = async () => {
  closeModal();
  const d = document, el = d.documentElement, on = d.fullscreenElement || d.webkitFullscreenElement;
  try {
    if (on) await (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else throw 0;
  } catch { toast('Bu tarayıcı tam ekrana izin vermiyor.'); }
};
ACT.mnMain = () => { closeModal(); ACT.quests({ tab: 'main' }); };
ACT.charSwitchMenu = () => { closeModal(); clearInterval(hudTimer); hideChatBar(); ACT.charSwitch(); };
ACT.mnFish = () => { closeModal(); ACT.balik ? ACT.balik() : toast('Balık tutma şu an açılamadı.'); };
// Klansız oyuncu: Hisar ve İttifak klan sistemidir; kırık/boş ekran yerine ne olduğunu anlatan, klana yönlendiren pencere
ACT.mnHisar = () => {
  closeModal();
  if (S.clan) return ACT.clanHisar ? ACT.clanHisar() : ACT.clan({ tab: 'hisar' });
  showModal(`<h2>Hisar ve İttifak</h2><div class="in"><p>Hisar kuşatması ve ittifak <b>klan</b> sistemidir; katılmak için bir klana üye olmalısın.</p>
    <ul class="mn-hs"><li>Kuşatma haftada bir yapılır; hisarı alan klan ırk vergisinin üçte birini alır.</li><li>Üçte biri hisar sahibinin ittifak ortaklarına, üçte biri ırklar arası vergi havuzuna gider.</li><li>İttifaktaki klanlar birbirinin süreli işlerini hızlandırabilir (en çok üçte birine kadar).</li></ul>
    <div class="mbtns"><button class="btn green" data-a="clan">${locked('clan') ? 'Klan (kilitli)' : 'Klan bul / kur'}</button><button class="btn" data-a="closeModal">Kapat</button></div></div>`);
};

ACT.gateZones = () => { closeModal(); ACT.gate({ tab: 'zones' }); };
ACT.gateEvents = () => { closeModal(); ACT.gate({ tab: 'events' }); };
ACT.gatePvp = () => { closeModal(); ACT.gate({ tab: 'pvp' }); };
ACT.chatMenu = () => { closeModal(); ACT.chatOpen(); };
ACT.premiumMenu = () => { closeModal(); ACT.premium(); };
// Promosyon kodu: hesap başına bir kez; ödül hemen verilir (shared/promo.js)
ACT.promoMenu = () => {
  showModal(`<h2>Promosyon kodu</h2>${rewardBand()}<div class="in redeem">
    <div class="royal-letter" aria-hidden="true"><i></i></div>
    <p id="promoHint" class="mut" role="status">Her kodu hesabında bir kez kullanabilirsin.</p>
    <div class="crow"><input type="text" id="promo" maxlength="32" placeholder="Kodu buraya yaz" aria-label="Promosyon kodu" aria-describedby="promoHint" autocomplete="off" spellcheck="false" autocapitalize="characters" enterkeyhint="go" data-enter="promoDo"></div>
    <div class="mbtns"><button class="btn green" data-a="promoDo">Kodu Kullan</button><button class="btn" data-a="closeModal">Vazgeç</button></div></div>`, 'bounty');
  const input = $('#promo'), hint = $('#promoHint'), initial = hint.textContent;
  input.addEventListener('input', () => {
    if (!input.hasAttribute('aria-invalid')) return;
    input.removeAttribute('aria-invalid');
    hint.textContent = initial;
  });
};
ACT.promoDo = async () => {
  const input = $('#promo');
  if (!input || input.readOnly) return;
  const code = input.value.trim();
  if (!code) {
    input.setAttribute('aria-invalid', 'true');
    $('#promoHint').textContent = 'Önce promosyon kodunu yaz.';
    input.focus();
    return;
  }
  const submit = input.closest('.redeem').querySelector('[data-a=promoDo]');
  input.readOnly = submit.disabled = true;
  submit.textContent = 'Kontrol ediliyor…';
  try {
    const r = await run('promo.redeem', { code });
    if (r) {
      if (input.isConnected) closeModal();
      lootToast(r.loot);
      toast('Kod kullanıldı, ödülün çantanda.');
    }
  } finally {
    input.readOnly = submit.disabled = false;
    submit.textContent = 'Kodu Kullan';
  }
};
// Profil: kahraman kartı. Üstte avatar, ad, ırk, seviye, güç ve deneyim; sağ üstte ayarlar simgesi;
// ortada üyelik / klan / ırk bonusu şeridi; altta istatistik kutuları ve eylemler.
const PF_GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.3 2h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9L2 13.7v-3.4l2.6-.5.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/></svg>';
ACT.profile = () => {
  const st = S.stats, F = FACTIONS[S.faction], t = myTier(), need = xpNeed(S.lvl), xpPct = Math.min(100, 100 * S.xp / need);
  const winRate = st.battles ? Math.round(100 * st.wins / st.battles) : 0, upRate = st.upOk + st.upFail ? Math.round(100 * st.upOk / (st.upOk + st.upFail)) : 0;
  const tile = (icon, label, val, sub = '') => `<div class="pf-tile">${ri(icon)}<span><small>${label}</small><b>${val}</b>${sub ? `<em>${sub}</em>` : ''}</span></div>`;
  showModal(`<button class="x mx pf-gear" data-a="settings" title="Ayarlar" aria-label="Ayarlar">${PF_GEAR}</button>
    <div class="pf-hero">
      <button class="pf-ava" data-a="avatarPick" title="Fotoğrafı değiştir" aria-label="Fotoğrafı değiştir">${avatarImg('lg')}<i class="pf-cam">✎</i><span class="pf-lv"><small>Sv.</small>${S.lvl}</span></button>
      <div class="pf-id">
        <h2 class="pf-name">${rkBadge(rankIdx(S))}<button class="pf-ttl ${S.ach?.title ? '' : 'none'}" data-a="titlePick" title="Unvan seç">${S.ach?.title ? `[${esc(achTitle(S.ach.title))}]` : 'Unvan seç'}</button> ${esc(S.name)}</h2>
        <div class="pf-tags"><span class="pf-fac" style="--fc:${F.color}">${F.name}</span>${serverTag()}${titleChip(me.title)}<span class="chip pf-rk" title="Rütbe ömür boyu kazandığın Şan’dan gelir; harcamak düşürmez.">${rankName(rankIdx(S))}${(n => n ? ` · ${rankName(n.i)} için ${fmt(n.need)} Şan` : '')(nextRank(S))}</span></div>
        <div class="pf-xp"><div class="pbar"><i style="width:${xpPct}%"></i></div><small>XP %${xpPct >= 10 ? Math.floor(xpPct) : xpPct.toFixed(1).replace('.', ',')}</small></div>
      </div>
      <div class="pf-pow"><small>Güç</small><b>${fmt(partyPower(S))}</b>${ilvTag(itemLevel(S), 'Eşya Seviyesi')}</div>
    </div>
    <div class="pf-strip">
      <button class="pf-chip ${t ? 'prem' : ''}" data-a="premiumMenu">${ri('crown')}<span><small>Üyelik</small><b>${t ? `${PREMIUM[t].name} Premium` : 'Yok'}</b></span></button>
      <button class="pf-chip" data-a="clan">${S.clanName ? bannerSvg(S.clanTag?.b, 'xs') : ri('clan')}<span><small>Klan</small><b>${S.clanName ? esc(S.clanName) : 'Klansız'}</b></span></button>
      <div class="pf-chip wide">${ri('power')}<span><small>${FACTION_BONUS[S.faction].name}</small><b>${bonusLines(S.faction).join(' · ')}</b></span></div>
    </div>
    <div class="pf-grid">
      ${tile('battle', 'Savaş', fmt(st.battles))}${tile('trophy', 'Zafer', fmt(st.wins), `%${winRate}`)}${tile('anvil', 'Başarılı basma', fmt(st.upOk), `%${upRate}`)}${tile('shatter', 'Başarısız basma', fmt(st.upFail))}
      ${tile('bag', 'Çanta', `${S.items.length}/${BAG_LIMIT}`)}
    </div>
    ${S.rk?.fr?.length ? '<div class="mbtns pf-acts"><button class="btn sm" data-a="frameSel">Çerçeve</button></div>' : ''}
    ${devUI() ? `<div class="hint"><b>Test araçları</b><div class="mbtns"><button class="btn sm" data-a="devEnergy">Enerji doldur</button><button class="btn sm" data-a="devLevel">Seviye +5</button><button class="btn sm" data-a="devGive">Kaynak ver</button><button class="btn sm" data-a="devGear">Eşya ver</button><button class="btn sm" data-a="devUnlock">Tüm aşamaları aç</button>${LOCAL ? '<button class="btn sm red tehlike" data-a="devReset">Kaydı sıfırla</button>' : ''}</div></div>` : ''}
  `, `prof pf-${S.faction}`);
};
// R005 • Oyuncunun canlı kaydı. Dev araçları yine yalnız devUI ile açılır.
const profileOld = ACT.profile;
ACT.profile = () => P23() ? realmProfile() : profileOld();
// Dokunmatik ekranda da gerçek eşya adını ve yükseltmesini oku.
function showProfileItem(panel, button) {
  const old = panel.querySelector('[data-a="profileItem"][aria-pressed=true]');
  old?.setAttribute('aria-pressed','false');
  const info = panel.querySelector('.ledger-item');
  info.hidden = !button || old === button;
  info.textContent = info.hidden ? '' : button.title;
  if (!info.hidden) {
    button.setAttribute('aria-pressed','true');
    info.style.setProperty('--grade',button.style.getPropertyValue('--grade'));
  }
}
ACT.profileItem = (_, button) => showProfileItem(button.closest('.ledger'), button);
ACT.profilePage = (_, button) => {
  const panel = button.closest('.ledger');
  showProfileItem(panel);
  const second = button.getAttribute('aria-pressed') !== 'true';
  panel.querySelectorAll('.ledger-kit').forEach((row,i) => { row.hidden = i !== Number(second); });
  button.setAttribute('aria-pressed', String(second));
  button.setAttribute('aria-label', second ? 'Önceki yuvalar' : 'Diğer yuvalar');
  button.querySelector('b').textContent = second ? '2 / 2' : '1 / 2';
};
function realmProfile() {
  const st = S.stats, F = FACTIONS[S.faction], t = myTier(), need = xpNeed(S.lvl);
  const pct = need > 0 ? Math.min(100, 100 * S.xp / need) : 0, en = energyNow();
  const winRate = st.battles ? Math.round(100 * st.wins / st.battles) : 0;
  const upRate = st.upOk + st.upFail ? Math.round(100 * st.upOk / (st.upOk + st.upFail)) : 0;
  const nr = nextRank(S), rank = rankName(rankIdx(S));
  const tile = (label, val) => `<div><strong>${val}</strong><small>${label}</small></div>`;
  const tools = devUI() ? `<div class="pp-dev"><div class="pp-dh"><b>TEST ARAÇLARI · ${LOCAL ? 'DENEME SÜRÜMÜ' : 'TEST SUNUCUSU'}</b><small>Mağaza derlemesinde gizlenir</small></div><div class="mbtns"><button class="btn sm" data-a="devEnergy">Enerji doldur</button><button class="btn sm" data-a="devLevel">Seviye +5</button><button class="btn sm" data-a="devGive">Kaynak ver</button><button class="btn sm" data-a="devGear">Eşya ver</button><button class="btn sm" data-a="devUnlock">Tüm aşamaları aç</button>${LOCAL ? '<button class="btn sm red tehlike" data-a="devReset">Kaydı sıfırla</button>' : ''}</div></div>` : '';
  const hid = mainId(S), cls = clsOf(S, hid), eq = S.heroes[hid]?.eq || {};
  const race = S.char?.race || S.faction, gender = (S.char?.look?.gender ?? S.char?.gender) === 'f' ? 'f' : 'm';
  const held = ACH.reduce((a,A) => a + achHeld(S, A.id), 0);
  const all = ACH.reduce((a,A) => a + A.tiers.length, 0);
  const slot = key => {
    const it = eq[key] != null ? itemOf(S, eq[key]) : null;
    if (!it) return `<div>${slotIco(key)}<span>${SLOTS[key]}</span></div>`;
    const name = esc(itemName(it)), grade = GRADES[gradeOf(it.b, it.g)];
    return `<button data-a="profileItem" title="${name}" aria-label="${SLOTS[key]} · ${name}" aria-pressed="false"
      style="--grade:${grade.color}">${ico(it)}<span>${SLOTS[key]}${it.p > 0 ? ` <b>+${it.p}</b>` : ''}</span></button>`;
  };
  showModal(`<header>
      <i></i><h2><span>Profilim</span> <b translate="no">${esc(S.name)}</b></h2>
      <span><span>Sv.</span> ${S.lvl}</span><span>${en.e}/${ENERGY.max} <span>Enerji</span></span>
      <button data-a="settings" aria-label="Ayarlar">${PF_GEAR}</button>
      <button class="x" data-a="closeModal" aria-label="Kapat">×</button>
    </header>
    <section>
      <aside>
        <div class="ledger-stage">
          ${dressedFigure(race, cls, gender, esc(CLASSES[cls].name), S.char?.look || S.char)}
          <button data-a="avatarPick" title="Fotoğrafı değiştir" aria-label="Fotoğrafı değiştir">${avatarImg('lg')}<i>✎</i></button>
        </div>
        <button data-a="titlePick" title="Unvan seç"><b translate="no">${esc(S.name)}</b> · <span>${S.ach?.title ? esc(achTitle(S.ach.title)) : esc(CLASSES[cls].name)}</span> ▾</button>
        <button data-a="pfGo" data-to="clan"><span>${F.name}</span> · <b>${S.clanName ? esc(S.clanName) : 'Klansız'}</b></button>
        <div class="ledger-xp"><i style="width:${pct}%"></i><b>XP %${Math.floor(pct)} · <span>${rank}</span></b></div>
      </aside>
      <article>
        <div class="ledger-flow">
          <div class="ledger-heading"><h3>Ekipman</h3><span><span>Eşya Sv.</span> ${itemLevel(S) ?? '—'}</span>
            <button data-a="profilePage" aria-pressed="false" aria-label="Diğer yuvalar"><b>1 / 2</b> ↔</button>
          </div>
          <div class="ledger-kit">${SLOT_KEYS.slice(0,8).map(slot).join('')}</div>
          <div class="ledger-kit" hidden>${SLOT_KEYS.slice(8).map(slot).join('')}</div>
          <div class="ledger-item" role="status" hidden></div>
          <h3>Kariyer</h3>
          <div class="ledger-stats">
            ${tile('Savaş Gücü',fmt(partyPower(S)))}${tile('Zafer',fmt(st.wins))}
            ${tile('Meydan Puanı',fmt(S.arena?.rating ?? 0))}${tile('Şan',fmt(sanTotal(S)))}
            <button data-a="pfGo" data-to="achs"><strong>${held}/${all}</strong><small>Başarımlar</small></button>
          </div>
          <div class="ledger-info">
            <h3>Üyelik ve çerçeve</h3>
            <div><span>${t ? PREMIUM[t].name : 'Üyelik yok'}</span> · <span>${FRAMES[S.rk?.sel] || 'Çerçevesiz'}</span>
              ${nr ? ` · <span>${rankName(nr.i)} için ${fmt(nr.need)} Şan</span>` : ''}</div>
            <div><span>${FACTION_BONUS[S.faction].name}</span> · ${bonusLines(S.faction).join(' · ')}</div>
            <div><span>Savaş</span> ${fmt(st.battles)} (%${winRate}) · <span>Çanta</span> ${S.items.length}/${BAG_LIMIT} · <span>Başarılı Basma</span> ${fmt(st.upOk)} (%${upRate}) · <span>Başarısız Basma</span> ${fmt(st.upFail)}</div>
          </div>${tools}
        </div>
        <footer><button data-a="pfGo" data-to="party">Karakter</button><button data-a="premiumMenu">Üyelik</button><button data-a="frameSel">Çerçeve seç</button></footer>
      </article>
    </section>`, 'ledger');
}
ACT.pfGo = d => { if (!['party', 'achs', 'clan'].includes(d?.to)) return; closeModal(); ACT[d.to]({}); }; // B3: profilden pencereye geçişte profil kutusu kapanır
// Grafik ayarı (ACT.gfx): ui-isik.js, kademeler gfx.js
// Profil fotoğrafı: kendi kahramanların ve ansiklopedide keşfettiğin yaratıklar arasından seçilir
ACT.avatarPick = () => {
  const active = S.avatar || `h:${clsOf(S)}`;
  const opt = (id, img, name) => `<button class="avopt ${active === id ? 'on' : ''}" data-a="avatarSet" data-id="${id}" aria-pressed="${active === id}">
    <span class="av-art" aria-hidden="true">${img}</span><span class="av-name">${esc(name)}</span></button>`;
  const mobs = Object.keys(S.codex).filter(m => MOBS[m]);
  const hero = clsOf(S);
  const own = S.rk?.fr || [], selected = S.rk?.sel || '';
  const frame = id => {
    const equipped = selected === id, locked = id && !own.includes(id);
    const label = id ? FRAMES[id] : 'Çerçevesiz';
    const badge = equipped ? 'Seçili' : locked ? 'Kilitli' : 'Kullan';
    const content = `<span aria-hidden="true">${faceImg({ own: true, av: active, faction: S.faction, fr: id }, 'ava')}</span>
      <b>${label}</b><small>${badge}</small>`;
    return locked ? `<div class="av-frame locked">${content}</div>`
      : `<button class="av-frame" data-a="frameSet" data-id="${id}" aria-pressed="${equipped}">${content}</button>`;
  };
  const frames = Object.keys(FRAMES);
  const ordered = ['', ...frames.filter(f => own.includes(f)), ...frames.filter(f => !own.includes(f))];
  showModal(`<h2>Portre ve çerçeve</h2><div class="in">
    <section class="av-panel"><h3>Portre seçimi</h3>
      <div class="avgrid">${opt(`h:${hero}`, faceImg({ own: true, av: `h:${hero}`, faction: S.faction }, 'lg'), CLASSES[hero].name)}${mobs.map(m => opt(`m:${m}`, mobImg(m), MOBS[m].name)).join('')}</div>
      <p class="mut">Ansiklopedide keşfettiğin yaratıkları portre olarak kullanabilirsin.</p>
    </section>
    <section class="av-panel"><h3>Profil çerçeveleri</h3>
      <div class="av-frames">${ordered.map(frame).join('')}</div>
      <p class="mut">Çerçeveler sıralama birinciliğinden veya Taş Yemini zaferinden kazanılır.</p>
    </section>
    </div><div class="mbtns"><button class="btn" data-a="profile">Profile dön</button></div>`, 'diyar-dialog diyar-portraits');
};
ACT.avatarSet = async d => { if (await run('profile.avatar', { id: d.id })) { renderHud(); ACT.profile(); } };
ACT.devEnergy = async () => { if (await run('dev.energy')) { renderHud(); } };
ACT.devLevel = async () => { if (await run('dev.level', { lvl: Math.min(GAME.maxLevel, S.lvl + 5) })) { showHub(); } };
ACT.devGive = async () => { if (await run('dev.give')) { renderHud(); toast('Test kaynakları eklendi.'); } };
ACT.devGear = async () => { if (await run('dev.gear')) { renderHud(); toast('Test eşyaları çantaya eklendi (artılı Nadirler ve bir Eşsiz).'); } };
ACT.devUnlock = async () => { if (await run('dev.unlock')) { renderHud(); toast('Bütün aşamalar 3 yıldızla açıldı.'); } };
ACT.devReset = () => confirmBox('Kaydı sıfırla', 'Bu cihazdaki deneme kaydı silinecek.', resetLocal, 'Sil');
