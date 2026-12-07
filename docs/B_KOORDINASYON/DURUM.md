# B EKİBİ DURUM — FABLE TEK YETKİLİ YÖNETİM (V5-FABLE — ETKİN)

> **07.12.2026 13:58 TSİ — SON DEVİR HAZIRLIĞI (henüz etkinleştirilmedi):** Batu mevcut `team-b/batu-devam` dalında B3 ve tek ana entegratör olarak devam eder. Opus Medium ve Antigravity Orchestrator Neon mevcut son görevlerini sürdürür; nihai teslimleri gelmeden sahiplik değişmez. Kullanıcının son birleşik teslim mesajı, bu iki geliştiricinin yazmayı bırakması ve doğrulanmış teslimleriyle birlikte Batu'ya kalan B2–B6-Ara geliştirme kapsamının tamamını ve ilgili tek dosya sahipliğini devreder; ayrıca eski P2-B/P4/P5 mesajı veya rutin ara onay beklenmez. Birleşik özel geliştirme/test adayı, oynanabilirlik provası, B4, B5 ve B6-Ara çalışmaları tamamlanabilir; resmî bağımsız kabul kapıları ve yayın yetkisi bundan ayrı kalır. Açık ürün/ölçüm kararları, teknik eşikler ve kaynak koruma sınırları değişmez. [Devir hazırlık kaydı](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/BATU_SON_DEVIR_HAZIRLIK.md) ve [güncel REV03](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/KORANT_ONLINE_V51_NIHAI_PLAN_VE_PROMPTLAR_REV03.md) rol ve uygulama bakımından aşağıdaki eski metinlere üstün gelir.

Protokol: bu etkinleştirme commit'indeki sürüm; hazırlık SHA `4a11193d17b8ec0c9533ac418e07cc66642b7ba5` (`docs/B_KOORDINASYON/PROTOKOL.md`, `V5-FABLE`)
Tek Başlangıç Kaydı: kök `FABLE_BASLA.md` · Tam Devir Kaydı: `docs/B_KOORDINASYON/FABLE_DEVIR_KAYDI.md`
B1 Kabul SHA / Taban: `6854423463f18d4d544b8460b22f137935c41d5f` (Sonnet `c92b0b4b`, **B1 KAPALI**) · **B0 KAPALI** (`d2c80ddd`)

## Tek Sorumlu ve Devir Durumu
- **Fiilî devir sonrası tek yetkili:** **Fable** (GPT, Dot, Neon, Opus, Codex, Sonnet ve Gemini dış ajan koordinasyonu/onayı kaldırılmıştır; teknik doğrulama ve ham kanıt zorunluluğu korunur).
- **Ara kullanıcı onayları ve `WAIT_USER_B5`:** **KALDIRILDI** (oynanabilir ara sürüm bırakılabilir, kullanıcı geri bildirimi beklenerek çalışma durdurulmaz; kamusal yayın ve harcama sınırları korunur).

| Alan | Devralınan Kaynak / Dal | Tam SHA | Açık Kusurlar ve Kalan İşler |
|---|---|---|---|
| **B2 — Savaş Dengesi (Opus)** | `team-b/opus-balance` | Mühürlü B2-A15: `ca728f7f3fa24b56ac02e8caa11ed21af3eba9c0` *(teknik kabul almış DEĞİL)* · Devir başı: `c00ad7db17c1f572fb36dc49928e595a084d58d7` | R28 uzmanlık `1` (Sv50 Sur `54,6`), ilk hamle `1` (Sv39 `55,1`); R29 (`650M`: 5/7/1; `670M`: 30/17/2); `NI-3` Rehber metni; `pk-*` paket tazeliği |
| **B2 — Ekonomi / Köz (Codex)** | `team-b/codex-economy` | Kaynak: `33982bff01aad4227860c38392795d9cd4610d2a` · Kanıt: `6e773152899264699884f5347c337ad31a7b2849` · Devir: `293528b9f66a38036508b3fa074b4b5a87c91675` | Sv65 Nadir `+7/+5` oranı `1,10616` (< `1,15`); ödeme eğrisi taramasını tekrarlama, ham katkı ayrımını izle; birleşik tam regresyon (gerçek PG) + holdout (tohum ayrılığı sağlanamazsa **`BLOCKED`**) |
| **B3 — 108 Ekran, Grafik, Ses, Animasyon** | `team-b/b3-dalga1-rev3` + Drive `01_FABLE_ANA_SANAT_VE_P35_REFERANS` | `0c20fbab08112530ac134fbd84b7d8a4697ba04e` (`502/511` dosya) + V13 (`0f862584...`) + V14 (`6e119f0f...`) + 108 P35 (`f14c9326...`) | `511` dosya sınırı (`9` boş yuva), `bt.victory` (`ui-ses.js:150`/`audio.js:325-329`), `orient.js:149-151`, `sancak 667x375` Örs, Opus B3 ses/animasyon olayları, 3 dalga 108/108 (`≥85/100`, hedef `90/100`) |
| **B4 — Performans ve Optimizasyon** | Fable yönetiminde | — | 667×375, CDP 4× CPU, 1.6Mbit/750kbit/150ms, `<10 sn` (ideal `<6 sn`), gerçek paket bütçesi |
| **B5 — Oynanabilir Yapıt ve Uçtan Uca Doğrulama** | Fable yönetiminde | — | `H-4` (`uzanti_uyarla.py`, `dogrula.mjs` + N1), özel Yapıt, `sandbox_test.js` + `b0_rota_guncel.js` |
| **B6 — Nihai Doğrulama ve Anahtar Teslim** | Fable yönetiminde | — | Dondurulmuş final SHA, final özel Yapıt, kaynak, Git bundle, SHA manifesti, kapanış matrisi, lisans şerhleri (`H-7` kapsam dışı) |


Son strateji: [FABLE_SON_STRATEJI.md](FABLE_SON_STRATEJI.md). Fiilî devir etkinleştirildi; integration V5-FABLE. Fable oturumu henüz kullanıcı tarafından başlatılacak. Fable ortam erişimi ve holdout ayrımı henüz doğrulanmadı.
