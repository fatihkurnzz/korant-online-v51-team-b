# GPT + Neon teknik destek — alım makbuzu (REV03 kaynak girdisi)

**Durum: kaynak girdisi ALINDI ve semantik olarak uzlaştırıldı / ham ZIP erişimi ayrı (BLOCKED).** Tarih 07.12.2026.
Bu makbuz ürün kabulü, H1/ekonomi/S1 aday kabulü ya da bağımsız P8/P9-D değildir; geliştirici altyapısı alımıdır. Kabul kipi BLOCKED
kalır (muhafız/gizli tohum yok; gizli tohum kullanılmadı).

## 1. Kaynak girdisi

| Alan | Değer |
|---|---|
| Dosya | `docs/B_KOORDINASYON/kanit_fable/b6/KORANT_B2_TEKNIK_UYGULAMA.json` |
| Boyut / SHA-256 | 221487 bayt / `414a890505a9b087321c34b3f9f6ef204e4a5a3838eebeda3236928d057c57f6` (doğrulandı) |
| Şema | `korant-b2-application-source/1`, 15 dosya (doğrulandı) |
| Çıkarma | `B6_ARA_YOL_HARITASI.md` "GÜNCEL KAYNAK ALIMI — REV03" betiği aynen (ad deseni, base64 `validate=True`, bayt + SHA-256, 9 yama), `python3 -I`; yalnız çıktı dizini oturum çalışma alanına sabitlendi |
| Ham ZIP / Drive REV03 (593808 bayt, `3036e167…fc20`) | **ALINMADI — BLOCKED** (ayrı erişim; ham kanıt arşivi alındı iddiası yok). Bağımlı olan: 05/06 testlerinin özgün eski defter fikstürleri, N64 özgün eşlik dosyası |
| `TEKNIK_DUZELTME_OZETI.json` | sınıf "developer support; not independent product acceptance"; 73 hedefli test (05:33, 06:9, 07:5, 08:19, 09:7); bu revizyonda gerçek oyun savaşı 0; S1 teşhisi 2.400 satır, 5 statik çarpan (1–2) oranları 1,109–1,140 → "FAIL; no blind repetition" |

### 1.1 İçerik SHA-256 (15/15 doğrulandı)

| # | Dosya | Bayt | SHA-256 |
|---|---|---:|---|
| 1 | `01_h1_n64_resmi_karar_ve_testler.patch` | 6703 | `0a1b58baa3726e9b64da2cde23704cb913d61dfba6b556a3919b1d88fc99eef8` |
| 2 | `02_h1_kesinti_paralel_hizlandirma.patch` | 33568 | `c26bda31c929453236d7032bbc673c3e07eb54d516c6e371a3e8bf97d59a7ed3` |
| 3 | `03_ekonomi_defter_ve_girdi_sertlestirme.patch` | 31565 | `6602d10dc29cdccb35fd21b2850ad67c1d90b2e467f3b1e11edc3f23098ed8a0` |
| 4 | `04_ekonomi_defter_ve_dogrulayici_testleri.patch` | 44552 | `42d0f4bd4a20ebcd6cc01ed61e2513492dc6fffaca800804d6db7d9ac39ac633` |
| 5 | `05_defter_checkpoint_ve_is_secimi.patch` | 9970 | `e0ed422db090421b578f8cb99330c3623a7cf0aba535ef1c07b6ef16946397f3` |
| 6 | `06_rota_olay_sirasi_ve_dogrulayici.patch` | 2486 | `86ea0096efd994afc077a831f3d30f315b46e40d7c2c3914b9188c5b4a4c8abb` |
| 7 | `07_defter_tek_kaynak_koku.patch` | 1273 | `1bbe7b758470fd37a35bb3a3c286f662c173e96eda507d09a260ef6b4b1bb08d` |
| 8 | `08_katki_havuzu_kaynak_makbuzu.patch` | 9306 | `19747fcb7bb34bb1d08ac01ee920a864d985a11d0af08be05827d72d38c75a95` |
| 9 | `09_koz_gercek_argv_ve_bos_kosu.patch` | 2664 | `47a7b48039da5e73399e050bcf1d9e8a7a58a15096b04aa9b52209f49106ee1b` |
| 10 | `TEKNIK_DUZELTME_OZETI.json` | 1315 | `6639e0d98a878d610a2b0bd523381d4eec2594860f12d5798f3570f0391044cc` |
| 11 | `test_delta05.py` | 6458 | `02a9ff1c8ffe3a764aae41f3da717ed34d2cf6d5c88957f8a890d96a1c7eec5c` |
| 12 | `test_delta06.py` | 2356 | `1d166cc6cbd16974a0c9e369d0a15a5c01679a73153004174d22f663479d0b54` |
| 13 | `test_delta07.mjs` | 2326 | `bb88f212313e4623d72dbe0771f246706c3cb4c1ccb2fb0ab44e22f47e526d2f` |
| 14 | `test_delta08.py` | 5580 | `1fe1278010cb6c9a34540cabf79ffa3fcf507ba4457aeef30f4aa62f84bf88bb` |
| 15 | `test_delta09.py` | 3853 | `2797a834f2f5b12e1405ab6e9715ad4fae4cb32c071a3aa5cb7c3281508d7ca6` |

## 2. Yama başına inceleme ve uzlaştırma

Hepsi önce okundu. Hiçbiri ağ erişimi, gizli tohum, eşik/örneklem gevşetme, kabul ölçütü değişikliği, test atlatma ya da kapsam dışı
ürün değişikliği içermiyor. Hiçbiri Opus sahipliğindeki dosyalara (`shared/battle.js`, `meydan-denge.js`, `kitsecici.js`, `bots.js`,
`tools/denge/**`, `test/denge/**`), `oyun-son/**` ürün kaynağına (`shared` dahil) ya da `tools/paket/**`'a dokunmuyor → Opus'a yeni istek
yok, paket yeniden üretimi gerekmiyor. 01/02'nin ön görüntüsü `9da4838` (N=64 oturum işinden önce); 03–09 güncel adaya sırayla temiz
uygulanıyor ve sonuç blob'ları yamaların son görüntüleriyle aynı (ör. `b2_h1_ledger_run.py` `5fe67ee`, `b2_koz_kos.py` `29d0fdc`,
`b2_h1_ledger.mjs` `b4286a4`).

| Yama | Hedef | Amaç | `git apply --check` @ `d6f2d1c` | Karar |
|---|---|---|---|---|
| 01 | `tools/kabul/h1/tanim.json`, `negatif_test.py` | resmî snapshot=64 + testler | ÇAKIŞIR (ikisi de; `ddd692c` N=64 işi) | **KISMEN.** `tanim.json` hunk'ı UYGULANMADI: aynı karar `ddd692c`'de daha ayrıntılı (`durum KARAR_KESIN`, `karar{}` kaydı, `prova_degeri=64`) zaten var; ikinci kez yazılmadı. `tanim_resmi_snapshot_64` testi UYGULANMADI (mevcut sürüm daha sıkı). Eklenen (elle): `kabul_yanlis_resmi_snapshot_3` (n=3 kabul RET), doğrulayıcı vakaları `ekonomi_bozuk_first65_tutarli`, `baskin_negatif_payunits`, `dogrulayici_resmi_snapshot_uyusmaz`. `kabul_resmi_64_ortam_fail_closed` eşdeğeri mevcut (`kabul_resmi64_snapshot_gecer_muhafizsiz_ret`). |
| 02 | `h1_kos.py`, `h1_dogrula.py`, `koz_geribesleme.py`, `negatif_test.py`, `sentetik_kabul_test.py`, `test/pve/koz_gercek.mjs` | bozuk `tamam.json` güvenli ret, zarif duraklatma (`--en-cok-yorunge`, `--sure-butcesi`, SIGINT/SIGTERM, çıkış 4), paralel doğrulayıcı (`--jobs`), saf Python t(0,975;df) (scipy varsa çapraz denetim, sapmada hata), node yolu, tek `JSON.stringify` | `h1_dogrula.py` 1 hunk ÇAKIŞIR (bağlam: `ddd692c` `snapshot_beklenen`) | **UYGULANDI** (diğer hunk'lar otomatik; çakışan hunk elle: yalnız `node = shutil.which('node')`, `ddd692c` snapshot bağı korunarak). Duraklatılmış koşu `kosu_bitti=false`, `hesaplama_tamam=false` → kabul gevşemesi yok. |
| 03 | `b2_ekonomi.py`, `b2_h1_gates.py`, `b2_h1_ledger_run.py`, `b2_koz_kos.py`, `tools/kabul/b2_girdi_esitligi.py` | kayıt noktası sertleştirme (assert → ValueError), bayat deneme temizliği, duraklatma/bütçe, `--only`, temiz ortam (`PATH=os.defpath`), manifest girdilerinin genişletilmesi, scipy'siz t | temiz | **UYGULANDI.** `b2_girdi_esitligi` kümesine `TOHUM_KAYDI.json`, defter/population/sözleşme testleri eklendi (yalnız okuma; kapsam genişler). |
| 04 | yeni: `test/pve/b2_h1_defter_kaynak.test.mjs`, `test/pve/b2_h1_dogrulayici_test.py`, `tools/kabul/h1/etkin_girdi_denetle.py` | defter/Köz kaynak testleri, kapı/özet/eşlik birim testleri, etkin girdi kapsam denetleyicisi | temiz | **UYGULANDI.** |
| 05 | `b2_h1_ledger_run.py` | katı JSON, simgesel bağ reddi, kayıt noktası dosya kümesi/çıktı kimlik denetimi, `--only` boş/yinelenen ret, NaN/inf ret, insan havuzu denetimi | 03 sonrası temiz | **UYGULANDI.** |
| 06 | `b2_h1_ledger_ozet.py` | Normal rota olay sırası (aynı gün Akın'dan önce harcama sayılır), `-O` altında çalışmayı reddet | temiz | **UYGULANDI.** |
| 07 | `b2_h1_ledger.mjs` | tek kaynak kökü (`realpath` eşitliği) | temiz | **UYGULANDI.** |
| 08 | `b2_h1_ledger_run.py` | `--prepare-humans`: kaynak bağlı 128 satırlık geliştirici katkı havuzu + makbuz; orta/yüksek profilde makbuz zorunlu | 05 sonrası temiz | **UYGULANDI.** Gerçek havuz üretimi AÇIK (§5). |
| 09 | `b2_koz_kos.py` | gerçek argv kaydı, boş/geçersiz etiketli ekonomi manifesti reddi, uint32 tohum, NaN/inf | 03 sonrası temiz | **UYGULANDI.** |

Değişen dosyalar (16; hepsi `test/pve/**` ve `tools/kabul/**`; `oyun-son/**`, `tools/paket/**`, Opus dosyası YOK): 13 değişen + 3 yeni
(`git status`'ta görünen `ses_dongu.json` bu işe ait değil).

## 3. Aday

- Taban `d6f2d1c5d0eb8d250b4989e15565d3c005d3caa5` + çalışma ağacı (henüz commit yok). Aynı ağaç, test için atılabilir klonda
  `9137ee0` (ağaç `40a9b03b67803f8448d584ab5c9be959a67189bf`) olarak işlendi; çalışma ağacındaki 16 dosya klonla bayt-eşit.
- Değişiklik farkı (`git diff HEAD -- test tools` + 3 yeni dosya `--no-index`) SHA-256: `df32d68a574a9b97e84ef9a8656ab9b07e8fa8617da49a2fd53f21fe259b28d7`.
- Etki: `h1_kos.py`, `h1_dogrula.py`, `koz_gercek.mjs`, `b2_h1_ledger.mjs` H1 etkin girdisi/koşucu kimliğindedir → `ddd692c`'deki 1.024
  açık prova (`h1_n64/`) yeni koşucu kimliğiyle **devralınamaz**; o kanıt tarihsel geliştirme provası olarak kalır. Bilimsel çıktıyı
  değiştirmesi beklenmez (02 `koz_gercek` değişikliği aynı JSON'un tek seferde serileştirilmesi), ama bu yalnız kod incelemesi ve küçük
  kesinti/devam eşitliği testine dayanır; tam eşitlik birleşik adayda yeniden koşuyla gösterilecek.

## 4. Test sonuçları (07.12.2026, Node v22.23.5, Python 3)

| Test | Yer | Sonuç |
|---|---|---|
| `test_delta05.py` (05) | çalışma kopyası; fikstür = bu adayın yeni `route-1431000001` (65 g) ve `low-0` (365 g) defteri — özgün eski defter ham ZIP'te | 33/33 OK |
| `test_delta06.py` (06) | aynı fikstür (`low-0` 365. gün bakiye 18 — özgün beklentiyle aynı) | 9/9 OK |
| `test_delta07.mjs` (07) | | 5/5 OK |
| `test_delta08.py` (08) | sentetik üretici; üretici blob `c6914751…` adaydakiyle aynı | 19/19 OK |
| `test_delta09.py` (09) | | 7/7 OK |
| Toplam hedefli | | **73/73** |
| `tools/kabul/h1/negatif_test.py` | temiz klon `9137ee0` (`--prova`suz) | **92/92** (01'den 4 + 02'den 4 yeni test dahil). Kirli ağaçta 90/92: `kabul_cikti_git_deposunda`, `kabul_kaynak_yazilabilir` beklenen nedenden önce "çalışma ağacı temiz değil" ile RET — test ortamı gereği; temiz klonda geçti |
| `tools/kabul/h1/sentetik_kabul_test.py --jobs 3` | temiz klon | **10/10** (kesinti/devam dahil) |
| `test/birim/*.mjs` | temiz klon | 16/16 RC=0 |
| `test/pve/b2_h1_contract` / `b2_h1_sources` / `b2_koz_sabit` / `b2_h1_defter_kaynak` (`node --test`) | temiz klon | 6/6, 3/3, 4/4, 7/7 |
| `test/pve/b2_h1_dogrulayici_test.py` | temiz klon | 8/8 OK |
| `tools/kabul/h1/etkin_girdi_denetle.py` | çalışma kopyası | 5 mekanizmada eksik 0 |
| `b2_girdi_esitligi.py uret` + `denetle` (kendi kendine) | temiz klon | 139 dosya, fark 0 |
| 08 duman: `b2_h1_ledger_run.py <çıktı> <scratch>/humans.json --prepare-humans` | çalışma kopyası, oturum çalışma alanı (depoya konmadı) | RC=0, 3 sn, 128 satır, makbuz `korant-b2-population/1`, ikinci çağrı "mevcut havuz doğrulandı"; havuz SHA-256 `0fe600593beadff0f948c78e95e1dd74fb320f3ebedc482ee7d6b906de24bd0f` — **geliştirici dumanı, resmî havuz DEĞİL** |
| 08 negatif duman | | orta profil boş havuzla RET ("en az 64"), makbuzsuz 128 satırla RET ("Kaynak bağlı katkı makbuzu yok") |

Koşulmayanlar (bilerek): tam 1.024 H1, 65/180/365 defter tam koşusu (12 profil + 16 rota), `negatif_test.py --prova` (eski prova yeni koşucu
kimliğiyle bağdaşmaz), tam standart regresyon. Ayrı oturumun `reg_9da4838` regresyonu RC=1 ("Tarayıcı ses döngüsü" KALDI; bu işle ilgisiz,
B3 ses alanı).

## 5. Açık kalanlar / kusurlar

1. **Ham ZIP / Drive REV03 erişimi BLOCKED:** 05/06 özgün eski defter fikstürleri ve N64 özgün eşlik dosyası doğrulanamadı; 05/06 bu adayın
   yeni defteriyle doğrulandı.
2. **Gerçek katkı havuzu üretimi AÇIK:** S1 ve Opus R28/R29 etkin girdileri sabitlenince birleşik adayın kendi kökünde
   `python3 test/pve/b2_h1_ledger_run.py <çıktı> <havuz>/humans.json --prepare-humans`; sonra orta/yüksek defter profilleri.
3. **H1 1.024 açık prova birleşik adayda yeniden koşulacak** (koşucu kimliği değişti; `ddd692c` provası tarihsel). Kabul kipi BLOCKED.
4. Ekonomi/XP, 65/180/365 defter, S1 (FAIL-açık; 5 statik çarpan tekrarlanmaz), §8 zorunlu doğrulamalar, bağımsız P8/P9-D AÇIK.
5. Küçük kusur (düzeltilmedi, kaynak davranışı): `b2_h1_ledger_run.py` insan havuzu reddinden önce çıktı dizinini oluşturuyor (boş dizin kalır).
6. `etkin_girdi_denetle.py` sezgisel (regex/AST) bir denetleyicidir; eksik 0 sonucu tam bağımlılık kanıtı değildir.

Kanıt günlükleri oturum çalışma alanındadır (`/tmp/claude-0/s/353143847047/scratchpad/loglar/`); depoya ham kanıt konmadı.

---

## Tarihsel kayıt — REV02 alımı (BLOCKED; artık yukarıdaki REV03 kaynak girdisi geçerli)

**Durum: BLOCKED (gerçek baytlar alınamadı).** Tarih 07.12.2026. Aday SHA (o an): `b2fca23`.

| Alan | Değer |
|---|---|
| Beklenen dosya | `KORANT_V51_GPT_NEON_FABLE_BIRLESIK_TEKNIK_TESLIM_REV02.zip`, 460040 bayt |
| Beklenen SHA-256 | `b23f6f10dea55c0af23c59542746ea9982614dcd08a58fd080983e3921f9456a` |
| Yönetim kaydı | `team-b/integration @ fd0af13` §15.2 (okundu) |
| Doğrudan indirme (curl, Drive bağlantısı) | `curl: (56) CONNECT tunnel failed, response 403` — oturumun ağ politikası drive.google.com'a izin vermiyor |
| Drive bağlayıcısı `download_file_content` (dosya kimliği `1fUkXt0BoKWlCtbz2xDKxTSdf3adzFtrS`) | `Requested entity was not found.` — dosya bu oturumun bağlı Drive hesabıyla paylaşılı değil |
| Drive araması (`KORANT_V51_GPT_NEON`, `KORANT_V51_TEAM_B`) | boş sonuç |
| Manifest / CRC / 00_BASLA.md | doğrulanamadı (bayt yok) |
| 01–06 yamaları | uygulanmadı / incelenemedi |

Açık kalan bağımlı iş: REV02 içindeki 01–06 yamalarının semantik uyum incelemesi ve GPT denetim kayıtlarındaki (checkpoint, boş iş seçimi, insan havuzu, kaynak kökü, rota, kanıt) eksiklerin kapatılması. §15'ten bilinen tek teknik içerik uygulanıyor: S1 statik saldırı çarpanı teşhisi başarısız → kör tekrar yok; S1 mekanik çözüm, ortak motor gerekiyorsa `OPUS_ARAYUZ_ISTEKLERI.md`.

Çözüm yolu: ZIP'in oturuma ek olarak gönderilmesi (önceki dört ZIP gibi) ya da dosyanın oturumun bağlı Drive hesabıyla paylaşılması. Diğer izinli işler sürüyor. Bu makbuz ürün kabulü değildir.

## Ek — tam REV03 ZIP alındı (07.12.2026)

Repo sahibinin `e7504f9` commit'iyle depoya eklenen `KORANT_V51_GPT_NEON_FABLE_BIRLESIK_TEKNIK_TESLIM_REV03.zip`: **ALINDI.** 593808 bayt, SHA-256 `3036e16752de4930c0f81e1bf50c139c8f5f592f9775df5c649f3aa58b02fc20` (eşleşti); `unzip -t` hatasız; dış `SHA256SUMS.txt` 25/25 OK. Çalışma ağacı dışına açıldı. 01–09 yamaları yukarıda kayıtlı biçimde zaten uzlaştırıldı (`62e29ce`); iç arşivlerdeki ham sonuçlar ve özgün 05/06 defter fikstürleriyle karşılaştırma bir sonraki B2 adımında yapılacak (AÇIK). Bu makbuz ürün kabulü değildir.

## Ek 2 — iç arşiv doğrulaması, özgün 05/06 fikstürleriyle test ve S1 bulguları (07.12.2026, B2 tur 2)

Kanıt: `b2_tur2/a_rev03/` (`ic_arsiv_dogrulama.log`, `ic_ac.sh`, `test_delta0{5,6}_ozgun_fikstur.log`, `ozgun_fikstur_sha256.txt`,
`onceki_tur_yeni_defter_sha256.txt`). Arşiv çalışma ağacı dışında açıldı; içindeki eski yönergeler emir olarak alınmadı.

**1. İç arşivler.** Dış REV03 (`3036e167…fc20`) `SHA256SUMS.txt` 25/25 OK. İç içe 13 ZIP (REV02 → birleşik teslim + düzeltme eki →
GPT S1/H1/ekonomi devir REV02 → devir → S1 ara birleşik destek REV03/REV02/ilk → Köz teknik destek, ham kanıt denetim eki; Neon
`KORANT_V51_H1_EKONOMI_S1_TESLIM.zip`) her biri ayrı alt klasöre açıldı: 13/13 `unzip -t` hatasız; 15 iç manifest (SHA256SUMS /
TESLIM_SHA256SUMS) toplam 123 dosya OK, 0 FAIL.

**2. Özgün fikstürle test_delta05/06 (önceki turda yerine yeni fikstür üretilmişti).** Fikstür: Neon `kanit/taban_d91d79e/ledger_smoke/`
(`route-1431000001.jsonl` `b1fa42ec…b4d1`, `.receipt.json` `3823559c…5585`, `low-0.jsonl` `1e658b70…f341`, `.receipt.json`
`4cdb6ed6…d2df`); salt okunur kopya. Hedef: depo `test/pve/b2_h1_ledger_run.py` (`46002a97…959a`) ve `b2_h1_ledger_ozet.py`
(`41101b8e…48ea`) @ `b5c45d7`. Test betikleri REV03 `UYGULAMA/test_delta05.py` (`02a9ff1c…ec5c`), `test_delta06.py` (`1d166cc6…0b54`).
Komut: `python3 -I test_delta05.py <b2_h1_ledger_run.py> <fikstür>`; `python3 -I test_delta06.py <b2_h1_ledger_ozet.py> <fikstür>`.
Sonuç: **test_delta05 33/33 OK (RC=0), test_delta06 9/9 OK (RC=0)** — `test_real_route` (65 satır, 15 başarılı Akın, ilk 18. gün, önceki
Köz harcaması 0, 65. gün bakiye 0) ve `test_real_low` (365. gün bakiye 18) özgün defterle geçti.
Ek bulgu: önceki turda bu adayın kendi kökünde yeniden üretilen `route-1431000001` ve `low-0` defterleri ile makbuzları özgün Neon
(`d91d79e`) fikstürleriyle **4/4 bayt eşit** → defter üreticisi `d91d79e` → `b5c45d7` arasında belirlenimci ve değişmemiş. Neon'un
`humans_d91d79e.json` dosyası 0 bayttır (SHA `e3b0c442…`): Neon gerçek katkı havuzu üretmemişti; bizim önceki duman havuzumuz
(`0fe60059…`) karşılaştırılacak özgün olmadan kalır (geliştirici dumanı, resmî havuz değil).

**3. S1 için işe yarayan bulgular (Neon 2.400 savaş + GPT matematik; doğrulanmış ham veri).**
- Neon (`s1_probe_d91d79e/summary.json`, 4/4 manifest OK): Sv65 Karadun atk/mag statik çarpanı f=1,00→2,00: oran 1,1089 → 1,1395;
  ölmeyen eşli oran 1,1089 → 1,0992 (düşüyor); Nadir+5/+7 ölüm 0→74/128 ve 0→61/128; Std+4 ölüm 58→91/128. Sv30/50 kontrol oranları
  1,160/1,172. → Baskı arttıkça +7 de ölüyor; tavanda (60 tur) sansürlenen hayatta kalanlar oranı taşımıyor.
- GPT `MATEMATIK_EK.json` + `00_OKU.md`: ödeme fonksiyonu kap=30 ile pratikte doğrusal; 1,15 için +5 sabitken +7 ödemesinin %4,02
  (skor +0,0229) artması gerekiyor; tarihsel teşhiste bütçenin %15–71'i gerçekleşen katkı üretmeyen yuvalara gidiyor, destek tavanı
  doymuyor; uzmanlık oranları Ağu 1,043 … Alaz 1,189. `s1_eslenmis_bootstrap.json`: f=1 GA [1,0992; 1,1186], 1,15'e açık −0,30 mKöz.
- Bu bulgular `D1_S1_ON_KAYIT_2.md` §1 teşhisine girdi oldu (sabit taban sulandırması, tavan sansürü, Sv65'te +7 farkının savunmaya
  yığılması). Statik çarpan taraması tekrarlanmadı.

**4. Durum.** Ham REV03 erişimi artık BLOCKED değil (bu ek ile özgün 05/06 fikstür ve iç manifestler doğrulandı). Açık kalanlar: gerçek
katkı havuzu üretimi, N64 özgün parite dosyalarının (Neon `bench_n64*.json` mevcut; 1.024 yörünge özgün eşliği yok) birleşik adayda
karşılaştırılması, birleşik aday testleri. Bu ek ürün kabulü değildir.
