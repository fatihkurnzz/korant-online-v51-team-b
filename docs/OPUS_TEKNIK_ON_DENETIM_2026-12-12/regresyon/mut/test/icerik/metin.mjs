// Türkçe oyun metinlerinin kurallarla ve hikâyeyle tutarlılığı (Fable içerik denetimi, 30.11.2026).
// (1) Terim: "EXP" yok (terim XP); para birimleri Akçe ve Yakut (Altın/Elmas/Gem/Coin para olarak geçmez).
// (2) Metinde sabit yazılmış açılış seviyeleri ("Meydan seviye 12'de açılır", "(25. seviyede açılır)") kuraldaki değerle aynı.
// (3) Azami seviyeyi aşan seviye örneği yok; Rehber'deki formüller kuraldaki tabloyla aynı (XP eğrisi, maden yükseltme bedeli).
// (4) Temel yeteneklerin açılış seviyeleri öğretici metniyle aynı.
// (5) Destan: her halkın anlatısında bir karakter ilk geçtiği yerde tanıtılır (unvan, halk ya da ilişkiyle); "Thrak/Bran" gibi
//     iki halkın adı eğik çizgiyle birleşmiş yer tutucu yok; görev metinleri iki halka da uygun (öteki halkın özel adı yok).
// (6) Kendi halkına ait metin tablolarında (kral sözleri, NPC replikleri, Destan yoldaşları) karşı halkın kralı/başkenti konuşmuyor.
import { al, oku, listele, sayac, tarayiciTaklidi } from './ortak.mjs';

const S = sayac('metin');
tarayiciTaklidi();
const { UNLOCK, GAME, MINE, SKILL_POINTS_FROM_LEVEL, CLASS_KEYS, legacyXpNeed, xpNeed } = await al('shared/content.js');
const { SKILLS } = await al('shared/skills.js');
const { MQ } = await al('shared/anagorev.js');
const { DESTAN } = await al('shared/destan.js');
const { KULE } = await al('shared/kule.js');
const { YEMIN } = await al('shared/yemin.js');
const { BASKIN } = await al('shared/baskin.js');
const { ANIT } = await al('shared/anit.js');

// ---- Dize çıkarıcı: yorumlar atılır, '…' "…" `…` içerikleri (${…} → §) satır numarasıyla döner ----
function dizeler(dosya) {
  const src = oku(dosya), out = [];
  let i = 0, satir = 1;
  const ileri = () => { if (src[i] === '\n') satir++; i++; };
  while (i < src.length) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { while (i < src.length && src[i] !== '\n') ileri(); continue; }
    if (c === '/' && d === '*') { while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) ileri(); i += 2; continue; }
    if (c === '\'' || c === '"' || c === '`') {
      const bas = satir; let s = ''; ileri();
      while (i < src.length && src[i] !== c) {
        if (src[i] === '\\') { s += src[i + 1]; ileri(); ileri(); continue; }
        if (c === '`' && src[i] === '$' && src[i + 1] === '{') { ileri(); let k = 0; do { if (src[i] === '{') k++; if (src[i] === '}') k--; ileri(); } while (i < src.length && k > 0); s += '§'; continue; }
        if (c !== '`' && src[i] === '\n') break;
        s += src[i]; ileri();
      }
      ileri(); out.push({ dosya, satir: bas, s }); continue;
    }
    ileri();
  }
  return out;
}
const DOSYALAR = [...listele('shared'), ...listele('js')].filter(f => !/-png\.js$|\/(b2d|esya2?|item-icons|karakter-png|kd-png|hikaye-png|grafik5|gorsel|glif|npc-kare|p2\d|p3\d)[^/]*\.js$/.test(f));
const TUM = DOSYALAR.flatMap(dizeler).filter(x => /[a-zçğıöşü]{3}/i.test(x.s) && !/^[\w.\-/:#]+$/.test(x.s));
const yer = x => `${x.dosya}:${x.satir}`;

// (1) terim ve para birimi
for (const x of TUM) {
  S.t(!/\bE[Xx][Pp]\b/.test(x.s), `${yer(x)}: "EXP" yerine "XP"`, x.s.slice(0, 120));
  // Eşya/yaratık adlarındaki "Gold", "Elmas" serbest; yalnız miktarla birlikte para birimi gibi kullanılırsa kalır
  S.t(!/(\d|§)\s*(Elmas|Gem|Coin|Gold|[Aa]ltın)\b(?! (Lig|lig|Yüzük|Küpe|Ejder))|\b[Aa]ltın para\b/.test(x.s), `${yer(x)}: para birimi Akçe/Yakut`, x.s.slice(0, 120));
  S.t(!/(?<![="'.\w-])[Aa]kce\b(?!["'])|\bAKÇE\b/.test(x.s.replace(/<[^>]*>/g, ' ')) || !/ /.test(x.s), `${yer(x)}: "Akçe" yazımı`, x.s.slice(0, 120));
}

// Eski/yanlış terimler: sınıf adı Şifacı (Kragmir'de Şaman), "Rahibe" değil; Dipsiz Kuyu'nun yeni adı Avcı Seferi
for (const x of TUM) S.t(!/\bRahibe\b|Dipsiz Kuyu|Divan, kuyu/.test(x.s), `${yer(x)}: eski terim (Rahibe / Dipsiz Kuyu)`, x.s.slice(0, 120));

// (2) sabit açılış seviyeleri
const OZELLIK = [
  [/Canlı Meydan/, UNLOCK.live], [/Meydan/, UNLOCK.arena], [/[Kk]lan|Oba Ateşi/, UNLOCK.clan], [/Şan Divanı/, UNLOCK.hall], [/Avcı Seferi/, UNLOCK.well],
  [/Yeraltı Ocağı/, UNLOCK.depth], [/Mühürlü Oda/, UNLOCK.seal], [/Gök Yarığı/, UNLOCK.rift], [/Sancak Savaşı/, UNLOCK.banner], [/Hisar Kuşatması/, UNLOCK.siege],
  [/Uzmanlık/, UNLOCK.usta], [/Seri savaş/, UNLOCK.sweep], [/[Yy]etenek ağaç/, SKILL_POINTS_FROM_LEVEL], [/Kül Kulesi/, KULE.unlock], [/Taş Yemini/, YEMIN.unlock],
  [/Dünya Baskını/, BASKIN.lvl], [/Anıt Savaşı/, ANIT.minLevel],
];
let seviyeMetni = 0;
for (const x of TUM) {
  const m = x.s.match(/(?:\(|\b)(\d+)\. seviyede açılır|seviye (\d+)['’]?(?:de|da|te|ta) açılır|\((\d+)\. seviye,/);
  if (!m) continue;
  const n = +(m[1] || m[2] || m[3]), O = OZELLIK.find(([r]) => r.test(x.s));
  if (!O) continue;
  seviyeMetni++;
  S.t(n === O[1], `${yer(x)}: metindeki açılış seviyesi kuralla aynı (${O[0].source})`, `metin ${n} · kural ${O[1]} · "${x.s.slice(0, 110)}"`);
}

// (3) azami seviye, Rehber formülleri
for (const x of TUM) for (const [, n] of x.s.matchAll(/\b(\d{2,3})\. seviye/g)) S.t(+n <= GAME.maxLevel, `${yer(x)}: azami seviyeyi (${GAME.maxLevel}) aşan seviye örneği`, x.s.slice(0, 140));
const formulYanlis = [2, 30, 64].some(l => xpNeed(l) !== legacyXpNeed(l));
for (const x of TUM.filter(x => /50 × seviye \+ 8 × seviye²/.test(x.s))) S.t(!formulYanlis, `${yer(x)}: XP formülü metni kuraldaki eğriyle aynı değil (content.js xpNeed)`, x.s.slice(0, 120));
for (const x of TUM.filter(x => /seviye² × (\d+) akçe/.test(x.s))) { const k = +x.s.match(/seviye² × (\d+)/)[1]; S.t(k === MINE.upCost(1), `${yer(x)}: maden yükseltme bedeli metni kuralla aynı`, `metin ${k} · kural ${MINE.upCost(1)}`); }

// (4) temel yeteneklerin açılış seviyeleri
for (const cls of CLASS_KEYS) {
  const L = Object.values(SKILLS).filter(s => s.cls === cls && s.type === 'active' && !s.hidden && s.lvl < 99).map(s => s.lvl).sort((a, b) => a - b);
  for (const x of TUM.filter(x => /temel yetenek ([\d, ]+) ve (\d+)\. seviyede/.test(x.s))) {
    const m = x.s.match(/temel yetenek ([\d, ]+) ve (\d+)\. seviyede/), T = [...m[1].split(/,\s*/).map(Number), +m[2]];
    S.t(T.join() === L.join(), `${yer(x)}: ${cls} temel yetenek seviyeleri metinle aynı`, `metin ${T} · kural ${L}`);
  }
}

// (5) Destan: karakter ilk geçtiği yerde tanıtılır
const KARAKTER = ['Volgar', 'Edran', 'Lira', 'Thrak', 'Yashka', 'Marven', 'Dorrak', 'Seraine', 'Ugrath', 'Adsız'];
const TANITIM = /Kral|kral|Şaman|şaman|Prenses|Mareşal|mareşal|izci|kardeş|baba|oğl|hükümdar|lider|elçi|Kragmir|Elentha|ork|Demirdiş|Tarikat/;
for (const f of ['ocak', 'sancak']) {
  const gorulen = new Set();
  for (const C of DESTAN) for (const k of ['intro', 'outro']) for (const s of C.tale[f][k]) for (const ad of KARAKTER) {
    const i = s.indexOf(ad);
    if (i < 0 || gorulen.has(ad)) continue;
    gorulen.add(ad);
    const pencere = s.slice(Math.max(0, i - 45), i + ad.length + 45);
    S.t(TANITIM.test(pencere.replace(ad, '')), `Destan ${C.roman} ${f} ${k}: "${ad}" ilk geçtiği yerde tanıtılmıyor`, pencere);
  }
}
for (const x of TUM) for (const [m] of x.s.matchAll(/\b([A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,})\/([A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,})\b/g)) {
  const [a, b] = m.split('/');
  if (KARAKTER.includes(a) || KARAKTER.includes(b) || ['Bran', 'Corin', 'Nessa'].includes(a) || ['Bran', 'Corin', 'Nessa'].includes(b)) S.t(false, `${yer(x)}: iki karakter adı eğik çizgiyle birleşmiş yer tutucu`, x.s.slice(0, 120));
}
// Ana görevler iki halka da gösterilir: yalnız bir halkın izcisi/kralı/prensesi adıyla geçmez
const TEK_HALK = ['Thrak', 'Corin', 'Lira', 'Volgar', 'Edran', 'Marven', 'Bran', 'Nessa'];
for (const n of MQ) S.t(!TEK_HALK.some(a => n.acik.includes(a)), `MQ ${n.id}: metin iki halka da uygun (tek halka özgü ad yok)`, n.acik);
// Ana görev metinleri Destan'ın kronolojisiyle çelişmez: Taş Yemini Kızıl Ay gecesi (Destan II) yarılmıştır, "şimdi çatlıyor" denmez
for (const n of MQ) S.t(!/Taş Yemini çatlıyor/.test(n.acik), `MQ ${n.id}: Taş Yemini Destan II'de yarıldı; şimdiki zamanda "çatlıyor" denmez`, n.acik);
// Yeraltı Ocağı: "kor katları" 50. kattan sonradır (pvp.js CLIMB.deep); 50 ve altı kata "kor katı" denmez
for (const x of TUM) for (const [, n] of x.s.matchAll(/Kor katlarında (\d+)\. kat/g)) S.t(+n > 50, `${yer(x)}: ${n}. kat kor katı değil (kor katları 50'den sonra)`, x.s);

// (6) halka özel tablolar
const hub = oku('js/ui-hub.js');
const RAKIP = { ocak: /Edran|Ak Kuleler|Elentha adına/, sancak: /Volgar|Dağ Salonları|Kragmir bunu/ };
for (const f of ['ocak', 'sancak']) {
  const blok = hub.slice(hub.indexOf(`${f}: { name: 'Kral`), hub.indexOf('] }', hub.indexOf(`${f}: { name: 'Kral`)));
  S.t(blok.length > 50 && !RAKIP[f].test(blok), `ui-hub KINGS.${f}: kral sözleri kendi halkının bakışından`, blok.slice(0, 80));
}
const { SOZ } = await al('js/npc-soz.js');
for (const [k, R] of Object.entries(SOZ)) {
  const f = k.split(':')[1];
  if (!RAKIP[f]) continue;
  const metin = [R.ad, ...R.selamlama, ...R.basari, ...R.basarisizlik].join(' | ');
  S.t(!RAKIP[f].test(metin), `npc-soz ${k}: replikler kendi halkının bakışından`, metin.slice(0, 100));
}
S.bitir({ dize: TUM.length, dosya: DOSYALAR.length, seviyeMetni });
