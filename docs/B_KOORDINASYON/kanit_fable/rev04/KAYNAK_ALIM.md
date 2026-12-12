# REV04 kaynak alımı (12.12.2026)

- Görev: `00_BASLA.md` (sha256 `c4a0b1ce…081c`, paket içi `SHA256SUMS.txt` 15/15 OK).
- Kaynaklar kullanıcı tarafından oturuma doğrudan yüklendi; Drive'dan indirme yapılmadı.
- Altı ZIP'in sha256 değerleri `02_KAYNAK_ZIP_LISTESI.csv` ile birebir: TABAN 1/2, 2/2; EK_URETIM 1/3, 2/3, 3/3; KAPANIS.
- Üç köke ayrı ayrı açıldı (TABAN, EK_URETIM, KAPANIS). `01_TUM_KAYNAK_DOSYA_SHA256.csv` içindeki 2.340 dosyanın tamamı tek tek doğrulandı: TABAN 693, EK_URETIM 1.413, KAPANIS 234; hatalı 0, eksik 0, listede olmayan dosya 0.
- Depo: `team-b/batu-devam`, başlangıçta yerel uç `eb1fa2c`; uzak uç `6478728` (yalnız `unity/` altında 8 commit, `oyun-son/` ve `tools/paket/` farkı yok) ileri sarılarak alındı.
- Dosya doğrulaması sanat/semantik/çalışma zamanı kabulü değildir.
