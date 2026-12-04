# B3 son hedefli teknik denetim

Giriş kimliği `B3-SON-HEDEFLI-a739719`. Aday `a739719a1415e52b65b4fc8a04cabbd32044dae1`. Kanıt dalı `team-b/b3-test`, başlangıç `727a3e8`. B2 ekonomi kaydı `33982bf` / `6e77315` ve Sv65 açık maddesi ayrı dalda korunur.

- Aday, GPT rapor dalı ve Integration uzak uçları doğrulandı. Neon v5 hedefli koşucusu, yedi görüntüsü ve JSON'u 9/9 uygun.
- Eski 96 akışın 13 dış ve 612 iç SHA-256 girdisi doğrulandı. Önceki akışlar yeniden çalıştırılmadı. 477 yayın girdisinin baytları eşleşti, değişen paket ve sayfa kimliği kayda alındı.
- İzole aday paketlemesi ve paket tazeliği geçti. Hedefli Chromium koşuları başlatıldı. Çalışma dizini `/workspace/scratch/b3-final`. Pilot ham kanıtı `pilot/`, son koşu `final/`. Biten ölçümler hücre başına `measurement.json` olarak yazılır.
- Devamda biten ölçümlerin girdi kimliğini doğrula. Yalnız eksik veya geçersiz bağlamları çalıştır. Teknik ve görsel nihai kabul açık.

## 6.2 devir noktası

Oturum kullanıcı isteğiyle burada devrediliyor. **RUNNING / RESUME.** Aday kaynakta yazı yok, nihai teknik veya görsel karar açık. Bu committeki arşivler yalnız atomik `measurement.json` çıktısı tamamlanan bağlamları kapsar. [Ölçüm listesi](devam-olcumleri.json) her koşunun girdi SHA'sını ve geçmeyen kontrolleri taşır. Yerel ilk grup koşusu ve erken dokunma denemesi sunucuda etkin bırakıldı. İlgili süreç çıktıları `/workspace/scratch/b3-final/final.log` ve `retry-pilot.log`. Bir sonraki yürütücü önce bu dizinlerde sonradan tamamlanan hücreleri yoklamalı ve aynı kimlikte geçerli hücreleri tekrar koşturmamalı.

- 667×375 Sancak Çanta TR/EN'de 4 bağlı ve 5 bağsız eylem, gerçek CDP dokunma ile aşağı/geri kaydırma ve görünür son satır doğrulandı. İlk pilot, kırpılmış başlık dikdörtgenini boyanan dikdörtgenle karıştırdı. İlk hedefli koşu ikisini ayrı kaydetti ve görünür çakışma 0 çıktı.
- Modal olmadan İngilizce Örs maliyeti Sancak ve Ocak 667×375'te görüldü. Her iki gerçek Örs işlemi kalıcı ödeme oluşturdu. Neon'un Ocak ekranında `Auto Battle` öğreticisi maliyeti örtüyor. 880×406 ve portrait sonuçları yerel süreçten alınmalı.
- Sancak ve Ocak 667×375 gerçek yenilgi görüntülerinde `Zone control: Gold +15%` ve öneri satırlarının tamamı görünür. Döküm açılışı, geri dönüş ve şehir dokunuşu kaydedildi. Yardımcı settlement savı bazı kayıtlarda false. Yeni koşucu gerçek sonuç sınıfı ve bakiye nesnesini ayrı kaydediyor. Eski savı otomatik PASS sayma.
- Sancak 667×375 TR Devam ve Döküm geçti. Devam sonrası kayıtlı gerçek `battle.ref === "1-2"`. Sancak 667×375 EN akışının hareketsizlik sinyali ilk koşuda yalnız statik `#btitle` izledi. Devam çözümü, `DD_GFX.frameNo` yanında paket `js_engine3d$clock.time` veya dinamik tur/hamle imzasını kullanmak.
- Canlı şerit ilk denemelerde Çanta açılmadan kayboldu. Sancak 667×375 TR/EN karelerinde ölçülen bu boşluk PASS değildir. Son koşucu, gerçek sonuç gösterildikten 420 ms sonra gerçek CDP dokunmayı hazırlayarak Çanta açılışına daha erken giriyor. `retry-pilot/` ölçümü tamamlanınca canlı kare sayısını incele. Yalnız eksik canlı bağlamları sürdür.
- Geri alma 667×375 query/storage başlatma ve Çanta aç/kapa sonuçları ayrı kayıtlarda. Açılış müziği aynı `intro.ogg` oynatıcı kimliği için Media `kLoad` + `kPlay` ile sayılıyor. Salt yüklenen ses, kapanmış cue veya görünmeyen DOM geçer sayılmaz. Sonuç ezgisi erken çıkışı için aktifken ayrılmayı zaman çizgisinde doğrula; tek başına sonraki sessizlik erken fade-out kanıtı değildir.
- Denk gelen paket girdilerinin haritası `eski-96-bayt-karsilastirma.json.gz`. Eski raporlar GPT `8dded15` ve `696c1ab`, Codex `727a3e8`. Eski kayıtlardan alınan kapsam yeni tarayıcı ölçümü sayılmaz.

Mevcut servis `http://127.0.0.1:8776` ve Playwright `/workspace/scratch/b3-final/deps/node_modules`. Koşucu imzası:

```bash
NODE_PATH=/workspace/scratch/b3-final/deps/node_modules B3_WORKERS=1 \
node test/tarayici/b3/son-hedefli.mjs \
  /workspace/scratch/b3-final/candidate /workspace/scratch/b3-final/public \
  http://127.0.0.1:8776 /workspace/scratch/b3-final/next '<mode/faction/viewport/language regex>'
```

Hazır paket tazeliği ve yayın manifesti bu dizinde. Gerekirse yeniden paketleme yalnız izole aday worktree'sinde yapılır. Kapanışta kanıt dalını push et, B2 ve Integration kaynaklarına yazma.

Son doğrulanmış deneme `retry-pilot/notice-sancak-667x375-tr` **PASS**. Çanta ve bildirim birlikte görünürken 86 kare, 430 kesişim karşılaştırması, en büyük kesişim 0 CSS px² ve engellenen eylem karesi 0. Aynı kayıtta gerçek zafer ezgisi şehir dokunuşu öncesi aktif ve Çanta açıkken durmuş. Adayın kalan halk/dil/boyut bağlamları açık.
