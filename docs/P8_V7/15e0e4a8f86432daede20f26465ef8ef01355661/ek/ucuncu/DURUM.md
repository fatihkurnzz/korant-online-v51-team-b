# Üçüncü tur · DURUM (canlı kayıt; her teslimde güncellenir)

Web tabanı `15e0e4a8f86432daede20f26465ef8ef01355661` (değiştirilmez). Rapor dalı başlangıcı `fe9c692bd421f56ed997ea6ccb1a90a2d12f7dd6`.
Unity: `unity/v51-astra-27d44a44` salt okunur alım **`0d9687f6045add6a3a6e36d7807ea4efbfb6bef9`** (2026-12-18T22:08:57Z; bilinen tabanla aynı).
Unity yamaları bu SHA'ya `git apply` ile uygulanır; ürün dallarına yazılmaz. Hedef: 19.12.2026 22.23 TSİ.

## Sürmekte olan (ikinci tur, korunur)
- İkinci tur iş 3 — B4 E2/E2b ölçümü (`../ikinci/YONTEM_B4.md`, `../ikinci/YONTEM_B4_EK1.md`): **sürüyor, tamamlandı sayılmaz.**
  Ölçüm bitmeden CPU'yu yükleyen derleme/test koşulmaz (zamanlamayı bozmasın); bu arada yalnız okuma/inceleme.
- İkinci tur SONUC.md: B4 sonucundan sonra.

## Üçüncü tur işleri
Paralel çalışma: 2, 4+7, 6, 9+10 ayrı temiz kopyalarda (ayrı worktree, ayrı dosya sahipliği; çanta kodu yalnız iş 2'de). 3, 5, 8 Fable'da.
Alt çalışanların kanıtı Fable tarafından yeniden uygulanıp test edilmeden gönderilmez.

| # | İş | Durum | Teslim | Uygulanacağı SHA | Bağımlılık |
|---|---|---|---|---|---|
| 1 | Savaş HUD (Savas/Arayuz, tools/SavasArayuzTest) | **teslim UT1** (yalnız test; düzeltme gerektiren kusur yok) | `1_savas_hud/` 4cab0ff9 | 0d9687f6 | — |
| 2 | Çanta, kayıt, öğretici sınırları | sürüyor (ayrı kopya, alt çalışan) | — | 0d9687f6 | — |
| 3 | İleri oyun (S12 Yaman 1-15 devamı, m56–64, sonsöz, günlük/haftalık) | sürüyor (Fable) | — | web 15e0e4a8 (motor) / 0d9687f6 | ikinci tur iş 1 kaydı |
| 4 | Şehir, menüler, dokunma | sürüyor (ayrı kopya, alt çalışan) | — | 0d9687f6 | 1 ile dosya çakışması yok tutulur |
| 5 | Görev ve profil | bekliyor | — | 0d9687f6 | 3 ile tek koşu |
| 6 | Ticaret ve eşya | sürüyor (ayrı kopya, alt çalışan) | — | 0d9687f6 | 2 (çanta kodu ayrı yama) |
| 7 | Sosyal ve klan (yerel kip) | sürüyor (ayrı kopya, alt çalışan) | — | 0d9687f6 | — |
| 8 | Etkinlik ve takvim | bekliyor | — | 0d9687f6 | 3 ile kontrol tekrarı yok |
| 9 | Dil ve erişilebilirlik | sürüyor (ayrı kopya, alt çalışan) | — | 0d9687f6 / web yalnız tarama | — |
| 10 | Kaynak ve otomasyon aracı (salt okunur) | sürüyor (ayrı kopya, alt çalışan) | — | 0d9687f6 | — |

Kurallar: her iş ayrı dizin (`ucuncu/<n>_<ad>/`), göreli `.patch`, `git apply --check` + temiz kopyada uygulama, önce/sonra test, olumsuz
kontrol, komut ve çıkış kodu, SHA256SUMS, açık kalan kabul adımı. Editör/Play Mode bu ortamda yok: ekran "geçti" sayılmaz, Play Mode
adımları Astra'ya yazılır. Gerçek düzeltme yoksa değişiklik uydurulmaz.
