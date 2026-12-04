# Opus · DURUM

- **Durum: SEALED_CANDIDATE (B2-01) — Fable'a devir.** Mühürlü aday = bu dosyayı içeren commit (`team-b/opus-balance`).
  Özgün R29 kapısı geliştirici ölçümünde KARŞILANMIYOR (aşağıda); kalan ihlaller ürün kuralı sınırında (K15/K17).
- Taban: `team-b/integration` 22b8db8 (oyun kaynağı 6854423) · motor **v92** · koşucu dondurulmuş `0c24d83` (5 dosya SHA-256 birebir).
- Aday dosyaları (SHA-256):
  - cd799760d36d942e6036e9ca7b9afa7717662b8e9d86d05b5eb8a78c36f7e2f0  oyun-son/shared/meydan-denge.js
  - 418e02041e0a28905893ece41bf3c951e9dd7f41d310f65bf9e59d721931baa7  oyun-son/shared/battle.js
  `meydan-denge.js` = `kanit/k17_dogrulama_ham.tar.gz:mdM9.mjs` (B2-A15). Başka oyun dosyası değişmedi (`git diff 22b8db8 -- oyun-son`).
- **Son doğrulama (geliştirici, yeni tohumlar; holdout değil):**
  | Ölçüm | Sert | Uzmanlık | İlk hamle dışı | Beraberlik |
  |---|---|---|---|---|
  | R28 N=200, OFF 660M | 0 | 1 | 1 | ≤ %0,3 |
  | R29 N=200 NT=10, OFF 650M | 5 | 7 | 1 | ≤ %0,3 |
  | R29 N=200 NT=10, OFF 670M | 30 | 17 | 2 (Sv40 55,04 · Sv41 55,70) | ≤ %0,3 |
  | B0 (karşılaştırma) | R28 1 / R29 210 | R29 108 | R29 1 | — |
- Regresyon: PvE (stage/tier/depth/kule/seal/rift/well=Avcı Seferi/baskın=Dünya Baskını/clanboss/merdiven/akın) taban ile birebir;
  grup 56/56 bayt aynı; replay 1024/1024 (v92); `test/calistir.sh` 36 GEÇTİ, 1 KALDI = paket tazeliği (pk-* birleşimde üretilir;
  kopyada `paketle.mjs` sonrası GEÇTİ). Kanıt: `kanit/k14_*`, `kanit/k17_calistir.log`, `kanit/k17_replay.json`.
- Açık: R29 tohum duyarlılığı ve tavan/güçlendirme sınırındaki hücreler (K15, K17); ilk hamle Sv36/39 (K16); Rehber metni NI-3 (Neon);
  Sv65 Köz değerlendirmesi Fable'da (FABLE_DEVIR §7); H-4 ve B3 ses/animasyon işleri başlanmadı.
- **Bağımsız kanıt denetimi (Sonnet alt ajanı, yeni simülasyon yok, ca728f7 üzerinde):** 9 maddenin 8'i GEÇTİ — HEAD/temiz ağaç,
  SHA256SUMS 16/16, dondurulmuş 5 koşucu SHA-256, `hucre_olc.mjs` blok dışı = `82376710…48bb`, oyun farkı yalnız 2 dosya ve SHA'lar,
  `mdM9.mjs` = `meydan-denge.js` bayt aynı, replay 1024/1024 + log, K15 eşitlik 242.000 maç/0 fark. Ham dosyalardan bağımsız yeniden hesap:
  R29 650M 5/7/1 ve R28 660M 0/1/1 birebir; R29 670M ilk hamle 1 değil **2** (Sv40 55,04, Sv41 55,70) → bu dosyada düzeltildi.
- Devir: `FABLE_DEVIR.md`. Başarısız adaylar: `BASARISIZ_ADAYLAR.md` (üretime alınmadı).
- ŞİMDİ UYANDIRILACAK OTURUMLAR: **Neon** (B2-01 mühürlü aday SHA'sı; birleşik aday ve Sonnet bağımsız kabulü için), **Fable** (devir).
