# H1 ham kanıt ve yeniden üretim

Aday kaynak, ürün kararı ve çalışma ortamı [ADAY.txt](ADAY.txt) dosyasında. Dizin karmaları [SHA256SUMS](SHA256SUMS), adayın oyun, test, fikstür, sunucu ve paket girdileri [ADAY_DOSYALARI.sha256](ADAY_DOSYALARI.sha256) dosyasında. Dış manifesti bu dizinde ve aday girdisi manifestini mühürlü Git ağacının kökünde doğrulayın.

```bash
sha256sum -c SHA256SUMS
git worktree add --detach /tmp/korant-h1-aday 516f61017790711528f212aa52b144ef6d45434e
(cd /tmp/korant-h1-aday && sha256sum -c /mutlak/kanıt/ADAY_DOSYALARI.sha256)
```

## İlerleme ve kişisel baskın

- `gelistirici-*.tar.gz` dosyalarının her biri 64 yörünge ve 9.216 baskın savaşı içerir. Arşivlerin içindeki `MANIFEST-<tohum>.sha256` üzerinden doğrulanan 4.112 dosya arasında ham günlük ekipman, başlangıçlar, ödeme birimleri ve kayıt noktaları vardır.
- Sekiz ilerleme bloğu `865c5291e9f5da3fd9aa98bead94f20aafa6efce` kaynağında üretildi. Baskınlar `b435f5e8055d6b42fb5ed0a589d60221ff4d5b48` üzerinde ölçüldü. Adayda devam eden ilgili üretim farkı geçersiz girdi hata metni ve yorum düzeltmesidir. Aday ödeme işlevi sekiz arşivdeki **73.728** geçerli girişin tüm ham tam birimlerini `final-source-rescore.jsonl.gz` için yeniden doğruladı.
- Dört açıklanmış referans bloğu eski arşivlerde durur. `reference.jsonl.gz` o girişlerin H1 ile yeniden puanlanmış geliştirici çıktısı. Tohumlar geliştirici verisine açıktır.

Aynı iki kaynak ağacında Node 22 ve Python 3.12 ile örnek komutlar. `h1`, iki çalışma ağacının da görebildiği bir dizin. İki koşucu doğrulanmış kayıt noktalarını tekrar çalıştırmadan kullanır. Baskın koşucusunun `--follow-economy` seçeneği paralel ilerleme koşusundan onaylanmış kayıt noktalarını bekler. Paralellik sayıları makineye göre değiştirilebilir.

```bash
h1=/mutlak/ölçüm
(cd /mutlak/ilerleme-865c529 && python3 test/pve/b2_ekonomi.py "$h1/ekonomi" --jobs 4 \
  --calibration-seed 1210000001 --calibration-seed 1212000001 \
  --calibration-seed 1214000001 --calibration-seed 1216000001 \
  --calibration-seed 1218000001 --calibration-seed 1220000001 \
  --calibration-seed 1222000001 --calibration-seed 1224000001)
(cd /mutlak/baskın-b435f5e && python3 test/pve/b2_koz_kos.py "$h1/ekonomi" "$h1/baskin" \
  --calibration-seed 1393000001 --battles-per-snapshot 8 --jobs 4)
node test/pve/b2_h1_ref.mjs "$h1/baskin" > "$h1/final-source-rescore.jsonl"
N=256 OFF=1373000001 node test/pve/koz_olc.mjs oyun-son "$h1/gear.jsonl"
H1_EQUAL_N=8 node test/pve/b2_h1_equal.mjs oyun-son > "$h1/equal.jsonl"
python3 test/pve/b2_h1_gates.py --gear "$h1/gear.jsonl" --equal "$h1/equal.jsonl" \
  --raids "$h1/baskin" --economy "$h1/ekonomi" > "$h1/gates12-final.json"
```

## 65/180/365 günlük defter

`ledger-raw.tar.gz` içinde `ana/` 12 kabul ölçümü, `ilave/` önceki takvim profili, `normal-tekrar/` mühürlü kaynakta yapılan 65 günlük tekrar, `gelistirme-denemeleri/` geliştirme hataları ve `humans.json` 128 yasal arka plan savaşı bulunur. Her ana hücre 365 günlük JSONL, ilerleme makbuzu, stderr ve üç dosyalık SHA-256 kayıt noktası içerir. Düşük katılımın dört doğrulanmış kaydı `ae16857` koşusundan aynen alındı. Orta ve yüksek katılım `9950d73` üzerinde daha sık aylık görev ve Yeraltı Ocağı rotasıyla ölçüldü. Ana defterin 12 kayıt noktasının tamamı doğrulandı. Aşağıdaki komutları aday ağacında çalıştırın. Geçerli `.proof` bulunan hücre atlanır. Tek hücredeki kesintide yalnız o hücre tekrar üretilir.

```bash
h1=/mutlak/ölçüm
mkdir -p "$h1/defter"
node test/pve/b2_h1_population.mjs oyun-son > "$h1/humans.json"
for server in low middle high; do
  for tier in 0 1 2 3; do
    label="$h1/defter/$server-$tier"
    if test -f "$label.proof"; then
      sha256sum -c "$label.proof" || exit 1
      continue
    fi
    rm -f "$label.jsonl"
    H1_HUMANS="$h1/humans.json" H1_SERVER="$server" H1_LEDGER="$label.jsonl" \
      PATHS=sur TIERS="$tier" DAYS=365 POLICY_CAP=70 SEED_OFFSET=991300001 \
      node test/pve/EKONOMI_65.mjs oyun-son > "$label.receipt.json" 2> "$label.stderr" || exit 1
    test "$(wc -l < "$label.jsonl")" -eq 365 || exit 1
    sha256sum "$label.jsonl" "$label.receipt.json" "$label.stderr" > "$label.proof"
  done
done
python3 test/pve/b2_h1_ledger_ozet.py "$h1/defter" > "$h1/ledger-summary.json"
```

Normal tekrar için `H1_SERVER=low TIERS=0 DAYS=65` ve ayrı çıktı kullanıldı. Böylece aynı tohumla ilk tam Köz olayı ve ödeme kaynağı tekrar elde edildi.

## Regresyon ve entegrasyon

`regresyon/` ilk başarısız tam koşu, adayın hedefli gerçek testleri, PostgreSQL, replay, EN taraması ve geçici Neon uyarlamasının çıktılarından oluşur. `NEON_H1_BIRIM_UYUM.patch` iki eski testin beklentilerini hedefler. Birleşik ağaçta Neon tarafından uygulandığında paket yeniden üretilir. Aday dalda yama arşiv dosyasıdır. Tarihsel bloklar, üretilecek paket ve birim test dosyaları aday dalda değiştirilmedi. [H1 raporu](../KOZ_H1_RAPOR.md).

Mühürlü aday üzerinde gömülü gerçek PostgreSQL 16.16.0-beta.19 ile birleşik
hedefli sonuç 48/48, atlama 0. Eski kayıt oynatımı 1.024/1.024.
PostgreSQL bağımlılıkları kurulu test ortamında:

```bash
node /mutlak/kanıt/regresyon/test-with-embedded-postgres.mjs \
  test/pve/b2_h1_contract.test.mjs test/pve/b2_h1_sources.test.mjs \
  test/sunucu/savas_otorite.test.mjs test/sunucu/guvenlik.test.mjs \
  test/sunucu/sunucu.test.mjs
node --experimental-default-type=module test/uyum/replay_kayit.mjs oyun-son
```
