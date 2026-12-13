#!/usr/bin/env bash
# OPUS4-2: 106 takip kaydının 71–105 bireysel özgün tanımını Git geçmişinde arar (salt okunur).
set -u
cd "$(git rev-parse --show-toplevel)"
echo "# HEAD=$(git rev-parse HEAD) tarih=$(date -u +%FT%TZ)"
echo "## 1. GOREV_TAKIP.json geçmişi (tüm dallar)"
git log --all --format='%H %ad %an %s' --date=short -- docs/B_KOORDINASYON/kanit_neon/GOREV_TAKIP.json
echo "## 2. İlk sürüm (40a059d4) alanları: id/status/evidence/source_sha/independent_acceptance — tanım alanı var mı?"
git show 40a059d4:docs/B_KOORDINASYON/kanit_neon/GOREV_TAKIP.json | python3 -c 'import json,sys;d=json.load(sys.stdin);ks=set();[ks.update(x) for x in d["items"]];print("items",len(d["items"]),"alanlar",sorted(ks))'
git show 838032c7:docs/B_KOORDINASYON/kanit_neon/GOREV_TAKIP.json | python3 -c 'import json,sys;d=json.load(sys.stdin);ks=set();[ks.update(x) for x in d["items"]];print("838032c7 items",len(d["items"]),"alanlar",sorted(ks))'
echo "## 3. Kaynak paket adı (Git dışı yol)"
git show 838032c7:docs/B_KOORDINASYON/kanit_neon/ORTAM_KANIT_00.md | grep -n "NIHAI_DEVIR"
git show 40a059d4:docs/B_KOORDINASYON/kanit_neon/KALDIGIM_YER.md | grep -nE "Madde|NIHAI_DEVIR"
echo "## 4. 71-106 'Madde' atıfları (Neon takip commit'leri)"
for c in $(git log --all --format=%h -- docs/B_KOORDINASYON/kanit_neon/GOREV_TAKIP.json); do
  git grep -n -o -E "Madde(ler)? ?(7[1-9]|8[0-9]|9[0-9]|10[0-6])([–-][0-9]{1,3})?[^|]{0,100}" $c -- docs/B_KOORDINASYON 2>/dev/null
done | sort -u
echo "## 5. Tüm geçmişte dosya adı taraması"
git log --all --name-only --format= | sort -u | grep -iE "nihai_devir|neon_antigravity|gorev_listesi|madde|106" 
echo "## 6. Pickaxe 'Madde 71' / 'Madde 81' / 'Madde 91' / 'Madde 101' (tüm dallar)"
for m in "Madde 71" "Madde 81" "Madde 91" "Madde 101" "Madde 105"; do echo "-- $m"; git log --all --format='%h %ad %s' --date=short -S "$m" | head -5; done
echo "## 7. Numaralı liste adayları (106 satırlı tablo/numaralı liste var mı)"
for f in docs/B_KOORDINASYON/B6_ARA_DEVIR_SERHLI.md docs/B_KOORDINASYON/KORANT_V51_BATU_NIHAI_DEVIR_2.md docs/B_KOORDINASYON/KORANT_ONLINE_V51_NIHAI_PLAN_VE_KABUL_REV04_SON.md docs/B_KOORDINASYON/KORANT_ONLINE_V51_NIHAI_PLAN_VE_PROMPTLAR_REV04.md docs/B_KOORDINASYON/KORANT_ONLINE_V51_NIHAI_PLAN_VE_PROMPTLAR_REV03.md docs/B_GOREV_MATRISI.md; do
  c=$(git log --all --format=%h -1 -- "$f"); [ -z "$c" ] && { echo "$f YOK"; continue; }
  n=$(git show $c:"$f" | grep -cE "^ *(\| *)?[0-9]{1,3}[.)|] ")
  mx=$(git show $c:"$f" | grep -oE "^ *(\| *)?[0-9]{1,3}[.)|] " | grep -oE "[0-9]+" | sort -n | tail -1)
  echo "$f @$c numarali_satir=$n en_buyuk_no=${mx:-0}"
done
