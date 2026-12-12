#!/usr/bin/env bash
set -u
KOK="$(cd "$(dirname "$0")/../../../.." && pwd)"
OYUN="$KOK/oyun-son"
OUT="$KOK/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/mevcut_testler"
mkdir -p "$OUT/log"
SUMMARY="$OUT/ozet_devam_838032c7.tsv"
if [ ! -f "$SUMMARY" ]; then
  printf "grup\tad\tkomut\trc\tsure_ms\tsha\tnot\n" > "$SUMMARY"
fi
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

run_one "denge" "kabul_test_fast" "(cd \"$KOK/test/denge\" && python3 -u -m unittest -v kabul_test.ClusterStatsTest kabul_test.CoverageTest kabul_test.LedgerTest kabul_test.R29ValidationTest kabul_test.SelectorEquivalenceTest kabul_test.WatchdogTest)"

LOG_A="$OUT/log/denge__kabul_test_ks1_a_838032c7.log"
LOG_B="$OUT/log/denge__kabul_test_ks1_b_838032c7.log"
T0_KS1=$(date +%s%3N)
(cd "$KOK/test/denge" && python3 -u -m unittest -v \
  kabul_test.KS1AcceptanceTest.test_clean_grid_passes \
  kabul_test.KS1AcceptanceTest.test_missing_level_or_cell_returns_blocked \
  kabul_test.KS1AcceptanceTest.test_exact_unrounded_pair_boundaries_and_counts \
  kabul_test.KS1AcceptanceTest.test_pair_absolute_wall_and_per_level_cap) > "$LOG_A" 2>&1 &
PID_A=$!
(cd "$KOK/test/denge" && python3 -u -m unittest -v \
  kabul_test.KS1AcceptanceTest.test_pair_consecutive_direction_agnostic \
  kabul_test.KS1AcceptanceTest.test_specialist_unique_cells_multi_violation_absolute_consecutive_and_macro \
  kabul_test.KS1AcceptanceTest.test_overall_draw_and_first_move_unrounded_boundaries) > "$LOG_B" 2>&1 &
PID_B=$!
wait $PID_A
RC_A=$?
wait $PID_B
RC_B=$?
T1_KS1=$(date +%s%3N)
DT_KS1=$((T1_KS1 - T0_KS1))
NOTE_A=$(tail -n 3 "$LOG_A" | tr '\n\t' '  ' | cut -c1-180)
NOTE_B=$(tail -n 3 "$LOG_B" | tr '\n\t' '  ' | cut -c1-180)
printf "%s\t%s\t%s\t%d\t%d\t%s\t%s\n" "denge" "kabul_test_ks1_a" "unittest KS1 batch A" "$RC_A" "$DT_KS1" "$SHA" "$NOTE_A" >> "$SUMMARY"
printf "%s\t%s\t%s\t%d\t%d\t%s\t%s\n" "denge" "kabul_test_ks1_b" "unittest KS1 batch B" "$RC_B" "$DT_KS1" "$SHA" "$NOTE_B" >> "$SUMMARY"
printf "[denge] %-35s RC=%d (%dms) %s\n" "kabul_test_ks1_a" "$RC_A" "$DT_KS1" "$NOTE_A"
printf "[denge] %-35s RC=%d (%dms) %s\n" "kabul_test_ks1_b" "$RC_B" "$DT_KS1" "$NOTE_B"
