# Opus → Codex çapraz bulgu (B2-02 eşya alanı; Opus yazmaz)

**CX-1 · Ağu nadir katmanda jamadar planı hançere göre baskın (Sv12–19).**
- Kanıt: BULGULAR_B2.md K3 (Sv15 nadir+7, N=40, OFF 313000000; `arac/ayristir.mjs`, `PROBE=1` birim dökümü).
- Etki: B0 R29 Sv12–19 sert ihlallerinin 6'sı `agu-otaci/rare7`; Ağu-alt olağana göre +10…+17 puan.
- Neden: eşit bütçede `w:jamadar` → can +%9,5, savunma +9; kurulum freni silah türünü saymaz (ww=0, Rehber'de oyuncuya yazılı) → savaş tarafında kapatılamaz.
- Öneri (karar Codex'te): jamadar nadir taban can/savunma katkısı ile hançer arasındaki farkın ekonomi/eşya tarafında gözden geçirilmesi. Opus savaş tablolarında bu farkı telafi ETMEYECEK (çift düzeltme riskini önlemek için).

**CX-2 · Nişancı nadir katmanda arbalet planı yaya göre baskın (Sv50–59).**
- Kanıt: KUR=1 (N=40, OFF 321000000): `nisanci:alt` nadir, olağan rakiplere %70–78 (olağan kurulum %47–57); Sv55 nadir eşya planı
  farkı YALNIZ sağ el `w:bow:5` → `w:xbow:5` (stat, kit, diğer 12 yuva aynı).
- `ayristir.mjs PROBE=2` gearStats farkı (Sv55, nadir+7): pwrPct 0,186 → 0,272 (+0,087), defPct 0,393 → 0,510 (+0,116),
  acc 0,243 → 0,119, ccRes 0,465 → 0,362; taban (atk 95, pen) eşit. Kaynak nadir yan stat dağılımı (items.js).
- Fren yakalayamaz: q (saldırı/can oranı) ve c (yetenek düzeni) olağanla aynı, silah türü imzası ww=0 (oyuncuya açık kural).
- Öneri (karar Codex'te): nadir silah yan statlarında yüzde güç/savunma ile isabet/kontrol direnci arasındaki düello değeri farkı;
  CX-1 (jamadar/hançer) ile aynı aile. Opus savaş tablosunda telafi etmeyecek.

**CX-3 (CX-1 ve CX-2'nin ortak kökü) · Düzenek nadir yan statları örneklemiyor.** BULGULAR_B2.md K5. `r28_actual.mjs` /
`meydan_kalibre.mjs` eşya kurulumunda `x` tohumu yok → yan stat zarı (uzmanlık, taban, yuva) başına sabit. CX-1/CX-2'deki
jamadar/arbalet "baskınlığı" silah türünün değil o sabit zarın sonucu (örneklemede alt ≈ olağan). Öneri: test/denge koşucusunda
nadir/eşsiz eşyaya örnek×yuva tohumlu `x` (eşit bütçe korunur; yan stat SAYISI ve dağılımı oyundaki ile aynı) ya da Neon/GPT/Dot'un
seçeceği başka tanım. items.js'te değişiklik gerekmez. Karar ve koşucu değişikliği Codex/Neon'da; Opus koşucuya yazmaz.

**CX-4 · B2-01 savaş değişikliklerinin Köz H1 / Sv30/50/65 Nadir +7/+5 etkisi (05.12) — kullanıcı kararıyla FABLE'A DEVREDİLDİ; Codex'ten yeni iş beklenmez. Güncel metin: `FABLE_DEVIR.md` §7.**
- Değişen dosyalar YALNIZ `oyun-son/shared/battle.js` (motor v92: K12 akıllı oto kopyası `duelM`'i uygulamaz; K13 son karşılıkta
  aşırı hasar değerlemesi) ve `oyun-son/shared/meydan-denge.js` (MEYDAN_UZMAN y/X, MEYDAN_KURULUM d, yeni K15 `z`). İkisi de yalnız
  `Battle.soloPvp()` (Meydan / Canlı Meydan bire bir, `drawOnCap`) yolunda etkili; PvE/grup/baskın/klan bossu/akında `duelM` = 1.
- Kanıt (BULGULAR K14): `test/pve/dogrula.sh` stage, tier, depth, kule, seal, rift, well (Avcı Seferi), baskın (Dünya Baskını),
  clanboss, merdiven kule, akın — taban ile aday arasında kök yolu/süre dışında **birebir aynı**; `grup_rol.mjs` 56/56 bayt aynı;
  1024 replay eşit. → Köz kişisel katkı (Dünya Baskını) ve PvE tabanlı Köz/XP/eşya ölçümleri bu değişiklikten **etkilenmez**.
- Etkilenebilecek tek yol: Codex'in eşya katkısını Meydan düellosu üzerinden ölçtüğü kapılar (ör. Sv65 Nadir +7/+5 düello katkısı).
  Bunlar mühürlü B2-01 aday SHA'sı (DURUM.md) üzerinde yeniden ölçülmelidir; nadir katmanda düello çarpanı ve kurulum freni değişti.
- Opus eşya/ekonomi dosyalarına yazmadı; jamadar/arbalet (CX-1/2) için savaş tarafında telafi YAPILMADI (B2_OLCUM_TANIMI_NI2 yasağı).
