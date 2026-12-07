# D-2 — kurulum freni üyelik seyreltmesi (07.12.2026, Opus; teşhis + mekanik düzeltme)

## Teşhis (cap = 0,2 yeterliliği, yalnız teşhis kipi)
Mini tur 2 (TC2, kit v1) sonrası iki tohumda kalıcı tek ihlal: Sv63 Bozan–Alaz 20,2 (Alaz:alt seçili, olağandan ~+8–10).
`tools/denge/fren_tani.mjs` / `uyelik_tani.mjs` (imza dökümü `imza_kitv1_54sv.json.gz` ile):
- Sv63 standart Alaz çapaları q: olağan −1,202, alt −1,350 (Δq 0,148 < wq 0,35; c eşit). Yumuşak üyelik exp(−3·uzaklık²) →
  alt kurulum KENDİ çapasında üyelik (alt) 0,63, olağan çapada 0,37 → net 0,26.
- KUR satırı d_alt = −0,20 (kalibratör `Math.max(−cap, …)` ile kesti = hedefe ulaşamadı) → etkin fren **−0,045**; z = 0.
- Sonuç: **tavan 0,2 bağlamıyor**; motor ve kalibratör frenin ~%74'ünü üyelik seyreltmesinde kaybediyor. Aynı yapı yakın
  çapalı her uzmanlıkta (özellikle Sv58–65 standart) etkin freni d'nin bir kesriyle sınırlar. Tablo turlarıyla kapanmaz (yapısal).

## Mekanik düzeltme (genellenebilir; tablo şeması `MEYDAN_KURULUM.norm: 1`)
`kurulumFreniNorm`: e_p = clamp((m_p(imza) − m_p(olağan çapa)) / (m_p(p çapası) − m_p(olağan çapa)), 0, 1); fren = Σ e_p·(d_p + z_p),
toplam [−cap, 0]. Çapada tam d, olağanda 0, arada tekdüze; ayırt edilemeyen çapa (payda ≤ 1e-6) frenlenmez.
Değişmeyenler: cap 0,2, ww 0, wq/wc, imza boyutları, güçlendirme yasağı, olağan kurulum freni 0, ölçüm/koşucu.
Eski tablolar (alan yok) eski formülle birebir: `test/birim/fren_norm.mjs` 200.000 rastgele girdi + çapa/tavan testleri GEÇTİ.
Aynı TC2 verisiyle Sv63 Alaz:alt etkin freni −0,045 → −0,177.
Replay: 1.024 kayıt külliyatı V11/V19/V82/V90 (v90 `duelMult` yolu) → etkilenmez. v91–93 canlı Meydan kayıtları her tablo
değişikliğinde olduğu gibi tablo sürümüne bağlıdır (önceki ürün tablolarında da sürüm kapısı yoktu) — entegrasyon notu.
