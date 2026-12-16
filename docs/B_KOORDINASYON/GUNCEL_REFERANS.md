> **16.12.2026 • Kullanıcı kararı** — Ana oyun ve standart yayın için dosya sayısı serbesttir. Bu karar eski talimatlarda ve Fable V3’te geçen ana yayın sınırını kaldırır. Astra dosya kotası için içerik azaltmaz veya yer açmaz. Fable yalnız özel Claude Yapıt çıktısını platform koşullarına uyarlar. Kaynak ve paket eşliği, başvurular, bütünlük, performans ve arşiv boyutu kontrolleri korunur.

# V51 B ekibi — güncel tek referans ve öncelik (B16; 10.12.2026)

Bu dosya yalnız **hangi belgenin güncel olduğunu** gösterir; yeni karar, eşik veya yetki üretmez. Çelişkide aşağıdaki sıra geçerlidir;
daha eski bütün belge, rol ve checkpoint kayıtları **tarihsel**tir (silinmez, taşınmaz, ham kanıtları korunur).

## Öncelik sırası (yüksekten düşüğe)
1. Kullanıcının bu dala gönderdiği son açık mesajları.
2. `team-b/integration` @ `1b42f7b6711e5bd27b43d3d0f8d883653db8c43e` içindeki 10.12.2026 görev belgeleri:
   - `docs/B_KOORDINASYON/V51_FABLE_TEK_BIRLESIK_GOREV_2026-12-10.md` (tek birleşik görev; iki iç aşama, ara onay yok)
   - `docs/B_KOORDINASYON/V51_FABLE_BIRINCI_PARTI_2026-12-10.md` (B01–B16 güncel hükümleri, G01–G49)
   - `docs/B_KOORDINASYON/V51_BIRLESIK_ON_DENETIM_KARARLARI_2026-12-10.md` (A1–A5, B01–B16, C karar sınırı)
   - `docs/B_KOORDINASYON/V51_FABLE_SON_GELISTIRME_GOREVI_2026-12-10.md`, `V51_KALDIRILMIS_SISTEMLER_VE_TEMIZLIK_2026-12-10.md`
   - `docs/B_KOORDINASYON/varlik_devir/v16_rev02/OKU.md` (V16 REV02 grafik kaynak devri)
   - `docs/B_KOORDINASYON/P8_NIHAI_DENETIM_PLANI_2026-12-09.md`
3. Bu daldaki `CLAUDE.md` üst kayıtları ve `docs/B_KOORDINASYON/FABLE_DEVIR_BASLA.md`.
4. `PROTOKOL.md` (V5-FABLE), `FAZ_KAPILARI.md`, `RUBRIK.md` — yukarıdakilerle çelişmeyen ölçüde.

## Roller (güncel)
- **Geliştirme ve entegrasyon:** Fable tek yetkili ve tek sorumlu (bu dal: `team-b/batu-devam`). Başka paralel geliştirici yok.
- **R28/R29:** kullanıcı istisnası korunur; R28 ham FAIL aynen kalır, yeni R28 kalibrasyonu yok.
- **Bağımsız nihai denetim (P8):** dört denetçi — **Astra, Opus, Neon, GPT** — bu görevden sonra, ayrı aşama olarak. Geliştirici
  bağımsız kabul veremez; `independent_acceptance` ve `p8_ready` P8 öncesi `false` kalır.
- **Danışmanlık:** Grok ve DeepSeek görüşleri danışmanlık kaydıdır; karar veya kanıt üretmez.
- **Gizli holdout:** geliştiriciye hiçbir aşamada verilmez; güvenilir tohum ayrılığı yoksa ilgili kapı `BLOCKED` kalır.

## Sabit sınırlar (değişmedi)
Kamusal yayın / harcama / gerçek ödeme yok; yayın dosya sayısı serbest; Yapıt ZIP ≤ 30.000.000 bayt; B4 ≤ 30 sn soğuk / ≤ 10 sn sıcak
(sıkıştırmalı yerel prova gerçek dağıtım ölçümünün yerine geçmez); her ekran ≥ 90/100, ana HUD ve her HUD bileşeni ≥ %90 SSIM; 11 px / 44 px;
TR/EN, iki halk, 880×406 · 667×375 · 412×915. Korunan özgün varlıklar (intro, tema, 42 sahne, OFL, Neon V4 ham kanıtı) değişmez.
