# Üçüncü tur · birleşik uygulama denemesi (Fable, temiz kopya; 1–10 hepsi)

Taban: `unity/v51-astra-27d44a44` @ `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9` (salt okunur ayrı worktree; ürün dalına yazılmadı).
İlk deneme (1–7, 9, 10) b0126aa7'de kaydedildi; bu sürüm İş 8 eklenmiş hâliyle yenilendi (19.12.2026).

## Uygulama sırası (her biri önce `git apply --check`, sonra `git apply`; 16/16 çıkış 0)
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
- 0 8_takvim_etkinlik/UT8_test_takvim_etkinlik
- 0 8_takvim_etkinlik/UT8_duzeltme_kesif
- 0 8_takvim_etkinlik/UT8_duzeltme_hisar_kilit
- 0 8_takvim_etkinlik/UT8_test_hizliav_uyum
- 0 9_dil/UT9_metin_denetle
- 0 10_kaynak/UT10_kaynak_esleme_denetle

Sonuç: 9 ürün C# dosyası değişti (37+/14−): `DefterDuzeni.cs`, `DunyaMotoru.Klan.cs`, `DunyaMotoru.Sefer.cs`, `DunyaMotoru.Takvim.cs`,
`DunyaMotoru.Topluluk.cs`, `YerelGiris.Defter.cs`, `YerelGiris.Harita.cs`, `YerelGiris.Topluluk.cs` ve test dosyası `MotorTest/HizliAvTest.cs`
(uyum satırı); ayrıca yeni test projeleri/araçlar. Hiçbir iki yama aynı satırda çakışmadı.

## Birleşik ağaçta testler (`nice`; İş 3 kayıtları `KORANT_IS3_KAYIT`/`KORANT_IS3_EK`, `KORANT_UT8_KAYIT` ile)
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
| `dotnet run --project unity/tools/TakvimEtkinlikTest -c Release` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --harita` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --klan` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --siralama` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --ana-gorev` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --topluluk` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --profil` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --hizli-av` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --meydan` | 0 |
| `dotnet run --project unity/tools/MotorTest -c Release -- --takvim` | 0 |
| `node unity/tools/metin_denetle.mjs --json <scratchpad>/birlesik_m9.json` | 2 |
| `node unity/tools/kaynak_esleme_denetle.mjs --json <scratchpad>/birlesik_k10.json` | 2 |

TakvimEtkinlikTest: UT8 SONUÇ: 72 geçti, 0 kaldı, 2 atlandı. İki salt okunur denetim aracının çıkış 2'si tabandakiyle aynıdır
(yalnız uyarı). Editör/Play Mode yok: hiçbir ekran "geçti" sayılmadı; Play Mode adımları her işin TESLIM.md dosyasında.
