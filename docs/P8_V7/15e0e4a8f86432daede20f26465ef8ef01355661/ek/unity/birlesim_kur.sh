#!/usr/bin/env bash
# Unity 6456a881 + web 15e0e4a8 birleşme provasını boş bir kopyada yeniden kurar ve beklenen ağaçla karşılaştırır.
# Kullanım: birlesim_kur.sh <depo-klonu> [hedef-dizin]
#   <depo-klonu>: iki SHA'yı da içeren yerel Git klonu (ör. git clone … && git fetch origin unity/v51-astra-27d44a44 team-b/batu-devam)
# Unity dalına yazmaz; yalnız ayrılmış (detached) geçici çalışma ağacında birleştirir ve yerel bir prova kaydı oluşturur.
set -euo pipefail
D="$(cd "$1" && pwd)"; H="${2:-$(mktemp -d)/birlesim}"
UNITY=6456a881c3e1770062e822b72c0bbfae95f9f278
WEB=15e0e4a8f86432daede20f26465ef8ef01355661
AGAC=5c45c88fb9267d3229dc2f4fb38bfd0ad9de3f6d
git -C "$D" cat-file -e "$UNITY^{commit}"; git -C "$D" cat-file -e "$WEB^{commit}"
test "$(git -C "$D" merge-base "$UNITY" "$WEB")" = 27d44a448225adf16a67db23b720cfaf95604191 || { echo "beklenmeyen ortak ata" >&2; exit 3; }
git -C "$D" worktree add -q --detach "$H" "$UNITY"
cd "$H"
export GIT_AUTHOR_NAME=prova GIT_AUTHOR_EMAIL=prova@yerel GIT_COMMITTER_NAME=prova GIT_COMMITTER_EMAIL=prova@yerel
# Çakışmalar yalnız üretilmiş dosyalarda beklenir. Elle birleştirme yapılmaz: web tarafı alınır, üreteçler yeniden koşulur.
CAKISMA="unity/KorantKesit/Assets/StreamingAssets/js/shared/content.js
unity/KorantKesit/Assets/StreamingAssets/js/shared/meta.js
unity/KorantKesit/Assets/_Korant/Savas/Efekt/efekt_eslemesi.json
unity/tools/act_listesi.json"
git merge --no-ff --no-commit "$WEB" > birlesim.txt 2>&1 || true
test "$(git diff --name-only --diff-filter=U | sort)" = "$(echo "$CAKISMA" | sort)" || { echo "beklenmeyen çakışma kümesi" >&2; git diff --name-only --diff-filter=U >&2; exit 4; }
echo "$CAKISMA" | xargs git checkout --theirs --
echo "$CAKISMA" | xargs git add --
node unity/tools/js_esitle.mjs
node unity/tools/act_listesi.mjs
node unity/tools/EfektTest/efekt_eslemesi.mjs
node unity/tools/karakter_kimlikleri.mjs
rm -f birlesim.txt
git add -A unity
for c in js_esitle.mjs act_listesi.mjs beceri_adlari.mjs esya_adlari.mjs karakter_kimlikleri.mjs EfektTest/efekt_eslemesi.mjs; do node "unity/tools/$c" --denetle; done
git commit -q -m "prova: Unity $UNITY + web $WEB"
gercek=$(git rev-parse HEAD^{tree})
echo "birleşik kopya: $H · kayıt $(git rev-parse HEAD) · ağaç $gercek"
test "$gercek" = "$AGAC" || { echo "ağaç beklenenden farklı ($AGAC)" >&2; exit 5; }
echo "ağaç beklenenle aynı"
