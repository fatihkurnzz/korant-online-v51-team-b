#!/usr/bin/env bash
# Kullanım: uygula_ek.sh <depo-klonu> <ek-dizini> <unity_yamalar-dizini> [hedef-dizin]
# 1) birlesim_kur.sh ile 6456a881 + 15e0e4a8 provasını kurar (ağaç 5c45c88f…).
# 2) UC-03 → UC-02 → UC-01 → UC-04 sırasıyla özet, --check ve uygulama.
# 3) Kayıt, web kaydı ve tam yerel doğrulama (Editor/Android cihaz hariç).
set -euo pipefail
D="$1"; E="$(cd "$2" && pwd)"; Y="$(cd "$3" && pwd)"; H="${4:-$(mktemp -d)/birlesim}"
bash "$E/unity/birlesim_kur.sh" "$D" "$H"
cd "$H"
sha256sum -c <<S
81beb84904e937919e0fd374b043b94848dd8cf0ab11c5223a4417ad768b42f4  $Y/UC-03_bozuk_kayit_koru.patch
e6b99f17164ce0e947e48b0bc60744925f07874bffd7297ec0737d4de2703f93  $Y/UC-02_kayit_kurtarma.patch
900e796511d9f5f821c88a44d81d86e1c2ff0cb42b9d44215cb5b230aa0031c6  $E/unity/UC-01_web_guncel_kayit.patch
58d93031df2037161d4ddc73e2bd1e4da8d6d9c8cfebf614018cc1dabb3d7ab8  $E/unity/UC-04_yerel_dogrula_jvm.patch
S
for p in "$Y/UC-03_bozuk_kayit_koru.patch" "$Y/UC-02_kayit_kurtarma.patch" "$E/unity/UC-01_web_guncel_kayit.patch" "$E/unity/UC-04_yerel_dogrula_jvm.patch"; do
  git apply --check "$p"; git apply "$p"; echo "uygulandı: $(basename "$p")"
done
dotnet run --project unity/tools/MotorTest -c Release -- --koru
dotnet run --project unity/tools/MotorTest -c Release -- --web-guncel
bash unity/tools/yerel_dogrula.sh
