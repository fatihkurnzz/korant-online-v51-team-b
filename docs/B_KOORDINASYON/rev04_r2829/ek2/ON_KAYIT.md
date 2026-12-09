# REV04 R28/R29 — ikinci ek yetki dönemi ön kaydı (09.12.2026, Fable; yeni savaş koşulmadan yazıldı)

## Yetki (kullanıcı, 09.12.2026)
T2 FAIL sonrası entegratörün sorusu: "R28/R29 dengesi için yeni geliştirme ve ölçüm hakkı açılsın mı? … önce küçük doğrulama, sonra tam ölçüm. Tam ölçüm saatler sürer ve geçme garantisi yok." Kullanıcı yanıtı: **"Devam"**.
Bu kayıt o yanıtı şu sınırlı kapsamla uygular (kapsamı entegratör dar tutmuştur):
- En çok **2 hedefli tur** (H5, H6) ve **1 tam doğrulama** (T3). Başka tam ölçüm yok; aynı aday yeniden ölçülmez; şartlı kabul yok.
- İzinli değişiklik: yalnız `oyun-son/shared/meydan-denge.js` tablolarında yerel katsayılar — uzmanlık y, çift freni x, kurulum freni d, kurulum×rakip freni z.
- Değişmez: KS1 eşikleri, NT40 minimax seçici, eşit bütçe, `KIT_URUN=1`, kit seçici, motor, cap 0,2, ww 0, lim/xlim, güçlendirme yasağı (d, z ≤ 0 etkili),
  norm/z2 etkinleşmez, 45 aktör hamlesi, 1.024 eski kayıt, N=200, 54 seviye. Tohum/seviye/profil sonuca göre seçilmez.
- Geliştirici ölçümüdür; bağımsız holdout değildir. `independent_acceptance:false`, `p8_ready:false`.

## 1. Kök neden (yalnız T1+T2 ham kanıtı)
- T2'nin 3 ihlali (Sv35, Sv60) seçim kararsızlığıdır: ihlal hücreleri (ör. Sv60 std yaran.default × nişancı.offense %95–97,5; × bozan.offense %91) **iki ölçümde de turnuva matrisinde vardır**; görünüp görünmemesi NT40 seçicinin 0,1 puanlık farkla hangi kurulumu seçtiğine bağlıdır.
- `araclar/gizli.py`: T1/T2 seçimleri ve yarı-bölme seçimleriyle "seçilebilir" kurulumlar arasında iki ölçüm ortalaması [20,80] dışında **18 hücre, 8 seviye** (28, 34, 35, 36, 45, 60, 62, 65).
- `araclar/mc.mjs` (Monte Carlo; T1+T2 matrisleri, hücre gürültüsü altında seçici yeniden koşulur): mevcut tabloyla yeni tohumda beklenen ihlalli seviye ≈ **5,3** (T1 6, T2 3 gözlemiyle uyumlu). Yani yalnız Sv35/Sv60 düzeltmesi yetmez.
- Kaldıraç kuralı (mekanik, `araclar/coz2.py`): riskli hücrede kazanan olağan dışı kurulumsa rakibe özgü karşı-fren (z, d+z ≥ −cap); kaybeden olağan dışı kurulumsa o kurulumun genel freni (d, yalnız aşağı); ikisi de olağansa ya da frenler tavandaysa çift freni (x); uzmanlık skoru duvara yakınsa y.

## 2. Model sınırları (açık)
- İmzalar tablo çapalarından türetilir (`araclar/sig.mjs`), SIG = 0,15 kalibratör varsayımıdır; öngörü ölçüm değildir.
- Model yalnız R29'u benzetir; R28 etkisi `ek/araclar/predict.mjs` ile ayrıca denetlenir.
- En iyi adayda bile seviye başına %1–5 artık risk kalır; 54 seviyede toplam geçme olasılığı modelde %30–60 bandındadır. PASS garanti değildir.

## 3. Plan ve karar kuralları (sonuç görülmeden)
1. Aday A4 = çözücü çıktısı (yama dosyası ve SHA-256 koşudan önce commit edilir).
2. H5: A4'ün değiştirdiği seviyelerin tamamı, R28+R29, N=200, yeni açık geliştirici tohumları **R29 548006000, R28 301006000**.
3. H5'te dokunulan seviyelerde mutlak ihlal varsa: düzeltme yalnız H5 ham hücrelerinden aynı kaldıraç kuralıyla (A5); H6 tohumları **R29 548007000, R28 301007000**, yalnız A5'in değiştirdiği seviyeler.
4. T3 tohumları **R29 548008000, R28 301008000** (şimdi sabitlendi). T3 yalnız son hedefli turda dokunulan seviyelerde mutlak ihlal 0 olan adayla koşulur; aksi hâlde koşulmaz ve sonuç FAIL bildirilir.
5. T3 FAIL ise durulur; yeni hak yalnız yeni kullanıcı kararıyla.
