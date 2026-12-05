# Fable — çalışma durumu ve checkpoint (V5-FABLE)

Çalışma dalı: `claude/korant-online-v51-delivery-ix3sco` (oturumun yazabildiği tek dal; `team-b/integration`'a birleştirme YAPILMADI).
Araç kurulumu: `npm i esbuild@0.28.2 acorn@8.18.0 acorn-walk@8.3.5` → `NODE_PATH=<o dizin>/node_modules:<playwright>`; `cd sunucu && npm ci`.

## B2 — birleşik aday (geliştirici doğrulaması; bağımsız kabul DEĞİL)
| Kapı | Durum | Kanıt |
|---|---|---|
| Opus `c00ad7d` + Codex `293528b` birleşimi | TAMAM (çakışmasız) | `battle.js` `418e0204…`, `meydan-denge.js` `cd799760…` = `ca728f7` ile bayt aynı |
| NI-3 Rehber metni (TR/EN) | TAMAM | `ui-rehber.js`, `i18n/en-ui.js` |
| `pk-*` paket tazeliği | TAMAM | `paket_taze` GEÇTİ |
| Tam regresyon, gerçek PG 16, 0 atlama | **RC=0** (39 adım; sunucu 8/8, güvenlik 30/30, otorite 4/4, replay 1024) | `bash test/calistir.sh` |
| H1 birim uyarlaması (`katki.mjs`, `xp_goc.mjs`) | TAMAM (gevşetme yok; `kozr` sabit nokta) | `test/birim/` |
| R28 (`0/1/1`) · R29 (`650M 5/7/1`, `670M 30/17/2`) | **AÇIK** — Opus ölçümü etkin girdi eşitliğiyle devralındı; özgün `0/0` kapısı karşılanmıyor | `docs/B_KOORDINASYON_ROL/opus/` |
| Köz Kapı 1 (0,300000; GA [0,2949; 0,3051]), Sv30/Sv50 bantları, Kapı 3 | Codex geliştirici kanıtı devralındı | `docs/B_KOORDINASYON_ROL/codex/koz-h1-duzeltme/` |
| Köz Sv65 Nadir +7/+5 | **AÇIK — ölçüm tanımı kararı gerekir** (aşağıda) | `kanit_fable/b2_koz_sv65/` |
| Bağımsız holdout (R28/R29, 16×64) | **BLOCKED** — gizli tohumlar bu oturumda yok; taahhüt `ba30599b…71f75` | — |

### Sv65 Köz kök nedeni (kapandı: ayrım EKİPMAN FİKSTÜRÜNDE kayboluyor; savaşta ya da ödemede değil)
- Birleşik adayda hedefli koşu (`LEVELS=65 GEAR=rare5,rare7 N=256 OFF=1373000001`): 4.096 satırın **4.096'sı** eski `gear.jsonl.gz` ile aynı → oran 1,10616 değişmedi (B2-01 baskını etkilemiyor).
- `PLANS_R33.json` eşit bütçe planında Sv65 "Nadir +7" kuşanımının 5–8 parçası zaten ≤ +5 (kolye/yüzük +1…+2, küpe +4…+5, Alaz/Boran asası +5).
  "Nadir +5" aynı planın 5'e kırpılmışı olduğundan iki katman Sv65'te yalnız zırh ve bazı silahlarda ayrışıyor (ham hasar oranı 1,140; Sv30/50'de 1,20–1,21).
- Tanı (`test/pve/b2_koz_tekduze.mjs`, aynı savaş yolu/tohum, her parça +7 ↔ her parça +5, N=256×8×2, 4.000 eşlenmiş bootstrap, tohum 1373000002):

  | Seviye | Ödeme oranı | %95 GA | [1,15; 1,30] |
  |---|---:|---|---|
  | Sv30 | 1,16129 | [1,15687; 1,16581] | içinde |
  | Sv50 | 1,22981 | [1,22361; 1,23595] | içinde |
  | Sv65 | 1,21620 | [1,20977; 1,22269] | içinde |
- Sonuç: H1 değişmezleri (pozitif taban, içbükey ödeme) altında dondurulmuş bütçe fikstürüyle Sv65 eşiği matematiksel olarak ulaşılamaz (Codex üst sınırı 1,145);
  gerçek +7/+5 kuşanımında ödeme kuralı üç seviyede de bandın içinde. Kapının hangi fikstürle ölçüleceği **ürün/ölçüm tanımı kararıdır**;
  Fable tanımı sonuç gördükten sonra tek taraflı değiştirmedi, kapı AÇIK kaydedildi. Ödeme eğrisi, eşya ve Örs kuralları değişmedi.

## B3 — V13/V14 entegrasyonu (bu dalda; geliştirici doğrulaması, 108 ekran puanlaması henüz YAPILMADI)
- Altyapı: 86 V13 varlığı 4 ikili pakette (`img/p35/v13-*.bin`, `tools/p35/v13_paketle.mjs`), 22 efekt şeridi 2 pakette (`fx-savas.bin`, `fx-ui.bin`,
  `tools/p35/fx_paketle.mjs`); çalışma zamanında Blob URL → CSS değişkeni. Yayın ağacı **499/511**. Kapatma: `?v13=0` / `dd_v13='0'`.
- Uygulananlar (`css/p35-v13.css`, iki halk): pencere çerçevesi + başlık kemeri + iç kart + düğmeler + liste satırı + sekmeler, Savaş Sonucu (kanatlı arma,
  yıldız, ödül plakaları), diyalog paneli + halk isimliği, girdi kutusu, Premium armaları. Efektler: savaş olayları (`js/fx.js` V14 kancaları) ve arayüz
  olayları (`js/p33-canli.js`; zafer halesi, Örs, seviye, sandık, çark). Azaltılmış harekette efekt yok; oyun zamanlaması/hasar değişmedi.
- Devir kusurları: `orient.js` sürükleme sonrası ilk dokunma ÇÖZÜLDÜ (`tools/p35/dokunma_test.js` 4/4). `bt.victory` +400 ms: incelendi, erken çıkışta
  0,35 sn bilinçli fade-out (B1-02), kusur sayılmadı. Dar Elentha Örs hizası AÇIK.
- Doğrulama: tam regresyon `98bb2df` efekt ağacında RC=0; ekran çekim aracı `tools/p35/cek.js` (880×406, 667×375, 412×915).
- Açık: Kader Çarkı/Örs/VS/Destan/yetenek ağacı özel varlıkları, tooltip, eksik mikrovarlıklar, EN + dar görünüm taraması, 108 ekran ≥85 puanlaması.

## Sıradaki
B3 hazırlığı (Rev3 `0c20fba` + V13/V14 + 108 P35) bu dalda; üretim entegrasyonu (`team-b/integration`) B2 kapıları kapanmadan yapılmaz.
