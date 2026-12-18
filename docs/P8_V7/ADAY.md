# P8 V7 aday kaydı

- Görev sürümü: **V3 + tek son mesaj** (Fable + Astra düzeni)
- Durum: **İNCELEME ADAYI** — geliştirici teslimi. Bağımsız kabul, P9-R ve P9-D yapılmadı; nihai kabul ilan edilmez.
- Ürün dalı: `team-b/batu-devam`
- Ürün SHA: **`e28ff7a34637dd27bcb8da4672e15560d99c424b`**
- Teslim tarihi: 18.12.2026
- Kanıt dizini: `docs/P8_V7/e28ff7a34637dd27bcb8da4672e15560d99c424b/` (dal `team-b/p8-v7-fable`): `FABLE.md` (bulgu → düzeltme → test eşlemesi), `UNITY_CAPRAZ.md`, `DEVIR.md`, `kanit/`
- Denetim tarihçesi (korunur): Astra 2 ve Neon raporları ilk aday **`fa0c9c2003acf70952ef6fe85de6e5fad7b6f9f9`** üzerindedir (`team-b/p8-v7-astra2`, `team-b/p8-v7-neon` → `docs/P8_V7/fa0c9c20…/`). Aday kaydından sonra `e9ad90a2`'ye geçildi (A2-01; düzeltilmiş beyan `FABLE.md` §0). Eski adayların sonuçları bu adaya taşınmaz.
- Kalan engeller:
  - P9-R: web düzeltmelerinin bu SHA'da Astra tarafından hedefli yeniden doğrulanması (`DEVIR.md` §1).
  - P9-D: bağımsız muhafız, dış ön kayıt ve tek gerçek koşu yok → **BLOCKED**. Fable gizli girdiye erişmedi, tohum/taahhüt üretmedi.
  - Özel Yapıt güncellenmedi: sunucu paylaşım durumunu herkese açık bildirdi; kamusal yayın yasağı nedeniyle yeni sürüm gönderilmedi (Yapıt `e9ad90a2` derlemesinde). Sahibi erişimi yeniden özele alırsa `e28ff7a3` derlemesi (manifest `4b264312…`) yüklenebilir.
  - Unity: UC-01 (kurallar web'in gerisinde) dahil `UNITY_CAPRAZ.md`; Android/Editor yapılmadı.
  - Açık bulgular: NEON-V3-03'ün ölçülmeyen kısmı, A2-04 B4 soğuk başkent, A2-06, A2-07, A2-08, A2-09 (karar), Unity tarafı (`UNITY_CAPRAZ.md`), gerçek cihaz.
