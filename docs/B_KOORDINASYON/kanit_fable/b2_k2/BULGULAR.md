# B2 / K2 — mekanik doğruluk bulguları (Fable, 05.12.2026)

Durum: **teşhis**. Motor, tablo, koşucu, fikstür ve eşiklerde hiçbir değişiklik yapılmadı. Tüm ölçümler geliştirici tohumlarıyladır
(700M/710M/720M; R29 ölçüm savaşlarının yeniden üretimi için OFF+50M); holdout sayılmaz. Araçlar: `tools/denge/olay_muhasebe.mjs`,
`tools/denge/secim_kararlilik.py`. Komutlar `test/denge` dizininden, `SUBRND=1` ile (NI-2(a) davranışı) koşuldu.

## 1. Adım 2 — Sv34–41 ilk hamle üstünlüğü: 45 hamle sınırı değil, "son karşılık" muhasebesi + tempo
- Arşiv (K17, N=200): Sv34–41'de ilk oynayanın skoru %53–56; Sv42'de %52,5–53,3'e düşüyor. Savaşlar 11–13 hamle; 45 hamle sınırına
  dayanan savaş yok (`sinir45 = 0`). Üstünlük Boran (ve Sv40–41'de Alaz) eşleşmelerinde yoğun: Nişancı–Boran %62–71, Bozan–Boran %62–70,
  Yaran–Boran %60–68. Sıradan (standard4) katmanda Nadir'den 1–5 puan yüksek.
- Hamle dökümü (Sv36 Nişancı–Boran, 800 savaş): savaşların %50'si "son karşılık" kıyasıyla bitiyor; kıyası ilk oynayan %82 kazanıyor.
- **Kod düzeyinde iki bakışımsızlık (izle doğrulandı):**
  - (A) `battle.js` çok vuruşlu döngü `i < hits && t.alive`: ilk oynayan öldürücü vuruşu yapınca hedef "son karşılık"a (1 can, canlı)
    düşer ve yeteneğin **kalan vuruşlarının tamamı** aşırı hasara eklenir (`lsOverkill += netDmg`). Karşılık veren öldürdüğünde hedef
    gerçekten ölür, döngü kesilir, kalan vuruşlar **sayılmaz**. Örnek iz: ilk oynayan Boran `yildirim11` 62+233+232+231 = 758; aynı
    yeteneği karşılıkta kullanan taraf yalnız ilk vuruşun fazlasını alır.
  - (B) Periyodik hasar: ilk oynayanın yanık/zehri, karşılık verenin son turunun başında bir kez daha işler ve aşırı hasara tam eklenir
    (satır 337); karşılık verenin ilk oynayan üstündeki periyodik hasarı eşit raunt kapanmadan sayılmaz. Kod yorumu ([A65-V43]) "bekleyen
    DOT ilavesi yoktur" der; uygulama ilk oynayan lehine bir tur fazla sayar.
- Aday düzeltme (uygulanmadı; `aday_son_karsilik_simetri.diff`): (A) karşılık verenin kalan vuruşları da aşırı hasara sayılır;
  (B) eşit raunt kapanışında ilk oynayanın üstündeki bekleyen periyodik hasar bir kez sayılır.

  | Ölçüm (700M/710M) | güncel | A | A+B |
  |---|---|---|---|
  | Sv36 Bozan(alt)–Boran, ilk hamle skoru (N=200) | 65,1 | 54,6 | 54,1 |
  | Sv38 Yaran–Boran | 67,5 | 55,3 | 54,9 |
  | Sv36 Nişancı–Boran | 69,0 | 66,7 | 65,6 |
  | Sv41 Nişancı(offense)–Alaz | 64,8 | 62,4 | 61,3 |
  | Sv36 tüm seviye (R28 biçimi, N=50, 11.200 savaş) | 54,96 | 54,21 | 53,47 |

  Aynı düzeltme eşleşme skorlarını da kaydırır (Sv36 Bozan–Boran 39,5 → 28,5): tablo güncel bakışımsız kuralla kalibre edildiği için
  düzeltme alınırsa Boran satırları yeniden kalibre edilmelidir. Tüm seviye R28 karşılaştırması (660M, N=200, 54 seviye; arşivdeki `vFIN` ile aynı tohumlar; ham özet
  `r28_AB_660M_ozet.txt`), **tablo yeniden kalibre edilmeden**:

  | R28 (660M) | sert | tercih | uzmanlık | ilk hamle ort. | en yüksek | >55 | >54 |
  |---|---|---|---|---|---|---|---|
  | güncel aday | 0 | 95 | 1 | 52,21 | 55,1 | 1 (Sv39) | 7 |
  | A+B | 17 | 166 | 3 | 50,94 | 53,3 | 0 | 0 |

  Düzeltme ilk hamle ölçütünü bütün seviyelerde kapatıyor (en yüksek 53,3) ama mevcut tabloyla 17 sert ve 3 uzmanlık ihlali
  açıyor (Nişancı Sv20–21, Boran Sv38; sertler Sv15, 20–21, 34–40, 62, 65). Yani düzeltme ancak tablo yeniden kalibrasyonuyla
  birlikte alınabilir; tek başına alınmaz.
- Kalan üstünlük (A+B sonrası ≈ +3,5 puan) aynı uzmanlık ayna eşleşmelerinde tek yönlü değil (Sv36, N=100: Boran 48, Nişancı 44,5,
  Ağu 42, Sur 53, Yaran 61): genel bir "koltuk" kusuru değil, eşleşmeye özgü tempo (ilk vuranın zayıflatma/sersemletmesinin bir hamle
  erken işlemesi). Kökü henüz ayrıştırılmadı.

## 2. Adım 3–4 — Otacı/Bozan: kit seçicisi büyüklüğe kör; R29 sert ihlalleri bu iki uzmanlıkta toplanıyor
- K17 arşivindeki sert ihlallerin dağılımı: 650M'de 5'in 4'ü, 670M'de 30'un 28'i Otacı ya da Bozan içeren hücre (kalan: Ağu–Nişancı
  %76–77, Yaran–Nişancı %94).
- Sebep `oyun-son/shared/bots.js` `botDuelBuild` ve onu yineleyen dondurulmuş koşucudaki (`meydan_kalibre.mjs` satır 33) kit
  puanlayıcısı: her şifa etkisine büyüklüğünden bağımsız sabit puan verir (kontrol kitinde 1,6), bekleme süresine böler. Sonuç:
  Minor Heal (60 can) = Heal (240) > Greater Heal (720) > Complete Heal (1920). Solo şifa çarpanı (0,29–0,46) sonrası 17 ve 70 can.
- Kit sayımı (`kit/kit_sayimi_standard4_700M.json`; 54 seviye × 8 uzmanlık × 3 profil): beş yuvanın en az ikisi "ölü" (yalnız şifa ve
  azami canın %10'undan küçük, ya da solo'da işlevsiz) olan kurulum sayısı — Otacı 47/54/54 (olağan/alt/saldırı), Bozan 33/44/20;
  diğer altı uzmanlıkta 0. Sv60 Otacı "alt": beş yuvanın beşi şifa, hiç saldırı yeteneği yok.
- Olay muhasebesi, Sv44 Otacı(alt)–Bozan(alt), 800 savaş: skor %8,4 (ikinci tohumda %6,3); Otacı hamlelerinin %97'si `p_k3`/`p_k1`,
  şifa savaş başına 17,5 can; etkisiz eylem 0 (oto seçim doğru: ölü şifayı kullanmıyor). Kusur oto eylem seçiminde değil **kit
  seçiminde**.
- Teşhis (resmî değil, `KITFIX=1`: şifa puanı büyüklüğüne orantılı): ihlal hücreleri kapanmıyor, yön değiştiriyor — Sv59 Otacı–Bozan
  %98 → %9; Sv60 Yaran–Otacı(saldırı) %95 → %76; Sv44/45 Otacı–Bozan değişmiyor (%6–9: Otacı "alt"ın saldırısı yalnız iki yol
  yeteneği). Rahip aynası kit bileşimine aşırı duyarlı; tablo (ve solo şifa çarpanları) bu ölü kitlere göre ayarlanmış durumda.
- Hüküm: tek başına puanlayıcı düzeltmesi kapıyı kapatmaz; rahip uzmanlıkları için kit kuralı + yeniden kalibrasyon birlikte gerekir.
  Bu, Meydan rakiplerinin (ürün) kuşandığı yetenekleri ve dondurulmuş koşucuyu değiştirir → karar kaydına öneri olarak işlendi,
  uygulanmadı.

## 3. Adım 1 — NT=10/25 seçim kararlılığı: kararsızlık örneklemle giderilemiyor (yapısal)
Koşu: iki geliştirici tabanı (650M, 670M), NT=25, 54 seviye, maç satırlarıyla (`DENGE_KABUL=1 OLCUM=1 N=0`); NT=5…25 alt kümeleri
aynı satırlardan kuruldu (koşucunun iç içe tohum yapısı), `enIyiYanit()` birebir uygulandı ve NT=25 seçimi koşucunun kendi çıktısıyla
her seviyede doğrulandı. Ham özet: `secim_kararlilik_650_670.json`. Birim: 54 seviye × 8 uzmanlık = 432 seçim.

| Ölçü | NT=10 | NT=25 |
|---|---|---|
| İki bağımsız taban arasında farklı seçim | 195 / 432 | 173 / 432 |
| Aynı tabanda NT=10 ↔ NT=25 farklı seçim | 126 (650M), 132 (670M) | — |
| Aynı tabanda NT=20 ↔ NT=25 farklı seçim | — | 92 (650M), 80 (670M) |
| Aynı tabanda ayrık iki NT=10 parçası (m 0–9 ↔ 10–19) | 174, 170 | — |
| En iyi yanıt yinelemesi 8 adımda **yakınsamayan** seviye | 31 ve 32 / 54 | 31 ve 26 / 54 |
| Seçim marjı < 1 puan / < 2,5 puan | %25 / %48–53 | %31–35 / %62–65 |
| Tohum özyüklemesinde (200 tekrar) en sık seçimin payı < 0,8 | 299–300 / 432 | 231–234 / 432 |

Hüküm:
- NT=10 → 25 iki taban arası uyuşmazlığı yalnız 195 → 173'e indiriyor; NT=20 ↔ 25 arasında bile 80–92 seçim değişiyor. **NT=50
  koşulmadı**: gözlenen eğilimle kararlılık getirmesi beklenmiyor; gerekçe aşağıdaki iki yapısal neden.
- (i) Seviyelerin yarısından fazlasında en iyi yanıt yinelemesi sabit noktaya varmıyor (saf dengesi olmayan döngü); koşucu 8. adımdaki
  döngü evresini "seçim" olarak alıyor. Bu örneklem büyüklüğünden bağımsız. (ii) Seçimlerin yaklaşık yarısında birinci ile ikinci
  profil arasındaki marj 2,5 puanın altında.
- Sonuç: R29 `0/0` kapısındaki sayımlar (650M 5/7/1 ↔ 670M 30/17/2) büyük ölçüde hangi döngü evresinin ve hangi kıl payı profilin
  seçildiğine bağlı; §2'deki rahip kit bozukluğu seçilen profile göre hücreleri %8 ↔ %98 arasında savuruyor. Ölçüm tanımı (seçim
  kuralı) dondurulmuştur; değiştirilmedi. Öneri karar kaydında.
