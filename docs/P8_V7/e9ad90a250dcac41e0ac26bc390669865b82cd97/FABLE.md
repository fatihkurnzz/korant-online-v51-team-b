# P8 V7 · Fable geliştirici kanıt dizini (V3)

- Ürün dalı `team-b/batu-devam`, aday SHA: `e9ad90a250dcac41e0ac26bc390669865b82cd97` (tarih 18.12.2026). Başlangıç: Astra teslimi `27d44a448225adf16a67db23b720cfaf95604191`.
- Bu belge **geliştirici kaydıdır**; bağımsız kabul değildir. Gizli tohum istenmedi, açılmadı, kullanılmadı. Özel bağlantı, erişim anahtarı ve oyuncu kaydı depoda yoktur.
- Bütün yollar ürün dalındaki aday SHA'sına göredir. Ayrıntılı anlatı: `docs/fable/V7_TESLIM_KAYDI.md` (bu dizin onu yinelemez, yalnız eşler).
- Aday tarihçesi: ilk aday `fa0c9c20` denetçi dalları açılmadan önce geri çekildi (öz denetim: `kayitSekli` sayı alanında null'ı reddediyordu); düzeltme `e9ad90a2`. `19c2c17f..fa0c9c20` yalnız belgedir (`git diff --stat -- oyun-son unity tools test` boş); `fa0c9c20..e9ad90a2` = `js/api.js` tek koşul, testi, yeniden üretilen `pk-oyun` ve `index.html`.
- Bu SHA'ya ait ham çıktılar bu dizinde: `kanit/` (regresyon özeti, Yapıt üretim ve doğrulama, bulut testi, Unity üç kontrol). Yapıt içi "Bu derleme hakkında" paneli girdilere dokunan son commit'i gösterir: `e9ad90a2`.
- "Kaynak SHA" = ölçümün koştuğu commit. Sonraki commit'ler o ölçümün girdisini değiştirmediyse sütunda belirtilir.

## 1. Denetçinin önce kullanacağı mevcut ölçümler

| Kapsam | Kaynak SHA | Komut | Sonuç | Kanıt yolu |
|---|---|---|---|---|
| Tam H1 16×64 (ilerleme, Kapı 1) | `adfa1df1` | `python3 tools/kabul/h1/h1_kos.py … --kip gelistirici --jobs 4`; bağımsız yeniden hesap `h1_dogrula.py` | Kapı 1 GA [0,3039; 0,3097] ⊂ [0,285; 0,315]; Sv65 günü 39,45/36,26/31,62/27,66 (hedef 40/36/32/28 ±1); 1.024/1.024; doğrulayıcı aynı | `docs/fable/kanit/v7/f04/h1/` |
| K1/K2 Köz ve hayatta kalma | `486167e0` | `tools/kabul/d1/s1_olc.mjs` (gear, zayıf N=64), `test/pve/b2_h1_equal.mjs`, `s1_ozet_kul.py` | K1 Sv30 1,162 / Sv50 1,174 / Sv65 1,103; K2 1,156 (en yüksek 1,496); tek vuruş ölümü 0 | `docs/fable/kanit/v7/f04/k1k2/` |
| Han günlük hak (K-03) | `adfa1df1` | `tools/kabul/han/han_hak_kos.sh` (1.024 koşu) + `han_hak_ozet.py` | Ön kayıtlı kural: N=2, eğri değişmez. **Açık:** Keşif+Han kullanan oyuncu 1–1,6 gün erken Sv65 | `docs/fable/kanit/v7/f04/han/`, ön kayıt `f04/ON_KAYIT.md` |
| 65/180/365 gün defteri | `9709beb7` | `test/pve/b2_h1_ledger_run.py`, `b2_h1_ledger_ozet.py` | **GEÇMEDİ:** resmî özet "düşük profil tek başına baraj aşamaz" ön koşulunda durdu. Teşhis özetiyle kapılar doğru (kabul sayılmaz) | `docs/fable/kanit/v7/f04/defter/` |
| Replay v91–v93 ve ana 1.024 | `06fb88ad` | `test/uyum/replay_kayit.mjs oyun-son [test/uyum/kayitlar_v9x]` | v9x 768/768, ana 1.024/1.024 | `docs/fable/kanit/v7/replay_v9x_son.json`, `test/uyum/kayitlar_v9x/KAYNAK.md` |
| B4 açılış | `9da9708d`; son ölçüm `19c2c17f` paketi (**`e9ad90a2`'de yeniden ölçülmedi**) | `tools/perf/acilis_olc.js` | İlk ekran soğuk 8,19 sn (yeni oyuncu 8,22), sıcak 3,75 / 3,63 sn → hedef < 10 sn tutuyor; **soğuk başkent 146,6 / 158,1 sn açık (D6)**, sıcak başkent 6,0 / 5,6 sn | `docs/fable/kanit/v7/b4_acilis.json`, `b4/AYRISTIRMA.md`, `b4/son_donen_oyuncu.json`, `b4/son_yeni_oyuncu.json` |
| Tam regresyon | `e9ad90a2` (18.12 01:04–01:25 UTC) | `bash test/calistir.sh tarayici` | 86 adım GECTI; EN kaynak dizgi taraması KALDI (açık), tarayıcı sunucu kipi ÇALIŞTIRILAMADI (giriş ekranı kaldırıldı) | `kanit/regresyon_ozet.txt` (bu dizin) |

## 2. F01–F07 eşlemesi

| Madde | Kaynak SHA | Komut / test | Sonuç | Kanıt yolu |
|---|---|---|---|---|
| F01 Örs Tozu emekliliği ve göç | `3746da80` | `test/birim/v7_f01*.mjs` | Geçti; Parçala uzun defteri ayrıca koşulmadı | `docs/fable/V7_F01_TOZ.md`, `kanit/v7/f01_defter_karsilastirma.txt` |
| F02 Keşif kimliği, yinelenen istek | `3746da80`, `75fd83fe` | `test/birim/v7_f02_yinelenen.mjs` | 18 ödül türü × 2 halk, ihlal 0, kapsanmayan 0 | `kanit/v7/f02_yinelenen.txt` |
| F02 Karaborsa bayat onay (GPT2-006) | `486167e0` | `test/birim/v7_karaborsa_eski_onay.mjs` | Geçti | test dosyası |
| F03 savaş (K-01, K-02, K-05, GK3-03, GK3-05) | `1d2f54d3`, `36230107`, `adfa1df1` | `test/birim/v7_f03*.mjs`, K1/K2 | Geçti (motor v94) | `kanit/v7/f03_olcum.txt`, `f04/k1k2/` |
| F04 ekonomi | yukarıdaki dört ölçüm | | H1, K1/K2 geçti; Han sapması ve defter **açık** | `kanit/v7/f04/` |
| F05 kalıntılar | `3746da80`, `36230107`, `37aa127e`, `5b6c8fb0` | `test/birim/kaldirilmis_sistemler.mjs` vb. | Geçti | `V7_TESLIM_KAYDI.md` §4 |
| F06 koşucular, süreklilik, ses, lisans | `37aa127e`, `4853d7b8`, `ad55f21e` | `test/tarayici/v7_f06.js`, `test/birim/v7_lisans_metinleri.mjs`, `ses_denetim.mjs`, `tools/ses/manifest_guncellik.py` | Geçti; 30 dk otomatik oturum yapıldı (§3.1); 60/120 dk kullanım turu ve klan içi Hisar akışı **yapılmadı** | `kanit/v7/f06/`, `V7_TESLIM_KAYDI.md` §6.5 |
| F07 paket, Yapıt, Unity | aşağıda | | | |

## 3. Akışlar, eski kayıtlar, mobil, paket, Yapıt, Unity

| Kapsam | Kaynak SHA | Komut | Sonuç | Kanıt yolu |
|---|---|---|---|---|
| İki halk akışı (giriş, savaş, çanta/Örs, ödül, kayıt) | `e9ad90a2` | `calistir.sh tarayici` içindeki duman/kayıt/ses turları, `v7_f06.js` | Geçti (iki halk duman, kayıt, ses+yaratık turları); klan içi Hisar akışı kapsanmıyor | `kanit/regresyon_ozet.txt` (bu dizin), `kanit/v7/f06/` |
| Eski kayıtlar ve göç | `e9ad90a2` | kayıt göçü birim testleri, replay | Geçti; göçler kopyalarla sınandı, gerçek oyuncu kaydı kullanılmadı | `kanit/regresyon_ozet.txt` (bu dizin) |
| Mobil (880×406, 667×375, 412×915; dokunmatik emülasyon) | `9da9708d` | `DOKUNMA=1 node test/tarayici/olcu.js <halk> <çıktı> W H hepsi` | 64/72 eylem açıldı, 0 JS hatası; açılmayan 8'in 6'sı seviye kilidi, 2'si bayat liste kaydıydı (çıkarıldı) | `V7_TESLIM_KAYDI.md` §6.3, §6.5 |
| Paket eşliği | `e9ad90a2` | `node tools/paket/paketle.mjs`; `test/statik/paket_taze.mjs`; `referans.mjs`; `stil_esdeger.js` | paketle rc 0, paket_taze geçti, referans 661 dosya eksik 0  | `tools/paket/durum.json` |
| Ek A (50 korunan dosya) | `e9ad90a2` | `node tools/v7/ek_a_denetim.mjs` | bozuk [] (50 dosya bayt eş) | araç çıktısı |
| Özel Yapıt (gizlilik ayıklanmış) | `e9ad90a2` | `tools/yapit/uret.mjs`, `partiler.mjs`, `dogrula.mjs --tarayici`, `bulut_test.mjs` | Temiz klonda üretim rc 0, 448 dosya 4 parti; `dogrula --tarayici` 7/7 koşu geçti (iki halk, 667×375/390×844/1280×800, katı kip; hata 0); `bulut_test` geçti. Özel Yapıt bu derlemeyle güncellendi, erişim yalnız sahip. **Gerçek telefonda açılış ve gerçek platformda kayıt devamlılığı doğrulanmadı** | `kanit/yapit_uretim.txt`, `kanit/dogrulama_statik.json`, `kanit/dogrulama_tarayici.json`, `kanit/yapit_bulut_test.json` (bu dizin); Yapıt'taki 448 dosyanın SHA-256'sı yerel derlemeyle karşılaştırıldı, fark 0 |
| Unity 1 · ortak JS kopyası | `e9ad90a2` | `node unity/tools/js_esitle.mjs --denetle` (temiz klon) | Geçti: 80 dosya güncel, eşitleme sonrası `unity/` ve `oyun-son/` farkı 0 | `kanit/unity_uc_kontrol.txt` (bu dizin) |
| Unity 2 · efekt eşlemesi | `e9ad90a2` | `node unity/tools/EfektTest/efekt_eslemesi.mjs --denetle` | Geçti: güncel (476 anahtar, 65 tanım, 22 şerit); yenileme gerekmedi | `kanit/unity_uc_kontrol.txt` (bu dizin) |
| Unity 3 · Node–Jint köprüsü | `e9ad90a2` | `dotnet run -c Release` MotorTest, SavasTest, EfektTest; `dotnet test` ArayuzTest, SavasArayuzTest | Geçti: MotorTest bit bit aynı; SavasTest 143.530 denetim; EfektTest 2.738 denetim 0 hata; ArayuzTest 189/189; SavasArayuzTest 56/56 | `kanit/unity_uc_kontrol.txt` (bu dizin) |

## 3.1 Ek denetim (güvenlik, hata taraması, çalışma hızı)
`docs/fable/V7_TESLIM_KAYDI.md` §7.4: yüksek/orta kusur yok; bozuk içerikli kayıt düzeltildi (`19c2c17f` + `e9ad90a2`; göç öncesi çalıştığı için yalnız var olan yanlış tür reddedilir, null sayı ve eksik alan kabul; `test/birim/v7_kayit_sekli.mjs`);
geliştirici kipi **kullanıcı kararıyla açık** (zamanlı etkinlikler hep açık, `dev.*` çağrılabilir; denetçi bunu bilerek değerlendirmeli).
30 dk oturum: başkent 60 fps, savaş 22,6–27,9 fps (GPU'suz emülasyon), bellek eğimi 0,049 MB/dk (`kanit/v7/hiz/oturum_30dk.json`, kaynak `61488a08`).

## 4. P9-D hazırlığı (yalnız açık/sentetik veri)
`python3 tools/kabul/holdout_on_kontrol_test.py` → 25 test geçti: koşucu sürümü ve fikstür/ölçüt kimlik eşleşmesi, serileştirme, N=200/NT=40 kapsamı,
maskeleme, uyumsuzlukta durma. Mevcut taahhüt `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75` korunuyor; yeni tohum ya da
taahhüt üretilmedi. Geçerli prova (`docs/B_KOORDINASYON/kanit_fable/b2_k3/on_kontrol_deneme.json`) tekrarlanmadı. Resmî muhafız/erişim: depodaki
gizli olmayan yetki kayıtlarına göre K3 **BLOCKED**.

## 5. Eksik ham kanıt ve açık maddeler (tam sayılmamalı)
- H1 ham yörüngeleri (271 MB) depoda yok; `f04/h1/yorunge_ozet.jsonl` özet ve dosya SHA'larını taşır, komut ve açık tohumlarla yeniden üretilir.
- Defter Ö5 resmî araçla geçmedi (yukarıda). Keşif/Han erken Sv65 sapması açık. Kademeyle orantılı Keşif uygulanmadı (ürün kararı).
- Set 4 parça Hız bonusu ikamesi açık karar (R28/R29 girdisini değiştirir). Gümüş/Platin için oyun içi yol açık karar.
- B4 soğuk başkent (D6) açık; ilk etkileşimli ekran hedefi tutuyor.
- EN kaynak taraması geçmiyor (676/8.545 parça EN'de Türkçe); hedef Türkçe Yapıt.
- Özel Yapıt'ın gerçek telefonda açılışı ve gerçek platformda yeniden açılışta kayıt devamlılığı bu ortamdan **doğrulanamadı**.
- AV115/KAP32 kimlikleri depoda tanımlı değil; 60/120 dk kullanım turu ve klan içi Hisar arayüz akışı yapılmadı.
- "H2 K1–K4" ve "8 yuva" için adlandırılmış koşucu yok; K1/K2/K4 `s1` ölçümüne, yuva ekonomisi deftere eşlendi.
