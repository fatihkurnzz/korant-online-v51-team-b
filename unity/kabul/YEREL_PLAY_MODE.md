# Korant V51 yerel oyun kontrolü

Unity 6000.0.47f1 ile ayrı bir test kopyası ve boş bir test profili kullanın. Bu akış yerel kayıt oluşturur. Mevcut oyuncu kayıtlarını silmeyin. Öğreticiyi atlama seçimi o karakter için kalıcıdır.

## Kurulum

1. Depo kökünden `node unity/tools/js_esitle.mjs --denetle` çalıştırın. Ardından `node unity/tools/karakter_sahnesi.mjs` ve `node unity/tools/varlik_cikar.mjs --unity-ses` ile yerel varlıkları hazırlayın. `node unity/tools/karakter_sahnesi.mjs --denetle` ile kontrol edin.
2. `unity/KorantKesit` projesini açın. Kopyada `unity/tools` ve `unity/kabul/savas` dizinlerini de aynı göreli konumda tutun. Savaş kurucusu `savas_jetonlari.json`, `savas_duzeni.json` ve `ortak.js` dosyalarını kullanır.
3. İlk boş sahnede kaynaklar hazırsa kurulum başlar. Gerekirse **Korant → Yerel karakter sahnesini kur** komutunu çalıştırın. URP, TMP, simgeler, savaş arayüzü ve iki eksik sahne hazırlanır. EditorBuildSettings içinde Yerel ve YerelSavas ilk iki sırada etkin olmalıdır.
4. Önceden oluşturulmuş sahneler korunur. Yeni kaynak bağlantılarını denemek için ayrı bir temiz kopya kullanın. YerelSavas içinde arena ve yönetmen savaş ayarlarına, yönetmen ayrıca sınıf görsel haritasına bağlı olmalıdır. Demo kipi kapalı olmalıdır.

## Oynanış

- **Yerel** sahnesini açıp Play'e basın. İki halk, dört sınıf ve iki cinsiyetin 16 birleşiminde seçili düğmeleri ve önizlemeyi kontrol edin.
- Elentha büyücüsü oluşturun. Devam ile Kemikli Koru'ya girin. Dört konuşmayı ilerletin. YerelSavas ek sahne olarak açılmalı ve savaş oyuncu seçimi beklemelidir. Otomatiği açın. Sonuç ve ödülleri kontrol edin. Geri dönün, konuşmayı tamamlayın. Başkentte yalnız Yerel sahnesi açık kalmalıdır.
- Play Mode'u kapatıp aynı test profiliyle açın. Devam sonrası karakter, seviye, envanter ve görev durumunu karşılaştırın.
- İkinci boş test profilinde Kragmir Şamanı oluşturun. **Atla → Evet, atla** ile ödül ekranını ve şehir açılışını kontrol edin.

## Hata ayrımı

“Dünya dosyaları okunamadı” görülürse `Assets/StreamingAssets/js/liste.json` içeriğini Unity çalışma zamanında `Korant.Motor.SavasMotoru.ListeyiCoz` ile sınayın. Jint ve Acornima, `System.Runtime.CompilerServices.Unsafe` 6.0.0 sürümüne başvurur. Gerekli netstandard2.0 DLL'i `Assets/Plugins/Jint` içindedir. Kaynak, karma ve lisans `unity/Lisanslar` dizinindedir.

EditMode testleri, Play Mode, görsel inceleme ve fiziksel Android cihaz testi ayrı ayrı kaydedilmelidir.
