# Üçüncü tur · birleşik uygulama denemesi (18.12.2026, Fable, temiz kopya)

Taban: `unity/v51-astra-27d44a44` @ `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9` (salt okunur ayrı worktree; ürün dalına yazılmadı).
İş 8 bu denemeye girmedi (teslim bekliyor); geldiğinde aynı sırayla eklenip yeniden denenecek.

## Uygulama sırası (her biri önce `git apply --check`, sonra `git apply`; hepsi çıkış 0)
- 0 1_savas_hud/UT1_savas_hud_testleri
- 0 2_canta_kayit_ogretici/UT2_cantaKayitOgretici_test
- 0 4_sehir_menu/UT4_taslak
- 0 4_sehir_menu/UT4_kral_otagi
- 0 4_sehir_menu/UT4_test_sehir
- 0 4_sehir_menu/UT4_test_taslak
- 0 5_gorev_profil/UT5_test_gorevProfil
- 0 5_gorev_profil/UT5_duzeltme_klan_kur
- 0 6_ticaret/UT6_ticaret_testleri
- 0 7_sosyal_klan/UT7_test_topluluk
- 0 9_dil/UT9_metin_denetle
- 0 10_kaynak/UT10_kaynak_esleme_denetle

Sonuç: 5 C# dosyası değişti (20+/8−): `DefterDuzeni.cs`, `DunyaMotoru.Klan.cs`, `YerelGiris.Defter.cs`, `YerelGiris.Harita.cs`,
`YerelGiris.Topluluk.cs`; ayrıca yeni test projeleri/araçlar (SavasArayuzTest ek dosya, SinirTest, SehirDokunmaTest, GorevProfilTest,
UT6TicaretTest, ToplulukYerelTest, metin_denetle.mjs, kaynak_esleme_denetle.mjs). Hiçbir iki yama aynı satırda çakışmadı.

## Birleşik ağaçta testler (`nice`, İş 3 kayıtları `KORANT_IS3_KAYIT`/`KORANT_IS3_EK` ile)
| Komut | Çıkış |
|---|---|
| `dotnet test unity/tools/SavasArayuzTest -c Release` | 0 |
| `dotnet build unity/tools/SinirTest -c Release` | 0 |
| `dotnet unity/tools/SinirTest/bin/Release/net8.0/SinirTest.dll` | 0 |
| `dotnet run --project unity/tools/SehirDokunmaTest -c Release` | 0 |
| `dotnet test unity/tools/ArayuzTest` | 0 |
| `dotnet run --project unity/tools/GorevProfilTest -c Release` | 0 |
| `dotnet build unity/tools/UT6TicaretTest -c Release` | 0 |
| `dotnet unity/tools/UT6TicaretTest/bin/Release/net8.0/UT6TicaretTest.dll` | 0 |
| `dotnet run --project unity/tools/ToplulukYerelTest -c Release` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --harita` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --klan` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --siralama` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --ana-gorev` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --topluluk` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --profil` | 0 |
| `node unity/tools/metin_denetle.mjs --json <scratchpad>/birlesik_m9.json` | 2 |
| `node unity/tools/kaynak_esleme_denetle.mjs --json <scratchpad>/birlesik_k10.json` | 2 |

İki salt okunur denetim aracının 2 çıkışı tabandakiyle aynıdır (yalnız uyarı: UT9 0 kritik/30 uyarı, UT10 0 hata/2 uyarı).
Editör/Play Mode yok: hiçbir ekran "geçti" sayılmadı; Play Mode adımları her işin TESLIM.md dosyasında.
