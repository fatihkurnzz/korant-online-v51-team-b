// Destan: "VAHRAN: Tarihin Külleri"nin sekiz bölümü oynanabilir (20 Kas, kullanıcının belgesi "Destanı oynanabilir kılmak").
// Her bölümün bir oynanış biçimi var (savaş, bulmaca, iz sürme, ya da bulmaca + savaş). Aynı bölüm halka göre farklı anlatılır
// (`tale[ocak|sancak]`); bölüm bitince öteki halkın anlatısı "kilitli anı" olarak açılır (istemci: js/ui-destan.js).
// İlerleme: p.destan = { done: { [id]: 1 }, pz: { [id]: 1 } } (pz: bulmacası çözülmüş bölüm; VII'de savaşın önkoşulu).
// Ödül yalnız ilk bitirişte. Savaşlar modes.js `destan` modu üzerinden (args.ch), bulmacalar 'destan.solve' ile doğrulanır.
import { GAME, CLASS_KEYS } from './content.js';
import { MOBS, mobUnit, ZONES, zoneNormals } from './zones.js';
import { pickFrom } from './rng.js';
import { fail, grantAll } from './util.js';

const L = (o, s) => ({ ocak: o, sancak: s });
// Bölümler. lvl: açılış seviyesi · kind: battle | puzzle | trail | runes (bulmaca + boss) · reward: ilk bitiriş ödülü
// tale: { intro: [...], outro: [...] } halk başına. Metinler özgündür (VAHRAN evreni, docs/vahran-ad-esleme.md).
export const DESTAN = [
  { id: 1, roman: 'I', name: 'İki Taht', lvl: 3, kind: 'battle', play: 'Öğretici: kendi kralının sarayında başlarsın; iki taht aynı ovaya bakar.',
    reward: [{ t: 'akce', n: 1500 }, { t: 'yakut', n: 10 }],
    tale: L({ intro: ['Kragmir Dağ Salonları. Ocak taşları gece boyu kızıl yanar; Volgar Demirdiş tahtında, dizinde babasının çekici.', '“Bak,” der sana, pencereden aşağıdaki ovayı göstererek. “Vahran. Üç yüz yıldır kanla sulanır. Karşı tepede bir taht daha var; o da buraya bakar.”', 'Avluda talim başlar. Kral, ilk adımını izliyor.'],
                outro: ['Talim biter. Volgar başını sallar: “Elin ağır. İyi. Ova ağır ellere ihtiyaç duyar.”', 'Pencereden son kez bakarsın: ovanın öbür ucunda, Ak Kuleler’in ışıkları yanıp söner.'] },
              { intro: ['Elentha Ak Kuleleri. Mermer koridorlarda sabah türküsü değil, demirci çekici duyulur: barış uzun sürmedi.', 'Kral Edran seni balkona çağırır. “Şu ovayı görüyor musun? Vahran. Babam orada öldü, dedem de.” Uzakta, dağın yamacında ocak ateşleri.', '“Savaşı kazanmak istemiyorum,” der. “Bitirmek istiyorum. Önce kılıcını görelim.”'],
                outro: ['Talim biter. Edran gülümsemez ama gözleri yumuşar: “Söz verilecek kadar güçlüsün. Söz tutacak kadar da olmalısın.”', 'Balkondan son kez bakarsın: ovanın öbür ucunda, dağ salonlarının ocakları kızıl yanar.'] }) },
  { id: 2, roman: 'II', name: 'Kırılan Yemin', lvl: 10, kind: 'battle', play: 'Geçmişe dönüş savaşı: Dorrak ya da Seraine olarak Kızıl Ay gecesini oynarsın; sonda taş çatlar.',
    reward: [{ t: 'akce', n: 4000 }, { t: 'stone', g: 1, n: 2 }],
    hero: L('Dorrak', 'Seraine'),
    tale: L({ intro: ['Kragmir hükümdarı Dorrak üç oğlunu, Elentha hükümdarı Seraine ağabeyini yitirmişti. Taş Yemini’nin iki yüzüne ellerini bastılar; barış bir kış, bir bahar, bir yaz sürdü.', 'Kızıl Ay gecesinde kuyudan su içen çocuklar hastalandı. Dibinde Elentha şifacılarına ait türden mühürlü bir şişe bulundu.', 'Dorrak çekicini kaldırır. O gece iki halk tekrar savaşa sürüklenir.'],
                outro: ['Dorrak çekicini, Seraine kılıcını kaldırdığında taş yarıldı.', 'Sis içinde kül rengi cübbeli gölgeler iz bırakmadan çekildi. Savaş yeniden başladı.'] },
              { intro: ['Elentha hükümdarı Seraine ile Kragmir hükümdarı Dorrak kanlarını aynı ründe birleştirmişti. Hileyle iki halkı yeniden silaha sürükleyen de yemini bozmuş sayılacaktı.', 'Kızıl Ay gecesinde Elentha’nın elçisi ork kampında ölü bulundu. Göğsünde ork işi bir bıçak vardı.', 'Seraine kılıcını çeker. O gece iki halk tekrar savaşa sürüklenir.'],
                outro: ['İki hükümdar taşın önünde silahlarını kaldırdığında dikilitaş tepeden dibe yarıldı.', 'Sis içindeki kül rengi gölgeleri kimse görmedi. Savaş yeniden başladı.'] }) },
  { id: 3, roman: 'III', name: 'Demirdiş', lvl: 18, kind: 'battle', play: 'Genç Volgar’ın ilk savaşı: Ugrath düşer, Yerkıran el değiştirir.',
    reward: [{ t: 'akce', n: 7000 }, { t: 'yakut', n: 20 }],
    ally: L('Ugrath', 'Marven'),
    tale: L({ intro: ['Volgar on altı yaşında, babası Ugrath ile Vahran’a iner.', 'Ugrath oğluna sesini alçaltarak söyler: “Sen yatma, oğul. Mümkünse sen yatma.”'],
                outro: ['Volgar’ın dişi bir kalkan darbesiyle kırılır; Ugrath koltuk altındaki zırh aralığına giren mızrakla düşer ve Yerkıran’ı oğluna uzatır.', 'Volgar kırık dişinin yerine babasının düştüğü gün kırılan miğferlerden demir döktürür. Demirdiş adı böyle doğar.', 'Yıllar sonra Şaman Yashka üçüncü eli işaret eder. Volgar, Thrak’ın da aralarında olduğu izcilere iki halka ait olmayan izleri araştırma emri verir.'] },
              { intro: ['Vahran’da Elentha süvarisi Kragmir saflarına çarpar. Bu oynanabilir anı, savaşın karşı saftaki görünümüdür.'],
                outro: ['Ork savaşçısı Ugrath düşer; oğlu Volgar, bugünün Kragmir kralı, Yerkıran’ı devralır. Kırılan dişinin yerine demir döktürecektir.', 'Yıllar sonra Kragmir’in şamanı Yashka, barışı bozan elin iki halktan biri adına hareket etmediğini söyleyecektir.'] }) },
  { id: 4, roman: 'IV', name: 'Sözün Bedeli', lvl: 25, kind: 'puzzle', play: 'Arşiv bulmacası: Lira ile çift tabanlı sandık ve yarı yanmış tutanak.',
    reward: [{ t: 'akce', n: 9000 }, { t: 'stone', g: 2, n: 1 }],
    // Yarı yanmış tutanağın üç satırı; her satır için doğru parçayı seç (sıra: index)
    puzzle: [
      { q: 'Tutanak: Kızıl Ay’ın ikinci nöbetinde nerede yabancılar görüldü?', opts: ['Sarayda.', 'Dağ salonlarında.', 'İki kamp arasındaki derede.'], a: 2 },
      { q: 'Yabancılar nasıl giyinmişti?', opts: ['Kül renkli cübbeler.', 'Kragmir zırhları.', 'Elentha üniformaları.'], a: 0 },
      { q: 'Hangi halkın işaretini taşıyorlardı?', opts: ['Elentha’nın sancağını.', 'İkisinin de işaretini taşımıyorlardı.', 'Kragmir’in damgasını.'], a: 1 },
    ],
    tale: L({ intro: ['Ovanın öbür ucunda, Elentha kralı Edran’ın taç giydiği gece, saray arşivinde kral ve kız kardeşi Lira Kızıl Ay kayıtlarını arar.', 'Çift tabanlı bir sandıkta yarısı yanmış bir sınır nöbetçisi tutanağı bulurlar.'],
                outro: ['Kayıtta iki halkın işaretini taşımayan kül renkli yabancılar görülmüştür. Gerisi yanmıştır.', 'Edran tutanağın gizli kalmasını ister. Lira iki gece sonra ovaya iner.'] },
              { intro: ['Mareşal Marven yeni kral Edran’ı savaşa çağırır. Edran sorar: “Tarihi kim yazdı Mareşal?”', 'O gece Edran ve kız kardeşi Lira saray arşivinde çift tabanlı sandıktan yarı yanmış tutanağı çıkarır.'],
                outro: ['Tutanak iki kamp arasındaki derede kül renkli cübbeli yabancılar görüldüğünü söyler; hiçbir halka ait işaret taşımazlar.', 'Edran parşömeni gizler. Lira iki gece sonra ovaya iner.'] }) },
  { id: 5, roman: 'V', name: 'Üçüncü El', lvl: 32, kind: 'trail', play: 'İz sürme: Lira ve Thrak birlikte; gizlilik ve el işaretleri; ateşsiz kazan sahnesi.',
    reward: [{ t: 'akce', n: 12000 }, { t: 'yakut', n: 30 }],
    // İz sürme: her adımda Thrak’ın el işaretine doğru karşılığı ver (yanlış seçim gözcüyü uyandırır, adım baştan)
    puzzle: [
      { q: 'Thrak iki parmağını gözüne götürüp yere indiriyor.', opts: ['Eğil ve dur.', 'Koşarak öne geç.', 'Sesle seslen.'], a: 0 },
      { q: 'Lira avucunu açıp yana kaydırıyor.', opts: ['Sağdaki kayaya geç.', 'Olduğun yerde kal.', 'Ateş yak.'], a: 0 },
      { q: 'Thrak yumruğunu sıkıp kulağına götürüyor.', opts: ['Silahını çek.', 'Nefesini tut, dinle.', 'Geri dön.'], a: 1 },
      { q: 'Lira kazanı gösterip başını iki yana sallıyor.', opts: ['Kazana dokun.', 'Kazanı devir.', 'Uzaktan bak, yaklaşma.'], a: 2 },
    ],
    tale: L({ intro: ['Volgar’ın emriyle iz süren Thrak, Vahran’da Lira ile karşılaşır. İkisi aynı gri külü bulmuştur.', 'Birlikte izleri eski bir muharebenin kemikleriyle dolu çukura kadar sürerler; el işaretleriyle anlaşırlar.'],
                outro: ['Kül renkli cübbeliler bir ork ve bir Elentha miğferini ateşsiz kazandaki küle gömer. İki kişi ayrı yönlere, iki krallığa gider.', 'Lira ile Thrak Taş Yemini’ni araştırmak üzere yıkık gözcü taşında yeniden buluşmayı kararlaştırır.'] },
              { intro: ['Lira yanık tutanağın izini sürerken Kragmir izcisi Thrak ile karşılaşır. Ellerindeki kül aynıdır.', 'Birlikte kül rengi yabancıları takip eder, el işaretleriyle sessizce anlaşırlar.'],
                outro: ['Ateşsiz kazanda kül vardır; iki halkın miğferleri birlikte gömülür. İki cübbeli farklı krallıklara yönelir.', 'Lira ve Thrak, Taş Yemini’nin tanıklığını aramak üzere sözleşir ve kendi halklarına döner.'] }) },
  { id: 6, roman: 'VI', name: 'Kızıl Bahar', lvl: 40, kind: 'battle', play: 'Büyük meydan savaşı: dalga dalga; ortada iki kralın göz göze geldiği an.',
    reward: [{ t: 'akce', n: 18000 }, { t: 'stone', g: 2, n: 2 }],
    tale: L({ intro: ['Kragmir’in maden kampı basılmış, geride mavi Elentha sancağı bırakılmıştır. Volgar Yashka’nın uyarısına rağmen ordusuyla Vahran’a yürür.'],
                outro: ['Volgar karşısında yorgun bir genç kral görür. Edran yaralı bir orku korumaktadır. Mareşal Marven’in emirsiz hücum eden muhafızları araya girer.', 'Gün battığında kimse kazanmamıştır. Lira ve Thrak, ölülerin başındaki kül rengi gölgeleri görür ve gece taşa gitmeye karar verir.'] },
              { intro: ['Elentha köyleri yakılmış, yıkıntılarda ork baltaları bırakılmıştır. Edran Lira’ya inanır ama ordusunu ancak başında durarak engelleyebileceğini düşünür.'],
                outro: ['Edran karşısında yas taşıyan bir ork kralı görür; Marven’in muhafızları emirsiz hücum ederek iki kralın arasına girer.', 'Kimse kazanmamıştır. Lira ve Thrak gözcü taşında buluşur, kül rengi gölgeleri görür ve gece Taş Yemini’ne yönelir.'] }) },
  { id: 7, roman: 'VII', name: 'Taşın Sırrı', lvl: 50, kind: 'runes', play: 'Rün okuma: taşın iki yüzü iki dilde; Marven’in ihaneti duyulur; oynanabilir Marven sınaması.',
    reward: [{ t: 'akce', n: 25000 }, { t: 'yakut', n: 50 }],
    // Taşın iki yüzü: iki halkın yazısı birlikte okunur; her soruya taşın tanıklığındaki doğru karşılığı seç (a = doğru seçeneğin sırası)
    puzzle: [
      { q: 'Taşın gizli tanıklığını ne uyandırır?', opts: ['Bir kılıç.', 'İki halkın elleri birlikte.', 'Tek bir kralın kanı.'], a: 1 },
      { q: 'Konuğu öldüren ve kuyuyu zehirleyen kimdi?', opts: ['Aynı üçüncü el.', 'Dorrak.', 'Seraine.'], a: 0 },
      { q: 'Taş yemini kıranın adını nasıl bildirir?', opts: ['Elentha.', 'Küllerin Tarikatı.', 'Kragmir.'], a: 1 },
    ],
    boss: 'erlik',
    tale: L({ intro: ['Thrak ve Lira, Taş Yemini’nin iki yüzüne birlikte dokunur. Gizli satırlar belirir: yemini iki hükümdar değil, Küllerin Tarikatı kırmıştır.', 'Marven’in cübbelilerle konuşmasını gizlice duyarlar. O, köyleri ve madencileri hedef aldırmış; iki kralı teke tek dövüşe sürüklemeyi planlamıştır.', 'Kemiklerde kara bir uğur gören Şaman Yashka izcilerin ardından taşa gelmiştir. Sıradaki çatışma oynanış sınamasıdır: Yashka bu sınamada senin yanında savaşır; özgün anlatıda izciler fark edilmeden ayrılır.'],
                outro: ['Thrak çatlağın dibinde eskiden kopmuş bir taş parçası bulur: “Yemini o kırdı.”', 'İkili, Lira’nın atına ulaşmak için kuzeydeki dere yatağına çekilir.'] },
              { intro: ['Lira ve Thrak iki halkın yazısına birlikte dokunur. Taşın tanıklığı Küllerin Tarikatı’nı açığa çıkarır.', 'Lira, Marven’in kralları tuzağa çekme planını ve Elentha tahtı vaadini kendi kulaklarıyla duyar.', 'Sıradaki çatışma oynanış sınamasıdır; özgün anlatıda izciler fark edilmeden ayrılır.'],
                outro: ['Thrak çatlağın dibinde eskiden kopmuş, üzerinde tanıklık rünü bulunan bir taş parçasını alır.', 'İki izci şafakta kuzeydeki dere yatağına çekilir; krallara kanıtı ulaştırmalıdırlar.'] }) },
  { id: 8, roman: 'VIII', name: 'Tarihin Külleri', lvl: 60, kind: 'battle', play: 'Adsız karşısında iki kral yan yana; oynanabilir boss sınaması, özgün açık son korunur.',
    reward: [{ t: 'akce', n: 40000 }, { t: 'yakut', n: 100 }],
    tale: L({ intro: ['Marven’in çağrısıyla Volgar ve Edran çatlak taşın önünde teke tek dövüşe hazırlanır. Lira ile Thrak aynı atla yetişir.', 'Volgar sorar: “Bunu nereden buldun?” Thrak: “Arkanızdaki taşın dibinden.” İki kral tanıklığı okur ve silahlarını indirir.', 'Adsız, Küllerin Tarikatı’nın lideri, ortaya çıkar. İki kral artık aynı yöne döner. Savaş, bu açık sonun oynanabilir sınamasıdır.'],
                outro: ['Özgün anlatıda Adsız’ın kaderi kesinleşmez. İki kral çatlak taşın önünde yan yana, gri cübbelilerin karşısındadır.', 'Çatlağın en dibinde yeni bir rün belirmeye başlar. Ne yazdığını o gün kimse okumaz. Kül, Vahran’ın üzerine yağmaya devam eder.'] },
              { intro: ['Edran, kendi adına yapılan meydan okuma üzerine Volgar ile buluşur. Lira ve Thrak yetişip taşın tanıklığını ve Marven’in ihanetini anlatır.', 'İki kral silahlarını indirir. Küllerin Tarikatı’nın lideri Adsız taşın dibinden çıkar; tarikatın iki halkı yeniden savaşa sürüklediğini açıklar.', 'Volgar ile Edran yan yana durur. Savaş, bu açık sonun oynanabilir sınamasıdır.'],
                outro: ['Özgün anlatıda iki kralın ve Adsız’ın karşılaşması açık kalır; zafer veya barış kesinleşmez.', 'Kimsenin henüz görmediği yeni bir rün belirmeye başlar. Ne yazdığını o gün kimse okumaz. Kül, Vahran’ın üzerine yağmaya devam eder.'] }) },
];
export const DESTAN_BY = Object.fromEntries(DESTAN.map(c => [c.id, c]));
export const destanOf = p => { const d = (p.destan ||= {}); d.done ||= {}; d.pz ||= {}; return d; };
export const chapterOpen = (p, id) => { const C = DESTAN_BY[id]; return !!C && p.lvl >= C.lvl && (id === 1 || !!destanOf(p).done[id - 1]); };
export const chapterDone = (p, id) => !!destanOf(p).done[id];
export const otherFaction = f => (f === 'ocak' ? 'sancak' : 'ocak');
const isPuzzle = C => C.kind === 'puzzle' || C.kind === 'trail' || C.kind === 'runes';
export const needsBattle = C => C.kind === 'battle' || C.kind === 'runes';

// Bölüm savaşının kurulumu (modes.js destan.build). lvl: oyuncunun seviyesi (bölüm sınırında). Yardımcılar: botTeam (modes.js'ten)
const sc = (u, hp, atk) => ({ ...u, maxHp: Math.round(u.maxHp * hp), atk: Math.round(u.atk * atk), mag: Math.round(u.mag * atk) });
const zoneMobs = z => zoneNormals(ZONES[z - 1]);
export function destanSetup(p, C, env, { hero, botTeam }) {
  // Düşman seviyesi bölüm kuşağında kalır (açılış seviyesi … +8): yüksek seviyede yeniden oynanan bölüm kolaylaşır, zorlaşmaz
  const lvl = Math.max(C.lvl, Math.min(GAME.maxLevel, C.lvl + 8, p.lvl)), f = p.faction, foe = otherFaction(f), rand = env.rand;
  const mob = (z, r = 'n', k = 0.8) => sc(mobUnit(pickFrom(rand, zoneMobs(z)), lvl, r), k, k);
  const soldiers = (n, q, k = 0.75) => botTeam(env, lvl, q, foe, CLASS_KEYS.slice(0, n)).map(u => ({ ...sc(u, k, k), ai: true, npc: true, name: `${foe === 'ocak' ? 'Kragmir' : 'Elentha'} ${u.name.split(' ')[0]}` })); // npc (pve2): hikâye askeri; battle.js v91 pve yetenekleri iner
  const ally = (name, cls, side = f) => ({ ...botTeam(env, lvl, 0.6, side, [cls])[0], ai: true, name });
  switch (C.id) {
    case 1: return { waves: [[{ ...mob(1, 'n', 0.7), name: 'Talim Hasmı' }, { ...mob(1, 'n', 0.7), name: 'Talim Hasmı' }]], party: [hero], env: 'castle', title: `Destan I · ${C.name}` };
    case 2: return { waves: [soldiers(2, 0.35, 0.4), soldiers(3, 0.35, 0.4)], party: [{ ...sc(hero, 1.25, 1.15), name: C.hero[f] }], env: 'ashland', title: `Destan II · Kızıl Ay gecesi` };
    case 3: return { waves: [soldiers(2, 0.35, 0.45), soldiers(3, 0.35, 0.45), soldiers(3, 0.4, 0.5)], party: [hero, ally(C.ally[f], 'warrior')], env: 'steppe', title: `Destan III · ${C.name}` };
    case 6: return { waves: [soldiers(2, 0.35, 0.35), [mob(3, 'e', 0.55), mob(3, 'n', 0.55), mob(3, 'n', 0.55)], soldiers(3, 0.35, 0.35), [mob(3, 'e', 0.6), mob(3, 'n', 0.6), mob(3, 'n', 0.6)], soldiers(3, 0.4, 0.4)], party: [hero, ally(f === 'ocak' ? 'Thrak' : 'Lira', 'rogue')], env: 'steppe', title: `Destan VI · ${C.name}`, opts: {} };
    case 7: return { waves: [[mob(4, 'e', 0.75), mob(4, 'n', 0.75), mob(4, 'n', 0.75)], [{ ...sc(mobUnit(C.boss, lvl), 0.7, 0.8), name: 'Mareşal Marven', cult: true }, mob(4, 'e', 0.75)]], party: [hero, ally(f === 'ocak' ? 'Şaman Yashka' : 'Prenses Lira', f === 'ocak' ? 'priest' : 'rogue')], env: 'graveyard', title: `Destan VII · ${C.name}` };
    case 8: return { waves: [[mob(4, 'e', 0.8), mob(4, 'e', 0.8), mob(4, 'n', 0.8), mob(4, 'n', 0.8)], [{ ...sc(mobUnit('bozdag', lvl), 1.25, 0.85), name: 'Adsız', cult: true }, mob(4, 'e', 0.8)]], party: [hero, ally('Kral Volgar Demirdiş', 'warrior', 'ocak'), ally('Kral Edran', 'warrior', 'sancak')], env: 'graveyard', title: `Destan VIII · ${C.name}` };
    default: fail('bad-chapter', 'Bu bölüm savaşla oynanmaz.');
  }
}
export function finishChapter(p, C, out) {
  const d = destanOf(p);
  if (d.done[C.id]) return false;
  d.done[C.id] = 1;
  const got = grantAll(p, C.reward);
  if (out) { out.loot = [...(out.loot || []), ...got]; out.destan = C.id; }
  return got;
}
export const DESTAN_HANDLERS = {
  // Bulmaca / iz sürme / rün okuma: seçimler doğruysa bölüm (rün bölümünde yalnız bulmaca adımı) tamamlanır
  'destan.solve'(p, { id, picks }) {
    const C = DESTAN_BY[+id];
    if (!C || !isPuzzle(C)) fail('bad-chapter', 'Bu bölümde bulmaca yok.');
    if (!chapterOpen(p, C.id)) fail('locked', `Bu bölüm ${C.lvl}. seviyede ve bir önceki bölümden sonra açılır.`);
    if (!Array.isArray(picks) || picks.length !== C.puzzle.length || picks.some((x, i) => +x !== C.puzzle[i].a)) fail('wrong', 'Bir parça yerine oturmadı. Yeniden dene.');
    const d = destanOf(p);
    d.pz[C.id] = 1;
    if (C.kind === 'runes') return { id: C.id, battle: true };
    const loot = finishChapter(p, C) || [];
    return { id: C.id, done: true, loot };
  },
};
