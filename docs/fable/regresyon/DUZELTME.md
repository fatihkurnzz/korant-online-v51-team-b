# Süre aşımı düzeltmesi (kök nedene göre) — dal `f4/r_testfix`

Girdi: `SURE_ASIMI_KOK_NEDEN.md`. İlke: "yeniden çalıştır" ya da "sınırı büyüt" yok. Her bekleme ilerlemeye bağlı, her "askı" hükmü kanıtlı. Gerçek kilitlenmeyi testler hâlâ yakalıyor: her düzeltilen test için yapay askı üretildi, test KALDI dedi (aşağıda).
Kanıt dosyaları: `duzeltme_kanit/` (bekçi/PvP askı çıktıları, A01 CPU ölçümü), `ham_kayit/olc.tsv` (iki tam koşunun duvar/CPU/load satırları), `ham_kayit/duzeltme_tam_*.log`.

## 1. KORANT_V11_PVP_DISPATCH ve diğer A01 adımları

- Yeni `test/bekci.mjs`: komutu alt kabukta `ulimit -t <CPU-sn>` ile çalıştırır (RLIMIT_CPU, yükten bağımsız, sonsuz döngüyü yakalar). Bekçi, çıktı baytı VE süreç grubunun CPU sayacı (`/proc/*/stat`) birlikte `--durgun` sn (calistir.sh: `BEKCI_DURGUN`, varsayılan 120) ilerlemezse **ASKI** der. Kanıt olarak son ilerleme anını, son çıktı satırlarını, süreçlerin durum ve wchan bilgisini, node süreçlerinin JS yığınını (`--report-on-signal`, SIGUSR2) yazar, sonra grubu öldürür (rc 124). CPU sınırı aşılırsa "CPU SINIRI AŞILDI" yazar (rc 152). `--tavan 3600` yalnız yedek duvar saati sınırıdır.
- `test/calistir.sh`: 9 A01 testi + P35 + R5 artık `timeout 420/170/120` yerine bekçiyle koşuyor. CPU sınırı PvP için 400 (ölçülen 115–126 CPU-sn'nin yaklaşık 3,2 katı), diğerleri için 60 (ölçülen ≤ 2,7 CPU-sn, `duzeltme_kanit/cpu.txt`).
- PvP testine (L, katman) bloğu başına bir stderr kalp atışı satırı eklendi: `# kalp L=… actual=… equal=… checks=… cpu=… duvar=…`. Bu satır yalnız ilerleme çıktısıdır; matris, ölçüt ve stdout JSON'u değişmedi.
- **Yapay askı kanıtları:**
  - PvP testi N=1 koşarken, ikinci kalp atışından sonra süreç SIGSTOP ile donduruldu. Bekçi şunu yazdı: `ASKI: 40 sn boyunca ne çıktı ne CPU sayacı ilerledi … son_ilerleme=34.2s`, `durum=T wchan=do_signal_stop`, rc=124 (`duzeltme_kanit/pvp_yapay_aski.txt`).
  - Boşta bekleyen süreç için çıktı: `ASKI`, `wchan=do_epoll_wait`, JS yığını boş, etkin libuv tutamakları listelendi.
  - Sonsuz döngüde `CPU SINIRI AŞILDI (ulimit -t 4)` yazıldı, rc=152 (`bekci_uyku.txt`, `bekci_dongu.txt`).
- Tam koşuda (ortam yükü) PvP: duvar 320,7 sn, CPU 115,6 sn; 8 kalp atışı, 12544/7168 eşit.

## 2–3. Tarayıcı duman sancak/ocak

- Yeni `test/tarayici/ilerleme.js`: `bekle()` bir koşul gelene dek bekler. Her sinyalin kendi durgunluk eşiği vardır; eşik aşılırsa **ASKI** döner. Kanıt alanları: her sinyalin son değeri ve kaç saniye önce ilerlediği, son 20 örnek, ekran durumu (yer, pencere, savaş şeridi, kare, son konsol satırları, açık istekler, load). Sayfa ana iş parçacığı kilitlenirse `evaluate` dönmeyeceği için her okuma zaman sınırlıdır; yanıtsız okuma "ilerleme yok" sayılır.
- `savasSonu()`: `.p25bres` gelene dek bekler. **Kare sayacı (`DD_GFX.frameNo`) 30 sn ya da motor saati (`engine3d` `clock.time`) 60 sn ilerlemezse ASKI.** 900 sn'lik tavan yalnız yedektir.
- `duman.js`: savaş beklemesi `savasSonu`'na çevrildi. `localStorage.dd_speed=3` kullanılıyor: oyunun kendi tercihi, combat.js PvE'de `clock.scale=3` yapıyor; ölçülen `hiz: 3`. Irk ekranı, başkent ve VS ekranı beklemeleri de ilerleme tabanlı oldu. İsteğe bağlı adımlarda (`.ld-go`, `#tkenter`) beklenen öğe "akışın sonraki durumlarından biri" ile birlikte bekleniyor. Bunun nedeni: oyun sürekli çizdiği için bir öğenin yokluğu ilerlemeyle kanıtlanamaz. İlk denemede `.ld-go` bu akışta hiç gelmediği için 600 sn'lik tavana kadar beklenmişti; sonraki-durum listesi bu sorunu çözdü.
  - Ek: ses akışının (`/audio/…`) ERR_ABORTED ile kesilmesi artık hata sayılmıyor. Oyun müziği bilinçli olarak kesiyor; sunucu_kip.js'teki kural da aynı. Diğer ağ hataları yine hata sayılıyor.
- `calistir.sh`: duman ve ses+yaratık için `timeout 175` yerine `timeout 900` kullanılıyor ve bu yalnız yedektir; asıl bekçi testin içinde. Bu sınırı büyütmek değildir: karar artık ilerleme sinyaline bağlı. Chromium sürekli CPU harcadığı için bekci.mjs bu adımlarda anlamsız olurdu.
- Oyun kodu değişmedi.
- **Yapay askı:** `YAPAY_ASKI=1` ile savaş başladıktan 3 sn sonra `window.requestAnimationFrame` boşa çevrildi (three.js döngüsü durur). Sonuç `sonuc:false`, `hukum: "ASKI: 'kare' 30 sn ilerlemedi"`. Kanıtlar: kare 214'te ve motor saati 13,07'de 30,4 sn durmuş, ekranda "Dalga 1 / 3", load 17,7. ses+yaratık için aynı yapay askı: `ASKI: 'kare' 30 sn ilerlemedi` (kare 652, saat 34,74).

## 4. Tarayıcı sunucu kipi

- `sunucu_kip.js`:
  - `waitForTimeout(3500)` + tek okuma yerine `bekle()` kullanılıyor: `A.S.arena.opp` dolana dek beklenir. İlerleme sinyali sunucu sürecinin CPU sayacı ile `/api` yanıt sayısının birleşimi; ikisi de 45 sn durursa ASKI.
  - `ACT.meydan` beklenmeden çağrılıyor. Sunucu donarsa `evaluate` sonsuza dek beklemesin diye; bekleme döngüsü durumu ayrıca izliyor.
  - Yeniden başlatmadan önce sayfa `about:blank`'a alınıyor, sonra yeniden yükleniyor. Yalnız bu pencerede (about:blank → yeni sayfa yüklenmesi) ERR_ABORTED/ERR_CONNECTION_REFUSED yok sayılıyor ve `R.ag.yok_sayilan`'a yazılıyor. Başka zamandaki ağ hatası yine hata.
- `sunucu_kip_arayuz.js`: aynı iki düzeltme (Meydan listesinde 3000 ms sabit bekleme vardı; yeniden başlatmada `reload` kullanılıyordu).
- **Yapay askı:** `YAPAY_ASKI=1` ile Meydan çağrısından hemen önce sunucu süreci SIGSTOP ile donduruldu. Sonuç `arena_rakip_listesi` KALDI, `hukum: "ASKI: 'sunucu' 45 sn ilerlemedi"`. Kanıtlar: sunucu durumu `T`, açık istek `/api/act`, sinyal `27|37` değerinde 45,1 sn sabit. Normal koşuda 17/17 ölçüt geçti, liste 2,9 sn'de geldi.
- Diğer tarayıcı testlerinde aynı ilke uygulandı:
  - `kapanis.js`: 240 sn'lik savaş döngüsü yerine `savasSonu`.
  - `ses_dongu.js`: `canplaythrough` için 15 sn duvar saati yerine 20 sn indirme/çözme olayı yoksa kaldı.
  - `stil_esdeger.js`: varsayılan 30 sn gezinme sınırı yerine 30 sn hiçbir istek bitmezse ASKI.
- Bilerek değiştirilmeyenler: kapanis.js'teki ekran görüntüsü öncesi "otursun" beklemeleri (ölçüt değiller, yalnız çekim içindir); duman.js'teki `BEKLE_MS` (ağ ölçüm penceresi); ses+yaratık'taki 2,5 sn müzik ilerleme penceresi (bu bir ölçümdür, bekleme değil).

## 5. arena.list / botInBand (gerçek performans)

- `oyun-son/shared/pvpops.js` `botInBand`: tohum önce çekiliyor. Irk `botBrief(seed)` ile türetiliyor; bu, `botPlayer`'ın aynı `rng(seed)` akışından yaptığı ilk iki zarla aynı hesap. Irk uymayan tohum için `botParty` kurulmuyor. Dış `rand` tüketimi (iterasyon başına bir çağrı) ve atlanan tohumların `best`'e katkısı (yoktu) aynı kaldı. 64'lük yedek döngü de aynı biçimde değişti.
- `test/birim/arena_liste_esit.mjs`: önceki kaynak `git archive HEAD oyun-son/shared` ile `/tmp/r_once`'a alındı (yoksa git'ten otomatik). Test her oyuncu durumu için iki kaynakla `dispatch(arena.list, refresh)` çağırıyor ve `{result, state}` JSON'unu karşılaştırıyor. Durumlar seviye 12–65, rastgele kalite ve ırk; üçte biri kuşanmamış.
  - **N=500: 500/500 bayt bayt eşit.**
  - CPU (çağrı başına, ms): önce ort 72,1 / p50 13,4 / p95 227,5 / maks 370,6 → sonra ort **37,5** / p50 6,9 / p95 **119,1** / maks 222,3. Yaklaşık %48 azalma: atılan yarı artık kurulmuyor.
  - Hedef "≲ 50 ms"e en kötü durumda ulaşılamadı. Kalan maliyet ırkı uyan adayların tam kurulması; bu, tohum akışını değiştirmeden azaltılamaz.
  - calistir.sh birim döngüsünde varsayılan artık N=500 (03.12 kararı: yapay süre sınırı kaldırıldı; önceki N=60 yalnız süre sınırı içindi).
- Meydan savaşları etkilenmedi: `node test/uyum/replay_kayit.mjs` **1024/1024**.
- Paketler `tools/paket/paketle.mjs` ile yeniden üretildi (pk-oyun); paket tazeliği GEÇTİ.

## Doğrulama: tam takım (`PORT=8871 SPORT=8971 bash test/calistir.sh tarayici`)

| Koşu | Sonuç | Duvar | CPU (user+sys) | load (baş → son) |
|---|---|---|---|---|
| Ortam yükü | **TÜMÜ GEÇTİ** (45 GEÇTİ + 1 rapor) | 1249 sn | 217 sn | 8,60 → 11,26 |
| + 2 CPU yakıcı (`yuk.sh 2`) | **TÜMÜ GEÇTİ** (45 GEÇTİ + 1 rapor) | 1647 sn | 235 sn | 11,26 → 8,94 (2 yakıcı ayrıca ~2 çekirdek) |

Ortam koşusunda öne çıkanlar: PvP 320,7 sn duvar / 115,6 CPU-sn; duman savaşı sancak 32,6 sn, ocak 31,3 sn (3×; eski 50 sn sınırında 83–163 sn sürüyordu); ses+yaratık savaşı 18,9 sn; sunucu kipi arena listesi 2,2 sn, 17/17. +2 yakıcı koşusunda: PvP 318,5 sn / 114,8 CPU-sn; duman savaşı sancak 25,4 sn, ocak 27,0 sn; ses+yaratık 17,5 sn; arena listesi 2,4 sn, 17/17. Yakıcılar koşu sonunda kapatıldı (kalan süreç yok). Not: ses_dongu sabit 8775 portunu kullanıyor; aynı anda başka ağaçta çalışan bir calistir.sh ile çakışabilir (bu koşularda çakışmadı).
Not: ölçüm sırasında makine yeniden başladı (05:26 civarı). Ortam yükü öncekinden düşüktü (load 8–12; inceleme 17–25 görmüştü). Yük duyarlılığı bu yüzden ek yakıcıyla ayrıca sınandı.
