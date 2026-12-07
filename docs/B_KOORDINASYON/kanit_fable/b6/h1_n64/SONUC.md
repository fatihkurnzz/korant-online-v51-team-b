# H1 N=64 — GELİŞTİRME PROVASI sonucu (1.024 yörünge, açık tohum; 07.12.2026) — kabul kanıtı DEĞİL, nihai koşu DEĞİL

**Etiket: geliştirme provası.**
- Yönetim kararı (07.12.2026; `KORANT_V51_BATU_NIHAI_DEVIR_2.md` §4.2, yol haritası eki):
  - nihai 1.024 yörüngelik açık prova, Opus (R28/R29, Ö1/Ö2/D-2) adayı bütünleşip etkin girdiler sabitlendikten sonra
    yenilenecek;
  - bu koşu altyapı/N=64 uygulamasının geliştirme kanıtıdır.
- Bitmiş koşu tekrar edilmedi.
- Koşu sırasında dala gelen `b2fca23`/`9da4838` commit'leri `oyun-son/shared`, `test/`, `tools/kabul`, `tools/denge` yollarını
  değiştirmedi. Etkin girdiler bu belgenin yazıldığı an için hâlâ geçerli.

Ön kayıt: `ON_KAYIT.md` (koşudan önce yazıldı). Kip `acik_prova`; açık geliştirici tohumları (ekonomi `510000001 + 2000000·i`,
i = 0..15; baskın `545000001`), artık **yanmış**. Gizli holdout istenmedi/üretilmedi/kullanılmadı. Bağımsız kabul kipi muhafız
olmadan BLOCKED kalır; bu belge kabul kanıtı değildir.

## Aday ve kimlik
| Alan | Değer |
|---|---|
| Taban HEAD | `d91d79e98c518761ddbce17715061489df54967f` |
| Aday (scratch `--shared` klonda tek yerel commit, YAYIMLANMADI) | `67e7e6df7b8afe0717e08cd51b02e4d3f86aaf62` |
| Aday git ağacı (tree) | `5a2a259d238fa4c505b161f4d58a1f1a5652920c` |
| Taban → aday farkı | yalnız `tools/kabul/h1/{tanim.json,h1_kos.py,h1_dogrula.py,negatif_test.py}` (ana çalışma ağacındakiyle bayt eşit) |
| `tanim_sha256` | `51071dc168db131eb4a2ff94a7bf7831c98e07bddef432f4752d5a52b434b165` |
| `aday_manifest_sha256` | `b0b5f4d220736fd88f0bf331cd834475c5ebdaf50741337a218516f2eb8e5f5d` |
| paket (`korant-h1-gizli/1`, burada açık) SHA-256 | `3e9bad2e78db528a13558f9e6615ce2f2db58bbd06232442b292b51c67a20407` |
| koşu kimliği | `51625cc2390a12767cc14ad27dd6e09d67064d366b7fe731d746b6b8d1f8cfee` |
| Ürün kaynağı | `oyun-son/shared/**` = `d91d79e` (motor v93; S1 değişikliği YOK) |

Bir commit SHA'sı yayımlanmadığı için yeniden üretim: `git checkout d91d79e` + yukarıdaki dört dosya (bu çalışma ağacındaki hâlleri) →
aynı ağaç karması `5a2a259…` beklenir; yerel commit SHA'sı yazar/zaman damgasına bağlıdır, kimlik ağaç + etkin girdi SHA'larıdır.

## Sonuç (koşucu = bağımsız doğrulayıcı; iki çıktı JSON düzeyinde birebir aynı)
- Koşu: 16:29:27 → 19:49:15 UTC, `--jobs 3`, tek başlatma, kesinti yok; 1.024 yörünge koşuldu, 0 yeniden kullanıldı, 0 geçersiz.
- Altyapı geçerli, hata 0. Denetim sayaçları: tohum 1.179.648, ödeme 1.179.648 (= 1.024 × 18 gün × 64 savaş), savaş sayısı
  denetimi 18.432 (yörünge-gün), yasal 229.364, eşya bağı 18.432.
- **Kapı 1** (16 blok × 64 yörünge, Student-t 15 sd): ortalama **0,300359**, blok sd 0,005156, **%95 GA [0,297612; 0,303106]**,
  bant [0,285; 0,315] → **içinde (GEÇTİ)**. Blok ortalamaları 0,2906 … 0,3114.
- **XP**: kademe 0/1/2/3 hedef 40/36/32/28 gün → ortalama 39,28 / 36,79 / 31,63 / 27,61; 256/256 ulaştı her kademede → GEÇTİ.
- `durum.json`: `kosu_bitti`, `altyapi_gecerli`, `kapi1`, `xp`, `hesaplama_tamam` = true; `kabul_kaniti = false`
  ("açık prova — kabul kanıtı DEĞİL").
- Bilgi (karar girdisi değil): uzmanlık ortalamaları sur 0,355 · bozan 0,337 · otaci 0,335 · agu 0,310 · nisanci 0,297 ·
  yaran 0,266 · boran 0,259 · alaz 0,246 (`analiz.json` `dagilim.yol`, Kapı 1 ile aynı yörünge birimi; H1 kapısı ortalamadır, uzmanlık eşitliği bu kapının konusu değil).

## Doğrulayıcı
`python3 tools/kabul/h1/h1_dogrula.py <kosu> --kaynak <aday klonu> --iddia acik_prova --cikti dogrulayici_analiz.json` → rc 0,
41 sn; `dogrulayici_analiz.json` ile koşucunun `analiz.json`'u `sort_keys` JSON karşılaştırmasında aynı. Ham çıktı
`dogrulayici_stdout.log` / `dogrulayici_stderr.log`.

## Pozitif/negatif testler (aday klonunda, temiz ağaç, prova sonrası)
- `python3 tools/kabul/h1/negatif_test.py --calisma <dış> --prova <bu koşu>` → **89/89 GEÇTİ** (`negatif_test_67e7e6d.log`);
  N=64 testleri dahil: resmî dışı N (8) ret, kabul kipinde N=64 snapshot denetimini geçer ama muhafızsız RET, koşucu ve
  doğrulayıcıda 10 snapshot birim durumu (null/3/8/64, tutarsız tanım, günlük haktan küçük resmî değer, geliştirici serbest).
- `python3 tools/kabul/h1/sentetik_kabul_test.py --calisma <git dışı boş dizin>` → **10/10 GEÇTİ** (`sentetik_test_67e7e6d.log`;
  test kendi geçici git worktree/commit'lerini yalnız scratch klonda kurar; klon sonrasında temiz).
- Ana çalışma ağacında (başka ajanların açık değişiklikleri nedeniyle kirli) negatif testin `kabul_cikti_git_deposunda` ve
  `kabul_kaynak_yazilabilir` durumları beklenen sebep yerine önce "çalışma ağacı temiz değil" denetimine takıldığı için orada 2 test
  KALDI (temiz ağaç önkoşulu); yetkili sonuç temiz klondaki 89/89'dur.

## Dosyalar
`kosu.json`, `durum.json`, `analiz.json`, `ozet_disari.json`, `aday_manifest.json`, `girdi.json` (= `paket.json`, açık tohumlar),
`tohum.json`, `isletim.jsonl`, `kosucu_stdout.log`, `kosucu_stderr.log` (boş), `tamam_sha256.txt` (1.024 yörünge kayıt noktası),
`ham.tar.gz.part00..03` (`cat ham.tar.gz.part* > ham.tar.gz`; `yorunge/` tamamı), `SHA256SUMS`.

## Sınırlar
- Açık prova; kabul değil. Muhafızlı bağımsız kabul (taahhüt kaydı, gizli tohum, salt okunur kaynak, git dışı çıktı) yapılmadı.
- Sonuç R28/R29 (Opus) teslimi `battle.js`/`bots.js`/`kitsecici.js`/`TOHUM_KAYDI.json`/`kabul.py` etkin girdilerini değiştirirse
  geçersizleşir ve birleşik adayda yenilenir (`../OPUS_ARAYUZ_ISTEKLERI.md` OA-1).
- 65/180/365 defter, XP barajı dışındaki ekonomi kapıları ve gerçek PostgreSQL bu koşunun kapsamında değil.
