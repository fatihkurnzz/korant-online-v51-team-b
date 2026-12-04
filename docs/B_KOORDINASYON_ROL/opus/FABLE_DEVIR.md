# B2-01 → Fable devir kaydı (Opus, 05.12)

Amaç: Fable'ın geçmiş araştırmayı yeniden yapmadan devralması. Ayrıntı ve ham kanıt: `BULGULAR_B2.md` (K1–K16), `BASARISIZ_ADAYLAR.md`,
`KOSU_GUNLUGU.md`, `kanit/` (+`SHA256SUMS`), araçlar `arac/`. Dal: `team-b/opus-balance`. Mühürlü aday SHA ve son doğrulama: `DURUM.md`.

## 1. Teslim edilen mekanik ve tablo değişiklikleri (yalnız solo PvP: `Battle.soloPvp()`)
| Kimlik | Dosya | Ne | Neden (kanıt) |
|---|---|---|---|
| K12 / B2-A9 | battle.js (motor **v92**) | `fork()` kopyası `aiFork`; v≥92'de kopyada `duelM` = 1 | Denge çarpanı akıllı otonun kararını kesintili çeviriyordu (Sv53 Sur–Yaran %1 çarpanla 82→23) |
| K13 / B2-A11 | battle.js | `worth()`: son karşılıktaki rakip için `1,95 + 0,2·min(1, lsOverkill/maxHp)` | İlk oynayan aşırı hasar kıyasını görmüyordu (ilk hamle 45–47 → ~51–52) |
| K15 | meydan-denge.js | `kurulumFreni(…, o)`: `K[L].z[p][katman][k*8+o]` kurulum × rakip uzmanlığı freni; toplam [−cap, 0] | R29 kurulum çifti baskınlığı; ortalama fren (d) ikili eşleşmeyi tutamıyordu |
| tablolar | meydan-denge.js | MEYDAN_UZMAN (v92, iki bağımsız N=200 inceltme ort.), MEYDAN_KURULUM d (KURJ) + z (artımlı tam matris kalibrasyonu) | NI-2(a) örneklenen yan stat tanımı (dondurulmuş `0c24d83`) |

Değişmeyen ürün kuralları: fren tavanı `cap 0,2` (Rehber "en çok ~%10"), "zayıf kurulumlar güçlendirilmez", `ww 0`, 45 aktör hamlesi,
NI-2(a) ölçüm tanımı, R28/R29 eşikleri. Rehber metni için Neon'a **NI-3** (çift fren cümlesi; `ui-rehber.js`, `en-ui.js` — Opus dosyası değil).
`pk-*` paketleri bu dalda üretilmedi; birleşimde `NODE_PATH=<esbuild 0.28.2, acorn, acorn-walk> node tools/paket/paketle.mjs` (kopyada denendi, `paket_taze` GEÇTİ).

## 2. Kanıtlanmış kök nedenler (yeniden araştırmayın)
- K5/K7: eski koşucu nadir yan statları örneklemiyordu → NI-2(a) (Codex `0c24d83`, Dot kabul). Eski tablolar o yapıntıya kalibreydi.
- K8/K10: Sv13 Sur–Otacı "uçurumu" kritik vuruş varyanslı yarışın doğal eğimi (≈5 puan/%1 çarpan); zar genişliği (B2-A6) ve kilit birikimi (B2-A7) RED.
- K11: `r28_actual.mjs` savaş tohumu yalnız n'ye bağlı → aynı n bütün eşleşme/seviyelerde aynı zar akışı; N=50 tek tohum kümesi karar için yetersiz.
- K12: denge çarpanı → oto kararı (çözüldü, v92). K13: ilk hamle asimetrisi (çözüldü). K15: meta kayması (seçili kurulumla düzeltme yakınsamaz; tam matris + uygulanabilir küme V gerekir).
- K16: ilk hamle seviyeye özgü yüksek (Sv36/39 ≈53,5–56); K13 ağırlığı bunu merkezlemez (taranmış: 0,10/0,15/0,20).

## 3. Başarısız / üretime alınmayan adaylar
B2-A0, A1 (K2 kıyas kuralı), A2 (sabit zar freni), A3 (tek katman), A6 (zar genişliği), A7 (kilit birikimi), A10 (ilk hamle marjsız),
A13a (seçili meta ile çift fren, yakınsamadı), A14 (`son_duzelt.py` y/X son düzeltmesi: meta kaydı, R29 kötüleşti — §5). Ayrıntı `BASARISIZ_ADAYLAR.md`.

## 4. Araçlar (yeniden kullanılabilir)
- `arac/hucre_olc.mjs`: dondurulmuş `meydan_kalibre.mjs` + yalnız `HUCRE` bloğu (blok dışı SHA-256 = `82376710…48bb`); ayna dizinde koşar
  (`/tmp/.../hk/tools/denge` + `hk/test/denge` → `test/denge`). `arac/artimli.py plan|birlestir`: tam bağımlılık parmak izi + %2 bayt eşitlik
  denetimi (tur 3–9: 286.000+ maç, 0 fark). `arac/cift_fren2.py`: V × V çift fren güncellemesi. `arac/r29_karsilastir.py`: R28/R29 kapı özeti.
- Geliştirici tohum kuralı: 300M–899M (kabul/holdout ≥ 900M; `kabul.py`). Kullanılan tabanlar `KOSU_GUNLUGU.md`.

## 5. Son durum ve açık riskler (DURUM.md'de güncel sayılar)
- Mühürlü aday B2-A15 (= `kanit/k17_dogrulama_ham.tar.gz` içindeki `mdM9.mjs`), geliştirici doğrulaması (dondurulmuş 0c24d83, yeni tohumlar):
  R28 N=200 (660M): sert 0 · uzmanlık 1 (Sv50 Sur 54,6) · ilk hamle dışı 1 (Sv39 55,1). R29 N=200 NT=10: 650M → sert 5 · uzmanlık 7 · ilk 1;
  670M → sert 30 · uzmanlık 17 · ilk 1 (K17 tohum duyarlılığı). B0: R28 1, R29 sert 210 / uzmanlık 108. PvE/Avcı/boss/grup/akın birebir,
  1024 replay eşit. **Özgün R29 kapısı (sert 0, uzmanlık 0) geliştirici ölçümünde KARŞILANMIYOR**; kalanlar ürün kuralı sınırında (aşağıda).
- Ürün kuralı sınırındaki R29 hücreleri: fren tavanında (−0,2) kalan ve zayıf Otacı:alt'ın taraf olduğu eşleşmeler (Sv20/44/45 vb.);
  ancak tavanı yükseltmek ya da zayıf kurulumu güçlendirmek (ürün kararı) ile kapanır → Neon/kullanıcı kararı.
- R29 turnuva seçimi gürültüsü (NT=10): seçimler tohum kümesine göre değişir (aynı tablo farklı tohumda farklı meta); tekil kötü seçimler
  (ör. %94–99 kaybeden profilin seçilmesi) R29 sert ihlali üretebilir.
- İlk hamle: holdout'ta tek tük 55 aşımı olası (K16).
- Sv65 Köz: §7 (Fable sorumluluğunda).

## 6. Fable için sıradaki adımlar
1. Neon birleşik adayı (Opus B2-01 + düzeltilmiş Codex Köz) dondurunca: Sonnet denetim alt ajanı `04_SONNET_ALT_AJAN_GOREVI.txt` ile
   R28/R29 ayrı 54×200 + PvE/grup/replay, ikame holdout (`ba30599b…71f75`, tohumlar GPT/Dot'ta). Opus/Fable holdout seçmez.
2. Holdout sonucu R29/ilk hamle açık kalırsa: önce §5'teki ürün kararı (tavan / güçlendirme yasağı) netleşmeli; tablo tarafında kör tekrar yapılmamalı.
3. B4 (optimizasyon) → B5 (oynanabilir Yapıt) → B6 (bağımsız denetim); kullanıcı ara onayı kaldırıldı, bağımsız teknik kabul korunur.
   H-4 (`team-b/artifact`: `tools/yapit/*`, `uzanti_uyarla.py`, `dogrula.mjs` N1 zaman aşımı) Opus'ta başlanmadı.
4. B3'te Opus'a atanmış ses/animasyon olay kusurları bu oturumda ele alınmadı (B2 önceliği).

## 7. Sv65 Köz — B2-01 savaş değişikliklerinin etkisi (kullanıcı kararı: kalan ölçüm ve çözüm Fable'da; kabul kriterleri değişmez)
- Durum (Neon DURUM.md): Codex Köz adayı `516f610`/`c3e0bed` GitHub #2 Dot kararıyla REVISION_REQUIRED; H1 = 0,30 kesin ürün kararı
  (`B2_KOZ_URUN_KARARI_H1.md`), 3 kapı: (1) kişisel katkı blok %95 GA ⊆ [0,285; 0,315], (2) uzmanlık en yüksek/en düşük ≤ 1,50 +
  8×4×2 dağılım + Sv30/50/65 Nadir +7/+5 ∈ [1,15; 1,30] + XP 40/36/32/28 ± 1, (3) botsuz 65/180/365 gün defter + baraj=0 Normal 65g ≥ 1 Köz
  rotası; Sonnet 16×64 = 1.024 yörünge bağımsız doğrulaması. Codex'ten yeni iş beklenmez.
- B2-01 değişiklikleri (`battle.js` v92 K12/K13, `meydan-denge.js` y/X/d/z) YALNIZ `Battle.soloPvp()` yolunda etkilidir; PvE/grup/baskın/
  klan bossu/akında `duelM` = 1. Kanıt (K14): `test/pve/dogrula.sh` stage, tier, depth, kule, seal, rift, well (Avcı Seferi), baskın
  (Dünya Baskını), clanboss, merdiven kule, akın — taban ile aday kök yolu/süre dışında birebir aynı; grup 56/56 bayt aynı; 1024 replay eşit.
  → Dünya Baskını kişisel katkısı (Köz H1) ve PvE tabanlı Köz/XP/eşya ölçümleri B2-01'den etkilenmez.
- Etkilenebilen tek yol: eşya katkısının Meydan düellosu üzerinden ölçüldüğü kapılar (ör. Sv65 Nadir +7/+5 düello katkısı). Bunlar
  mühürlü B2-01 aday SHA'sında (DURUM.md) yeniden ölçülmeli; nadir katmanda düello çarpanı ve kurulum freni değişti.
- Kısıtlar: jamadar/arbalet (CX-1/CX-2) için savaş tarafında çift telafi yapılmadı ve yapılmamalı (`B2_OLCUM_TANIMI_NI2.md` yasağı);
  eşya/ekonomi dosyaları (`items.js`, `katki.js`, `economy*`, `premium*`) B2-01'de değişmedi.
