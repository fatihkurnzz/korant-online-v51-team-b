# FABLE BAŞLANGIÇ KAYDI — KORANT ONLINE V51 (B EKİBİ)

> **07.12.2026 — Son devir ve kalite yetkisi:** Tek kısa kullanıcı devir mesajı, doğrulanmış teslimler ve eski sahiplerin yazmayı bırakmasıyla kalan B geliştirme yetkisi Batu'ya geçer; ayrı P2-B/P4/P5/P7-A görev veya onay döngüsü yok. [BATU_SON_DEVIR_HAZIRLIK.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/BATU_SON_DEVIR_HAZIRLIK.md) son devir/öncelik kaydıdır; güncel REV03, PROTOKOL ve RUBRIK uygulanır. Tamamlanmış/PASS diye işaretlenmiş çalışma dokunulmaz değildir: gerçek kusur, yetersiz kalite, entegrasyon sorunu, regresyon veya kanıt geçersizliği varsa Batu kendi planıyla düzeltir, gerektiğinde yeniden geliştirir ve etkilenen testleri yeniler. Geçerli başarılı işleri ve kanıtları koru; kör tekrar yok. B0/B1 fazları idari olarak kapalıdır, baştan açılmaz; bu durum mevcut üründe tespit edilen kusurun B2–B6 kapsamında düzeltilmesini engellemez. Teknik eşikler, onaylı ürün kuralları, korunan özgün varlıklar, bağımsız kabul ve yayın/harcama sınırları değişmez. Tarihsel PASS yeni aday için otomatik PASS değildir. A ekibi çalışma kapsamı dışında; sabit kota durdurma kuralı yok.

> **07.12.2026 — BAĞLAYICI KULLANICI KARARI (U-2/K-12/O-4, mobil test ve erken prova):** Çevrimiçi oyuncu listesi ürün kapsamından çıkarıldı; sohbet/kanallar ve diğer mevcut sosyal işlevler korunur. Batu birleşik geliştirme adayında liste/sütun/başlık, boş yer tutucu ve yalnız bu işleve ait bağları kaldırır; mevcut gerçek sohbeti bozmaz, yeni presence veya sahte oyuncu üretmez. P35 Sohbet Elentha/Kragmir ekranları korunur; özgün referanslar değişmez, yalnız kaldırılan listeye ilişkin fark artık puan düşümü, zorunlu ret veya açık görev değildir. Kalan düzen gerçek sohbet verisiyle doldurulur ve normal rubrikle değerlendirilir. Eski U-2/K-12/O-4, V15, B3_DEVAM, görev/çekim/test kayıtlarındaki liste şartları bu kararla aşılır; tarihsel kanıt ve puanlar geriye dönük değiştirilmez. Gerçek Chromium mobil emülasyonu (dokunmatik, 880×406, 667×375, ek 412×915; TR/EN ve gerekli gerçek durumlar) zorunlu, H-7 fiziksel Android/iOS/Safari kapsam dışı kalır. Erken oynanabilirlik provası birleşik B2+B3+V15 adayında B4'ten önce Batu'nun kısa geliştirici smoke kontrolüdür: iki halkta giriş, temel oyun döngüsü, savaş, çanta/Örs, ödül/ilerleme, kayıt ve temel UI/A/V; engelleyici hata düzeltilir, mevcut kanıta kısa sonuç kaydedilir. Ayrı faz, pilot, görev mesajı, dış denetim, kapsamlı tekrar veya kullanıcı onayı değildir; B5 tam E2E ve bağımsız nihai kabul korunur. Diğer teknik eşikler, kaynak koruma ve mevcut sahiplik değişmez. Aktif geliştirici dalları bu kayıtla değiştirilmez; son birleşik devirde Batu güncel kapsamı uygular.

> **07.12.2026 13:58 TSİ — SON DEVİR HAZIRLIĞI (henüz etkinleştirilmedi):** Batu mevcut `team-b/batu-devam` dalında B3 ve tek ana entegratör olarak devam eder. Opus Medium ve Antigravity Orchestrator Neon mevcut son görevlerini sürdürür; nihai teslimleri gelmeden sahiplik değişmez. Kullanıcının son birleşik teslim mesajı, bu iki geliştiricinin yazmayı bırakması ve doğrulanmış teslimleriyle birlikte Batu'ya kalan B2–B6-Ara geliştirme kapsamının tamamını ve ilgili tek dosya sahipliğini devreder; ayrıca eski P2-B/P4/P5 mesajı veya rutin ara onay beklenmez. Birleşik özel geliştirme/test adayı, oynanabilirlik provası, B4, B5 ve B6-Ara çalışmaları tamamlanabilir; resmî bağımsız kabul kapıları ve yayın yetkisi bundan ayrı kalır. Açık ürün/ölçüm kararları, teknik eşikler ve kaynak koruma sınırları değişmez. [Devir hazırlık kaydı](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/BATU_SON_DEVIR_HAZIRLIK.md) ve [güncel REV03](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/KORANT_ONLINE_V51_NIHAI_PLAN_VE_PROMPTLAR_REV03.md) rol ve uygulama bakımından aşağıdaki eski metinlere üstün gelir.

> **06.12.2026 — Kaynak ağacı temizliği:** Yayın dışında kalan `oyun-son/_tasarim/arsiv/` dizinindeki 117 özgün kaynak (13.921.850 bayt) kullanıcı kararıyla güncel integration ağacından kaldırılmıştır. Tam ve değişmemiş kaynaklar önceki Git commit'i [`b1ef931c6a2a5205c40c0eefb364db82f78a5a57`](https://github.com/fatihkurnzz/korant-online-v51-team-b/tree/b1ef931c6a2a5205c40c0eefb364db82f78a5a57/oyun-son/_tasarim/arsiv) içinde, arşiv ağaç SHA'sı `17629e66ef0bb8e508a6a8ec56edf14be2a80d2a` ile erişilebilir; geçmiş yeniden yazılmaz. `tools/dosya/{esya2_birlestir,gorsel_paketle,model_paketle,vendor_paketle,veri_birlestir}.mjs` için, özgün bayt eşitliği denetimi ve eksiksiz kaynak teslimi için gerekirse ayrı, geçici çalışma ağacında depo kökünden `git archive b1ef931c6a2a5205c40c0eefb364db82f78a5a57 oyun-son/_tasarim/arsiv | tar -xf -` ile özgünleri geri getir. Önce `git rev-parse b1ef931c6a2a5205c40c0eefb364db82f78a5a57:oyun-son/_tasarim/arsiv` değerinin `17629e66ef0bb8e508a6a8ec56edf14be2a80d2a` olduğunu kontrol et. Restore edilmiş kaynakları yeniden commit etme veya yayına alma. Aday kaynak SHA'sı ve tarihsel arşiv SHA'sı ayrı manifestte kayıtlı olmalı; `test/statik/dosya_siniri.mjs` arşivsiz koşulduğunda özgün bayt eşitliği doğrulanmış sayılmaz. Final kaynak ZIP'i/Git bundle için gerekli özgünler ve erişilebilir geçmiş korunur. Mevcut `fonts/OFL.txt` ve `vendor/three/addons.js` içindeki tam lisanslar korunmuştur.

> **TARİHSEL İLK BAŞLANGIÇ KAYDI (`team-b/integration`; mevcut Batu oturumu yeniden başlatılmaz):** İlk devirde Fable bu belgenin doğrudan GitHub bağlantısı (`https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/FABLE_BASLA.md`) ve kısa başlangıç mesajıyla çalışmaya başlar.
> **UYARI — KULLANMA:** `main` dalını, tarihsel `fable/*`, `f3/*`, `f4/*` dallarını, `[TARİHSEL]` işaretli [PR #1](https://github.com/fatihkurnzz/korant-online-v51-team-b/pull/1)'i ve eski `90/95` / eski Gemini talimatlarını güncel başlangıç kaynağı olarak **kullanma**. Geçmiş ve kaynaklar silinmemiştir; arşiv olarak korunur.
> **FİİLÎ DEVİR — V5-FABLE ETKİN (05.12.2026):** Kullanıcının devam yetkisiyle hazırlık SHA `4a11193d17b8ec0c9533ac418e07cc66642b7ba5` temelinde bu etkinleştirme commit'i `team-b/integration` dalına alınır. Bu commit'in integration üzerinde yayımlanmasıyla Fable tek yetkili ve tek sorumludur. V4.2'nin rol/onay ve eski faz sırası hükümleri tarihsel; değişmez teknik şartları korunur. [Devir kaydı](docs/B_KOORDINASYON/FABLE_DEVIR_KAYDI.md).

> **Ürün türü (05.12.2026 kullanıcı düzeltmesi): Korant Online bir mobil RPG'dir.** Mevcut çevrimiçi/sosyal özellikler, savaş modları ve mekanikler korunur; bu tanım yeni çok oyunculu altyapı veya kapsam genişletme yetkisi vermez.

---

## 1. Nihai Yetki Düzeni ve Değişmez Koşullar (Fiilî Devir Sonrası)

- **Tek yetkili ve tek sorumlu:** Fiilî devir sonrasında **Fable tek yetkili ve tek sorumludur**. GPT, Dot, Neon, Opus, Codex, Sonnet veya Gemini dahil hiçbir dış ajanın koordinasyonunu ya da onayını beklemez.
- **Faz sırası:**
  - **B2** — Savaş ve ekonomi açıklarının kapatılması.
  - **B3** — 108 ekran, grafik, ses, animasyon ve efektler.
  - **B4** — Performans ve optimizasyon.
  - **B5** — Oynanabilir Yapıt ve uçtan uca doğrulama.
  - **B6** — Fable yönetiminde nihai doğrulama ve anahtar teslim.
- **Ara onaylar kaldırılır:** `WAIT_USER_B5` ve ara kullanıcı onayları kaldırılmıştır. Oynanabilir ara sürüm bırakılabilir ancak kullanıcı geri bildirimi beklenerek çalışma durdurulmaz.
- **Değişmez koşullar (kanıt zorunluluğu kalkmaz):**
  - **B0** (`d2c80ddd`) ve **B1** (`68544234` / Sonnet `c92b0b4b`) **yeniden açılmaz / yeniden koşulmaz**.
  - **özgün Korant kimliği**, **P35'e mümkün olduğunca birebir benzerlik**, **sayısal kabul kriterleri**, **zorunlu testler**, **fren tavanı (`cap 0,2` / zayıf kurulum güçlendirme yasağı)**, **mevcut ürün kararları**, **kamusal yayın yasağı** ve **harcama sınırları** korunur.
  - **B3 görsel/teknik:** 3 dalgada 108/108 ekran, ekran başına asgari **85/100**, hedef **90/100** (ortalama düşük ekranı telafi etmez), ağırlıklar `35/20/20/15/10` ([`RUBRIK.md`](docs/B_KOORDINASYON/RUBRIK.md)), 44×44 CSS px hedef, 0 kritik kırpılma/çakışma.
  - **B2 denge/ekonomi:** `H1 = 0,30` ([`B2_KOZ_URUN_KARARI_H1.md`](docs/B_KOORDINASYON/B2_KOZ_URUN_KARARI_H1.md)), [`B2_OLCUM_TANIMI_NI2.md`](docs/B_KOORDINASYON/B2_OLCUM_TANIMI_NI2.md), R28/R29 ayrı `54×200`, 45 solo aktör, PvE/Avcı/boss/grup, XP `40/36/32/28 ± 1`, Köz `16×64 = 1.024`, +5 Örs/Muska, 1024 replay, gerçek PostgreSQL dahil tam regresyon (`0` atlama, `RC=0`). `H-7` fiziksel cihaz testleri **KAPSAM_DISI**dır.
  - **Gizli holdout tohumları:** Normal devir paketine veya geliştirme oturumuna **konmaz**; aday SHA dondurulmadan açıklanmaz. Fable kendi geliştirici testlerini bağımsız holdout olarak gösteremez; güvenilir tohum ayrılığı sağlanamazsa ilgili kabul kapısı **`BLOCKED`** kalır.

---

## 2. Nihai Kaynak Kayıtları, GitHub Dalları ve Tam SHA'lar

| Alan / Rol | Dal | Tam Commit SHA | Rol / Doğrudan Bağlantılar |
|---|---|---|---|
| **Koordinasyon başı (V5-FABLE etkin)** | `team-b/integration` | kullanıcının başlangıç mesajındaki etkinleştirme SHA'sı (`oyun-son` B1 tabanı `6854423463f18d4d544b8460b22f137935c41d5f` / tree `f13dbf27e378e405a18b8ad1ddbdc05fd0197da0`) | [`FABLE_DEVIR_KAYDI.md`](docs/B_KOORDINASYON/FABLE_DEVIR_KAYDI.md) · [`DURUM.md`](docs/B_KOORDINASYON/DURUM.md) · [`RUBRIK.md`](docs/B_KOORDINASYON/RUBRIK.md) · [`FAZ_KAPILARI.md`](docs/B_KOORDINASYON/FAZ_KAPILARI.md) |
| **Fable yeni protokol hazırlık dalı** | `team-b/fable-devir-hazirlik` | `4a11193d17b8ec0c9533ac418e07cc66642b7ba5` (dondurulmuş son hazırlık; bu commit ile etkinleştirildi) | [Ağaç](https://github.com/fatihkurnzz/korant-online-v51-team-b/tree/team-b/fable-devir-hazirlik) — `CLAUDE.md`, `PROTOKOL.md`, `FAZ_KAPILARI.md`, `DURUM.md`, `B_GOREV_MATRISI.md` yetki çelişkileri giderilmiş sürüm |
| **Opus — Mühürlü B2-A15 oyun adayı** | `team-b/opus-balance` | `ca728f7f3fa24b56ac02e8caa11ed21af3eba9c0` | [Commit](https://github.com/fatihkurnzz/korant-online-v51-team-b/commit/ca728f7f3fa24b56ac02e8caa11ed21af3eba9c0) — **Mühürlü aday teknik kabul almış DEĞİLDİR** (`battle.js` v92 K12+K13, `meydan-denge.js` K15) |
| **Opus — Düzeltilmiş devir belgesi ve dal başı** | `team-b/opus-balance` | `c00ad7db17c1f572fb36dc49928e595a084d58d7` | [FABLE_DEVIR.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/c00ad7db17c1f572fb36dc49928e595a084d58d7/docs/B_KOORDINASYON_ROL/opus/FABLE_DEVIR.md) · [DURUM.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/c00ad7db17c1f572fb36dc49928e595a084d58d7/docs/B_KOORDINASYON_ROL/opus/DURUM.md) · [BULGULAR_B2.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/c00ad7db17c1f572fb36dc49928e595a084d58d7/docs/B_KOORDINASYON_ROL/opus/BULGULAR_B2.md) · [NEON_ISTEK.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/c00ad7db17c1f572fb36dc49928e595a084d58d7/docs/B_KOORDINASYON_ROL/opus/NEON_ISTEK.md) · [kanit/SHA256SUMS](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/c00ad7db17c1f572fb36dc49928e595a084d58d7/docs/B_KOORDINASYON_ROL/opus/kanit/SHA256SUMS) |
| **Codex — Kaynak adayı** | `team-b/codex-economy` | `33982bff01aad4227860c38392795d9cd4610d2a` | [Commit](https://github.com/fatihkurnzz/korant-online-v51-team-b/commit/33982bff01aad4227860c38392795d9cd4610d2a) — B2 H1 Köz düzeltmesi (`0,32` kırılması giderildi; Normal rota kanıtlı) |
| **Codex — Kanıt commit'i** | `team-b/codex-economy` | `6e773152899264699884f5347c337ad31a7b2849` | [KOSU.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/6e773152899264699884f5347c337ad31a7b2849/docs/B_KOORDINASYON_ROL/codex/koz-h1-duzeltme/KOSU.md) · [SHA256SUMS](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/6e773152899264699884f5347c337ad31a7b2849/docs/B_KOORDINASYON_ROL/codex/koz-h1-duzeltme/SHA256SUMS) · [NEON.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/6e773152899264699884f5347c337ad31a7b2849/docs/B_KOORDINASYON_ROL/codex/koz-h1-duzeltme/NEON.md) · [fixed-score-bound.json](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/6e773152899264699884f5347c337ad31a7b2849/docs/B_KOORDINASYON_ROL/codex/koz-h1-duzeltme/fixed-score-bound.json) |
| **Codex — Nihai devir** | `team-b/codex-economy` | `293528b9f66a38036508b3fa074b4b5a87c91675` | [FABLE_DEVIR.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/293528b9f66a38036508b3fa074b4b5a87c91675/docs/B_KOORDINASYON_ROL/codex/FABLE_DEVIR.md) — Sv65 bulgusu ve hedefli devam komutu |
| **B3 Dalga 1 Rev3 (dondurulmuş)** | `team-b/b3-dalga1-rev3` | `0c20fbab08112530ac134fbd84b7d8a4697ba04e` | [Commit](https://github.com/fatihkurnzz/korant-online-v51-team-b/commit/0c20fbab08112530ac134fbd84b7d8a4697ba04e) · `oyun-son` tree `35d154601d089d4a929b9d7143a60c7039059416` · Yayın `502/511` dosya (`PUBLICATION.sha256` `40f6cf70b610e80b9496a9855c22a5126cb274bf93f629b15fc0949b0f01e9b2`) |
| **B3 Test Koşucusu (Codex)** | `team-b/b3-test-hazirlik` | `ba76062a3d91b9335b7a4d7357e817aa0c48afaf` | [Ağaç](https://github.com/fatihkurnzz/korant-online-v51-team-b/tree/ba76062a3d91b9335b7a4d7357e817aa0c48afaf) — Dalga 1–3 otomatik DOM/ölçü/ekran koşucusu |
| **B3 Dalga 2–3 Hazırlık** | `team-b/b3-dalga2-hazirlik` | `2b09488ebbae855ccb7f0b495e5de31b09daec01` | [Commit](https://github.com/fatihkurnzz/korant-online-v51-team-b/commit/2b09488ebbae855ccb7f0b495e5de31b09daec01) — Tarihsel hazırlık (24 WebP + 3 pilot); V13/V14 ile değerlendirilecek |
| **B0 / B1 (KAPALI)** | `team-b/b0-r28-r29-evidence` / `claude/opus-55-developer-prep-5qkdws` | `d2c80ddd39ad4111e647144ed78b75573396147c` / `6854423463f18d4d544b8460b22f137935c41d5f` (`c92b0b4b`) | **KAPALI** — yeniden açılmaz/koşulmaz |

---

## 3. Tarihsel paket bağlantıları (güncel dört grafik ZIP kimliği BATU_SON_DEVIR_HAZIRLIK.md §3)

- **Ana Drive Klasörü (`KORANT_V51_TEAM_B`):** https://drive.google.com/drive/folders/17LHSD4I12NiGar6LpX1q0A1c86LxbIgT
- **Erişim doğrulama notu:** Tüm harici paketler bu VM ortamından Drive `anyone:reader` paylaşımı ve kimliksiz `curl` HTTP `303` indirme yönlendirmesi ile doğrulandı. **Ancak Fable'ın kendi çalışma ortamındaki ağ/güvenlik duvarı kısıtları bu ortamdan doğrudan doğrulanamamaktadır.**

| Paket / Klasör | Drive Bağlantısı | Bayt | Erişim | Doğrulanmış SHA-256 |
|---|---|---:|---|---|
| **01 — Ana Sanat ve P35 Referans Klasörü** | https://drive.google.com/drive/folders/1rdDL9r5onSRxB6teSUEdMGm9BOs4B86Y | — | `anyone:reader` | — |
| **V13 — Nihai sanat ve tasarım kütüphanesi (ANA GİRDİ)** | https://drive.google.com/file/d/1wOcv_cRaE8x031T_o6EzMdZ2LohCwqqM/view | `26.956.749` | `anyone:reader` (HTTP `303`) | `0f8625846f9138e8d08cbf9d9e270ec86affe4c45a47a6cb8f134d69a7390ab1` |
| **V14 — Savaş ve ortam animasyonları (ANA GİRDİ)** | https://drive.google.com/file/d/1LpAYOiwLcKtaCtyK-1KE3wkyIv17X_-k/view | `10.915.066` | `anyone:reader` (HTTP `303`) | `6e119f0fdfaf261616e5e19d3fa369ca1f2a60f2691b5857f47ab8030b00afd7` |
| **Özgün 108 P35 Referans (1536×864)** | https://drive.google.com/file/d/1eWGmXdwdrf8fiN0VoEWdj4nMrn0TYVAu/view | `28.147.352` | `anyone:reader` (HTTP `303`) | `f14c9326b03c50e990853d1af9452ad2d114b7a6c833d355a2e17e1c8876c157` |
| **Rev3 `0c20fba` Ana Klasörü (Kaynak + 6 parça yayın + Kanıtlar)** | https://drive.google.com/drive/folders/1nQQkWEYkjvCI9hxk2B6tY4J1dvWfoDgC | — | `anyone:reader` | — |
| └ `0c20fba` Kaynak + Git Bundle + `build.json` | https://drive.google.com/file/d/1YATNH2Rl2TxXtYkCawQTiujkJyGu1OhS/view | `1.502.646` | `anyone:reader` | `040a6428a8e953ed6f522bcaf5d657c784ea5e922a276e7fa8193a392ff0c918` |
| └ `0c20fba` Neon Ham Kanıt + 6 Pafta + Test Betikleri | https://drive.google.com/file/d/1z68XLy3xjQAU6r31Y014xPJlQ5teZSak/view | `10.599.779` | `anyone:reader` (HTTP `303`) | `aca2e4c3e97dc98dc9c2e19fcecbdcc46f27a677865716e71c814f43c5a5c203` |
| └ `1b7361e` Etkin Girdi Eşitliği Ham Kanıtları | https://drive.google.com/file/d/1fQAELgth7RjUuHIL06qv_oY1gz8g9LII/view | `19.973.145` | `anyone:reader` | `4e9d2c0937af51c9e1ababa2a69c03777f681564095be6ce2158d87fc33d57e3` |
| └ **Codex `0c20fba` Son Teknik Doğrulama Klasörü** | https://drive.google.com/drive/folders/1lgi3cb5zN6Zqn0Us3xefG1ZS7IS-McvA | — | `anyone:reader` | `TESLIM_MANIFEST.json`: [1sefpvSf...](https://drive.google.com/file/d/1sefpvSf50j4driYxtRnZypfqU5ru_2Xi/view) |
| &nbsp;&nbsp;└ `01_RAPOR_VE_EKRANLAR.zip` | https://drive.google.com/file/d/1P3uRa2h9MbCZTtOXMNHaIxhUCZpNnvZX/view | `23.165.796` | `anyone:reader` (HTTP `303`) | `aaf11092a10fc1b093caed4b3552aa6af95d8e9ff228e2a22659413025d32fde` |
| &nbsp;&nbsp;└ `02_HEDEFLI_VE_HAM_SES.zip` | https://drive.google.com/file/d/1tqfTBdCdKO58t4XiqMoOznNHDUogtcAU/view | `20.643.188` | `anyone:reader` | `7e2392fab0c197c04b7e892177deb420d2f6d00dab28472d961b9d55a05debc3` |
| **99 — Tarihsel Eski Gemini Teslimleri (8 ZIP)** | https://drive.google.com/drive/folders/1d0guBTQBqbbMZhToyuUiPHRhX3NRDHN9 | — | `anyone:reader` | Arşiv (V13/V14 ana girdidir) |

### Depo İçi Korunan Varlıklar, Mevcut Animasyonlar ve Doğrulama Komutları (`0c20fba`)
- **42 özgün sahne:** `oyun-son/sahneler/` (`29`) + `oyun-son/interiors/` (`13`), ayrıca başkent/çarşı/klan sahne+atlas `oyun-son/img/kd/` (`10`), `oyun-son/img/korant-acilis.jpg`, `oyun-son/img/p28/bg_zafer_aniti.webp`.
- **Karakterler, eşya ikonları, 3B modeller:** `oyun-son/img/ik/{kar,portre,gorsel,p24}`, `oyun-son/img/items3d/` (`13`), `oyun-son/models/` (`5`), `oyun-son/img/v51_armalar/` (`2`), `oyun-son/img/p27/` (`9`), `oyun-son/img/portraits.json`.
- **Sesler ve özgün açılış müziği:** `oyun-son/audio/` (`94` dosya — özgün açılış müziği korunur).
- **Mevcut animasyonlar:** `oyun-son/js/p34-katman.js` (sahne katmanları), `oyun-son/js/p33-canli.js` (zerre/şerit/örs efektleri), `oyun-son/js/savas-birim2d.js` (2B birim/saldırı/vurulma/boss), `oyun-son/js/ui-diyalog.js` (`canlan()` NPC göz/ağız kareleri).
- **Temel doğrulama komutları:**
  - Statik: `node --experimental-vm-modules test/statik/importlar.mjs` · `node test/statik/dosya_siniri.mjs`
  - Paket tazeleme: `NODE_PATH=<esbuild 0.28.2, acorn, acorn-walk> node tools/paket/paketle.mjs`
  - B2 Sv65 hedefli devam (`293528b`): `LEVELS=65 GEAR=rare5,rare7 N=256 OFF=1373000001 node test/pve/koz_olc.mjs oyun-son "sv65-$(git rev-parse --short HEAD).jsonl"`
  - B2 Opus araçları (`c00ad7d`): `docs/B_KOORDINASYON_ROL/opus/arac/{hucre_olc.mjs,artimli.py,cift_fren2.py,r29_karsilastir.py}`
  - 108 ekran takip: [`docs/B_TAKIP/108_EKRAN_TAKIP.csv`](docs/B_TAKIP/108_EKRAN_TAKIP.csv) · [`docs/B_KOORDINASYON/B3_KAPSAM.csv`](docs/B_KOORDINASYON/B3_KAPSAM.csv)

---

## 4. Açık Kusurlar, Kalan Görevler ve Erişilemeyen / Eksik Dosyalar

### Açık Kusurlar (Öncelikli)
1. **R28 uzmanlık ve ilk hamle ihlalleri (`ca728f7`, N=200 `660M`):** sert `0`, **uzmanlık `1`** (Sv50 Sur `54,6`), **ilk hamle dışı `1`** (Sv39 `55,1`; K16).
2. **R29 açıkları (`ca728f7`, N=200 NT=10):** `650M` → sert `5`, uzmanlık `7`, ilk `1`; `670M` → sert `30`, uzmanlık `17`, ilk `2` (K17 tohum duyarlılığı + fren tavanı `cap 0,2` / zayıf kurulum güçlendirme yasağı sınırı). **Özgün R29 kapısı (`0/0`) karşılanmıyor; mühürlü aday teknik kabul almış DEĞİLDİR.**
3. **Sv65 Köz (`33982bf`/`293528b`):** Nadir `+7/+5` kişisel Köz ödeme oranı `1,10616` (%95 GA `1,10199–1,11045` < `1,15` alt eşik; sabit puan üst sınırı `1,145250`). Ödeme eğrisi taramasını tekrarlama; ham katkı ayrımını izle.
4. **NI-3 (Rehber metni):** `oyun-son/js/ui-rehber.js` (~satır 204) ve `oyun-son/js/i18n/en-ui.js` içine K15 çift fren cümlesi birleşimde eklenecek.
5. **Paket tazeliği (`pk-*`):** `ca728f7` ve `33982bf` dallarında `pk-*` üretilmedi; birleşimde `tools/paket/paketle.mjs` ile yeniden üretilecek.
6. **H-4 (Yapıt araçları — başlanmadı):** `tools/yapit/uzanti_uyarla.py` (`MANIFEST_SHA256.json` `kimlik`/`toplam` kaybı) ve `tools/yapit/dogrula.mjs` (`.m4a` araması + N1 satır 151 `1500000 ms` zaman aşımı).
7. **B3 ses / animasyon ve arayüz açıkları:** `oyun-son/js/ui-ses.js:150` → `oyun-son/js/audio.js:325-329` (`bt.victory` `+400 ms` çıkış kuyruğu), Opus'a atanmış B3 ses/animasyon olay bağlantıları (ele alınmadı), `oyun-son/js/orient.js:149-151` (`412x915` 350 ms global tıklama susturucusu), `sancak 667x375` dar Örs hizalaması, **`502/511` yayın dosya sınırı** (yalnız `9` boş yuva — V13/V14 öncesi kullanılmayan eski `img/p35/b3/` varlıkları temizlenmeli) ve B3 görsel kabul (`85/90`, AÇIK).

### Eksik / Erişilemeyen Dosyalar (Engel Kaydı)
- **Gizli B2 Holdout Tohumları:** Normal devir paketinde yoktur (yalnız taahhüt `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75`, `02835df`). Güvenilir tohum ayrılığı sağlanamazsa bağımsız holdout kapısı **`BLOCKED`** kalır.
- **`oyun-son/video/bolum-*.mp4`:** Henüz mevcut değil (`test/statik/dosya_siniri.mjs` kayıtlı istisna).
- **VM-yerel `/tmp/rev3_final/yayin`:** Bu geliştirici makinesine yereldir; Fable Drive'daki 6 parça yayın ZIP'inden (`1nQQkWEYkjvCI9hxk2B6tY4J1dvWfoDgC`) açmalı veya `paketle.mjs` ile üretmelidir.
- **28.11 `KORANT_ARSIV` (`oyun-son/_tasarim/gelen/`):** Depoda yoktur (geçmiş temizliğinde çıkarılmıştır; yeniden gömme gerekirse kullanıcıdan istenir).


## 6. Beş ajanın birleşik son stratejisi
Başlamadan [FABLE_SON_STRATEJI.md](docs/B_KOORDINASYON/FABLE_SON_STRATEJI.md) ve [PROTOKOL.md §4](docs/B_KOORDINASYON/PROTOKOL.md) okunur. Bunlar eski teknik kapıları açıkça korur ve gereksiz tekrarları önler. Bu kayıt etkinleştirme commit'inde; integration üzerinde V5-FABLE tek yetkili protokoldür. Fable kendi ortamında yazma/indirme erişimini ve yalıtılmış holdout yolunu henüz doğrulamadı. Etkin tam SHA kullanıcı başlangıç mesajı ve fiilî devir kaydında verilir; main kullanılmaz.
