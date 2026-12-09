# Faz 5 — B4 performans (boş VM)

- **Tarih:** 08.12.2026 · **Kaynak:** `team-b/batu-devam`, paket `pk-oyun-20ecb1d468.js` (Faz 2 kapanış `a5cd693`; oyun kodu sonra değişmedi) · **Yürüten:** Claude Opus 5.5 — geliştirici ölçümü, tarayıcı EMÜLASYONU (gerçek telefon değil), `independent_acceptance:false`
- **Bağlayıcı ölçüt** (B6_ARA_DEVIR_SERHLI §13.4 / FABLE_DEVIR_BASLA): 667×375, CDP 4× CPU, 1,6 Mbit/750 kbit/150 ms; üçer ayrı medyan **soğuk ≤30 sn, sıcak ≤10 sn**. Hedef sağlanınca optimizasyon uzatılmaz.
- **Boş VM:** alt ajan 0, arka plan işçisi 0; PostgreSQL ölçüm öncesi durduruldu. Yalnız durağan dosya sunucuları açık. Ölçüm sırasında loadavg 0,28–1,26 (4 çekirdek) — [`b4/yuk_uptime.txt`](./b4/yuk_uptime.txt).
- **Araç:** `AG=yavas4g CPU=4 VW=667x375 node tools/perf/acilis_olc.js <URL> <çıktı> 3` (her tekrar yeni bağlam: soğuk; aynı bağlamda yeniden açılış: sıcak; SW engelli).

| Sunum | Durum | FCP | İlk ekran | Karakter | **Başkent** | Başkente dek bayt | Ölçüt |
|---|---|---:|---:|---:|---:|---:|---|
| Sıkıştırmalı (`sunucu.mjs`, brotli, :8766) | soğuk (25,53 / 24,97 / 25,38) | 2,15 | 5,33 | 24,87 | **25,38 sn** | 3,61 MB | ≤30 ✔ |
| | sıcak (5,78 / 5,75 / 5,84) | 0,42 | 3,63 | 5,21 | **5,78 sn** | 0,06 MB | ≤10 ✔ |
| Sıkıştırmasız (`http.server`, :8765) | soğuk (47,39 / 48,47 / 47,97) | 11,72 | 14,86 | 47,59 | **47,97 sn** | 9,03 MB | ≤30 ✘ (şerh) |
| | sıcak (4,60 / 4,55 / 5,22) | 0,30 | 3,48 | 4,31 | **4,60 sn** | ~0 | ≤10 ✔ |

**Sonuç (geliştirici):** Sıkıştırmalı dağıtımda (yetkili sunucunun gerçek sunumu) B4 ölçütü **GEÇTİ** — soğuk 25,4 sn, sıcak 5,8 sn. Hedef sağlandığı için optimizasyon uzatılmadı.

**Şerh:** Sıkıştırmasız durağan sunumda soğuk başkent 48,0 sn; başkente dek 9,03 MB / 200.000 B/sn = **45,2 sn fiziksel alt sınır** (gecikme ve işlemci hariç). Bu sunumda ≤30 sn, bayt ≤~5,5 MB'a inmeden mümkün değil. Önceki ölçüme (`98bb2df`, 05.12) göre başkente dek bayt arttı: brotli 3,25→3,61 MB, ham 7,58→9,03 MB (V51 müzik/B3 görselleri). Claude Artifact sunumunun sıkıştırma yapıp yapmadığı bu oturumda ölçülemedi (canlı yayın BLOCKED); hangi sunumun resmî sayılacağı P8/Fable kararıdır. Ham ölçümler: [`b4/acilis_brotli.json`](./b4/acilis_brotli.json), [`b4/acilis_sikistirmasiz.json`](./b4/acilis_sikistirmasiz.json).

## Fable eki (09.12.2026) — sıkıştırmasız sunumda ≤30 sn mümkün mü?

Ham şelale (`b4/acilis_sikistirmasiz.json`, soğuk, başkente dek 9,03 MB) en büyük kalemler:

| Kaynak | Bayt | Not |
|---|---:|---|
| `js/pk-oyun-*.js` | 2,37 MB | Küçültülmüş oyun kodu; başkent için gerekli |
| `css/pk-stil-*.css` | 2,12 MB | Küçültülmüş tüm stiller; stil eşdeğerliği testine bağlı |
| `audio/intro.ogg` | 1,11 MB | Korunan özgün açılış müziği |
| `vendor/three` | 0,67 MB | Savaş/3B için; başkentte kullanılmıyor |
| `img/korant-acilis.jpg` | 0,60 MB | Korunan açılış görseli (kullanıcı kararı: olduğu gibi kalır) |
| `js/p23-acilis-png.js` | 0,49 MB | Açılış ekranı gömülü görselleri |

İlk üç kalem tek başına 5,6 MB eder; sınır ≈5,5 MB (200.000 B/sn × ~27,5 sn). Yani sıkıştırmasız sunumda ölçüt, oyun kodunun ve stil dosyasının **parçalanarak tembel yüklenmesi** (büyük yeniden yapılandırma; stil eşdeğerliği ve B3 görsel kabulünü riske atar) ya da korunan açılış müziğinin ertelenmesi olmadan tutmaz. three.js'in tembel yüklenmesi tek başına ~3,4 sn kazandırır, ölçütü kurtarmaz.

**Değerlendirme:** Yetkili sunucunun gerçek sunumu (brotli) ölçütü geçiyor (25,4 / 5,8 sn). Sıkıştırmasız durağan sunum yalnız Artifact önizlemesi için geçerli olabilir ve onun sıkıştırma yapıp yapmadığı canlı yayın olmadan ölçülemiyor. Bu yüzden kod parçalama **yapılmadı**; canlı yayın ölçümü sıkıştırmasız çıkarsa ayrı bir iş olarak planlanmalı (önce three.js tembel yükleme, sonra pk-oyun/pk-stil bölme).
