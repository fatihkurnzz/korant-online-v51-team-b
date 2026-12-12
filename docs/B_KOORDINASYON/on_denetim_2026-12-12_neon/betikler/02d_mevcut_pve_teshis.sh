#!/usr/bin/env bash
set -u
KOK="$(cd "$(dirname "$0")/../../../.." && pwd)"
OYUN="$KOK/oyun-son"
LOG="$KOK/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/savas/log"
mkdir -p "$LOG"
NODE="node --experimental-default-type=module"

# Acik gelistirici tohumlariyla ([360M, 390M]) mevcut grup/PvE teshis betiklerini kostur
N=16 OFF=360000000 $NODE "$KOK/test/pve/grup_rol.mjs" "$OYUN" "$LOG/grup_rol_838032c7.json" > "$LOG/grup_rol_838032c7.log" 2>&1
echo "grup_rol RC=$?"

N=20 OFF=365000000 $NODE "$KOK/test/pve/sancak_sur_teshis.mjs" "$OYUN" > "$LOG/sancak_sur_teshis_838032c7.log" 2>&1
echo "sancak_sur_teshis RC=$?"

N=20 OFF=370000000 $NODE "$KOK/test/pve/hisar_teshis.mjs" "$OYUN" "$LOG/hisar_teshis_838032c7.json" > "$LOG/hisar_teshis_838032c7.log" 2>&1
echo "hisar_teshis RC=$?"

N=30 OFF=375000000 $NODE "$KOK/test/pve/nobet_coop.mjs" "$OYUN" 50,65 "$LOG/nobet_coop_838032c7.json" > "$LOG/nobet_coop_838032c7.log" 2>&1
echo "nobet_coop RC=$?"

N=30 OFF=380000000 $NODE "$KOK/test/pve/nobet_solo.mjs" "$OYUN" 46,50,60,65 "$LOG/nobet_solo_838032c7.json" > "$LOG/nobet_solo_838032c7.log" 2>&1
echo "nobet_solo RC=$?"
