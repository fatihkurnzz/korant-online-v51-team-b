// Açılışın 2. aşaması (main.js → oyunYukle): ilk dokunulabilir ekranda gerekmeyen bütün oyun modülleri. Sıra, eski main.js'in
// statik içe aktarma sırasıyla aynıdır (değerlendirme sırası korunur); 1. aşamada zaten yüklenmiş olanlar (ui-acilis, i18n, gfx,
// yukleme-metin, audio, orient) yeniden değerlendirilmez. Paketli yayında bu modül ve bağımlılıkları tek dosyadır (js/pk-oyun-*.js).
export { boot, act, LOCAL, locked, hasToken } from './api.js';
export { showLogin } from './ui-giris.js'; // kullanıcı adı + şifre (yeni sunucu)
export { preloadModels } from './skinned.js';
export { ACT } from './ui-core.js';
import './adlar-tr.js'; // Türkçe eşya/yetenek adları (dil katmanı, M5)
import './ui.js';
import './p33-canli.js'; // P33: harita canlılığı, gün evresi tonu, örs/seviye/ganimet geri bildirimi, performans ayarları (yalnız sunum)
export { loadPortraitOverrides } from './portraits.js';
export { gfx } from './gfx.js';
export { kdGorsel } from './ui-kaplama.js'; // Kül ve Demir görselleri (kd-png.js) → CSS değişkenleri
export { karakterYukle } from './karakter-png.js'; // P26 O15: karakter çizimleri (karakter-png-veri.js) tembel
export { karakterEkraniOnYukle } from './karakter-onyukle.js'; // 2. tur: karakter ekranının gösterdiği görseller
export { baskentOnYukle, savasOnYukleKarakter } from './ekran-onyukle.js'; // 2. tur: sıradaki ekranın gerekleri boşta
/** F-001 kayıt kurtarma kartı (yalnız yerel kipte, kayıt okunamazsa gösterilir) — tembel. */
export const kayitKartiYukle = () => import('./ui-kayit.js');
