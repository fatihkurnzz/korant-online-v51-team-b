# 04 — GPT 16 bulgu kimliğinin canlı denetimi

Ürün SHA: `bd6491aca9c1eabffa1282868ceeeb4df7bd1720`. Koşucu: `betik/04_gpt_16_bulgu_canli.py`. Ham kanıt: `kanit/04_gpt16/gpt_16_canli.json`, ekran görüntüleri aynı klasörde, koşu günlüğü `kanit/04_gpt16_kosu.log`. İlk (koşucu hatalı) koşu `kanit/04_gpt16_ilk_kosu_kosucu_hatali/` altında saklıdır; sonuç olarak kullanılmaz.

Ortam: izole PostgreSQL 16 (`korant_neon_audit`), `clock_server.mjs` ile değiştirilmemiş `sunucu.mjs`, Chrome (Playwright), 880×406 dokunmatik. Her koşu `TRUNCATE` ile başlar; koşular sırayla yapıldı.

## Kanıt etiketleri

| Etiket | Anlamı |
|---|---|
| FIKSTUR_CANLI | Gerçek tarayıcı + gerçek sunucu/PG; ön durum PG fikstürüyle kuruldu (seviye, saat, kayıt). |
| ENJEKSIYON | Ağ gecikmesi/hatası tarayıcı içinde `fetch` sarmalayıcısıyla verildi; doğal ağ olayı değildir. |
| KAYNAK | Yalnız kaynak satırı okuması. |
| ACT çağrısı | Paketli üründe `ACT` global değil; bazı pencereler `import('./js/ui-core.js')` ile açıldı. Doğal tıklama yolu değildir; doğal yolla açılanlar ayrıca belirtilir. |

## Koşucu düzeltmeleri (ürün kodu değişmedi)

Neon'un taslağı 12 bölümün 9'unda koşucu hatası veriyordu. Düzeltilenler:

1. **Gecikme yöntemi:** Neon gecikmeyi Playwright `route` işleyicisinde `time.sleep` ile veriyordu. Senkron API'de bu Python iş parçacığını kilitlediği için yarış hiç oluşmuyordu; GPT2-001/002/004/009 sonuçları anlamsızdı. Gecikme artık tarayıcı içinde, bloklamadan veriliyor (`gecikme()`); her olay `gecikme_log` alanında kayıtlı.
2. Menü modalı açık kalınca tıklamalar engelleniyordu → aşağıdaki NEON-CANLI-F04 bulgusu olarak kaydedildi, koşucuda modal kapatılıyor.
3. Ürünle uyuşmayan seçiciler: `bag` sekmesi yok (Karakter/Yetenek/Unvan), Keşif düğmeleri `#win` dışında, onay düğmesi `data-a="yes"`.
4. Uydurma PG şeması: Pazar ilanları gerçek `market.sell` satırından doğrulanan şemayla (`k1`=tür, `n1`=fiyat, `n2`=bitiş) eklendi. Sıralama için tahmini `dd_players`/`rkp` eklemesi kaldırıldı; gerçek hesaplar açılıp `arena.list` ile ürün kodu kayıt yazdı.
5. Destek talebi: sabit saatte ikinci talep `ticket-fast` ile reddediliyordu; saat 15 sn ilerletildi.
6. Saat oynatmaları HTTP oturumunu düşürüyordu (`auth`); bölüm başlarında taze giriş yapılıyor.
7. EN dil seçimi hesapta kalıcı ve sonraki bölümlere taşınıyordu; EN ölçümünden sonra TR'ye dönülüyor.

## Sonuçlar

| Kimlik | Canlı sonuç | Etiket | Kanıt özeti |
|---|---|---|---|
| P8U-001 | TEKNİK GATE1 KANITLI, PARİTE AÇIK | Gate 1 başvurusu | `kanit/01_ilk_kontrol/gate1_rapor.json`; 769 dosyalık tüm ağaç envanteri resmî 511 yayın filtresi değil → PASS/FAIL yok; yönetişim/gerçek parite şartı ayrı ve açık. |
| P8U-002 | DOĞRULANDI | FIKSTUR_CANLI, doğal tıklama | Takvim > Etkinlikler > "Günlük görevler · Git" → Görevler penceresi **`main` (Ana Görev)** sekmesinde açılıyor; Haftalık/Aylık doğru sekmede. TR/EN, iki halk, Sv1/Sv45'te aynı. |
| P8U-003 | CANLIDA ÜRETİLEMEDİ (kısmi) | FIKSTUR_CANLI | İstemci `Date.now` ±30 dk kaydırıldı; ilk sunucu yanıtı `offset`'i yeniden hesapladığı için Hisar durumu sunucu saatine uydu (açıkken "Kuşatma sürüyor", kapalıyken geri sayım). GPT'nin ±2 sn sınır anı ölçülmedi → AÇIK. |
| P8U-004 | YÖNETİŞİM AÇIK | Yönetişim | Opus4 katkı matrisi şerhleri korunur; bu denetim `oyun-son/sunucu/test/tools` altında 0 satır değiştirdi. |
| P8U-005 | DOĞRULANDI | FIKSTUR_CANLI | 7 görev alınmışken HUD rozeti 4, Günlük sekme sayacı 3; 10 alınmışken HUD 1, sekmede sayaç yok. Toplu ödül sekme sayacına eklenmiyor; HUD ile sekme tutarsız. |
| P8U-006 | KISMEN DOĞRULANDI | FIKSTUR_CANLI, ACT ile görev penceresi | m03 (stat puanı, Karakter ekranı) önceden seçilmiş **Yetenek** sekmesinde açılıyor; m38 (5 eşya **sat**) Pazar'ı **Satın al** alt sekmesinde açıyor. m02 ve m14 doğru. m60 kademe (Olağan) hedefi bu ölçümde ayırt edilemedi → AÇIK. |
| P8U-007 | DOĞRULANDI | FIKSTUR_CANLI + HTTP ikinci istemci | (a) A istemcisi biten #10'u gösterirken B #10'u alıp #11'i başlatıyor; #11 bitmiş yapılıyor (PG). A "Ödülü Al" → sunucu **#11'in ödülünü** veriyor (`kesifGot.id=11`). (b) A eski #2 ekranında "Erken Dön" → B'nin başlattığı **#3 iptal ediliyor** (`kesif=null`). #11 bitirme süresi PG fikstürüdür. |
| P8U-007-CANCEL | P8U-007 takma adı | — | (b) maddesi. |
| GPT2-001 | CANLIDA ÜRETİLEMEDİ | FIKSTUR_CANLI + ENJEKSIYON | A talebi 3 sn gecikirken ekran "Yükleniyor…" gösteriyor, **Geri düğmesi yok**. Doğal alternatif (pencereyi kapat → Destek'i yeniden aç → B) sonunda B korunuyor, sayfa hatası yok. Kaynaktaki yarış riski (`ui-destek.js:88-93`) doğal yolda gözlenmedi. |
| GPT2-002 | DOĞRULANDI (başarı yolu) | FIKSTUR_CANLI + ENJEKSIYON | Tam sohbet penceresinde gönderim 1,2 sn gecikirken yazılan yeni taslak, başarılı yanıt gelince **siliniyor** (`ui-social.js:196 el.value=''`). Hata yolunda taslak korunuyor. K11 ana ekranında alt şerit girişi (`#cbtext`) gizli; o yol ölçülemedi. |
| GPT2-003 | DOĞRULANDI | FIKSTUR_CANLI | 23:59:55'te ödül alındı; pencere açıkken saat 00:00:07'ye geçti → pencere hâlâ "Bugünkü Ödül Alındı · 23:59" gösteriyor. Yeniden açınca "Ödülü Al" etkin; sunucu tek ek hakkı veriyor, ikinci deneme `daily-limit`. |
| GPT2-004 | DOĞRULANDI | FIKSTUR_CANLI + ENJEKSIYON | Destan VII (rün) son seçimde `destan.solve` 2,5 sn gecikirken **Vazgeç** → Destan penceresine dönülüyor, ardından **savaş açılıyor**; sunucuda etkin savaş kaydı oluşuyor. Sv55 ve I–VI tamamlanmış durum PG fikstürüdür. |
| GPT2-005 | DOĞRULANDI | FIKSTUR_CANLI | 61 ve 201 etkin ilanda `market.list` 60 satır döndürüyor (`world.js:193 slice(0,60)`); arayüz "60 ilan". 201 ilanın 100'ü zırh iken Zırh süzgeci **30** gösteriyor (süzgeç kesilmiş 60 içinde). Tek satıcıdan 8 yuva üstü ilan sayısı PG fikstürüdür. |
| GPT2-006 | DOĞRULANDI | FIKSTUR_CANLI | Onay penceresi "Çengelli Kargı · 77 yakut" gösterirken sunucu dönemi değişti; "Evet" → **85 yakut** harcandı ve yeni dönemin rafı (yüzük) alındı. |
| GPT2-007 | DOĞRULANDI | FIKSTUR_CANLI (gerçek kayıtlar, PG puanı) | Önde 29 karşı halk: Irkım tüm kapsamlarda 1 satır. 30: Irkım **Genel boş** ("Henüz kimse yok"), dönemlikler 1. 59: Genel boş. 60: Genel + Günlük + Haftalık + Aylık **boş**. Halk süzgeci 30/60 kesiminden sonra uygulanıyor (`world.js:309-311`, `rankper.js:80-81`). Ürünün ırk dengesi ~46 fazla Kragmir'den sonra yeni ork açılışını durdurdu (`faction-full`); 13 hesap Elentha açılıp PG'de Kragmir yapıldı. Klan kapsamları canlı ölçülmedi. |
| GPT2-008 | DOĞRULANDI | FIKSTUR_CANLI | Cumartesi 20:35 (20:30–20:45 sonuçlandırma) ve 20:46'da Hisar ekranı "Sonraki kuşatma … 167sa" gösteriyor; sonuçlandırma durumu ve ara bilgisi yok. |
| GPT2-009 | CANLIDA ÜRETİLEMEDİ (DOM) | FIKSTUR_CANLI + ENJEKSIYON, doğal sekme tıklaması | Genel sekmesinin `clan.view` yanıtı 1,5 sn gecikirken Hisar'a geçildi; son ekran Hisar içeriği. Hata yolunda da Hisar korunuyor. Bellekteki `W.data` ezilmesi ölçülmedi → KAYNAK riski açık. |

## Bu bölümde çıkan yeni bulgu

**NEON-CANLI-F04 — Menü kısayolu pencereyi açıp Menü modalını üstünde bırakıyor (P2, doğal tarayıcı + kaynak).**
Canlı gözlem: Menü (Sv45) → **Takvim** ve Kısayollar (Sv1) → **Posta** seçilince pencere arkada açılıyor, Menü/Kısayollar modalı üstünde kalıyor; oyuncu ikinci kez kapatmak zorunda (Takvim 4/4 vaka, Posta 1/1). Kaynak: menü öğeleri `ACT.<x>` işlevini doğrudan çağırıyor (`ui-hub.js:683-690`); `ACT.calendar`, `ACT.notifs`, `ACT.achs` (`ui-kalicilik.js:137,188,269`) ve `ACT.mail` (`ui-town.js:384`) `openWin` öncesi `closeModal()` çağırmıyor. Bildirimler/Başarımlar için kaynak çıkarımıdır, canlı ölçülmedi. Sıralama/Destek gibi `…Menu` öğeleri modalı kapatıyor (`ui-hub.js:692`, `ui-destek.js:84`). Kanıt: `menu_modali_gozlem_NEON_CANLI_F04` (Takvim 4/4), `kanit/03_kosullu/kosullu_ve_gvlock.json` (`mail_kisayollar_modali_ustte_kaldi: true`), `kanit/03_kosullu_ucuncu_kosu_kosucu_hatali/HATA_A_giris_bos_durumlar_0_0.jpg`.

## Açık kalanlar

- P8U-003 ±2 sn sınır anı; P8U-006 m60 kademe hedefi; GPT2-002 K11 dışı alt şerit girişi; GPT2-007 klan kapsamları; GPT2-009 `W.data` iç durumu.
- Bütün "DOĞRULANDI" satırları canlı kusur gözlemidir; düzeltme ve Fable kabulü `08_FABLE_KABUL_SENARYOLARI.md` içindedir.
