# B3 ekran puanlama görevi (Korant Online, mobil RPG)

Sen bağımsız bir görsel denetçisin. Yalnız OKU ve PUANLA; depoda hiçbir dosyayı değiştirme, oyun çalıştırma, yayın yapma.

## Girdi
- Görev listen: `/tmp/claude-0/s/333146627877/scratchpad/b3/puan/gorev_<N>.json` (ekran adları, ör. `Buyuk_Ors_Elentha`).
- Her ad için çift görüntü: `/tmp/claude-0/s/333146627877/scratchpad/b3/cift2/<ad>.jpg` — ÜSTTE P35 hedef referansı (tasarım hedefi), ALTTA gerçek oyun çekimi (880×406 mantıksal).
- Küçük ekran çekimi: `/tmp/claude-0/s/333146627877/scratchpad/b3/cek2/<Ekran>_<sancak|ocak>_667x375.jpg` (Elentha=sancak, Kragmir=ocak; `Ortak_*` için `Ortak_<...>_sancak_667x375.jpg`). Kırpılma/çakışma/küçük hedef denetimi için buna da bak.
- Read aracıyla görüntüleri gerçekten aç; tahmin yürütme. Hepsini tek tek incele.

## Rubrik (aynen uygula)
100 başlangıç = Yerleşim 35 + Sahne 20 + Malzeme 20 + Tipografi 15 + Halk 10. Her alt toplam en az 0. Her bulgu birincil kategoride bir kez düşülür.
- Yerleşim: referans hiyerarşisinden işlevi etkileyen sapma -10; belirgin hizalama/boşluk hatası -5; küçük tutarsızlık -2
- Sahne: özgün sahne/kompozisyonla ciddi uyumsuzluk -10; belirgin ölçek/kadraj/ışık uyumsuzluğu -5; küçük -2
- Malzeme: ortak kit yerine uyumsuz çerçeve/yapıştırma hissi -8; belirgin alfa/doku/kenar kusuru -5; küçük -2
- Tipografi: okunurluk/hiyerarşi ciddi -8; belirgin font/kontrast/boşluk farkı -5; küçük -2
- Halk: belirgin halk rengi/arması/kimliği uyumsuzluğu -5; küçük -2 (Elentha = mavi/altın insan krallığı; Kragmir = kızıl/demir, YEŞİL tenli ork)
- Zorunlu ret (puandan bağımsız): kapsam içi eylemde 44px altı dokunma hedefi; kritik kırpılma/çakışma (metin/düğme kesik, pencere HUD ile üst üste, öğeler taşmış); yanlış oyun durumu (ekran istenen ekran değil, boş/yükleniyor/hata); özgün ad/korunmuş kimlik ihlali.
- Önemli: referanstaki SAYISAL veriler/uydurma içerik (eşya adı, sayı) ile oyunun gerçek verisi farklı olabilir; bu kusur DEĞİL (gerçek oyun verisi korunur). Referansla kıyas: düzen hiyerarşisi, sahne, malzeme/çerçeve kalitesi, tipografi, halk kimliği.
- Dürüst ve sıkı puanla; şişirme. Emin değilsen düşük yöne yuvarla. 85 altı ret, hedef 90+.

## Her kusur için tür
- `grafik`: yalnız YENİ çizilmiş özel grafik (sahne resmi, çerçeve/panel dokusu, ikon, portre, amblem vb.) ile giderilebilir; mevcut varlık yetersiz/eksik.
- `yerlesim`: CSS/DOM/kod ile giderilebilir (konum, boyut, hizalama, taşma, çakışma, katman, yazı boyutu/kontrast, eksik öğe yerleşimi, yanlış durum).
`grafik` türü her kusur için ne istendiğini somut yaz: istenen grafik, kullanım amacı, tahmini boyut/oran, şeffaflık gerekir mi, halka özel mi ortak mı.

## Çıktı
`/tmp/claude-0/s/333146627877/scratchpad/b3/puan/sonuc2_<N>.json` dosyasına şu biçimde JSON dizi yaz (Write aracı; geçerli JSON, Türkçe):
```
[{"ad":"Buyuk_Ors_Elentha","puan":78,"alt":{"yerlesim":27,"sahne":15,"malzeme":15,"tipografi":13,"halk":8},
  "zorunlu_ret":["pencere üst çerçevesi HUD ile çakışıyor"],
  "kusurlar":[{"tur":"yerlesim","kategori":"yerlesim","dusum":5,"aciklama":"...","oneri":"..."},
              {"tur":"grafik","kategori":"sahne","dusum":10,"aciklama":"...","istenen_grafik":"...","boyut":"2340x1080 16:9 opak","halk":"Elentha"}],
  "ozet":"tek cümle gerekçe","durum_dogru":true}]
```
`zorunlu_ret` boşsa `[]`. Listendeki HER ad için bir kayıt olmalı. Son mesajında yalnız: kaç ekran puanladığın, ortalama puan, en düşük 5 ekran ve tekrarlayan (çok ekranda görülen) ortak kusurların kısa listesi.

## İkinci tur notları (bağlayıcı)
- Bu İKİNCİ TUR puanlamasıdır; ilk tur sonuç dosyalarını (sonuc_*.json, tur1.json) AÇMA, önceki puanlardan bağımsız puanla.
- Pencere açıkken ana ekran HUD'unun gizlenmesi bilinçli tasarım kararıdır (406 px yükseklikte pencere–HUD çakışmasını önlemek için): zorunlu ret değildir; referans farkı olarak en çok bir kez küçük yerleşim düşümü (-2) yazılabilir.
- Pencere sekmelerinin solda dikey olması kullanıcı kararıdır; içerik sığıyorsa düşüm yazma.
- `Karakter_Ustalik_*`: "Ustalık" sekmesi ürün kuralıyla kapalıdır; çekim Karakter sekmesidir. `durum_dogru:false` yaz ve nedenini belirt.
- Oyunda bulunmayan mekanik/veri (referanstaki uydurma sekme, düğme, sayı) eksikliği kusur değildir; yalnız gerçekten var olan içeriğin sunumunu puanla.
- 44 px altı dokunma hedefi iddiasında görünür boyutu piksel olarak yaz; emin değilsen "doğrulanmalı" de ve zorunlu rete YAZMA (ayrı `kusurlar` kaydı olarak yaz).
