# Korant Online V51 — Fable bağımsız nihai kabul raporu (2. tur, son hâl)

> **13.12.2026 — YÜRÜRLÜK / TARİHSEL AYRIM:** [Tek güncel bağlayıcı talimat](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/GUNCEL_BAGLAYICI_TALIMAT.md) görev, rol, dil, tasarım/çözünürlük, kabul ve uygulama önceliğinde üstündür. Aşağıdaki eski durumlar ve görev komutları tarihsel kayıttır; yeniden etkinleştirilmez. Geçerli özgün teknik sözleşmeler ve ham kanıtlar korunur. Bu tur yalnız Türkçe, responsive yeni sanat, ekipman yeni üretimi hariç, her ekran ≥90/100, P7/P8 henüz başlamadı.


> **TARİHSEL RAPOR — 13.12.2026 indeks notu:** Aşağıdaki şartlı kabul yalnız belirtilen eski 4a304b2 / motor 91 adayına aittir. Güncel V51 B ekibi P7/P8/P10 kabulü değildir. [Aktif durum ve görev sırası](docs/B_KOORDINASYON/AKTIF_DURUM_VE_GOREV_SIRASI_2026-12-13.md) ve [nihai plan](docs/B_KOORDINASYON/P8_NIHAI_DENETIM_PLANI_2026-12-09.md) esas. Özgün rapor metni ve geçmiş sonuçlar aşağıda korunur.


**Karar: ŞARTLI KABUL.** Açık P0/P1 kusur kalmadı; ama zorunlu denge ölçütü (özgün R28) 3456 kapıdan 4'ünde sınırı
en çok 1,2 puan aşıyor ve dış bağımlılığa takılan kabuller (dinleme, gerçek cihaz) yapılamadı. Bu yüzden tam kabul verilmedi.
Oyun yayımlanmadı, mağaza başvurusu yapılmadı, gerçek para/ödeme sistemi eklenmedi.

Kaynak: motor ENGINE_V 91 · kabul commit'i `4a304b2f15199e501490fd66eb10a35569bf1e0a` · shared SHA-256 `f305fdfd2607a7e80bff7eb885cc225c718fa613c607d6bdbb761050fd746888` (sonraki commit'ler yalnız `docs/`).

## Denge (Meydan)
| Ölçüm | Kapsam | Sonuç |
|---|---|---|
| Özgün R28 (ölçüt ve araç değişmedi) | 54 seviye × 200 bağımsız tohum, 2 419 200 savaş, tohum 981 milyon | Eşleşme (25–75) 3021/3024; uzmanlık aralığı 431/432; beraberlik ≤ %0,25; ilk hamle 45,2–49,7. **4 ihlal, hepsi ≤ 1,2 puan** |
| R29 tamamlayıcı (en iyi yanıt kurulumları) | 54 seviye × 200 tohum, 2 419 200 savaş, tohum 986 milyon | Uzmanlık ortalamaları merkezde (Sur 51,7); eşleşme 2918/3024, uzmanlık aralığı 393/432. **Kısmen** |

Yapı: eşleşme tablosu kaldırıldı. (1) uzmanlık katsayısı, iki ekipman kademesinde; (2) yalnız %33–67 dışına çıkan eşleşmelerde
kademe başına karşı-üstünlük freni; (3) kurulum freni: aynı uzmanlığın olağandan daha çok kazanan kurulumu (ör. Sur'da çift el
topuz) olağan kurulum düzeyine çekilir, hiçbir kuruluma artı verilmez. Sur'un çift el topuz üstünlüğü (Sv30: %52 → %73) giderildi.
Kalibrasyon tohumları (345/347/348/351 milyon) kabul tohumlarından ayrıdır; ilk kabulün (980 milyon) sonuçları ayara katılmadı.

## Diğer alanlar
| Alan | Durum |
|---|---|
| Güvenlik | Hamle arama açığı kapalı (sunucu-otoriteli savaş); 5 açık kapatıldı (çökme P0, pazar arbitrajı P1, …); 413, IP+ad giriş kilidi. Arayüzden sunucu kipinde 6/6 savaş |
| PvE / toplu savaş (3 tur) | Hisar kilidi 134→12, Akın tur sınırı 239→0, grup kapısı 45/56 → **54/56**, Yaman boss, Avcı Seferi derin rota, etkinlik hasar payları. Açık: Sancak Sv50/65 Sur/Yaran iyi eşya (%40–41), Gök Yarığı ve Avcı Seferi Standart +4 dağılımı, Kül Kulesi'nde Boran, Köz eşiği (tasarım) |
| İlerleme | 65. seviye 38,1 / 35,8 / 30,3 / 27,0 gün (hedef 40/36/32/28; 96 koşu). XP eğrisi değiştirilmedi |
| HUD / ekranlar / menüler | HUD V2.1 iki halkta; 108 referans: 82 uygun + 26 düzeltildi; 19 menü derli toplu; Yashka tek portre (yaşlı ork kadın) |
| İçerik / dil / ses | 25 içerik, görünen ekranlarda İngilizce, 12 ses kusuru düzeltildi. Dinleme kabulü YAPILMADI |
| Paketleme / uyum | Yayın dosyası 502/511; eski kayıtlar 1024/1024 |
| Regresyon | `bash test/calistir.sh tarayici` nihai kaynakta TÜMÜ GEÇTİ (33 adım) |
| Performans | Bellek sızıntısı yok; masaüstü açılış 0,9 sn; yavaş mobil ağda ilk açılış ~76 sn (paketleme gerekir, yapılmadı) |

## Açık kalanlar ve nedenleri
Tam liste: `FABLE_DENETIM_DURUMU.json`. Dış bağımlılık: dinleme kabulü, ses lisans kayıtları, gerçek telefon testi.
Tasarım kararı: Köz eşiği, Kragmir çarşısındaki Yashka figürü, XP süresi toleransı, DD_BOTS varsayılanı.
Teknik: R28'in 4 sınır ihlali, R29'un kalan %3,5'i (olağan dışı kurulum çiftleri arası eşleşmeler kalibre edilmedi), PvE'de yukarıdaki açıklar,
yavaş ağ açılışı, geç oyun ekranlarında İngilizce.

## Kayıtlar
`FABLE_TUM_HATALAR.json` (B-01…B-28) · `FABLE_TEST_SONUCLARI.json` · `denge/` · `GUVENLIK_DENETIMI.md` · `PVE_TOPLU_SAVAS{,_2,_3}.md` ·
`SON_EKSIKLER.md` · `HUD_V21.md` · `P35_KARSILASTIRMA.md` · `MENU_DUZENI.md` · `ICERIK_DENETIMI.md` · `SES_DENETIMI.md` · `DOSYA_SINIRI.md`
