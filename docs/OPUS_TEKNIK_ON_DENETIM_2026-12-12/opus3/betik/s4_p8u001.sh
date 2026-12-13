#!/usr/bin/env bash
# OPUS3-S4 (P8U-001/DS-20): calistir.sh 'tarayici' kapı kabulü (satır 99-101, GERÇEK satırlar eval) — kapıda önceden açık süreç varsa
# yalnız index.html bayt paritesi denetleniyor mu? Sentetik eski ağaç: yayın kümesi + bir dosya farkı. Tarayıcı testleri KOŞULMAZ.
# bash s4_p8u001.sh <kopya_kök> <kanıt_dizini>
set -u; KOK="$1"; KN="$2"; mkdir -p "$KN"; OYUN="$KOK/oyun-son"; R="$KOK/test/calistir.sh"; T=$(mktemp -d); PORT=18765; export PORT
: > "$KN/s4.tsv"; sat(){ printf '%s\t%s\t%s\t%s\n' "$@" | tee -a "$KN/s4.tsv"; }
kapi(){ # GERÇEK satır 100-101; yayin kopyası ve yeni sunucu kendi geçici dizinine
  local LOG; LOG=$(mktemp -d); HATA=0; TMP=$(mktemp -d); SRV=
  sonuc(){ printf '%-44s %s\n' "$1" "$2" >> "$LOG/ozet.txt"; [ "$2" = GECTI ] || HATA=1; }
  eval "$(sed -n '100,101p' "$R")"
  local acilan=${SRV:-yok}; local kabul; kabul=$(cat "$LOG/ozet.txt" 2>/dev/null | tr '\n' ' '); sleep 0.5
  local sunulan; sunulan=$(curl -s "http://localhost:$PORT/sw.js" | sha256sum | cut -c1-12)
  echo "$HATA|${kabul:-kapı kabul edildi (sonuc yok)}|yeni_sunucu=$acilan|sunulan_sw=$sunulan"; [ -n "$SRV" ] && kill $SRV 2>/dev/null; rm -rf "$LOG" "$TMP"; }
eski(){ python3 -m http.server $PORT -d "$1" >/dev/null 2>&1 & ES=$!; sleep 1.5; }
node "$KOK/tools/paket/yayin.mjs" kopya "$T/yayin" "$OYUN" > "$KN/yayin_kopya.json"
dogru_sw=$(sha256sum "$OYUN/sw.js" | cut -c1-12)
# K0 pozitif: kapı boş → koşucu kendi yayın sunucusunu açar
r=$(kapi); sat "K0 kapı boş (normal yol)" "yeni sunucu açılır, HATA=0" "$r" "dogru_sw=$dogru_sw"
# K1 eski süreç: index aynı, sw.js farklı (eski sürüm)
cp -al "$T/yayin" "$T/eski1"; rm "$T/eski1/sw.js"; { cat "$OYUN/sw.js"; echo "// ESKI SURUM opus3"; } > "$T/eski1/sw.js"
cmp -s "$T/eski1/index.html" "$OYUN/index.html" && ix=ayni || ix=farkli; eski "$T/eski1"; r=$(kapi); kill $ES; sleep 0.5
sat "K1 eski süreç: index $ix, sw.js farklı" "KALDI beklenir (etkin ağaç farklı)" "$r" "dogru_sw=$dogru_sw"
# K2 eski süreç YAYIN KÜMESİ yerine ham oyun-son'u sunuyor (paketlenmiş kaynaklar da açık; eksik başvuru 404'ü maskelenir)
eski "$OYUN"; r=$(kapi); kaynak=$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$PORT/kaynak.html"); kaynak2=$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$PORT/js/a11y.js"); kill $ES; sleep 0.5
yk=$(cd "$T/yayin" && ls js/a11y.js kaynak.html 2>/dev/null | wc -l)
sat "K2 eski süreç ham oyun-son sunuyor" "KALDI beklenir (yayın kümesi değil)" "$r" "kaynak.html=$kaynak js/a11y.js=$kaynak2 (yayın kümesinde bu iki dosyadan $yk tane var)"
# K3 pozitif kontrol: kapıda başka bir uygulama (index farklı)
mkdir -p "$T/baska"; echo "<html>baska</html>" > "$T/baska/index.html"; eski "$T/baska"; r=$(kapi); kill $ES; sleep 0.5
sat "K3 kapıda başka uygulama (index farklı)" "KALDI" "$r" "-"
# K4 kapıda index.html'e 404 veren eski süreç: koşucu kendi sunucusunu AYNI kapıda açmaya çalışır (bağlanamaz), testler eski sürece gider
mkdir -p "$T/bos"; eski "$T/bos"; r=$(kapi); after=$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$PORT/index.html"); kill $ES; sleep 0.5
sat "K4 kapıda index 404 veren süreç" "açık KALDI beklenir" "$r" "kapı kabulünden sonra index=$after"
rm -rf "$T"
