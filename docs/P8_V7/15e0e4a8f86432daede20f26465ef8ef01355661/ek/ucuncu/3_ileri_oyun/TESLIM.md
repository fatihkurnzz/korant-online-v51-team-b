# Üçüncü tur · İş 3 · İleri oyun (S12 devamı ve oyun sonu sınırları)

- Web kaynağı: `15e0e4a8f86432daede20f26465ef8ef01355661` `oyun-son/shared/` (değiştirilmedi). Unity `unity/v51-astra-27d44a44` = `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9`
  içindeki `StreamingAssets/js/shared/` bu dosyalarla birebir aynı (yalnız `ad-zar.js` fazla), yani buradaki motor kanıtı Unity kuralları için de geçerlidir.
- **Katman: M = motor simülasyonu** (Node, web `shared/` + yerel istemci yolu `dispatch`). Gerçek arayüz, dokunma ve Android kanıtı DEĞİLDİR.
- **Test saati:** yalnız motorun `env.now`/`Date.now` değeri ileri alınır (oturumlar 08/12/18/22 TSİ, her komut +3 sn; sınır denemelerinde
  tek komut tam istenen ana konur). Geri alma yok. `dev.*` komutu, kayıt düzenleme, bedava kaynak, kural/eşik değişikliği yok.
- Ürün yaması YOK: kusur bulunmadı. Bu teslim yalnız araç ve kanıttır.

## 1. S12 (Kragmir savaşçı) Yaman 1-15 duvarının devamı

Başlangıç: ikinci tur S12 son kaydı `kayit_045_son.json` (SHA-256 `ab5086e7a20f4f62b640b296b1c64ddc7a97618d8892e97ce45fe0735226c222`, Sv65, Çetin 100/100, Yaman 14/100).

| Koşu | Araç | Politika | Sonuç |
|---|---|---|---|
| Teşhis (kopya) | `arac/yaman.mjs` | OTO, Yaman 1-15 | 3/60 (%5) |
| Teşhis (kopya) | `arac/yaman.mjs` | elle karar K=4 / K=8 | 18/40, 27/40 |
| Devam 1 | `arac/devam.mjs` | cephe savaşları elle karar K=8, gerisi OTO | Yaman 14 → **39**; Yaman 2-15 (Kertenkele Yüzbaşı, boss) 11 gün üst üste kayıp → `durgun` (gün 64) |
| Teşhis (kopya) | `arac/yaman.mjs` + `teshis/on_*.json` | Yaman 2-15 | aşağıdaki tablo |
| Devam 2 | `arac/devam2.mjs` (EK-3, `YONTEM_EK3.md` koşudan önce) | + Ahır yoldaşı, Han savunma içkisi, haftalık ödüller | Yaman 39 → **100/100**, 3 oyun günü, 63 cephe savaşı / 2 kayıp, kusur adayı 0 → `hedef` (gün 67) |

Yaman 2-15 teşhisi (aynı kayıt, ayrı kopyalar, koşunun zarlarından bağımsız zar akışları):

| Plan | Kazanma |
|---|---|
| değişiklik yok, OTO N=40 | 0/40 |
| değişiklik yok, elle K=8 / K=16 | 1/10, 1/6 |
| Kaba dereceli 3 eşyayı Örs'te +10'a dek bas | 1/10 |
| Ahır Kül Ejderi + Han Demir Kalkan Birası | **9/10** |
| Ahır Demir Yaban Domuzu + Han Demir Kalkan Birası | 8/10 |
| Ahır Kül Ejderi + Han Kanlı Bal Şarabı | 6/10 |

**Hüküm:** Duvar bir oyun kusuru değildir. Tek kahramanlı savaşçı, OTO'nun zayıf karar verdiği (düşük canda Binding/temel saldırı, az Sacrifice) ve
oyunun yasal ilerleme araçlarını (Ahır, Han, haftalık ödüller) hiç kullanmayan bir koşucuyla takıldı. Bu araçlarla tüm Yaman içeriği geçildi.
Denge önerisi (karar değil, değişiklik yapılmadı): OTO'nun düşük canda iyileşme/kalkan seçimi zayıf; oyuncuya Yaman boss'u öncesi Ahır/Han
hatırlatması yok (Unity ekran yönlendirmesi iş 5 kapsamında incelenmektedir).

Kalan ana görevler hepsi `istege_bagli` (m08, m14, m15, m18–m20, m22, m23, m31, m38, m39, m47, m54, m58, m62–m64); koşucu bu yan sistemlere
(Maden yükseltme, Pazar, klan, Şan Divanı, Avcı Seferi, Çark, Mühürlü Oda, Yeraltı Ocağı derinliği, +8/+10) girmedi. Hiçbiri ana yolu kilitlemiyor
(`sinir/sinir_sonuc.json` m57–64 tablosu).

## 2. Oyun sonu sınırları (`arac/sinir.mjs`, taze kopyalar)

| Deneme | Başlangıç kaydı | Sonuç |
|---|---|---|
| Ortak günlük sefer hakkı 99/100/101 | ikinci tur `k_ocak_agu/kayit_018_once_destan_V.json` (farmRuns 99) | 100. giriş seri savaşla ok (koşu 1, `dailyCap`), 101. aşama / Yeraltı Ocağı / seri savaş → `farm-daily-cap`, sayaç 100'de kalır; 23:59:59 TSİ ret, 00:00:00 TSİ yeni gün farmRuns 1 — GEÇTİ |
| Haftalık ödül tek ödeme | S12 son kaydı | `win` (+61 enerji) ve `break` (+2.500 akçe) bir kez; ikinci alım `claimed`, cüzdan değişmez; pazar 23:59:59 TSİ hâlâ `claimed`; pazartesi 00:00 TSİ done/ilerleme 0, eski ödül `not-done` — GEÇTİ |
| m56 tek ödeme, m57–64, Adsız | S12 son kaydı | m56 ikinci alım `claimed`; m57/59/60/61 yapılmış ve tekrar `claimed`; m58/62/63/64 açık, tamamlanmadan `not-done`; hiçbiri kilitli değil; cüzdan değişmez; 4-25 "Sisli Çukur 25 · Adsız, Tarikat Lideri" yeniden giriş başlar — GEÇTİ |
| Destan VIII → sonsöz → yeniden giriş | S12 son kaydı | yeniden savaş başlar, zafer, `first=false`, loot `[]`, akçe/XP 0, cüzdan aynı, `done[8]=1` — GEÇTİ |

Ayrıca ikinci tur dört tam koşunun komut günlüğünde (`arac/gunluk_sinir.py`, yalnız okur): sınıra ulaşılan 51 günün hepsinde ret anında
başarılı giriş tam 100, aynı gün retten sonra başarılı giriş 0, ihlal 0 (`sinir/gunluk_sinir_ikinci_tur.txt`).

**Olumsuz kontrol:** `sinir/NEGATIF_mutasyon.diff` ayrı kopyada uygulandı (sınır 101, haftalık/ana görev `claimed` kontrolü ve Destan ilk bitiriş
kontrolü kaldırıldı) → 4/4 deneme düştü, çıkış 1 (`sinir/sinir_negatif.json`). Ürün kopyasında 4/4, çıkış 0 (`sinir/sinir_sonuc.json`).

## 3. Unity'de sonsöz ve hak devri

- Sonsöz ve yeniden giriş Unity'de var: `unity/KorantKesit/Assets/Scripts/Motor/DunyaMotoru.Diyar.cs:179-208` (`destanSon:` yalnız outro, bitmiş bölümde
  "Yeniden savaş" + "Bu savaşta tekrar ödül verilmez" onayı). Mevcut test `unity/tools/MotorTest/DestanTest.cs` (`destanSon`, `first`) bunu kapsar. Yama gerekmedi.
- Günlük/haftalık hakların devri kuralda yoktur (gün/hafta dönünce sıfırlanır; yukarıdaki sınır denemeleri). Yama önerisi yok.

## Komutlar ve çıkış kodları

| Komut (cwd `oyun-son`) | Çıkış |
|---|---|
| `node devam.mjs . ocak warrior <çıktı> kayit_045_son.json 60` | 0 (`durgun`, gün 64) |
| `T_SON=1801681803000 node devam2.mjs . ocak warrior <çıktı> devam1_son_yaman39.json 60` | 0 (`hedef`, gün 67) |
| `K=8 node yaman.mjs . <kayıt> 2-15 2 10 mc [ön komutlar]` | 0 (her plan) |
| `node sinir.mjs . k_ocak_agu/kayit_018_once_destan_V.json kayit_045_son.json <çıktı>` | 0 (4/4) |
| aynı, mutasyonlu kopyada | 1 (0/4) |

Ham komut/olay günlükleri yüklenmedi; SHA-256'ları `kosu/ham_gunluk.sha256`. Örnek kayıtlar `kayit/` (sentetik ad DenemeKragA, `local#1` yerel anahtar).
Yeniden üretim: devam 2 aynı girdilerle ikinci kez koşuldu; son kayıt SHA-256 `d94ebab9a9dce62c…` ve komut günlüğü bayt bayt aynı (belirlenimci).

## Açık kalan (Astra / Unity)
- Gerçek arayüzde: Yaman 2-15 öncesi Ahır ve Han'ın görünürlüğü, Destan VIII sonsöz ekranı ve "Yeniden savaş" onayı Play Mode'da görülmeli
  (en kısa adım: `kayit/devam2_son_yaman100.json`'u içe aktar → Diyar → Destan → VIII → sonsöz; beklenen: yalnız outro satırları, "Bölümlere dön").
- Bu, geliştirici kanıtıdır; bağımsız kabul değildir.
