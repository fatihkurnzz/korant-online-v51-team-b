#!/bin/bash
# deneme kökü: /tmp/k_den_<ad>/oyun-son/shared = çalışma ağacının shared'i + items.js'te Iron Impact atk dizisi değiştirilmiş
# kullanım: deneme_kok.sh <ad> '<eski dizi metni>' '<yeni dizi metni>'
set -e; D=/tmp/k_den_$1/oyun-son; rm -rf /tmp/k_den_$1; mkdir -p $D
cp -r /home/claude/wt4/k_esya/oyun-son/shared $D/
python3 - "$D/shared/items.js" "$2" "$3" <<'P'
import sys; p,a,b=sys.argv[1:]; s=open(p).read(); assert s.count(a)==1,(a,s.count(a)); open(p,'w').write(s.replace(a,b))
P
echo $D
