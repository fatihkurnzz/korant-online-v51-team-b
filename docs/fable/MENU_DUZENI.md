# Menü düzeni (derli toplu pencereler)

Kullanıcı isteği: "Menüleri derli toplu yap, gereksiz tam ekran menü kullanma."

**Mekanizma (tek yer):** `oyun-son/js/ui-core.js` içindeki `DERLI` başlık tablosu pencereye `derli` sınıfı verir;
ölçü ve konum `oyun-son/css/p33-kabul.css` sonundaki tek bloktadır. Pencere üst HUD şeridinin altında ortalanır, karartma
hafiftir (sahne ve şerit görünür), karartma tıklamayı yakalar (arkadaki HUD'a dokunulmaz), dışarı dokununca ve Esc ile kapanır.

**Ölçü:** 880×406'da yaklaşık %76 × %84; büyük ekranda en çok ~1000 × 640; 667×375'te okunurluk için %93 genişlik ve şeridin
altındaki bütün yükseklik (620 × 331).

**Modala çevrilenler (19):** Posta, Arkadaşlar, Bildirimler, Duyurular, Takvim, Sıralama, Ayarlar, Sohbet, Premium, Kader Çarkı,
Yakut Al, Meydan Sezonu, Taş Yemini, Başarımlar, Ansiklopedi, Destan, Kristal Nöbeti, Sorun / Teknik Destek, Tüccar.

**Tam ekran kalanlar ve gerekçe:** Karakter / Çanta / Yetenek ağacı, Diyar Haritası, pazar ve mağaza ızgaraları, iç mekân
sahneleri (Ahır, Han, Örs, Otağ), savaş ekranları, Kapı / Meydan, karakter oluşturma ve seçme — içerik yoğun ya da referansta da geniş.

**Kanıt:** `kanit/menu/l1…l6.jpg` (iki halk, 667 / 880 / 1180 / 1440 levhaları), `l667s.jpg`, `dv_*.log` (davranış denetimi:
çerçeve ölçüsü, kapatma düğmesi ≥34 px görünür, dışarı tıklama ve Esc ile kapanma, arkadaki HUD'a tıklama karartmada kalıyor).

**Sınır:** Bu işi yürüten alt görev kullanıcı tarafından durdurulduğunda kaynak değişikliği ve ölçümler tamamdı, yazılı raporu
yoktu. Bu belgeyi Fable kanıt dosyalarından derledi; levhalardan `l1.jpg` Fable tarafından gözle incelendi (Posta, Arkadaşlar,
Bildirimler, Duyurular; dört boyut). Öbür levhalar ve Kragmir tarafı alt görevin çekimleridir, Fable tek tek bakmadı.
