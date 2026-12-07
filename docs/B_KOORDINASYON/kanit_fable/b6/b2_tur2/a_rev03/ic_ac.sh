#!/bin/bash
# her zip'i <kok>/ic_ozyineli/<göreli-yol>_ac/ altına aç, sonra tüm SHA256SUMS* manifestlerini doğrula
KOK=/tmp/claude-0/s/353143847047/scratchpad/kaynak/rev03
OUT=$KOK/ic_ozyineli
rm -rf $OUT; mkdir -p $OUT
cp $KOK/KORANT_V51_GPT_NEON_FABLE_BIRLESIK_TEKNIK_TESLIM_REV02.zip $OUT/
while :; do
  yeni=0
  while IFS= read -r z; do
    d="${z%.zip}_ac"
    [ -d "$d" ] && continue
    mkdir -p "$d"; (cd "$d" && unzip -q -o "$z" && echo "UNZIP_OK $(unzip -tq "$z" | head -1) :: ${z#$OUT/}") ; yeni=1
  done < <(find $OUT -name '*.zip')
  [ $yeni = 0 ] && break
done
echo "--- manifest"
find $OUT -name 'SHA256SUMS*' -o -name 'TESLIM_SHA256SUMS*' | sort -u | while read m; do
  r=$(cd "$(dirname "$m")" && sha256sum -c "$(basename "$m")" 2>&1 | awk '{print $NF}' | sort | uniq -c | tr '\n' ' ')
  echo "${m#$OUT/} :: $r"
done
