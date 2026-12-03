# B2-01 (Opus) · Kök neden bulguları

Taban: `team-b/integration` `22b8db8546becc6d4d3f4bd49bd1dcd4f718beba` (oyun kaynağı `6854423` ile aynı), motor v91.
Başlangıç kanıtı: `d2c80dd` (320 ihlal). B0 yeniden koşulmadı. Bütün ölçümler geliştirici kalibrasyon tohumlarıyla
(310000000–329999999); B0 ölçüm tabanları (982000000 / 987000000) ve GPT/Dot holdout'u kullanılmadı.
Araçlar: `arac/ayristir.mjs` (taraf başına plan/stat/kit), `arac/yama_olcum.mjs` (yalnız süreç içi karşı-olgusal yama),
`arac/turnuva_ozet.py`, `arac/ilk_hamle.py`, `arac/uzman_skor.py`, `arac/kur_ozet.py`; mevcut koşucu `test/denge/r28_actual.mjs`
ve `tools/denge/meydan_kalibre.mjs` (Codex sahipliğinde; yalnız çalıştırıldı, değiştirilmedi).

## K1 · R29 ihlallerinin ana kaynağı kurulum baskınlığı; kurulum freni Sv12–59'da boş
- `meydan-denge.js` `MEYDAN_KURULUM.K` yalnız Sv60–65 satırlarını içeriyor. Kaynak yorumu: "Tablo boş: ana oturum KUR=1 ile 54
  seviyede üretir" — üretim hiç tamamlanmamış.
- B0 R29 özetinde (d2c80dd `r29_ozet.txt`) seçili profil ile en zayıf profil arasındaki fark tipik olarak 20–45 puan.
- Turnuva yeniden üretimi (TURNUVA=1, N=10, OFF 312000000; Sv20/30/40/57): Sv57'de Nişancı-offense–Otacı %90, Sv40'ta
  Nişancı-offense–Büyübozan-alt %82,5 (B0 ile tutarlı).
- Ayrıştırma (Sv57, Nişancı → olağan Otacı, N=25×2 katman×4 taraf/halk = 200 savaş/hücre):
  olağan %60 · yalnız offense STAT (%90 DEX) %87 · yalnız offense EŞYA PLANI %81 · yalnız hasar KİTİ %40 · plan+stat %92.
  Sürücü stat dağılımı (v91'den beri yay vuruşu yalnız saldırıyla doğrusal); yetenek düzeni etkisiz/olumsuz.
- Fren etkisi (Sv60, aynı hücre): FREN=0 → Nişancı-offense %85; kaynaktaki fren → %51; olağan Nişancı %44 her iki durumda aynı.
  Sonuç: mevcut fren tasarımı Nişancı-offense baskınlığını doğrudan gideriyor, olağan kurulumu (R28) değiştirmiyor.

## K2 · İlk hamle: son karşılık kuralı ikinci oynayana fazla avantaj veriyor (sistematik, ~2–5 puan)
- B0: R28 ilk hamle ortalaması %48,6 (min 45,86), R29 %47,6 (min 44,09 = Sv26 ihlali). Seviye başına 44.800 savaş → SE ≈ 0,24.
- Sv26 (N=25, 5.600 savaş): kural açık %44,7; kural kapalı (yalnız ölçüm) %68,2.
- Sonuç yolları (Sv26): son karşılık 3.818 kez; karşılık ilk oynayanı 2.152 kez düşürdü, aşırı hasar kıyasını ikinci oynayan
  1.312'ye 836 kazandı; karşılık 1.666 kez öldüremedi. Neden: son karşılıktaki akıllı oto (v≥55 resolveLastStandEnd
  benzetimi) son hamle olduğunu bilerek kıyası kazanmaya oynuyor; ilk oynayanın öldürücü vuruşu sıradan seçim.
- Göreli aşırı hasar (aşırı hasar / azami can): %45,0 — etkisiz.
- "Son raunt öncesi can oranı" eşitlik bozucusu: Sv26 %49,0, Sv50 %47,9 (ilk hamle düzelir) AMA uzmanlık skorları kayar
  (Sv26: Sur −5,6, Alaz −5,2, Ağu +5,4, Nişancı +6,3; Sv50 sert ihlal 1 → 3). → **REDDEDİLDİ (B2-A1)**, bkz. BASARISIZ_ADAYLAR.md.

## K3 · Ağu "alt" kurulumu = jamadar (eşya istatistiği; Codex B2-02 alanı)
- Sv12–19 nadir katmanda Ağu-alt olağana göre +10…+17 puan; fren bunu YAKALAMIYOR (imza q/c olağanla aynı; silah imzası ww=0,
  Rehber'de "Silah türü bu hesaba girmez" diye oyuncuya yazılı).
- Ayrıştırma (Sv15 nadir, N=40): stat ve kit değişince skor değişmiyor; yalnız eşya planı (sağ el `w:jamadar:1` yerine
  `w:dagger:1`, eşit bütçe) Otacı'ya %62,5 → %78,8, Boran'a %50 → %61,3.
- Birim farkı (Sv15 nadir +7): jamadar can 1392 / hançer 1271 (+%9,5), savunma 256 / 247, saldırı 469 / 464, kritik hasarı
  1,68 / 1,73, zayıflatma isabeti 0,08 / 0,20.
- B0 R29 Sv12–19'daki 6 sert ihlalin tamamı `agu-otaci/rare7` (jamadar profili seçildiğinde).
- Eşya tablosu `items.js` Codex'e ait (DOSYA_SAHIPLIK B2-02). Opus yazmaz → **Codex'e çapraz bulgu** (CODEX_CAPRAZ.md).
