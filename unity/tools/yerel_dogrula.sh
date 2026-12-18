#!/usr/bin/env bash
# Temiz çalışma kopyasından yerel akışı ve Android için önkoşulları doğrula.
set -euo pipefail
cd "$(dirname "$0")/../.."
node unity/tools/js_esitle.mjs --denetle
node unity/tools/act_listesi.mjs --denetle
node unity/tools/beceri_adlari.mjs --denetle
node unity/tools/esya_adlari.mjs --denetle
node unity/tools/karakter_kimlikleri.mjs --denetle
node unity/tools/EfektTest/efekt_eslemesi.mjs --denetle
node unity/tools/varlik_cikar.mjs --paket-sina
node unity/tools/varlik_cikar.mjs --kuru | awk '/^Görsel:|^Ses:|^Dokuz dilim:|^=== Özet/{goster=1} goster && !/\[kuru\]/{print}'
node unity/tools/karakter_sahnesi.mjs
node unity/tools/karakter_sahnesi.mjs --denetle
node unity/tools/varlik_cikar.mjs --unity-ses
dotnet run -c Release --project unity/tools/MotorTest -- --resim
for p in MotorTest SavasTest EfektTest; do
  dotnet run -c Release --project "unity/tools/$p"
done
for p in ArayuzTest SavasArayuzTest; do
  dotnet test -c Release "unity/tools/$p"
done
# Android eklentilerinin kural sınıfları (BelgeOkuma: belge seçimi/okuma, UyariKurali: bildirim teslimi) JVM'de.
# Android API'si kullanan kısımlar derlenmez; cihazdaki belge seçici ve bildirim sonucu yerine geçmez.
unity/tools/AndroidTest/jvm_sina.sh
if [[ "${1:-}" == --android ]]; then
  : "${UNITY_EDITOR:?Unity 6000.0.47f1 yolu gerekli}"
  mkdir -p unity/Derleme/Android
  apk="$PWD/unity/Derleme/Android/KorantYerel-$(git rev-parse --short HEAD)-$$.apk"
  "$UNITY_EDITOR" -batchmode -quit -buildTarget Android -projectPath "$PWD/unity/KorantKesit" \
    -executeMethod Korant.SahneEditor.CiDerleme.AndroidYerel -customBuildPath "$apk" -logFile -
  test -s "$apk"
  unzip -tq "$apk"
  unzip -Z1 "$apk" | grep -Fx 'lib/arm64-v8a/libil2cpp.so'
  # Android dosya seçicisi JNI ile çağrılır. Java eklentisi pakete gerçekten girmiş olmalı.
  python3 - "$apk" <<'PYAPK'
import re, sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as apk:
    if not any(b'Loyun/korant/kayit/KorantDosya;' in apk.read(name)
               for name in apk.namelist() if re.fullmatch(r'classes[0-9]*[.]dex', name)):
        raise SystemExit("APK içinde KorantDosya sınıfı bulunamadı.")
PYAPK
  sha256sum "$apk"
else
  echo 'Motor ve veri denetimleri tamamlandı. Unity Editor ve Android cihaz testi bu çalıştırmaya dahil değil.'
fi
