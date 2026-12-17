# V7 F01 · Örs Tozu emekliliği, kaldırılan Örs işlemleri ve kayıt göçü

Tarih: 17.12.2026 · Kaynak: `team-b/batu-devam` (başlangıç Astra `27d44a448225adf16a67db23b720cfaf95604191`).
Kural kaynağı: `oyun-son/shared/items.js` (`TOZ_TAS`, `tozTas`, `parcalaBeklenen`, `parcalaSonuc`), `drops.js` (`tozTasP`, `tozTasBeklenen`),
`state.js upgradeState` (göç), `game.js KALDIRILAN`. Test: `test/birim/v7_f01_toz.mjs` (15 denetim), `test/birim/b06_ors.mjs` (12 denetim).

## Kural
- Örs yalnız **+ Basma / Güçlendir** sunar (arayüz zaten sadeydi; `ACT.anvil` tek sayfa). Parçala ve Sat Çanta'da kalır.
- **Parçala**: eşyanın eski toz değeri (`dustYield`, değişmedi) kendi nadirlik taşına çevrilir: Standart → Kaba (÷10), Nadir → İnce (÷30),
  Eşsiz → Usta (÷90) (`STONES[g].dust`). Kesir, işlemin güvenli zarıyla tamamlanır (beklenen değer = eski toz değeri). Ayrıca
  satış fiyatının %20'si kadar küçük akçe (`PARCALA_AKCE = 0.2`; Sat her zaman daha çok akçe verir).
- **Eski toz miktarları** (kayıt stoku, posta, kayıtlı teklif, bekleyen ödül, `util.grant {t:'dust'}`) → `tozTas(n) = ⌈n/10⌉` Kaba Bileği Taşı.
  Yukarı yuvarlama: hiçbir pozitif miktar boşa ya da değer kaybına gitmez.
- `STONES`, Tav Közü, Sat akçesi ve + Basma maliyetleri (`UP_STONES`, `upFee`) değişmedi.

## Kaldırılan üç işlem
`anvil.craft` (Taş Üret), `anvil.reforge` (Su Ver), `upkeep.buy` (Örs Bakımı): `game.js apply` içinde `KALDIRILAN` ile **tick'ten önce**
`removed` hatasıyla reddedilir. Harcama, ödül, sayaç, başarım, bildirim ya da bakım kaydı oluşmaz (test: dispatch sonrası kayıt bayt bayt aynı).
`world.dispatch` her işlemi `game.apply`'dan geçirir. `daily.js` reforge, `sinks.js` upkeep işleyicileri silindi. `metaops.js` bakım bitiş
uyarısı üretmez. `sinks.upkeepOf` her zaman `null` döner (ganimet etkisi `upkeepDrop = 0`, bonus gösterimi ve bildirim planı kapanır).
Temel eşya düşme oranı değişmedi. Ses eşlemeleri (`sfx.js ACTION_SFX`, `npc-ses.js ISLEM_KISI`) kaldırılan işlemlerden temizlendi.
Demirci onay repliği Örs'ün tek işlemi `anvil.upgrade`'e bağlandı.

## Kayıt göçü (`state.js upgradeState`, işaret `p.f01`)
- Bir kez çalışır: `p.f01 = { v: 1, at, toz, tas, bakim }`. Göç sürümü ve dönüştürülen değer birlikte saklanır.
- Toz stoku → `tozTas` Kaba taş, `p.toz = 0`.
- Süren Bakım: kalan sürenin payı kadar akçe iadesi (`per × seviye × kalan/24 sa`), `p.upkeep = null`. Süresi geçmiş bakım iade almaz.
- Eşyalar (su verilmiş `r=1` eşyalar dahil), kimlikler, artılar, para, haklar değişmez.
- İdempotent: ikinci ve sonraki çalıştırmalar hiçbir alanı değiştirmez. Yedekten geri yüklenen işaretsiz kayıt kendi stokuyla bir kez çevrilir.
- Geçersiz eski toz (eksi, sayı değil) 0 sayılır. Göçler yalnız kopya kayıtlarla sınandı; oyuncunun asıl kaydı kullanılmadı.

## Başarımlar
- **Suyun Sırrı / Su Ustası** (`reforge` sayacı): artık + Basma'da **+8 ve üstüne başarılı basma** sayar (`metaops.js`).
- **Taş Yontan / Taş Yontucu** (`craft` sayacı): artık **Parçala'dan kazanılan bileği taşı** sayar.
- Sayaç anahtarları, kademeler, unvanlar, savunma yüzdesi ve kısmi ilerleme aynen kalır; kazanılmış kademe yeniden verilmez.

## 11 edinim yolunun son karşılığı

| # | Edinim yolu | Astra'da | V7 son hâli |
|---|---|---|---|
| 1 | Canavar/elit/kaptan/boss ganimeti (`drops.js rollKill`, `modes.js killRewards`) | `DUST[rank]` olasılıkla 1–3 / 3–5 / 10–12 toz | Aynı zar sırasıyla Kaba taş: k = ⌊n/10⌋ + (n mod 10)/10 olasılıkla 1; beklenen = eski toz/10. Zar sayısı aynı (eski kodla 10 000 kesim × 4 rütbe birebir) |
| 2 | Tekli/toplu Parçala (`game.js item.dismantle`) | `dustYield` toz | Nadirlik taşı (beklenen `dustYield/STONES[g].dust`) + satış akçesinin %20'si |
| 3 | Çanta doluyken eşya ödülü (`util.js grant`) | eşya → toz (`dusted`) | eşya → kendi taşı (alt sınır) + tam satış akçesi (`donustu`); ödülün diğer bileşenleri korunur |
| 4 | Günlük Keşif görevi (`content.js QUESTS kesif`) | 60 toz | 6 Kaba |
| 5 | Meydan mağazası (`ARENA_SHOP a_dust`) | 150 toz / 90 Şan | 15 Kaba / 90 Şan (kimlik ve alım sayacı aynı) |
| 6 | Halvor malzeme (`npc.js NPC_MATS m:dust`) | 20 toz / 900 akçe | Raftan kalktı (Kaba taş rafı sürüyor); eski kimlik `bad-item` |
| 7 | Karaborsa (`karaborsa.js`) | 300 toz | 30 Kaba |
| 8 | Günlük ücretsiz çark (`WHEEL_FREE`) | 40 toz | 4 Kaba |
| 9 | Balıkçılık bonusu (`balik.js BONUS[2]`) | 15 toz | 2 Kaba (⌈1,5⌉) |
| 10 | Koleksiyon 75 çeşit (`collection.js a75`) | 20 Yakut + 100 toz | 20 Yakut + 10 Kaba |
| 11 | Haftalık Tez Ayak zindanı (`pvp.js DUNGEON_MODS tezayak`) | 25 toz | 3 Kaba (⌈2,5⌉) |
| — | Geliştirici `dev.give` | +2000 toz | toz satırı çıkarıldı (taş satırı zaten var) |
| — | Eski posta, kayıtlı teklif, bekleyen ödül | `{t:'dust'}` | `grant` → ⌈n/10⌉ Kaba |

Test (`v7_f01_toz.mjs`): içerik tanımlarında `{t:'dust'}` veren kayıt kalmadı; Ansiklopedi satırlarında toz yok.

## Ekonomi etkisi ve F04 ölçümü
Toz yalnız taş yontmak için vardı (10/30/90 toz + 200/800/3000 akçe → 1 taş). Toz emekli olunca o **akçe gideri** de kalkar:
aynı taş artık ek akçe ödemeden gelir. Bu, emekliliğin kaçınılmaz sonucudur ve ölçülerek kayda geçirilmiştir
(defter karşılaştırması: `docs/fable/V7_TESLIM_KAYDI.md` §F04). Oranlar (`TOZ_TAS`, `PARCALA_AKCE`) defterden sonra sabitlendi.

## Arayüz
Kaynak çubuğu (Örs: taşlar, muska, köz), Çanta para çantası (Kaba taş), Çanta/Karakter Parçala önizlemesi (≈ beklenen taş + akçe,
`ui-core.js parcalaOnizleme`), sonuç bildirimi (gerçek işlem yanıtı, `parcalaSonucMetni`), ganimet satırı (çanta dolu dönüşümü),
Rehber (Kaynaklar, Taşlar, Balıkçılık), başarım metinleri ve dükkân adları yeni kuralı söyler.
