# V7 F04 · Han %15 içeceği günlük hak ölçümü (Ö2, K-03) · kaynak `adfa1df1`

Komut: `PAR=4 bash tools/kabul/han/han_hak_kos.sh oyun-son <çıktı> docs/fable/kanit/v7/f04/han_isler.txt` (1.024 koşu, hata 0), ardından
`python3 -I tools/kabul/han/han_hak_ozet.py <çıktı> <H1 yörünge> <H1 analiz.json> ozet.json`. Özet aracı sonuçlardan önce kaydedildi (`cbfc3bb0`).
Geçerlilik: hak 0 + aktif koşularının `first65` değeri tam H1 yörüngeleriyle **128/128 aynı**.

`E(N, rota, kademe)` = Sv65'e varış günü (H1 kademe ortalaması + eşli fark). Hedef 40/36/32/28 ±1. **Kalın** = bant dışı.

| Günlük hak | Rota | Normal | Bronz | Gümüş | Platin |
|---|---|---|---|---|---|
| 0 | Keşifsiz | 39,45 | 36,26 | 31,62 | 27,66 |
| 0 | günde 4×4 sa Keşif | **38,88** | 35,26 | **30,94** | 27,23 |
| 2 | Keşifsiz | 39,13 | 35,70 | **30,94** | 27,35 |
| 2 | günde 4×4 sa Keşif | **38,57** | 35,01 | **30,38** | **26,73** |
| 3 | Keşifsiz | **38,70** | 35,38 | **30,62** | **26,73** |
| 3 | günde 4×4 sa Keşif | **38,07** | **34,51** | **30,06** | **26,41** |
| 4 | Keşifsiz | **37,95** | **34,76** | **30,56** | **26,48** |
| 4 | günde 4×4 sa Keşif | **37,57** | **34,26** | **30,12** | **26,16** |

## Ön kayıtlı kuralın uygulanması
1. N ∈ {2, 3, 4} içinde sekiz hücrenin hepsini ±1 içinde tutan değer **yok** (N=2'de bile 4 hücre dışarıda).
2. Tek eğri adımı (f 1,01–1,06) tahmini: f=1,02'de Gümüş+Keşif 30,97 (< 31), f=1,03'te Bronz H1 37,03 (> 37). Uyan (N, f) çifti **yok**.
3. Dolayısıyla **N = 2** (V7'nin izin verdiği en küçük değer), XP eğrisi değişmez. Kodda zaten `DRINKS.exp.perDay = 2` (`adfa1df1`); ürün değişmedi,
   H1 yeniden koşusu gerekmez.

## Açık kalan sapmalar (eşik değiştirilmedi)
- Han (2 hak), Keşifsiz: Gümüş 30,94 (−1,06).
- Han (2 hak) + günde dört 4 saatlik Keşif: Normal 38,57 (−1,43), Gümüş 30,38 (−1,62), Platin 26,73 (−1,27); Bronz 35,01 (bant içinde, sınırda).
- **Han'sız bile** tam Keşif kullanan oyuncu: Normal 38,88 (−1,12), Gümüş 30,94 (−1,06). Yani sapmanın kaynağı yalnız Han değil, Keşif XP'sidir
  (`xpShare` 0,02 ön kayıtlı alt sınırda). Keşif ve Han'ı sonuna kadar kullanan oyuncu hedeften 1–1,6 gün **erken** Sv65 olur; geç kalan yok.
- Giderme seçenekleri ürün kararıdır: kademeyle orantılı Keşif (EK-1), Keşif XP payının alt sınırın altına inmesi ya da hedefin "Keşifsiz etkin
  oyuncu" için tanımlandığının kabulü. Bu adayda uygulanmadı.

Sınıf: açık geliştirici ölçümü, kabul kanıtı değil. Koşu başına tam kayıt `kosular.jsonl.gz`.
