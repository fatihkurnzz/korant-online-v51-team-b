# V51 HUD / başkent — Fable devir (2026-12-09)
Bu dal yalnız kaynak teslimidir; mevcut oyun dalına müdahale edilmemiştir. Gemini v11.1 + GPT doğrulanmış ZIP, 21.583.517 bayt, 106 dosya; SHA-256:
2c0c8ccb082962d8bead645788bb719b2166e74598be04ab709c46f01a20f9a2

## Kurulum (Drive gerekmez)
Mevcut team-b/batu-devam çalışma dalını koru. Depoda:
```sh
git fetch origin team-b/gpt-hud-devir-2026-12-09
d=$(mktemp -d)
git archive FETCH_HEAD docs/B_KOORDINASYON/varlik_devir/hud_fable_2026-12-09 | tar -x -C "$d"
cd "$d/docs/B_KOORDINASYON/varlik_devir/hud_fable_2026-12-09"
cat HUD.part{01,02,03,04,05,06,07,08,09,10,11} > KORANT_V51_NIHAI_HUD_TESLIM_PAKETI.zip
sha256sum -c SHA256SUMS.txt
unzip -t KORANT_V51_NIHAI_HUD_TESLIM_PAKETI.zip
unzip KORANT_V51_NIHAI_HUD_TESLIM_PAKETI.zip -d hud_devir
```
Önce ZIP içindeki 00_BASLA.md ve GPT_FABLE_DEVIR.md ile GROK_DANISMANLIK.md'yi oku. Grok raporu danışmanlıktır; maskeli SSIM yalnız teşhis, sabit ROI ve orijinal referansla kabul. Her iki halkta genel ve her HUD bileşeni ayrı ayrı >=%90 SSIM hedefi; canlı oyun sabit demo durumunda ölç. 667x375, 880x406, 915x412 yatay; gerçek 44x44 CSS px, TR/EN, 0 taşma/çakışma; 511 dosya, ZIP başına <=30.000.000 bayt, soğuk <=30s sıcak <=10s. Önceki başarılı iş ve mekanikleri koru. R28 0,009 puan istisnası kullanıcı tarafından kabul edilmiştir, ham ölçüm değişmez; R29 PASS korunur. Bağımsız kabul ve gizli holdout kuralları değişmez. Yeni HUD yalnız HUD/başkent kaynakları bakımından önceki tasarımların yerini alır. Arşiv ve rapor yayın dosyası değildir. Mevcut yetkili oyun dalında çalış; bu kaynak dalını birleştirmek zorunlu değildir.