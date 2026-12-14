# Hedefli Git kaynak satırı denetimi — 14.12.2026

> **Kapsam düzeltmesi — 14.12.2026:** Aşağıdaki sabit pinli kayıt yalnız tarihsel Git/kaynak inceleme gözlemidir. Görev atama, ek test, geliştirme veya kabul hükmü içeren eski ifadeler aktif talimat değildir. Kapsam dışı oyun denetimi geri çekilmiştir. Daha önce kullanıcıca onaylanmış yükümlülükler bu notla kaldırılmaz.

Ürün pini a1720197fef000e95b669d8bc8811f725b2968c0 (17:52:40 TRT, bd6491ac üzerine 27 commit; karşılaştırmada 68 dosya). Son ağaç 9853 kayıt / 9157 blob, 499/511 yayın dosyası, 183983331 bayt. shared/sunucu/test kökleri başlangıçla aynı. Tarihsel 76/76 dal yapısal denetimi önceki raporda. DNS engeli devam; yerel tam Git klonu yok. GitHub bağlantısından gerçek kaynak içerikleri alındı. Kapsam: Astra yükleyici ve aktarım/paket araçları, karakter oluşturma, görünüş tabloları, ilgili değişiklik yamaları ve arayüz referansları. Seçili kaynak/delta denetimi, tüm 1191 kod/veri dosyasının veya bütün Git geçmişinin satır satır okunması değildir. Tam oyun, PG, Chromium, SSIM, kabul testleri koşulmadı.

## Deneyler
Yerel kopyaların Git blob kimlikleri gerçek kaynakla birebir eşleşti. Testler geçici, sentetik dosyalarda yürütüldü; ürün kaydı, depo veya gerçek oyuncu verisi değiştirilmedi.

| ID | Kaynak | Deney / gözlem | Sonuç |
|---|---|---|---|
| SD-01 | [paket.py:6–10](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/a1720197fef000e95b669d8bc8811f725b2968c0/tools/astra/paket.py#L6-L10), blob effcd124ba7bae2911ea5709b4ce51fb9a80b3b8 | 2 dosyalı örnek kaynak, gerekli JS'si eksik tek dosyalı yayın girdisi | RC0; eksik yayın alt kümesi kabul edildi |
| SD-02 | [paket.py:32–38](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/a1720197fef000e95b669d8bc8811f725b2968c0/tools/astra/paket.py#L32-L38), aynı blob | Çıktı klasöründe Astra-99.zip mevcut | RC0; Astra-01.zip oluştu, eski Astra-99.zip kaldı |
| SD-03a | [aktar.py](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/a1720197fef000e95b669d8bc8811f725b2968c0/tools/astra/aktar.py), blob 7da936ea019df268e70fda7e7f4de4091a34bfc4 | Doğru taban ön kontrolü, normal uygulama, ikinci uygulama | 3/3 beklenen davranış; kontrol yazmadı, doğru içerik yazıldı, ikinci uygulama yeni yedek/yazma oluşturmadı |
| SD-03b | aynı kaynak | Kaynak çakışması, bozuk dosya | 2/2 RC1; dosyalar değişmedi |
| SD-03c | [aktar.py:55–77,90–108](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/a1720197fef000e95b669d8bc8811f725b2968c0/tools/astra/aktar.py#L55-L108) | Elle bozulmuş manifest: hedefte gerekli b.js, dosyalar listesinde yok, payload eksik | Ön kontrol RC0 (yanlış); uygulama RC1, önceki içerik geri yüklendi. Normal entegrasyon.py çıktısında oluştuğu iddia edilmez. |

## Koddan kalan doğrulamalar
- SD-04: [entegrasyon.py:97–109](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/a1720197fef000e95b669d8bc8811f725b2968c0/tools/astra/entegrasyon.py#L97-L109) ZIP'e manifest, üç aktarım belgesi/aracı ve grafik farklarını yazıyor; [AKTARIM.md:10](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/a1720197fef000e95b669d8bc8811f725b2968c0/tools/astra/AKTARIM.md#L10) doğrulanmış kalite kanıtının nihai ZIP içinde olmasını istiyor. Bu üretim yolunda kalite kanıtı ekleme adımı görünmüyor. Nihai ZIP'in içeriğiyle doğrulanacak, kanıt sonradan ekleniyorsa SHA ve boyut yeniden doğrulanacak. Gerçek teslim açık.
- GD-04: [main.js:111](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/a1720197fef000e95b669d8bc8811f725b2968c0/oyun-son/js/main.js#L111), [astra.js:15–17](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/a1720197fef000e95b669d8bc8811f725b2968c0/oyun-son/js/astra.js#L15-L17) açılışta astra+kit bekleniyor; önceki 13,319,412 bayt toplam yük. Gerçek süre değil. [rev04.js:45](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/a1720197fef000e95b669d8bc8811f725b2968c0/oyun-son/js/rev04.js#L45) SHA yalnız SubtleCrypto varsa; geri alma davranışı ve bozuk kaynak kontrolü doğrulanacak. form/poz isteğe bağlı hatası artık ana grafik paketini geri almıyor. Mevcut F06/F07 kapsamı, yeni bağımsız grafik denetimi değil.
- SD-01/02 eski tam oyun paketleyicisine aittir. ZIP aktarım kararı tarihsel; son teslim biçimi kullanıcı kararıyla doğrudan ürün dalıdır. SD-03c/04 eski aktarım araçlarına ilişkin gözlemlerdir, yeniden ZIP üretme veya ek görev emri değildir.

Kaynak ve izole dosya deneyi gözlemleri korunmuştur. Ürün davranışı ve görünüşe ilişkin eski SD-05 gözlemi aktif kapsamdan çıkarılmıştır. Herhangi bir görev, düzeltme veya yeni denetim emri yoktur.
