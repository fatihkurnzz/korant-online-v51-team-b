# Korant Online V51 — Fable bağımsız nihai kabul raporu (2. tur)

**Karar: ŞARTLI KABUL.** Tam kabul verilmedi: açık bir P1 denge kusuru (B-04) ve karşılanmamış kabul ölçütleri var.
Oyun yayımlanmadı, mağaza başvurusu yapılmadı, gerçek para/ödeme sistemi eklenmedi.

Kaynak: motor ENGINE_V 91 · denge kabul commit'i `31feea9f030b0559128aec6d0eb64bcb23e58054` · shared SHA-256 `1cb0963e6d4532a60fb8958ffcf8a29cd85d729dab66aa823d2d20e7ea89844a`
(bu commit'ten sonrakiler yalnız `docs/` değiştirir).

## Tam kabulü engelleyenler
1. **B-04 (P1) kurulum üstünlüğü.** Sur Bekçisi çift el topuzla, R28'in ölçtüğü tek el kılıçlı kuruluma göre çok daha güçlü
   (Sv30: varsayılan rakiplere karşı %52 → %73). Tamamlayıcı R29 ölçümü 4 referans seviyede 56 ihlal veriyor (Sur %62–72).
   Uzmanlık düzeyindeki katsayı bunu gideremez; silah dengesi için tasarım kararı gerekir.
2. **Özgün R28 tam geçmedi.** 54 seviye × 200 bağımsız tohum (2 419 200 savaş): 3024 eşleşme kapısından 6'sı ve 432 uzmanlık
   aralığından 6'sı sınırı en çok 1,5 puan aşıyor. Beraberlik ≤ %0,25, ilk hamle 45,3–50,5, halk 50,0. Ölçüt ve araç değiştirilmedi;
   kabul tohumlarına bakarak yeniden ayar yapılmadı.
3. **Grup kapısı (45–55)** Sancak/Anıt'ta bütün hücrelerde karşılanmadı (Otacı/Büyübozan %76–90 → %51–65).
4. **Dinleme kabulü yapılamadı; ses lisans kayıtları yok** (dış bağımlılık).
5. **Şaman Yashka'nın iki farklı onaylı portresi** (tasarım kararı).

## Bu turda kapatılanlar
| Alan | Sonuç |
|---|---|
| Hamle arama açığı (B-07) | Sunucu-otoriteli savaş: hamle başına sunucu adımı, hamleden sonra açıklanan nonce; Kristal ortak odası dahil |
| Güvenlik | 4 yeni açık kapatıldı (tek istekle sunucu çökmesi P0, yapay pazar arbitrajı P1, …); 24 gerçek HTTP testi |
| Meydan | Eşleşme tablosu kaldırıldı; uzmanlık katsayısı + ekipman kademesi telafisi + kademe başına karşı-üstünlük freni |
| PvE / toplu | Haydut oyun sonu, etkinlik hasar payı, Avcı Seferi, Hisar kilidi (134→12), Akın tur sınırı (239→0), Destan/Yemin |
| HUD V2.1 | İki halkta gerçek başkent ekranında; boş simge / ölü bağlantı yok; dokunma alanı ≥44 px |
| 108 P35 referansı | 82 uygun, 12 düzeltildi, 14 açık (küçük); ulaşılamayan yok |
| Menüler | 19 pencere derli toplu modal |
| İçerik / dil / ses | 25 içerik, 28 İngilizce metin, 12 ses kusuru düzeltildi |
| Paketleme | Yayın dosyası 601 → 502 (sınır 511); replay testleri git geçmişi olmadan 1024/1024 |
| Regresyon | `bash test/calistir.sh tarayici` TÜMÜ GEÇTİ |

## İlerleme ve ekonomi
65. seviye (günde 70 giriş referans politikası, 96 koşu): 38,1 / 35,8 / 30,3 / 27,0 gün; hedef 40/36/32/28. XP eğrisi onaylı
kural olduğu için değiştirilmedi (B-26). Korunanlar: seviye 65, +5 koruması, başarısızlıkta bir kademe düşme, premium bonusları,
Meydan 45 aktör hamlesi, 498 içerik adı, Ares sunucu adı, özgün açılış müziği.

## Yapılmayan ya da sınırlı kalanlar
`FABLE_DENETIM_DURUMU.json` → `yapilmayan_ya_da_sinirli`. Özet: R29 54 seviyede ölçülmedi; gerçek cihaz testi yok; sunucu
kipinde hamle adımı tarayıcıdan gerçek sunucuya karşı oynanmadı; istemci yükleme süresi/bellek ölçülmedi; iki alt görev rapor
yazmadan durduruldu (kaynakları regresyondan geçti, belgeleri kanıttan derlendi).

## Kayıtlar
`FABLE_TUM_HATALAR.json` (B-01…B-27) · `FABLE_DENETIM_DURUMU.json` · `FABLE_TEST_SONUCLARI.json` (komut, tohum, ham kanıt) ·
`denge/` · `GUVENLIK_DENETIMI.md` · `PVE_TOPLU_SAVAS.md`, `PVE_TOPLU_SAVAS_2.md` · `HUD_V21.md` · `P35_KARSILASTIRMA.md` ·
`MENU_DUZENI.md` · `ICERIK_DENETIMI.md` · `SES_DENETIMI.md` · `DOSYA_SINIRI.md`
