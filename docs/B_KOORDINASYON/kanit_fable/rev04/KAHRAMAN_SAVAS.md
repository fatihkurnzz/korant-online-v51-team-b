# REV04 — Kahraman savaş birimi (12 kimlik): savaş içi görsel geçişi (12.12.2026)

Kapsam: Suikastçı, Büyücü, Şifacı × iki halk × iki cinsiyet (12 kimlik) savaşta da karakter ekranındaki AYNI REV04 tam boyunu kullanır.
4 Savaşçı eski poz setinde kalır (kılıç+kalkan kararı). Yalnız çizim katmanı; `shared/`, `index.html`, `pk-*` değişmedi; mekanik aynı.
Deneme: paketsiz `kaynak.html` (kendi sunucum, port 8803), Chromium (Playwright, swiftshader), dpr 1. `tools/paket/paketle.mjs` çalıştırılmadı.

## 1. Çözüm

- Yeni paket/dosya/türev YOK: savaş `img/r4/kahraman.bin` içindeki `kahraman:<halk>.<sınıf>.<cinsiyet>` (512×768) parçasını kullanır
  (paket 1.347.292 bayt, değişmedi; yayın dosya sayısı değişmedi).
- `js/savas-birim2d.js`: `KOLCU` (kimlik başına dönüşüm tablosu), `r4KahSpec`, `r4KahSavas`; `cozum()` kahramana `kim` alanı ekler;
  `Birim2D` kahramanda da REV04 tek duruş yolunu çalıştırır. Poz motoru ve `b2d-*` paketleri yerinde (geri dönüş yolu).
- `js/combat.js`: `savasR4Hazirla` kahraman parçalarını da perde altında bekler/çözer (en çok 6 sn); `runBattle` savaş başına TEK
  kahraman kararı verir (`R4K`): kapsamdaki kahramanların hepsinin sprite'ı hazırsa yeni, biri eksikse hepsi eski poz seti. REV04 ile çizilen
  kahramanın eski poz paketi (`b2d-<halk>-k-*.js`) indirilmez.
- Tek duruş + kod devinimi (eski kimliğe hiçbir pozda dönülmez): saldırı = geri yaslanma → uzun atılma + öne eğilme + esneme; büyü/kaldırış
  = kısa aydınlanma + büzülme + hafif sıçrama; vurulma = kırmızı parlama + geri savrulma + büzülme (ağır vuruşta donma/sarsıntı aynı);
  ölüm = geriye devrilme + sönme; zafer = aydınlanma + çift sıçrama. Süreler eski pozlu yolla aynı (animasyon beklemeleri değişmedi).
- Yön: toptan çevirme yok. 11 kimlik cepheden (yön 2) → hiçbir tarafta çevrilmez (asa/kalkan eli yer değiştirmez); `sancak.rogue.f` hafif
  sağa dönük (yön 1) → yalnız düşman tarafında çevrilir. Gözle föyden doğrulandı.
- Boy: hedef baş tepesi = aynı kimliğin eski bekleme pozunun görünür dünya boyu, [1,88; 2,04] aralığına sıkıştırılmış (asa alevi baş
  sayılmaz). Ayak çizgisi sprite'ın ölçülen alt alfa sınırı. Gölge ayak bandı merkezinde.
- Ölçüm aracı: `python3 -I tools/rev04/olc_kahraman.py` (tabloyu yazdırır), `--denetle` (koddaki tabloyla karşılaştırır).
- Şaman Yashka (Destan yoldaşı; özel çizimi hâlâ yok): yedeği olan halkın kadın Şifacı'sının yeni tam boyuyla (`ocak.priest.f`) çizilir
  (kod yolu; ekranda GÖRÜLMEDİ).
- Geri alma: `?r4_kahraman=0` / `dd_r4_kahraman='0'` (yalnız kahraman) · `?r4=0` (tamamı) · paket inmezse/bozuksa → eski pozlar.

## 2. Kimlik tablosu (`KOLCU`)

| Kimlik | Düzlem boyu | Taban | Yön | Baş tepesi | Gerçek savaşta görüldü |
|---|---|---|---|---|---|
| sancak.rogue.m | 2,234 | 0,0169 | 2 | 1,880 | 880: bekleme, vurulma, ölüm; Savaşçı ile aynı parti |
| sancak.rogue.f | 2,119 | 0,0169 | 1 | 1,918 | 880: bekleme, saldırı (hedefe koşu + vuruş), vurulma |
| sancak.mage.m | 2,201 | 0,0182 | 2 | 1,880 | 880: bekleme, büyü, ölüm, zafer; 667; Meydan düşman tarafı |
| sancak.mage.f | 2,184 | 0,0182 | 2 | 1,891 | 880: bekleme, büyü; Meydan (parti) |
| sancak.priest.m | 2,222 | 0,0182 | 2 | 2,040 | 880: bekleme; 667: vurulma; Savaşçı ile aynı parti |
| sancak.priest.f | 2,226 | 0,0169 | 2 | 2,040 | 880: bekleme, vurulma, zafer |
| ocak.rogue.m | 2,234 | 0,0169 | 2 | 1,880 | 880: bekleme; 667: bekleme |
| ocak.rogue.f | 2,074 | 0,0182 | 2 | 1,928 | 880: bekleme, saldırı, ölüm, zafer |
| ocak.mage.m | 2,171 | 0,0182 | 2 | 1,880 | 880: bekleme, büyü, vurulma, ölüm |
| ocak.mage.f | 2,338 | 0,0182 | 2 | 2,019 | 880: bekleme (savaş koşusu yapıldı, eylem kareleri tek tek incelenmedi) |
| ocak.priest.m | 2,205 | 0,0169 | 2 | 1,880 | 880: bekleme, saldırı, ölüm; Meydan iki taraf |
| ocak.priest.f | 2,120 | 0,0182 | 2 | 1,971 | 880: bekleme; 667: bekleme |
| 4 Savaşçı | — | — | — | — | ESKİ poz seti (sancak erkek 880'de görüldü; diğer üçü bu işte açılmadı) |

Her koşuda `world.actors` üzerinden doğrulandı: kahraman `char.r4.id` = beklenen kimlik; `DD_R4.durum().hatalar` boş; JS/konsol hatası 0.

## 3. Çekimler (`kahraman_savas/`)

| Dosya | İçerik |
|---|---|
| `01_12_kimlik_bekleme_880.jpg` | 12 kimlik, gerçek aşama 1-3, 880×406 (bazı kareler hamle/kamera hareketi anında) |
| `02_suikastci_saldiri_vurulma.jpg` | sancak kadın: vuruş anı, vurulma; ocak kadın: vuruş |
| `03_buyucu_buyu_vurulma.jpg` | ocak erkek: büyü isabeti, vurulma; sancak erkek: büyü |
| `04_sifaci_saldiri_vurulma.jpg` | ocak erkek: vuruş; sancak kadın: vurulma; ocak erkek: bekleme |
| `05_olum.jpg` | ocak Suikastçı K, sancak Büyücü E, ocak Şifacı E: ölüm (özel kurulu gerçek savaş, parti canı ×0,03) |
| `06_zafer.jpg` | sancak Şifacı K, ocak Suikastçı K, sancak Büyücü E: zafer anı (aşama 1-1) |
| `07_savasci_yanyana.jpg` | eski Savaşçı + yeni Suikastçı/Büyücü/Şifacı aynı partide (deneme kurulumu: oyuncu birimi kopyalanıp sınıf/cinsiyet değiştirildi; yalnız boy/zemin karşılaştırması) |
| `08_meydan_dusman_tarafi.jpg` | Meydan: rakip kahraman sağda (ocak Şifacı E; sancak Büyücü E), çevrilmeden |
| `09_667x375.jpg` | 667×375: ocak Suikastçı E, sancak Büyücü E, ocak Şifacı K, sancak Şifacı E |
| `10_geri_alma.jpg` | `?r4_kahraman=0` (sancak Suikastçı E, ocak Büyücü K) ve `?r4=0` (sancak Şifacı K): eski pozlar |

## 4. Mekanik eşlik

Özel kurulu gerçek savaş (aynı parti, aynı dalgalar, tohum 11, otomatik); motorun `Battle.out()` olay akışının tamamı karma + olay sayısı:

| Kurulum | REV04 açık | Karşılaştırma | Sonuç |
|---|---|---|---|
| ocak Büyücü E · goblin,kobold / hobgoblin,öcü,hokkabaz / trol (Sv.30) · 880 | 28 olay, 286902522 | `?r4_kahraman=0`: 28, 286902522 | aynı |
| sancak Suikastçı K · aynı dalgalar · 880 | 24, 3235491054 | `?r4_kahraman=0`: 24, 3235491054 | aynı |
| ocak Şifacı K · aynı dalgalar · 880 | 18, 3813036344 | `?r4=0`: 18, 3813036344 | aynı |
| sancak Şifacı E · aynı dalgalar · 667 | 18, 3813036344 | `?r4_kahraman=0`: 18, 3813036344 | aynı |
| sancak Suikastçı E / ocak Büyücü K / sancak Şifacı K · trol, trol savaşçı (Sv.45) | hamle özeti 57:1611678681 / 57:4198120429 / 43:2229491362 | kapalı koşuda aynı üç değer | aynı |

Bu savaşların hepsi yenilgiyle bitti (kısa savaşlar); zaferle biten uzun bir eşlik koşusu yapılmadı. Atılma kuvveti (×2,2) bu koşulardan
SONRA eklendi; ondan sonra olay karması yeniden alınmadı (değişiklik yalnız `lunge` çizim değeri; süre/bekleme aynı), gerçek aşama koşuları
(1-1, 1-5, 2-1) hatasız tamamlandı.

## 5. Denetimler

- `node --experimental-default-type=module test/birim/v51_yaratik.mjs oyun-son`: 420 geçti, 0 kaldı.
- `test/icerik/yashka_kimlik.mjs`: kaldı 0 (2 eski uyarı aynı).
- `python3 -I tools/rev04/paketle.py --denetle`: `{"hata": []}` · `olc_kahraman.py --denetle`: tablo ölçümle aynı.
- `node --check` (.mjs kopyası): `savas-birim2d.js`, `combat.js` geçti.

## 6. Kalan kusurlar / görülmeyenler

- Savaş HUD'unda DÜŞMAN kahraman portresi (Meydan, sağ üst çerçeve) eski sınıf portresi (`heroImg`); sahadaki yeni sprite ile aynı kişi
  değil. Bu işte dokunulmadı (savaş birimi dışı).
- `sancak.priest.m`: ayak altındaki pişmiş açık gri zemin lekesi savaşta da görünüyor (kaynak görsel; temizlenmedi).
- Büyücülerde asa alevi baş tepesinin üstüne taşıyor; birim can çubuğu alevin üstüne/yakınına geliyor.
- Yeni figürler cepheden duruyor (eski pozlar yandan 3/4 idi): parti tarafında rakibe dönük okunmuyor; tek duruşlu teslimin sınırı.
- Ölüm anında kamera yakın plana geçtiğinden kahraman kadrajın sol kenarında kısmen görünüyor (eski yolda da aynı kamera).
- Saldırı/büyü ayrı poz karesi yok; hareket yalnız dönüşümle. Okçu/atış (`shoot`), `whirl`, `stomp`, diriltme (`revive`) yolları kahramanda
  ayrıca gözlenmedi.
- Görülmedi: Taş Yemini, Nöbet, ortak savaş, Destan yoldaşlı savaş (Yashka), çok kahramanlı gerçek parti (yalnız deneme kurulumu),
  EN dili, 412×915, gerçek telefon, paketli (`index.html`) yapı, paket indirilememe/bozuk paket negatif testi (kahraman için ayrıca
  yapılmadı; `rev04.js` fail-closed yolu ortak), Sv.45+ `?t3=1` Savaşçı.
- 667×375'te yalnız dört kimlik görüldü; ölüm/zafer 667'de görülmedi.
