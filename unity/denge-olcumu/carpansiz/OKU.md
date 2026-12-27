# Gizli çarpanlar kapalıyken ölçüm

Sonuç: `CARPANSIZ_TESTLER.md`. Oyunun kendisi değiştirilmedi; motorun ayrı bir kopyasında ölçüldü.

- `yama.py`: oyunun C# kural kopyasına `CY` anahtarını koyar. `CY` boş: bugünkü oyun. `CY=sinif`: sınıf ve uzmanlık çarpanları kapalı. `CY=hepsi`: yaratık ayarı da kapalı.
- `Carpan.cs`: hangi çarpanın kapandığı. `Denet.cs`: kapandığını sınayan denetim. `Kip.cs`: etkinlikler. `DKit.cs`: çarpansız düelloya göre yetenek seçimi (sonucu `dkit.txt`).
- `isler.txt`, `kuyruk2.txt`, `kuyruk3.txt`: koşulan işler. `bir.sh`, `bir2.sh`, `sira3.sh`: koşturucular.
- `ham.tar.xz`: bütün savaş kayıtları (`ham_hepsi`, `ham_sinif`, `ham2`). Bugünkü oyunun karşılığı `../tekrar/ham.tar.xz` ve `../tekrar/dort/ham.tar.xz` içinde.
- `tek_tek/`: tek ayarın geri açıldığı deneme ve PvE'deki gizli sınıf gücü (`pay.txt`).
- `rapor.py`, `rtab.py`, `tablo.py`, `bolumler/`: raporu ve tabloları ham kayıttan üretir.

Betiklerdeki klasör yolları ölçümün yapıldığı makineye aittir; başka yerde koşarken değiştirilmeli.
