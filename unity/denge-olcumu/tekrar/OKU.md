# Denge ölçümü, ikinci tur (26.12.2026)

Bütün ölçümler yeni tohumlarla (TO=600, ek koşular TO=1200) baştan koşuldu: 287.302 savaş. Ölçüm sırasında oyun ayarı değişmedi.

**Sonra Sv 20 altı düello kuralı (A64) kaldırıldı** (kullanıcı kararı). Sv 20 altındaki 51.256 düello aynı tohumlarla yeniden koşuldu ve `birlestir_kural.py` ile `ham` içine kondu; `ham.tar.xz` bugünkü hâldir. Sv 20 ve üstü değişmez: `duello kes` baştan sona yeniden koşuldu, birleşik dosyayla birebir aynı.
**Sonra silah, kalkan ve zırhın artı sınırı +10'dan +9'a indi** (kullanıcı kararı; takı +3). +10 kullanan her deney aynı tohumlarla yeniden koşuldu (`kontrol/arti_siniri/isler.txt`, artı `dnacc 0 1 6` ve `dnbirim 0 1 6`; 41.836 satır, kontroller dahil) ve `birlestir_arti9.py` ile `ham` içine kondu. +10 kullanmayan 1.344 + 5.376 kontrol düellosu ve aynı deneylerin +5 satırları birebir aynı çıktı.
Sonuç: `../../astra-devir/KORANT_ASTRA_DEVIR/08_DENGE_OLCUMU.md`.

- `isler.txt`, `ek_isler.txt`, `ek2_kuyruk.txt`: koşulan deneyler. `bir.sh` tek parçayı koşturur (4 parça).
- `olcum/`: ölçüm programı. Yetenek kayıtları `kayitlar.json`dan işlenir. Yollar o oturumun geçici klasörüne bakar; yeniden koşarken uyarlanır.
- `a.md` + `b.md` şablon, `yeni.py` (A tabloları) + `yeni_b.py` (B tabloları) + `kur.py` belgeyi üretir.
- `ham.tar.xz`: ham sonuçlar.
- `kontrol/`: `ham0` = önceki turun karakterleri, bugünkü kurallar (kural etkisini şanstan ayırmak için; `ayir.py`). `ham` = bugünkü kurallar ama İskelet Kemer ile Kurukafa Dizisi'ne geçici olarak eski +%50 saldırı verildi (`dog.py`). Bu yalnız ölçüm kopyasında yapıldı, oyunda değil.

Ders: Çetin, Yaman ve parti deneylerinde az karakterle ölçme. İlk turda sınıf başına 3, ikinci turun ilk koşusunda 6 karakter vardı ve sonuç o karakterlerin eşyasına bağlı çıktı. 30 karaktere çıkarıldı.

Karakter dökümü: `kontrol/Olc_dokum.cs` (`dokum` deneyi) her deney karakterinin giydiği eşyayı yazar; `dokum.py` ve `dokum2.py` okur, `bos.py` Yaman sonucunu boş yuva sayısına göre dizer. `kontrol/kemer_yamasi.py` kemer denemesinin yamasıdır; döküm kopyasında uygulanmadı.

`kontrol/sicrama/`: Sv 19→20 ve 62→63 sıçramalarının sebebini ayıran deney (yetenek, zırh, nitelik, çarpan ayrı ayrı). Yalnız ölçüm kopyasında, oyunda değişiklik yok.

`kontrol/sv20_kurali/`: kural kaldırılmadan önceki ham veri (`ham_kuralli`), aynı karakterlerle önce/sonra düellolar (`kk/ham`: `once_`, `sonra_` iyi normal; `eonce_`, `esonra_` eşsiz; `_duz` uzmanlık çifti çarpanı kapalı), ikinci hançer kuralı (A63, `z1040_factor`) kapatılmış deney (`kk2/ham`: `acik_`, `kapali_`). A63 yalnız deney kopyasında kapatıldı, oyunda duruyor. `metin_kural.py` eski şablonu (`a_kuralli.md`, `b_kuralli.md`, git geçmişinde) bugünkü `a.md` ve `b.md`ye çevirir.

`kontrol/arti_siniri/`: sınır +10'ken ölçülen ham veri (`ham_arti10`), iş listesi ve ölçüm programı. `metin_arti9.py`, `metin_kural.py`den sonra çalışır; yorumları `yorum/`dan alır.

`dort/`: 4'e 4 takım savaşının yeniden ölçümü. `Akil.cs` = ölçüm için yazılan akıllı oyuncu (her yeteneği her hedefte savaşın kopyasında 6 kez dener), `Takim.cs` = takım kurma, kurulum ve deneyler (`tana` asıl ölçüm; `CARPSIZ=1` gizli takım çarpanını yalnız ölçüm kopyasında kapatır), `aday/secim_*.txt` = kullanılan yetenek seçimleri, `ham.tar.xz` = ham veri: `ana` (16.000 savaş), `duy` (oyun tarzı, otomatik yetenek, zayıf takı), `cs` (ilk çarpansız deneme). Kullanıcı isteğiyle sonra hepsi çarpansız koşuldu ve raporun asıl tabloları bunlardan: `c0` (16.000 savaş, `ana` ile aynı takımlar ve tohumlar), `d0` (oyun tarzı, otomatik yetenek, zayıf takı), `duz` (düello, uzmanlık çifti çarpanı kapalı: `DUZ=1`; okuyan `duello_duz.py`). Okuyan betikler: `dort.py`, `dort_sinif.py`, `dort_rapor.py`; rapora `metin_dort.py` yerleştirir (`metin_arti9.py`den sonra). Eski 4'e 4 verisi (`ham/dngrup*`) kullanılmıyor: sekiz karakterden yalnız birini hesap yapan oyuncu oynatıyordu. Betiklerdeki yollar ölçüm makinesine göredir. Oyunun kodu değişmedi.
