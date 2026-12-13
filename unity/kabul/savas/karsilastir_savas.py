#!/usr/bin/env python3
"""Savaş HUD'u kabul kapısı: web (yalnız HUD) ↔ Unity (SavasHudCek.cs) karşılaştırması, maskeyle.

karsilastir.py maske desteklemediği için bu sarmalayıcı onu DEĞİŞTİRMEDEN içe aktarır: maske bölgelerini
(maske.json) her iki görüntüde aynı dolgu rengiyle boyar, geçici kopyaları karsilastir.karsilastir() ile ölçer
(aynı SSIM / piksel fark / eşikler / BEKLİYOR kuralı), raporu karsilastir.rapor_yaz() ile yazar.

Girdi:  unity/kabul/savas/web/<an>_<halk>_<G>x<Y>_yalnizhud.png    (savas_cek.js, DPR 1)
        unity/kabul/savas/unity/<an>_<halk>_<G>x<Y>_yalnizhud.png  (SavasHudCek.cs, aynı piksel boyutu)
Çıktı:  unity/kabul/savas/unity/karsilastirma/{<ad>_bindirme.png, <ad>_fark.png, rapor.json}
Unity görüntüsü yoksa "BEKLİYOR (Unity Editor yok)"; sahte GEÇTİ yazılmaz.

Kullanım:
  python3 unity/kabul/savas/karsilastir_savas.py
  python3 unity/kabul/savas/karsilastir_savas.py --oz-test --cikti /tmp/x
Çıkış kodu: 0 GEÇTİ, 1 KALDI/hata, 2 BEKLİYOR.
"""
import argparse
import json
import os
import re
import shutil
import sys
import tempfile

sys.dont_write_bytecode = True  # unity/kabul/__pycache__ üretme
SAVAS = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(SAVAS))
import karsilastir as k  # noqa: E402  (unity/kabul/karsilastir.py, değiştirilmez)

import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

AD = re.compile(r"^(?P<an>[a-z]+)_(?P<halk>[a-z]+)_(?P<g>\d+)x(?P<y>\d+)_yalnizhud$")


def renk(hex_):
    h = hex_.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def maske_oku(yol):
    with open(yol, encoding="utf-8") as f:
        return json.load(f)


def duzen_oku(yol):
    if not os.path.exists(yol):
        return {}
    with open(yol, encoding="utf-8") as f:
        return json.load(f)


def olcum(duzen, an, halk, boyut):
    a = (duzen.get("anlar") or {}).get(an) or {}
    for h, v in a.items():
        if h.lower() == halk.lower() and isinstance(v, dict):
            return v.get(boyut) or {}
    return {}


def kutular(maske, duzen, an, halk, boyut):
    """Bu görüntüye düşen maske dikdörtgenleri (piksel, x0,y0,x1,y1) ve açıklamaları."""
    sonuc = []
    oge = {}
    for o in olcum(duzen, an, halk, boyut).get("ogeler") or []:
        if o.get("gorunur", True) and o.get("css_px"):
            oge[o["id"]] = o["css_px"]
    for b in maske.get("bolgeler") or []:
        if b.get("anlar") and an not in b["anlar"]:
            continue
        if b.get("boyutlar") and boyut not in b["boyutlar"]:
            continue
        d = float(b.get("dolgu_px", maske.get("dolgu_px", 0)))
        dl = []
        if b.get("kutu"):
            dl.append(b["kutu"])
        for kimlik in b.get("ogeler") or []:
            if kimlik.endswith("*"):
                dl += [c for i, c in oge.items() if i.startswith(kimlik[:-1])]
            elif kimlik in oge:
                dl.append(oge[kimlik])
        for c in dl:
            r = (c["x"] - d, c["y"] - d, c["x"] + c["g"] + d, c["y"] + c["yuk"] + d)
            sonuc.append({"ad": b.get("ad", ""), "px": [round(v, 1) for v in r]})
    return sonuc


def maskele(kaynak, hedef, bolgeler, dolgu):
    with Image.open(kaynak) as im:
        a = np.array(im.convert("RGB"))
    h, w = a.shape[:2]
    for b in bolgeler:
        x0, y0, x1, y1 = b["px"]
        x0, y0 = max(0, int(np.floor(x0))), max(0, int(np.floor(y0)))
        x1, y1 = min(w, int(np.ceil(x1))), min(h, int(np.ceil(y1)))
        if x1 > x0 and y1 > y0:
            a[y0:y1, x0:x1] = dolgu
    Image.fromarray(a).save(hedef)


def ciftler(web_dizin, uni_dizin):
    for ad, w, u in k.ciftler(web_dizin, uni_dizin):
        if ad.endswith("_yalnizhud"):
            yield ad, w, u


def olc(ad, web_yol, uni_yol, cikti, esikler, maske, duzen, gecici):
    m = AD.match(ad)
    bolgeler = kutular(maske, duzen, m["an"], m["halk"], f"{m['g']}x{m['y']}") if m else []
    if not os.path.exists(uni_yol):
        kayit = k.karsilastir(ad, web_yol, uni_yol, cikti, esikler)  # → BEKLİYOR
    elif not bolgeler:
        kayit = k.karsilastir(ad, web_yol, uni_yol, cikti, esikler)
    else:
        dolgu = renk(maske.get("dolgu_rengi", "#000000"))
        mw = os.path.join(gecici, ad + "_web.png")
        mu = os.path.join(gecici, ad + "_unity.png")
        maskele(web_yol, mw, bolgeler, dolgu)
        try:
            maskele(uni_yol, mu, bolgeler, dolgu)
        except Exception as e:  # bozuk/okunamayan Unity çıktısı
            return {"ad": ad, "durum": "KALDI", "hata": f"unity görüntüsü okunamadı: {e}"}
        kayit = k.karsilastir(ad, mw, mu, cikti, esikler)
        kayit["web"] = os.path.relpath(web_yol, k.KOK)
        kayit["unity"] = os.path.relpath(uni_yol, k.KOK)
    kayit["maske"] = bolgeler
    return kayit


def calistir(web, uni, cikti, esikler, maske, duzen):
    gecici = tempfile.mkdtemp(prefix="savas_maske_")
    try:
        kayitlar = [olc(ad, w, u, cikti, esikler, maske, duzen, gecici) for ad, w, u in ciftler(web, uni)]
    finally:
        shutil.rmtree(gecici, ignore_errors=True)
    return kayitlar


def oz_test(a, esikler, maske, duzen):
    """web↔web (maskeli) GEÇTİ, web↔bozulmuş KALDI, eksik Unity BEKLİYOR olmalı."""
    adlar = [x for x in ciftler(a.web, a.web)]
    if not adlar:
        print("web görüntüsü yok")
        return 1
    ad, w, _ = adlar[0]
    gec = tempfile.mkdtemp(prefix="savas_oz_")
    try:
        ayni = olc(ad, w, w, a.cikti, esikler, maske, duzen, gec)
        boz = os.path.join(gec, ad + ".png")
        k.bozulmus(w, boz)
        bozuk = olc(ad, w, boz, a.cikti, esikler, maske, duzen, gec)
        eksik = olc(ad, w, os.path.join(gec, "yok.png"), a.cikti, esikler, maske, duzen, gec)
    finally:
        shutil.rmtree(gec, ignore_errors=True)
    kontroller = {
        "web↔web GEÇTİ": ayni["durum"] == "GEÇTİ",
        "web↔bozulmuş KALDI": bozuk["durum"] == "KALDI",
        "eksik Unity BEKLİYOR": eksik["durum"] == k.BEKLIYOR,
        "kapı BEKLİYOR (eksik varken)": k.genel_durum([ayni, eksik]) == k.BEKLIYOR,
    }
    for ad_, ok in kontroller.items():
        print(f"{'TAMAM' if ok else 'HATA ':<6} {ad_}")
    return 0 if all(kontroller.values()) else 1


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--web", default=os.path.join(SAVAS, "web"))
    ap.add_argument("--unity", default=os.path.join(SAVAS, "unity"))
    ap.add_argument("--cikti", default=os.path.join(SAVAS, "unity", "karsilastirma"))
    ap.add_argument("--maske", default=os.path.join(SAVAS, "maske.json"))
    ap.add_argument("--duzen", default=os.path.join(SAVAS, "savas_duzeni.json"))
    ap.add_argument("--ssim-esik", type=float, default=0.90)
    ap.add_argument("--fark-esik", type=float, default=10.0)
    ap.add_argument("--piksel-esik", type=float, default=24.0)
    ap.add_argument("--oz-test", action="store_true")
    a = ap.parse_args()
    esikler = {"ssim": a.ssim_esik, "fark": a.fark_esik, "piksel": a.piksel_esik}
    maske = maske_oku(a.maske)
    duzen = duzen_oku(a.duzen)

    if a.oz_test:
        return oz_test(a, esikler, maske, duzen)

    kayitlar = calistir(a.web, a.unity, a.cikti, esikler, maske, duzen)
    rapor, yol = k.rapor_yaz(a.cikti, kayitlar, esikler, {
        "kapsam": "savaş HUD'u, yalnız HUD (#stage gizli, zemin #120d09); 5 an × 2 halk × 2 boyut",
        "maske": os.path.relpath(a.maske, k.KOK),
    })
    for x in kayitlar:
        ek = f"SSIM {x['ssim']:.4f}  fark %{x['fark_yuzde']:.2f}" if "ssim" in x else x.get("hata", "")
        print(f"{x['ad']:<40} {x['durum']:<28} {ek}")
    print("KAPI:", rapor["kapi"], "→", yol)
    return {"GEÇTİ": 0, k.BEKLIYOR: 2}.get(rapor["kapi"], 1)


if __name__ == "__main__":
    sys.exit(main())
