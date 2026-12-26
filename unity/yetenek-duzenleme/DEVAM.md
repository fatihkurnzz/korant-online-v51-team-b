# Yetenek düzenlemesi: kaldığımız yer (26 Aralık 2026)

**Düzenleme sayfası:** https://claude.ai/artifact/JKEFDjb29CA84o7S69B9eJ (Yetenek Ağaçları, yalnız sahibine açık). Sayfada yapılan her değişiklik kendiliğinden kaydolur.
`duzenlemeler.json` o anki 36 kaydın kopyasıdır; sayfadaki daha yeniyse sayfa geçerlidir.

## Klasör
- `sayfa/` düzenleme sayfasının kaynağı.
- `duzenlemeler.json` kullanıcının sayfada yaptığı yetenek değişiklikleri (koleksiyon `beceriler`; `sil:true` = silinecek).
- `oyun/degisiklik.patch` Unity projesine işlenen 34 dosyalık değişiklik. Taban: Korant 1.4.0 (15), Unity Cloud `/main/devam-22aralik`, sürüm 69. Proje kökünde `git apply degisiklik.patch` (resimler de içinde).
- `oyun/degisen_dosyalar.tar.xz` aynı 34 dosyanın son hâli; `oyun/dosyalar.json` önceki ve sonraki SHA-256 değerleri.
- `arac/` döküm, savaş ölçümü ve sayfa denetimi. Geçici klasör yolları içerir, yeni ortamda düzeltilir.

## Oyuna işlenenler
1. Savaşçıda 1 STR = Silah AP × 0,03156 saldırı. Dağıtılan STR, eşyadaki STR ve Güç Artışı için geçerli. Öteki sınıflarda değişiklik yok.
2. Taşkın Öfke: azami mananın %50'si karşılığında azami canın %25'i kadar şifa, kendine.
3. Yeni mana ayarı `mpPct`: bedel azami mananın yüzdesi olur.
4. Yeni durum `apUp` Saldırı Artışı: toplam AP +%20 (yüzdesi yazılabilir). SADECE fiziksel saldırı; büyüye ve silahın element hasarına işlemez.
5. Yeni durum `blind` Körlük: tek hedefli yetenek, seçilen hariç aynı taraftan rastgele birine gider; başka kimse yoksa seçilene. Süre turla değil, kullanılan yetenekle azalır. Sıra kör oyuncudayken ekranda pus ve "Kör oldun" yazısı çıkar. Henüz hiçbir yeteneğe bağlanmadı.
6. Yeni durumlar `invis` Görünmezlik ve `see` Görüş. Görünmez kişi rakibin tek hedefli yeteneğine seçilemez; topluca ve rastgele vuran yetenek değer. Rakiplerin hepsi görünmezse tek hedefli yetenek boşa gider. Rakibe yetenek kullanınca görünmezlik biter. Ekranda görünmez düşman çizilmez; Görüş varsa ve kendi tarafında yarı saydamdır.
7. Kurt Gözü (`iz7`): Keskinlik 2 tur (kendine) ve Görüş 2 tur (bütün takıma).
8. Buz Oku (`yay8`) artık Yıldırım Oku: saldırı × 1,4 yıldırım, %30 şansla 1 tur Sersemleme (kilit), yavaşlatma kalktı. Simge `nisanci_um1` simgesinin aynısı.
9. Saklanma (`iz1`) 1 tur, Görünmezlik (`iz9`) 2 tur `invis` verir; eski etkileri (Sakınma, Güçlenme) duruyor.
10. Sıyrılma (`iz3`): hasar azaltma yerine %5 kaçınma. Yeni pasif bonus `dodge`; eşyadaki kaçınmayla toplanır, yalnız fiziksel vuruşta işler.

## Henüz oyuna işlenmeyenler
`duzenlemeler.json` içindeki yetenek değişiklikleri (Taşkın Öfke, Kurt Gözü, Yıldırım Oku, Saklanma, Görünmezlik ve Sıyrılma dışında). Kullanıcı "bitti" deyince sayfadan son hâli okunur, hepsi birlikte işlenir ve tek pakette çıkar. O zamana kadar ara paket yapılmaz.

## Sırada
1. "bitti" gelince kayıtları oku, oyuna işle. Yeni yetenekler (`yeni_…`) ve silinenler için ağaç, simge, eski karakterlerdeki kayıtlı yetenek yuvaları denetlenir.
2. Savaş ve arayüz testleri, Unity paketi (kod derlemesi temiz, paket henüz alınmadı; düzenleyicinin lisansı yeniden açılmalı), sonra tek paket.
3. Denge ayarı kullanıcının kararı; kendiliğinden değiştirilmez.

Son test: savaş 118 geçti, arayüz 280 geçti, 6 atlandı.
