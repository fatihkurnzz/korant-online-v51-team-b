# Korant Online V51 — B Ekibi Faz Kapıları ve Kapanış Notları (V5-FABLE — ETKİN)

> **07.12.2026 13:58 TSİ — SON DEVİR HAZIRLIĞI (henüz etkinleştirilmedi):** Batu mevcut `team-b/batu-devam` dalında B3 ve tek ana entegratör olarak devam eder. Opus Medium ve Antigravity Orchestrator Neon mevcut son görevlerini sürdürür; nihai teslimleri gelmeden sahiplik değişmez. Kullanıcının son birleşik teslim mesajı, bu iki geliştiricinin yazmayı bırakması ve doğrulanmış teslimleriyle birlikte Batu'ya kalan B2–B6-Ara geliştirme kapsamının tamamını ve ilgili tek dosya sahipliğini devreder; ayrıca eski P2-B/P4/P5 mesajı veya rutin ara onay beklenmez. Birleşik özel geliştirme/test adayı, oynanabilirlik provası, B4, B5 ve B6-Ara çalışmaları tamamlanabilir; resmî bağımsız kabul kapıları ve yayın yetkisi bundan ayrı kalır. Açık ürün/ölçüm kararları, teknik eşikler ve kaynak koruma sınırları değişmez. [Devir hazırlık kaydı](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/BATU_SON_DEVIR_HAZIRLIK.md) ve [güncel REV03](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/KORANT_ONLINE_V51_NIHAI_PLAN_VE_PROMPTLAR_REV03.md) rol ve uygulama bakımından aşağıdaki eski metinlere üstün gelir.

- **Etkin Protokol (`team-b/integration`):** `docs/B_KOORDINASYON/PROTOKOL.md` (bu etkinleştirme commit'i içindeki sürüm)
- **Tek Yetkili (Fiilî Devir Sonrası):** **Fable** (dış ajan onayı ve ara kullanıcı onayı yok; teknik doğrulama ve ham kanıt zorunluluğu aynen korunur).
- **B1 Kabul Edilen Kaynak Tabanı (Dondurulmuş):** `6854423463f18d4d544b8460b22f137935c41d5f`
- **B1 Kapanış Denetim Raporu:** `c92b0b4b72c651fae004bff822f56007be89c23f` (`docs/B1_KAPANIS_6854423_DENETIMI.md`, `SHA256_KANIT.txt` 12/12 OK) — **B1 KAPANDI**.

## Faz Kapı Tablosu (Fiilî Devir Sonrası Sıra)

| Faz | Durum | Giriş Kapısı | Çıkış / Teknik Kabul Kapısı | Ara Kullanıcı Onayı |
|---|---|---|---|---|
| **B0** | **KAPANDI** | 22/22 alım, geri kurulum | `d2c80dd` (5.927.040 savaş, 320 ihlal, 108/108 ham SHA) + B0 pilotu (`docs/B0_R28_R29_KANIT/`). Yeniden koşulmaz. | Yok |
| **B1** | **KAPANDI** | B0 kapanışı | `6854423` + Sonnet `c92b0b4` + GPT onayı (Y1 12/12, Y2–Y5, O1–O3, D1 46/46 RC=0 PG 7/7). Yeniden açılmaz. | Yok |
| **B2** | **AÇIK (Fable devralır)** | Opus `ca728f7`/`c00ad7d` + Codex `33982bf`/`6e77315`/`293528b` + `NI-2(a)` + `H1 = 0,30` | Birleşik aday SHA üzerinde dondurulmuş `0c24d83` ile R28/R29 ayrı `54×200`, R29 NT≥10 ayrı seçim tohumu, tekil maç/ara matris ham kayıtları, 45 solo aktör hamlesi, PvE/Avcı/boss/grup, XP `40/36/32/28 ± 1`, Köz `H1` (`[0,285; 0,315]` blok `%95 GA`, uzmanlık `≤1,50`, Sv30/50/65 Nadir `+7/+5` `[1,15; 1,30]`, `65/180/365` defter + baraj=0 Normal 65g `≥1` Köz, `16×64=1.024`), `NI-3` Rehber metni, `pk-*` paket tazeliği, +5 Örs/Muska, 1024 replay, gerçek PG dahil tam regresyon (`0` atlama, `RC=0`). **Holdout:** gizli tohum ayrılığı güvenilir biçimde sağlanamazsa bağımsız holdout kapısı **`BLOCKED`** kalır. | Yok |
| **B3** | **AÇIK (Fable devralır)** | B2 teknik kabulü resmî kapanış için; özel birleşik adayda geliştirme/test devam eder; `0c20fba` + V13/V14 + 108 P35 | 6→46→56; her dalga teknik kabulü sonraki dalgadan önce; 108/108 (ekran başına `≥85/100`, hedef `90/100`, `RUBRIK.md` `35/20/20/15/10`), 44×44 CSS px, 0 kritik kırpılma/çakışma, `511` yayın dosya sınırı, 17 doğru durum, 21 tarihsel çekim, 115 ses/animasyon, 32 kapanış, `bt.victory` (`ui-ses.js:150`/`audio.js:325-329`), `orient.js:149-151` ve B3 ses/animasyon açıkları. | Yok |
| **B4** | **AÇIK — Performans ve Optimizasyon** | B3 teknik doğrulaması | 667×375, CDP 4× CPU, 1.6Mbit/750kbit/150ms, 3 soğuk / 3 sıcak medyan `<10 sn` (ideal `<6 sn`), gerçek dağıtım paket bütçesi + işlev regresyonu. | Yok |
| **B5** | **AÇIK — Oynanabilir Yapıt ve Uçtan Uca Doğrulama** | B4 teknik doğrulaması | H-4 (`tools/yapit/uzanti_uyarla.py`, `dogrula.mjs` + N1), özel Yapıt, `sandbox_test.js` + `b0_rota_guncel.js` gerçek uçtan uca koşuları, iki halkta oynanabilirlik doğrulaması. *(Oynanabilir ara sürüm bırakılabilir ancak geri bildirim beklenerek çalışma durdurulmaz.)* | Yok (`WAIT_USER_B5` kaldırıldı) |
| **B6** | **AÇIK — Fable Yönetiminde Nihai Doğrulama ve Anahtar Teslim** | B5 teknik doğrulaması | Dondurulmuş final SHA, değişmeyen kanıtların etkin girdi SHA eşitliğiyle devri + etkilenenlerin tekrarı, final özel Yapıt, kaynak, Git bundle, SHA manifesti, kapanış matrisi, performans ve lisans şerhleri, H-7 kapsam dışı notu. | Yok (kamuya yayın yetkisi yok) |

## Engellemeyen Notlar (N1–N5 — Fable Sahipliğinde Korunur)
- **N1 (Dış süreç yedek tavanları):** `tools/yapit/dogrula.mjs:151` (`1500000 ms`, B5/H-4) ve `tools/kabul/uret.mjs:34-35` (`1800000`/`1500000 ms`, B3) ilerleme/durgunluk bekçisiyle hizalanacak.
- **N2–N4:** Tarihsel B0/B1 raporları ve `CLAUDE.md` 28.11 bölümü değiştirilmeden arşivde korunur; fiziksel Android ve iOS/Safari testleri (`H-7`) tamamen **KAPSAM_DISI**dır.
- **N5:** B2–B6'daki tüm yeni doğrulama koşularında etkin girdi SHA-256, komut, ortam, tohum kimliği/commitment ve ham çıktı manifesti zorunludur; `1057/1057` doğrulanmamış notu korunur.


Ayrıntılı değişmez teknik şartlar [PROTOKOL.md §4](PROTOKOL.md#4-korunan-teknik-kapılar-ve-kanıt-disiplini-v42-teknik-hükümlerinin-devamı); izinli hazırlık ve BLOCKED ayrımı korunur. Uygulama stratejisi: [FABLE_SON_STRATEJI.md](FABLE_SON_STRATEJI.md).
