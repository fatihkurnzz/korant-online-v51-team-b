# B2-02 · Toplam Köz kalibrasyonu

**BLOCKED · Toplam Köz ±%5 kapısı açık.**
Ölçüm kaynağı `7b99629`. NI-2(a) dondurma kararı `d1a35e4`.
Dört ayrı ilerleme grubunda 256 yörünge Sv65'e ulaştı. 4.608 baskın
günü ve 294.912 tekil savaşın tamamı doğrulandı. Eski kural 699 ödül
olayı üretti. Dört grubun sayıları sırasıyla 519, 21, 68 ve 91.
Toplam değer günlük üç hakla ağırlıklandırıldı. Yeni ödül, birikimdeki
binde Köz payını da kapsar.

| Katsayı | Yeni/eski nokta oranı | Yörünge %95 GA | İlerleme tohumu bloğu %95 GA |
| --- | ---: | ---: | ---: |
| Mevcut 90 / 0,16 / 2,5 | 2,6377 | 1,3617–8,1898 | 1,1513–11,8690 |
| Önceden seçilen 58 / 0,26 / 5 | 1,0624 | 0,5462–3,2996 | 0,4625–4,7965 |

Hedef 0,95–1,05. İkinci taramada ilk üç grup üzerinde toplam ve eşya
nokta hedeflerine uyan 143 parametre bulundu. Gruplar arası en kötü
sapmaya göre seçilen 88 / 0,255 / 7, ayar grubunda birleşik 0,9507 ve
ayrılan dördüncü grupta 2,0755 ölçüldü. Aday doğrulamadan geçmedi.

Mevcut katılım kapılarıyla pozitif bir taban ve sıfır ya da daha yüksek
bonusun alt sınırı, geçerli savaş başına 1 binde Köz'dür. Aynı 4.000 eşlenmiş
bootstrap örneğinde yalnız bu alt sınırın %95 aralık üst ucu oyuncu
yörüngesinde 1,3166, ilerleme tohumunu birlikte tutan bloklarda 1,9150.
Daha büyük taban ve herhangi bir pozitif bonus, her çekilişin oranını
ancak artırır. Bu nedenle, ölçülen popülasyonda pozitif tam sayı tabanı
ve mevcut katılımı koruyarak yalnız bonus katsayılarını değiştirmek
kabul aralığını sağlayamıyor. Bu sonuç örneklenen popülasyonla sınırlı.

Sv65 Nadir +7/+5 için daha büyük ayrı geliştirici ölçümünde mevcut
katsayının %95 aralığı 1,1557–1,1705, 58 adayının 1,1545–1,1726.
İkisi de 1,15–1,30 içinde. Sv30 ve Sv50 aralıkları da bandın içinde.
58 adayının Köz birim kontrolleri 39/39. Aday katsayıları üretim dalına
alınmadı. B2-02 kapanış adayı toplam Köz nedeniyle açık.

## Ham kanıt

Dört `kanit/koz-toplam-parca-*.tar.gz` dosyasını aynı dizine aç.
Her parçanın SHA-256 listesi ayrı, tüm yayının SHA-256 listesi
`kanit/SHA256SUMS`. İlk denemedeki yakın ofsetler düzeltilirken ilk
uygun tohumun beş ekonomi kaydı hash denetimiyle taşındı. Geçiş kaydı
`kanit/koz-ekonomi-aktarim.json`. Ayrılan ilerleme tohumları
`991300001`, `993300001`, `995300001`, `997300001`. Baskın tohumu
tabanı `999300001`, bootstrap tohumu `999300002`. B0/B1 arşivleri aynı.

```sh
for part in 1 2 3 4; do (cd "$RAW" && sha256sum -c "MANIFEST-p$part.sha256"); done
python3 "$PROOF/koz-toplam-dogrula.py" "$RAW/ekonomi-disjoint" "$RAW/raid-disjoint"
python3 test/pve/b2_koz_aday.py trajectories "$RAW"/raid-disjoint/*/raw.jsonl --bonus-cap 58 --lo 0.26 --kap 5 --bootstrap-seed 999300002 --cohort-interval
PYTHONPATH=test/pve python3 "$PROOF/koz-toplam-taban-siniri.py" "$RAW"/raid-disjoint/*/raw.jsonl
```

`koz-toplam-ikinci-aday-taraci.py` üç geliştirme tohumu ile ayrılan
dördüncü grubun hesabını yeniden üretir. Girdi dizininde ham
`gear/raw.jsonl` için `koz-esya-992100001-ham.tar.gz` arşivini `gear`
altına aç. Komut `python3 "$PROOF/koz-toplam-ikinci-aday-taraci.py" . "$RAW"`.
