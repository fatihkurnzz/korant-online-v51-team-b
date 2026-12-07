# Batu devir makbuzu — Checkpoint 0 (06.12.2026)

Bu makbuz B3 kabulü DEĞİLDİR; yalnız devrin gerçek başlangıç durumunu kaydeder. Dayanak: kullanıcının 06.12.2026 açık P5 mesajı + `KORANT_V51_BATU_NIHAI_DEVIR_P5` belgesi.

## 1. Yetki
- Batu Fable: P5 ile tek B ana entegratörü + B3 geliştiricisi; B4–B6 sırası gelince sorumlusu.
- Sarı: kullanıcı beyanıyla artık yazmıyor (Git'ten kanıtlanamaz; uzak başı aşağıda sabit).
- Opus Medium: B2 sahibi, ayrı dalda sürüyor. **P2-B verilmedi**; B2 alanına yazılmaz, B2 merge ertelendi.
- Açık kullanıcı kararları U-1…U-7 kapatılmadı.

## 2. Dal ve SHA'lar (fetch: 06.12.2026)
| Kayıt | Dal | SHA | Durum |
|---|---|---|---|
| Yeni yetkili B dalı | `team-b/batu-devam` | taban `4aa1993`, temizlik `e6646e2` | yalnız bu dala push |
| Sarı B3 checkpoint | `claude/korant-online-v51-delivery-ix3sco` | `4aa1993d30dbdf68185f1d814609cbcabba74e9a` | sabit SHA ile aynı |
| Opus B2 (belgedeki sabit) | `claude/opus-55-developer-prep-5qkdws` | `c534283b1ec0e4ac766f598034386814363a60fe` | uzak baş İLERLEMİŞ ↓ |
| Opus B2 (uzak baş) | aynı | `b768b8f6349a4400cf01f386de30c97881f6e346` | +8 commit; kullanıcının bildirdiği `90bd368` bunların içinde |
| Koordinasyon | `team-b/integration` | `92381c1a5006abfd0b391b7d8205cd2295f881a0` | sabit SHA ile aynı |

- merge-base Sarı–Opus (eski ve yeni baş): `57b04f1…`; Sarı–integration ve Opus–integration: `799231e…` (beklenenle aynı).
- `57b04f1` tabanından değişen dosya kesişimi Sarı∩Opus: `c534283` için 0, `b768b8f` için 0.
- Opus'un 8 yeni commit'i (kalibrasyon Tur 1/2 kayıtları, `tools/denge/b2_checkpoint.sh`, devir tablosu): yalnız B2 alanı; incelendi, **alınmadı**.
- Arşiv ağacı `oyun-son/_tasarim/arsiv`: Sarı, Opus(c534283) ve `b1ef931`'de `17629e66ef0bb8e508a6a8ec56edf14be2a80d2a` (üçü eşit).

## 3. Temizlik commit'i `e6646e2`
- Merge yok. integration'dan 8 belge dosya bazında alındı; `PROTOKOL.md` elle üç yönlü birleştirildi (C §5/B-1 esas, Sarı'nın iki-Fable metni §7'de tarihsel/yürürlükte değil, yeni §6 = P5 atfı + sahiplik tablosu). REV03 eklendi + P5 ek kaydı. `ORTAK_DOSYA_ISTEKLERI.md` O-1…O-4/B-1 eşitlendi.
- Silinen: 117 `oyun-son/_tasarim/arsiv/**` + 7 `docs/B_KOORDINASYON/ROLLER/0[0-6]_*.txt` = 124 (yalnız `b1ef931→92381c1` listesindekiler). Teknik kaynak/test/kanıt değişmedi.
- Bilinen kalıntı: C'den aynen alınan belgelerdeki "Sarı tek ana entegratör" ifadeleri P5 öncesi tarihsel durumdur; yürürlükteki yetki PROTOKOL başı + §6.

## 4. Ölçümler
| Ölçüm | Sonuç |
|---|---|
| `node test/statik/dosya_siniri.mjs` — arşivli, `4aa1993` | RC=0, yayın 492/511, `arsivle_bayt_esit=79`, hata 0 |
| aynı — arşivsiz, `e6646e2` | RC=0, 492/511, hata 0, `arsivle_bayt_esit=0` → özgün bayt eşitliği **doğrulanmadı sayılır** (PASS değil); gerekirse `git archive b1ef931` ile geçici ağaçta ölçülür |
| `node test/statik/paket_taze.mjs oyun-son` | RC=1 — depodaki `index.html`/`pk-*` tur 2 (`13c32bf`) çıktısı, **bayat**; yeni paket henüz yok |
| Devir klasörü | 130 dosya, 16.366.740 bayt, 108 JPG + 22; 130/130 blob `4aa1993` ile eşit; `kanit_fable/b3/DEVIR_MANIFEST_SHA256.csv` |

Bu sayılar eski paket/taban ölçüleridir; yeni paketin hedefi değildir.

## 5. Ortam ve erişim
- Ayrıntı: `docs/BECERI_KAYDI.md` → "Ortam doğrulaması (Batu, 06.12.2026)". Node 22.23.5, Python 3.13.18 + scipy 1.18.1, PostgreSQL 16.15 (`bash test/sunucu/pg-hazirla.sh`, port 55432), Playwright 1.63.0 + Chromium, esbuild 0.28.2 (`/opt/korant-tools`).
- `export NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global` (koşuculardaki `/opt/npm-tools` varsayılanı bu ortamda çalışmaz).
- Duman testleri geçti: `cek.js` (Çanta, sancak 880×406), geçici kopyada `paketle.mjs` + `b3_cek.js`.
- **BLOCKED — Drive:** özgün 108 P35 (1536×864) ve V13/V14 klasörüne erişim yok (bağlayıcı "Requested entity was not found"; vekil `drive.google.com` 403). Özgün ZIP SHA doğrulanmadı. Depodaki tek referans `devir/cift2/` (küçültülmüş) → yalnız geliştirme yardımı; özgüne bağlı nihai kabul BLOCKED.
- G1–G3 tur 3 raporu yok; G4/G5 yarım. Kayıp geçici çıktılar yok sayılır.
- Gizli holdout tohumu yok/istenmedi. Yapay 115/180 sn tavanı yok.
- Kota: ölçülemiyor; tahmin yazılmadı.

## 6. Açık görevler (sıra)
1. Taze paket + Tur 3 başlangıç ölçümü (iki halk, 880×406 ve 667×375, 44×44 isabet).
2. Tur 3 düzeltmeleri (G1–G5) → kaynak dondurma → paket → `bash test/calistir.sh` → kabul çekimi → ayrı puanlayıcı → `kanit_fable/b3/tur3_puan.json`.
3. `kanit_fable/b3/V15_IHTIYAC_LISTESI.md` + B3 geliştirici ara SHA.

## 7. Doğrudan devam komutu
"`docs/B_KOORDINASYON/BATU_DEVIR_MAKBUZU.md`, `B3_DEVAM.md` ve `PROTOKOL.md` §5–§6'yı oku; `team-b/batu-devam` dalında B3 Tur 3'ü sürdür. B2 alanına (`shared/**`, `combat.js`, `world.js`, sunucu, `tools/denge`, `kanit_fable2`) yazma; Opus dalını merge etme."

## Son birleşik devir — kaynak alım makbuzu (07.12.2026)

> Bu bölüm yukarıdaki Checkpoint 0 kaydının (06.12.2026) devamıdır; yukarıdaki §1–§7 tarihsel checkpoint'tir, aktif görev emri değildir (`BATU_SON_DEVIR_HAZIRLIK.md` §6).

**Yetki.** Kullanıcının son mesajıyla son birleşik devir yetkisi etkindir: R28/R29 (Ö1/Ö2/Ö3, D-2 ve bağımlı mekanik/kalibrasyon) Opus'ta; kalan tüm B geliştirmesi ve tek entegrasyon Batu'da (`BATU_SON_DEVIR_HAZIRLIK.md` §14). Yukarıdaki §7'deki "B2 alanına yazma; Opus dalını merge etme" komutu bu devirle aşılmıştır; güncel dosya sahipliği §14'tedir.

**Yönetim kaydı.** Sabit yönetim SHA: `003f0b879b0f361fc1c2f9aac03bd3053f493914` (`origin/team-b/integration`). `CLAUDE.md`, `FABLE_BASLA.md`, `docs/B_GOREV_MATRISI.md`, `docs/B_KOORDINASYON/{PROTOKOL.md, FAZ_KAPILARI.md, FABLE_SON_STRATEJI.md, FABLE_DEVIR_KAYDI.md, KORANT_ONLINE_V51_NIHAI_PLAN_VE_PROMPTLAR_REV03.md, DURUM.md, RUBRIK.md, BATU_SON_DEVIR_HAZIRLIK.md}` bu SHA'dan kaynak kodu değiştirilmeden Batu dalına taşındı. Batu dalına özgü iki ek integration sürümünde bulunmadığından ilgili dosyaların sonunda "tarihsel, yürürlükte değil" notuyla korundu: `PROTOKOL.md` eski §6 (P5 atfı + P5 tek dosya sahipliği tablosu) ve eski §7 (Sarı iki-Fable istisnası kopyası); `REV03` "P5 ek kaydı (06.12.2026)".

**Dört özgün ZIP — Batu ortamında doğrulandı.**

| Dosya | Bayt | SHA-256 | İçerik denetimi | CRC hatası |
|---|---:|---|---|---:|
| KORANT_P35_108_ORIJINAL_1536x864_GEMINI_GORSEL.zip | 28147352 | f14c9326b03c50e990853d1af9452ad2d114b7a6c833d355a2e17e1c8876c157 | 108/108 JPG | 0 |
| KORANT_P35_108_MASTER_V13_FABLE_NIHAI_TESLIM.zip | 26956749 | 0f8625846f9138e8d08cbf9d9e270ec86affe4c45a47a6cb8f134d69a7390ab1 | manifest 235/235 OK | 0 |
| KORANT_P35_V14_SAVAS_VE_ORTAM_ANIMASYON_PAKETI.zip | 10915066 | 6e119f0fdfaf261616e5e19d3fa369ca1f2a60f2691b5857f47ab8030b00afd7 | manifest 161/161 OK | 0 |
| KORANT_V15_GEMINI_NIHAI_TESLIM (1).zip | 29013384 | 28b5b8460f36c4a42fead8c1decf63a76ac0f8e7033b15fa2e7a51e034cd4953 | manifest 365/365 OK | 0 |

- Dört SHA-256 değeri `BATU_SON_DEVIR_HAZIRLIK.md` §3 tablosuyla birebir aynıdır. Yüklenen dosya adlarının sonunda yükleme aracının eki vardı; içerik (bayt/SHA) aynıdır. ZIP'ler açık depoya KONMADI; depo dışında açıldı.
- Yukarıdaki §5'teki **"BLOCKED — Drive"** kaydı bu alımla KAPANDI: özgün P35 108 ekran (1536×864) ve V13/V14/V15 paketleri artık Batu ortamında erişilebilir. `devir/cift2/` küçültülmüş kopyası artık referans kökü değildir.

**Bu devirde alınan geliştirici teslimleri (Batu dalı).**

| Kaynak | Birleşim commit'i | Paket commit'i | Not |
|---|---|---|---|
| Neon Rev3 `fd27d02f162a9847caf1a769f5816b4fcd5a5e29` (O-5/O-6/O-8/O-10 + p33 şerit) | `9b9d54be6fe1e4ebce5c7382fdc3b9833a82f7d5` | `d09c56f5fa23f29482d05a01c5ce963a5c1aa2b6` | Birleşik (paketli) doğrulama açık. |
| Opus sabit B2 `859ef66111093ef6f36f3ffa12cba0a9d1b9a296` | `d66e52f120c4589148099ff485fcffb556e11cba` | `2f823dcf665a7d494eb1846c7258ab6628ba9eb8` | Özet aşağıda. |

Opus B2 birleşim özeti (ayrıntı: `docs/B_KOORDINASYON/kanit_fable/b6/B2_OPUS_859ef66_BIRLESIM_RAPORU.md`):
- `combat.js`: tek çatışma bloğu (wave dalı) Neon/HEAD tarafıyla çözüldü; Opus'un O-2/O-7/O-8 hunk'ları HEAD'de zaten vardı, Opus tarafı O-5 boss dizilimini ve `openDone` başvurusunu kırardı. Çözülmüş dosya = `d09c56f` combat.js; tekrarlanan hunk yok. `i18n/en-content.js` Batu + Opus anahtarları birlikte, yinelenen anahtar 0.
- Motor `ENGINE_V = 93` (yeni davranış `v >= 93` kapılı); `uyum/replay_kayit` 1024/1024 eşit, güncel motor 93.
- Tarayıcısız testler: 15 birim testi GEÇTİ (ör. `posta_sil`, `ganimet_onizleme`, `zindan_onizleme`, `kitsecici`, `ls93_olay`, `xp_goc`), `statik/importlar` 272 modül/0 hata, `dosya_siniri` 493/511, `dil/en_kaynak` çevrilmemiş 0, `test/pve` 13/13, `test/denge/kabul_test.py` 8 OK. `statik/paket_taze` birleşim anında beklenen biçimde KALDI (pk-* yeniden üretilmemişti); paket `2f823dc` ile yeniden üretildi. Tam `calistir.sh`, sunucu/PG, tarayıcı ve P35 kabul koşuları bu raporda ÇALIŞTIRILMADI.
- Ürün eşleşme tablosu değişmedi: `git diff 57b04f1 859ef66 -- oyun-son/shared/meydan-denge.js` boş; T4_6 deney tablosu yalnız `tools/denge/**` ve kanıtlarda.
- Ürün davranışı değişimi: `kitsecici.js KIT_URUN = 2`, ürün Meydan botu kit v2 kullanıyor; kit sürümü R28/R29 kapanana kadar AÇIK bağımlılık (Opus `a44873b` ön kaydı kit v2'de imza eşit/kit farklı = 138 bildiriyor).
- O-3/O-9 (`codex.stage`, `codex.dungeon`) ve O-11 (`mail.delete`) sunucu/veri tarafı geldi; UI bağlantıları uygulanmadı (Batu'da AÇIK).
- O-12 UYGULANMADI: `SFX.end()` parametre almıyor; `battle.finish`/`coop.done` ezgisiyle çift çalma riski var ve ezginin sunucu doğrulamasından önce çalması kullanıcı kararıdır (verilmedi).

**Alınmayan.** Opus uzak ucu `a44873bb773c21455e0d12beee87c50ede16e330` (`859ef66` sonrası tek commit): yalnız R28/R29 yeni dönem ön kaydı + statik imza teşhisi (`kanit_fable2/r2829_v2/**`, `tools/denge/imza_tani.py`); ürün kaynağı değişmedi; ALINMADI (R28/R29 Opus'ta sürüyor).
