# NI-3, K3, K4a, K4d — güncel çalışma ağacında yeniden koşu (09.12.2026; geliştirici ölçümü/denetimi, kabul kanıtı DEĞİL)

Tanımlar: NI-3 = Rehber/arayüz kural metni = kural (`kanit_fable/b6/b2_tur2/d_ni3/NI3_DENETIM.md`); K3/K4a/K4d = D-1/S1 ölçütleri
(`kanit_fable/b6/D1_S1_ON_KAYIT.md` §3). Gizli holdout kullanılmadı; tarayıcı koşulmadı. Eşik/örneklem/tohum değişmedi.

Girdi: `oyun-son/shared/**` ölçümler başlarken HEAD `26ebce8` ile aynıydı (karma `c44a61b6…cdd2`; `git diff 09cd995 HEAD -- oyun-son/shared test/pve tools/kabul` boş →
H1/K1/K2 kanıtlarının adayıyla aynı girdi). **Not:** 20:23:39 UTC'de başka görev `shared/content.js` içinde Bronz `xp 0.10 → 0.13` yaptı. NI-3 (20:19) ve K4 koşuları
bundan önce bitti; K3 koşusunun çoğu bundan sonra koştu (baskın Köz payı Premium XP'den bağımsız: 1.024 yörüngede ön ek uyuşmazlığı 0).

| Kalem | Ölçüt | Sonuç | Durum |
|---|---|---|---|
| **K3** H1 Kapı 1 (baskın yeniden koşusu, N=8 ön ek, 16 blok × 64 yörünge = 147.456 savaş) | blok GA (t, 15 sd) ⊂ [0,285; 0,315]; taban koşuda ön ek H1 16×64 ham kaydıyla aynı | ortalama 0,300462, GA [0,298663; 0,302262]; `onek_uyusmaz_gun = 0` (18.432 gün-kaydının tamamı H1 16×64 koşusunun ilk 8 savaşıyla bayt eşit payUnits) | **GEÇTİ** (N=8 resmî Kapı 1 değildir; resmî N=64 değeri 0,300455 [0,298640; 0,302270] `b2/h1/` — aynı girdi) |
| **K4a** Sv65 Nadir+5 ölüm ≥ taban + 5 puan | S1 adayının "baskı gerçek mi" ölçütü | güncel %0,0; taban (07.12) %0,0 | **KARŞILANMIYOR / uygulanamaz**: üründe S1 baskı mekaniği yok (baskın `enrageTurn = 0`; D-1/S1 iki denemede FAIL, ürüne uygulanmadı; nihai paket "S1 yeni deney açma") |
| K4b (bilgi) Nadir+7 ölüm ≤ %50 | Sv30/50/65 | %12,5 / %23,6 / %0 | GEÇTİ |
| K4c (bilgi) tek vuruş | tam candan tek vuruş 0; en büyük vuruş < azami can | 0; 0,2857 | GEÇTİ |
| **K4d** zayıf oyuncu (q0,3; Sv15/30/50/65) | erken ölüm ≤ taban + 1 puan; geçerli katılım ≥ taban − 2 puan | erken ölüm %86,3 / %73,4 / %62,5 / %60,2 = taban ile aynı; geçerli %100 = taban; pay oranı 1,000 | **GEÇTİ** (fark 0) |
| **NI-3** | metin = kural | 21 denetim: 17 KAPALI, 3 AÇIK, 1 BİLGİ | **AÇIK (3)** |

K4 ayrıntı: güncel ürün 07.12 D-1/S1 tabanıyla aynı açık tohumlarda (gear `OFF=561000001` N=64 → 4.608 savaş; zayıf `OFF=563000001` N=32 → 1.024 savaş)
koşuldu; **4.608/4.608 ve 1.024/1.024 satır tabanla aynı** (payUnits ve tur). Yani R29 A3/A4, Keşif/Hızlı Av ve sonraki değişiklikler baskın savaşını değiştirmemiş.
Bu tohumlar D-1 ön kaydıyla zaten açık/yanmıştı; bu koşu yeni bir aday ölçümü değil, taban yeniden üretimidir.

## NI-3 bulguları
07.12 denetimindeki 10 bulgudan 8'i kapalı (1–7, 9), ayrıca "çelişki yok" denen 3 kalem yeniden doğrulandı (baskın hakkı, Premium tablosu, Örs tablosu canlı okunuyor).
Açık kalanlar:
- **8 (E)** `oyun-son/shared/clan.js:73` klan dükkânı Muska açıklaması "Örste seviye kaybını önler" — "+6 ve üstünde" koşulu yok (kural: +5 ve altında Muska reddedilir). Tek satır metin; `shared/` olduğu için bu görevde değiştirilmedi (değişirse etkin girdi karması değişir).
- **V6 (Ç)** Hızlı Av "Token: N" metni ↔ jeton kaynağı yok (`../hizli_av/SONUC.md`).
- **V7 (E)** Rehber'de Keşif ve Hızlı Av maddesi yok (`js/ui-rehber.js` içinde iki ad da geçmiyor); kurallar yalnız kendi ekranlarında.
- 10 (BİLGİ) `shared/items.js:386` eskimiş kod yorumu "KO takıları +3" (gerçek +2); oyuncuya görünmez.
Elle yazılmış ama şu an kuralla tutarlı sabitler (kural değişirse elle güncellenmeli): KOZ_KURAL'daki 0,1/0,05/0,15; Akın kartı "Günde 3 hak."; "Premium 2×"/"Keşif 2×"; `DUR_AD` süre adları.
Sınır: denetim statik kaynak okumasıdır; ekranda görünen son metin (TR/EN) tarayıcıda doğrulanmadı.

## Komutlar
```
export NODE_PATH=/opt/korant-tools/node_modules:/opt/node22/lib/node_modules
node --experimental-default-type=module tools/kabul/ni3_denetim.mjs oyun-son <cikti>/ni3_denetim.json
KIP=gear  N=64 OFF=561000001 node tools/kabul/d1/s1_olc.mjs oyun-son <tmp>/guncel_gear.jsonl     # 4608 savaş, 32 sn
KIP=zayif N=32 OFF=563000001 node tools/kabul/d1/s1_olc.mjs oyun-son <tmp>/guncel_zayif.jsonl    # 1024 savaş, 9 sn
python3 -I tools/kabul/d1/k4_guncel_ozet.py docs/B_KOORDINASYON/kanit_fable/b6/d1_s1/tarama <tmp> <cikti>/k4_ozet.json
cat docs/B_KOORDINASYON/kanit_fable/v51k/b2/h1/ham.tar.gz.part0* | tar -xzf - -C <h1kosu>; cp …/b2/h1/girdi.json <h1kosu>/
python3 -I tools/kabul/d1/h1_s1.py <h1kosu> <tmp>/n8 --n 8 --jobs 1                                # 1024 yörünge, ≈33 dk
```
Dosyalar: `ni3_denetim.json`, `k4_ozet.json`, `k4_guncel_{gear,zayif}.jsonl.gz`, `k3_h1_n8_ozet.json`, `k3_h1_n8_baskin.tar.gz`.

## Ek (10.12.2026) — NI-3'ün 3 açığı ve 1 bilgi kalemi kapatıldı (geliştirici denetimi; bağımsız kabul DEĞİL)
`ni3_denetim_2026-12-10.json`: **21 denetim: 21 KAPALI, 0 AÇIK, 0 BİLGİ.** Aynı araç görev başındaki HEAD (`c5cd3ee`) kaynaklarında 17 KAPALI / 3 AÇIK / 1 BİLGİ verir (araç yalnız geçmeye ayarlanmadı).
- **8** `shared/clan.js` Muska: "Örste +6 ve üstünde seviye kaybını önler" (Kervan'daki metinle aynı; EN anahtarı `en-content.js`'te zaten vardı: "Prevents level loss at the Anvil from +6 up").
- **V6** jeton kaynağı: `content.js HIZLI_AV_JETON` + `daily.js quest.bonus` (ayrıntı `../hizli_av/SONUC.md` eki).
- **V7** Rehber'e "Keşif ve Hızlı Av" bölümü (`js/ui-rehber.js`, 24. bölüm): süre tablosu, saatlik verim ve toplam ödül katları `KESIF.durs`'tan; Premium çarpanı `KESIF.premMult`;
  bekleme `HAV.cdMs`; Premium hakkı `HAV.premFree`; token adedi/tavanı `HIZLI_AV_JETON`'dan canlı okunur. "Kısa keşfin saatlik verimi daha yüksektir" cümlesi yalnız ağırlıklar
  gerçekten süreyle azalıyorsa yazılır. TR + EN (`en-ui.js`).
- **10** `shared/items.js` yorumu düzeltildi (KO takıları +2, Trol Kralı küpeleri +5).
Araç değişikliği (`tools/kabul/ni3_denetim.mjs`): 8 → EN anahtarını da arar; V6 → sabit dosya listesi yerine bütün `shared/` taranır + sabit, önizleme, Rehber ve EN aranır;
V7 → iki sözcük yerine bölümün varlığı, kuraldan okuma, altı konu, elle yazılmış süre/hak sayısı olmaması ve EN aranır. Denetim yine statiktir.
Tarayıcı (gerçek Chromium, 880×406, TR + EN): Rehber bölümü ve token metinleri ekranda doğrulandı → `../hizli_av/ekran/`.
Elle yazılmış kalanlar (kuralla tutarlı): Rehber'de "Beklemeyi 1 Hızlı Av Tokeni kaldırır" (bedel 1, kesifops.js'te de sabit); önceki listedeki KOZ_KURAL, "Günde 3 hak.", "Premium 2×", `DUR_AD`.


> **10.12.2026 güncelleme (geliştirici notu, kabul değil):** K4a satırındaki "karşılanmıyor" durumu 09.12 tarihlidir. 10.12'de D-1/S1 "Kül Öfkesi" mekaniği ürüne eklendi (commit `6ad2158`); güncel ölçüm ve dar marj notları `kanit_fable/b6/D1_S1_SONUC_3.md` içindedir.
