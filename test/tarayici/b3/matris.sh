#!/usr/bin/env bash
# One worker per context directory. A failed browser check is retained and reported.
set -euo pipefail
if (( $# < 3 || $# > 4 )); then
  printf 'Usage: %s CANDIDATE_TREE OUTPUT CHROMIUM [BASE_SUMMARY]\n' "$0" >&2
  exit 2
fi
runner=$(realpath "$(dirname "$0")/dalga1.mjs")
candidate=$(realpath "$1")
output=$(realpath -m "$2")
chromium=$(realpath "$3")
baseline=${4:-}
if [[ -n "$baseline" ]]; then baseline=$(realpath "$baseline"); fi
mkdir -p "$output"
publication=${B3_PUBLICATION:-}
if [[ -n "$publication" ]]; then publication=$(realpath "$publication"); fi
export runner candidate output chromium baseline publication
for faction in sancak ocak; do
  for viewport in 880x406 667x375 412x915; do
    for language in tr en; do printf '%s-%s-%s\n' "$faction" "$viewport" "$language"; done
  done
done | xargs -P "${B3_JOBS:-3}" -n 1 bash -c '
  tag=$1
  rc=0
  args=(--tree "$candidate" --out "$output/$tag" --browser "$chromium" --context "$tag")
  if [[ -n "$baseline" ]]; then args+=(--base "$baseline"); fi
  if [[ -n "$publication" ]]; then args+=(--publication "$publication"); fi
  node "$runner" "${args[@]}" > "$output/$tag.stdout" 2> "$output/$tag.stderr" || rc=$?
  printf "%s\n" "$rc" > "$output/$tag.exit"
  printf "%s rc=%s\n" "$tag" "$rc"
' _
for status in "$output"/*.exit; do
  if [[ $(<"$status") != 0 ]]; then exit 1; fi
done
