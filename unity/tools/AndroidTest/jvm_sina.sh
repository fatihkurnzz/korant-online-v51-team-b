#!/usr/bin/env bash
# BelgeTest ve UyariTest'i eklenti kaynağındaki Android'den bağımsız kural sınıflarıyla JVM'de koşar.
# Sınıflar kaynaktan her seferinde çıkarılır; ayrı kopya tutulmaz. Android içe aktarımı sızarsa derleme durur.
set -euo pipefail
cd "$(dirname "$0")/../../.."
E=unity/KorantKesit/Assets/Plugins/Android
J=$(mktemp -d); trap 'rm -rf "$J"' EXIT
mkdir -p "$J/src"
for f in KorantDosya:BelgeOkuma KorantUyari:UyariKurali; do
  kaynak="$E/${f%%:*}.java"; sinif="${f##*:}"
  grep -q "^final class $sinif " "$kaynak" || { echo "$sinif sınıfı $kaynak içinde yok" >&2; exit 2; }
  { grep -m1 '^package ' "$kaynak"; grep '^import java\.' "$kaynak" || true; sed -n "/^final class $sinif /,\$p" "$kaynak"; } > "$J/src/$sinif.java"
  if grep -q 'android\.' "$J/src/$sinif.java"; then echo "$sinif Android API'sine bağlı" >&2; exit 2; fi
done
javac -encoding UTF-8 -d "$J/sinif" "$J/src/BelgeOkuma.java" "$J/src/UyariKurali.java" unity/tools/AndroidTest/BelgeTest.java unity/tools/AndroidTest/UyariTest.java
java -Dstdout.encoding=UTF-8 -ea -cp "$J/sinif" oyun.korant.kayit.BelgeTest
java -Dstdout.encoding=UTF-8 -ea -cp "$J/sinif" oyun.korant.uyari.UyariTest
