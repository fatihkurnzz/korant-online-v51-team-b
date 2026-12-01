// Kullanıcı kabul paketi medyası: ekran görüntüleri, kanıt görselleri, oyun varlıkları, ses kopyaları/kesitleri, videolar
// → kullanici_kabul/{gorsel,ses,video}/ + kullanici_kabul/veri/medya_veri.js (window.KABUL_MEDYA).
// Oyun dosyalarını YALNIZ OKUR. Yeniden kodlama yalnız paket kopyasında yapılır.
// Kullanım: node tools/kabul/medya_uret.mjs [--taze] [--q880 45] [--q667 35]
//   önbellek: tools/kabul/.onbellek/{ham_ekran,ham_video,varlik}  (cek_ekran.js, cek_video.js, varlik_cikar.mjs üretir)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OYUN = path.join(KOK, 'oyun-son'), PK = path.join(KOK, 'kullanici_kabul'), ONB = path.join(KOK, 'tools/kabul/.onbellek');
const HAM = path.join(ONB, 'ham_ekran'), HAMV = path.join(ONB, 'ham_video'), VAR = path.join(ONB, 'varlik'), DOC = path.join(KOK, 'docs/fable');
const ARG = process.argv.slice(2); const sec = (k, d) => { const i = ARG.indexOf('--' + k); return i >= 0 ? ARG[i + 1] : d; };
const TAZE = ARG.includes('--taze'); const Q880 = +sec('q880', 40), Q667 = +sec('q667', 28);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'kabul-'));
const run = (c, a) => execFileSync(c, a, { stdio: ['ignore', 'ignore', 'pipe'] });
const rel = p => path.relative(PK, p).split(path.sep).join('/');
const yeni = (src, dst) => TAZE || !fs.existsSync(dst) || fs.statSync(dst).mtimeMs < fs.statSync(src).mtimeMs;
const uyari = [];
// Görsel → WebP (en/boy sınırı, kalite). IM ile ölçekle (PNG ara dosya, saydamlık korunur), ffmpeg libwebp ile kodla.
let n_ = 0;
function webp(src, dst, { w = 0, h = 0, q = 60, kirp = null } = {}) {
  if (!fs.existsSync(src)) { uyari.push('kaynak yok: ' + path.relative(KOK, src)); return null; }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  if (yeni(src, dst)) {
    const ara = path.join(TMP, 'a' + (n_++) + '.png'); const a = [src + '[0]']; if (kirp) a.push('-crop', kirp, '+repage');
    if (w || h) a.push('-resize', `${w || ''}x${h || ''}>`); a.push(ara); run('convert', a);
    run('ffmpeg', ['-v', 'error', '-y', '-i', ara, '-c:v', 'libwebp', '-q:v', String(q), '-pix_fmt', 'yuva420p', '-compression_level', '4', dst]); fs.rmSync(ara);
  }
  return rel(dst);
}
const boyut = f => { try { const o = execFileSync('identify', ['-format', '%w %h', f + '[0]']).toString().split(' ').map(Number); return o; } catch { return [0, 0]; } };

// ---------------- 1. Ekranlar ----------------
const P35 = JSON.parse(fs.readFileSync(path.join(DOC, 'P35_KARSILASTIRMA.json'), 'utf8'));
const TR = { Ahir_Ic_Mekan: 'Ahır (iç mekân)', Ansiklopedi_Rehber: 'Ansiklopedi / Rehber', Arkadaslar: 'Arkadaşlar', Ayarlar_Grafik_Onizleme: 'Ayarlar › Grafik önizleme', Bagimsiz_Canta: 'Çanta',
  Balik_Tut: 'Balık Tut', Basarimlar_Koleksiyon: 'Başarımlar / Koleksiyon', Baskent_Ana_Ekran_HUD: 'Başkent ana ekranı (HUD V2.1)', Bildirimler: 'Bildirimler', Buyuk_Ors: 'Büyük Örs', Cevrimici_Oduller: 'Çevrimiçi ödüller',
  Diyar_Haritasi: 'Diyar Haritası', Diyarin_Hali: 'Diyarın Hâli', Duyurular: 'Duyurular', Han: 'Han', Iksirci_Maelis: 'İksirci Maelis', Kader_Carki: 'Kader Çarkı', Karaborsa: 'Karaborsa', Karakter_Olusturma: 'Karakter oluşturma',
  Karakter_Secme: 'Karakter seçme', Karakter_Ustalik: 'Karakter / Ustalık', Klan: 'Klan (klansız lobi)', Klan_Obasi_HUD: 'Klan Obası (HUD)', Kral_Otagi: 'Kral Otağı', Kristal_Nobeti: 'Kristal Nöbeti', Maden: 'Maden',
  Menu_Cekmecesi: 'Menü çekmecesi', Meydan_Dovus: 'Meydan › Dövüş', Meydan_Marketi: 'Meydan › Market', Meydan_San_Divani: 'Meydan › Şan Divanı', Meydan_Sezonu: 'Meydan Sezonu', Ogretici_Orman: 'Öğretici orman',
  Ortak_Sunucu_Secimi: 'Sunucu seçimi', Ortak_Yukleme: 'Yükleme ekranı', Oyuncu_Pazari: 'Oyuncu Pazarı', PVE_Bolgeler: 'Kapı › Bölgeler', PVE_Dunya_Baskini: 'Kapı › Etkinlikler (Dünya Baskını)', PVE_Zindanlar: 'Kapı › Zindanlar',
  Posta: 'Posta', Premium: 'Premium', Profil: 'Profil', Promosyon_Kodu: 'Promosyon kodu', Saman_Yashka_Diyalogu: 'Şaman Yashka diyaloğu', Savas_Ici_Minimum_HUD: 'Savaş içi (en az HUD)', Savas_Oncesi_VS: 'Savaş öncesi (VS)',
  Savas_Sonucu_Zafer: 'Savaş sonucu (Zafer)', Siralama: 'Sıralama', Sohbet: 'Sohbet', Takvim_Yedi_Gun: 'Takvim (7 gün)', Tas_Yemini: 'Taş Yemini', Tuccar_Halvor: 'Tüccar Halvor', Vahran_Destani: 'Vahran Destanı',
  Yakut_Al: 'Yakut Al', Yemin_Pazari_HUD: 'Yemin Pazarı (çarşı)', Yetenekler_Agac: 'Yetenek ağacı',
  Ek_Sancak_Savasi: 'Sancak Savaşı', Ek_Anit_Savasi: 'Anıt Savaşı', Ek_Hisar_Kusatmasi: 'Hisar Kuşatması', Ek_Kul_Kulesi: 'Kül Kulesi', Ek_Gok_Yarigi: 'Gök Yarığı', Ek_Avci_Seferi: 'Avcı Seferi', Ek_Dunya_Baskini: 'Dünya Baskını', Ek_Raporlar: 'Savaş raporları' };
const p35bilgi = {}; for (const x of P35) { const ad = path.basename(x.referans, '.jpg').replace(/_(Elentha|Kragmir)$/, ''); const h = x.halk.startsWith('ortak') ? 'ortak' : x.halk; (p35bilgi[ad] ||= {})[h] = { durum: x.durum, oyun: x.oyun_ekrani, not: x.not }; }
const hamDosya = fs.existsSync(HAM) ? fs.readdirSync(HAM) : [];
const ekranAdlari = [...new Set(hamDosya.map(f => f.match(/^(.+)_(sancak|ocak)_\d+x\d+\.jpg$/)?.[1]).filter(Boolean))];
const tumAd = [...new Set([...Object.keys(p35bilgi), ...ekranAdlari])].sort((a, b) => (a.startsWith('Ek_') - b.startsWith('Ek_')) || (TR[a] || a).localeCompare(TR[b] || b, 'tr'));
const ekranlar = [];
for (const ad of tumAd) for (const h of ['sancak', 'ocak']) {
  const s880 = path.join(HAM, `${ad}_${h}_880x406.jpg`), s667 = path.join(HAM, `${ad}_${h}_667x375.jpg`);
  const b = p35bilgi[ad]?.[h] || p35bilgi[ad]?.ortak || null;
  const e = { id: `${ad}_${h}`, ad, baslik: TR[ad] || ad.replace(/_/g, ' '), halk: h, p35: !!p35bilgi[ad], durum: b?.durum || null, oyun: b?.oyun || null, not: b?.not || null };
  e.g880 = fs.existsSync(s880) ? webp(s880, path.join(PK, 'gorsel/ekran/880', `${ad}_${h}.webp`), { q: Q880 }) : null;
  e.g667 = fs.existsSync(s667) && !(ad.startsWith('Ek_') && e.g880) ? webp(s667, path.join(PK, 'gorsel/ekran/667', `${ad}_${h}.webp`), { q: Q667 }) : null;
  ekranlar.push(e);
}
const cekimRap = {}; for (const h of ['sancak', 'ocak']) { const f = path.join(HAM, `cekim_${h}.json`); if (fs.existsSync(f)) { const j = JSON.parse(fs.readFileSync(f, 'utf8')); cekimRap[h] = { tarih: j.tarih, hata: j.err?.length || 0, hatalar: (j.err || []).slice(0, 8), hazirlik: j.hazirlik, sonuc: j.sonuc }; } }

// ---------------- 2. Kanıt görselleri (önce/sonra, Yashka) ----------------
const K = (src, ad, o = {}) => webp(path.join(DOC, 'kanit', src), path.join(PK, 'gorsel/kanit', ad + '.webp'), { q: 40, w: 880, ...o });
const kanit = { yashka: {}, hud: [], menu: [], p35: [], orman: [] };
for (const f of fs.readdirSync(path.join(DOC, 'kanit/yashka')).filter(f => f.endsWith('.jpg'))) kanit.yashka[f.replace('.jpg', '')] = K('yashka/' + f, 'yashka/' + f.replace('.jpg', ''), { w: 880 });
for (const [h, H] of [['sancak', 'elentha'], ['ocak', 'kragmir']]) for (const sz of ['880x406', '667x375'])
  kanit.hud.push({ baslik: `Başkent HUD — ${H === 'elentha' ? 'Elentha' : 'Kragmir'} ${sz.replace('x', '×')}`, halk: h, once: K(`hud/once_${H}_${sz}.jpg`, `hud/once_${H}_${sz}`), sonra: K(`hud/sonra_${H}_${sz}.jpg`, `hud/sonra_${H}_${sz}`),
    simdi: ekranlar.find(e => e.ad === 'Baskent_Ana_Ekran_HUD' && e.halk === h)?.[sz.startsWith('880') ? 'g880' : 'g667'] || null });
for (const f of ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l667s']) if (fs.existsSync(path.join(DOC, 'kanit/menu', f + '.jpg'))) kanit.menu.push({ ad: f, gorsel: K(`menu/${f}.jpg`, `menu/${f}`, { w: 960, q: 36 }) });
for (const [ad, k, baslik, ne] of [['Buyuk_Ors', 'ors', 'Büyük Örs', '667\'de Onayla/İptal ilk görünümde altta kalıyordu → düğme satırı yapışkan, ekrana sığıyor'],
  ['Kristal_Nobeti', 'nobet', 'Kristal Nöbeti', 'sınıf rozetleri 9,5 px → 11 px, daire 18→20 px'], ['Diyarin_Hali', 'diyar', 'Diyarın Hâli', '"Maden +%10 · akçe −%5" üç noktayla kısalıyordu → alt satıra kayıyor'],
  ['Oyuncu_Pazari', 'pazar', 'Oyuncu Pazarı', '880\'de süzgeç satırı taşıyordu → açılır listeler'], ['Karakter_Secme', 'secme', 'Karakter seçme', '667\'de ad "ARDAN…" kısalıyordu → tam görünüyor'],
  ['Savas_Sonucu_Zafer', 'zafer', 'Savaş sonucu', '667\'de "Bölge hâkimiyeti" satırı 9,1 px → 11 px']]) {
  kanit.p35.push({ baslik, ne, once: K(`p35/yanyana/${ad}_880x406.jpg`, `p35/once_${ad}`, { w: 900 }),
    sonra: ['sancak', 'ocak'].flatMap(h => ['880'].map(s => ({ halk: h, boyut: s, g: fs.existsSync(path.join(DOC, `kanit/son/b22/${k}_${h}_${s}.jpg`)) ? K(`son/b22/${k}_${h}_${s}.jpg`, `p35/sonra_${k}_${h}_${s}`) : null }))).filter(x => x.g),
    simdi: ekranlar.filter(e => e.ad === ad).map(e => ({ halk: e.halk, g: e.g880 })) });
}
for (const f of fs.readdirSync(path.join(DOC, 'kanit/son/b23'))) kanit.orman.push({ ad: f.replace('.jpg', ''), g: K('son/b23/' + f, 'b23/' + f.replace('.jpg', ''), { w: 900 }) });

// ---------------- 3. Oyun varlıkları (gömülü modüllerden çıkarılmış; varlik_cikar.mjs) ----------------
const V = p => path.join(VAR, p); const I = p => path.join(OYUN, 'img', p);
const galeri = []; const bolum = (id, baslik, aciklama) => { const b = { id, baslik, aciklama, ogeler: [] }; galeri.push(b); return b; };
const ogeV = (b, src, ad, baslik, o = {}) => { if (!fs.existsSync(src)) { uyari.push('varlık yok: ' + path.relative(KOK, src)); return; }
  const k = webp(src, path.join(PK, 'gorsel/varlik', b.id, ad + '_k.webp'), { w: o.kw || 180, h: o.kh || 180, q: o.kq || 42 });
  const m = o.tek ? k : webp(src, path.join(PK, 'gorsel/varlik', b.id, ad + '.webp'), { w: Math.min(o.w || 480, 640), h: Math.min(o.h || 480, 640), q: o.q || 40 });
  b.ogeler.push({ id: b.id + ':' + ad, baslik, kucuk: k, orta: m, halk: o.halk || null, not: o.not || null, kaynak: o.kaynak || path.relative(KOK, src) }); };
const SINIF = { warrior: 'Savaşçı', rogue: 'Suikastçı', mage: 'Büyücü', priest: 'Şifacı' }, HALK = { sancak: 'Elentha', ocak: 'Kragmir' };
{ const b = bolum('karakter', 'Karakterler ve kahraman portreleri', 'Karakter oluşturma çizimleri (2 halk × 4 sınıf × 2 cinsiyet), yüz seçenekleri ve kahraman portreleri. Kaynak: js/karakter-png-veri.js, js/portre-png.js.');
  for (const h of ['sancak', 'ocak']) for (const c of ['warrior', 'rogue', 'mage', 'priest']) for (const g of ['m', 'f']) ogeV(b, V(`karakter-png-veri/${h}.${c}.${g}.webp`), `${h}_${c}_${g}`, `${HALK[h]} ${SINIF[c]} (${g === 'm' ? 'erkek' : 'kadın'})`, { halk: h, w: 280, h: 420 });
  for (const h of ['sancak', 'ocak']) for (const c of ['warrior', 'rogue', 'mage', 'priest']) ogeV(b, V(`portre-png/art.${c}.${h}.webp`), `portre_${h}_${c}`, `Portre: ${HALK[h]} ${SINIF[c]}`, { halk: h, w: 280 });
  for (const h of ['sancak', 'ocak']) for (const g of ['m', 'f']) for (let i = 0; i < 5; i++) ogeV(b, V(`karakter-png-veri/yuz.${h}.${g}.${i}.webp`), `yuz_${h}_${g}${i}`, `Yüz ${i + 1}: ${HALK[h]} ${g === 'm' ? 'erkek' : 'kadın'}`, { halk: h, tek: true, kw: 112, kh: 112 }); }
{ const b = bolum('npc', 'NPC portreleri', 'Diyalog portreleri (G4), çarşı figürleri (P23), dükkân/Han NPC\'leri. Not: npc-saman-kragmir ve eski orman Yashka portresi artık kullanılmıyor (ICERIK_KAPANIS §1).');
  const AD = { nessa: 'Nessa', bran: 'Bran', lira: 'Lira', corin: 'Corin', maelis: 'Maelis', halvor: 'Halvor', thrak: 'Thrak', yashka: 'Şaman Yashka', edran: 'Kral Edran', volgar: 'Kral Volgar' };
  for (const [k, a] of Object.entries(AD)) { ogeV(b, V(`gorsel-png/${k}.webp`), k, a + ' — portre', { w: 300 }); }
  for (const k of ['volgar', 'edran']) ogeV(b, V(`hikaye-png/${k}.webp`), 'hikaye_' + k, (k === 'volgar' ? 'Kral Volgar' : 'Kral Edran') + ' — hikâye portresi');
  for (const f of fs.existsSync(V('p23-npc-png')) ? fs.readdirSync(V('p23-npc-png')).filter(f => /_1\.webp$/.test(f)) : []) ogeV(b, V('p23-npc-png/' + f), 'figur_' + f.replace('_1.webp', ''), 'Çarşı figürü: ' + f.replace('npc-', '').replace('_1.webp', '') + (f.includes('saman-kragmir') ? ' (artık kullanılmıyor)' : ''), { w: 300 });
  for (const [m, k, a] of [['p24-ekran-png', 'npc_silahci', 'Silahçı'], ['p24-ekran-png', 'npc_zirhci', 'Zırhçı'], ['p24-ekran-png', 'npc_takici', 'Takıcı'], ['p25-c-png', 'npc_kahya', 'Kâhya'], ['p25-c-png', 'npc_sancak', 'Klan NPC (Elentha)'], ['p25-c-png', 'npc_ocak', 'Klan NPC (Kragmir)']])
    ogeV(b, V(`${m}/${k}.webp`), k, a, { w: 360 });
  ogeV(b, V('gp-p28-han/img_p28_han_hanci.webp'), 'hanci', 'Hancı', { w: 360 }); ogeV(b, V('p26-orman-png/yashka.webp'), 'orman_yashka_eski', 'Eski orman Yashka portresi (artık kullanılmıyor)', { w: 360 }); }
{ const b = bolum('hikaye', 'Hikâye görselleri ve Mini Dizi', 'Taş Yemini hikâye kareleri, diyar görseli ve 10 Mini Dizi kapağı. Kaynak: js/hikaye-png.js, js/gorsel-png.js.');
  for (const k of ['yemin-1', 'yemin-2', 'yemin-3', 'yemin-4', 'diyar']) ogeV(b, V(`hikaye-png/${k}.webp`), k, k.startsWith('yemin') ? 'Taş Yemini — kare ' + k.slice(-1) : 'Diyar', { w: 640, kw: 260 });
  for (let i = 1; i <= 10; i++) { const k = 'minidizi-' + String(i).padStart(2, '0'); ogeV(b, V(`gorsel-png/${k}.webp`), k, 'Mini Dizi ' + i, { w: 560, kw: 240 }); } }
{ const b = bolum('bolge', 'Binalar, bölgeler ve zindanlar', 'Şehir sahneleri, etkinlik/zindan kapakları, savaş arka planları ve harita/bina görselleri.');
  for (const s of ['sancak', 'ocak', 'carsi', 'klan-sancak', 'klan-ocak']) ogeV(b, I(`kd/sehir/${s}/sahne.webp`), 'sehir_' + s, { sancak: 'Elentha başkenti', ocak: 'Kragmir başkenti', carsi: 'Yemin Pazarı (çarşı)', 'klan-sancak': 'Klan Obası (Elentha)', 'klan-ocak': 'Klan Obası (Kragmir)' }[s], { w: 640, kw: 240, q: 38 });
  for (const [k, a] of [['koru-sancak', 'Koru (Elentha)'], ['koru-ocak', 'Koru (Kragmir)'], ['maden', 'Maden'], ['dipsiz-kuyu', 'Dipsiz Kuyu (Avcı Seferi)'], ['yeralti-ocagi', 'Yeraltı Ocağı (zindan)'], ['balik-tut', 'Balık Tut'], ['kristal-nobeti', 'Kristal Nöbeti'], ['dunya-baskini', 'Dünya Baskını']])
    ogeV(b, V(`gorsel-png/${k}.webp`), k, a, { w: 640, kw: 260 });
  for (let i = 1; i <= 5; i++) ogeV(b, V(`savas-arka-png/${i}.webp`), 'arka_' + i, `Savaş arka planı ${i} (iki sahne üst üste)`, { w: 480, kw: 200, q: 38 });
  for (const [m, k, a] of [['p23-maden-png', 'maden-elentha', 'Maden (Elentha)'], ['p23-maden-png', 'maden-kragmir', 'Maden (Kragmir)'], ['p23-taht-png', 'taht-elentha', 'Taht (Elentha)'], ['p23-taht-png', 'taht-kragmir', 'Taht (Kragmir)'],
    ['p24-ekran-png', 'map_carsi', 'Çarşı haritası'], ['p24-ekran-png', 'map_klan_sancak', 'Klan haritası (Elentha)'], ['p24-ekran-png', 'map_klan_ocak', 'Klan haritası (Kragmir)'], ['p24-ekran-png', 'ban_kervan', 'Kervan afişi'], ['p24-ekran-png', 'ban_karaborsa', 'Karaborsa afişi'],
    ['p24-ekran-png', 'ban_hisar_sancak', 'Hisar afişi (Elentha)'], ['p24-ekran-png', 'ban_hisar_ocak', 'Hisar afişi (Kragmir)'], ['p24-ekran-png', 'ban_sunucu_vs', 'Sunucu VS afişi'], ['p26-orman-png', 'bg', 'Eğitim Ormanı'], ['p23-profil-png', 'elentha', 'Profil arka planı (Elentha)'], ['p23-profil-png', 'kragmir', 'Profil arka planı (Kragmir)']])
    ogeV(b, V(`${m}/${k}.webp`), m.slice(0, 3) + '_' + k, a, { w: 560, kw: 220, q: 38 });
  ogeV(b, I('korant-acilis.jpg'), 'acilis', 'Açılış görseli', { w: 640, kw: 220, q: 38 }); ogeV(b, I('p28/bg_zafer_aniti.webp'), 'zafer_aniti', 'Zafer Anıtı', { w: 640, kw: 220, q: 38 });
  for (const k of ['card_hizli_av', 'card_meydan', 'card_san_divani', 'card_sefer']) ogeV(b, I(`p27/${k}.webp`), k, 'Kart: ' + k.replace('card_', '').replace(/_/g, ' '), { tek: true, kw: 300, kh: 300 }); }
// Yaratıklar ve bosslar: b2d-y*/o*/ob/yb/sancak/ocak altındaki kimlikler; bekleme2 olan = boss (2 evre)
{ const bb = bolum('boss', 'Bosslar', 'İki evreli boss çizimleri (bekleme pozu; ikinci evre ayrı öğe). Kaynak: js/b2d-y*.js, b2d-yb.js, b2d-ob.js, p26-savas-png.js.');
  const by = bolum('yaratik', 'Yaratıklar', 'Yaratık portreleri (küçük) ve bekleme pozu (büyük). Kaynak: js/b2d-*.js.');
  const modl = fs.existsSync(VAR) ? fs.readdirSync(VAR).filter(m => /^b2d-/.test(m) && !/^b2d-(sancak|ocak)$/.test(m)) : [];
  for (const m of modl.concat(['b2d-sancak', 'b2d-ocak'])) for (const id of fs.readdirSync(V(m)).sort()) {
    const d = V(`${m}/${id}`); if (!fs.statSync(d).isDirectory()) continue; const f = fs.readdirSync(d);
    if (/^(savasci|suikastci|buyucu|sifaci)-(kadin|erkek)$/.test(id)) continue;
    const ad = id.replace(/[-_]/g, ' ');
    if (f.includes('bekleme2.webp')) { ogeV(bb, path.join(d, 'bekleme.webp'), `${m}_${id}`, ad + ' — 1. evre', { tek: true, kw: 220, kh: 220, kaynak: `js/${m}.js › ${id}` }); ogeV(bb, path.join(d, 'bekleme2.webp'), `${m}_${id}_2`, ad + ' — 2. evre', { tek: true, kw: 220, kh: 220, kaynak: `js/${m}.js › ${id}` }); }
    else if (f.includes('bekleme.webp')) { const k = f.includes('portre.webp') ? path.join(d, 'portre.webp') : path.join(d, 'bekleme.webp');
      const kk = webp(path.join(d, 'bekleme.webp'), path.join(PK, 'gorsel/varlik/yaratik', `${m}_${id}.webp`), { w: 128, h: 128, q: 40 }); const mm = kk;
      by.ogeler.push({ id: `yaratik:${m}_${id}`, baslik: ad, kucuk: kk, orta: mm, kaynak: `js/${m}.js › ${id}` }); }
  }
  for (const k of ['boss_kul_lordu', 'boss_kadim']) ogeV(bb, V(`p26-savas-png/${k}.webp`), 'p26_' + k, k === 'boss_kul_lordu' ? 'Kül Lordu' : 'Kadim', { tek: true, kw: 220, kh: 220 }); }
{ const b = bolum('arma', 'Sancaklar, rozetler ve armalar', 'Halk armaları, logolar, Zafer Anıtı sancakları, rozet/madalya, kademe tacı, HUD arma parçaları.');
  ogeV(b, I('v51_armalar/amblem_elentha_g8.webp'), 'amblem_elentha', 'Arma: Elentha', { halk: 'sancak', tek: true, kw: 240, kh: 240, kq: 50 }); ogeV(b, I('v51_armalar/amblem_kragmir_g8.webp'), 'amblem_kragmir', 'Arma: Kragmir', { halk: 'ocak', tek: true, kw: 240, kh: 240, kq: 50 });
  for (const [m, k, a] of [['amblem-glif-png', 'logo', 'Logo'], ['amblem-glif-png', 'amblem-sancak', 'Amblem (Elentha)'], ['amblem-glif-png', 'amblem-ocak', 'Amblem (Kragmir)'],
    ['gp-p28-anit', 'img_p28_anit_bayrak_elentha', 'Zafer Anıtı sancağı (Elentha)'], ['gp-p28-anit', 'img_p28_anit_bayrak_kragmir', 'Zafer Anıtı sancağı (Kragmir)'], ['gp-p28-anit', 'img_p28_anit_zafer_sandigi', 'Zafer sandığı'],
    ['p25-a-png', 'rozet', 'Rozet'], ['p25-a-png', 'rozet_ocak', 'Rozet (Kragmir)'], ['p25-a-png', 'kart_celik', 'Kart: çelik'], ['p25-a-png', 'kart_altin', 'Kart: altın'], ['p25-a-png', 'kart_bronz', 'Kart: bronz'],
    ['p25-d-png', 'zafer', 'Zafer arması'], ['p25-b-png', 'fr_madalyon', 'Madalyon'], ['p23-giris-png', 'levha-sancak', 'Levha (Elentha)'], ['p23-giris-png', 'muhur-sancak', 'Mühür (Elentha)'], ['p23-giris-png', 'levha-ocak', 'Levha (Kragmir)'], ['p23-giris-png', 'muhur-ocak', 'Mühür (Kragmir)'],
    ['p24-ekran-png', 'k_sancak_crown_bronze', 'Taç: Bronz'], ['p24-ekran-png', 'k_sancak_crown_silver', 'Taç: Gümüş'], ['p24-ekran-png', 'k_sancak_crown_platinum', 'Taç: Platin'], ['p25-c-png', 'ic_sancak', 'Klan sancağı simgesi'], ['p25-c-png', 'ic_hisar', 'Hisar simgesi'],
    ['p24-ekran-png', 'k_sancak_title_banner', 'Başlık şeridi (Elentha)'], ['p24-ekran-png', 'k_ocak_title_banner', 'Başlık şeridi (Kragmir)']])
    ogeV(b, V(`${m}/${k}.webp`), m.slice(0, 4) + '_' + k, a, { tek: true, kw: 200, kh: 200, kq: 50 });
  ogeV(b, I('p27/lider_klan_sancak.webp'), 'lider_klan', 'Lider klan sancağı', { tek: true, kw: 200, kh: 200, kq: 50 }); ogeV(b, I('p27/vs_amblem.webp'), 'vs_amblem', 'VS amblemi', { tek: true, kw: 200, kh: 200, kq: 50 });
  for (const h of ['sancak', 'ocak', 'ortak']) { const d = V('v51-hud21-png/' + h); if (fs.existsSync(d)) for (const f of fs.readdirSync(d).filter(f => /^(crest|medal|medal_p|badge|banner|plaque|diamond)\.webp$/.test(f))) ogeV(b, path.join(d, f), `hud_${h}_${f.replace('.webp', '')}`, `HUD V2.1 ${f.replace('.webp', '')} (${h})`, { tek: true, kw: 200, kh: 200, kq: 50 }); } }
{ const b = bolum('binek', 'Binekler, Han ve başlangıç silahları', 'Ahır binekleri, Han içecekleri, İlk Alım Paketi silah kartları, Yakut paketleri ve eşya simgeleri.');
  for (const m of ['gp-p28-ahir', 'gp-p28-han', 'gp-silah', 'gp-p27-yakut']) if (fs.existsSync(V(m))) for (const f of fs.readdirSync(V(m)).sort()) if (!/hanci/.test(f)) ogeV(b, V(`${m}/${f}`), m + '_' + f.replace(/\.\w+$/, ''), f.replace(/^img_p2\d_|^img_silah_/, '').replace(/\.\w+$/, '').replace(/_/g, ' '), { tek: true, kw: 220, kh: 220 });
  // Eşya simgeleri: tek levha (montaj)
  const ed = V('esya-png-veri'); if (fs.existsSync(ed)) { const lev = path.join(TMP, 'esya.png'); const fl = fs.readdirSync(ed).filter(f => f.endsWith('.webp')).sort().map(f => path.join(ed, f));
    if (TAZE || !fs.existsSync(path.join(PK, 'gorsel/varlik/binek/esya_levha.webp'))) run('montage', [...fl, '-tile', '12x', '-geometry', '72x72+2+2', '-background', '#1b1712', lev]);
    if (fs.existsSync(lev) || fs.existsSync(path.join(PK, 'gorsel/varlik/binek/esya_levha.webp'))) { const o = fs.existsSync(lev) ? webp(lev, path.join(PK, 'gorsel/varlik/binek/esya_levha.webp'), { q: 60 }) : 'gorsel/varlik/binek/esya_levha.webp';
      b.ogeler.push({ id: 'binek:esya_levha', baslik: `Eşya simgeleri (${fl.length})`, kucuk: o, orta: o, kaynak: 'js/esya-png-veri.js' }); } } }
// Animasyon: kahraman poz şeritleri + efekt şeritleri (CSS ile oynatılır) + videolar
const anim = { pozlar: [], efektler: [], videolar: [] };
{ const PZ = ['bekleme', 'saldiri-hazirlik', 'saldiri-vurus', 'buyu', 'vurulma', 'yere-dusus', 'zafer'];
  const SK = { savasci: 'Savaşçı', suikastci: 'Suikastçı', buyucu: 'Büyücü', sifaci: 'Şifacı' };
  for (const h of ['sancak', 'ocak']) for (const s of Object.keys(SK)) for (const g of ['erkek', 'kadin']) { const d = V(`b2d-${h}/${s}-${g}`); if (!fs.existsSync(d)) continue;
    const dst = path.join(PK, 'gorsel/anim/poz', `${h}_${s}_${g}.webp`);
    if (TAZE || !fs.existsSync(dst)) { const lev = path.join(TMP, `poz_${h}_${s}_${g}.png`); run('convert', [...PZ.map(p => path.join(d, p + '.webp')).filter(fs.existsSync).map(f => f + '[0]'), '-resize', 'x150', '+append', lev]); webp(lev, dst, { q: 42 }); }
    anim.pozlar.push({ id: `poz:${h}_${s}_${g}`, baslik: `${HALK[h]} ${SK[s]} (${g})`, halk: h, gorsel: rel(dst), pozlar: PZ }); }
  for (const f of fs.existsSync(V('vfx-png')) ? fs.readdirSync(V('vfx-png')).sort() : []) { const src = V('vfx-png/' + f); const [w, hh] = boyut(src); const kare = hh ? Math.round(w / hh) : 12;
    const g = webp(src, path.join(PK, 'gorsel/anim/vfx', f), { h: 80, q: 45 }); anim.efektler.push({ id: 'vfx:' + f.replace('.webp', ''), baslik: f.replace('.webp', ''), gorsel: g, kare, kaynak: 'js/vfx-png.js' }); } }
{ const VK = { yakin: [['yakin', 'Yakın dövüş (Savaşçı, 1-1)', 'savas_bas', 3, 9]], buyu: [['buyu', 'Büyü (Büyücü, 2-10)', 'savas_bas', 3, 10]], boss: [['boss', 'Boss girişi: Sisli Çukur 25 (Şifacı)', 'savas_bas', 0, 10]], sifa: [['sifa', 'Şifacı boss savaşı: Kızıl Bahar 25 (yetenekler, kalkan; şifa anı kayıtta yok)', 'savas_bas', 3, 12]] };
  for (const h of ['sancak', 'ocak']) for (const [sen, parcalar] of Object.entries(VK)) {
    const src = path.join(HAMV, `${h}_${sen}.webm`), zf = path.join(HAMV, `${h}_${sen}_zaman.json`); if (!fs.existsSync(src) || !fs.existsSync(zf)) { uyari.push(`video yok: ${h}_${sen}`); continue; }
    const z = JSON.parse(fs.readFileSync(zf, 'utf8')); const kes = [...parcalar]; if (sen === 'yakin' && z.olay.sonuc) kes.push(['zafer', 'Zafer ekranı', 'sonuc', -1, 5]);
    for (const [k, baslik, olay, bas, sure] of kes) { const t = z.olay[olay]; if (t == null) { uyari.push(`video olayı yok: ${h}_${sen} ${olay}`); continue; }
      const dst = path.join(PK, 'video', `${h}_${k}.mp4`), pos = path.join(PK, 'video', `${h}_${k}.webp`); fs.mkdirSync(path.dirname(dst), { recursive: true });
      const ss = Math.max(0, t + bas);
      if (TAZE || !fs.existsSync(dst)) run('ffmpeg', ['-v', 'error', '-y', '-ss', ss.toFixed(2), '-i', src, '-t', String(sure), '-an', '-vf', 'scale=640:-2,fps=24', '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst]);
      if (TAZE || !fs.existsSync(pos)) { const jp = path.join(TMP, `p_${h}_${k}.png`); run('ffmpeg', ['-v', 'error', '-y', '-ss', String(Math.min(sure - 0.5, 2)), '-i', dst, '-frames:v', '1', jp]); webp(jp, pos, { w: 640, q: 45 }); }
      anim.videolar.push({ id: `video:${h}_${k}`, baslik, halk: h, dosya: rel(dst), poster: rel(pos), sure, kaynak: `${path.basename(src)} @ ${ss.toFixed(1)} sn`, sonuc: z.sonucMetin || null, vs: z.vsMetin || null, sinif: z.secilenSinif || null }); }
  } }

// ---------------- 4. Ses ----------------
const MAN = JSON.parse(fs.readFileSync(path.join(DOC, 'ses/SES_MANIFEST.json'), 'utf8'));
const ses = {}; const KESIT = +sec('kesit', 30);
const sure = f => { try { return +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim(); } catch { return 0; } };
const kopya = (src, dst) => { fs.mkdirSync(path.dirname(dst), { recursive: true }); if (yeni(src, dst)) fs.copyFileSync(src, dst); return rel(dst); };
const kesitKopya = (src, dst, t) => { fs.mkdirSync(path.dirname(dst), { recursive: true }); if (yeni(src, dst)) run('ffmpeg', ['-v', 'error', '-y', '-i', src, '-t', String(t), '-c', 'copy', '-map_metadata', '-1', dst]); return rel(dst); };
const parca = (src, dst, bas, s, o = {}) => { fs.mkdirSync(path.dirname(dst), { recursive: true }); if (yeni(src, dst)) run('ffmpeg', ['-v', 'error', '-y', '-ss', String(bas), '-i', src, '-t', String(s), '-c:a', 'aac', '-b:a', o.br || '96k', ...(o.mono ? ['-ac', '1'] : []), dst]); return rel(dst); };
for (const m of MAN.kimlikler.muzik) { const src = path.join(OYUN, m.dosya_m4a); const s = m.gercek_sure_sn || sure(src); const tam = s <= KESIT + 5;
  ses[m.id] = { tur: 'muzik', dosya: tam ? kopya(src, path.join(PK, 'ses/muzik', m.id + '.m4a')) : kesitKopya(src, path.join(PK, 'ses/muzik', m.id + '_kesit.m4a'), KESIT), kesit: !tam, sure: tam ? s : KESIT, tam_sure: Math.round(s), lisans: m.lisans, kaynak: m.dosya_m4a }; }
for (const m of MAN.kimlikler.eski_muzik) { const mp3 = (m.urls || m.dosyalar || []).find(u => u.endsWith('.mp3')); if (!mp3) continue; const src = path.join(OYUN, mp3); const s = sure(src); const tam = m.ad === 'intro';
  ses[m.ad] = { tur: 'eski_muzik', dosya: tam ? kopya(src, path.join(PK, 'ses/muzik', m.ad + '.mp3')) : kesitKopya(src, path.join(PK, 'ses/muzik', m.ad + '_kesit.mp3'), KESIT), kesit: !tam, sure: tam ? s : KESIT, tam_sure: Math.round(s), lisans: m.lisans, kaynak: mp3 }; }
{ const mst = path.join(KOK, 'masters/audio/intro_ozgun_master_128k.mp3'); if (fs.existsSync(mst)) ses['intro_master'] = { tur: 'eski_muzik', dosya: kesitKopya(mst, path.join(PK, 'ses/muzik/intro_master_kesit.mp3'), 20), kesit: true, sure: 20, tam_sure: Math.round(sure(mst)), lisans: 'KISMI', kaynak: 'masters/audio/intro_ozgun_master_128k.mp3', not: 'Özgün master (karşılaştırma için ilk 20 sn)' }; }
// Ortam: dinleme listesinde adı geçenler (dikiş/seviye işaretli) ÖZGÜN dosya kopyası; diğerleri boyut sınırı için paket kopyasında AAC 64k'ya yeniden kodlanır.
const AMB_OZGUN = new Set([...fs.readFileSync(path.join(DOC, 'ses/DINLEME_KONTROL_LISTESI.md'), 'utf8').matchAll(/amb_[a-z_]+/g)].map(m => m[0]));
const yenidenKodla = (src, dst, br) => { fs.mkdirSync(path.dirname(dst), { recursive: true }); if (yeni(src, dst)) run('ffmpeg', ['-v', 'error', '-y', '-i', src, '-c:a', 'aac', '-b:a', br, '-map_metadata', '-1', dst]); return rel(dst); };
for (const m of MAN.kimlikler.ortam) { const src = path.join(OYUN, m.dosya_m4a); const oz = AMB_OZGUN.has(m.id);
  ses[m.id] = { tur: 'ortam', dosya: oz ? kopya(src, path.join(PK, 'ses/ortam', m.id + '.m4a')) : yenidenKodla(src, path.join(PK, 'ses/ortam', m.id + '_64k.m4a'), '64k'), kesit: false, sure: Math.round(m.sure_harita || sure(src)), lisans: m.lisans, kaynak: m.dosya_m4a, dongu: true,
    kodlama: oz ? 'özgün dosya kopyası' : 'paket kopyası AAC 64k (özgün ~98k; dikiş/kalite kesin kararı oyun içinde)' }; }
const sprite = { sfx: path.join(OYUN, 'audio/v51/sfx.m4a'), npc_elentha: path.join(OYUN, 'audio/v51/npc-elentha.m4a'), npc_kragmir: path.join(OYUN, 'audio/v51/npc-kragmir.m4a') };
for (const m of MAN.kimlikler.sfx) { const [bas, s] = m.nokta || []; if (s == null) continue; ses[m.id] = { tur: 'sfx', dosya: parca(sprite.sfx, path.join(PK, 'ses/sfx', m.id + '.m4a'), bas, s), kesit: false, sure: s, lisans: m.lisans, kaynak: `audio/v51/sfx.m4a @ ${bas}+${s} sn`, kodlama: 'sprite parçası, AAC 96k yeniden kodlandı (paket kopyası)' }; }
for (const m of MAN.kimlikler.npc) { const [bas, s] = m.nokta || []; if (s == null) continue; const sp = m.halk === 'kragmir' ? sprite.npc_kragmir : sprite.npc_elentha;
  ses[m.id] = { tur: 'npc', halk: m.halk, metin: m.metin, dosya: parca(sp, path.join(PK, 'ses/npc', m.id + '.m4a'), bas, s, { br: '64k', mono: true }), kesit: false, sure: s, lisans: m.lisans, kaynak: `${path.relative(OYUN, sp)} @ ${bas}+${s} sn`, kodlama: 'sprite parçası, AAC 64k tek kanal yeniden kodlandı (paket kopyası)' }; }

// ---------------- 5. Yaz ----------------
const topla = d => { let t = 0, n = 0; if (!fs.existsSync(d)) return [0, 0]; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { const [a, b] = topla(p); t += a; n += b; } else { t += fs.statSync(p).size; n++; } } return [t, n]; };
const out = { uretim: new Date().toISOString(), ayar: { q880: Q880, q667: Q667, kesit_sn: KESIT }, ekranlar, cekim: cekimRap, kanit, galeri, anim, ses, uyari };
fs.mkdirSync(path.join(PK, 'veri'), { recursive: true });
fs.writeFileSync(path.join(PK, 'veri/medya_veri.js'), '// OTOMATİK: node tools/kabul/medya_uret.mjs — elle düzenlemeyin.\nwindow.KABUL_MEDYA = ' + JSON.stringify(out) + ';\n');
fs.rmSync(TMP, { recursive: true, force: true });
const bolumBoyut = Object.fromEntries(['gorsel/ekran', 'gorsel/kanit', 'gorsel/varlik', 'gorsel/anim', 'ses', 'video', 'veri'].map(d => [d, +(topla(path.join(PK, d))[0] / 1048576).toFixed(2)]));
const [tot, nf] = topla(PK);
console.log(JSON.stringify({ ekran: ekranlar.length, ekran_eksik: ekranlar.filter(e => !e.g880 || (e.p35 && !e.g667)).map(e => e.id), ses: Object.keys(ses).length, video: anim.videolar.length, galeri: galeri.map(b => b.id + ':' + b.ogeler.length), MB: bolumBoyut, toplam_MB: +(tot / 1048576).toFixed(2), dosya: nf, uyari: uyari.slice(0, 20) }, null, 1));
