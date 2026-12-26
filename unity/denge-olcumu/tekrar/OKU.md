# Denge ölçümü, ikinci tur (26.12.2026)

Bütün ölçümler yeni tohumlarla (TO=600, ek koşular TO=1200) baştan koşuldu: 287.302 savaş. Oyun ayarı değişmedi.
Sonuç: `../../astra-devir/KORANT_ASTRA_DEVIR/08_DENGE_OLCUMU.md`.

- `isler.txt`, `ek_isler.txt`, `ek2_kuyruk.txt`: koşulan deneyler. `bir.sh` tek parçayı koşturur (4 parça).
- `olcum/`: ölçüm programı. Yetenek kayıtları `kayitlar.json`dan işlenir. Yollar o oturumun geçici klasörüne bakar; yeniden koşarken uyarlanır.
- `a.md` + `b.md` şablon, `yeni.py` (A tabloları) + `yeni_b.py` (B tabloları) + `kur.py` belgeyi üretir.
- `ham.tar.xz`: ham sonuçlar.
- `kontrol/`: `ham0` = önceki turun karakterleri, bugünkü kurallar (kural etkisini şanstan ayırmak için; `ayir.py`). `ham` = bugünkü kurallar ama İskelet Kemer ile Kurukafa Dizisi'ne geçici olarak eski +%50 saldırı verildi (`dog.py`). Bu yalnız ölçüm kopyasında yapıldı, oyunda değil.

Ders: Çetin, Yaman ve parti deneylerinde az karakterle ölçme. İlk turda sınıf başına 3, ikinci turun ilk koşusunda 6 karakter vardı ve sonuç o karakterlerin eşyasına bağlı çıktı. 30 karaktere çıkarıldı.

Karakter dökümü: `kontrol/Olc_dokum.cs` (`dokum` deneyi) her deney karakterinin giydiği eşyayı yazar; `dokum.py` ve `dokum2.py` okur, `bos.py` Yaman sonucunu boş yuva sayısına göre dizer. `kontrol/kemer_yamasi.py` kemer denemesinin yamasıdır; döküm kopyasında uygulanmadı.

`kontrol/sicrama/`: Sv 19→20 ve 62→63 sıçramalarının sebebini ayıran deney (yetenek, zırh, nitelik, çarpan ayrı ayrı). Yalnız ölçüm kopyasında, oyunda değişiklik yok.
