# B2 durum matrisi (Batu, tur 2 sonu, 07.12.2026)

## Aday ve kabul kipi

- **Aday:** `team-b/batu-devam @ b5c45d71bebe4aeaff382ff91bee2755c787d060`.
- **Bu turda depoya eklenen tek kod/test dosyası:** `test/birim/b2_ekonomi_koruma.mjs`. `oyun-son/shared` altında değişiklik yok.
- **Kabul kipi BLOCKED:** gizli tohum yok, Opus R28/R29 adayı bütünleşmedi. Bu yüzden aşağıdaki "GEÇTİ" ifadelerinin hepsi geliştirme kanıtıdır; kabul değildir.

### Etkin girdiler (SHA-256'nın ilk 12 hanesi)

| Dosya | SHA |
|---|---|
| `battle.js` | `fd4b680d8d15` |
| `skills.js` | `1781c612fb90` |
| `modes.js` | `b39a0999fd17` |
| `katki.js` | `0d790b4b9de5` |
| `baskin.js` | `adbc719d1e77` |
| `items.js` | `815b5a75caa1` |
| `game.js` | `4b869058acb7` |
| `content.js` | `9d6ae97d46ea` |
| `tools/kabul/h1/tanim.json` | `51071dc168db` |

Opus `battle.js`, `meydan-denge.js`, `kitsecici.js` veya `bots.js` dosyalarını değiştirdiği anda savaş/katkı etkin girdisi değişir. O durumda aşağıdaki bütün savaş tabanlı koşular yenilenir.

### Durum kodları

| Kod | Anlamı |
|---|---|
| GEÇTİ-geliştirme | Geliştirme kanıtıyla geçti; kabul değil. |
| FAIL | Ön kayıtlı ölçüt sağlanmadı. |
| AÇIK | Henüz yapılmadı ya da eksik. |
| BLOCKED | Kabul kipi ya da önkoşul nedeniyle bekliyor. |
| Opus'ta | Opus teslimine bağlı. |

## A. Yol haritası 2.1–2.11

| # | Kalem | Durum | Kanıt | Etkin girdi / aday | Opus adayı sonrası yenilenecek |
|---|---|---|---|---|---|
| 2.1 | D-1 / S1 Sv65 kontrollü hayatta kalma | **FAIL — AÇIK** | `D1_S1_SONUC.md` (öfke E FAIL); `D1_S1_ON_KAYIT_2.md` + `D1_S1_SONUC_2.md` + `b2_tur2/s1/` (C1 ve C2 FAIL) | b5c45d7; ölçüm scratch kopyada, ürün değişmedi | Yeni mekanik ancak Opus `battle.js` ile birlikte denenebilir (`OPUS_ARAYUZ_ISTEKLERI.md` OA-2 eki). D-1 geçerse tam Sv30/50/65 N=256 doğrulaması ve ardından H1/defter/XP. |
| 2.2 | H1 N=64 tanımı ve koşucu/doğrulayıcı uyumu | GEÇTİ-geliştirme | `h1_n64/SONUC.md`, `GPT_NEON_TEKNIK_ALIM_MAKBUZU.md` (Ek 2: delta05 33/33, delta06 9/9 özgün fikstürle) | `tanim.json` 51071dc1… | Etkin girdi değişirse 72/10 test ve negatif 92/92 + sentetik 10/10. |
| 2.3 | H1 açık 1.024 prova ve doğrulayıcı | AÇIK / BLOCKED | `h1_n64/` (önceki geliştirme provası GA [0,2976; 0,3031]; kabul değil) | b5c45d7 öncesi koşucu | **Tam 1.024 H1** (16×64) birleşik adayda; kabul kipi gizli tohum olmadan BLOCKED. |
| 2.4 | Ekonomi / XP / PvE / +5 Örs-Muska / NI-3 | **Kısmi:** korumalar ve alt küme GEÇTİ-geliştirme; tam kapsam AÇIK | `b2_tur2/c_ekonomi/SONUC.md`, `b2_tur2/d_ni3/NI3_DENETIM.md`; XP 39,28/36,79/31,63/27,61 (`h1_n64/SONUC.md`, tekrarlanmadı) | b5c45d7 | Defter 12 profil + 16 rota; XP 40/36/32/28; PvE/Avcı/boss/grup regresyonu; NI-3 düzeltmesi UI ajanında. |
| 2.5 | §8 zorunlu aday doğrulama listesi | AÇIK (birleşik aday yok) | Bu tablodaki B bölümü | — | Hepsi: Kapı 2/3, Sv30/50/65, uzmanlık, 65/180/365, XP, PvE, Örs, 45 hamle, gerçek PG, paket tazeliği, replay, `b2_girdi_esitligi`. |
| 2.6 | Aday dondurulmadan iki tohum kaydının kapsamı ve kullanılmış açık tohumlar | AÇIK | — | — | Aday dondurulunca yapılacak. |
| 2.7 | 1.024 replay ve PG/etkin girdi kapıları | AÇIK / Opus'ta | `d66e52f` raporu §3 (geliştirici birleşiminde 1.024/1.024; kabul değil) | — | **Replay 1.024** bayt eşitliği; gerçek PostgreSQL tam regresyon (0 atlama). |
| 2.8 | Opus R28/R29 seçici entegrasyonu | Opus'ta | `OPUS_ARAYUZ_ISTEKLERI.md` | — | 3 yönlü diff, sürüm/etkin girdi denetimi, paket yeniden üretimi (başka ajan). |
| 2.9 | `KIT_URUN = 2` ve motor/kit sürüm kapısı | Opus'ta (Ö2) | `B2_OPUS_859ef66_BIRLESIM_RAPORU.md` §3 | — | Kit sürüm kapısı testleri; bu turda `kitsecici` birim testi 6/6. |
| 2.10 | O-3/O-9 ganimet önizleme UI, O-11 posta sil UI | AÇIK (veri/sunucu hazır; UI başka ajanda) | `posta_sil` birim 19 geçti (sunucu tarafı) | — | UI bağlantısı yapıldıktan sonra işlev testi. |
| 2.11 | O-12 savaş sonu ezgisi | AÇIK (uygulanmadı) | — | — | Kullanıcı kararı bekleniyor. |

## B. Devir §5.2 kalemleri

| §5.2 kalemi | Durum | Sayısal sonuç / kanıt | Yenilenecek |
|---|---|---|---|
| H1 = 0,30, blok GA [0,285; 0,315], 16×64 | AÇIK / BLOCKED | Yalnız geliştirme provası (2.3) | Tam 1.024 H1, Kapı 1/2/3 |
| Günlük hak 3; Köz geri beslemesi | GEÇTİ-geliştirme | `baskin.js:16` tries=3; yeni test, 4. denemede `daily-limit` (`b2_ekonomi_koruma` 4/4) | Birleşik adayda birim + PG |
| Uzmanlık oranı ≤1,50 | Taban: GEÇTİ-geliştirme, payı dar. S1 adayları C1/C2: FAIL. | Taban eşit bütçe K2 en kötü katman 50/standard4 **1,496**. C1 1,611 ve C2 1,524 (`D1_S1_SONUC_2.md`, N=64). | R28/R29 sonrası eşit bütçe K2 |
| Sv30/50/65 +7/+5 her GA ⊂ [1,15; 1,30] | **FAIL (Sv65)**. Sv30/50 geliştirmede içeride. | Taban (N=64): Sv30 1,1616 [1,1529; 1,1705]; Sv50 1,1687 [1,1594; 1,1787]; Sv65 1,1007 [1,0921; 1,1089]. Sv65 adaylarda: C1 1,1077 [1,0982; 1,1168]; C2 1,0996 [1,0910; 1,1078]. | D-1 çözümü + Opus sonrası N=256, sonra tam |
| Pozitif taban, içbükey, D/H/A/M/C, sup=0,15, AFK/çift ödeme, 1 Köz = 1.024.000 | GEÇTİ-geliştirme | `katki` 36/0; yeni test: çift kapanış `no-battle`, hamlesiz `battle-rejected`; güvenlik 29/0/**1 ATLANDI (PG)** | Gerçek PG ile güvenlik (0 atlama) |
| Közsüz Örs, +5 koruma/Muska, tek kademe kayıp | GEÇTİ-geliştirme | `b2_ekonomi_koruma` 4/4; pve 20/20 | Birleşik adayda tekrar |
| Yasa dışı kuşanım güvenli ret, eski varlık korunur | GEÇTİ-geliştirme | `arti_tavani` 5 geçti | Birleşik adayda tekrar |
| XP 40/36/32/28 ±1 | GEÇTİ-geliştirme (önceki tur) | 39,28 / 36,79 / 31,63 / 27,61 (`h1_n64/SONUC.md`); `xp_goc` PASS 1541 | Etkin girdi değişirse yeniden |
| 65/180/365 defter (kaynak–harcama–bakiye, ayrımlar) | Kısmi GEÇTİ-geliştirme; tam AÇIK | 6 profil (Normal/Platin × düşük/orta/yüksek) + 4 rota, bütün assert'ler geçti; havuz `0fe60059…` geliştirici havuzu | **Defter 12 profil + 16 rota**, resmî katkı havuzu |
| Ortak baraj=0 iken Normal 65 g ≥1 tam Köz | Alt kümede 4/4; resmî kapı AÇIK (16/16 gerekiyor) | İlk tam Köz günü 18 (4/4), Köz harcamadan Akın'dan; +7 ilk gün 41–44 | 16/16 rota |
| +7/+8/+9/+10 erişimi; taş/akçe/Muska/kayıp ayrı | GEÇTİ-geliştirme (ölçüldü) | Örnek: low-0 +7/+8/+9/+10 = 40/79/113/314. gün; +10'a 65 günde ulaşan yok | Tam defterle |
| PvE/Avcı/boss/grup/Sancak/Anıt/Hisar/Nöbet regresyonu | AÇIK | Bu turda yalnız birim ve pve node 20/20 | Tam regresyon |
| NI-3 Rehber metni | **AÇIK** — 10 bulgu (Ç1, E5, Ö3; ayrıntı `NI3_DENETIM.md`) | Baskın hakkı 3 ve premium oranları doğru. KOZ_KURAL "sert tavan yok" ifadesi destek tavanlarıyla çelişiyor. Rehber'de Köz kaynakları eksik. | UI ajanı düzeltmesinden sonra yeniden denetim |
| Ekonomi istismarı | GEÇTİ-geliştirme | `ekonomi_istismar` rc 0, en iyi döngü kârı −3 | Birleşik adayda |
| 1.024 replay; gerçek PG 0 atlama | AÇIK | PG yok (1 atlama) | Replay 1.024, PG tam |
| `b2_girdi_esitligi` | AÇIK | — | Birleşik adayda |

## C. Opus adayı geldiğinde koşulacaklar (öncelik sırası; en çok 3 paralel süreç)

1. `b2_girdi_esitligi` ve etkin girdi SHA karşılaştırması. Değişmeyen girdinin kanıtı devredilir.
2. D-1: Opus `battle.js` üzerinde OA-2 mekanizması (varsa) için K1–K4, N=64, ardından N=256. Ön kaydı ölçümden önce yaz.
3. Sv30/50/65 +7/+5, uzmanlık K2, R28/R29.
4. Tam H1 1.024 (Kapı 1/2/3) ve doğrulayıcı.
5. Defter 12 profil + 16 rota (65/180/365), XP.
6. Replay 1.024, gerçek PostgreSQL tam regresyon (0 atlama), paket tazeliği (başka ajan).
