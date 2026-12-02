// Veri: GPT 6.2 yükleme metinleri (KORANT_GPT_TESLIM yukleme_metinleri.json, sürüm KORANT-v40-1dda167): 4 bölge, 5 zindan, 20 ipucu.
// P33 kuralları (GPT): yalnız GERÇEK yükleme sırasında gösterilir (açılış yükleme ekranı; savaş öncesi perde savasHazirla beklerken),
// sahte gecikme eklenmez; zindan metni yeni lore/mekanik iddiası değildir.
// İngilizce (2 Ara 2026, kullanıcı kararı; P33 "EN'de boş" kuralı kalktı): metinler oyun dilinde verilir (tr(), js/i18n/en-ui.js EN_EXTRA).
import { tr } from './i18n.js';
export const BOLGE = {
 "1": {
  "ad": "Vahran Ovası",
  "metin": "Üç yüz yıldır kanla sulanan ovanın uzun otları, unutulmuş kemikleri saklar. Yaban sürüleri ve kurtlar eski savaşların izinde dolaşır."
 },
 "2": {
  "ad": "Kül Geçidi",
  "metin": "Sönmüş yanardağın eteğinde ince gri kül birikir. Dar geçitte taş ve gölge arasındaki tehlikeler yolcuları bekler."
 },
 "3": {
  "ad": "Kızıl Bahar Meydanı",
  "metin": "İki ordunun çarpıştığı bu yerde o yıl çiçek açmadı. Gri gölgeler hâlâ eski muharebenin izlerini takip eder."
 },
 "4": {
  "ad": "Sisli Çukur",
  "metin": "Ovanın kuzeyindeki sis, eski muharebenin kemiklerini örter. Küllerin Tarikatı ateşsiz kazanın çevresinde toplanır."
 }
};
export const ZINDAN = {
 "well": {
  "ad": "Avcı Seferi",
  "metin": "İzleri takip et; seçtiğin rota karşılaşacağın yaratıkları belirler."
 },
 "depth": {
  "ad": "Yeraltı Ocağı",
  "metin": "Taşın altında eski ocakların sessizliği hüküm sürer. Derinliklere hazırlıksız girme."
 },
 "rift": {
  "ad": "Gök Yarığı",
  "metin": "Yarığın eşiğinde gökyüzü uzak görünür. Yoluna çıkacak tehlikelere karşı hazırlığını tamamla."
 },
 "seal": {
  "ad": "Mühürlü Oda",
  "metin": "Mührün ardında sessiz bir oda bekler. Eşiği aşmadan önce donanımını gözden geçir."
 },
 "kule": {
  "ad": "Kül Kulesi",
  "metin": "Külün örttüğü kule, yükseldikçe yeni sınavlar vaat eder. Her adımda gücünü ölç."
 }
};
export const IPUCU = [
 "Çantandaki silahı kuşanmadan savaşta kullanamazsın.",
 "Yeteneklerini savaştan önce gözden geçir.",
 "Mana tüketimini takip et.",
 "İksirlerini savaş öncesinde hazırla.",
 "Düşmanın zayıflıklarını incele.",
 "Kalkan etkisi alınan hasarı emer.",
 "Sersemleme ve Donma hedefin sırasını kaybetmesine neden olur.",
 "Çürüme alınan şifayı yarıya indirir.",
 "Kırık Zırh savunmayı azaltır.",
 "Sağlamlık fiziksel hasara karşı etkilidir.",
 "Yetenek ağacını sınıfının rolüne göre seç.",
 "Örs işleminin olası sonuçlarını onaylamadan önce oku.",
 "Kullanmadığın eşyaları satmadan veya parçalamadan önce kontrol et.",
 "Han içeceklerinin bonuslarını karşılaştır.",
 "Ahırda yoldaşlarını yönetebilirsin.",
 "Kapı üzerinden bölge ve aşama seçebilirsin.",
 "Savaş hızını 1x ile 3x arasında ayarlayabilirsin.",
 "Görev Defteri üzerinden ilerlemeni takip et.",
 "Günlük sıfırlama UTC+3 gece yarısında gerçekleşir.",
 "Haftalık sıfırlama pazartesi 00.00 UTC+3 saatindedir."
];
const dil = s => { try { return tr(s); } catch { return s; } };
/** Rastgele ipucu (oyun dilinde). */
export const ipucu = () => dil(IPUCU[Math.floor(Math.random() * IPUCU.length)]);
/** Savaş bağlamının yükleme metni (oyun dilinde): { ad, metin } ya da null. args: startBattle bağımsız değişkeni ({ stage: 'bölge-no' } ya da { mode }). */
export function savasMetni(args) {
  if (!args) return null;
  const z = (!args.mode || args.mode === 'stage') && args.stage ? +String(args.stage).split('-')[0] : 0;
  const m = args.mode && ZINDAN[args.mode] ? ZINDAN[args.mode] : BOLGE[z];
  return m ? { ad: dil(m.ad), metin: dil(m.metin) } : null;
}
