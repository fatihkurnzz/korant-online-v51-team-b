# Kurulum ve devam
1. Depoyu geçmişiyle aç: `git clone korant_v51.bundle korant && cd korant && git checkout main` (dondurulan oyun kaynağı: etiket `v51-kapanis-2026-12-02` = 3a070cd).
   Bu ZIP'teki ağaç, main'in son hâlinin (belgeler dahil) açılmış kopyasıdır.
2. Yerel oynama: `cd oyun-son && python3 -m http.server 8080` → http://localhost:8080 (yerel kip; sunucu gerekmez).
3. Sunucu kipi: `node sunucu/server.mjs` (ayrıntı: sunucu/README).
4. Paketleri yeniden üretme: `npm i esbuild` sonra `node tools/paket/paketle.mjs`.
5. Testler: `bash test/calistir.sh` (tarayıcılı: `bash test/calistir.sh tarayici`, playwright gerekir).
6. Yapıt derlemesi: `node tools/yapit/uret.mjs && node tools/yapit/partiler.mjs` → `yapit_cikti/` (ayrıntı: docs/fable/YAPIT_DERLEMESI.md).
7. Kaldığın yer: kökteki 00–03 dosyaları ve DEVAM_PROMPTU.md. Görev belgeleri: gorev_belgeleri/.
Doğrulama: `sha256sum -c MANIFEST_SHA256.txt` (bu klasörde).
