# 01 — EKSİKLER VE HATALAR (2 Aralık 2026, commit 3a070cd)

## Açık kusurlar
- **P0:** bilinen yok.
- **P1:** R29 tamamlayıcı ölçümü KARŞILANMIYOR (aşağıda). Tam regresyon dondurulan commit'te koşulmadığı için "bilinmeyen gerileme" riski açık.
- **P2:** Sv 60–65 Meydan'da olağan dışı kurulumlar (özellikle Sur'da çift el seçenekler kavramalı tek el kılıcın 8–13 puan önünde);
  KO eşyaları nadirlikten bağımsız (Standart'ta ~%18 güçlü, Nadir +7'de ~%16 zayıf); Hell Breaker Zırh Yaran'da +6,2;
  Sv 53 Sur–Yaran standart eşleşmesi eşik davranışlı (`docs/fable/denge/NOT_SV53_SUR_YARAN.md`); toplam Köz ±%5 istatistiksel
  olarak doğrulanmadı (nokta tahmini merkezlendi); Avcı Seferi Sv 35/45 düşük eşya farkı ve Ağu Sv 60–62 düşük eşya kapısı
  (çözüm `f4/t_son`'da, doğrulanmadı); çanta ilk açılışı yavaş ağda 23,5 sn (aynı dalda); Kül Kulesi Nadir +7'de Boran en üstte (+2,6 kat).
- **P3:** Meydan rakip listesi en kötü 222 ms; `ses_dongu` sabit port 8775; altyazı ses 2,5 sn'de inmezse çıkmıyor; kayıtta kullanıcı adı
  sayımı sınırlı ama var; Elixir Staff zayıf; Avcı Seferi ön ekran kutusu kartların üstüne biniyor (çözüm `f4/t_son`'da).

## R28 / R29
- **Özgün R28 (bileşik):** 49 seviye 31d04f8'de koştu (OFF=997000000) ve son kaynakta bayt bayt aynı olduğu kanıtlandı
  (`docs/fable/denge/kapanis/ayni_mi_*.txt`: Sv 12–59 ve 63–65 AYNI); 5 değişen seviye (14, 53, 60, 61, 62) yeni tohumla
  (1003000000; Sv 53 için 1005000000) koştu: **0 ihlal**. Korunan 49 seviyede kalan ihlaller: **3** — Sv 31 Boran 46,7 (alt 47),
  Sv 31 Ağu–Boran/standart 77,6 (üst 75), Sv 32 Boran 46,9. Ek inceleme (N=1000–2000, `docs/fable/istatistik/R28_SINIR_INCELEMESI_2.md`)
  üçünü de GÜRÜLTÜ olarak sınıfladı; bu inceleme özgün protokolün yerine geçmez → R28 resmî sayım: 3453/3456.
  Not: Sv 53'ün Sv 53 dışındaki hücreleri de yeni satırla koştu (0 ihlal); Sv 53 Boran (önce 46,0) yeni koşuda 48,5.
- **R29:** yarım. 24/54 seviye (OFF=1004000000, kaynak 3367b9e): sert eşleşme ihlali 67, uzmanlık aralığı dışı 36; en kötü Sv 61 (11),
  60 (8), 64 (7), 62 (5). Taban (31d04f8, 4 seviye, OFF=998000000): 17 ihlal. R29 KARŞILANMIYOR.

## Tamamlanmamış regresyonlar
Dondurulan commit'te tam regresyon; bağımsız doğrulama; PvE yan etki doğrulaması eşya değişikliği sonrası (yalnız ajan raporu var);
kabul paketi denetimi son kaynakta.

## Görsel / mekanik / ekonomik / teknik eksikler
Yashka: savaş çizimi yok (genç genel Şifacı), çarşı figürü ara çözüm (onayınız gerekli); giriş ekranı sunucu paneli yazıları görsele basılı
(İngilizcesi yok); performans hedeflerinden karakter seçimi (17,9 sn), başkent (37,2 sn), ilk savaş (29,6 sn) yavaş 4G öykünmesinde
tutmuyor (fiziksel sınır hesabı `docs/fable/PERFORMANS.md`); gerçek telefon testi yok; dinleme kabulü yok.

## Kullanıcı onayı gereken konular
Yashka çarşı figürü yerleşimi ve iki yeni görsel (şartname: `docs/fable/YASHKA_GORSEL_SARTNAME.md`; asa eklensin mi);
KO eşyalarına nadirlik ölçeği; Köz toplam düzeyi; Sv 53 Sur–Yaran yön değişimi; yapay pazar alıcı musluğu; DD_BOTS varsayılanı;
4 küçük içerik tasarım maddesi; NPC seslendirme lisansları (36 replik + 2 eski müzik LISANS_BELIRSIZ).

## Artifact ortamında desteklenmeyen / dışarıda kalanlar
Hesap girişi-kayıt ve sunucu seçimi; gerçek çok oyunculu; kaydı dosya olarak dışa aktarma; cihaz bildirimleri; çevrimdışı kurulum
(service worker); gerçek ödeme (oyunda zaten yok); Mini Dizi videoları (ana yayında da yok). Yapıta girmeyen dosyalar: `sw.js`,
`sunucu/`, kaynak modüller (paketlenmiş hâlleri var), `_tasarim`. Tam liste: `docs/fable/YAPIT_DERLEMESI.md`.
