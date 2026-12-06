# Tur 3 başlangıç taban regresyonu (commit 20a7bd8 kopyası)

Komut (kopya kökünde): `NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global DATABASE_URL=$(bash test/sunucu/pg-hazirla.sh) PORT=8795 bash test/calistir.sh tarayici`
Başlangıç 17:34:00 UTC, bitiş 17:50:15 UTC → 975 sn (~16 dk 15 sn). RC=1.
Tam log: /tmp/claude-0/s/353143847047/scratchpad/b3/taban_regresyon/tam.log ; test kayıtları kopyası: /tmp/claude-0/s/353143847047/scratchpad/b3/taban_regresyon/son-kosu_ilk/ (ozet.txt, atlanan.txt, her testin logu)

## Sonuç: 45 GEÇTİ, 1 KALDI (ortam), 0 ATLANDI (zorunlu); 1 rapor satırı; 2 isteğe bağlı adım atlandı
- Gerçek PostgreSQL: EVET (/tmp/korant-pg, 127.0.0.1:55432; guvenlik.test PG dahil "# skipped 0" GEÇTİ; "Sunucu + PostgreSQL (7 test)" GEÇTİ).
- Rapor (başarı sayılmaz/başarısızlık sayılmaz): icerik/en_anahtar — en-content 2479 anahtar, 827 bayat, buDegisiklikleBayatlayan 0.
- İsteğe bağlı atlanan (atlanan.txt): replay_uyum v11 ve v19 — kopyada git geçmişi yok (git archive). Tasarım gereği sessiz atlama; HATA'ya sayılmaz.

## KALDI: "Tarayıcı sunucu kipi" (test/tarayici/sunucu_kip.js)
- Hata: `TypeError: Cannot read properties of null (reading 'state') at sunucu_kip.js:102:58`; adim.karakter_sunucuda=false. Log: /tmp/claude-0/s/353143847047/scratchpad/b3/taban_regresyon/son-kosu_ilk/sunucu_kip.txt, .json
- Teşhis: ORTAM. Koşuyu DATABASE_URL dışa aktarılmış kabukta başlattım. sunucu_kip.js sunucuyu `env: { ...process.env, PORT, DD_FILE }` ile başlatıyor; sunucu/sunucu.mjs:39 `DATABASE_URL` varsa PostgreSQL deposu seçiyor (stdout "PostgreSQL"), oysa test durumu DD_FILE dosya deposundan okuyor (FileStore(DOSYA)) → charCurrent/byId null. Ağ tarafında tüm istekler 200/ok (register, char.create, battle.act 8/8, battle.finish 1/1), yani istemci-sunucu yolu sağlam.
- Yeniden koşu (yalnız bu test, DATABASE_URL kaldırılarak): `env -u DATABASE_URL NODE_PATH=... SPORT=8896 node test/tarayici/sunucu_kip.js` → rc=0, 18/18 adım doğru, kalan=[], konsol/ağ hatası yok (nobet.join "closed" beklenen). Kanıt: /tmp/claude-0/s/353143847047/scratchpad/b3/taban_regresyon/sunucu_kip_yeniden.json, /tmp/claude-0/s/353143847047/scratchpad/b3/taban_regresyon/sunucu_kip_yeniden.txt
- Sonuç: kaynak kusuru yok. calistir.sh zaten kendi DBU'sunu hesaplayıp yalnız PG adımlarına veriyor; DATABASE_URL dışarıdan verilmemeli.

## Bir sonraki tam koşu için (birebir)
cd <kopya_kökü> && env -u DATABASE_URL NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global PORT=8795 bash test/calistir.sh tarayici > <log> 2>&1
