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

# 2b) Dosya sınırı: yayımlanan dosya ≤ 511, eksik başvuru yok, paket bütünlüğü (docs/fable/DOSYA_SINIRI.md)
#     Yayın kümesi = oyun-son − _tasarim − paketlere girmiş kaynaklar (tools/paket/durum.json kaynak_yalniz; docs/fable/PERFORMANS.md)
node "$KOK/test/statik/dosya_siniri.mjs" "$OYUN" >"$LOG/dosya_siniri.json" 2>&1 && sonuc "Dosya sınırı ($(node -e "console.log(require('$LOG/dosya_siniri.json').yayin_dosya)")/511 yayın) + başvurular" GECTI || sonuc "Dosya sınırı + başvurular" KALDI

# 2c) Paket tazeliği: yayındaki paketler (js/pk-*, css/pk-*, index.html) kaynaklardan üretilmiş son hâl mi (kaynak karması ↔ paket karması)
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

# 5a) İçerik verisi denetimi (test/icerik): referans bütünlüğü, iki halk için görev/Destan ulaşılabilirliği, metin↔kural tutarlılığı, ad koruması,
#     Şaman Yashka görsel kimliği (yashka_kimlik: yalnız onaylı yaşlı ork kadın varlıkları; erkek görsel yayında yok).
#     en_anahtar.mjs yalnız rapordur (js/i18n başka işçinin; bayat EN anahtarları sayılır, başarısızlık sayılmaz).
for t in butunluk ilerleme metin adlar efekt_animasyon yashka_kimlik; do
  $NODE "$KOK/test/icerik/$t.mjs" "$OYUN" >"$LOG/icerik_$t.log" 2>&1 && sonuc "icerik/$t" GECTI || sonuc "icerik/$t" KALDI; done
$NODE "$KOK/test/icerik/en_anahtar.mjs" "$OYUN" >"$LOG/icerik_en_anahtar.log" 2>&1; printf '%-44s %s\n' "icerik/en_anahtar (rapor)" "$(tail -1 "$LOG/icerik_en_anahtar.log" | cut -c1-120)" | tee -a "$LOG/ozet.txt"

# 5a2) EN kaynak dizgi taraması (İÇERİK KAPANIŞI): korunan adlar ve test/dil/EN_KAPSAM_DISI.json dışında EN'de Türkçe kalan arayüz dizgisi olmamalı
$NODE "$KOK/test/dil/en_kaynak.mjs" "$OYUN" --json "$LOG/en_kaynak.json" >"$LOG/en_kaynak.log" 2>&1 && sonuc "EN kaynak dizgi taraması" GECTI || sonuc "EN kaynak dizgi taraması" KALDI

# 5b) Kayıt/replay uyumu (git GEREKMEZ): V11/V19/V82/V90 motorlarıyla gerçek battle.start dispatch'iyle başlamış 1024 savaş kaydı
#     (test/uyum/kayitlar/*.json.gz) güncel motorda kendi setup.v'leriyle yeniden oynatılır; özet ve olay akışı sha256'sı aynı olmalı.
$NODE "$KOK/test/uyum/replay_kayit.mjs" "$OYUN" >"$LOG/replay_kayit.json" 2>&1 && sonuc "Replay kayıtları V11/V19/V82/V90 → güncel motor" GECTI || sonuc "Replay kayıtları → güncel motor" KALDI

echo "ALTKUME_BITTI HATA=$HATA" | tee -a "$LOG/ozet.txt"
