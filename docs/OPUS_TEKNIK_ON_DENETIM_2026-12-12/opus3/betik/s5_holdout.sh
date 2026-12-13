#!/usr/bin/env bash
# OPUS3-S5 (P9-D): tools/kabul/holdout_on_kontrol.py kapalı hüküm (fail-closed) — YALNIZ açık kaynak araç + SENTETİK tohum/manifest/taahhüt.
# Gizli tohum, taahhüt ön-imgesi, özel log, resmi holdout koşusu YOK. Ağaç: izole kopya git deposu (bd6491ac içeriği).
# bash s5_holdout.sh <kopya_kök> <kanıt_dizini>
set -u; K="$1"; KN="$2"; mkdir -p "$KN"; cd "$K"; A=$(git rev-parse HEAD); T=$(mktemp -d)
H1=""; for i in $(seq 0 15); do H1="$H1 --h1-blok-tohumu $((3201000001+2000000*i))"; done
TOH="--r28-seed 2900000001 --r29-seed 3000000001 $H1 --koz-seed 3601000001"
python3 -B tools/kabul/b2_girdi_esitligi.py uret --kok "$K" > "$T/man.json"
: > "$KN/s5.tsv"; printf 'senaryo\tbeklenen\trc\tkosuya_hazir\tdenetimler\n' >> "$KN/s5.tsv"
kos(){ local ad="$1" bek="$2"; shift 2; local r="$T/r.json"; rm -f "$r"; env "${ENVX[@]}" python3 -B tools/kabul/holdout_on_kontrol.py "$@" --rapor "$r" >"$T/out.txt" 2>"$T/err.txt"; local rc=$?
  local kh dn; kh=$(python3 -c "import json,sys;d=json.load(open('$r'));print(d.get('kosuya_hazir'))" 2>/dev/null || echo RAPOR_YOK)
  dn=$(python3 -c "import json;d=json.load(open('$r'));print(' '.join(k.split('_')[0]+'='+v['durum'] for k,v in d['denetimler'].items()))" 2>/dev/null || head -c 120 "$T/err.txt")
  printf '%s\t%s\t%s\t%s\t%s\n' "$ad" "$bek" "$rc" "$kh" "$dn" | tee -a "$KN/s5.tsv"; cp "$r" "$KN/$(echo "$ad" | cut -d' ' -f1).json" 2>/dev/null; ENVX=(); }
ENVX=()
kos "H0 deneme pozitif kontrol" "RC0 hazır" --aday $A $TOH --deneme
kos "H1 holdout: taahhüt yok, manifest yok" "RC1" --aday $A $TOH
kos "H2 holdout: manifest var, taahhüt yok (UNKNOWN g)" "RC1" --aday $A $TOH --girdi-manifesti "$T/man.json"
head -c 64 /dev/urandom > "$T/sentetik_taahhut.bin"
kos "H3 holdout: sentetik taahhüt dosyası (varsayılan beklenen taahhütle uyuşmaz)" "RC1" --aday $A $TOH --girdi-manifesti "$T/man.json" --taahhut-dosyasi "$T/sentetik_taahhut.bin"
SH=$(sha256sum "$T/sentetik_taahhut.bin" | cut -d' ' -f1)
kos "H4 holdout: --taahhut <sentetik dosyanın kendi SHA'sı> ile beklenen taahhüt geçersiz kılındı" "RC1 beklenir (beklenen taahhüt CLI'dan değiştirilmemeli)" --aday $A $TOH --girdi-manifesti "$T/man.json" --taahhut-dosyasi "$T/sentetik_taahhut.bin" --taahhut "$SH"
python3 - "$T/man.json" "$T/man_yanlis.json" "$T/man_eksik.json" "$T/man_sema.json" <<'PY'
import json,sys; m=json.load(open(sys.argv[1])); k=sorted(m['girdiler'])[3]
y=json.loads(json.dumps(m)); y['girdiler'][k]='0'*64; json.dump(y,open(sys.argv[2],'w'))
e=json.loads(json.dumps(m)); del e['girdiler'][k]; e['dosya_sayisi']=len(e['girdiler']); json.dump(e,open(sys.argv[3],'w'))
s=json.loads(json.dumps(m)); s['sema']='korant-b2-girdi/1'; json.dump(s,open(sys.argv[4],'w'))
PY
kos "H5 holdout: manifestte yanlış SHA" "RC1, h=KALDI" --aday $A $TOH --girdi-manifesti "$T/man_yanlis.json" --taahhut-dosyasi "$T/sentetik_taahhut.bin" --taahhut "$SH"
kos "H6 holdout: manifestte eksik girdi (sayı tutarlı)" "RC1, h=KALDI" --aday $A $TOH --girdi-manifesti "$T/man_eksik.json" --taahhut-dosyasi "$T/sentetik_taahhut.bin" --taahhut "$SH"
kos "H7 holdout: manifest şeması yanlış" "RC1" --aday $A $TOH --girdi-manifesti "$T/man_sema.json" --taahhut-dosyasi "$T/sentetik_taahhut.bin" --taahhut "$SH"
kos "H8 yanlış aday SHA" "RC1, a=KALDI" --aday 0123456789abcdef0123456789abcdef01234567 $TOH --girdi-manifesti "$T/man.json" --deneme
echo x > "$K/opus3_kirli.txt"; kos "H9 kirli ağaç (izlenmeyen dosya)" "RC1, a=KALDI" --aday $A $TOH --deneme; rm -f "$K/opus3_kirli.txt"
mkdir -p "$T/bin"; for c in python3 env; do ln -sf "$(command -v $c)" "$T/bin/$c"; done
ENVX=(PATH="$T/bin"); kos "H10 git çalışmıyor (PATH'te yok) — deneme" "RC1, a=BILINMIYOR" --aday $A $TOH --deneme
kos "H11 r28 tohumu aralık dışı" "RC1, d=KALDI" --aday $A --r28-seed 5 --r29-seed 3000000001 $H1 --koz-seed 3601000001 --deneme
kos "H12 Köz tohumu eksik (verilmedi)" "RC1" --aday $A --r28-seed 2900000001 --r29-seed 3000000001 $H1 --deneme
kos "H13 deneme kipinde YANLIŞ SHA'lı manifest" "RC1 (deneme h bilinmeyebilir ama yanlış olamaz)" --aday $A $TOH --girdi-manifesti "$T/man_yanlis.json" --deneme
kos "H14 holdout: tam set (sentetik taahhüt + geçersiz kılma + doğru manifest) — H4 tekrar, rapor işareti" "-" --aday $A $TOH --girdi-manifesti "$T/man.json" --taahhut-dosyasi "$T/sentetik_taahhut.bin" --taahhut "$SH"
python3 -c "import json;d=json.load(open('$KN/H14.json'));g=d['denetimler']['g_taahhut'];print('H14 g ayrıntı:', json.dumps(g,ensure_ascii=False)[:600]); print('rapor anahtarları:', list(d.keys()))" | tee -a "$KN/s5.tsv"
echo "ağaç sonda: $(git status --short | wc -l) değişiklik" | tee -a "$KN/s5.tsv"; rm -rf "$T"
