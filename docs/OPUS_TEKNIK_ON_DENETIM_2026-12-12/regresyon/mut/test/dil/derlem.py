# F-004: kaba derlem — oyun-son/js ve oyun-son/shared'deki Türkçe harfli dizge sabitleri (şablonlarda ${…} → 5, HTML etiketleri
# arası parçalar). Ekranda görünen metnin tam listesi değildir; çeviri motoru/sözlük değişikliğinin geniş etkisini ölçmek için.
# Kullanım: python3 test/dil/derlem.py oyun-son > /tmp/derlem.txt
import re, glob, sys
R = sys.argv[1] if len(sys.argv) > 1 else 'oyun-son'
out = set()
for f in glob.glob(R + '/js/*.js') + glob.glob(R + '/shared/*.js'):
    if f.endswith('-png.js') or 'i18n' in f: continue
    s = open(f, encoding='utf8').read()
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`", s):
        t = m.group(1) or m.group(2) or m.group(3) or ''
        if m.group(3) is not None:
            t = re.sub(r'\$\{[^{}]*(\{[^{}]*\}[^{}]*)*\}', '5', t)
            if '<' in t or '${' in t:
                for piece in re.split(r'<[^>]*>', t):
                    piece = piece.strip()
                    if re.search('[çğıöşüÇĞİÖŞÜ]', piece) and len(piece) < 400: out.add(piece)
                continue
        t = t.strip()
        if re.search('[çğıöşüÇĞİÖŞÜ]', t) and len(t) < 400 and '\n' not in t: out.add(t)
print('\n'.join(sorted(out)))
