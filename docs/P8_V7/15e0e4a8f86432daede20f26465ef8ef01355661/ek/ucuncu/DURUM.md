# Üçüncü tur · DURUM (canlı kayıt; her teslimde güncellenir)

Web tabanı `15e0e4a8f86432daede20f26465ef8ef01355661` (değiştirilmez). Rapor dalı başlangıcı `fe9c692bd421f56ed997ea6ccb1a90a2d12f7dd6`.
Unity: `unity/v51-astra-27d44a44` salt okunur alım **`0d9687f6045add6a3a6e36d7807ea4efbfb6bef9`** (2026-12-18T22:08:57Z; bilinen tabanla aynı).
Unity yamaları bu SHA'ya `git apply` ile uygulanır; ürün dallarına yazılmaz. Hedef: 19.12.2026 22.23 TSİ.

## Sürmekte olan (ikinci tur, korunur)
- İkinci tur iş 3 — B4 E2/E2b ölçümü: **tamamlandı** (`../ikinci/b4/SONUC_B4.md`, 9f52b00a; 30 sn hedefi açık). İkinci tur `SONUC.md` 7d226c0b.
  Ölçüm bitmeden CPU'yu yükleyen derleme/test koşulmaz (zamanlamayı bozmasın); bu arada yalnız okuma/inceleme.
- İkinci tur SONUC.md: B4 sonucundan sonra.

## Üçüncü tur işleri
Paralel çalışma: 2, 4+7, 5, 6, 8, 9+10 ayrı temiz kopyalarda (ayrı worktree, ayrı dosya sahipliği; çanta kodu yalnız iş 2'de). 3 Fable'da; 5 ve 8 de alt çalışana verildi (Fable'ın iş 3 kanıtını tekrar etmeden).
Alt çalışanların kanıtı Fable tarafından yeniden uygulanıp test edilmeden gönderilmez.

| # | İş | Durum | Teslim | Uygulanacağı SHA | Bağımlılık |
|---|---|---|---|---|---|
| 1 | Savaş HUD (Savas/Arayuz, tools/SavasArayuzTest) | **teslim UT1** (yalnız test; düzeltme gerektiren kusur yok) | `1_savas_hud/` 4cab0ff9 | 0d9687f6 | — |
| 2 | Çanta, kayıt, öğretici sınırları | **teslim UT2** (yalnız test, Unity'de kusur yok; 2921 kontrol; web kural gözlemleri G1–G5) | `2_canta_kayit_ogretici/` | 0d9687f6 | — |
| 3 | İleri oyun (S12 Yaman 1-15 devamı, m56–64, sonsöz, günlük/haftalık) | **teslim** (kusur yok; S12 Yaman 100/100; sınırlar 4/4, olumsuz kontrol 0/4) | `3_ileri_oyun/` | web 15e0e4a8 (motor) / 0d9687f6 | ikinci tur iş 1 kaydı |
| 4 | Şehir, menüler, dokunma | **teslim UT4** (2 ürün düzeltmesi: klan adı taslağı, Kral Otağı levhası; 2 test yaması) | `4_sehir_menu/` | 0d9687f6 | 1 ile dosya çakışması yok tutulur |
| 5 | Görev ve profil | **teslim UT5** (1 düşük düzeltme: m15 Klan kur satırı `klan` sayfasında; ortak kural gözlemi: kazanılmamış unvan Sıralama'da) | `5_gorev_profil/` | 0d9687f6 | 3 ile tek koşu |
| 6 | Ticaret ve eşya | **teslim UT6** (yalnız test, kusur yok; 915 denetim; açık not G-1 posta silme) | `6_ticaret/` af69a9cd | 0d9687f6 | 2 (çanta kodu ayrı yama) |
| 7 | Sosyal ve klan (yerel kip) | **teslim UT7** (yalnız test, Unity'de kusur yok; 2 web kural gözlemi) | `7_sosyal_klan/` | 0d9687f6 | — |
| 8 | Etkinlik ve takvim | **teslim UT8** (Orta: keşif "Erken dön" kimliksiz → eski onay yeni keşfi ödülsüz bitirir; Düşük: Hisar/Oba Avı kilitliyken etkin; 4 yama, 4. yalnız test uyumu) | `8_takvim_etkinlik/` | 0d9687f6 | 3 ile kontrol tekrarı yok |
| 9 | Dil ve erişilebilirlik | **teslim UT9** (salt okunur metin denetim aracı; Unity'de kanıtlı kusur yok, B9-1 "→" düşük/doğrulanmadı; web EN01/EN02 yalnız öneri) | `9_dil/` | 0d9687f6 / web yalnız tarama | — |
| 10 | Kaynak ve otomasyon aracı (salt okunur) | **teslim UT10** (kaynak eşleme denetimi; 0 hata/2 uyarı; EKRANLAR.md 37 ekran Play Mode adımı) | `10_kaynak/` | 0d9687f6 | — |

Kurallar: her iş ayrı dizin (`ucuncu/<n>_<ad>/`), göreli `.patch`, `git apply --check` + temiz kopyada uygulama, önce/sonra test, olumsuz
kontrol, komut ve çıkış kodu, SHA256SUMS, açık kalan kabul adımı. Editör/Play Mode bu ortamda yok: ekran "geçti" sayılmaz, Play Mode
adımları Astra'ya yazılır. Gerçek düzeltme yoksa değişiklik uydurulmaz.
