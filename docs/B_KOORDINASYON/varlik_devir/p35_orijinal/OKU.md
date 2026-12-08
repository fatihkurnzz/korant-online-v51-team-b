# Özgün P35 referansı — Drive gerekmez

Bu dizindeki P35_REF.part01…part14, özgün ZIP'in sırasıyla bölünmüş baytlarıdır; görseller yeniden kodlanmadı. Kaynak ZIP: KORANT_P35_108_ORIJINAL_1536x864_GEMINI_GORSEL.zip, 28.147.352 bayt, SHA-256 f14c9326b03c50e990853d1af9452ad2d114b7a6c833d355a2e17e1c8876c157. Yerel kaynak ZIP 108/108 dosya ve CRC temiz, 14 Git blob'u yerel parça karmalarıyla eşleşti. Depo içinden geri kurmak için kökte:

```sh
set -e
mkdir -p /tmp/korant-p35-ref
cat docs/B_KOORDINASYON/varlik_devir/p35_orijinal/P35_REF.part[0-9][0-9] > /tmp/korant-p35-ref/KORANT_P35_108_ORIJINAL_1536x864_GEMINI_GORSEL.zip
cd /tmp/korant-p35-ref
printf '%s  %s\n' f14c9326b03c50e990853d1af9452ad2d114b7a6c833d355a2e17e1c8876c157 KORANT_P35_108_ORIJINAL_1536x864_GEMINI_GORSEL.zip | sha256sum -c -
unzip -t KORANT_P35_108_ORIJINAL_1536x864_GEMINI_GORSEL.zip
unzip -q KORANT_P35_108_ORIJINAL_1536x864_GEMINI_GORSEL.zip
```

Referans kökü: /tmp/korant-p35-ref/03_P35_REFERANS_EKRANLAR_108. Diyar Haritası'nda yeni onaylı görsel üstün gelir. Bu arşiv docs altındadır, oyun yayın paketine girmez. V13/V14/V15 kaynakları zaten Batu dalına alındı; özgün ZIP arşivleri kullanıcı arşivinde hash/CRC ile yeniden teyit edildi, burada yinelenmedi. Eksik gerçek varlık çıkarsa ilgili kaynak paketi kullanıcıdan alınır; önce mevcut entegre kaynakları kullan. Eski küçültülmüş cift2 özgün referans yerine geçmez.

| Parça | Bayt | Git blob SHA |
|---|---:|---|
| P35_REF.part01 | 2097150 | 02ce69880de144a8fd90971d0b1d47d1e2781a16 |
| P35_REF.part02 | 2097150 | 734574535683c7d9b081da5a3882704189aed043 |
| P35_REF.part03 | 2097150 | 72952a626267ca6dc7423facfedeef10a03f4bf6 |
| P35_REF.part04 | 2097150 | 236db44110830e1ea11d609e93ac962060ec9959 |
| P35_REF.part05 | 2097150 | c27ca7b50a42629a10bdaf9522caade6a9271b20 |
| P35_REF.part06 | 2097150 | 6d5ab93f7d44c535a6f67eeb451a017130f1412e |
| P35_REF.part07 | 2097150 | 15920ad00454f61ff4d49218e1c692c77b2647a1 |
| P35_REF.part08 | 2097150 | a42dd3dee1e4e46a16c183065d1da33794f8fb46 |
| P35_REF.part09 | 2097150 | c9b0fae3b825ad581452b02670abba70cc393c22 |
| P35_REF.part10 | 2097150 | d2a1619f3ff46952b0fd0cd069c1f8a2ab3e486e |
| P35_REF.part11 | 2097150 | 0b084d091ec9a0da03d7a645c1d343bf1343d1c2 |
| P35_REF.part12 | 2097150 | 5df1ecdf74ae7cb4342aa76f012d296033c548de |
| P35_REF.part13 | 2097150 | cd5565447ecbef67a4b78f801120c78c65e61a5b |
| P35_REF.part14 | 884402 | 2a0e542c5eedf129df1d463866c82cc0cb814901 |
