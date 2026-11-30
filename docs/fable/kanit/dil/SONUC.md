# F-004 İngilizce yerelleştirme: sonuç (fable/en, 30 Kas)

## Sayılar

| Ölçüm (iki halk birleşik, `test/dil/suz.py`) | Önce | Sonra |
|---|---|---|
| EN kipinde görünen, Türkçe harf içeren benzersiz metin | 126 | 109 |
| Bunlardan gerçek kusur (çevrilmemiş ya da yarım çevrilmiş) | 28 (+1 Türkçe harfsiz bozuk metin: `Akçe +15 ·%`) | 0 |
| Kalan 109'un gerekçesi | — | 66 özel ad içeren çevrili metin · 35 yapay oyuncu adı · 4 yapay oyuncu sohbet satırı · 3 Başbuğ adayı sözü (oyuncu metni) · 1 yapay oyuncu adı geçen çevrili duyuru |

`dil.js` ham çıktısı (sancak / ocak): önce 109 / 107, sonra 93 / 86 Türkçe harfli metin. Bu sayı her koşuda biraz oynar: pazar,
duyuru ve sohbetteki yapay oyuncu içeriği rastgeledir. Kalan her metin ve gerekçesi: `test/dil/F004_KALAN.json`.

Ek ölçüm (kaba, ekranın kendisi değil): `oyun-son/js` + `shared` dizge sabitlerinden 4948 satırlık derlem. Değişikliklerden önce
2274, sonra 2000 satırın EN çıktısında Türkçe harf kalıyor; 282 satır iyileşti, 1 satır "kötüleşti" (bilerek: `Tepegöz` boss adı
artık Türkçe kalıyor, eskiden bot sohbetinde `Cyclops` yazıyordu). Bu, araç kapsamı dışında hâlâ çok çevrilmemiş metin (sunucu
hata iletileri, geç oyun ekranları, rehber metinleri) olduğunu gösterir: `derlem_karsilastirma.txt`.

## Komutlar

```bash
cd /home/claude/wt/en
python3 -m http.server 8771 -d oyun-son &
export NODE_PATH=/opt/npm-tools/node_modules PORT=8771
node test/tarayici/dil.js sancak docs/fable/kanit/dil/sonra_sancak.json   # önce: once_sancak.json (değişikliklerden önce)
node test/tarayici/dil.js ocak   docs/fable/kanit/dil/sonra_ocak.json
python3 test/dil/suz.py docs/fable/kanit/dil/sonra_sancak.json docs/fable/kanit/dil/sonra_ocak.json            # şüpheli: 0
python3 test/dil/suz.py docs/fable/kanit/dil/sonra_sancak.json docs/fable/kanit/dil/sonra_ocak.json --hepsi --json test/dil/F004_KALAN.json
python3 test/dil/suz.py docs/fable/kanit/dil/once_sancak.json docs/fable/kanit/dil/once_ocak.json              # şüpheli: 28
node test/dil/yetenek_en.mjs oyun-son --kontrol                                                                 # yetenek açıklamaları
python3 test/dil/derlem.py oyun-son > /tmp/derlem.txt && node test/dil/derlem_karsilastir.mjs /tmp/eski oyun-son /tmp/derlem.txt
bash test/calistir.sh
```

## Ne değişti (kök nedenler)

1. **Yetenek açıklamaları** (`Bekleme 1 turns`, `savunmanın %15'ini yok sayar`): `en-content.js` "yetenek-aciklama" bölümü
   `tools/i18n-compose.js` ile üretilmiş, araç depoda yok; yetenek değerleri değiştikçe 196 anahtarın 166'sı eskimişti.
   `test/dil/yetenek_en.mjs` describe()'ın İngilizce eşini kurar ve bölümü yeniden yazar: 186 açıklamanın 186'sı birebir
   (eski aracın çıktısıyla aynı kalan 30 satır bayt eşit). Eksik 6 durum adı (Kışkırtılmış, Can Artışı …) eklendi.
2. **Yanlış yerdeki sözlük**: `en-ui.js` sonuna eklenen ~97 arayüz kaydı (Han, Kalkanlar, Yemin Pazarı …) `EN_CODES` (sunucu hata
   kodları) içine düşmüştü, hiç kullanılmıyordu. `EN_EXTRA`'ya taşındı (EN_UI'deki aynı anahtar önce yüklendiği için kazanır).
3. **Çeviri motoru** (`js/i18n.js`, dar değişiklikler; derlem karşılaştırmasıyla denetlendi):
   - parça bölme parantez/tırnak içindeki ayraçtan bölmez (`(oransal; en çok +3 puan)`),
   - kendi yazısında ` · ` olmayan kalıbın ` · ` yutan eşleşmesi doğrudan kabul edilmez, parça çeviriyle yarışır
     (`Kilitli · Hücum ağacına…`, `Er · Onbaşı için 300 Şan`),
   - virgüllü parametrede "liste" okuması yalnız daha az Türkçe bırakıyorsa seçilir (Irk bonusu satırları),
   - düğüm ucundaki ayraç ayrı tutulur (`Akçe +%15 · ` → eskiden `Akçe +15 ·%`),
   - tekil|çoğul kaydı sayısız eşleşince ham `wave|waves` yazılmaz.
4. **Kaynakta tam cümle** (Türkçe anlam aynı): `ui-town.js` sistem postasının konusu kırpılmadan önce çevrilir, tarih ayı seçili
   dilde; `ui-nobet.js` iki kural satırı tek metin düğümü (kalın kısım genişledi: "Her 20 dakikada bir", "dalgaların %60'u").
5. **Sözlük**: tam cümle / kalıp anahtarları (posta, silah efekti, cihaz bildirimi, Ansiklopedi ırk satırları, Şan rütbesi = Glory,
   duyurular, zayıflık ipucu, Nöbet, renk adları, takı ön ekleri …); Destan'ın 8 bölümünün bütün metni (122 kayıt) ve ana görevin
   başlık/hedef/bölüm adları (68 kayıt) `en-content.js`'e. `Prenses Lira` artık `Princess Lira` (eski kayıt `Commander Ilgin`
   diyordu; karakterin adı Lira). `Tepegöz` her yerde Türkçe (boss adı).

## Açık kalanlar / notlar

- `dil.js` yalnız 1. seviye yeni karakterin açabildiği 72 ekranı tarar; geç oyun ekranları, savaş içi metinler ve sunucu hata
  iletileri bu ölçüme girmez (derlem ölçümü bunların önemli kısmının hâlâ Türkçe ya da yarım olduğunu gösteriyor).
- `kacan` listesinde (sözlükte hiç bulunmayan) bir `undefined` metni var: bir arayüz öğesi `undefined` yazıyor; kaynağı bulunmadı.
- Karakter oluşturmada ten rengi `Açık` ipucu (title) `On` diye çevriliyor (öznitelik bağlam kuralı yok); düzeltilmedi.
- Son sancak koşusunda `settings` penceresi 700 ms içinde açılmadı (66/72); tek başına koşuda açılıyor ve 3 metnin üçü de özel ad.
- `bash test/calistir.sh`: `KORANT_V11_PVP_DISPATCH` 170 sn zaman aşımıyla KALDI (makine yükü ~8, 2 çekirdek); aynı test tek
  başına `timeout 300` ile çıkış 0 (4 dk 57 sn). Diğer 18 satır GEÇTİ (Replay v11/v19 dahil, Sunucu+PostgreSQL dahil).
