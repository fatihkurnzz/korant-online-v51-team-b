# Yapıt açılış süresi — geliştirici ölçümü (10.12.2026)

Ölçülen paket: `yapit_cikti/` (yayın sürümü `1796889306-cfdf` ile bayt eş; manifest `c27ca824…378f5b`). Ölçüm: Chromium, 880×406 dpr 2, gezinme başlangıcından giriş düğmesinin görünür olmasına kadar; `olcum.js`.

| Profil | Soğuk (sn) | Sıcak (sn) | Hedef |
|---|---|---|---|
| Hızlı 4G (9 Mb/sn, 85 ms, CPU 4× yavaş) | 6,47 | 5,24 | ≤30 / ≤10 |
| Yavaş 4G (1,6 Mb/sn, 150 ms, CPU 4× yavaş) | 15,67 | 3,45 | ≤30 / ≤10 |
| Kısıtsız yerel | 3,66 | 3,47 | ≤30 / ≤10 |

Sınırlar (açık):
- **Gerçek dağıtım adresi ölçülemedi.** claude.ai yapıt adresi bu ortamdan otomatik tarayıcıya bot denetimi gösteriyor; aşılmaya çalışılmadı. Yukarıdaki değerler yerel sunucu + ağ/CPU kısıtlamasıdır, gerçek CDN ölçümü değildir.
- Tek koşu; dağılım ölçülmedi. Sıcak ölçüm aynı tarayıcı bağlamında ikinci gezinmedir.
- Giriş düğmesinden başkente geçiş süresi bu tabloda yok; `docs/fable/kanit/yapit/dogrulama_tarayici.json` 7/7 akışta giriş→başkent→PvE→Meydan hatasız tamamlandı.
- Geliştirici ölçümüdür; bağımsız kabul değildir.
