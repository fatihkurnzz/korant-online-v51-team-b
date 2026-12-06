# Grok Build H1 bağımsız denetimi (4ac0ebf) — bulgu kaydı ve düzeltmeler (P2-H + P2-H eki)

Kural: Opus kendi H1 altyapısına bağımsız kabul VERMEZ; aşağıdakiler geliştirici düzeltmesi ve geliştirici testidir. Hedefli tekrar
denetimi Grok Build'dedir. REV02 eşikleri, `snapshot_savas` (KARAR_BEKLIYOR), Ö2 resmî koşucu kararı ve `ba30599b…` taahhüdü DEĞİŞMEDİ;
gizli tohum/taahhüt üretilmedi; gizli holdout başlatılmadı.

| ID | Bulgu | Düzeltme | Commit | Test komutu | Ham sonuç |
|---|---|---|---|---|---|
| F1 | Üçlü döngüsel hash bağımlılığı (tanım ⊃ taahhüt listesi → koşucu kimliği → girdi → taahhüt) | Taahhüt listesi tanımdan çıkarıldı. Katmanlar: 1 sabit tanım (ağaçta) → 2 aday/koşucu manifesti `korant-h1-aday/1` (açık, ağaç dışı; `manifest_yap.py`) → 3 gizli paket `korant-h1-gizli/1` (yalnız manifest SHA'sına bağlı; taahhüt = paket SHA-256'sı; `girdi_yap.py`) → 4 aday dışı taahhüt kaydı `korant-h1-taahhut-kaydi/1` (`taahhut_kaydi_yap.py`; SHA'sı koşudan önce bildirilir). Hiçbir katman sonrakini okumaz. | `39a1ed9` | `python3 tools/kabul/h1/negatif_test.py --calisma <dizin>` (`dongusel_bagimlilik_yok`) | `negatif_sonuc_<commit>.json` |
| F2 | `negatif_test.py:194-201` bellek içi tanım ↔ disk karması ayrışması yanıltıcı kabul üretiyordu | Bellek içi tanım testi kaldırıldı. Kayıt bağı gerçek dosyalarla (`kayit_oku`) ve gerçek CLI kabul yolundan (`gecerli_kayit_resmi_snapshot_yok`: bütün bağlar geçer, resmî N yokken fail-closed RET) denetlenir. **Pozitif uçtan uca:** `sentetik_kabul_test.py` gerçek `h1_kos.py --kip bagimsiz_kabul` CLI'si, ayrı çalışma ağacında yerel SENTETİK commit (küçültülmüş tanım, sentetik resmî N=3), salt okunur kaynak, aday dışı kayıt, açık sentetik tohumlar, kesinti + devam. | `39a1ed9`, `02265bf` | `python3 tools/kabul/h1/sentetik_kabul_test.py --calisma <git dışı dizin>` | `sentetik_sonuc_<commit>.json` |
| F3 | `holdout_on_kontrol.py`, `test/denge/kabul.py`, `test/denge/TOHUM_KAYDI.json` koşucu/doğrulayıcı hash kapsamında değildi | Üçü de etkin girdi kümesinde (`ortak.ETKIN_DOSYALAR`); araç ve `kabul.py` ayrıca koşucu kimliğinde (`KOSUCU_DOSYALARI`). Manifest sonrası değişiklik RET. | `02265bf` | negatif paket: `f3_tohum_kaydi_degisti`, `f3_holdout_araci_degisti`, `f3_kabul_py_degisti`, `f3_kapsam_listesi` | `negatif_sonuc_<commit>.json` |
| F4 | `kabul_kaniti` hesaplama tamamlanınca true olabiliyordu | `hesaplama_tamam` (altyapı geçerli + tam kapsam) ayrı alan; `kabul_kaniti` yalnız bağımsız kabul kipi + hesaplama tamam + Kapı 1 (GA tamamı bantta) + XP (40/36/32/28 ±1) geçerse true (koşucu `durum.json` ve doğrulayıcı `analiz.json` aynı kural). | `02265bf` | negatif: `f4_gelistirici_kabul_kaniti_false`, `bilinen_kabul_ihlali_reddedilir`; sentetik: `sentetik_kabul_kaniti_kapilara_bagli` | — |
| F5 | Yetkili dış taahhüt kaydı için fail-closed altyapı eksik | Kabulde `--taahhut`, `--taahhut-kaydi`, `--taahhut-kaydi-sha` zorunlu; kayıt aday ağacı ve çıktı dışında olmalı; kayıt SHA'sı bildirilenle aynı; taahhüt kayıtta TEK; girdi alanları (`taahhut`, `aday_manifest_sha256`, `kayit_tarihi`, `yetkili`) tam; kayıt bu aday manifesti için. Doğrulayıcı kaydın açık kopyasını yeniden denetler. `ba30599b…` değişmedi. | `39a1ed9` | negatif: `taahhut_kaydi_verilmemis`, `kayit_sha_yanlis`, `kayit_sha_bildirilmemis`, `eksik_kayit`, `cift_kayit_belirsiz`, `kayit_baska_manifest`, `kayit_yetkisiz`, `kayit_aday_agacinda` | — |
| E1 | Python sürüm gereksinimi kayıtsız | Koşucu ve doğrulayıcı Python ≥ 3.11 denetler (`hashlib.file_digest`); `kosu.json surumler.python_gerekli`. Bu ortam: Python 3.13.18, Node 22.23.5, scipy 1.18.1. | `02265bf` | — | `kosu.json` |

Ek (P2-H): EKONOMI_65 Köz geri beslemesi yok (`koz_geribesleme.py`, `koz_geribesleme.json`); N varsayım raporu
(`SNAPSHOT_VARSAYIM_VE_KOZ_GERIBESLEME.md`); doğrulayıcıdaki ön ek çözümlemesi kaldırıldı. 000c82b üzerindeki 1.024 yörüngelik koşu
yalnız ESKİ mimari altyapı provasıdır; nihai adayda yeni mimariyle tam açık koşu yenilenecek.

## Sonuçlar
(koşu bitince doldurulur)
