# B1 son kabul denetimi — araç notları
Oyun `git worktree` ile 810998b (ve karşılaştırma için e342406) üzerinde, `python3 -m http.server <port> -d <wt>/oyun-son` ile sunuldu; oyun kaynağına dokunulmadı.
`NODE_PATH=/opt/node-tools/node_modules OUT=<çıktı dizini>`; tüm sürücüler `?dev=1` yerel kip, gerçek Chromium, gerçek `tap`.

| Betik | Ne ölçer |
|---|---|
| `ui.js <halk> <W> <H> <tr\|en> <port>` | Çanta/Örs düğme boyutları, kapat (`#win header .x`), Örs satır↔düğme kesişimi (önceki denetimden, değişmedi) |
| `ui2.js` | Çanta bilgi alanı (`.ivinfo` ↔ yapışkan `.ivacts`), Karakter penceresi `kxEquip` boyutu (gerçek dokunma), Çanta açıkken başarım/seviye şeridi |
| `savas.js <halk> <W> <H> <port> <win\|lose> <exit\|stay> <gecikmeMs> <aşama>` | GERÇEK savaş sonucu; `H5=1` taze karakter (dev yardımcısı yok); `MUTE=1` yalnız savaş kanalı açık; ses çıkışına AnalyserNode takılır (gerçek çıkış seviyesi, 25 ms RMS); `.p33-serit` ↔ `.p25bres` kesişim gözlemcisi |
| `kalici2.js <halk> <W> <H> <tr\|en> <port>` | Gerçek dokunmayla Çanta→Equip→Karakter→kart→Equip, Örs'te 3 gerçek yükseltme, sayfa YENİLEME, ardından `S` (eşyalar, kahramanlar, taş, akçe, istatistik, kuşanım) ve eşya bilgi metninin BİREBİR karşılaştırması |
| `batch1..4.sh` | Koşu sıraları. Not: betiklerdeki `timeout N` yalnız askıya karşı tek tarayıcı oturumu yedeğidir; hiçbir koşu bu yedeğe takılmadı |
