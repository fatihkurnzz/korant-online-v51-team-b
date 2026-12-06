# H1 bağımsız doğrulama altyapısı (REV02 §5) · B2 Opus

Kod: `tools/kabul/h1/` — `tanim.json` (dondurulmuş ölçüm tanımı), `h1_kos.py` (koşucu), `h1_dogrula.py` (koşucudan bağımsız doğrulayıcı
ve kapı analizi), `cikar.mjs` (dondurulmuş ağaçtan yalnız veri: katkı sabitleri, Örs tavanları), `ortak.py` (karma/kanonik JSON),
`girdi_yap.py` (girdi dosyası; tohum üretmez), `negatif_test.py`. Koşucu SHA'ları girdi dosyasına ve koşu manifestine bağlanır.

## 1. Kipler
| Kip | Amaç | Bağlar | Kabul kanıtı |
|---|---|---|---|
| `gelistirici` | kalibrasyon, hata ayıklama; `--sadece` alt küme, `--node` test sarmalayıcısı serbest | aday = HEAD (kirli ağaç kaydedilir) | HAYIR |
| `acik_prova` | açık geliştirici girdileriyle tam 16×64 uçtan uca prova | temiz ağaç, aday = HEAD, tanım/koşucu SHA'ları, prova değeri | HAYIR (`durum.json` sınıfı "açık prova — kabul kanıtı DEĞİL") |
| `bagimsiz_kabul` | ayrı, salt okunur ortamda gizli girdi | yukarıdakiler + önceden kayıtlı taahhüt, resmî snapshot değeri, ortak örneklem bildirimi, tohum ayrıklığı (yoğun bant dahil RET), çıktı git dışında, kaynak salt okunur | yalnız her şey geçerse |

## 2. Girdi şeması (`korant-h1-girdi/1`; fazla/eksik alan RET)
```json
{"sema":"korant-h1-girdi/1","kip":"acik_prova|gelistirici|bagimsiz_kabul","aday":"<40 hex>","tanim_sha256":"<tanim.json>",
 "kosucu":{"tools/kabul/h1/h1_kos.py":"…","h1_dogrula.py":"…","ortak.py":"…","cikar.mjs":"…","tanim.json":"…"},
 "snapshot_savas":64,"ekonomi_tohumlari":[16 benzersiz tam sayı],"baskin_tohumu":n,
 "ortak_ornekler":{"r28_seed":n,"r29_seed":n},   // bağımsız kabulde zorunlu (çakışma denetimi)
 "not":"…"}
```
Taahhüt = girdi dosyası ham baytlarının SHA-256'sı. Koşucu dosyayı **bir kez** okur, SHA'sını taahhütle karşılaştırır ve **aynı
baytları** ayrıştırır. Kabulde taahhüt `tanim.json kabul_taahhutleri` listesinde önceden kayıtlı olmalıdır.

## 3. Sabit örnekleme parametreleri ve gerekçesi
- 16 blok × (8 uzmanlık × 4 kademe × 2 halk) = 1.024 yörünge; blok içinde tek ekonomi tohumu (b2_ekonomi.py ile aynı);
  `tohum_indisi = blok*64 + j` (j: uzmanlık sırası × kademe × halk takası).
- Ekonomi 70 gün, politika tavanı 70 (b2_ekonomi.py). Baskın ufku 65 gün; beklenen 18 baskın günü (UTC+3 cumartesi/pazar, başlangıç
  2026-12-01) koşucuda ve doğrulayıcıda ayrı ayrı denetlenir; günlük hak 3.
- Baskın tohumu: `(OFF + ((tohum_indisi*128 + gün − 1)*1024 + k) * 0x9e3779b1) mod 2^32` (koz_gercek.mjs `SEED_INDEX` şeması).
- **Snapshot başına savaş (N): resmî değer YOK** → `tanim.json snapshot_savas.resmi = null`, `KARAR_BEKLIYOR`. Kabul kipi başlamaz.
  Açık prova dondurulmuş prova değeri **64** ile koşulur (koşucu varsayılanı; adayların en büyüğü). Tohum formülü N'den bağımsız
  olduğundan (k. savaşın tohumu N'ye bağlı değil) aynı ham kanıt **ön ek** olarak N=3 ve N=8 için de çözümlenir (`analiz.json onek`);
  bu bilgi amaçlıdır, resmî değer seçimi değildir.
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
python3 tools/kabul/h1/girdi_yap.py --kip acik_prova --snapshot-savas 64 --tohumlar <açık tohum dosyası> > girdi.json
python3 tools/kabul/h1/h1_kos.py <çıktı> --kip acik_prova --girdi girdi.json --jobs 4        # kesintide aynı komut
python3 tools/kabul/h1/h1_dogrula.py <çıktı> --kaynak <dondurulmuş ağaç> --iddia acik_prova --cikti <çıktı>/analiz.json
python3 tools/kabul/h1/negatif_test.py --calisma <boş dizin> --prova <çıktı>
# bağımsız kabul (ayrı ortam; çıktı git dışında; kaynak chmod -R a-w):
python3 tools/kabul/h1/h1_kos.py <çıktı> --kip bagimsiz_kabul --girdi <gizli girdi> --taahhut <kayıtlı SHA-256>
```

## 7. Bağımsız doğrulama için kalan engeller
1. `snapshot_savas` resmî değeri (kullanıcı/ölçüm kararı; adaylar 3 / 8 / 64).
2. Taahhüt kaydı: `ba30599b…` ön-görüntü biçimi ve kapsamı belgesiz; H1 için yeni taahhüt ayrı muhafaza ortamında, aday ve koşucu
   dondurulduktan sonra (`tanim.json kabul_taahhutleri`'ne eklenmesi tanım dosyası değişikliğidir → koşucu kimliği değişir; bu nedenle
   kayıt dondurma sırasında yapılmalıdır).
3. Ayrı ortam (salt okunur kaynak, git dışı çıktı) — doğrulayıcı (Neon/Grok Build) tarafından sağlanmalı.
4. Kapı 2/3 (eşit bütçe uzmanlık oranı, Sv30/50/65 eşya oranı, 65/180/365 defter) bu koşucunun kapsamı dışında; mevcut
   `b2_h1_gates.py --gear/--equal` ve defter araçlarıyla ayrıca.
