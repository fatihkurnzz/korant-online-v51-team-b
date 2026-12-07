# B6-Ara yol haritası — Batu'ya düşen iş kalemleri (07.12.2026)

Dal `team-b/batu-devam` (taban HEAD `2f823dcf665a7d494eb1846c7258ab6628ba9eb8`). Dayanak: `docs/B_KOORDINASYON/BATU_SON_DEVIR_HAZIRLIK.md` (yönetim SHA `003f0b879b0f361fc1c2f9aac03bd3053f493914`) §12 sıra 2–5 ve §14 iş bölümü; REV03 = `KORANT_ONLINE_V51_NIHAI_PLAN_VE_PROMPTLAR_REV03.md`. "Devir §x Ly" = devir belgesinin satırı. Bu tablo yeni kapsam, eşik veya görev yaratmaz; yalnız belgelerde geçen kalemleri sıralar. Durum AÇIK = Batu birleşik adayında yapılıp kanıtlanmadı. Tarihsel PASS yeni aday için otomatik PASS değildir (devir L15). R28/R29 açıkken nihai PASS/üretim kabulü ilan edilmez (§14 L183).

## Tamamlanan ön adımlar

| Kalem | Kaynak | Durum |
|---|---|---|
| Neon Rev3 (`fd27d02`) kaynak alımı | Devir §2.1, §7 | YAPILDI — birleşim `9b9d54b`, paket `d09c56f` (birleşik doğrulama ayrı, aşağıda AÇIK) |
| Opus sabit B2 `859ef66` alımı | Devir §2, §14 L177 | YAPILDI — birleşim `d66e52f`, paket `2f823dc`; rapor `B2_OPUS_859ef66_BIRLESIM_RAPORU.md` |
| Dört özgün ZIP SHA/CRC/manifest doğrulaması | Devir §3, §13 L167 | YAPILDI — `BATU_DEVIR_MAKBUZU.md` "Son birleşik devir"; bu belge setiyle (commit Batu'da) |
| Yönetim kayıtlarının taşınması ve eski talimatların uyumlaştırılması | Devir §1 L25, §6 L95–97 | YAPILDI — bu belge setiyle (commit Batu'da) |

## Sıra 2 — B2 (Batu kapsamı)

> **GÜNCEL KAYNAK ALIMI — REV03 / mevcut B2 2.1–2.6 (07.12.2026).** Kullanıcı isteğiyle GPT+Neon teknik desteği doğrudan bu iş sırasına yerleştirildi; yeni P görevi veya ayrı Git kaynak dalı yok. Batu'nun `9da483830539864f608bb28aa07594624f314020` alım makbuzu REV02 için Drive 403/Not Found gösteriyor. Bu nedenle **B2'ye geçtiğinde (başladıysan ilk güvenli checkpoint'te) aynı dizindeki [KORANT_B2_TEKNIK_UYGULAMA.json](KORANT_B2_TEKNIK_UYGULAMA.json) dosyasını kullan.** Bu dosya 01–09 gerçek kaynak yamalarını ve hedefli test betiklerini baytlarıyla içerir. Ayrı kaynak dalı, cherry-pick, ikinci paket arama veya Drive bekleme yok. Yerel çalışman ve yeni commit'lerin korunur. §14 ortak motor sahipliği ve tüm kabul kriterleri aynen geçerli.
>
> Kaynak girdisi: 221487 bayt; SHA-256 `414a890505a9b087321c34b3f9f6ef204e4a5a3838eebeda3236928d057c57f6`; Git blob `51208440b78a21fd699d0d7ae5ad67643ef80945`. Tam Drive REV03 (593808 bayt, SHA-256 `3036e16752de4930c0f81e1bf50c139c8f5f592f9775df5c649f3aa58b02fc20`) ham arşivleri korur; Drive yine engelliyse kaynak girdisiyle mevcut teknik işleri sürdür. Aşağıdaki eski REV02 ekleri tarihsel, tekrar indirilmez. Ham kanıt arşivi alındı iddiası yok.
>
> 01–04 Neon, 05/06 önceki GPT, 07 tek kaynak kökü, 08 kaynak bağlı katkı havuzu, 09 gerçek argv/boş koşu düzeltmeleri. 73/73 izole hedefli test; tam birleşik aday veya bağımsız kabul değil. S1 beş statik çarpan başarısız; tekrar etme. Mevcut adayda kaynakları semantik olarak uzlaştır, geçerli işleri yeniden yapma. Gerçek katkı havuzu üretimi ve bütün zorunlu aday doğrulamaları açık.
 
**Kaynak girdisini güvenli çalışma dizinine çıkarma** (repo kökünden; yalnız yama/test metni, ürün değişikliği yapmaz):

```python
from pathlib import Path
import base64, hashlib, json, re, tempfile
p = Path("docs/B_KOORDINASYON/kanit_fable/b6/KORANT_B2_TEKNIK_UYGULAMA.json")
raw = p.read_bytes()
if hashlib.sha256(raw).hexdigest() != "414a890505a9b087321c34b3f9f6ef204e4a5a3838eebeda3236928d057c57f6":
    raise ValueError("Kaynak girdisi SHA-256 uyuşmuyor")
j = json.loads(raw)
if j["schema"] != "korant-b2-application-source/1" or len(j["files"]) != 15:
    raise ValueError("Kaynak girdisi sözleşmesi uyuşmuyor")
out = Path(tempfile.mkdtemp(prefix="korant-b2-teknik-"))
seen = set()
for f in j["files"]:
    name = f["name"]
    if name in seen or not re.fullmatch(r"[0-9]{2}_[a-z0-9_]+\.patch|test_delta[0-9]+\.(?:py|mjs)|TEKNIK_DUZELTME_OZETI\.json", name):
        raise ValueError("Geçersiz dosya adı")
    seen.add(name)
    b = base64.b64decode(f["base64"], validate=True)
    if len(b) != f["bytes"] or hashlib.sha256(b).hexdigest() != f["sha256"]:
        raise ValueError("Dosya doğrulaması başarısız: " + name)
    (out / name).write_bytes(b)
if len(list(out.glob("*.patch"))) != 9:
    raise ValueError("Eksik yama")
print(out)
```

Bu dizindeki 01–09 yamalarını kendi güncel temiz adayında sırayla `git apply --check` ve semantik farkla incele; zaten uygulanmış hunk'ı tekrar uygulama. 08 sonrası, S1 ve Opus etkin girdileri sabitlenince, gerçek adayın kendi kökünde `python3 test/pve/b2_h1_ledger_run.py /tmp/korant-b2-ledger /tmp/korant-b2-pool/humans.json --prepare-humans` kullan; bu yalnız havuz üretimi/doğrulamasıdır. 07–09 izole testlerini kaynak değişiklikleriyle ilişkilendir. 05/06 testlerinin gerçek eski defter girdileri ham ZIP'te; erişilemiyorsa kendi geçerli yeni defter kanıtıyla doğrula. Alım makbuzuna **kaynak girdisi alındı / ham ZIP erişimi ayrı** şeklinde gerçek durumu, 15/15 içerik SHA ve uygulanan yamaları kaydet. Yalnız ham ZIP'e bağımlı kanıt açık kalır; diğer geliştirmeyi durdurma. [Takip #3](https://github.com/fatihkurnzz/korant-online-v51-team-b/issues/3).


| # | Kalem | Kaynak | Durum | Bağımlılık |
|---|---|---|---|---|
| 2.1 | D-1 / S1: Sv65 baskın kontrollü hayatta kalma baskısı; önce mevcut davranış ve ölçütleri sonuç görülmeden kaydet, küçük hedefli test, sonra Sv30/50/65 eşit yasal bütçe, +7/+5 GA [1,15;1,30], H1 blok GA [0,285;0,315], uzmanlık ≤1,50, XP/65/180/365 defter, PvE/boss/grup regresyonu | Devir §11.1 L137, §4 L78; REV03 §3 B6-Ara tanımı | FAIL-AÇIK: ön kayıtlı S1 (kademeli öfke E∈{50,44,38}) FAIL, Sv65 GA alt ≤1,108 (`D1_S1_SONUC.md`); GPT/Neon 5 statik çarpan teşhisi de FAIL — tekrar yok; ürün değişmedi; mekanik çözüm aranıyor (OA-1/OA-2) | `shared/battle.js` değişikliği gerekirse Opus'a arayüz isteği (§14 L181); S2–S5 RED |
| 2.2 | H1 N=64: `tools/kabul/h1/tanim.json` resmi=64 + karar kaydı; koşucu/doğrulayıcı ve pozitif/negatif testlerle uyum; etkilenen 72/10 testlerin yenilenmesi (etkin girdi eşit değilse) | Devir §11.3 L139, §4 L80 | YAPILDI (geliştirici): `tanim.json` resmî=64 KARAR_KESIN, koşucu/doğrulayıcı bağı (`ddd692c`); GPT/Neon 01/02 testleri uzlaştırıldı, negatif 92/92 + sentetik 10/10 (temiz klon, `GPT_NEON_TEKNIK_ALIM_MAKBUZU.md`); Opus etkin girdisi değişirse yenilenir | — |
| 2.3 | H1 açık 1024 prova ve doğrulayıcı (geçerli birleşik adayda) | Devir §2.1 L41, §7 L105, §8 L115 | AÇIK — 1.024 açık prova yalnız geliştirme provası (`h1_n64/`, `ddd692c` koşucusu: Kapı 1 GA [0,2976; 0,3031], kabul kanıtı değil); GPT/Neon 02 koşucu kimliğini değiştirdi → birleşik adayda yeniden koşulur; kabul kipi BLOCKED | Geçerli aday (R28/R29-Opus, S1); kabul kipi muhafız olmadan BLOCKED (§11.3) |
| 2.4 | Ekonomi / XP (40/36/32/28 ±1) / PvE-Avcı-boss-grup / +5 Örs-Muska / NI-3 (B-2 rehber kontrolü) doğrulamaları | Devir §12 L152, §8 L115–116; PROTOKOL §2 B2 | AÇIK — GPT/Neon 03–09 defter/ekonomi/Köz altyapısı alındı (hedefli 73/73; tek rota/`low-0` dumanı); gerçek katkı havuzu üretimi ve tam doğrulamalar S1 + Opus etkin girdisi sabitlenince | S1 ve R28/R29 etkin girdileri |
| 2.5 | §8 zorunlu aday doğrulama listesi: Kapı 2/3, Sv30/50/65, uzmanlık, 65/180/365 defter/baraj, XP, PvE/Avcı/boss/grup, +5 Örs/Muska, 45 hamle, gerçek PG, paket tazeliği, replay, `b2_girdi_esitligi` | Devir §8 L115 | AÇIK — birleşik aday yok; `b2_girdi_esitligi` kümesi genişletildi (139 dosya, öz-denetim fark 0) | Birleşik aday; R28/R29-Opus |
| 2.6 | Aday dondurulmadan iki tohum kaydının kapsamı/etkin girdisi ve kullanılmış açık tohumların doğrulanması | Devir §8 L115 | AÇIK | R28/R29-Opus |
| 2.7 | 1024 replay (motor 93 veya sonraki yetkili motor) ve etkilenen replay/PG/etkin girdi kapıları birleşik adayda | Devir §12 L152, §8 L112, §11.4 L140, §7 L104 | AÇIK (geliştirici birleşiminde 1024/1024 bildirildi, `d66e52f` raporu §3; birleşik aday kanıtı değil) | R28/R29-Opus motor değişiklikleri |
| 2.8 | Opus R28/R29 adayının seçici entegrasyonu: 3 yönlü semantik diff, sürüm/etkin girdi denetimi, ürün paketinin yeniden üretimi; değişen etkin girdilerde kanıtın birleşik adayda doğrulanması | Devir §14 L177, L184 | AÇIK | R28/R29-Opus teslimi (ön kayıt `a44873b` alınmadı) |
| 2.9 | Ürün kit sürümü (`KIT_URUN = 2`) ve motor/kit sürüm kapısı uyumu | `B2_OPUS_859ef66_BIRLESIM_RAPORU.md` §3; devir §11.2 L138 | AÇIK | R28/R29-Opus (Ö2 Opus'ta) |
| 2.10 | O-3/O-9 ganimet önizleme UI bağlantısı (`codex.stage`, `codex.dungeon`), O-11 posta sil UI bağlantısı (`mail.delete`) | Devir §8 L116; `ORTAK_DOSYA_ISTEKLERI.md` | AÇIK (veri/sunucu `d66e52f`) | — |
| 2.11 | O-12 savaş sonu ezgisi | Devir §6 L98, §8 L116; birleşim raporu §2 | AÇIK — uygulanmadı | Kullanıcı kararı (ezginin sunucu doğrulamasından önce çalması); çift çalma riski |

## Sıra 3 — B3

| # | Kalem | Kaynak | Durum | Bağımlılık |
|---|---|---|---|---|
| 3.1 | 108 ekranın her biri ≥85, hedef 90 (6/46/56 yalnız kapsam grubu, tek iş); Tur5 84,29 / ≥85:55 / ≥90:12 / üç ret tarihsel; Kristal K düzeltmesinin yeniden puanlanması; iki Ustalık ret noktası (K-1) | Devir §12 L153; REV03 L111 | AÇIK | Özgün 1536×864 P35 referansı (erişildi) |
| 3.2 | V15 son ZIP entegrasyonu (31 kalem, 206 WebP); V13/V14/V15 ve Neon kaynaklarının kayıpsız birleşimi; §4 K kararlarının kalan işleri (K-3 canlı eşleme/kimlik, K-11 özgün arma bindirme, K-10 Yakut sözleşmesi vb.) | Devir §6 L97, §12 L153, §4 L62–75 | AÇIK | K-2/K-7 ürün farkları kullanıcı kararı; korumalı özgünlere yazma yok (K-3/K-4) |
| 3.3 | Çevrimiçi oyuncu listesinin kaldırılması (liste/sütun/başlık/boş yer ve yalnız ona ait bağlar); sohbet ve Çevrimiçi Ödüller korunur; TR/EN canlı doğrulama | Devir L17, §4 L75, §6 L97 | AÇIK | — |
| 3.4 | 432 temel kombinasyon (108×2 çözünürlük×2 dil) + ek gerçek durum/412×915 portrait, diğer halk bağlamı; 44px, 0 kritik kırpılma/çakışma | Devir §12 L153; PROTOKOL §4 | AÇIK | — |
| 3.5 | 17 doğru durum, 21 tarihsel çekim, 115 ses/animasyon (A/V), 32 kapanış; `bt.victory`, `orient.js` ve B3 ses/animasyon açıkları | PROTOKOL §2 B3, §4 | AÇIK | O-12 kullanıcı kararı (yalnız savaş sonu ezgisi) |
| 3.6 | Neon Rev3 (O-5/O-6/O-7/O-8/O-10, p33 şerit) ve O-2 birleşik paketli index.html + motor 93 üzerinde yeniden doğrulama | Devir §2.1 L39–40, §7 L104, §8 L116 | AÇIK | — |
| 3.7 | O-1 çizim/kadraj | Devir §6 L98 | AÇIK | — |
| 3.8 | Gerçek Chromium mobil emülasyonu (dokunmatik, 880×406, 667×375, ek 412×915; TR/EN) | Devir L17 | AÇIK | Fiziksel Android/iOS/Safari kapsam dışı (H-7) |

## Sıra 4 — P7-A → B4

| # | Kalem | Kaynak | Durum | Bağımlılık |
|---|---|---|---|---|
| 4.1 | P7-A: birleşik B2+B3+V15 adayında iki halk kısa smoke — giriş, temel döngü, savaş, çanta/Örs, ödül/ilerleme, kayıt, temel UI/A/V; engelleyici hata düzeltilir, sonuç mevcut kanıta kısa kaydedilir (ayrı faz/onay değil) | Devir L17, §12 L154; REV03 P7-A L246–250 | AÇIK | B2/B3 birleşik aday |
| 4.2 | B4: 667×375, CDP 4×, 1,6Mbit/750kbit/150ms, 3 soğuk/3 sıcak medyan <10 sn (hedef <6 sn); gerçek paket ve işlev regresyonu | Devir §12 L154; PROTOKOL §2 B4 | AÇIK | P7-A |

## Sıra 5 — B5 → B6-Ara

| # | Kalem | Kaynak | Durum | Bağımlılık |
|---|---|---|---|---|
| 5.1 | Paket kökü ve import yüzeyi fail-closed: tam kaynak kökünden paketleme, tazelik denetimi + hedef kök/manifest bağı, gerçek re-export bağları, `ACT.stage` işlevi, eksik girdide negatif test (13 data: eşlemesi yalnız tarihsel gözlem) | Devir §2.1 L42, §7 L105, §10 L131, §6 L98 | AÇIK — kusur henüz düzeltilmedi (§7 L105) | — |
| 5.2 | ≤511 yayın/Yapıt dosya sınırı (birleşim anında 493/511, rapor §5) | Devir §12 L155 | AÇIK (birleşik adayda) | V15 entegrasyonu dosya sayısını etkiler |
| 5.3 | H-4 / N1 mevcut araçla (`tools/yapit/uret.mjs` §5b, `dogrula.mjs`); gerçek birleşik Yapıt üzerinde | Devir §6 L99, §12 L155; PROTOKOL §2 B5 | AÇIK | — |
| 5.4 | Özel Yapıt ve erişim doğrulaması | Devir §3 L45, §12 L155 | AÇIK | Özel teslim erişimi ayrı operasyon şartı (devir L7, §4 L82) |
| 5.5 | İki halk tam rota ve kayıt/yenileme (`sandbox_test.js`, `b0_rota_guncel.js`) | Devir §12 L155; PROTOKOL §2 B5 | AÇIK | — |
| 5.6 | Gerçek PostgreSQL tam regresyon RC=0, 0 atlama | Devir §12 L155, §2.1 L41 | AÇIK | Geçerli birleşik aday |
| 5.7 | B6-Ara teslimi: sabit B6-Ara kaynak SHA, özel oynanabilir sürüm, kanıt/ham manifest, geri kurulum; her ZIP ≤30.000.000 bayt; kapanış matrisi yeni SHA ve doğrulanmış kanıtla güncel; gizli holdout HARİÇ | REV03 P7-A L248, §3 B6-Ara tanımı; devir §6 L96, §12 L155 | AÇIK | Açık zorunlu kusur varsa başarılı denmez; şerhli B6-Ara yalnız açık kullanıcı yetkisiyle (REV03 §3) |

Kalem sayısı: tamamlanan ön adım 4; açık iş kalemi 28 (B2 11, B3 8, P7-A/B4 2, B5/B6-Ara 7).

## Ek — KORANT_V51_BATU_NIHAI_DEVIR_2.md alımı (07.12.2026)

Kullanıcı nihai devir belgesini ayrıca gönderdi (`docs/B_KOORDINASYON/KORANT_V51_BATU_NIHAI_DEVIR_2.md`). Önceki plana göre farklar ve uygulanışı:

| Konu | Belge | Uygulama |
|---|---|---|
| Neon test desteği `c085d8d` | §3: yalnız beş belge/manifest; eski motor91 ağacı merge edilmez | Beş dosya `kanit_neon/b2_test_destek/` olarak dosya bazında alındı; ağaç birleştirilmedi. `PAKET_IMPORTMAP_TESHIS.md` 5.1 (paket import yüzeyi fail-closed) girdisidir |
| Neon kaynak `eed9a46` / kanıt `fd27d02`, Opus `859ef66`, Sarı `4aa1993` | §3 | Hepsi HEAD atası (doğrulandı) |
| S1/H1 için ortak motor değişikliği | §2: SHA'lı yama/arayüz isteği olarak Opus'a kayıt | `kanit_fable/b6/OPUS_ARAYUZ_ISTEKLERI.md`; iletişim otomatik varsayılmaz, kullanıcıya yol bildirilir |
| Nihai H1 1.024 açık prova ve Sv30/50/65 kapı ölçümleri | §4.2: mümkünse Opus teslimi bütünleşip etkin girdiler sabitlendikten sonra | Şimdiki koşular geliştirme provasıdır; Opus adayı sonrası yenilenecek (2.3, 2.5 AÇIK kalır) |
| R28/R29, Ö1/Ö2/Ö3/D-2 | §2 kesin ayrım | Batu ve iç ajanları üstlenmez; yalnız teslim alınır ve birleşik adayda doğrulanır |
| B3 ek kanıt | §5.3: 86/48 varlık kanıtı, KORU/reuse/canlı hedefler, 1x animasyon/ses ölçümü | 3.5 kapsamına eklendi |
| Her koşu kaydı | §5.5: amaç, SHA, etkin girdi, tohum, komut, ham sonuç, RC | Kanıt klasörlerinde uygulanır |
| Şerhli B6-Ara | §4.5: yalnız açık yetkilendirmeyle; R28/R29 açıkken zorunlu kapı PASS ilan edilmez | 5.7: Opus adayı gelmeden B6-Ara "başarılı" ilan edilmez; hazırlık sürer |


## Ek — GPT + Neon birleşik teknik desteğinin zorunlu kaynak alımı (07.12.2026)

Kullanıcının mevcut teslimi Batu'ya ulaştırma talimatıyla, yalnız mevcut 2.1–2.6 iş kalemlerine kaynak alım yönlendirmesi eklenmiştir. Yeni ürün görevi, ölçüt, yetki veya paralel geliştirici yok. Aktif geliştirme ve geçerli yerel checkpoint korunur.

**Alım sırası:** İlk güvenli checkpoint'te, en geç B2 2.1–2.6 işlerine geçmeden önce `team-b/integration` güncel yönetim kaydının §15'ini oku. İşler başlamışsa mevcut sonuçlarla uzlaştır. Sabit doğrulanmış kayıt: [BATU_SON_DEVIR_HAZIRLIK.md §15](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/e57aba47a90ecf2e32c731b9c7701a0c1c22425f/docs/B_KOORDINASYON/BATU_SON_DEVIR_HAZIRLIK.md). Salt okunur alternatif: `git fetch origin team-b/integration` ardından `git show FETCH_HEAD:docs/B_KOORDINASYON/BATU_SON_DEVIR_HAZIRLIK.md`. Integration ürün tabanı değildir; merge/reset/force push yapma.

§15'teki özel Drive kaynağından `KORANT_V51_GPT_NEON_FABLE_BIRLESIK_TEKNIK_TESLIM.zip` (402668 bayt) dosyasını çalışma ağacı dışında al. SHA-256 `95b125a10e8b4474fab139ba0b259bf0343a837187a2b364599332bf3b5b677d`; CRC, dış ve iç manifestler, `00_BASLA.md` ve özgün iç teslimler doğrulanmadan kaynak alımı tamamlandı sayılmaz. Aynı hash elindeyse tekrar indirme yok. Başarılı işleri koru; başarısız S1 statik çarpan deneylerini tekrarlama; açık altyapı kusurlarını ve zorunlu doğrulamaları mevcut görev kapsamında tamamla.

**Teslim makbuzu:** Mevcut dalındaki devam kaydında veya yeni `docs/B_KOORDINASYON/kanit_fable/b6/GPT_NEON_TEKNIK_ALIM_MAKBUZU.md` belgesinde gerçek erişim sonucu, ZIP SHA-256, manifest sonucu, kendi güncel aday SHA'n ve entegrasyon durumu kaydedilir. Yalnız gerçek baytlar ve doğrulama mevcutsa ALINDI yaz; erişim yoksa BLOCKED ve gerçek hata. Bu durumda yalnız bağımlı iş açık kalır, diğer izinli işler sürer. Makbuz ürün kabulü değildir.

Bu ek yalnız dokümantasyon değişikliğidir. Uzak dalda bu eki içeren commit yerel çalışma sırasında oluşmuşsa kendi commit'lerini ve değişikliklerini koruyarak normal Git uzlaştırması yap; force push, reset veya ürün kodu üzerine yazma yok. B0/B1 kapanışı, §14 dosya sahipliği ve tüm kabul sınırları korunur.


### Tarihsel REV02 alım kaydı — artık üstteki REV03 geçerli

Yukarıdaki eski asıl ZIP bilgisi tarihsel alım kaydıdır. **Önceki REV02 alım denemesi (BLOCKED; güncel talimat değil):** [güncel yönetim §15.2](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/BATU_SON_DEVIR_HAZIRLIK.md) (sabit doğrulama: `fd0af135ebf19e44da777c1b821c7507d632a8eb`). Dosya `KORANT_V51_GPT_NEON_FABLE_BIRLESIK_TEKNIK_TESLIM_REV02.zip`, 460040 bayt, SHA-256 `b23f6f10dea55c0af23c59542746ea9982614dcd08a58fd080983e3921f9456a`. 01–06 yamaları, önceki iki özgün ZIP ve kanıtlar tek arşiv içindedir. Ayrı Git kaynak dalı veya ikinci indirme yok. Kök 00_BASLA.md ile devam et; eski alım makbuzu şartı güncel hash'e uygulanır. [Takip #3](https://github.com/fatihkurnzz/korant-online-v51-team-b/issues/3). Mevcut iş ve yerel commit'leri koru; reset/force push yok.
