# R28/R29 · Ö1/Ö2/Ö3/D-2 — Opus teslimi (08.12.2026; geliştirici kaydı, BAĞIMSIZ KABUL DEĞİL)

Yetki: kullanıcı 07.12.2026 + `team-b/integration @ 003f0b8` (`BATU_SON_DEVIR_HAZIRLIK.md` §11, §14). Başlangıç `859ef66`.
Ön kayıt ve tur kayıtları: `r2829_v2/ON_KAYIT.md` (sonuçtan önce yazıldı, her tur commit'li). Gizli holdout kullanılmadı; tohumlar `TOHUM_KAYDI.json`.

## 1. Sonuç (tek cümle)
**R28/R29 0/0 kapısı geliştirici ölçümünde GEÇMEDİ → FAIL (geliştirici), nihai kabul BLOCKED.** Küçük önceden kayıtlı set dört mini turda
geçilemedi; ön kayıt kuralı (üç karşılaştırılabilir turda ilerleme yok) ile kalibrasyon bırakıldı, tam kalibrasyon yapılmadı (§11.4).
Ürün tablosu `cd7997…` DEĞİŞMEDİ. Bulunan gerçek kusurlar düzeltildi ve test edildi (§3).

## 2. Teslim adayı
- Aday SHA: bu dosyanın commit'i (ölçülen kaynak `7b1e98d`; sonrası yalnız kanıt/belge). Ölçülen kök = dal `oyun-son/shared`.
- Etkin girdi değişikliği (ürün davranışı): **yalnız `KIT_URUN = 1`** (Meydan rakip botu kiti v2 → v1; `o2/O2_OLCUM.md`).
  `meydan-denge.js` yeni kodu (`kurulumFreniNorm`, `kurulumSinifi`, z2) yalnız tablo `norm: 1` iken çalışır; ürün tablosu cd7997'de alan yok →
  eski formül birebir (`test/birim/fren_norm.mjs`, 200.000 rastgele girdi). Motor `ENGINE_V = 93` (değişmedi).
- SHA-256: `shared/meydan-denge.js` 67647953…, `shared/kitsecici.js` da2886a8…, `shared/battle.js` fd4b680d… (859ef66 ile aynı),
  `shared/bots.js` 431a60d6… (aynı). Dondurulmuş R29 koşucusu `82376710…` değişmedi.

## 3. Yapılan ve kanıtlanan
| Kalem | Sonuç | Kanıt |
|---|---|---|
| Ö2 statik imza erişimi | kit v2: 1.728 alt/offense kurulumun 138'i imza eşit/kit farklı (frene görünmez); kit v1: 0 | `r2829_v2/imza_sayim.txt` |
| Ö2 nedensel (A v2+T4_6 / B v1+T4_6 / C v1+cd7997, 9 sv × 680M/690M) | R29 14/13·12/9 → C 3/7·1/3; R28 C 0/4 | `r2829_v2/kucuk_set/`, `o2/O2_OLCUM.md` |
| Ö2 ürün kararı | `KIT_URUN = 1` (v2 kodu korunur; ölü yuva kusuru açık) | `o2/O2_OLCUM.md`, `o2/O2_KOSUCU_KARAR.md` |
| D-2 kusur 1: üyelik seyreltmesi | çapada etkin fren d'nin %26–63'ü (Sv63 Alaz:alt −0,045); cap bağlamıyordu → `kurulumFreniNorm` | `r2829_v2/D2_UYELIK.md` |
| D-2 kusur 2: pozitif z yok sayılıyor | motor `min(0, z)` → cift_fren2 geri alması hiç işlememiş → net `min(0, d+z)` | `ON_KAYIT.md` §8 |
| D-2 kusur 3: z rakip uzmanlığına göre | aynı z ile iki rakip profili için çelişen koşul → z2 (rakip kurulum sınıfı) + `cift_fren3.py` | `ON_KAYIT.md` §8–9 |
| Mini turlar (her biri yeni sınama tohumu) | R29 sert/uzm (iki tohum), R28: T1 3/5·2/1, 0/0 · T2 3/3·1/1, 0/0 · T3 3/2·5/3, 0/0 · **T4 3/4·0/1, 0/0** | `r2829_v2/mini1..4/` |
| cap 0,2 teşhisi | normalize üyelikten sonra birkaç hücre net −0,2'de hâlâ 78–82 (cap yetmeyen hücreler var) | `mini3/z_son_rapor.json`, `mini4/z_son_rapor.json` |
| Aday tam ölçüm (kalibrasyonsuz) | **R28 660M 1/10**, **R29 650M 6/18**, **R29 670M 23/19**; ilk hamle 54/54 bantta | `r2829_v2/aday_tam/` |
| Regresyon (tarayıcısız) | hepsi GEÇTİ; replay V11/V19/V82/V90 (1.024) + git canlı GEÇTİ; tek KALDI: paket tazeliği (859ef66'da da bayat; paketleme Batu) | `aday_tam/regresyon/` |
Karşılaştırma tabanı vFIN (v92 + kit v1 + cd7997): R28 0/1/1, R29 650M 5/7/1, 670M 30/17/2. Mevcut dal ürünü öncesi (v93 + kit v2 + cd7997): R28 107/57.

## 4. Neden kapanmadı (ölçülmüş yapısal sınıflar)
1. **Olağan ↔ neredeyse aynı kurulum**: ör. Sv30/40 Ağu `default` ve `alt` aynı profil/kit; fark koşucunun stat dağıtım yolundan gelen birkaç
   puan (imza uzaklığı < 0,3 → kalibratör frenlemez) ama dik eğimde 4–6 skor puanı; R29 seçimi güçlüyü seçer → uzmanlık 57–60.
2. **Güçlü taraf olağan, zayıf taraf uygulanabilir olağan dışı** (mini 3'te 35 sert V×V hücrenin 12'si): fren yalnız olağan dışını ve yalnız aşağı
   uygular; "zayıf kurulum güçlendirilmez" kuralı bunların düzeltilmesini yasaklar.
3. **cap 0,2 yetmeyen hücreler** (net fren tavanda, skor 78–82).
4. **Ö3 seçim kararsızlığı**: aynı tabloda tohuma göre ihlaller yer değiştirir (T4: 755M 3/4 ↔ 765M 0/1; aday 650M 6/18 ↔ 670M 23/19).
Bu sınıflar tablo turlarıyla kapanmaz; ancak ürün/ölçüm kararıyla (ör. (2) için olağan kurulumun belirli rakip profiline karşı frenlenmesine izin,
(3) için cap) ele alınabilir — **bu oturum bu kararları vermedi, uygulamadı.**

## 5. Batu entegrasyon notu (§14)
- Alınabilir (bağımsız doğrulamayla): `kitsecici.js` `KIT_URUN = 1`; `meydan-denge.js` norm/z2 kodu (etkisiz, ileride `norm: 1` tablolarla);
  araçlar `tools/denge/{imza_tani.py, tablo_aktar.py, z_sil.py, fren_tani.mjs, uyelik_tani.mjs, fren_hucre_tani.mjs, vxv_sinif.py}`,
  `b2_z_turlari.py --fren`, `docs/B_KOORDINASYON_ROL/opus/arac/{cift_fren3.py, artimli.py, cift_fren2.py}` (ZSEVIYE/norm; varsayılan davranış aynı);
  test `test/birim/fren_norm.mjs`.
- `KIT_URUN = 1` ürün semantiği değişimidir (Meydan bot kiti); paket (`js/pk-*`) yeniden üretilmeli (`tools/paket/paketle.mjs`).
- TC4 (`r2829_v2/mini4/TC4_meydan-denge.js`) yalnız 9 seviyede ölçülmüş deney tablosudur; **ürün adayı değildir.**
- Tam kalibrasyon yapılırsa yöntem (tek seferde, küçük set yeniden geçtikten sonra): SPEC (uzmanlık) → KUR (norm:1) → matris NT=25 N=1 → z2 turları
  (`--fren cift_fren3.py`) → R28 660M + R29 650M/670M. Bekleme: §4 sınıfları nedeniyle 0/0 olası değil.
- Opus bu kalemde yazmayı bırakır; tek kaynak sahipliği Batu'dadır.
