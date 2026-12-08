# GPT teknik destek — birleşik teslim ve devam noktası (08.12.2026)

Kullanıcının mevcut "devam, tekte yap" talimatı kapsamında, Neon/Opus'un aktif kaynak alanına girmeden yapılabilen hazırlıklar tek kayıtta birleştirildi. Yeni pilot, savaş/ekonomi ölçümü, gizli holdout, bağımsız kabul, yeni kabul eşiği veya ürün dalı yazımı yok. Bu kayıt önceki belgeleri/ham kanıtları silmez. Tek entegratör Neon; Orchestrator kuralları ve K1–K4 aynen. Opus yalnız R28/R29, GPT teknik destek ve koordinasyon. P8/P9-D ayrı bağımsız aşamalar.

## Sabit kaynaklar (son kontrol)

- Ürün/Neon 40a059d4367711a120ff1e65d1b50568ce6f8de9; devir kayıtları/ortam, yeni ürün düzeltmesi henüz gönderilmemiş.
- Opus 1ce335953a18a866d6a0c9e3b6e2cb760217316f; T1 R28 PASS, R29 FAIL 6; H2 v3 RED, ürün T1'e geri, nihai teslim beklenir. T2 aynı adayla koşulmaz. Kullanıcı tarafından aktarılan kontrol koşusu raporu bağımsız kanıt değil.
- GPT f318e7e1593d8f2fc0460932d98b6efbfc23beaa; 6 kaynak/test dosyası, 28 hedefli sentetik eski teslim; gerçek birleşik test açık.
- Yönetim tabanı e9294325093fa3c03cc8f53e119d85538d55a0e1.

## Birleşik destek indeksi

| İş | Kaynak / kanıt | Durum |
|---|---|---|
| R29, entegrasyon, +120 enerji, P8 ön ayrım | [Koordinasyon ön incelemesi](GPT_NEON_OPUS_KOORDINASYON_2026-12-08.md) | Ön inceleme hazır; Opus son teslim bekler |
| Etkin girdi kapsamı | [Yama](rev04_destek/b2_girdi_kapsam_birlesim.patch), [test](rev04_destek/b2_girdi_kapsam_test.py), [rapor](rev04_destek/B2_GIRDI_KAPSAM_BIRLESIM_KANIT.md) | 10 ek girdi; 34/34 sentetik test bu oturumda yeniden geçti |
| P8 ekranlar | [Envanter](P8_KAPSAM_ENVANTERI_HAZIRLIK.md) | 108/108, 0 eksik/tekrar, 9 ekran grubu + 8 ekran dışı alan; P7'de kesin sistem/kod kapsamı ve katkı matrisi |
| Kanıt güvenilirliği | [Ön inceleme](P7_P8_P9D_KANIT_GUVENILIRLIGI_ON_INCELEME.md) | Kaynak düzeyi bulgular; resmî muhafız ve gerçek aday bekler |
| Regresyon duman sonucu | [Yama](rev04_destek/duman_taze_kanit.patch), [rapor](rev04_destek/DUMAN_TAZE_KANIT_RAPORU.md) | Eski yanlış PASS sentetik yeniden üretildi; yeni 11/11 bu oturumda yeniden geçti |
| Holdout Git durum kontrolü | [Yama](rev04_destek/holdout_git_status.patch), [test](rev04_destek/holdout_git_status_test.py) | Eski yanlış GECTI hata enjeksiyonuyla yeniden üretildi; yeni 10/10 |

### Son yama kanıtı

Opus tools/kabul/holdout_on_kontrol.py blob b54d38c0a041e5ceef4c901317f611d320328ed7, satır 102–108. Git status RC128 ve boş stdout eski denetle_git fonksiyonunda GECTI üretti. Yeni yama status RC!=0 için KALDI verir, bu durumda temiz ağaç varsaymaz. Gerçek geçici Git deposu + sentetik komut hata enjeksiyonu: temiz, izlenen dosya değişikliği, izlenmeyen dosya, yanlış aday, kısa aday, status RC128 boş/dolu, rev-parse HEAD hatası, rev-parse verify hatası, tekrar temiz; 10/10. Yama kaynak kesitinde git apply --check/apply ve cmp geçti. Tam özel repo checkout veya gizli koşu yapılmadı. GitHub'dan geri okunan patch blob a93bd479ae8a429e152ede908e844152bc06856c ve test blob 508c37e24d34cb8aa71f65be3333f08cd8789781 yerel test edilen dosyalarla git hash-object eşleşti. Yama Opus dalına uygulanmadı; son teslimde kaynak farkı kontrol edilir.

Toplam üç destek yaması için 55/55 hedefli test (34+11+10), iki tarihsel yanlış PASS yeniden üretimi. Bu toplam gerçek ürün kabulü değildir; önceki 28 Köz sentetik testi farklı teslimdir, bu 55'e eklenmedi. Üç yama yönetim dalında hazır; nihai kaynakta uygulanma ve tam regresyon henüz yok.

## Neon için birleşim sırası (mevcut görev içinde, ayrı görev/onay yok)

1. Aktif ürün kaynaklarını/kanıtları koru; son yönetim dalındaki bu indeksi oku. Opus bitmemiş kaynak veya reddedilmiş v3 alınmaz. Opus nihai SHA/manifest/ham kanıtını doğrula; R29 FAIL açık kalır. Önceki R28 PASS yalnız etkin girdi eşitliğinde devralınır.
2. GPT f318e7e ve Opus nihai kaynaklarının gerçek üç yönlü diff'ini geçici ağaçta kontrol et. Etkin girdi listesi yamasını nihai guard sürümüne göre uyumlaştır; önceki 10 dosya ve Opus araçları korunur; yeni transitif bağımlılıklar eksik bırakılmaz. Sentetik test ve gerçek manifest üretimi/denetimi; paketler birleşik kaynaktan üretilir.
3. Duman tazelik yamasını güncel test/calistir.sh ile karşılaştır; doğru taze kanıt ve RC birlikte aranır. Hedefli doğrulama ve mevcut B5 gerçek regresyonu içinde tamamla. Yeni pilot veya eski tüm başarıların gereksiz tekrarı yok.
4. Holdout status yaması Opus nihai kaynak ile uzlaştırılır; resmî P9-D kabulü bu yamayla tek başına oluşmaz. Eski teşhis aracındaki BILINMIYOR/RC0 davranışı mevcut test sözleşmesidir: resmî muhafız kontrolünde tüm 7 kontrol GECTI, holdout_sayilir true, yetkili taahhüt/kapsam/gerçek girdi bağı, doğru temiz SHA, son araç pinleri, geçmiş açık tohum kayıtları, gizlilik ve tam gerçek kabul kanıtı birlikte zorunlu. Yalnız RC0 veya kosuya_hazir yeterli değil. Gizli tohum geliştiriciye verilmez. Bu araçların bağımsız kabulünü yazarları yapmaz.
5. +120 enerji ve diğer gerçek kusurlar dahil B3/B2, P7-A, B4, B5 ve şerhsiz B6-Ara/P7 sırası; başarısız zorunlu kapı açık tutularak diğer izinli geliştirici işler ilerler. Özel Yapıt erişim engeli ayrıca kaydedilir. P8 envanteri kesin adayda doldurulur. P8 dört katkısız kapsam, P8-T, P9/P9-R ve P9-D, P10 koşulları değişmez.

## Bu aşamada gerçek dış bağımlılıklar

Opus son teslimi/kanıtları ve R29 için REV04 uyumlu karar; Neon'un B3 ve birleşik kaynak/test teslimi; gerçek özel Claude Yapıt yayın erişimi; P7 kesin aday ve katkı matrisi; yetkili bağımsız muhafız/taahhüt ve yürütme ortamı. Bu bağımlılıklar olmadan gerçek nihai kabul yapılamaz. Rutin yeni prompt/ara onay gerekmez. GPT ön hazırlıklar tamamlandı; daha fazla varsayımsal çalışma veya yeni ölçüm kampanyası açılmaz. Sonraki değerli kontrol yeni gerçek teslimler üzerindedir.
