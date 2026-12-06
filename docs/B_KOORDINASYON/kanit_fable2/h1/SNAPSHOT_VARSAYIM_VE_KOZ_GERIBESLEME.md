# H1 — snapshot başına savaş (N) önerisinin istatistiksel varsayımları ve Köz geri besleme denetimi (P2-H)

Bu belge **parametre seçmez**; N'nin resmî değeri kullanıcı/ölçüm kararıdır (`tanim.json snapshot_savas.resmi = null`).
000c82b üzerindeki 1.024 yörüngelik açık koşu yalnız altyapı provasıdır; sonuçları N seçimi için çözümlenmedi ve çözümlenmeyecek
(doğrulayıcıdaki ön ek (3/8) çözümlemesi P2-H üzerine kaldırıldı). Nihai adayda tam açık koşu yenilenecek.

## 1. Köz geri beslemesi (EKONOMI_65.mjs) — DOĞRULANDI: YOK
- **Kaynak:** ekonomi benzetimi yalnız `stage` ve `well` savaşlarını oynar (baskın YOK); Örs çağrısı `{type:'anvil.upgrade', id}`
  — `ember` bayrağı yok, `game.js` varsayılanı `ember=false` → Köz hiç harcanmaz. Baskın Közü (`koz_gercek.mjs`) ekonomi bittikten
  sonra anlık görüntülerin KOPYASI üzerinde hesaplanır; ekonomiye yazılmaz.
- **Hedefli karşı-olgusal test** (`tools/kabul/h1/koz_geribesleme.py`, tohum 871000001, sur/otacı × kademe 0/3, 70 gün): aynı yörünge
  (a) değişmemiş shared, (b) Köz ganimeti cüzdana yazılmayan, (c) Köz ganimeti ×1000 yazılan kopyalarla koşuldu. Günlük anlık
  görüntüler ve ekonomi sonuçları Köz alanları (`embers`, `kozp`, `kozr`) çıkarıldığında **bayt bayt aynı** (4/4 yörünge; en yüksek
  Köz: temel 0–19, ×1000 kopyada 0–19.000). Ham: `koz_geribesleme.json`.
- Sonuç: kişisel katkı tahmini, oyuncu durumu (eşya, seviye) ile baskın sonuçları arasında geri besleme döngüsü içermez.

## 2. N (snapshot başına savaş) — kestirimin varsayımları
Yörünge başına kişisel birikim kestirimi: `Â = Σ_{d∈18 baskın günü} 3 · (1/N) Σ_{k<N} pay(d,k)`; `pay(d,k)`, d günündeki anlık görüntü
durumunun kopyasıyla oynanan k. baskın savaşının (bağımsız tohum) ödemesidir. Oyunda gerçekleşen: günde 3 gerçek deneme.

| Varsayım | Durum | Not |
|---|---|---|
| A1 Yansızlık: `E[Â] = Σ_d 3·E[pay | durum_d]` her N ≥ 1 için | Sağlanıyor | Köz geri beslemesi yok (§1); baskın savaşları ekonomi durumunu değiştirmez; tohumlar N'den bağımsız kafeste |
| A2 Koşullu bağımsızlık: aynı gündeki N savaş, durum verildiğinde bağımsız | Sağlanıyor (tasarım) | Tek çarpanlı kafes (`0x9e3779b1`) → ayrık tohumlar; durum ortak |
| A3 Varyans: `Var(Â) = Var_durum(Σ_d 3μ_d) + Σ_d 9σ_d²/N` | Yapısal | N yalnız ikinci (Monte Carlo) terimi küçültür; yörüngeler arası ekonomi/uzmanlık/kademe/halk çeşitliliği N'den bağımsız |
| A4 Blok ortalamasının yaklaşık normalliği (t, 15 sd) | Makul | Blok = 64 yörünge ortalaması (MLT); bloklar ayrık ekonomi tohumları ve ayrık baskın kafesleri → bağımsız |
| A5 Kestirilen nicelik | **Karar gerektirir** | N=3 "gerçekleşen günlük 3 deneme" anlamını (gerçek oyun gürültüsüyle) taklit eder; N=64 aynı beklenen değeri daha az Monte Carlo gürültüsüyle kestirir; N=8 ara değer. Üçünün beklentisi aynı, GA genişliği farklıdır |

**64 önerisinin dayandığı varsayım:** H1 kapısı "kişisel katkı ORTALAMASI"nın blok bazlı GA'sıdır; ortalama her N'de aynıdır (A1).
N=64, Monte Carlo teriminin (A3 ikinci terim) blok GA'sına katkısını ihmal edilebilir yapar; böylece GA, kapının ölçmek istediği
yörüngeler arası (oyuncu/ekonomi) değişkenliği yansıtır. Bedel: GA daha dardır → bant koşulu (GA'nın TAMAMI [0,285; 0,315]
içinde) ortalama banttayken daha kolay, ortalama bant kenarındayken daha kesin RET verir. N=3 GA'yı genişletir.
**Bağlantılı belirsizlik:** `B2_KOZ_URUN_KARARI_H1.md §3` güç hesabı (CV = 0,035 → 16 blokla %98,9 güç) CV'nin hangi N ile
kestirildiğini yazmıyor (Codex geliştirici koşusu N=8). N=3 seçilirse CV büyür ve bu güç iddiası yeniden hesaplanmalıdır; N=64'te
iddia korunur (CV küçülür). Bu değerlendirme yalnız tasarım varsayımıdır; prova sonuçlarıyla yapılmadı.
Ayrıca harcanabilir tam Köz/kalan birim (`gates.py observed`) her N'de ilk 3 savaştan hesaplanır (gerçekleşen anlamı).
