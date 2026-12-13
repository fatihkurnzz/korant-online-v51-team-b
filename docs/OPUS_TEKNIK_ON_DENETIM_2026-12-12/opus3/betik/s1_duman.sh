#!/usr/bin/env bash
# OPUS3-S1: duman_kos.sh taze kanıt sözleşmesi — bağımsız negatif + pozitif kontroller. Gerçek betik (değiştirilmemiş), sahte duman süreci (DUMAN_JS).
# bash s1_duman.sh <kopya_kök> <kanıt_dizini>
set -u; K="$1"; OUT="$2"; mkdir -p "$OUT"; D=$(mktemp -d); KOS="$K/test/tarayici/duman_kos.sh"
iyi(){ printf '{"race":"%s","W":880,"H":406,"adim":{"giris":false,"olustur":true,"hub":"%s"},"err":[],"savas":{"r":"ok","sonuc":true}}' "$1" "$1"; }
cat > "$D/sahte.js" <<'J'
const fs=require('fs');const [,,r,out]=process.argv;const b=+process.env.SAHTE_BEKLE||0;
setTimeout(()=>{if(process.env.SAHTE_YAZ!==undefined)fs.writeFileSync(out,process.env.SAHTE_YAZ);process.exit(+process.env.SAHTE_RC||0);},b);
J
sat(){ printf '%s\t%s\t%s\t%s\n' "$1" "$2" "$3" "$4" | tee -a "$OUT/s1_duman.tsv"; }
: > "$OUT/s1_duman.tsv"; printf 'senaryo\tbeklenen\tgercek_rc\thukum\n' >> "$OUT/s1_duman.tsv"
h(){ [ "$1" = 0 ] && echo GECTI || echo KALDI; }
# P0 pozitif kontrol: taze geçerli JSON, RC0
o="$D/p0.json"; SAHTE_YAZ="$(iyi sancak)" DUMAN_JS="$D/sahte.js" bash "$KOS" sancak "$o" "$D/p0.txt" 880 406; rc=$?; sat "P0 pozitif: taze geçerli RC0" GECTI $rc $(h $rc)
# N1 eski yeşil JSON yerinde + süreç RC7 yazmadan
o="$D/n1.json"; iyi sancak > "$o"; SAHTE_RC=7 DUMAN_JS="$D/sahte.js" bash "$KOS" sancak "$o" "$D/n1.txt" 880 406; rc=$?; sat "N1 eski yeşil JSON + RC7" KALDI $rc $(h $rc); [ -e "$o" ] && sat "N1b eski JSON silinmiş mi" silinmeli "var" FAIL || sat "N1b eski JSON silinmiş mi" silinmeli "yok" PASS
# N2 çıktı yolu bir dizin (silinemez)
o="$D/n2.json"; mkdir -p "$o"; SAHTE_YAZ="$(iyi sancak)" DUMAN_JS="$D/sahte.js" bash "$KOS" sancak "$o" "$D/n2.txt" 880 406 2>/dev/null; rc=$?; sat "N2 çıktı yolu dizin" KALDI $rc $(h $rc)
# N3 günlük dosyası yazılamaz (salt okunur dizin)
mkdir -p "$D/ro"; chmod 555 "$D/ro"; o="$D/n3.json"; SAHTE_YAZ="$(iyi sancak)" DUMAN_JS="$D/sahte.js" bash "$KOS" sancak "$o" "$D/ro/g.txt" 880 406 2>/dev/null; rc=$?; sat "N3 günlük yazılamaz (root ise chmod etkisiz olabilir: $(id -u))" KALDI $rc $(h $rc)
# N4 GEÇ YAZAN ESKİ SÜREÇ: önceki koşudan kalan süreç (arka planda) 1 sn sonra yeşil JSON yazar; yeni süreç 2 sn bekleyip RC0 ile YAZMADAN biter
o="$D/n4.json"; (sleep 1; iyi sancak > "$o") & SAHTE_BEKLE=2000 DUMAN_JS="$D/sahte.js" bash "$KOS" sancak "$o" "$D/n4.txt" 880 406; rc=$?; wait; sat "N4 geç yazan eski süreç, yeni süreç yazmadı RC0" KALDI $rc $(h $rc)
# N5 yeni süreç RC0 yazmadan biter (eski JSON yok) — kontrol
o="$D/n5.json"; DUMAN_JS="$D/sahte.js" bash "$KOS" sancak "$o" "$D/n5.txt" 880 406; rc=$?; sat "N5 RC0 yazmadan" KALDI $rc $(h $rc)
chmod 755 "$D/ro"; cp "$D"/*.txt "$OUT/" 2>/dev/null; rm -rf "$D"
