# REG denetimi: regresyon süiti ve test güvenilirliği
Aday SHA: d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a (dal team-b/batu-devam). Hepsi GERÇEK koşu (okuma değil), aksi belirtilmedikçe.
Ortam notu: PG kümesi scratchpad yerine /tmp/pg-kos-55432 (port 55432; scratchpad'e postgres kullanıcısı giremiyor). Sonunda durduruldu. calistir.sh DATABASE_URL beklemez; pg-hazirla.sh'ı kendi çağırır (PGDIR/PGPORT ortamdan) ve PG adımlarını koşar.
Mutasyonlar ayrı kopyada (_opus_denetim/mut); k-kos'ta oyun dosyası değişmedi: `git status` izlenen dosyada 0 değişiklik, `diff -rq oyun-son/shared _opus_denetim/mut/oyun-son/shared` boş.

## 1) calistir.sh sonuçları
Koşu A `bash test/calistir.sh` (731 sn, RC=1): 61 adım, 58 GECTI / 3 KALDI. Koşu B `... tarayici` (1220 sn, RC=1, timeout 1500 içinde bitti): 70 adım, 66 GECTI / 4 KALDI (aynı 3 + stil eşdeğerliği). Kanıt: `_opus_denetim/kanit/son-kosu-1/` (A), `son-kosu-2/` (B: ozet.txt, atlanan.txt, tüm loglar), calistir_stdout.txt, tarayici_stdout.txt, *_rc.txt.
Süreler: 1-2c statik <1 dk; kabul/birim/P35 ~3 dk; B2 kabul_test.py ~3,5 dk (tek en uzun adım); sunucu/PG adımları ~2 dk; tarayıcı bölümü ~8 dk.

| Adım | Sonuç | Fable REV04 etkisi |
|---|---|---|
| Sözdizimi 257, importlar | GECTI | - |
| Dosya sınırı 484/511 | GECTI | - |
| Paket tazeliği | KALDI (kaynak karması 8f3fae6c ≠ f4bbccf8: paketler REV04 kaynak değişikliğinden sonra yeniden üretilmemiş) | EVET |
| Tarayıcı stil eşdeğerliği | KALDI (20 CSSOM farkı, `.r4vfx*`/p26vfx kuralları kaynakta var, pakette yok) | EVET (aynı kök) |
| birim/ses_denetim | KALDI (1136 geçti, 4 kaldı: `NPC binası c_zirh/c_taki/c_sarf/k_salon ui-hub.js'te yok`) | EVET: d80a31e1 ui-hub.js'te CARSI2/KLAN dizilerini kaldırıp ESKI_NOKTA'ya taşıdı, test `id: '...'` regex'i arıyor |
| birim/arena_liste_esit | KALDI (SyntaxError: eski pvpops.js `FARM`'ı pvp.js'ten alıyor, mevcut pvp.js'te yok) | HAYIR (bkz. REG-02) |
| KORANT_V22…V36, V11_PVP (9), P35 (274), R5 (40) | GECTI | - |
| birim/* 31 diğer, B2 Köz, kabul_test.py, holdout, icerik/*, EN kaynak, replay 1024 | GECTI | - |
| savas_otorite 4/4, guvenlik 30/30, yaris 14/14, sunucu.test 8/8 (hepsi `skipped 0`, PG ile) | GECTI | - |
| Tarayıcı duman x2, ses+yaratık x2, kayıt, sunucu_kip, ses_grafik, ses_dongu | GECTI | - |

## 2) Sunucu testleri ve skip
Betik zaten PG ile koşuyor (yukarıda): savas_otorite 4, guvenlik 30, yaris 14 (7 MemoryStore + 7 PG), sunucu.test 8, skip 0. PG'siz skip edilenler (kaynak okuması): guvenlik "i) PostgreSQL deposu" (1 test), sunucu.test 6 test (`{skip}`), yaris tüm `[PostgreSQL]` testleri. calistir.sh bunu doğru yönetiyor: `grep -q '^# skipped 0'` + PG yoksa KALDI/ATLANDI+HATA=1; savas_otorite PG'siz bellek testi, skip'i yok. Skip'i PASS sayan yer BULUNAMADI. Not: PG kapalıyken guvenlik adımına `DATABASE_URL="korant_test_b"` (çöp) geçer; test fail-closed KALIR (bağlanamaz), yani yanlış PASS yok.

## 3) Güvenilirlik bulguları
### REG-01 (ORTA) Fable etkisi: EVET: 3 kırmızı adım REV04 sonrası paket/test eşleşmesi bozuk
Paket tazeliği, stil eşdeğerliği, ses_denetim (yukarıdaki tabloda). Tekrar: `bash test/calistir.sh`; kanıt son-kosu-1/paket_taze.json, ses_denetim.log, son-kosu-2/stil_esdeger.txt. Kök neden: REV04 `oyun-son/css/p26-savas.css` + ui-hub.js değişti, `node tools/paket/paketle.mjs` çalıştırılmadı; ses_denetim regex'i yeni ESKI_NOKTA yapısını bilmiyor. Öneri: paketleri yeniden üret; ses_denetim'de bina kimlik kaynağını `ESKI_NOKTA` + yeni dizilere genişlet. Durum: FAIL (ham sonuç kaydedildi).
### REG-02 (ORTA) arena_liste_esit kalıcı kırık ve kırılgan referans
Dosya: test/birim/arena_liste_esit.mjs:7-22. Önceki kaynak olarak `1051e43f~:pvpops.js` alınıp GÜNCEL shared ile karıştırılıyor; mevcut pvp.js `FARM` dışa aktarmıyor → SyntaxError (kanıt son-kosu-1/arena_liste_esit.log). Test artık hiçbir şeyi doğrulamıyor. Ayrıca referans bulunamazsa test "yalnız kendi içinde iki kez aynı" moduna sessizce düşer (kendi kendini doğrulama; yanlış PASS riski). Öneri: referans pvpops'u pvp.js uyumlu dondurulmuş kopyayla koy veya testi emekli et; fallback modunu KALDI say. Fable etkisi: HAYIR.
### REG-03 (ORTA) "İsteğe bağlı" canlı replay uyumu her zaman sessizce atlanıyor
calistir.sh 5c: `TABAN_V11=6284692` bu depoda yok (`git cat-file` başarısız), v19 için `--grep='ortak mekanik tabani TUR38'` sonuç vermiyor. atlanan.txt: "replay_uyum v11/v19: git geçmişi/commit yok, isteğe bağlı adım atlandı" (koşu A ve B). Adım özet.txt'de hiç görünmez; çıkış kodunu etkilemez. Kapsam yalnız kayıtlı 1024 arşive (REG-04) iner. Öneri: atlama özet.txt'ye "ATLANDI" olarak yazılsın, ya da kaldırılsın. Fable etkisi: HAYIR.
### REG-04 (BILGI) replay_kayit.mjs değerlendirmesi (gerçek koşu + okuma)
1024 kayıt (4 dosya x 256: V11/V19/V82/V90, 8 kip) gerçekten yüklenip güncel motorda (ENGINE_V=93) kendi setup.v'siyle oynatılıyor: toplam=1024, esit=1024. Karşılaştırma: özet hash + özet JSON kanonik eşitliği + olay akışı sha256 ve olay sayısı. Kayıtlar test içinde üretilmiyor (statik .json.gz, bir kez eski motorla üretilmiş; kayit_uret.mjs ayrı) → kendi kendini doğrulama riski yok. Zayıflık: beklenen toplam (1024) kodda sabit değil (yalnız her kipte ≥1 kayıt şartı); kayıt dosyası sessizce küçülürse yakalanmaz (kayit_sha256 yalnız yazdırılıyor, kontrol edilmiyor). DUSUK.
### REG-05 (DUSUK) etiket/sayı sapması
"Sunucu + PostgreSQL (7 test)" etiketi; gerçekte 8 test (`# tests 8`). guvenlik 30 test, etikette sayı yok. Diğer iddialar loglarla TUTUYOR: P35 274 (passed=total=274), R5 40, savas_otorite 4, yaris 14, replay 1024. Kozmetik.
### REG-06 (DUSUK) alt adım RC kaybı taraması
`A && sonuc GECTI || sonuc KALDI` kalıbı: sonuc GECTI başarısız olursa (tee) KALDI da yazılır; yanlış PASS değil. `|| true` yok. Hiçbir adım pipe ile RC kaybetmiyor (bekci RC'yi taşır; sunucu adımları `&& grep skipped 0`). `en_anahtar` "rapor" satırı kasıtlı olarak hükümsüz (bayat EN anahtarı 890 sayılıyor ama başarısızlık değil); kapsam boşluğu olarak not. Genel çıkış kodu 1 doğru.
### Test edilen kod gerçek mi (c)
KORANT_*, birim, uyum, sunucu testleri doğrudan `oyun-son/shared` ve `sunucu/` içe aktarıyor (kopya yok); tek istisna P35'in "eski kök"ü (A01_ONCESI: yalnız anagorev.js + npc-soz.js, bilinçli). test/ içinde shared kopyası yok (`find` ile).

## 4) Mutasyon denemeleri (kopyada, geri alındı; her biri gerçekten uygulandı)
| # | Mutasyon | Test | Sonuç |
|---|---|---|---|
| M1 | daily.js: `daily.gift` "claimed" kontrolü silindi | KORANT_V36_EKONOMI_TEST | KALDI (actual 3 / expected 1) |
| M2 | game.js:206 Örs `p.akce -= fee` silindi | KORANT_V22_ORS_TEST | KALDI (akçe düşmedi) |
| M2b | aynı mutasyon | KORANT_V36_EKONOMI_TEST | GECTI (V36 Örs ücretini ölçmüyor; V22 yakalıyor) |
| M3a | battle.js:1172 kritik hasar x1.01 | replay_kayit | KALDI (951 hata, 73 eşit) |
| M3b | battle.js:1219 yalnız olay alanı `crit:false` (özet aynı) | replay_kayit | KALDI (979 hata) → olay akışı sha'sı gerçekten kapsanıyor |
| M4 | game.js battle.finish: `b.kor` sunucu-hamle listesi yerine istemci listesine güven | savas_otorite | KALDI (2/4 düştü) |
| M5 | battle.act "act-locked" hamle kilidi silindi | savas_otorite | KALDI (1/4 düştü) |
Loglar: kanit/mut_*.log; betik `_opus_denetim/betik/mut.sh`. Hiçbir mutasyon kaçmadı (M2b yalnız ek test bilgisi).

## 5) Duman taze mi
Gerçek koşu: duman_sancak.json / duman_ocak.json mtime 17:23 (koşu B içinde); duman_kos.sh çıktıyı koşudan önce siler, alt süreç RC, halk/ölçü/err/savas.sonuc===true/hub kontrolü yapar; duman_taze_kanit.mjs 17 sahte-süreç senaryosuyla (bayat yeşil JSON dahil) GECTI. Taze, güvenilir. Diğer tarayıcı adımları çıktı JSON'una değil süreç RC'sine bakıyor ve hepsi non-zero exit ediyor (process.exit(ok?0:1) satırları okundu).

## Yapılamayan/kapsam dışı
Görsel/ses kalite değerlendirmesi, gerçek cihaz. Başlanmadı: guvenlik-yuk.mjs ve test/pve/EKONOMI_65 gibi calistir.sh dışındaki betikler.

## Koordinatör doğrulaması (Opus)
- REG-02: `test/birim/arena_liste_esit.mjs` satır 4 ve 24-26: referans yoksa `O = Y` (yeni kaynak kendiyle karşılaştırılır) — yanlış PASS yolu kaynakta doğrulandı; bu adayda ise eski pvpops.js içe aktarımı çöktüğü için adım KALDI (log). Öneri: referans yoksa KALDI/ATLANDI+HATA; referansı depoda sabit fikstür olarak tutun.
- REG-03 (5c canlı replay hep atlanıyor) özet.txt'de görünmüyor: kapsam boşluğu; SAV-03 (v91+ dallar için sabit replay kaydı yok) ile birlikte tek düzeltme ailesi: v93 kayıtlarını `test/uyum/kayitlar`a ekleyin.
