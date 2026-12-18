#!/usr/bin/env bash
# Korant tek komutluk kabul/regresyon koşucusu.
#   bash test/calistir.sh            → statik + birim/kabul (tarayıcısız, ~3 dk)
#   bash test/calistir.sh tarayici   → + Playwright duman turu (iki halk, 880×406)
# Çıkış kodu: herhangi bir test başarısızsa 1. Kayıtlar: test/son-kosu/
set -u
KOK="$(cd "$(dirname "$0")/.." && pwd)"; OYUN="$KOK/oyun-son"; LOG="$KOK/test/son-kosu"; mkdir -p "$LOG"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"; [ -n "${SRV:-}" ] && kill $SRV 2>/dev/null' EXIT
HATA=0; sonuc(){ printf '%-44s %s\n' "$1" "$2" | tee -a "$LOG/ozet.txt"; [ "$2" = GECTI ] || HATA=1; }
: > "$LOG/ozet.txt"; : > "$LOG/atlanan.txt"
NODE="node --experimental-default-type=module"

# 1) Sözdizimi: her JS'i .mjs kopyası üzerinden denetle (.js'te sessiz geçebiliyor)
n=0; bad=0; while IFS= read -r f; do n=$((n+1)); cp "$f" "$TMP/x.mjs"; node --check "$TMP/x.mjs" 2>>"$LOG/sozdizimi.txt" || { echo "HATA $f" >>"$LOG/sozdizimi.txt"; bad=$((bad+1)); }; done < <(find "$OYUN/js" "$OYUN/shared" -name '*.js' -not -name '*-png.js' -not -path '*/vendor/*')
[ $bad = 0 ] && sonuc "Sözdizimi ($n dosya)" GECTI || sonuc "Sözdizimi ($bad/$n hatalı)" KALDI

# 2) Göreli import çözümü
node --experimental-vm-modules "$KOK/test/statik/importlar.mjs" "$OYUN" >"$LOG/import.txt" 2>&1 && sonuc "Göreli importlar" GECTI || sonuc "Göreli importlar" KALDI

# 2b) Yayın dosyaları: eksik başvuru yok, paket bütünlüğü (docs/fable/DOSYA_SINIRI.md)
#     Yayın kümesi = oyun-son − _tasarim − paketlere girmiş kaynaklar (tools/paket/durum.json kaynak_yalniz; docs/fable/PERFORMANS.md)
node "$KOK/test/statik/dosya_siniri.mjs" "$OYUN" >"$LOG/dosya_siniri.json" 2>&1 && sonuc "Paket bütünlüğü ($(node -e "console.log(require('$LOG/dosya_siniri.json').yayin_dosya)") dosya) + başvurular" GECTI || sonuc "Paket bütünlüğü + başvurular" KALDI

# 2c) Paket tazeliği: yayındaki paketler (js/pk-*, css/pk-*, index.html) kaynaklardan üretilmiş son hâl mi (kaynak karması ↔ paket karması)
# A02 (hikâye/görev) kabulü: taban = A02'nin depoya girdiği commit (tam SHA); yoksa uzaktan getirilir, yine yoksa ATLANDI = başarısız
A02T=f559c7da4be0bd020ca014a3cb17e9dff8001609; git -C "$KOK" cat-file -e "$A02T^{commit}" 2>/dev/null || git -C "$KOK" fetch -q --depth=1 origin "$A02T" 2>/dev/null
if git -C "$KOK" cat-file -e "$A02T^{commit}" 2>/dev/null; then mkdir -p "$TMP/a02"; git -C "$KOK" archive "$A02T" oyun-son/shared | tar -x -C "$TMP/a02"
  node "$KOK/test/kabul/a02/A02_TEST.mjs" "$OYUN" "$TMP/a02/oyun-son" >"$LOG/a02.json" 2>&1 && sonuc "A02 görev/Destan kabulü (taban f559c7da)" GECTI || sonuc "A02 görev/Destan kabulü" KALDI
else printf '%-44s %s\n' "A02 görev/Destan kabulü" "ATLANDI (taban yok)" | tee -a "$LOG/ozet.txt"; HATA=1; fi
node "$KOK/test/statik/referans.mjs" "$OYUN" >"$LOG/referans.txt" 2>&1 && sonuc "Çalışma zamanı başvuruları (eksik 0)" GECTI || sonuc "Çalışma zamanı başvuruları (EKSIK)" KALDI
node "$KOK/test/statik/paket_taze.mjs" "$OYUN" >"$LOG/paket_taze.json" 2>&1 && sonuc "Paket tazeliği (kaynak ↔ paket karması)" GECTI || sonuc "Paket tazeliği (BAYAT: node tools/paket/paketle.mjs)" KALDI

# 3) V49/A01 kabul testleri (tek kök)
# Süre sınırı DUVAR SAATİ DEĞİL (docs/fable/regresyon/SURE_ASIMI_KOK_NEDEN.md, DUZELTME.md): test/bekci.mjs komutu alt kabukta
# `ulimit -t <CPU-sn>` ile koşturur (yükten bağımsız; sonsuz döngüyü yakalar) ve çıktı VE CPU sayacı BEKCI_DURGUN sn (varsayılan 120)
# birlikte ilerlemezse "ASKI" der (kanıt: son ilerleme anı, son çıktı, süreç durumu/wchan, JS yığını) ve öldürür.
# Kalıcı kullanıcı kararı (docs/B_SURE_KISITI_KALICI_KARAR.md): sabit duvar saati ve sabit CPU sınırı yoktur (--cpu 0 --tavan 0).
BEKCI="node $KOK/test/bekci.mjs"; BD="${BEKCI_DURGUN:-120}"
for t in KORANT_V22_ORS_TEST KORANT_V23_XP_RULE_TEST KORANT_V23_XP_BATTLE_TEST KORANT_V32_HISAR_SINIR_TEST KORANT_V33_KRISTAL_TEST KORANT_V34_KRISTAL_TEKNIK_TEST KORANT_V35_KRISTAL_MULTI_ROOM_TEST KORANT_V36_EKONOMI_TEST KORANT_V11_PVP_DISPATCH; do
  FIXED=1 $BEKCI --cpu 0 --durgun $BD --tavan 0 --ad $t -- $NODE "$KOK/test/kabul/a01/TESTLER/$t.mjs" "$OYUN" >"$LOG/$t.log" 2>&1 && sonuc "$t" GECTI || sonuc "$t" KALDI
done

# 4) P35 görev/dönem kabulü: eski kök = A01 öncesi kaynak (git'ten)
# Yeni Git geçmişinde eski commit yok: eski kök, A01 yamasının ters uygulanmasıyla doğrulanmış iki dosyadan kurulur (A01_ONCESI/OKU.md)
mkdir -p "$TMP/eski/oyun-son"; cp -r "$OYUN/shared" "$TMP/eski/oyun-son/shared"; mkdir -p "$TMP/eski/oyun-son/js"; cp "$OYUN"/js/i18n.js "$TMP/eski/oyun-son/js/"; cp -r "$OYUN"/js/i18n "$TMP/eski/oyun-son/js/" 2>/dev/null
cp "$KOK/test/kabul/a01/A01_ONCESI/shared/anagorev.js" "$TMP/eski/oyun-son/shared/anagorev.js"; cp "$KOK/test/kabul/a01/A01_ONCESI/js/npc-soz.js" "$TMP/eski/oyun-son/js/npc-soz.js"
$BEKCI --cpu 0 --durgun $BD --tavan 0 --ad p35_kabul -- $NODE "$KOK/test/kabul/a01/P35_TEST/test/kabul.mjs" "$TMP/eski/oyun-son" "$OYUN" >"$LOG/p35_kabul.log" 2>&1 && sonuc "P35 görev kabulü (274)" GECTI || sonuc "P35 görev kabulü" KALDI
$BEKCI --cpu 0 --durgun $BD --tavan 0 --ad r5_kabul -- $NODE "$KOK/test/kabul/a01/P35_TEST/test/r5_kabul.mjs" "$TMP/eski/oyun-son" "$OYUN" >"$LOG/r5_kabul.log" 2>&1 && sonuc "R5 dönem politikası (40)" GECTI || sonuc "R5 dönem politikası" KALDI

# 5) V51 entegrasyon birim testleri (kayıt göçü, i18n, Şatom eşlemesi …; ses_denetim: sahne/tetikleyici/düzey/dikiş/bellek, ffmpeg gerekir)
# Kalıcı kullanıcı kararı (2026-12-03): 3 dakika (180 sn) yapay süre kısıtı kaldırılmıştır.
for t in "$KOK"/test/birim/*.mjs; do [ -e "$t" ] || continue; b=$(basename "$t" .mjs)
  $NODE "$t" "$OYUN" >"$LOG/$b.log" 2>&1 && sonuc "birim/$b" GECTI || sonuc "birim/$b" KALDI; done

# 5-B2) B2 birleşik aday sözleşmeleri: Köz H1 ödeme/kaynak/sabit puan sözleşmeleri (Codex 33982bf) ve Meydan kabul altyapısı birim testi
node --test "$KOK"/test/pve/*.test.mjs >"$LOG/b2_koz_sozlesme.log" 2>&1 && sonuc "B2 Köz H1 sözleşmeleri (node --test)" GECTI || sonuc "B2 Köz H1 sözleşmeleri" KALDI
(cd "$KOK/test/denge" && python3 kabul_test.py >"$LOG/b2_kabul_test.log" 2>&1) && sonuc "B2 Meydan kabul altyapısı (kabul_test.py)" GECTI || sonuc "B2 Meydan kabul altyapısı" KALDI
# B15 kanıt güvenilirliği: holdout ön kontrolü kapalı hükümlü mü (git status RC, BILINMIYOR → hazır değil, etkin girdi manifesti).
# Gizli tohum kullanmaz; yalnız sentetik/açık değerler ve geçici git deposu.
(cd "$KOK/tools/kabul" && python3 holdout_on_kontrol_test.py >"$LOG/holdout_on_kontrol_test.log" 2>&1) && sonuc "Holdout ön kontrolü kapalı hüküm (holdout_on_kontrol_test.py)" GECTI || sonuc "Holdout ön kontrolü kapalı hüküm" KALDI

# 5a) İçerik verisi denetimi (test/icerik): referans bütünlüğü, iki halk için görev/Destan ulaşılabilirliği, metin↔kural tutarlılığı, ad koruması,
#     Şaman Yashka görsel kimliği (yashka_kimlik: yalnız onaylı yaşlı ork kadın varlıkları; erkek görsel yayında yok).
#     en_anahtar.mjs yalnız rapordur (js/i18n başka işçinin; bayat EN anahtarları sayılır, başarısızlık sayılmaz).
for t in butunluk ilerleme metin adlar efekt_animasyon yashka_kimlik; do
  $NODE "$KOK/test/icerik/$t.mjs" "$OYUN" >"$LOG/icerik_$t.log" 2>&1 && sonuc "icerik/$t" GECTI || sonuc "icerik/$t" KALDI; done
$NODE "$KOK/test/icerik/en_anahtar.mjs" "$OYUN" >"$LOG/icerik_en_anahtar.log" 2>&1; printf '%-44s %s\n' "icerik/en_anahtar (rapor)" "$(tail -1 "$LOG/icerik_en_anahtar.log" | cut -c1-120)" | tee -a "$LOG/ozet.txt"

# 5a2) EN kaynak dizgi taraması (İÇERİK KAPANIŞI): korunan adlar ve test/dil/EN_KAPSAM_DISI.json dışında EN'de Türkçe kalan arayüz dizgisi olmamalı
# P8 (18.12): 8 Ara sonrası biriken çevrilmemiş parçalar test/dil/EN_BEKLEYEN.json'da kayıtlı. Susturma değil: yeni parça KALDI;
# yalnız kayıtlı bekleyenler kaldıysa AÇIK yazılır ve geçti SAYILMAZ (HATA=1). TR hedefi etkilenmez (parçalar TR kaynak metnidir).
$NODE "$KOK/test/dil/en_kaynak.mjs" "$OYUN" --json "$LOG/en_kaynak.json" --bekleyen "$KOK/test/dil/EN_BEKLEYEN.json" >"$LOG/en_kaynak.log" 2>&1; rc=$?
if [ $rc -eq 0 ]; then sonuc "EN kaynak dizgi taraması" GECTI
elif [ $rc -eq 3 ]; then printf '%-44s %s\n' "EN kaynak dizgi taraması" "AÇIK ($(tail -1 "$LOG/en_kaynak.log" | cut -c1-80); yeni parça yok)" | tee -a "$LOG/ozet.txt"; HATA=1
else sonuc "EN kaynak dizgi taraması (yeni çevrilmemiş parça)" KALDI; fi

# 5b) Kayıt/replay uyumu (git GEREKMEZ): V11/V19/V82/V90 motorlarıyla gerçek battle.start dispatch'iyle başlamış 1024 savaş kaydı
#     (test/uyum/kayitlar/*.json.gz) güncel motorda kendi setup.v'leriyle yeniden oynatılır; özet ve olay akışı sha256'sı aynı olmalı.
$NODE "$KOK/test/uyum/replay_kayit.mjs" "$OYUN" >"$LOG/replay_kayit.json" 2>&1 && sonuc "Replay kayıtları V11/V19/V82/V90 → güncel motor" GECTI || sonuc "Replay kayıtları → güncel motor" KALDI
# 5b2) V7 F06/F07 (OPUS SAV-03/REG-03): v91–v93 fikstürleri (f559c7da / bddae7a4 / 10be0432, N=4, 768 kayıt). Bilinen açık kusur:
#      Meydan tablosu v91–v93 boyunca motor sürümü artmadan değişmişti. V7: v91/v92 düelloları o sürümün SON tablosuyla oynar
#      (shared/meydan-denge-eski.js; tools/denge/meydan_eski_uret.mjs), v93 güncel tabloyla. Fikstürler her sürümün son commit'inden
#      üretilir (kaynak SHA'sı dosyada; test/uyum/kayitlar_v9x/KAYNAK.md). Sürümün ilk commit'inden üretilen ilk fikstürlerin sonucu
#      docs/fable/kanit/v7/replay_v9x_ilk.json'da durur.
$NODE "$KOK/test/uyum/replay_kayit.mjs" "$OYUN" "$KOK/test/uyum/kayitlar_v9x" >"$LOG/replay_kayit_v9x.json" 2>&1 && sonuc "Replay kayıtları V91/V92/V93 → güncel motor" GECTI || sonuc "Replay kayıtları V91/V92/V93 → güncel motor" KALDI
if git -C "$KOK" rev-parse -q --verify 10be0432~1 >/dev/null 2>&1; then $NODE "$KOK/tools/denge/meydan_eski_uret.mjs" --denetle >"$LOG/meydan_eski.log" 2>&1 && sonuc "Eski sürüm Meydan tablosu farkı güncel" GECTI || sonuc "Eski sürüm Meydan tablosu farkı güncel" KALDI
else printf '%-44s %s\n' "Eski sürüm Meydan tablosu farkı" "ATLANDI (git geçmişi yok)" | tee -a "$LOG/ozet.txt"; HATA=1; fi

# 5c) Git geçmişindeki eski kaynaktan CANLI üretilen savaşlarla aynı karşılaştırma.
#     V7 F06: v19 tabanı (30636784, "ortak mekanik tabani TUR38", ENGINE_V 19) HEAD'in atası değil; eski `git log --grep` araması
#     onu hiç bulamadığı için adım sessizce atlanıyordu. Taban artık tam SHA ile verilir; nesne yoksa uzaktan tek commit getirilir;
#     yine yoksa adım ATLANDI yazılır ve koşu başarısız sayılır (atlanan kontrol geçti sayılmaz).
for cift in "v11:${TABAN_V11:-6284692}" "v19:${TABAN_V19:-30636784}" ; do ad=${cift%%:*}; c=${cift#*:}
  (cd "$KOK" && git cat-file -e "$c^{commit}" 2>/dev/null) || (cd "$KOK" && git fetch -q --no-tags origin "$c" >/dev/null 2>&1) || true
  mkdir -p "$TMP/$ad"; if (cd "$KOK" && git cat-file -e "$c^{commit}" 2>/dev/null && git archive "$c" oyun-son/shared 2>/dev/null | tar -x -C "$TMP/$ad" 2>/dev/null); then
    $NODE "$KOK/test/uyum/replay_uyum.mjs" "$TMP/$ad/oyun-son" "$OYUN" 4 >"$LOG/replay_$ad.json" 2>&1 && sonuc "Replay uyumu (git, canlı) $ad → güncel motor" GECTI || sonuc "Replay uyumu (git, canlı) $ad" KALDI
  else echo "replay_uyum $ad: $c commit'i yok ve getirilemedi" >>"$LOG/atlanan.txt"; printf '%-44s %s\n' "Replay uyumu (git, canlı) $ad" "ATLANDI ($c yok)" | tee -a "$LOG/ozet.txt"; HATA=1; fi; done

# 5d) Sunucu otoriteli savaş (v91 kör tohum): hamle kaydı, arama/tekrar/paralel istismar; bellek deposu, gerçek HTTP
(cd "$KOK/sunucu" && node --test --test-concurrency=1 "$KOK/test/sunucu/savas_otorite.test.mjs" >"$LOG/savas_otorite.log" 2>&1) && sonuc "Sunucu otoriteli savaş güvenliği (4 test)" GECTI || sonuc "Sunucu otoriteli savaş güvenliği" KALDI

# 5e) Güvenlik/ekonomi istismarı denetimi (docs/fable/GUVENLIK_DENETIMI.md): gerçek HTTP, bellek+dosya deposu (DATABASE_URL varsa PG de)
[ -d "$KOK/sunucu/node_modules/pg" ] || (cd "$KOK/sunucu" && npm install --no-audit --no-fund >/dev/null 2>&1)
DBU=$(bash "$KOK/test/sunucu/pg-hazirla.sh" 2>"$LOG/pg.txt") || DBU=""
# PG varsa güvenlik denetiminin PostgreSQL adımı da koşar (0 atlama); çıktıda atlanan test kalırsa adım KALDI sayılır
(cd "$KOK/sunucu" && DATABASE_URL="${DBU%korant_test}korant_test_b" node --test --test-concurrency=1 "$KOK/test/sunucu/guvenlik.test.mjs" >"$LOG/guvenlik.log" 2>&1) && grep -q '^# skipped 0' "$LOG/guvenlik.log" && sonuc "Güvenlik denetimi (guvenlik.test, PG dahil)" GECTI || sonuc "Güvenlik denetimi (guvenlik.test)" KALDI

# 5f) Veri bütünlüğü yarış testleri (B02: kayıt ver:null, karakter oluşturma atomikliği, promosyon hesap başına bir kez):
# aynı senaryolar bellek deposunda ve gerçek PostgreSQL'de, iki sunucu örneğiyle. PG yoksa PG testleri atlanır → adım KALDI.
(cd "$KOK/sunucu" && DATABASE_URL="${DBU:+${DBU%korant_test}korant_test_b}" node --test --test-concurrency=1 "$KOK/test/sunucu/yaris.test.mjs" >"$LOG/yaris.log" 2>&1) && grep -q '^# skipped 0' "$LOG/yaris.log" && sonuc "Veri bütünlüğü yarış testleri (bellek + PG, 14 test)" GECTI || sonuc "Veri bütünlüğü yarış testleri (yaris.test)" KALDI

# 6) Sunucu + PostgreSQL (çoklu sunucu). PostgreSQL kurulamazsa ATLANDI yazılır (geçti sayılmaz).
if [ -n "$DBU" ]; then
  (cd "$KOK/sunucu" && DATABASE_URL="$DBU" node --test --test-concurrency=1 "$KOK/test/sunucu/sunucu.test.mjs") >"$LOG/sunucu.log" 2>&1 && grep -q '^# skipped 0' "$LOG/sunucu.log" && sonuc "Sunucu + PostgreSQL (7 test)" GECTI || sonuc "Sunucu + PostgreSQL" KALDI
else printf '%-44s %s\n' "Sunucu + PostgreSQL" "ATLANDI (PostgreSQL yok)" | tee -a "$LOG/ozet.txt"; HATA=1; fi

# 7) İsteğe bağlı tarayıcı turu
if [ "${1:-}" = tarayici ]; then
  # PORT: tarayıcı testleri bu kapıya bağlanır (varsayılan 8765). Kapıda zaten bir sunucu yanıt veriyorsa yenisi açılmaz.
  # Tarayıcı testleri YAYIN KÜMESİNİ sunar (paketler + veri dosyaları; paketlenmiş kaynaklar yok): paket eksik bir şeye başvurursa 404 olur.
  export PORT="${PORT:-8765}"
  if ! curl -sf -o /dev/null "http://localhost:$PORT/index.html"; then node "$KOK/tools/paket/yayin.mjs" kopya "$TMP/yayin" "$OYUN" >"$LOG/yayin_kopya.json"; python3 -m http.server "$PORT" -d "$TMP/yayin" >/dev/null 2>&1 & SRV=$!; sleep 2
  else curl -sf "http://localhost:$PORT/index.html" | cmp -s - "$OYUN/index.html" || sonuc "Kapı $PORT bu ağacı sunmuyor (index.html farklı)" KALDI; fi
  # Stil eşdeğerliği: kaynak.html'in 45 stil dosyası + satır içi stilleri ile paket (pk-stil + ertelenen pk-gorsel) CSSOM'da kural kural aynı mı
  SPORT2="${STIL_PORT:-8879}"; python3 -m http.server "$SPORT2" -d "$OYUN" >/dev/null 2>&1 & SRV2=$!; sleep 1
  PORT="$SPORT2" NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}" node "$KOK/test/tarayici/stil_esdeger.js" "$LOG/stil_esdeger.json" >"$LOG/stil_esdeger.txt" 2>&1 && sonuc "Tarayıcı stil eşdeğerliği (kaynak ↔ paket CSSOM)" GECTI || sonuc "Tarayıcı stil eşdeğerliği" KALDI
  KAYNAK_PORT="$SPORT2" NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}" node "$KOK/test/tarayici/rev04_negatif.js" "$LOG/rev04_negatif.json" >"$LOG/rev04_negatif.txt" 2>&1 && sonuc "Tarayıcı REV04 paket katmanı olumsuz testleri (13)" GECTI || sonuc "Tarayıcı REV04 olumsuz" KALDI
  # P8 NEON-V3-01 kök neden: efekt ışığı imleci kademe yüksek → orta inince dizinin dışında kalıyordu (kaynak modüller)
  # Kaynak modülleri (js/gfx.js, js/fx.js) yükler: yayın kümesinde yoklar, bu yüzden kaynak ağacı sunan kapıda koşulur.
  PORT="$SPORT2" NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}" node "$KOK/test/tarayici/p8_isik.js" "$LOG/p8_isik.json" >"$LOG/p8_isik.txt" 2>&1 && sonuc "Tarayıcı P8 efekt ışığı kademe geçişi" GECTI || sonuc "Tarayıcı P8 efekt ışığı kademe geçişi" KALDI
  kill $SRV2 2>/dev/null
  # Tarayıcı testlerinin beklemeleri İLERLEME tabanlı (test/tarayici/ilerleme.js): askıyı testin kendisi kanıtla yakalar (KALDI).
  # Duman hükmü taze kanıt ister (test/tarayici/duman_kos.sh): eski JSON silinir; süreç RC≠0, çıktı yok/bozuk/yanlış halk/ölçü → KALDI
  for r in sancak ocak; do bash "$KOK/test/tarayici/duman_kos.sh" "$r" "$LOG/duman_$r.json" "$LOG/duman_$r.txt" 880 406 && sonuc "Tarayıcı duman $r (açılış+savaş)" GECTI || sonuc "Tarayıcı duman $r" KALDI; done
  for r in sancak ocak; do NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}" node "$KOK/test/tarayici/v51_ses_yaratik.js" $r "$LOG/v51_$r.json" >"$LOG/v51_$r.txt" 2>&1 && sonuc "Tarayıcı ses+yaratık $r (müzik, NPC, savaş)" GECTI || sonuc "Tarayıcı ses+yaratık $r" KALDI; done
  NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}" node "$KOK/test/tarayici/kayit.js" "$LOG/kayit.json" >"$LOG/kayit.txt" 2>&1 && sonuc "Tarayıcı kayıt kurtarma/göç/sekme (F-001, F-021)" GECTI || sonuc "Tarayıcı kayıt" KALDI
  # V7 F06: oturum sürekliliği, sekme gizlenince kayıt, uzun kullanımda bellek, Nöbet/Klan/bildirim pencereleri, Yashka diyalog hedefi (iki halk)
  for r in sancak ocak; do NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}" node "$KOK/test/tarayici/v7_f06.js" $r "$LOG/v7_f06_$r.json" >"$LOG/v7_f06_$r.txt" 2>&1 && sonuc "Tarayıcı V7 F06 $r (süreklilik, bellek, diyalog)" GECTI || sonuc "Tarayıcı V7 F06 $r" KALDI; done
  # P8 V3: görev yönlendirmesi (m06/m35 → Parçala ya da Sat), dar ekran Çanta taşması, öğretici engelinde × kapatma (667×375, iki halk)
  for r in sancak ocak; do NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}" node "$KOK/test/tarayici/p8_v3.js" $r "$LOG/p8_v3_$r.json" >"$LOG/p8_v3_$r.txt" 2>&1 && sonuc "Tarayıcı P8 V3 $r (görev yönü, dar ekran)" GECTI || sonuc "Tarayıcı P8 V3 $r" KALDI; done
  # P8 NEON-V3-03 doğal öğretici akışı (667×375, iki halk): VS balonu Oto/Sv. üstüne binmez, Otomatik ≥ 11 px, 1-2 Otomatik savaşı, 4/13 Sefer ✕
  for r in sancak ocak; do NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}" node "$KOK/test/tarayici/neon_v3_03.js" "$PORT" $r 667 375 "$LOG/neon_v3_03_$r" >"$LOG/neon_v3_03_$r.json" 2>"$LOG/neon_v3_03_$r.txt" && sonuc "Tarayıcı NEON-V3-03 $r (doğal öğretici akışı)" GECTI || sonuc "Tarayıcı NEON-V3-03 $r" KALDI; done
  # Bu test dosya deposunu (DD_FILE) doğrular: DATABASE_URL ortamda kalırsa sunucu kalıcı PG'ye bağlanır ve önceki koşunun kayıtlarına takılır.
  # V7: sunucu kipi tarayıcı turu, 14.12 kullanıcı kararıyla kaldırılan şifre/giriş ekranını (#giris) kullanıyor; çevrimiçi ürün V7'de
  # ertelendi. Adım çalıştırılamaz: geçti SAYILMAZ (HATA=1). Sunucu kurallarının kendisi yukarıdaki sunucu+PG testlerinde koşar.
  # P8 (18.12) neden ayrımı: istemci derlemede yereldir (js/api-temel.js LOCAL=true, 14.12 kararı), sunucu_kip.js'in beklediği #giris formu
  # istemcide yok; sunucu açılsa da istemci ona bağlanmaz. Sunucu kurulmaz; adım geçti SAYILMAZ. Yerine kararın üründe uygulandığını koruyan test koşar.
  printf '%-44s %s\n' "Tarayıcı sunucu kipi" "ERTELENDİ (istemci yerel: LOCAL=true, #giris yok; çevrimiçi ürün 14.12 kararıyla ertelendi)" | tee -a "$LOG/ozet.txt"; HATA=1
  echo "Tarayıcı sunucu kipi: ERTELENDİ — js/api-temel.js LOCAL=true (14.12.2026 kararı), test/tarayici/sunucu_kip.js #giris formunu bekliyor; geçti sayılmaz" >>"$LOG/atlanan.txt"
  NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}" node "$KOK/test/tarayici/yerel_koruma.js" "$LOG/yerel_koruma.json" >"$LOG/yerel_koruma.txt" 2>&1 && sonuc "Tarayıcı yerel kip koruması (/api yok, LOCAL)" GECTI || sonuc "Tarayıcı yerel kip koruması" KALDI
  NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}" node "$KOK/test/tarayici/ses_grafik.js" "$LOG/ses_grafik.json" >"$LOG/ses_grafik.txt" 2>&1 && sonuc "Tarayıcı ses grafiği (kısma+süzgeç, 9)" GECTI || sonuc "Tarayıcı ses grafiği" KALDI
  # V51 ses denetimi: tarayıcının çözücüsüyle 22 ortam + kısa ezgi + sprite (.ogg/.m4a) ve motorun dikiş yumuşatması; müzik akışı döngü boşluğu ölçülür (kendi Range sunucusu)
  NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}" PORT=8775 node "$KOK/test/tarayici/ses_dongu.js" "$LOG/ses_dongu.json" 4 >"$LOG/ses_dongu.txt" 2>&1 && sonuc "Tarayıcı ses döngüsü (çözme, dikiş)" GECTI || sonuc "Tarayıcı ses döngüsü" KALDI
fi
echo; [ $HATA = 0 ] && echo "TÜMÜ GEÇTİ" || echo "BAŞARISIZ VAR (ayrıntı $LOG)"; exit $HATA
