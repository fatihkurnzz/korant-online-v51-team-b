#!/usr/bin/env python3
# KorantSembol.ttf üretici. Unity bu klasörü ("Kaynak~") içe aktarmaz.
#
# Neden: Cinzel / SourceSerif4 / Roboto'da olmayan 46–49 sembol (TASARIM_JETONLARI.md "eksik semboller")
# TMP'de kare kutu olarak çıkar. Çözüm: yalnız bu sembolleri içeren küçük bir OFL font; Unity'de
# Assets/Editor/Arayuz/SembolYedegi.cs bundan statik bir TMP_FontAsset üretip 6 SDF varlığının yedek listesine ekler.
#
# Kaynaklar (hepsi SIL Open Font License 1.1, github.com/google/fonts/main/ofl/...):
#   NotoSansSymbols2-Regular.ttf, NotoSansSymbols[wght].ttf, NotoSansMath-Regular.ttf,
#   NotoSans[wdth,wght].ttf, NotoEmoji[wght].ttf
# OFL gereği: üretilen font "Noto" adını taşımaz (Reserved Font Name yok ama yine de ayrı ad), lisans metni yanında
# (OFL.txt) ve name tablosunda (ID 13/14) bulunur.
#
# Kullanım:  python3 -I sembol_font_uret.py <kaynak_font_klasoru> <cikti.ttf>
import sys
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.varLib import instancer

SEMBOLLER = "‰₺←↑→↓↵≈⋯⏱▲▴▶▼▾◀◆◈◉◎★☠☣♀♂♥♪⚑⚔⚠⚡⛓✂✊✎✓✕✖✚✦✧✶❄❖❤⤓⬆⬇⭐"

# Öncelik sırası: ilk kapsayan kaynak kullanılır.
KAYNAKLAR = [
    ("NotoSansSymbols2-Regular.ttf", None),
    ("NotoSansSymbols-var.ttf", {"wght": 400}),
    ("NotoSansMath-Regular.ttf", None),
    ("NotoSans-var.ttf", {"wght": 400, "wdth": 100}),
    ("NotoEmoji-var.ttf", {"wght": 400}),
]
UPM = 1000
YUKSELEN, ALCALAN = 1069, -293  # Noto Sans dikey ölçüleri (UPM 1000)


def yukle(klasor, ad, eksenler):
    f = TTFont(klasor + "/" + ad)
    if eksenler and "fvar" in f:
        var = {a.axisTag for a in f["fvar"].axes}
        f = instancer.instantiateVariableFont(f, {k: v for k, v in eksenler.items() if k in var})
    return f


def main():
    klasor, cikti = sys.argv[1], sys.argv[2]
    fontlar = [(ad, yukle(klasor, ad, ek)) for ad, ek in KAYNAKLAR]
    sira = [".notdef", "space"]
    cmap = {0x20: "space"}
    glifler, olcu = {}, {}

    p = TTGlyphPen(None)
    glifler[".notdef"] = p.glyph()
    olcu[".notdef"] = (500, 0)
    glifler["space"] = TTGlyphPen(None).glyph()
    olcu["space"] = (260, 0)

    kaynak_rapor = {}
    for ch in SEMBOLLER:
        cp = ord(ch)
        for ad, f in fontlar:
            fcmap = f.getBestCmap()
            if cp not in fcmap:
                continue
            gad = fcmap[cp]
            gs = f.getGlyphSet()
            olcek = UPM / f["head"].unitsPerEm
            pen = TTGlyphPen(None)
            kayit = DecomposingRecordingPen(gs)  # bileşik glifler açılır (yeni fontta kaynak glif yok)
            gs[gad].draw(kayit)
            kayit.replay(TransformPen(pen, (olcek, 0, 0, olcek, 0, 0)))
            yeni = "uni%04X" % cp if cp <= 0xFFFF else "u%05X" % cp
            glifler[yeni] = pen.glyph()
            genislik, lsb = f["hmtx"][gad]
            olcu[yeni] = (round(genislik * olcek), round(lsb * olcek))
            sira.append(yeni)
            cmap[cp] = yeni
            kaynak_rapor[ch] = ad
            break
        else:
            raise SystemExit("kapsanmayan sembol: %s U+%04X" % (ch, cp))

    fb = FontBuilder(UPM, isTTF=True)
    fb.setupGlyphOrder(sira)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glifler)
    # lsb glif sınır kutusundan yeniden hesaplanır
    glyf = fb.font["glyf"]
    hmtx = {}
    for g in sira:
        gl = glyf[g]
        gl.recalcBounds(glyf)
        hmtx[g] = (olcu[g][0], getattr(gl, "xMin", 0) or 0)
    fb.setupHorizontalMetrics(hmtx)
    fb.setupHorizontalHeader(ascent=YUKSELEN, descent=ALCALAN)
    lisans = open(klasor + "/OFL.txt", encoding="utf-8").read().splitlines()[0]
    fb.setupNameTable({
        "familyName": "Korant Sembol",
        "styleName": "Regular",
        "uniqueFontIdentifier": "KorantSembol-Regular-1.0",
        "fullName": "Korant Sembol Regular",
        "psName": "KorantSembol-Regular",
        "version": "Version 1.000",
        "copyright": "Glifler: Noto Sans Symbols 2 / Symbols / Math / Sans / Emoji. " + lisans,
        "licenseDescription": "This Font Software is licensed under the SIL Open Font License, Version 1.1.",
        "licenseInfoURL": "https://openfontlicense.org",
    })
    fb.setupOS2(sTypoAscender=YUKSELEN, sTypoDescender=ALCALAN, sTypoLineGap=0,
                usWinAscent=YUKSELEN, usWinDescent=-ALCALAN, fsType=0)
    fb.setupPost()
    fb.save(cikti)

    # doğrulama
    f = TTFont(cikti)
    eksik = [c for c in SEMBOLLER if ord(c) not in f.getBestCmap()]
    if eksik:
        raise SystemExit("eksik: " + "".join(eksik))
    for ch in SEMBOLLER:
        print("U+%04X %s <- %s" % (ord(ch), ch, kaynak_rapor[ch]))
    print("tamam: %d sembol, %s" % (len(SEMBOLLER), cikti))


if __name__ == "__main__":
    main()
