# Bronz XP hedefi 36±1 gün — ön kayıt (09.12.2026; hiçbir aday ölçümü koşulmadan yazıldı)

Dayanak: 09.12.2026 bağlayıcı kullanıcı kararı ("Bronz XP hedefi 36±1 gün, mevcut 37,31; Fable hedefe uygun hale getirecek";
`kanit_neon/FABLE_DEVIR_2026-12-09.md` üst kayıt ve §8). Önceki ölçüm ve teşhis: `../h1/SONUC.md` (39,71 / 37,31 / 32,11 / 28,45).
Kip: **açık geliştirici ölçümü**; kabul kanıtı değildir. Gizli holdout istenmez/üretilmez/kullanılmaz; bağımsız kabul BLOCKED kalır.

## Değişmeyenler
- Seviye atlama +120 enerji (onaylı ürün kararı), ölçüm politikası (`test/pve/XP_POLICY.mjs` / `EKONOMI_65.mjs`, politika tavanı 70),
  `tools/kabul/h1/tanim.json` (16 blok × 64 yörünge, snapshot 64, XP hedefleri 40/36/32/28, tolerans ±1, Kapı 1 bandı [0,285; 0,315]),
  koşucu/doğrulayıcı, eşikler, örneklem ve tohum sayısı.
- Bronz'un diğer alanları (bedel 500 Yakut, 30 gün, akçe %10, düşme %5, maden 1,05, yuva 2, hak 2); Gümüş/Platin ve "Üyelik yok" satırları.

## Tek değişiklik adayı
`oyun-son/shared/content.js` → `PREMIUM[1].xp` (Bronz savaş XP bonusu; şu an 0,10). Başka dosyada ürün/denge değeri değişmez.
Gerekçe (ölçümden önce): kademe 1'i yalnız bu alan etkiler (`perks().xp` yalnız `modes.js` savaş XP'sinde okunur); kademe 0/2/3
yörüngeleri bu alanı hiç okumaz. Sıralama Bronz < Gümüş (0,27) korunmalıdır.

Aday merdiveni (tam yüzde, artan): **0,12 · 0,13 · 0,14 · 0,15 · 0,16 · 0,17 · 0,18**. Kaba beklenti (ölçüm değil, doğrusal ara değer:
kademe 0 → 39,71, %10 → 37,31): merkez 36,0 için ≈ %15–16.

## Küçük hedefli doğrulama (teşhisle aynı küme)
- Blok 0, kademe 1, 8 uzmanlık × 2 halk takası = 16 yörünge; ekonomi tohumu `610000001` (önceki koşunun blok 0 tohumu; yanmış açık geliştirici tohumu).
- Komut (yörünge başına; `h1_kos.py` ekonomi ortamıyla aynı, yalnız `SNAP` yok ve süre için `STOP_AT_65=1`; `first65` değerini değiştirmez):
  `PATHS=<yol> TIERS=1 SWAP_FACTION=<0|1> SEED_OFFSET=610000001 POLICY_CAP=70 DAYS=70 STOP_AT_65=1 TZ=UTC node --experimental-default-type=module test/pve/EKONOMI_65.mjs <kök>`
  `<kök>` = `oyun-son/shared` kopyası; yalnız `PREMIUM[1].xp` değiştirilmiş.
- Önce taban (0,10) aynı yöntemle koşulur; teşhisteki 37,25 yeniden üretilmezse yöntem geçersizdir, aday ölçülmez, neden bulunur.
- Yedi adayın hepsi koşulur ve hepsi raporlanır (seçici raporlama yok).

## Seçim kuralı (sonuçtan önce)
1. Küçük kümede ortalama `first65` ∈ **[35,5; 36,5]** olan (bandın yarısı kadar pay; tohum/örnekleme oynaklığına karşı) **en küçük** aday seçilir.
2. Hiçbiri bu aralığa düşmezse: ortalaması 36,0'a en yakın aday; eşitlikte küçük olan. Hiçbir aday [35; 37] içinde değilse değişiklik
   uygulanmaz, sonuç olduğu gibi raporlanır.
3. 16 yörüngenin tamamı 65'e ulaşmalı; hata/geçersiz yörünge 0.
Küçük doğrulama hüküm vermez; yalnız aday seçer.

## Tam koşu (seçilen değer ürüne yazıldıktan sonra)
- `tools/kabul/h1/h1_kos.py` + `h1_dogrula.py`, 16 × 64 = 1.024 yörünge, snapshot 64, dört kademe; Kapı 1 aynı koşudan çıkar.
- Tohumlar: önceki ölçümle aynı açık geliştirici tohumları (ekonomi `610000001 + 2000000·i`, i = 0..15; baskın `645000001`). Neden: eşli
  önce/sonra karşılaştırması ve kademe 0/2/3 yörüngelerinin bayt düzeyinde değişmediğinin gösterilmesi. Aday (etkin girdi `content.js`)
  farklı olduğu için "aynı aday aynı tohumla ikinci kez ölçülmez" kuralı çiğnenmez. Açık sınırlama: değer aynı tohumların blok 0'ında
  seçildiği için bu ölçüm örneklem içidir; bağımsız doğrulama sayılmaz.
- Kip: çalışma ağacı entegratörün süren HUD işi nedeniyle temiz değildir ve bu görevde commit yetkisi yoktur; `acik_prova` kipi temiz
  ağaç + HEAD = aday ister. Bu nedenle koşu, depo HEAD'inin ayrı bir kopyasında (yalnız `content.js` farkı) **`gelistirici` kipinde, alt küme
  olmadan (tam 1.024)** yapılır; sınıfı "geliştirici kalibrasyonu — kabul kanıtı DEĞİL" olur. Hesap, doğrulayıcı ve eşikler aynıdır.
  Commit sonrası `acik_prova` tekrarı entegratöre açık iş olarak bildirilir.

## Başarı ölçütü (tam koşu)
- XP: dört kademenin her biri |ortalama − hedef| ≤ 1 ve 256/256 ulaşım (tanımın kendi ölçütü). Kademe 1 ∈ [35; 37].
- Kademe 0/2/3: `first65` değerleri önceki koşuyla yörünge yörünge aynı olmalı (beklenti: bayt eş `ekonomi.json`). Fark çıkarsa raporlanır
  ve nedeni bulunur; "geçti" sayılmaz.
- Kapı 1: %95 GA tamamı [0,285; 0,315]. Kademe 1 yörüngeleri değiştiği için yeniden hesaplanır; kalırsa olduğu gibi raporlanır, değer
  Kapı 1'i geçirmek için yeniden ayarlanmaz (o durumda iş açık kalır).
- Altyapı geçerli, hata 0, geçersiz yörünge 0.

## Diğer B2 kapıları (kod okumasına göre; ölçümden önce)
- Ekonomi defteri (12 profil + 16 rota): kademe 1 profilleri (low-1, middle-1, high-1) seviye hızından etkilenir; katkı havuzu makbuzu da
  kaynak karmasına bağlıdır → **tamamı yeniden koşulur** (`test/pve/b2_h1_ledger_run.py`, aracın sabit tohumları). Beklenti: kademe 0/2/3
  profilleri ve 16 rota (kademe 0) önceki ham çıktıyla aynı.
- K2 (`test/pve/b2_h1_equal.mjs`, `H1_EQUAL_N=8`): sabit seviyeli baskın katkısı; XP bonusu katkıya girmez → beklenti bayt eş çıktı.
  Ucuz olduğu için **yeniden koşulur** ve önceki `k1k2/E0_esit.jsonl.gz` ile karşılaştırılır.
- K1 (`tools/kabul/d1/s1_olc.mjs` gear/zayıf): Premium kademesi/`perks` okumaz, oyuncu sabit seviyede kurulur → etkilenmez; yeniden koşulmaz
  (yalnız gerekçe yazılır). K3/K4a/K4d, NI-3, R28/R29 bu değişiklikle ilgili değildir (savaş motoru/denge tabloları değişmiyor).

## Tutarlılık işleri
Arayüz/i18n (TR/EN), testler ve belgelerde sabit yazılmış Bronz "%10 XP" ifadeleri taranır ve seçilen değerle uyumlanır; birim/statik testler
koşulur. Tarayıcı testleri, paketleme (`tools/paket`), Yapıt ve commit bu işin dışında (entegratörde).
