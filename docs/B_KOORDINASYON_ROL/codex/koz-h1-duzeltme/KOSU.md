# B2-H1-20261204 · Komutlar ve girdiler

Çalışma kopyası `/workspace/korant-online-v51-team-b`, çalışma çıktıları `/workspace/scratch/b2-h1-20261204`. Aşağıda `s` çalışma dizinini, `p` bu kanıt dizinini gösterir. Çalışma ortamı [environment.txt](environment.txt). Kaynak profili [ADAY.txt](ADAY.txt). Komutların çıkış kodları eş adlı `.exit` dosyalarında. Uzun defter koşusunun 28 alt komutu, ortam ayarları ve RC değerleri arşivdeki `*.execution.json` dosyalarında.

## Geliştirici tohumları

- 65 gün kişisel baskın ve XP ilerleme blokları `1210000001 1212000001 1214000001 1216000001 1218000001 1220000001 1222000001 1224000001`. Ham baskın türetme başlangıcı `1393000001`. Yörünge içindeki gerçekleşen savaş tohumları kayıtların `seed` alanında.
- Ekipman `OFF=1373000001`, bootstrap `1373000002`. Eşit bütçe oyuncu başlangıcı `465000+k`, eşya başlangıcı `1853000001+k`, savaş başlangıcı `1855000001`; seviye, `k` ve halk ile koşucuda türetilir.
- Uzun defter `991300001`. Arka planın kaynak tohumları `b2_h1_population.mjs` ve eski arşivdeki `humans.json` içinde. Normal rota tohumları `1431000001` ile `1461000001` arası 2.000.000 adım, 16 gerçek yörünge. Her iki halk için sekiz yörünge.
- Destek ağırlığı deneyinin çözücü tohumu `1473000001`, bootstrap `1473000002`. Bunların tamamı açık geliştirici girdisidir.

## Gerçek koşular

| Çalıştırılan komut | RC | Sonuç |
| --- | ---: | --- |
| `git fetch origin refs/heads/team-b/codex-economy:refs/remotes/origin/team-b/codex-economy refs/heads/team-b/integration:refs/remotes/origin/team-b/integration` | 0 | Ekonomi ve integration uzak uçları alındı |
| `node test/pve/b2_h1_contract.test.mjs` | 1 | Eski eğride iki beklenen eşik hatası |
| `node --test --test-isolation=none --test-reporter=tap test/pve/b2_h1_contract.test.mjs` | 0 | Yeni eğri 6/6 |
| `node test/pve/b2_h1_rescore.mjs "$s/frozen/baskin" "$s/rescored"` | 0 | 73.728 gerçek savaşın sabit katkısı yeni kaynakla puanlandı |
| `N=256 OFF=1373000001 node test/pve/koz_olc.mjs oyun-son "$s/gear.jsonl"` | 0 | 18.432 gerçek savaş |
| `H1_EQUAL_N=8 node test/pve/b2_h1_equal.mjs oyun-son` | 0 | 3.072 gerçek eşit bütçe savaşı |
| `python test/pve/b2_h1_gates.py --equal "$s/equal.jsonl" --gear "$s/gear.jsonl" --raids "$s/rescored" --economy "$s/frozen/ekonomi"` | 0 | Hesap tamamlandı. Sv65 kapısı açık |
| `python "$p/fixed_score_bound.py" "$s/gear.jsonl" "$s/frozen/baskin"` | 0 | Sabit puan için Sv65 üst sınırı |
| `python test/pve/b2_h1_ledger_run.py "$s/ledger" "$s/frozen/humans.json" --jobs 3` | 0 | 12 profil ve ilk 16 rota koşusu. Bir rota barajı açtığı için ilk rota seti kabul dışı |
| `python "$s/initial-analysis/b2_h1_ledger_ozet.py" "$s/ledger"` | 1 | İlk rota seti ret. Sv65 tekil oyuncu 63. günde ortak barajı açtı |
| `python test/pve/b2_h1_ledger_run.py "$s/routes" "$s/frozen/humans.json" --jobs 3 --route-only` | 0 | Dünya Baskınına girmeyen 16 rota; yeni girdi kimliği |
| `python test/pve/b2_h1_ledger_ozet.py "$s/ledger" --routes "$s/routes"` | 0 | Üç uzun ufuk ve 16 Normal rota uzlaştırıldı |
| `node "$s/pg/test-with-embedded-postgres.mjs" --test-isolation=none --test-reporter=tap test/pve/b2_h1_contract.test.mjs test/pve/b2_h1_sources.test.mjs test/pve/b2_koz_sabit.test.mjs test/sunucu/savas_otorite.test.mjs test/sunucu/guvenlik.test.mjs test/sunucu/sunucu.test.mjs` | 0 | Gerçek PG 16.16 ve HTTP dahil 55/55, 0 atlama |
| `node --experimental-default-type=module test/uyum/replay_kayit.mjs oyun-son` | 9 | Node 24 eski bayrağı reddetti |
| `node test/uyum/replay_kayit.mjs oyun-son` | 0 | 1.024/1.024 kayıt, dört motor sürümü |
| `node test/dil/en_kaynak.mjs oyun-son --json "$s/en-kaynak.json"` | 0 | EN kaynak dizgi taraması |
| `node test/birim/katki.mjs oyun-son` | 0 | Neon geçici yamalı ağaç, 41/41 |
| `node test/birim/xp_goc.mjs oyun-son` | 0 | Neon geçici yamalı ağaç |
| `NODE_PATH="$s/build/node_modules" node tools/paket/paketle.mjs oyun-son` | 0 | Geçici Neon ağacında paket üretimi |
| `node test/statik/paket_taze.mjs oyun-son` | 0 | Geçici Neon ağacında paket taze |
| `sha256sum -c SHA256SUMS` | 0 | Eski H1 dış manifest 57/57, yeni kanıt için ayrı manifest |
| `sha256sum -c ADAY_DOSYALARI.sha256` | 0 | Mühürlü kaynak dışa aktarımında 1.157/1.157 |

PostgreSQL komutu eski kanıt dizinindeki `regresyon/test-with-embedded-postgres.mjs` yardımcı dosyasıyla yerel, izole PostgreSQL kullanır. Gömülü dağıtım `embedded-postgres@16.16.0-beta.19`. Tam birleşik regresyon Neon'a aittir. Önceki standart tam koşunun PG atlaması tarihsel RC=1 olarak kalır.

## Devam ve yeniden üretim

1. Önceki [H1 kanıt dizinindeki](../koz-h1-kanit/) sekiz `gelistirici-*.tar.gz` arşivi ve `ledger-raw.tar.gz` dosyasını `$s/frozen` altına çıkarın. Dış manifesti önceki dizinde, `MANIFEST-*.sha256` ve `MANIFEST.sha256` dosyalarını çıkarılmış dizinde doğrulayın.
2. XP için `frozen/ekonomi` makbuzlarındaki `row.first65` değerlerini dört kademeye göre gruplayın. Doğrulanmış 512 makbuzdan üretilen [özet](xp-reused-summary.json) dosyasını `frozen/ekonomi/summary.json` olarak kullanın. Bire bir ham girdi farkları [XP](xp-effective-delta.txt), [baskın](raid-effective-delta.txt) ve [katılımcı havuzu](population-effective-delta.txt) dosyalarında.
3. Kaynak adayı SHA'sında yukarıdaki komutlarla etkilenen ödemeleri yeniden üretin. İlk 12 defter profili ve hedefli regresyon `1a17983` üzerinde koştu. Yeni adayın rota koşucusu `--route-only` verildiğinde Dünya Baskını girişini kapatır. 12 uzun ufuk profilinde aynı eski etkin yol kullanılır. [Test girdisi farkı](route-effective-delta.txt).
4. İlk 12 profili tekrar üretmek gerekirse `1a17983` sürümünde ilk defter komutunu kullanın. Doğrulanmış profiller [ilk defter arşivinde](ledger-initial-raw.tar.gz) durur. Yeni Normal rotaları `33982bf` ile `--route-only` modunda çalıştırın. Tamamlanan hücreleri aynı girdi dizininde yeniden çağırmak SHA-256 doğrulamasıyla devam eder. İlk rota deneyini [ret kaydı](ledger-first-disqualification.json) ve ilk arşiv korur.
5. Kalibrasyon tanılarını yeniden üretmek için `equal-calibration.jsonl.gz` dosyasını `$s/equal-calibration.jsonl` olarak açın, `python "$p/fit_curve.py" "$s"` çalıştırın. Ağırlık denemesi `python "$p/fit_support.py" "$s"` ile yeni `gear.jsonl` ve `equal.jsonl` girdilerinden çalışır. Tanı denemeleri onaylanan ölçütlerin yerine geçmez.
