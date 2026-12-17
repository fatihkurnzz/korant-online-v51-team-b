"""T06: Yerel girişteki yazıların TTF kapsamı. Python 3 ve fontTools gerekir."""
from pathlib import Path
import re
from fontTools.ttLib import TTFont

assets = Path(__file__).resolve().parents[1] / "KorantKesit" / "Assets"
kurulum = (assets / "Editor/YerelKurulum.cs").read_text(encoding="utf-8")
fontlar = set(re.findall(r'Getir<Font>\("Assets/([^"]+\.ttf)"\)', kurulum))
if not fontlar:
    raise SystemExit("YerelKurulum yazı tipi yolları bulunamadı")

# Yerel sahne ve menü köprüsünün sabit metinleri. Dinamik adlar ayrıca sınanır.
kaynaklar = list((assets / "Scripts/Sahne").glob("YerelGiris*.cs"))
kaynaklar += list((assets / "Scripts/Motor").glob("DunyaMotoru.*.cs"))
karakterler = set("ÇĞİÖŞÜçğıöşüÂâÎîÛû") | {chr(i) for i in range(32, 127)}
for dosya in kaynaklar:
    for satir in dosya.read_text(encoding="utf-8").splitlines():
        if not satir.lstrip().startswith("//"):
            karakterler.update(c for c in satir if ord(c)>127 and c.isprintable())

hatalar = []
for ad in sorted(fontlar):
    with TTFont(assets / ad) as font:
        tablo = font.getBestCmap()
        eksik = [c for c in sorted(karakterler) if tablo.get(ord(c), ".notdef") == ".notdef"]
        if eksik:
            hatalar.append(f"{ad} eksik karakterler {' '.join(eksik)}")
        else:
            print(f"{ad} · {len(karakterler)} karakter doğrulandı")
if hatalar:
    raise SystemExit("\n".join(hatalar))
