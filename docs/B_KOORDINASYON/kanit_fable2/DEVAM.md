# B2 (Opus) — DEVAM

Güncel dal: `claude/opus-55-developer-prep-5qkdws` (ağaç tabanı `57b04f1`). Yetki: `YETKI_KAYDI.md`. Tohumlar: `TOHUM_KAYDI.json`.
Dal geçmişi notu: eski uzak baş (`5594076`) zorla push yerine `-s ours` birleştirmesiyle bağlandı; `git diff 57b04f1 HEAD` yalnız B2.

## 08.12.2026 — R28/R29 yeni dönem (Opus, §14) — KAPANDI: FAIL (geliştirici) / BLOCKED
Tek giriş: `R2829_DEVIR.md`. Ön kayıt + 4 mini tur `r2829_v2/`. Ürün: yalnız `KIT_URUN = 1`; tablo cd7997 aynı. Opus bu kalemde yazmayı bıraktı.

## 07.12.2026 — iş bölümü
Opus: R29 Tur 4 + R28/R29 + mekanik. Antigravity: H1 1.024 açık prova + geliştirici regresyonu. Koşu durumları, checkpoint'ler, karmalar, komutlar: `ANTIGRAVITY_DEVIR.md`. **R29 Tur 4 BAŞARISIZ (07.12 ~12:00 UTC):** T4_6 R29 650M'de ihlal (Sv40/46/58/64); kök neden: kurulum imzası 204/864 kurulumu olağandan ayırt etmiyor → fren ulaşmıyor (`kalibrasyon/tur4/OKU.md`). Ürün tablosu değişmedi. **Geçerli B2 adayı YOK**; D-2 Batu'da (önerilen: ayırt edici imza, v94 + tam yeniden kalibrasyon).

## Durum (06.12.2026)
| # | Görev | Durum | Kanıt |
|---|---|---|---|
| 1 | H1 altyapısı + negatif testler + 1.024 açık prova | Altyapı TAMAM; negatif 55/55 (temiz ağaç `ab45f39`); tam prova SÜRÜYOR (2 gerçek kesinti + devam) | `h1/H1_ALTYAPI.md`, `h1/negatif_sonuc_ab45f39.json` |
| 2 | Sv65 Köz tek yuva nedensel teşhis | TAMAM (teşhis); kapı AÇIK (izinli düzeltmeyle kapanmıyor) | `sv65/NEDENSEL_TESHIS.md` |
| 3 | Artı tavanı | TAMAM (kuşanım reddi, eski +3 KO korunur, `itemStats` değişmez) | `sv65/NEDENSEL_TESHIS.md`, `test/birim/arti_tavani.mjs` |
| 4 | Ö1 v93 | Mekanik + 11 olay testi + kapsam ayrımı TAMAM; denge ölçümü SÜRÜYOR | `o1/O1_V93_RAPOR.md` |
| 5 | Ö2 kit seçici | Tek kaynak v1/v2 + testler + koşucu bayt eşitliği TAMAM; R29 resmî koşucu kararı AÇIK | `o2/O2_KIT_RAPOR.md` |
| 6 | R28/R29 birleşik kalibrasyon | 3 tur + Tur 4 (z) TAMAM: R28 0/0 (T2); R29 AÇIK (T2 41/24, T3 84/28, T4_6 ilk dalgada ihlal; kök neden imza ayırt edilemezliği); ürün tablosu değişmedi | `B2_BATU_DEVIR.md` D-2, `kalibrasyon/tur1..3/` |
| 7 | Geliştirici kabul + tam regresyon | Taban (57b04f1) TÜMÜ GEÇTİ RC=0; aday için KOŞULMADI (başarılı aday yok) | `taban_regresyon/` |
| 8 | Teslim | — | `tools/kabul/b2_girdi_esitligi.py` hazır |
| — | O-5…O-11 (Batu) | O-7, O-8, O-9, O-11 UYGULANDI (gerçek test); O-5, O-6 Neon'a; O-10 kök neden doğrulandı → Neon | `o_istekleri/OKU.md` |
| — | O-1…O-4 | O-2, O-3 UYGULANDI; O-1 Fable 1 dosyası; O-4 sunucu RED | `ORTAK_DOSYA_ISTEKLERI.md` |

## Doğrudan devam
```
# H1 tam prova (kaldığı yerden): ayrı temiz çalışma ağacı 000c82b, girdi: açık tohumlar (TOHUM_KAYDI.json)
python3 tools/kabul/h1/h1_kos.py <prova> --kip acik_prova --girdi <girdi_prova.json> --jobs 4
python3 tools/kabul/h1/negatif_test.py --calisma <boş> --prova <prova>
# Ö1/Ö2 etki ölçümü (geliştirici tohumu, varyant kökleri):
python3 tools/denge/b2_tarama.py <dizin> --tur r28 --seviye 12-65 --off 660000000 --jobs 4 --varyant "aday=" --varyant "v92k1=ENGINE_V=92;KIT_URUN=1"
python3 tools/denge/r28_karsilastir.py <dizin>
```
Arka plan koşuları harness'ta 30 dk'da kesilir: `run_in_background` + `timeout 7200000` kullan; bütün koşucular kaldığı yerden sürer.

## Kullanıcı kararı (06.12.2026, bu oturum)
Kota durma/devir noktası **%70 → %90** olarak güncellendi. %90 te tamamlanan işler, ham kanıt, koşu checkpointleri ve kalan görevler GitHub a kaydedilir; Batu tek birleşik teslimden tekrar çalışma yapmadan devralır.
