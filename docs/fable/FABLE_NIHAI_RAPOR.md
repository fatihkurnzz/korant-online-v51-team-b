# Korant Online — Fable bağımsız nihai denetim ve geliştirme raporu (2026-11-30)

## Karar: ŞARTLI KABUL
Kaynak tek, tutarlı ve çalışır durumda; yerel regresyon tarayıcı dahil 25/25 geçiyor. Koşulsuz kabul verilmedi, çünkü
doğrulanmış P1 kusurlar açık: Meydan dengesi özgün R28 hedeflerini karşılamıyor (B-03), kurulum baskınlığı (B-04) ve
istemci taraflı savaşta hamle arama istismarı (B-07) sürüyor.

## Yapılanlar
- **Kaynak:** 18 parça ve 48 girdi doğrulandı; temiz yerel Git (ilk commit değiştirilmemiş ana taban), katmanlar ayrı commit.
- **Entegrasyon:** ana taban + Opus son katman + A02 hikâye + ortak mekanik V19 (B1 ekonomi dahil) + V82 PvP motoru +
  Neon ses/ekran katmanı (işlev düzeyinde). Kararlar: `FABLE_KAYNAK_CAKISMALARI.json`.
- **Motor:** `ENGINE_V = 90`. V11, V19 ve V82 ile başlamış savaşlar yeni motorda bayt eşit oynuyor; PvE ve grup kipleri V19 ile aynı.
- **Meydan dengesi:** eşleşme tablosu (`shared/meydan-denge.js`) ve yetkin kurulumlu rakip botlar.
- **Güvenlik:** giriş freni aşımı kapatıldı; kayıt, oturum, scrypt ve API sınırları eklendi.
- **Ses:** 5. kanal, çalışan kısma ve iç mekân süzgeci, kanal bazlı döngü, doğru bölge ezgisi, düzeltilmiş 3 NPC repliği,
  açılış müziği özgün kayıttan daha yüksek kalitede.
- **Test altyapısı:** taşınabilir koşucu, replay uyum testi, tarayıcı testleri çalışır hâle getirildi.

## Ölçülen sonuçlar
| Ölçüm | Sonuç |
|---|---|
| Regresyon (`bash test/calistir.sh tarayici`) | 25/25 GEÇTİ |
| R28 özgün araç, 4 seviye × 200 tohum çifti (230.400 savaş) | BAŞARISIZ: uzmanlık 16/32, sert eşleşme ihlali 58/224 |
| R29-meta, 4 seviye × 200 tohum çifti (179.200 savaş) | Kısmen: uzmanlık 27/32, sert ihlal 43/224 |
| Beraberlik / ilk hamle / halk | ≤ %0,23 / 46–50 / 50,0 — hedefte |
| Karşılaştırma pilotu (N=25) | V19: 149 ihlal · V82: 98 ihlal |
| 65. seviyeye süre (8 uzmanlık, tek tohum) | 38,3 / 35,6 / 30,8 / 26,8 gün (hedef 40/36/32/28) |

V82'de en iyi yanıt kurulumlarında büyücüler %74–90, Zırh Yaran %6–40 alıyordu (kalibrasyon tohumları); tablo sonrası
bağımsız ölçümde sekiz uzmanlığın çoğu hedef aralığında. Özgün R28'de Sur Bekçisi dört seviyede %28–35 kaldı.

## Kimlik koruması (doğrulandı)
- `shared/` içindeki 498 içerik adı tabanla aynı; kaybolan ya da değişen ad yok. Korant Online, Ares, Chitin, Mirage,
  Hell Breaker geçiş sayıları tabanla eşit. Yeni görünür ad: yalnız ses ayarındaki "Seslendirme" kanalı.
- Mevcut hiçbir sahne, başkent, arma ya da karakter görseli değiştirilmedi.
- Açılış müziği: beste ve kayıt aynı (özgün kayıtla korelasyon 0,98+); master `masters/audio/` altında, SHA-256 envanterle eşit.

## Tasarım değerleri
Değiştirilmedi: seviye 65, Meydan 45 aktör hamlesi, günlük 70/100, Bronz 500 Yakut, premium bonusları, 40/36/32/28 gün,
+5 örs koruması ve bir kademe düşme. B1 ekonomi değerleri ortak mekanik tabanıyla geldi ve kabul edildi.

## Açık işler (öncelik sırasıyla)
1. Meydan: Sur Bekçisi ve katman bazlı eşleşme ihlalleri; 54 seviye bağımsız tarama; kurulum baskınlığı için tasarım turu.
2. B-07: puanlı kiplerde sunucu adımlı ya da sunucuda otomatik savaş.
3. Grup kipleri, Kristal ve PvE doygunluk dengesi (teslimdeki açıklar aynen duruyor).
4. İngilizce arayüzde kalan metinler; 108 referansla ekran eşlemesi; görülmeyen ekranlar.
5. Yayın dosya sınırı (601 > 511), gerçek cihaz ölçümü, dinleme kabulü, lisans/üretim kayıtları (F-015, F-017).

## VARLIK_GEREKLI
- Bu turda yeni görsel ya da ses üretilmedi. Opus'un listesi (`docs/GEMINI_EKSIK_VARLIK_LISTESI.md`) geçerliliğini koruyor.
- `dragon_lightning__saldiri/vurulma.webp`: kullanım dışı (gold_dragon REV2.1 kullanıyor); yeniden üretim gerekmiyor.

## Yapılmayanlar
Dinleme kabulü, gerçek cihaz, gerçek oyuncu testi, 108 referans eşlemesi, EN taraması, 54 seviye taraması, grup/PvE
denge kabulü yapılmadı. Ekran incelemesi sınırlıdır: `FABLE_EKRAN_KABUL.json`.
