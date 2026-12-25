# Yetenek düzenlemesi: kaldığımız yer (25 Aralık 2026)

**Düzenleme sayfası:** https://claude.ai/artifact/JKEFDjb29CA84o7S69B9eJ (Yetenek Ağaçları, yalnız sahibine açık). Sayfada yapılan her değişiklik kendiliğinden kaydolur.
`duzenlemeler.json` o anki 15 kaydın kopyasıdır; sayfadaki daha yeniyse sayfa geçerlidir.

## Klasör
- `sayfa/` düzenleme sayfasının kaynağı.
- `duzenlemeler.json` kullanıcının sayfada yaptığı yetenek değişiklikleri (koleksiyon `beceriler`; `sil:true` = silinecek).
- `oyun/degisiklik.patch` Unity projesine işlenen 17 dosyalık değişiklik. Taban: Korant 1.4.0 (15), Unity Cloud `/main/devam-22aralik`, sürüm 69. Proje kökünde `patch -p1 --binary -i degisiklik.patch`.
- `oyun/degisen_dosyalar.tar.xz` aynı 17 dosyanın son hâli; `oyun/dosyalar.json` önceki ve sonraki SHA-256 değerleri.
- `arac/` döküm, savaş ölçümü ve sayfa denetimi. Geçici klasör yolları içerir, yeni ortamda düzeltilir.

## Oyuna işlenenler
1. Savaşçıda 1 STR = Silah AP × 0,03156 saldırı. Dağıtılan STR, eşyadaki STR ve Güç Artışı için geçerli. Öteki sınıflarda değişiklik yok.
2. Taşkın Öfke: azami mananın %50'si karşılığında azami canın %25'i kadar şifa, kendine.
3. Yeni mana ayarı `mpPct`: bedel azami mananın yüzdesi olur.
4. Yeni durum `apUp` Saldırı Artışı: toplam AP +%20 (yüzdesi yazılabilir). SADECE fiziksel saldırı; büyüye ve silahın element hasarına işlemez.

## Henüz oyuna işlenmeyenler
`duzenlemeler.json` içindeki yetenek değişiklikleri (Taşkın Öfke dışında). Kullanıcı "bitti" deyince sayfadan son hâli okunur, hepsi birlikte işlenir ve tek pakette çıkar. O zamana kadar ara paket yapılmaz.

## Sırada
1. "bitti" gelince kayıtları oku, oyuna işle. Yeni yetenekler (`yeni_…`) ve silinenler için ağaç, simge, eski karakterlerdeki kayıtlı yetenek yuvaları denetlenir.
2. Savaş ve arayüz testleri, Unity derlemesi (bu değişikliklerden sonra derleme henüz yapılmadı), sonra tek paket.
3. Denge ayarı kullanıcının kararı; kendiliğinden değiştirilmez.

Son test: savaş 118 geçti, arayüz 280 geçti, 6 atlandı.
