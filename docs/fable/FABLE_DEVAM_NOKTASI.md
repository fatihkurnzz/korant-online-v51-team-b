# Devam noktası
- Son çalışan commit: bu dosyayı içeren commit (kod: `65d8f81`). Son başarılı test: `bash test/calistir.sh tarayici` 25/25.
- Geri dönüş noktaları: `c3ed1c3` (V82, tablosuz), `ff2cf91` (tablo, eski botlar).
- Sonraki görev: (1) 54 seviye bağımsız R28+R29 taraması — `test/denge`, `tools/denge/meydan_kalibre.mjs OLCUM=1`;
  (2) Sur Bekçisi için özgün R28 fikstüründeki düşüklüğün nedeni (default eşya planı + saldırı statı uyumsuzluğu şüphesi);
  (3) kurulum baskınlığı tasarımı; (4) B-07.
- Kalibrasyonu yenileme: `META=1 LEVEL=L N=10 ITER=5 ROUND=3 NT=3 OFF=<yeni tohum> node tools/denge/meydan_kalibre.mjs oyun-son`
  (çalışma dizini `test/denge`), sonra `python3 tools/denge/tablo_yaz.py <çıktı dizini> oyun-son/shared/meydan-denge.js`
  ve `bots.js` içindeki `DUEL_PICKS` satırının `kalibrasyon_secimler.json` ile eşlenmesi. Kullanılmış tohum aralıkları:
  200–339 milyon (araştırma/kalibrasyon), 900–960 milyon (kabul).
