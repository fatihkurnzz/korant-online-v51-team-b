#!/usr/bin/env bash
set -u
KOK="$(cd "$(dirname "$0")/../../../.." && pwd)"
OYUN="$KOK/oyun-son"
OUT="$KOK/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/mevcut_testler"
mkdir -p "$OUT/log"
SUMMARY="$OUT/ozet_devam_838032c7.tsv"
printf "grup\tad\tkomut\trc\tsure_ms\tsha\tnot\n" > "$SUMMARY"
SHA=$(git -C "$KOK" rev-parse --short=8 HEAD)
NODE="node --experimental-default-type=module"

run_one() {
  local grup="$1" ad="$2" cmd="$3"
  local logfile="$OUT/log/${grup}__${ad}_838032c7.log"
  local t0 t1 dt rc note
  t0=$(date +%s%3N)
  eval "$cmd" > "$logfile" 2>&1
  rc=$?
  t1=$(date +%s%3N)
  dt=$((t1 - t0))
  note=$(tail -n 3 "$logfile" | tr '\n\t' '  ' | cut -c1-180)
  printf "%s\t%s\t%s\t%d\t%d\t%s\t%s\n" "$grup" "$ad" "$cmd" "$rc" "$dt" "$SHA" "$note" >> "$SUMMARY"
  printf "[%s] %-35s RC=%d (%dms) %s\n" "$grup" "$ad" "$rc" "$dt" "$note"
}

# Statik yeniden (838032c7'de paket/index degistigi icin)
run_one "statik" "importlar_vm" "node --experimental-vm-modules \"$KOK/test/statik/importlar.mjs\" \"$OYUN\""
run_one "statik" "paket_taze" "$NODE \"$KOK/test/statik/paket_taze.mjs\" \"$OYUN\""
run_one "statik" "dosya_siniri" "$NODE \"$KOK/test/statik/dosya_siniri.mjs\" \"$OYUN\""
run_one "statik" "referans" "$NODE \"$KOK/test/statik/referans.mjs\" \"$OYUN\""

# A02_TEST iki argumanla + arena_liste_esit yeniden teyit
run_one "kabul_a02" "A02_TEST" "$NODE \"$KOK/test/kabul/a02/A02_TEST.mjs\" \"$OYUN\" \"$OYUN\""
run_one "birim" "arena_liste_esit" "$NODE \"$KOK/test/birim/arena_liste_esit.mjs\" \"$OYUN\""

# Denge / H1 / Koz / Kesif testleri
run_one "denge" "kabul_test" "(cd \"$KOK/test/denge\" && python3 kabul_test.py)"

for t in b2_h1_contract.test.mjs b2_h1_sources.test.mjs b2_h1_defter_kaynak.test.mjs b2_koz_sabit.test.mjs; do
  run_one "pve_test" "${t%.test.mjs}" "node --test \"$KOK/test/pve/${t}\""
done
run_one "pve_py" "b2_rev04_koz_test" "(cd \"$KOK/test/pve\" && python3 b2_rev04_koz_test.py)"
run_one "pve_py" "b2_h1_dogrulayici_test" "(cd \"$KOK/test/pve\" && python3 b2_h1_dogrulayici_test.py)"

run_one "kabul_h1" "etkin_girdi_denetle" "python3 \"$KOK/tools/kabul/h1/etkin_girdi_denetle.py\" --kok \"$KOK\""
run_one "kabul_h1" "sentetik_kabul_test" "python3 \"$KOK/tools/kabul/h1/sentetik_kabul_test.py\""
run_one "kabul_arac" "ni3_denetim" "$NODE \"$KOK/tools/kabul/ni3_denetim.mjs\" \"$OYUN\""
run_one "kabul_arac" "kesif_statik" "$NODE \"$KOK/tools/kabul/kesif/kesif_statik.mjs\" \"$OYUN\""

for t in meydan_degismez ekonomi_istismar kule_kontrol erken_seviye ors_maliyet; do
  run_one "pve_arac" "$t" "$NODE \"$KOK/test/pve/${t}.mjs\" \"$OYUN\""
done
