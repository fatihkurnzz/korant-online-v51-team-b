# B03 — R22 tam H1 sonrası ikinci adım (R23) — ön kayıt

Yazıldığı an: 10.12.2026, R22 tam H1 (`tam/`) okunduktan sonra, yeni eğri hesaplanmadan ve hiçbir yeni ölçüm koşulmadan.
Kip: açık geliştirici ölçümü; kabul kanıtı değil. Gizli holdout yok; `independent_acceptance`/`p8_ready` false. Eşik/tanım/tohum değişmez.

## Neden
R22 (`R21 × 0,95`, Sv21–64) tam H1 16×64 sonucu: 40,477 / **37,094** / 32,359 / 28,336 gün; kademe 1 bandın 0,094 dışında → XP ölçütü KALDI.
Kapı 1 geçti. Küçük küme (yalnız blok 0) dört kademede tam setten 0,59–0,85 gün iyimserdi; ilk ön kayıt tam koşunun başarısız olduğu durumu
tanımlamıyordu. R22 sonucu değiştirilmez, KALDI olarak kayıtlı kalır.

## Kaldıraç ve seçim kuralı (sonuçtan önce)
- Aynı kaldıraç: `XP_CURVE_R23[L] = Math.round(XP_CURVE_R21[L] × f)`, yalnız Sv 21–64; aday f ∈ {0,94; 0,93; 0,92; 0,91; 0,90} (ilk merdiven).
- Yeni ölçüm koşmadan, eldeki verilerden tahmin: kademe başına `tahmin_k(f) = tam_R22_k + e_k × (f − 0,95)`; `e_k` = küçük kümenin
  f ∈ {0,90 … 0,95} altı noktasına en küçük kareler eğimi (kademe başına). Tek nokta yerine eğim, küçük kümenin gürültüsünü azaltır.
- Seçim: dört kademede en büyük |tahmin − hedef| değerini en küçük yapan f; eşitlikte (0,05 gün içinde) büyük f. Seçilen f için en büyük
  tahmini sapma 0,8'i aşarsa eğri tek başına yetmiyor sayılır, değişiklik uygulanmaz, iş açık kalır.
- Seçilen eğri ürüne yazılır (`XP_CURVE_ID 'p35-r23'`, göç `p35-r22` → `p35-r23` aynı oransal kural, testler), sonra tam H1 16×64 aynı tohumlarla.
  Başarı ölçütü ilk ön kayıttakiyle aynı (dört kademe |ort − hedef| ≤ 1, 256/256; Kapı 1 GA ⊂ [0,285; 0,315]; hata 0).
- Bu adım da başarısız olursa üçüncü bir eğri denemesi yapılmaz; sonuç KALDI olarak kayda geçer ve iş açık kalır (sonuç avcılığı yok).
- K1/K2 savaş ölçüleri sabit seviyede kurulduğu için XP eğrisinden bağımsızdır; `c05e7b4` üzerinde koşulanlar R23 adayında da geçerli sayılır,
  yalnız `content.js` XP dizileri dışında `oyun-son/shared` farkı yoksa (fark kaynak karşılaştırmasıyla kaydedilir). Keşif ve defter R23 adayında yeniden koşulur.
