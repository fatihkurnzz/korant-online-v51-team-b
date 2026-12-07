# H1 bağımsız doğrulama altyapısı (REV02 §5) · B2 Opus

Kod: `tools/kabul/h1/` — `tanim.json` (dondurulmuş ölçüm tanımı; taahhüt listesi İÇERMEZ), `h1_kos.py` (koşucu), `h1_dogrula.py`
(koşucudan bağımsız doğrulayıcı ve kapı analizi), `cikar.mjs` (dondurulmuş ağaçtan yalnız veri), `ortak.py` (karma/kanonik JSON, etkin
girdi ve koşucu kimliği listeleri), `manifest_yap.py` (katman 2), `girdi_yap.py` (katman 3; tohum üretmez), `taahhut_kaydi_yap.py`
(katman 4, muhafız aracı), `negatif_test.py`, `sentetik_kabul_test.py` (gerçek CLI ile pozitif uçtan uca kabul testi, açık sentetik
tohumlar). **Gereksinim: Python ≥ 3.11** (`hashlib.file_digest`; koşucu ve doğrulayıcı denetler, `kosu.json surumler.python_gerekli`),
Node ≥ 22, doğrulayıcıda isteğe bağlı scipy (t değeri çapraz denetimi). Bu ortam: Python 3.13.18, Node 22.23.5, scipy 1.18.1.
Grok Build bulgularının (F1–F5, E1) kaydı: `GROK_BULGULARI.md`.

## 1. Kipler
| Kip | Amaç | Bağlar | Kabul kanıtı |
|---|---|---|---|
| `gelistirici` | kalibrasyon, hata ayıklama; `--sadece` alt küme, `--node` test sarmalayıcısı serbest | aday = HEAD (kirli ağaç kaydedilir) | HAYIR |
| `acik_prova` | açık geliştirici girdileriyle tam 16×64 uçtan uca prova | temiz ağaç, aday = HEAD, tanım/koşucu SHA'ları, prova değeri | HAYIR (`durum.json` sınıfı "açık prova — kabul kanıtı DEĞİL") |
| `bagimsiz_kabul` | ayrı, salt okunur ortamda gizli girdi | yukarıdakiler + önceden kayıtlı taahhüt, resmî snapshot değeri, ortak örneklem bildirimi, tohum ayrıklığı (yoğun bant dahil RET), çıktı git dışında, kaynak salt okunur | yalnız her şey geçerse |

## 2. Katmanlar (P2-H; döngüsel bağımlılık yok)
| Katman | Şema | Nerede | İçerik | Bağ |
|---|---|---|---|---|
| 1 tanım | `korant-h1-tanim/1` | aday ağacı `tools/kabul/h1/tanim.json` | sabit ölçüm tanımı | SHA'sı koşucu kimliğinde |
| 2 aday manifesti | `korant-h1-aday/1` (açık) | aday ağacı DIŞI | kip, aday commit (40 hex), `tanim_sha256`, `kosucu` (KOSUCU_DOSYALARI SHA'ları), `etkin_girdi_ozeti`, `snapshot_savas` | aday = HEAD, ağaçtan yeniden hesap |
| 3 gizli paket | `korant-h1-gizli/1` | muhafız ortamı; koşu çıktısına KOPYALANMAZ | `aday_manifest_sha256`, 16 ekonomi tohumu, baskın tohumu, `ortak_ornekler` | taahhüt = paket ham baytlarının SHA-256'sı |
| 4 taahhüt kaydı | `korant-h1-taahhut-kaydi/1` | aday ağacı ve çıktı DIŞI | tek kayıt `{taahhut, aday_manifest_sha256, kayit_tarihi, yetkili}` | kaydın SHA-256'sı koşudan önce bildirilir (`--taahhut-kaydi-sha`) |

Sıra: tanım → koşucu kimliği → manifest → gizli paket → taahhüt → kayıt; hiçbir katman sonrakini okumaz. Etkin girdi kümesi
(`ortak.ETKIN_DOSYALAR` + `oyun-son/shared/**`) F3 ile `tools/kabul/holdout_on_kontrol.py`, `test/denge/kabul.py`,
`test/denge/TOHUM_KAYDI.json`'u da içerir; ilk ikisi ayrıca koşucu kimliğindedir. Koşucu her dosyayı **bir kez** okur, SHA'sını
karşılaştırır ve aynı baytları ayrıştırır; fazla/eksik alan RET.
Bağımsız kabulde fail-closed: `--taahhut`, `--taahhut-kaydi`, `--taahhut-kaydi-sha` zorunlu; kayıt aday ağacı ve çıktı dışında;
kayıt SHA'sı bildirilenle aynı; taahhüt kayıtta tek; kayıt bu manifest için; resmî `snapshot_savas` dolu; `ortak_ornekler` zorunlu ve
çakışma/yoğun bant RET; çıktı git deposu dışında; kaynak salt okunur. `hesaplama_tamam` (altyapı geçerli + tam kapsam) ile
`kabul_kaniti` (yalnız bağımsız kabul kipi + hesaplama tamam + Kapı 1 + XP) ayrı alanlardır (F4).

## 3. Sabit örnekleme parametreleri ve gerekçesi
- 16 blok × (8 uzmanlık × 4 kademe × 2 halk) = 1.024 yörünge; blok içinde tek ekonomi tohumu (b2_ekonomi.py ile aynı);
  `tohum_indisi = blok*64 + j` (j: uzmanlık sırası × kademe × halk takası).
- Ekonomi 70 gün, politika tavanı 70 (b2_ekonomi.py). Baskın ufku 65 gün; beklenen 18 baskın günü (UTC+3 cumartesi/pazar, başlangıç
  2026-12-01) koşucuda ve doğrulayıcıda ayrı ayrı denetlenir; günlük hak 3.
- Baskın tohumu: `(OFF + ((tohum_indisi*128 + gün − 1)*1024 + k) * 0x9e3779b1) mod 2^32` (koz_gercek.mjs `SEED_INDEX` şeması).
- **Snapshot başına savaş (N): resmî değer YOK** → `tanim.json snapshot_savas.resmi = null`, `KARAR_BEKLIYOR`. Kabul kipi başlamaz.
  Açık prova dondurulmuş prova değeri **64** ile koşulur (koşucu varsayılanı; adayların en büyüğü). Tohum formülü N'den bağımsız
  olduğundan ham kanıt ön ek özelliğini taşır; ancak P2-H gereği doğrulayıcıdaki ön ek (N=3/8) çözümlemesi KALDIRILDI ve prova
  sonuçları N seçimi için çözümlenmez (varsayımlar: `SNAPSHOT_VARSAYIM_VE_KOZ_GERIBESLEME.md`).
- Kapı 1: yörünge başına `Σ_gün 3·ortalama(payUnits)/1.024.000`; birim = blok ortalaması; 16 blok ortalamasından Student-t (15 sd)
  %95 GA; aralığın tamamı [0,285; 0,315]. XP: kademe başına 65. seviye günü ortalaması 40/36/32/28 ±1 (tüm yörüngeler ulaşmalı).

## 4. Kesintiden güvenli devam
Her yörünge `yorunge/.deneme-<etiket>-*` içinde koşar; ekonomi ve baskın stderr'i her denemede **yeni dosya**; çıkış kodu, stderr içeriği
(beklenen tek satır dışı = yutulmuş istisna şüphesi → GEÇERSİZ), takvim, savaş sayısı, tohum formülü, sabit noktalı ödeme üretimde
denetlenir; `tamam.json` (koşu kimliği = `kosu.json` SHA-256, ortam, komut, dosya karmaları) atomik yazılır ve dizin atomik taşınır.
Yeniden çalıştırmada yarım denemeler silinir (`isletim.jsonl` kaydı), tamamlanmış yörünge koşu kimliği ve karmalar eşleşirse
kullanılır, eşleşmezse koşu DURUR. Değişken veri (süre, makine, pid) yalnız `isletim.jsonl`'de; bilimsel dosyalar `ekonomi.json`,
`anlik.jsonl.gz` (mtime=0 gzip), `baskin.jsonl`.

## 5. Bağımsız doğrulayıcı (`h1_dogrula.py`) — koşucuyu import etmez
Koşu kimliği; etkin girdilerin kaynakta yeniden karması; koşucu/tanım SHA'ları; girdi ↔ taahhüt; beklenen yörünge kümesinin tamamı
(eksik/tekrarlı/fazla/yarım RET); her ham dosyanın karması; anlık görüntü ↔ baskın satırı (seviye, kuşanılan eşyalar); yasal kuşanım
(artı ≤ Örs tavanı); takvim; savaş sayısı; tohum formülü; ödemenin ham D/H/A/M/C/hamle/etkin/boss canından Python'da bağımsız
yeniden hesabı (katki.js sabitleri veri olarak); ortam değişkenleri ve komutlar. Çıktı: `analiz.json` (gizli bölüm: koşu dizininde) ve
`ozet_disari.json` (yalnız izinli özet: tohum/komut/ortam/ham satır yok). Durumlar ayrıdır: `kosu_bitti`, `altyapi_gecerli`, `kapi1`,
`xp`, `kabul_kaniti` (yalnız bağımsız kabul kipinde ve her şey geçerliyse).

## 6. Komutlar (gizli değer yok)
```
# açık prova / geliştirici (temiz ağaç, aday = HEAD)
python3 tools/kabul/h1/manifest_yap.py --kip acik_prova --snapshot-savas 64 > <ağaç dışı>/aday_manifest.json
python3 tools/kabul/h1/girdi_yap.py --manifest <…>/aday_manifest.json --tohumlar <açık tohum dosyası> > <…>/paket.json
python3 tools/kabul/h1/h1_kos.py <çıktı> --kip acik_prova --manifest <…>/aday_manifest.json --girdi <…>/paket.json --jobs 4   # kesintide aynı komut
python3 tools/kabul/h1/h1_dogrula.py <çıktı> --kaynak <dondurulmuş ağaç> --iddia acik_prova --cikti <çıktı>/analiz.json
# testler
python3 tools/kabul/h1/negatif_test.py --calisma <boş dizin>
python3 tools/kabul/h1/sentetik_kabul_test.py --calisma <git dışı boş dizin>     # ana ağaç temiz olmalı
# bağımsız kabul (ayrı ortam; muhafız katman 3–4'ü hazırlar; kaynak chmod -R a-w; çıktı git dışında)
python3 tools/kabul/h1/manifest_yap.py --kip bagimsiz_kabul --snapshot-savas <resmî N> > aday_manifest.json
python3 tools/kabul/h1/girdi_yap.py --manifest aday_manifest.json --tohumlar <gizli> > gizli_paket.json         # muhafız
python3 tools/kabul/h1/taahhut_kaydi_yap.py --kayit <kayıt> --taahhut <sha256(gizli_paket)> --manifest aday_manifest.json --yetkili <ad>  # muhafız; çıktı = kayıt SHA'sı
python3 tools/kabul/h1/h1_kos.py <çıktı> --kip bagimsiz_kabul --manifest aday_manifest.json --girdi gizli_paket.json \
        --taahhut <sha256> --taahhut-kaydi <kayıt> --taahhut-kaydi-sha <bildirilen SHA>
python3 tools/kabul/h1/h1_dogrula.py <çıktı> --kaynak <ağaç> --iddia bagimsiz_kabul --girdi gizli_paket.json
```

## 7. Bağımsız doğrulama için kalan engeller
1. `snapshot_savas` resmî değeri (kullanıcı/ölçüm kararı; adaylar 3 / 8 / 64). Doluncaya kadar kabul kipi fail-closed RET.
2. Taahhüt kaydı: H1 için yeni taahhüt ve kayıt yalnız yetkili muhafız tarafından, aday dondurulduktan ve manifest üretildikten sonra
   (katman 4 aday ağacına yazılmaz; döngü yok). `ba30599b…` DEĞİŞMEDİ; ön-görüntü biçimi belgesiz olduğundan H1 için kullanılmaz.
3. Ayrı ortam (salt okunur kaynak, git dışı çıktı) — doğrulayıcı (Neon/Grok Build) tarafından sağlanmalı.
4. Kapı 2/3 (eşit bütçe uzmanlık oranı, Sv30/50/65 eşya oranı, 65/180/365 defter) bu koşucunun kapsamı dışında; mevcut
   `b2_h1_gates.py --gear/--equal` ve defter araçlarıyla ayrıca.
5. `test/denge/TOHUM_KAYDI.json` etkin girdidir: yanmış tohum kaydı güncellemesi manifesti değiştirir → nihai aday dondurulmadan önce yapılır.
