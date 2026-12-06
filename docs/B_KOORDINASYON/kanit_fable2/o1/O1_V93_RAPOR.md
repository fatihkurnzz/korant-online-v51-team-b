# Ö1 — motor v93 "tek öldürücü olay" (son karşılık simetrisi) · B2 Opus

Durum: **geliştirici adayı** (kabul değil). Commit `10be043`. Kural metni (`[A65-V43]` eşit raunt son karşılığı, aşırı hasar kıyası) ve
45 aktör hamlesi değişmedi; değişiklik yalnız solo PvP'de (`Battle.soloPvp()`), `ENGINE_V ≥ 93` savaşlarda. Eski sürümlerin kayıtları
kendi `setup.v` kapılarıyla oynar.

## 1. Teşhis edilen bakışımsızlıklar (kod düzeyi, `oyun-son/shared/battle.js`)
| | İlk oynayan öldürücü vuruşu yapınca (hedef son karşılığa düşer, 1 can) | Karşılık veren öldürünce (hedef gerçekten ölür) |
|---|---|---|
| A — çoklu vuruş | Kalan vuruşların tamamı hedefe işler ve aşırı hasara eklenir (`lastStand` dalı `lsOverkill += netDmg`). Bütün çoklu vuruşlu yetenekler `target:'random'` yolundan geçer; aynı eylemin sonraki etkileri (ör. `yildirim11` sersemletmesi) de son karşılık verene işleyip **karşılık hakkını kaldırabilir**. | Döngü `t.alive` ile kesilir; kalan vuruş sayılmaz. |
| B — süren hasar | Son karşılık verenin üstündeki yanık/zehir/kanama, onun turu başında işlenir ve aşırı hasara tam eklenir. | İlk oynayanın üstündeki süren hasar hiç işlenmez. |
| C — öldürücü vuruşun yan etkileri | Hedef "ölmediği" için (`killed=false`) silah efekti (`wfx`) ek hasarı ve kritik yanık çalışır, aşırı hasara eklenir. | `killed=true`: silah efekti/kritik yanık çalışmaz. |
| D — patlatma (`det`) | Patlatma `canLastStand` denetlemeden öldürür: ikinci aktör eşit raunt hamlesini almadan düşse de son karşılık yok (kuralla çelişki). | — |

## 2. v93 adayı (tek öldürücü olay)
- **A:** son karşılığı tetikleyen olaydan sonra AYNI eylemin kalan vuruşları ve etkileri o birime işlemez (`lsCut`: birim `lastStand` ve
  `lsAct === actN`; `damage()` başı, `applyFx` hedef/grup süzgeci, rastgele hedef havuzu). Karşılık verenin öldürücü vuruşu zaten keser.
- **B:** son karşılık verenin turu başında süren hasar işlenmez ve kıyasa sayılmaz; ilk oynayanınki zaten işlenmez → iki taraf için
  "öldürücü olaydan sonra süren hasar yok". Sanal/gelecek DOT, yeni ölüm koşulu, ölü birime yapay vuruş yok. Karşılık eylemi korunur.
- **C:** tetikleyen vuruş yan etkiler için öldürücü sayılır (silah efekti, kritik yanık, eski zehir, boss evresi yok). Can/mana emme
  iki tarafta da öldürücü vuruşta zaten çalışıyor (aynı kalır).
- **D:** patlatma da `[A65-V43]` son karşılığını tetikler; aşırı hasar vuruşla aynı biçimde (`raw − önceki can`).
- `LS93` yalnız ölçüm betiklerinin A/B/C/D'yi ayrı açıp kapaması içindir (ürün varsayılanı hepsi açık; üretimde değiştirilmez).
- `fork()` aynı kodu kullanır: oto karar kopyası ve gerçek savaş aynı son karşılık muhasebesine sahip (test).

## 3. Zorunlu testler (REV02 §1) — `test/birim/ls93_olay.mjs` 11/11 GEÇTİ
Çoklu vuruş (rastgele hedef yolu) kesilmesi ve aynı eylemin sersemletmesinin işlememesi · ayna savaşlarda ilk oynayan payı (v92 >%75,
v93 %40–60) · B süren hasar (v92'de 1 tik, v93'te 0) · C silah efekti/kritik yanık (v92'de var, v93'te yok) · kalkanın öldürücü vuruşu kısmen
emmesi ve aşırı hasar = net hasar − önceki can · beraberlik (eşit aşırı hasar → D) · 45 hamle sınırında son karşılık yok (v92 = v93) ·
evcil hayvan vuruşu son karşılığı tetikler ve karşılık eylemi yapılır · ters çevrilmiş eşli savaşlarda (A↔B yapılandırma) ilk oynayan payı
v93'te %30–70 aralığında ve v92'den küçük · `fork` kopyasında aynı kural · PvE/çok dalga olay akışı v92 = v93.

## 4. Sürüm kapsamı ve replay
- 1.024 eski replay (V11/V19/V82/V90) güncel motorda birebir: `test/uyum/replay_kayit.mjs` → 1024/1024, hata 0.
- `tools/denge/v93_ayrim.mjs`: kayıtlı gerçek kurulumlar (v90 ve v82 dosyaları, 256'şar) v92 ve v93 ile `autoPlay`: solo PvP dışındaki
  208 kurulumun (stage, banner, anıt, derinlik, kule, kuyu, kuşatma) **hepsinde olay akışı ve özet bayt bayt aynı**. Solo PvP'de 48
  savaşın 31'inde son karşılık yaşandı; 8'inde akış değişti, son karşılıksız savaşta fark 0, kazanan 1 savaşta değişti. Anahtar ayrımı
  (yalnız biri açık): A 7 fark/1 kazanan, B 3/0, C 1/0, D 0/0.
- İstemci ve sunucu aynı `shared/battle.js`'i kullanır; `battle.start` kurulumu `v: ENGINE_V` taşır; sunucu tekrarında sürüm kaydın
  kendisinden okunur. Yeni olay türü yok; kesilen vuruşlar için olay üretilmez (sessiz ölüm/yapay vuruş yok).

## 5. Denge etkisi (geliştirici ölçümü, tablo yeniden kalibre edilmeden)
Bkz. `O1_OLCUM.md` (Sv34–41 hedefli R28, N=200, 863M; v92 / v93 / yalnız A / yalnız B / yalnız C) ve tam seviye karşılaştırmaları.
