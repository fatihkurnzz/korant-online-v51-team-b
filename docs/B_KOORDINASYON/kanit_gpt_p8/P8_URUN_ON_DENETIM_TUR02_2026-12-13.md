# P8 ürün ön denetimi — Tur 02, birleşik GPT sorumluluğu (13.12.2026)
**Ön denetimdir, P8 kabulü değildir.** Kullanıcının son açık talimatı: genel koordinatör GPT 6.2 ayrı ürün denetimi oturumunun bütün görevlerini de bizzat üstlenir; ayrı GPT görevi açılmaz. Eski Tur01 korunur, aynı aktör ikinci bağımsız imza sayılmaz.
## Kaynak ve yöntem
Yerel pin 4d2cce98204c25ded3fdcb5cdccc9e112e58604f; kaynak aktarımı ve 1704/1704 Git blob doğrulaması a514cf1. Ürün HEAD 42d7e3667185219f337b3270fb3e82715cc2985e, +7 commit; 23 kaynak/test/araç değişikliği. Bu raporun 13 hedefli kaynak/test dosyasının blob değerleri yerel ve HEAD'de eşleşti: ui-anagorev 712f1292, ui-party dad28b15, ui-battle 88e56823, api 3ca8bb03, ui-kalicilik b83d51e9, anagorev bbed2f95, daily 47488727, meta 9e72f1e8, kesifops 1e348d64, hisar 6e0d040f, kesif_hizliav 391092d5, v51_gunluk_cark_koleksiyon e326bd93, ilerleme 2d4ac14c. Çalışma zamanı pin 4d2cce9'dur; 42d7e36'nın tamamına PASS verilmez. Node 22.24.0. İzole MemoryStore, açık fikstürler, gerçek dispatch. Tarayıcı canlı koşusu bu ortamda BLOCKED; hiçbir grafik/final kabul yok. 
## Gerçek yeniden yürütülen mevcut 12 test
Komut: node --experimental-default-type=module <betik> oyun-son. Ham loglar ve status.txt yerel /mnt/data/korant_4d2cce9/evidence/tur02.
| Betik | RC | Betiğin bildirdiği ölçüm |
|---|---:|---|
| test/icerik/butunluk.mjs | 0 | 1953 denetim, 0 kaldı, 0 uyarı; 64 ana görev, 8 destan, 100 aşama, 146 yaratık, 456 yetenek referansı, 40 eşsiz referans |
| test/icerik/ilerleme.mjs | 0 | 168 denetim, 0 kaldı, 3 uyarı, 8 kombinasyon |
| test/icerik/metin.mjs | 0 | 32763 denetim, 0 kaldı, 8144 dize, 202 dosya |
| test/icerik/adlar.mjs | 0 | 1042 denetim, 0 kaldı |
| test/birim/cevrimici_odul.mjs | 0 | 6 test |
| test/birim/kesif_hizliav.mjs | 0 | 158 denetim |
| test/birim/hizliav_jeton.mjs | 0 | 40 denetim |
| test/birim/posta_sil.mjs | 0 | 19 denetim |
| test/birim/ganimet_onizleme.mjs | 0 | 100 aşama |
| test/birim/zindan_onizleme.mjs | 0 | 388 denetim |
| test/birim/en_tamamlama.mjs | 0 | ok=662, bad=0 |
| test/dil/en_kaynak.mjs | 0 | 8188 parça, 116 gerekçeli kapsam dışı, cevrilmemis=0 |
Betiğin sayımları birbirinden bağımsız tekil ürün işlevleri değildir; 12/12 RC0, canlı 12/12 değildir. Eski 253 Node ve 56 PG kontrolleri ayrı tutulur. İlerleme uyarıları m18 Sv12→25, m22 Sv20→30, m24 Sv20→40: seviye kilidi/öğretici açıklaması ve görev tasarımı finalde incelenecek; kendiliğinden erişilemezlik veya FAIL değil.
## Bizzat yürütülen yeni hedefli kontroller
- MQ doğrudan modül importu: 64 düğüm, 64 benzersiz ID, 74 kenar, eksik önkoşul=0, topolojik erişilebilir=64, 17 tur, m15'e bağımlı düğüm yok, m24.pre=[m12]. Bu gerçek veri grafiği denetimi, her görevin oynandığı anlamına gelmez.
- Önceki Tur02 şüphesi m23 metni/7 eşiği: **bulguya dönüştürülmedi**. daily.js:19–22,64–82 fullDaily yalnız toplu ödül + tüm 10 görevin ödülü; test/birim/v51_gunluk_cark_koleksiyon.mjs:46–51 7/10 dailyBonus=1,dailyAll=0;10/10 dailyAll=1. Mevcut test önceki a514cf1 koşusunda 186/186. m23 ve Sözünün Eri sıkı koşulu korunur. Bu önceki şüpheyi çürüten kanıttır.
### P8U-005 — Günlük ödül rozetinde toplu ödül eksik (P3, kaynak+gerçek kural hesabı; canlı UI bekler)
ui-anagorev.js:71,77,86; ui-kalicilik.js:248; ui-hub.js:356; shared/meta.js:99. Kullanıcı 10 hafif görev ve toplu ödülü onayladı; sayı mevcut 7/erişilebilir. Tekrar: Sv30, günlük giriş ödülü alındı, 10 erişilebilir görevden 7'si tamamlanıp alındı, kalan 3 hazır değil, toplu ödül alınmadı. Kaynak formülüyle hesap: wrapper daily=0, alt katman=1, dailyBonusReady=true. Beklenen 1 hazır ödül; gerçek üst katman 0 sayıyor. Oyuncu hazır ödülü rozetten kaçırabilir. Öneri: ortak dailyReady sayacına bağla, TR/EN her sekme ve hub rozetini canlı doğrula.
### P8U-006 — Ana görev Git yanlış hatırlanan karakter sekmesine gidebilir (P3, kaynak kanıtı; canlı tekrar açık)
ui-anagorev.js:14,96–97; shared/anagorev.js:51–52; ui-party.js:26–29. m02/m03 hedefi eşya kuşanımı/stat dağıtımı; GO.party() sekme parametresiz; ACT.party en son PV.sub (skill/unvan dahil) seçer. Tekrar: karakter Unvan sekmesini açık bırak, ana görev m02/m03 Git. Beklenen ilgili Karakter/Ekipman/Nitelik bölümü; kaynakta Unvan'a yönlenme mümkün. Öneri: n.id ile açık eq/stat yönü, iki halk TR/EN ve geri dönüş. Mevcut kaynak okuması canlı ekran kanıtı değildir.
### P8U-007 — Keşif ödül talebi yanlış keşif kimliğini tüketiyor (P2, gerçek dispatch ile yeniden üretildi)
shared/kesifops.js:50–57, blob 1e348d6453404fe1ba4d99486bcb15a1b31b3bf5; ui-kesif.js:102–103 id gönderiyor. Mevcut sözleşme: ödül bir kez, aynı kimlik tekrarında eski makbuz. Yeni açık: etkin tamamlanmış keşifte id kontrolü yok.
Tekrar: izole Sv30 oyuncu, k15 keşif id1 başlat, env.now=end, id1 ödül al, k15 id2 başlat, now=id2.end, eski id1 isteğini tekrar gönder. Beklenen: id1 makbuz veya açık stale-ID reddi, id2 aktif ve alınmamış. Gerçek: id2 sonucu, XP12/akçe18, etkin kayıt null, günlük keşif sayacı +1. Ayrı id3'te kimliksiz claim de kabul edildi, akçe +18. **Çift ödeme değil**, farklı işlemin yanlış kimlikli isteğe uygulanması, gecikmiş tekrar/iki sekme durumda yanlış makbuz ve kullanıcı niyeti ihlali. Mevcut 158 Keşif testi bu senaryoyu kapsamıyor. Öneri: önce eşleşen makbuzu dön, aktif ID ile zorunlu kimliği doğrula, uyumsuz/eksik kimliğe fail-closed; eski istemci/geriye uyumluluk kararı Fable'a ait, kullanıcı kuralı değişmez. İkinci keşif ayrı ödül almaya devam eder. Gerçek HTTP/PG ve eski istemci akışı P9-R katkısız tekrar.
### Tur01 bulgularına delta
P8U-003: api.js:26–31 now() = Date.now()+offset, ui-battle.js:129 hisarOpen(Date.now()), shared/modes.js:597 env.now. Gerçek saf kural sınır testi: 12.12 16:59:30Z yerel null; 17:00:30Z sunucu haftası 2971. Kullanıcı saati 20:00 UTC+3. Gerçek UI/HTTP sınır davranışı hâlâ açık; saat farkı varsa farklı hak rozeti ve giriş koşulu oluşur. P8U-002: eventList 199–215 kapsam/etiketleri yeniden okundu, tüm ayrı etkinliklerin görünürlük gereksinimi ile gerçek giriş rotaları finalde eşlenecek; alternatif girişler var, erişilemezlik hükmü yok. P8U-001 test yayın paritesi ve P8U-004 katkı matrisi açık.
## Ham yeni koşu çıktısı (JSONL)
```jsonl
{"case":"quest_graph","nodes":64,"unique":64,"edges":74,"unknown":[],"reachable":64,"rounds":17,"m15dependents":[],"m24pre":["m12"]}
{"case":"stale_claim","requestId":1,"firstReceipt":1,"newExpeditionId":2,"stale":{"accepted":true,"result":{"id":2,"dur":"k15","mult":1,"stage":"1-1","xp":12,"akce":18,"levels":0}},"activeAfter":null,"akceDelta":18,"questDelta":1}
{"case":"missing_id_claim","newExpeditionId":3,"missing":{"accepted":true,"result":{"id":3,"dur":"k15","mult":1,"stage":"1-1","xp":12,"akce":18,"levels":0}},"activeAfter":null,"akceDelta":18}
{"case":"daily_badge_formula","claimed":7,"bonusReady":true,"wrapperCount":0,"underlyingCount":1,"browser":false}
{"case":"clock_boundary","local":"2026-12-12T16:59:30.000Z","server":"2026-12-12T17:00:30.000Z","localOpen":null,"serverOpen":2971,"browser":false}
```
Yerel JSONL SHA256 0d417442ded660eaf867854ac487148313e783eccdf48ea291d5224078486250; test betiği SHA256 18247db285e05f6308df0323729f3d575d0a77db3f20b4aeb59fab9b5cf20b9c.
## Kapsam ve sonraki doğrulama
P8-03 görev/içerik, P8-04/08 Keşif-Hızlı Av/ödül, P8-07 posta, P8-X04 dil/içerik kısmi gerçek test. Kalan ACT/dispatch, gerçek tüm menü/alt ekran, FTUE, görev/Destan canlı erişim, ekonomi, sosyal, savaş ve eğlence/UX; iki halk TR/EN 3 profil. P35 108 referans + 333 ek durum + tüm canlı ekranlar; 2737/2739 gerçek referanslar yerelde GitHub ile aynı. P7 öncesi grafik/AV/final performans hükmü yok. 90/100, SSIM ayrı ve REV04 görünür alan ayrı. Fable, integration ve oyun kaynaklarına müdahale yok; gizli holdout yok; kendi katkısına bağımsız kabul yok.
