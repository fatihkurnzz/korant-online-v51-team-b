#!/usr/bin/env bash
set -u
KOK="$(cd "$(dirname "$0")/../../../.." && pwd)"
OYUN="$KOK/oyun-son"
OUT="$KOK/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/mevcut_testler"
mkdir -p "$OUT/log"
SUMMARY="$OUT/ozet.tsv"
printf "grup\tad\tkomut\trc\tsure_ms\tnot\n" > "$SUMMARY"
NODE="node --experimental-default-type=module"
BEKCI="node $KOK/test/bekci.mjs"

run_one() {
  local grup="$1" ad="$2" cmd="$3"
  local logfile="$OUT/log/${grup}__${ad}.log"
  local t0 t1 dt rc note
  t0=$(date +%s%3N)
  eval "$cmd" > "$logfile" 2>&1
  rc=$?
  t1=$(date +%s%3N)
  dt=$((t1 - t0))
  note=$(tail -n 2 "$logfile" | tr '\n\t' '  ' | cut -c1-160)
  printf "%s\t%s\t%s\t%d\t%d\t%s\n" "$grup" "$ad" "$cmd" "$rc" "$dt" "$note" >> "$SUMMARY"
  printf "[%s] %-35s RC=%d (%dms)\n" "$grup" "$ad" "$rc" "$dt"
}

# 1) Birim testleri (planda listelenenler + geri kalan birim testleri)
for t in arena_liste_esit arti_tavani b04_nobet_haftalik b05_arbitraj_nufus b06_ors b07_hiz_yol_metin b10_gorev_icerik b2_ekonomi_koruma cekilme_yenilgi cevrimici_odul d1_s1_kul_ofke d1_s1_olcum duman_taze_kanit en_tamamlama f002_dev_kapisi fren_norm ganimet_onizleme hizliav_jeton kaldirilmis_sistemler katki kesif_hizliav kitsecici ls93_olay posta_sil v51_gunluk_cark_koleksiyon v51_yaratik xp_goc zindan_onizleme; do
  if [ -f "$KOK/test/birim/${t}.mjs" ]; then
    run_one "birim" "$t" "$NODE \"$KOK/test/birim/${t}.mjs\" \"$OYUN\""
  fi
done

# 2) Replay uyumu (1024 kayit)
run_one "uyum" "replay_kayit" "$NODE \"$KOK/test/uyum/replay_kayit.mjs\" \"$OYUN\""

# 3) Icerik butunlugu ve dil
for t in butunluk ilerleme metin adlar; do
  run_one "icerik" "$t" "$NODE \"$KOK/test/icerik/${t}.mjs\" \"$OYUN\""
done
run_one "dil" "en_kaynak" "$NODE \"$KOK/test/dil/en_kaynak.mjs\" \"$OYUN\" --json \"$OUT/log/en_kaynak.json\""

# 4) Kabul testleri A01 + A02
for t in KORANT_V11_PVP_DISPATCH KORANT_V22_ORS_TEST KORANT_V23_XP_BATTLE_TEST KORANT_V23_XP_RULE_TEST KORANT_V32_HISAR_SINIR_TEST KORANT_V33_KRISTAL_TEST KORANT_V34_KRISTAL_TEKNIK_TEST KORANT_V35_KRISTAL_MULTI_ROOM_TEST KORANT_V36_EKONOMI_TEST; do
  run_one "kabul_a01" "$t" "FIXED=1 $BEKCI --cpu 0 --durgun 120 --tavan 0 --ad \"$t\" -- $NODE \"$KOK/test/kabul/a01/TESTLER/${t}.mjs\" \"$OYUN\""
done
run_one "kabul_a02" "A02_TEST" "$NODE \"$KOK/test/kabul/a02/A02_TEST.mjs\" \"$OYUN\""

# 5) Denge / H1 / Koz / Kesif testleri
run_one "denge" "r29_secici_test" "$NODE \"$KOK/test/denge/r29_secici_test.mjs\""
run_one "denge" "rev04_guard_test" "(cd \"$KOK/test/denge\" && python3 rev04_guard_test.py)"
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

echo "TAMAMLANDI: $SUMMARY"
