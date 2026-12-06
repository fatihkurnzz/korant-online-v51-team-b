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

## Sonuçlar (geliştirici testi; bağımsız kabul değil)
Ortam: Python 3.13.18, Node 22.23.5, scipy 1.18.1; temiz ayrı çalışma ağacı (`git worktree add --detach <dizin> <commit>`), 4 çekirdek.

| Commit | Komut | Sonuç | Ham |
|---|---|---|---|
| `02265bf` | `python3 tools/kabul/h1/negatif_test.py --calisma <dizin>` | **Takıldı**: kesinti testi koşucuyu `--manifest` vermeden başlatıyordu; koşucu hemen RET verdi, test ilk yörüngeyi sonsuz bekledi (test hatası, koşucu doğru). Düzeltme `d7730bb` (manifest verilir; erken çıkış = başarısız) | — |
| `d7730bb` | aynı | 71/72; `prova_girdisi_kabulde` RET doğru, fakat katmanlı mimaride ilk ret nedeni manifest kipi (test eski nedeni bekliyordu). Düzeltme `3ae0c61` | `negatif_sonuc_d7730bb.json` |
| `d7730bb` | `python3 tools/kabul/h1/sentetik_kabul_test.py --calisma <git dışı dizin>` | **10/10** | `sentetik_sonuc_d7730bb.json` |
| `3ae0c61` | negatif paket | **73/73** (F1 `dongusel_bagimlilik_yok`; F2 `gecerli_kayit_resmi_snapshot_yok`; F3 dört test; F4 `f4_gelistirici_kabul_kaniti_false`, `bilinen_kabul_ihlali_reddedilir`; F5 sekiz kayıt testi — hepsi geçti) | `negatif_sonuc_3ae0c61.json` (SHA-256 `7fee831e…4fe9`) |
| `3ae0c61` | sentetik kabul | **10/10**: kabul kipi gerçek CLI; SIGKILL kesintisi koşu sırasında (`erken_cikis_rc: null`) ve aynı komutla devam (15 koşuldu + 1 yeniden kullanıldı, 0 geçersiz); `hesaplama_tamam=true`; `kabul_kaniti=false` = Kapı 1 sonucu (sentetik küçültülmüş tanım; değer çözümlenmez); gizli paket çıktıda yok; dışarı özeti tohumsuz; doğrulayıcı paketle geçerli, paketsiz GEÇERSİZ; sentetik commit `a40563fb…` ana daldan ayrı | `sentetik_sonuc_3ae0c61.json` (`5cebd315…f0b1`), `sentetik_bilimsel_sha256_3ae0c61.json` |

Not: `3ae0c61` paketinde ayrıca eklenen `kabul_taahhutsuz` ikinci kopyası var olan aynı adlı testle (satır 197) yinelenmişti
(ikisi de geçti); fazlalık sonraki commit'te kaldırıldı. Negatif ve sentetik paket nihai adayda yeniden koşulacak.
