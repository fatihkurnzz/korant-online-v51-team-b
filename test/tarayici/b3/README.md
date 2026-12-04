# B3 Dalga 1 teknik ölçümü

Dot başlangıç kaydı `eec4c9377f079f1deac18bf1021dc0c0fed30d53`, Neon hazırlık tabanı `8cc953d4b9b1fed1841ff127f6fdbc8c99fe9eda`. Ekranlar P35-009/010 Çanta, P35-019/020 Örs ve P35-089/090 savaş sonucu. Her iki halk, 880×406, 667×375 ve 412×915 emülasyonu ve TR/EN kullanılır. Bunlar 36 temel ekran ölçümü, 12 ayrı yenilgi ve geri alma anahtarının her iki yazımı için 24 ek akıştır. Zaferde canlı başarım animasyonu boyunca savaş dökümü ve Devam ayrı gerçek savaşlarda sınanır. İkinci ek savaş, bildirim şeridi görünürken Çanta başlığı ve istatistikleri ölçer.

Koşucu tarayıcı giriş sayfasını açar. Yerel kayıt fikstürü öğretici sonrası kahramanı, Çanta/Örs için yasal donanım ve kaynakları, yenilgi senaryosu için 1-25 önkoşulunu tanımlar. Savaşı başlatma, savaş sonucu, eşya kuşanma ve Örs ödemesi canlı oyun kodundan gelir. Savaş ve ödül sonucu DOM'a yazılmaz. Çanta karşılaştırmasının erişilebilirliği izinli kaydırma sonrası ölçülür. Örs'ün temel alanları kaydırmadan görünmelidir. Savaşta kare ve oynanış ilerlemesi izlenir. Toplam süre ve CPU bütçesi yoktur.

## Koşu

Node, Playwright ve Chromium gerekir. Adaya ayrı ve temiz bir worktree açın. Varsayılan giriş üretim `index.html` dosyasıdır. Yalnız kaynak adayında açıkça `--entry kaynak.html` kullanılabilir. Kaynak ve paket kiplerini ayrı ölçüm olarak saklayın. Örnekte `NODE_PATH` yerel Playwright kurulum yoludur.

```bash
export NODE_PATH=/mutlak/playwright/node_modules
node test/tarayici/b3/dalga1.mjs --tree /mutlak/aday-agaci \
  --browser /usr/bin/chromium --out /mutlak/kanit/sancak-880x406-tr \
  --context sancak-880x406-tr
```

Her bağlam için komutu o bağlamın çıktı diziniyle çalıştırın. Birden çok bağlamın farklı çıktı dizinlerinde paralel çalışması desteklenir. `--state bag|anvil|win|loss|win-continue|bag-notice|rollback-query|rollback-storage` geliştirme teşhisi içindir. Varsayılan her bağlamın sekiz akışını çalıştırır. Doğrulanmış ekran/durum kayıt noktaları, başarısız ölçümler dahil, aynı giriş kimliğiyle yeniden kullanılabilir. Aday, fixture, emülasyon ortamı veya koşucu değişince yeni kimlik oluşur. Aynı dizine eşzamanlı iki süreç yazmayın.

```bash
python3 test/tarayici/b3/topla.py /mutlak/kanit /mutlak/yayin
(cd /mutlak/yayin && sha256sum -c SHA256SUMS)
```

Matris komutu her bağlam için üç koşu günlüğünü oluşturur ve ayrıntılı sonuçları
ayrı dizinlere yazar. `B3_JOBS` eşzamanlı bağlam sayısıdır.

```bash
B3_JOBS=3 bash test/tarayici/b3/matris.sh /mutlak/aday-agaci /mutlak/kanit /usr/bin/chromium
```

Paketleyici bağlam başına `<bağlam>.stdout`, `<bağlam>.stderr` ve `<bağlam>.exit` kayıtlarını arşivler. 96 ölçümün her birinin aday, girdi, DOM, PNG, Playwright trace ve kaynak karmalarını bağlam arşivinde bulabilirsiniz. Teknik eşiği geçemeyen ölçüm çıkış kodu 1 verir ve ham dosyaları saklanır. Altyapı hatası oluşursa eksik bağlam birleşik rapora giremez.

## Kaynak adayı için ayrı paket

Neon'un aday dalında üretilen paketler bilerek commit edilmez. Kaynak
adayından ayrı ve boş bir dizinde test paketi üretin. Etkin tarayıcı
giriş yolu `index.html` kalır. Kaynak adayının worktree'si temiz kalır.

```bash
aday=3f943b735f71eb454501f3ca4470adc5fbabff3e
paket=/mutlak/yeni-ve-bos-test-paketi
git worktree add --detach /mutlak/aday-agaci "$aday"
mkdir -p "$paket"
git archive "$aday" oyun-son tools/paket test/statik | tar -xf - -C "$paket"
(
  cd "$paket"
  NODE_PATH=/mutlak/paket-bagimliliklari/node_modules node tools/paket/paketle.mjs > build.json
  node test/statik/paket_taze.mjs oyun-son > package-check.json
  find oyun-son -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum > PUBLICATION.sha256
  printf '%s\n' "$aday" > SOURCE_SHA
)
B3_PUBLICATION="$paket" bash test/tarayici/b3/matris.sh \
  /mutlak/aday-agaci /mutlak/aday-kaniti /usr/bin/chromium
```

Adayla tabanı karşılaştırmak için iki doğrulanmış özet ve açılmış ham
bağlam dosyalarıyla `karsilastir.py` kullanın. Ölçülen bir ihlal yalnız
aynı denetim adayda çalışıp geçtiğinde giderilmiş sayılır. Rubrik
yerleşim 35, sahne 20, malzeme 20, tipografi 15, halk kimliği 10.
Asgari ekran puanı 90, hedef 95. Puan görsel bağımsız incelemede
verilmelidir. Fiziksel cihaz testi kapsam dışıdır.
