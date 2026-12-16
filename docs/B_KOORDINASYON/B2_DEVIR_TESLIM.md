> **16.12.2026** — Bu belgede ana oyun için geçen dosya sayısı kısıtları kaldırıldı. Önceki sayımlar tarihsel kayıttır. Yalnız özel Yapıt çıktısında platform koşullarını uygula. [Güncel karar](GUNCEL_REFERANS.md)

# B2 DEVİR TESLİM — Fable 2 (yalnız B2 geliştirmesi)

Kayıt: 06.12.2026, kullanıcı talimatı "İki Fable paralel geliştirme nihai yetkisi". Bu belge kısa tutulur; ayrıntı bağlantılardadır (hepsi başlangıç SHA'sına sabit).

## 1. Başlangıç, yetki, sahiplik
- **Başlangıç SHA'sı:** `57b04f14297ac4a2966186547ca8a80b53b74eb1`. Kendi oturum dalını BU SHA'dan aç. `main`'den ve `65a3f74`+ (yarım B3 kaynakları, bayat `pk-*`) üzerinden başlama.
- **Yetki:** yalnız B2 geliştirmesi (REV02 kapsamı). Fable 1 ana geliştirici ve koordinasyon sorumlusudur. B4–B6 kimin yürüteceği sonra kararlaştırılır.
- **Senin dosyaların:** `oyun-son/shared/**` (motor, ekonomi, ortak mekanik), `oyun-son/js/combat.js`, `oyun-son/js/world.js`, gerekli `sunucu/**` uyarlamaları, `test/denge`, `test/pve`, `test/sunucu`, `tools/denge`, `tools/kabul`, B2 koşucuları ve kanıtları.
- **Dokunma (Fable 1):** `oyun-son/css/**`, `oyun-son/js/ui-*.js` ve diğer arayüz/ses/animasyon/efekt modülleri, görseller, sesler, `oyun-son/fonts/**`, `oyun-son/kaynak.html`, `tools/p35`, B3/V15 belgeleri. Zorunlu ortak dosya değişikliğinde (ör. Rehber metni NI-3, `ui-*.js` içinde mekanik çağrı) kendin değiştirme: kapsamı ve olay/alan/sürüm sözleşmesini kanıt klasöründeki `ORTAK_DOSYA_ISTEKLERI.md` dosyana yaz.
- **Ortak koordinasyon kayıtlarını değiştirme** (`docs/B_KOORDINASYON/*.md|csv`, `CLAUDE.md`, `FABLE_BASLA.md`). Kendi izole klasörün: `docs/B_KOORDINASYON/kanit_fable2/` (kanıt, `DEVAM.md`, manifestler).
- **`pk-*`, `oyun-son/index.html`, `tools/paket/durum.json` ve paket manifestleri:** yerel test için üretebilirsin, ama commit etme/entegrasyona taşıma. Nihai paket birleşik kaynaklardan yeniden üretilir. Yeni yayın dosyası zorunluysa gerekçelendir (511 sınırı değişmez).
- **Değişmezler:** resmî eşikler, NI-2(a) (`0c24d83`), NT=10, N=200, 45 aktör hamlesi, eşit yasal bütçe, H1=0,30, fren tavanı `cap 0,2`, `ww=0`, zayıf kurulum güçlendirme yasağı, fiyat/Örs/kaynak kuralları. Sonuçları gördükten sonra kabul tanımı değiştirilmez; ölçüm/ürün kuralı değişikliği gerekiyorsa kapıyı AÇIK bırak, gerekçeyi yaz.
- **Holdout:** gizli tohum isteme, üretme, türetme, ortama alma. Taahhüt `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75` silinmez. Kendi geliştirici tohumların bağımsız holdout değildir; kapı `BLOCKED` kalır.
- Kamuya yayın, harcama, PR, A ekibi, B0/B1 yeniden açma: YOK. Push yalnız kendi dalına.

## 2. Zorunlu okuma (bu sırayla) ve kurulum
1. [B2_KARAR_REV02.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/docs/B_KOORDINASYON/B2_KARAR_REV02.md) — bağlayıcı teknik kararlar ve §7 sıra.
2. [B2_KARAR_KAYDI.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/docs/B_KOORDINASYON/B2_KARAR_KAYDI.md) — K1/K2/K3 sonuçları, Ö1/Ö2/Ö3.
3. [b2_k2/BULGULAR.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/docs/B_KOORDINASYON/kanit_fable/b2_k2/BULGULAR.md), [MALIYET_KARSILASTIRMA.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/docs/B_KOORDINASYON/kanit_fable/b2_koz_sv65/MALIYET_KARSILASTIRMA.md).
4. [PROTOKOL.md §3–4](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/docs/B_KOORDINASYON/PROTOKOL.md), [B2_OLCUM_TANIMI_NI2.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/docs/B_KOORDINASYON/B2_OLCUM_TANIMI_NI2.md), [FAZ_KAPILARI.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/docs/B_KOORDINASYON/FAZ_KAPILARI.md).

Geçmişi yeniden tarama, bu raporları yeniden üretme.

```
git fetch origin 57b04f14297ac4a2966186547ca8a80b53b74eb1 && git checkout -b <oturum-dalın> 57b04f14297ac4a2966186547ca8a80b53b74eb1
export NODE_PATH=<esbuild 0.28.2, acorn, acorn-walk, playwright içeren node_modules>
bash test/calistir.sh                      # statik + birim/kabul + sunucu/PostgreSQL (atlama = KALDI)
cd test/denge                              # denge komutları bu dizinden; SUBRND=1
LEVEL=<sv> N=200 OFF=<tohum> node r28_actual.mjs
OLCUM=1 DENGE_KABUL=1 LEVEL=<sv> N=200 NT=10 OFF=<tohum> node ../../tools/denge/meydan_kalibre.mjs
python3 kabul.py [--pilot]                 # resmî koşucu: N=200, NT=10, tohum ≥900M
```
Geliştirici tohum aralığı 300M–899M; kabul ≥900M. Kullanılan her tohumu `test/denge/TOHUM_KAYDI.json` biçiminde kendi klasörüne kaydet. Uzun koşularda kayıt noktası/kaldığı yerden devam; yapay duvar saati tavanı yok, yalnız durgunluk bekçisi.

## 3. Tamamlanan ve devralınabilir kanıt
- Teşhis araçları: [`tools/denge/secim_kararlilik.py`](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/tools/denge/secim_kararlilik.py), [`olay_muhasebe.mjs`](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/tools/denge/olay_muhasebe.mjs) (`KITFIX`, `PROBE`, `IZ`), [`koz_sv65_maliyet.mjs`](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/tools/denge/koz_sv65_maliyet.mjs); özetleyiciler `docs/B_KOORDINASYON_ROL/opus/arac/{r29_karsilastir.py,ilk_hamle.py,ayristir.mjs}`.
- K3: [`tools/kabul/holdout_on_kontrol.py`](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/tools/kabul/holdout_on_kontrol.py) + 18 test, [`TOHUM_KAYDI.json`](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/test/denge/TOHUM_KAYDI.json), [deneme kanıtı](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/docs/B_KOORDINASYON/kanit_fable/b2_k3/on_kontrol_deneme.json). H1 zinciri: `test/pve/b2_ekonomi.py` ×16 → `b2_koz_kos.py` → `b2_h1_gates.py --samples 16`.
- K2: seçim kararsızlığı yapısal (iki taban arası fark NT=10 195/432, NT=25 173/432; 54 seviyenin 26–32'sinde en iyi yanıt 8 adımda yakınsamıyor). Sv34–41 ilk hamle üstünlüğünün kökü "son karşılık" bakışımsızlığı (A: kalan çok vuruş, B: fazla DOT turu). Kit kusuru yalnız Otacı/Bozan'da (≥2 ölü yuva); R29 sert ihlallerinin 4/5 ve 28/30'u bu ikisinde.
- K1: tekdüze +7/+5 resmî kabulde RED (eşit bütçe değil, 6 uzmanlıkta yasal değil). Resmî fikstür `test/pve/PLANS_R33.json` (`rare7`).
- Açık kapılar (başlangıçta): R28 `0/1/1`; R29 `5/7/1` (650M) ve `30/17/2` (670M); Köz Sv65 `1,106` < `1,15`; holdout `BLOCKED`.

## 4. Kalan işler (REV02 §7 sırası) ve bitiş ölçütleri
1. **H1 altyapısı + tam açık 16×64=1.024 prova:** 12 zorunlu düzeltme, negatif testler, kip ayrımı (geliştirici / açık prova / bağımsız kabul), fail-closed, kesintiden devam doğrulaması. Bitiş: Student-t 15 sd %95 GA [0,285; 0,315], negatif testlerin tamamı beklendiği gibi RED.
2. **Sv65 Köz nedensel teşhis:** tek yasal yuva değişimi zinciri (Stat → olay → D/H/A/M/C → ham katkı → tavanlar → ödeme); izinli düzeltmeler. **Artı tavanı kusuru** (`item.equip`/`itemStats`) AYRI değerlendirilir; eski kayıt bozulmaz, sürüm kapısı. Bitiş: resmî fikstürde ≥1,15 ya da kapı AÇIK + gerekçe.
3. **Ö1 motor (v93, yalnız solo PvP):** A/B/C ayrı deneyler; "tek öldürücü olay" adayı (iki taraf için öldürücü olaydan sonra kalan vuruşlar kesilir; DOT son karşılık kıyasına eklenmez, sanal DOT yok); C = kritik yanık/silah efekti asimetrisi. Bitiş: zorunlu test listesi, 1.024 eski replay eşitliği, fork/worth tutarlılığı.
4. **Ö2 rahip kit seçici:** `shared/` altında sürümlü tek kaynak (ürün `bots.js botDuelBuild` ve ölçüm `meydan_kalibre.mjs` aynı kaynağı kullanır); v1 ve dondurulmuş koşucu korunur; `smart`'a ve ilk aşamada solo şifa katsayılarına dokunma; `world.js botFromId` replay/otorite sözleşmesi.
5. **Ö1+Ö2 birleşik aday + R28/R29 yeniden kalibrasyon.**
6. **R29 seçime dayanıklı kalibrasyon:** küme/marj ölçümden ÖNCE kayda alınır; parmak izine motor/kit sürümü eklenir; 8. adım kuralı, NT=10, NI-2(a) korunur. **Ö3 (döngü ortalaması/karma strateji) resmî ölçüme alınmaz.**
7. **Geliştirici kabul koşuları + sıfır atlamalı tam regresyon** (1.024 eski replay, gerçek PostgreSQL dahil; `bash test/calistir.sh` özetinde ATLANDI/KALDI yok).
8. **Dondurulmuş B2 teslimi** (§7).

## 5. Tekrarlama
- A+B yamasını ([`aday_son_karsilik_simetri.diff`](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/docs/B_KOORDINASYON/kanit_fable/b2_k2/aday_son_karsilik_simetri.diff)) olduğu gibi birleştirme: tablo yeniden kalibre edilmeden R28 660M sert 0→17, tercih 95→166.
- Yalnız `i < hits && t.alive` döngüsünü yamalamak etkisiz; çok vuruş `S.target === 'random'` dalından da geçer.
- Doğrusal şifa puanı (`KITFIX`) tek başına hücreleri kapatmaz, yön çevirir (Sv59 Otacı–Bozan %98→%9).
- Sv65 ödeme eğrisi taraması; tekdüze +7/+5 fikstürü; NT=50 genel koşu; fren tavanını/zayıf kurulumu oynatma.
- Sonuç vermeyen kalibrasyon deneyini sınırsız tekrarlama: iki tur iyileşme yoksa kaydet, kapıyı AÇIK bırak, sıradaki işe geç.

## 6. Açık kullanıcı kararları (bekleme; kapıyı AÇIK bırak)
- Holdout taahhüdünün ön-görüntü biçimi ve bağımsız doğrulama ortamı (K3).
- `b2_koz_kos.py --battles-per-snapshot` resmî kabul değeri (varsayılan 64; önceki koşu 8) ve H1/Köz koşucularındaki "developer calibration only" etiketi.
- Sv65 izinli düzeltmelerle 1,15'e ulaşılamazsa ürün kuralı değişikliği.

## 7. Teslim ve entegrasyon
- Konu bazlı commit'ler (H1 / Sv65 / Ö1 / Ö2 / kalibrasyon / testler). Her anlamlı aşamada `kanit_fable2/DEVAM.md`: güncel SHA, tamamlananlar, açık kusurlar, doğrudan devam komutu. Limit bitmeden güncelle ve push et.
- Nihai teslim: temiz B2 aday SHA'sı, ham kanıtlar, SHA-256 manifestleri, test sonuçları, açık kapılar, entegrasyon komutları ve **birleştirme sonrası simülasyon etkin girdilerinin (kod+veri+fikstür+koşucu+ölçüt) eşitliğini doğrulayan betik**. Girdisi değişmeyen geçerli kanıt yeniden üretilmez.
- Entegrasyonu Fable 1 yapar (aday SHA → teslim dalı; `pk-*` birleşik kaynaktan yeniden üretilir). `team-b/integration` dalına B2 kabulü olmadan birleştirme yok.
