#!/usr/bin/env bash
# OPUS3-S2: calistir.sh adımlarının atlanan (skip) ve başarısız testleri nasıl hükme bağladığı. GERÇEK satırlar izole kopyanın
# test/calistir.sh'ından sed ile alınıp aynı sonuc() tanımıyla eval edilir; sentetik test dosyaları YALNIZ izole kopyaya eklenir.
# bash s2_rc_skip.sh <kopya_kök> <kanıt_dizini>
set -u; KOK="$1"; KN="$2"; mkdir -p "$KN"; R="$KOK/test/calistir.sh"
satir(){ sed -n "${1}p" "$R"; }
kos(){ # $1 senaryo $2 satır no $3 beklenen
  local LOG; LOG=$(mktemp -d); HATA=0; cd "$KOK" || exit 9; NODE="node --experimental-default-type=module"
  sonuc(){ printf '%-44s %s\n' "$1" "$2" >> "$LOG/ozet.txt"; [ "$2" = GECTI ] || HATA=1; }
  eval "$(satir $2)"; local h; h=$(awk '{print $NF}' "$LOG/ozet.txt" | tail -1)
  local det; det=$(grep -h -E "^# (tests|pass|fail|skipped)|OK|FAILED|skipped" "$LOG"/*.log 2>/dev/null | tr '\n' ' ' | cut -c1-160)
  printf '%s\tsatır %s\t%s\t%s\tHATA=%s\t%s\n' "$1" "$2" "$3" "$h" "$HATA" "$det" | tee -a "$KN/s2_rc_skip.tsv"; rm -rf "$LOG"; }
: > "$KN/s2_rc_skip.tsv"
P="$KOK/test/pve/zz_opus3_sentetik.test.mjs"; S="$KOK/test/sunucu/savas_otorite.test.mjs"; Sb="$S.opus3yedek"
H="$KOK/tools/kabul/holdout_on_kontrol_test.py"; Hb="$H.opus3yedek"
# --- satır 50: node --test test/pve/*.test.mjs
kos "A0 taban (sentetik yok)" 50 GECTI
printf "import test from 'node:test';\ntest('sentetik atlanan', { skip: 'opus3: koşulmadı' }, () => { throw new Error('koşmamalıydı'); });\n" > "$P"
kos "A1 pve: 1 test ATLANDI" 50 KALDI
printf "import test from 'node:test';\ntest('sentetik başarısız', () => { throw new Error('opus3'); });\n" > "$P"
kos "A2 pve: 1 test başarısız (pozitif kontrol)" 50 KALDI
printf "import test from 'node:test';\ntest('sentetik todo', { todo: 'opus3' }, () => { throw new Error('todo hata'); });\n" > "$P"
kos "A3 pve: todo + hata" 50 KALDI
rm -f "$P"
# --- satır 78: savas_otorite (sunucu dizininde node --test) — dosyanın sonuna atlanan test eklenir
cp "$S" "$Sb"; printf "\ntest('opus3 sentetik atlanan', { skip: 'opus3' }, () => {});\n" >> "$S"
kos "B1 savas_otorite: +1 atlanan" 78 KALDI
cp "$Sb" "$S"; printf "\ntest('opus3 sentetik başarısız', () => { throw new Error('opus3'); });\n" >> "$S"
kos "B2 savas_otorite: +1 başarısız (pozitif kontrol)" 78 KALDI
cp "$Sb" "$S"; rm -f "$Sb"
# --- satır 54: holdout_on_kontrol_test.py (unittest) — sentetik atlanan sınıf eklenir
cp "$H" "$Hb"; python3 - "$H" <<'PY'
import sys; p=sys.argv[1]; s=open(p).read()
ek = "\nclass Opus3Sentetik(unittest.TestCase):\n    @unittest.skip('opus3: koşulmadı')\n    def test_atlanan(self):\n        raise AssertionError('koşmamalıydı')\n"
i = s.rfind("if __name__"); s = s[:i] + ek + "\n" + s[i:] if i >= 0 else s + ek; open(p,'w').write(s)
PY
kos "C1 holdout ön kontrol testi: +1 atlanan (unittest)" 54 KALDI
cp "$Hb" "$H"; python3 - "$H" <<'PY'
import sys; p=sys.argv[1]; s=open(p).read()
ek = "\nclass Opus3Sentetik(unittest.TestCase):\n    def test_hata(self):\n        raise AssertionError('opus3')\n"
i = s.rfind("if __name__"); s = s[:i] + ek + "\n" + s[i:] if i >= 0 else s + ek; open(p,'w').write(s)
PY
kos "C2 holdout ön kontrol testi: +1 başarısız (pozitif kontrol)" 54 KALDI
cp "$Hb" "$H"; rm -f "$Hb"
git -C "$KOK" status --short | head -5 > "$KN/s2_kopya_git_status_son.txt"; echo "kopya temiz mi: $(wc -l < "$KN/s2_kopya_git_status_son.txt") değişiklik" | tee -a "$KN/s2_rc_skip.tsv"
# --- satır 51: test/denge/kabul_test.py (unittest, cd test/denge) — sentetik atlanan sınıf
KT="$KOK/test/denge/kabul_test.py"; cp "$KT" "$KT.opus3yedek"; python3 - "$KT" <<'PY'
import sys; p=sys.argv[1]; s=open(p).read()
ek = "\nclass Opus3Sentetik(unittest.TestCase):\n    @unittest.skip('opus3: koşulmadı')\n    def test_atlanan(self):\n        raise AssertionError('koşmamalıydı')\n"
i = s.rfind("if __name__"); s = s[:i] + ek + "\n" + s[i:] if i >= 0 else s + ek; open(p,'w').write(s)
PY
kos "D1 Meydan kabul_test.py: +1 atlanan (unittest)" 51 KALDI
cp "$KT.opus3yedek" "$KT"; rm -f "$KT.opus3yedek"
git -C "$KOK" status --short | grep -v "node_modules\|__pycache__" > "$KN/s2_kopya_izlenen_degisiklik.txt"; echo "izlenen dosya değişikliği: $(wc -l < "$KN/s2_kopya_izlenen_degisiklik.txt")" | tee -a "$KN/s2_rc_skip.tsv"
