# 1'den 65'e oynanış koşuları

**En yeni rapor: `1den65e_takvim.md`** (aynı metin `.html`, 30 Aralık 2026). Bölümlerin seviyeye yayılması, 65’ten sonra Ustalık; önce ve sonra yan yana. Ham veri `ham_takvim.tar.xz` (`son-birik`, `son-iki`, `son-bir` 8’er karakter; `bir28` 65’ten sonra 28 gün; `A-birik` ve `B-birik` iki takvim denemesi), araçlar `arac/takvim/`. “Önce” sütunu `ham_premiumsuz.tar.xz` ve `ham_kesif8.tar.xz` içindeki karakterlerden gelir.

**Bir önceki rapor: `1den65e_premiumsuz.md`** (aynı metin `.html`, 30 Aralık 2026). Premium’suz karakterler: günde 4 giriş, 2×20 dakika ve 1×20 dakika oynayanlar; Premium’lu karşılaştırma. Ham veri `ham_premiumsuz.tar.xz` (`iki` 16, `bir` 16, `prem4` 16, `prem1` 8 karakter), araçlar `arac/premiumsuz/` (`arac/kesif8/` üstüne kurulur). Günde 4 girenler `ham_kesif8.tar.xz` içindeki `birik` karakterleridir.

**Bir önceki rapor: `1den65e_kesif8.md`** (aynı metin `.html`, 30 Aralık 2026). Keşif günde en çok 8 saat kuralıyla, bir önceki koşunun aynısı; eski ve yeni kural yan yana. Ham veri `ham_kesif8.tar.xz` (`birik` 32, `hic` 16, `serbest` 16 karakter), araçlar `arac/kesif8/` (`arac/biriktir/` üstüne kurulur).

**Bir önceki rapor, eski keşif kuralıyla: `1den65e_biriktir.md`** (aynı metin `.html`, 29 Aralık 2026 akşamı). Oyunun bugünkü kodu, 70 yetenek kaydı dahil. Sv 50'ye kadar yükseltme ve alışveriş yok, sonra düşük riskli ve en çok +7, her arada keşif, 65'ten sonra Çetin ve Yaman. Ham veri `ham_biriktir.tar.xz` (`birik`: istenen 32 karakter, `hic`: hiç yükseltmeyen 16, `serbest`: baştan yükselten 16). Araçlar `arac/biriktir/`: `kur_b.sh` ölçüm kopyasını kurar, `kos_b.sh` karakter koşturur, `yaz_b.py` raporu üretir; `oyuncu/` koşuda kullanılan yapay oyuncunun yamalanmış hâli. Kural bekçisi Sv 50 altında yükseltmeyi ve +7 üstünü görürse koşuyu durdurur.

**Daha önceki rapor: `1den65e_son_hal.md`** (aynı metin `.html`, 29 Aralık 2026). Oyunun bugünkü kodu: 15 seti yayılı, 17 silah 100 kat nadir, ara mızrak yok. 32 karakter, evcil hayvansız. Ham veri `ham_son_hal.tar.xz`, araçlar `arac/oneriler/`.

**Sur Bekçisi’nin yeni saldırısı ve günlük oynama süresi: `omuz_darbesi.md`** (29 Aralık 2026). Ham veri `ham_omuz_darbesi.tar` (`o15`, `o18`, `o20`, `o22`: güç denemeleri; `omuz`: × 1,8 ile Sv 65’e kadar; `tek`: ara vermeden oynayan dört karakter), araçlar `arac/omuz-darbesi/` (`dogrudan.txt`: elle hedef denemesi). Yetenek kayıtlarında artık Omuz Darbesi de var; onsuz ölçmek için `KAYITYOL` ile `kayitlar_69.json` verilir.

**Bu iki kararın denemeleri: `1den65e_oneriler.md`** (28 Aralık) ve `ham_sur_bekcisi.tar` (29 Aralık).

**Bir önceki ilerleme raporu: `1den65e_gorev_setleri.md`** (aynı metin `.html`, 28 Aralık 2026). 32 setli ve 32 setsiz karakter, sekiz ara silah ve görev setleri oyundayken, evcil hayvansız, düşük riskli Örs. Savaş ve etkinlik denemesi içermez.

- Ham veri: `ham_gorev_setleri.tar.xz` (`setli/`, `setsiz/`). Araçlar: `arac/gorev-setleri/` (yapay oyuncu `Politika.cs`, `Oyn.cs`, `Cekirdek.cs`; tablolar `coz.py`, `sinif.py`, `tablo_gs.py`; rapor `rapor_gs.py`, `html_gs.py`). Yollar o oturumun geçici klasörüne bakar.

**Savaş ve etkinlik raporu: `1den65e_ve_savaslar.md`** (aynı metin `.html`, 28 Aralık 2026). Görev setlerinden önceki oyunu ölçer. 64 karakter (8 uzmanlık × 8), evcil hayvansız, köz yalnız gerçek parayla kuralıyla. Karakterler sonra PvE, 1'e 1, grup savaşı ve etkinliklere sokuldu. Oyunda hiçbir ayar değişmedi.

- `arac/Politika.cs`, `arac/Oyn.cs`, `arac/Cekirdek.cs`: oyunun kendi kurallarıyla oynayan yapay oyuncu. 69 yetenek kaydı uygulanmış sayılır. `arac/Etk.cs`: oynanmış karakterlerle savaş ve etkinlikler.
- `arac/ayrinti8.py`, `tablo8.py`, `an_tab8.py`, `an_ek8.py`, `koz_oz8.py`, `rapor8.py`, `rapor8.taslak.md`: güncel raporun tabloları ve metni. Yollar o oturumun geçici klasörüne bakar.
- `arac/hayvan_bekcisi.diff`: ölçüm kopyasında evcil hayvan görülürse koşuyu durduran ek (oyunda yok).
- Güncel raporun ham verisi ve kuyruk betikleri: `../alti-saat/`.

Eski koşular, karşılaştırma için:

- `ham_28aralik.tar.xz`: aynı günün önceki denemesi, 16 karakter, **evcil hayvanlı**. Kullanıcı isteğiyle yerini hayvansız koşu aldı.
- `1den65e_yeni_ors.md`: 27 Aralık, 24 karakter, eski bedava köz kuralı, evcil hayvanlı. Ham verisi `ham.tar.xz`; araçları `is2.sh`, `is3.sh`, `isler2.txt`, `tablo.py`, `rapor.py`, `yeni_*.py`.
- `ors_zar_olcumu.txt`: Örs şansının ayrı ölçümü (80.000 deneme): közlü +6 %69,5, közlü +7 %39,5, közsüz +6 %60,1, közsüz +7 %30,4.
