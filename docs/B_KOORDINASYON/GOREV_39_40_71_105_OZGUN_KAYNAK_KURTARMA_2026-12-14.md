# Özgün görev tanımı kurtarımı — 14.12.2026

## Kaynak ve doğrulama
[Özgün KORANT_V51_NEON_ANTIGRAVITY_NIHAI_DEVIR.zip](https://drive.google.com/file/d/1JfvWqCwTYbgEGpxUMEJ1SMWM7llmTgzu/view), Drive KORANT_V51_TEAM_B klasörü. Yerel ham ZIP 22.217 bayt, SHA256 ba523b11f1f675b390bedaabede8a3a2d32667a1e91a6dd1c0556f68f6e70df5, Drive metadata aynı hash, anyone reader, CRC OK, 12/12 manifest OK. KALAN_GOREVLER.json SHA256 4270371a4457d09a6ffcb4fc12a673b7e8f5fc5ce1754cf8daea4520e1610ce2; 105 özgün ID benzersiz 1..105; özgün GOREV_TAKIP.json 105 satır SHA256 defb19505056e0be7091f7f74d593fcd1c028585b9e4d63c3ddf9dc1fedb9901. Her özgün satırın kabul_ref değeri 02_UYGULAMA_VE_KABUL.md / 03_ENTEGRASYON_SOZLESMESI.md / 05_P8_TESLIM.md. Sonraki [106 kayıtlı takip sicili](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/838032c7fb0c1309d8942c4b77d17b9a8b303c00/docs/B_KOORDINASYON/kanit_neon/GOREV_TAKIP.json) blob c1dfcac6c23824ccfe9dffbb29a3d3aeefa8fc61; ID106 sonradan R28 kullanıcı istisna kaydı, özgün 105 görevden biri değildir. 106 kayıt aynen korunur. Özgün ZIP tarihsel Neon yetkisini/önceki sayısal eşikleri güncel yapmaz; son kullanıcı kararları üstündür.

## Özgün başlıklar ve gerçek fazlar
İlk üç sütun özgün JSON'dan aynen aktarılmıştır; son sütun koordinasyon eşlemesidir, yeni iş veya PASS değildir. 39–40 tarihsel DEVELOPER_PASS (0335b17), 71–105 tarihsel FAZ_KANITLI_SERHLI_P8_BEKLIYOR. Tümünde independent_acceptance=false. Önceki GK2/OPUS4'teki varsayımsal 71–80/81–90/91–100/101–105 bölünmesi özgün JSON ile çelişir: gerçek P7A 71–77, B4 78–85, B5 86–97, B6 98–105. Faz4 raporunun 71–80 etiketi tarihsel belge kapsamı, özgün görev fazı değil.

| ID | Özgün faz | Özgün başlık | Güncel Fable kümesi |
|---|---|---|---|
| 39 | URUN | İki eski yedek güvenli ikame | F06 |
| 40 | URUN | ACE-Step MIT bildirimi | F06/F07 |
| 71 | P7A | İki halk giriş döngü | F05/F07 |
| 72 | P7A | Gerçek savaş sonuç | F03/F07 |
| 73 | P7A | Çanta gerçek Örs | F01/F05/F07 |
| 74 | P7A | Ödül ilerleme | F04/F05 |
| 75 | P7A | Kayıt çıkış yeniden giriş | F02/F05 |
| 76 | P7A | UI A/V | F05/F06 |
| 77 | P7A | Oynanabilirlik engelleri | F05/F07 |
| 78 | B4 | Sıkıştırma gerekirse | F06 |
| 79 | B4 | Gereksiz yük erteleme | F06 |
| 80 | B4 | Kritik CSS JS gerekirse | F06 |
| 81 | B4 | Three.js gerektiğinde yükleme | F06 |
| 82 | B4 | Ses grafik yükleme sırası | F06 |
| 83 | B4 | 3 soğuk ölçüm | F06/F07 |
| 84 | B4 | 3 sıcak ölçüm | F06/F07 |
| 85 | B4 | Görsel mekanik eşdeğerlik | F06/F07 |
| 86 | B5 | H-4 | F07 |
| 87 | B5 | N1 kalan sabit süre | F07 |
| 88 | B5 | Paket kökü import güvenliği | F07 |
| 89 | B5 | Negatif testler | F07 |
| 90 | B5 | 7/7 sandbox | F07 |
| 91 | B5 | Elentha E2E | F05/F07 |
| 92 | B5 | Kragmir E2E | F05/F07 |
| 93 | B5 | Gerçek PG regresyon | F02/F07 |
| 94 | B5 | RC0 atlama0 | F07 |
| 95 | B5 | Paket tazeliği | F07 |
| 96 | B5 | ≤511 | F07 |
| 97 | B5 | Güncel özel Yapıt | F07 |
| 98 | B6 | Tek temiz aday | F07 |
| 99 | B6 | Ham kanıt | F07 |
| 100 | B6 | SHA256 manifest | F07 |
| 101 | B6 | Açık kapalı matrisi | F07 |
| 102 | B6 | Kaynak kodu | F07 |
| 103 | B6 | Git bundle geri kurulum | F07 |
| 104 | B6 | ZIP ≤30.000.000 | F07 |
| 105 | B6 | P7 aday dondurma | F07 |

## Sonuç
35/35 özgün başlık ve faz kimliği, ayrıca 39–40 tanımı kurtarıldı. 105/105 özgün görev başlığı kaynak JSON'da erişilebilir. Eski 106 takip kaydının durum/evidence/source_sha alanları değiştirilmez. Tekil özgün tanım yokluğu BLOCKED nedeni kapanır; bireysel güncel ham kabul kanıtı eksikliği kapanmaz. [Faz4–7 raporları](https://github.com/fatihkurnzz/korant-online-v51-team-b/tree/3079c0410ae850bfc5e6983233f0344e39ce835b/docs/B_KOORDINASYON/kanit_neon) ve gerçek P7–P10 planı korunur; etkilenen kapsam son adayda doğrulanır, değişmeyen kanıtlar etkin girdi eşliğiyle taşınır. 81 Three.js yalnız gerektiğinde yükleme tarihsel başlık; otomatik 3D/Unity geliştirmesi değil. 85 görsel mekanik eşdeğerlik güncel teknik/işlev koruması, bağımsız estetik denetim değil. Ses lisansları için mevcut dar MIT/yedek ikame görevi dışında lisans genişletilmez. 39/40 için yeniden geliştirme yok, yalnız geçerli kanıt ve güncel paket etkisi kontrolü. Fable başlatma yetkisi verilmedi.
