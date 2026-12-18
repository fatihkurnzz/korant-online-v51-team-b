#!/usr/bin/env bash
# Kullanım: uygula.sh <unity-depo-klonu> <yama-dizini>
# Temiz 6456a881 kopyasına UC-03, ardından UC-02'yi uygular ve kayıt testlerini koşar.
set -euo pipefail
K="$1"; Y="$2"
cd "$K"
test "$(git rev-parse HEAD)" = 6456a881c3e1770062e822b72c0bbfae95f9f278
test -z "$(git status --porcelain)"
sha256sum -c <<S
81beb84904e937919e0fd374b043b94848dd8cf0ab11c5223a4417ad768b42f4  $Y/UC-03_bozuk_kayit_koru.patch
e6b99f17164ce0e947e48b0bc60744925f07874bffd7297ec0737d4de2703f93  $Y/UC-02_kayit_kurtarma.patch
S
git apply --check "$Y/UC-03_bozuk_kayit_koru.patch" && git apply "$Y/UC-03_bozuk_kayit_koru.patch"
git apply --check "$Y/UC-02_kayit_kurtarma.patch" && git apply "$Y/UC-02_kayit_kurtarma.patch"
dotnet run --project unity/tools/MotorTest -c Release -- --koru
dotnet run --project unity/tools/MotorTest -c Release
