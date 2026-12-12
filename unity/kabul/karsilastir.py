#!/usr/bin/env python3
"""Web vitrini ile Unity vitrinini karşılaştırır (F1 kabul kapısı).

Girdi:  unity/kabul/web/<sahne>_<halk>_<G>x<Y>.png   (vitrin_cek.js, DPR 1)
        unity/kabul/unity/<sahne>_<halk>_<G>x<Y>.png (VitrinCek.cs, aynı piksel boyutu)
Çıktı:  <cikti>/<ad>_bindirme.png  (web ile Unity %50 karışım)
        <cikti>/<ad>_fark.png      (fark haritası: koyu = aynı, sarı/kırmızı = farklı)
        <cikti>/rapor.json         (görüntü başına SSIM, piksel fark %, ortalama fark; genel kapı sonucu)

Ölçüler:
  - SSIM: Wang ve ark. 2004; parlaklık (BT.601 Y) kanalı, 11×11 Gauss penceresi σ=1,5, K1=0,01, K2=0,03, L=255,
    yalnız geçerli bölge (kenar dolgusu yok). scikit-image varsa sonucu onunla da hesaplayıp rapora ekler
    (`ssim_skimage`); yoksa yalnız kendi uygulaması (yalnız numpy).
  - Piksel fark %: herhangi bir kanaldaki mutlak fark > --piksel-esik (0..255) olan piksellerin oranı.
Kapı: her görüntü için SSIM ≥ --ssim-esik ve fark % ≤ --fark-esik → GEÇTİ. Unity görüntüsü yoksa
"BEKLİYOR (Unity Editor yok)"; sahte GEÇTİ yazılmaz.

Kullanım:
  python3 unity/kabul/karsilastir.py                     # bütün çiftler
  python3 unity/kabul/karsilastir.py --oz-test --cikti /tmp/x   # kendi kendini sınar (web↔web, web↔bozulmuş)
Çıkış kodu: 0 GEÇTİ, 1 KALDI/hata, 2 BEKLİYOR.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

KOK = os.path.dirname(os.path.abspath(__file__))
BEKLIYOR = "BEKLİYOR (Unity Editor yok)"

# ---------------------------------------------------------------- ölçüler


def yukle(yol):
    with Image.open(yol) as im:
        return np.asarray(im.convert("RGB"), dtype=np.float64)


def parlaklik(rgb):
    return rgb[..., 0] * 0.299 + rgb[..., 1] * 0.587 + rgb[..., 2] * 0.114


def gauss_cekirdek(boyut=11, sigma=1.5):
    x = np.arange(boyut, dtype=np.float64) - (boyut - 1) / 2.0
    k = np.exp(-(x * x) / (2.0 * sigma * sigma))
    return k / k.sum()


def suz_gecerli(goruntu, k):
    """Ayrılabilir 2B evrişim, 'valid' bölge (sınır dolgusu yok)."""
    n = len(k)
    h, w = goruntu.shape
    if h < n or w < n:
        raise ValueError("görüntü SSIM penceresinden küçük")
    # yatay
    ara = np.zeros((h, w - n + 1))
    for i in range(n):
        ara += k[i] * goruntu[:, i:i + w - n + 1]
    # dikey
    son = np.zeros((h - n + 1, w - n + 1))
    for i in range(n):
        son += k[i] * ara[i:i + h - n + 1, :]
    return son


def ssim(a, b, L=255.0, K1=0.01, K2=0.03, pencere=11, sigma=1.5):
    """Ortalama SSIM ve SSIM haritası (a, b: aynı boyutlu gri görüntüler, 0..L)."""
    k = gauss_cekirdek(pencere, sigma)
    C1 = (K1 * L) ** 2
    C2 = (K2 * L) ** 2
    mu_a = suz_gecerli(a, k)
    mu_b = suz_gecerli(b, k)
    s_aa = suz_gecerli(a * a, k) - mu_a * mu_a
    s_bb = suz_gecerli(b * b, k) - mu_b * mu_b
    s_ab = suz_gecerli(a * b, k) - mu_a * mu_b
    harita = ((2 * mu_a * mu_b + C1) * (2 * s_ab + C2)) / ((mu_a ** 2 + mu_b ** 2 + C1) * (s_aa + s_bb + C2))
    return float(harita.mean()), harita


def ssim_skimage(a, b):
    try:
        from skimage.metrics import structural_similarity
    except Exception:
        return None
    return float(structural_similarity(a, b, data_range=255.0, gaussian_weights=True, sigma=1.5,
                                       use_sample_covariance=False))


def fark_olc(web, uni, piksel_esik):
    fark = np.abs(web - uni)
    maks = fark.max(axis=2)
    return {
        "fark_yuzde": float((maks > piksel_esik).mean() * 100.0),
        "ortalama_fark": float(fark.mean()),
        "en_buyuk_fark": float(maks.max()),
    }, maks


# ---------------------------------------------------------------- görseller


def bindirme_yaz(web, uni, yol):
    karisim = (web * 0.5 + uni * 0.5).clip(0, 255).astype(np.uint8)
    Image.fromarray(karisim).save(yol)


def fark_haritasi_yaz(maks, yol):
    """0 → siyah, artan fark → kırmızı → sarı → beyaz (görünürlük için ×4 kazanç)."""
    t = np.clip(maks * 4.0 / 255.0, 0.0, 1.0)
    r = np.clip(t * 3.0, 0, 1)
    g = np.clip(t * 3.0 - 1.0, 0, 1)
    b = np.clip(t * 3.0 - 2.0, 0, 1)
    rgb = (np.stack([r, g, b], axis=2) * 255).astype(np.uint8)
    Image.fromarray(rgb).save(yol)


# ---------------------------------------------------------------- karşılaştırma


def karsilastir(ad, web_yol, uni_yol, cikti, esikler):
    kayit = {"ad": ad, "web": os.path.relpath(web_yol, KOK), "unity": os.path.relpath(uni_yol, KOK)}
    if not os.path.exists(uni_yol):
        kayit["durum"] = BEKLIYOR
        return kayit
    web = yukle(web_yol)
    uni = yukle(uni_yol)
    if web.shape != uni.shape:
        kayit["durum"] = "KALDI"
        kayit["hata"] = f"boyut uyumsuz: web {web.shape[1]}x{web.shape[0]}, unity {uni.shape[1]}x{uni.shape[0]}"
        return kayit
    s, _ = ssim(parlaklik(web), parlaklik(uni))
    olc, maks = fark_olc(web, uni, esikler["piksel"])
    kayit["ssim"] = round(s, 6)
    sk = ssim_skimage(parlaklik(web), parlaklik(uni))
    if sk is not None:
        kayit["ssim_skimage"] = round(sk, 6)
    kayit.update({k: round(v, 4) for k, v in olc.items()})
    os.makedirs(cikti, exist_ok=True)
    kayit["bindirme"] = os.path.join(cikti, ad + "_bindirme.png")
    kayit["fark_haritasi"] = os.path.join(cikti, ad + "_fark.png")
    bindirme_yaz(web, uni, kayit["bindirme"])
    fark_haritasi_yaz(maks, kayit["fark_haritasi"])
    gecti = s >= esikler["ssim"] and olc["fark_yuzde"] <= esikler["fark"]
    kayit["durum"] = "GEÇTİ" if gecti else "KALDI"
    return kayit


def genel_durum(kayitlar):
    durumlar = [k["durum"] for k in kayitlar]
    if not durumlar:
        return "KALDI"
    if any(d == "KALDI" for d in durumlar):
        return "KALDI"
    if any(d == BEKLIYOR for d in durumlar):
        return BEKLIYOR
    return "GEÇTİ"


def rapor_yaz(cikti, kayitlar, esikler, ek=None):
    os.makedirs(cikti, exist_ok=True)
    rapor = {
        "kapi": genel_durum(kayitlar),
        "esikler": {"ssim_en_az": esikler["ssim"], "fark_yuzde_en_cok": esikler["fark"], "piksel_esik_0_255": esikler["piksel"]},
        "ssim_yontemi": "kendi: BT.601 Y, Gauss 11 σ1.5, K1 .01, K2 .03, geçerli bölge",
        "goruntuler": kayitlar,
    }
    if ek:
        rapor.update(ek)
    yol = os.path.join(cikti, "rapor.json")
    with open(yol, "w", encoding="utf-8") as f:
        json.dump(rapor, f, ensure_ascii=False, indent=2)
    return rapor, yol


def ciftler(web_dizin, uni_dizin):
    for ad in sorted(os.listdir(web_dizin)):
        if ad.lower().endswith(".png"):
            yield ad[:-4], os.path.join(web_dizin, ad), os.path.join(uni_dizin, ad)


# ---------------------------------------------------------------- öz sınama


def bozulmus(yol, hedef):
    """Bulanıklaştır + 2 px kaydır + gürültü (tohum sabit)."""
    with Image.open(yol) as im:
        im = im.convert("RGB").filter(ImageFilter.GaussianBlur(1.5))
        a = np.asarray(im, dtype=np.float64)
    a = np.roll(a, 2, axis=1)
    rng = np.random.default_rng(1234)
    a = np.clip(a + rng.normal(0, 12, a.shape), 0, 255).astype(np.uint8)
    Image.fromarray(a).save(hedef)


def oz_test(web_dizin, cikti, esikler):
    adlar = [a for a, _, _ in ciftler(web_dizin, web_dizin)]
    if not adlar:
        print("öz sınama: web görüntüsü yok", file=sys.stderr)
        return 1
    ad = adlar[0]
    web_yol = os.path.join(web_dizin, ad + ".png")
    os.makedirs(cikti, exist_ok=True)
    boz_yol = os.path.join(cikti, ad + "_bozuk.png")
    bozulmus(web_yol, boz_yol)
    ayni = karsilastir(ad + "_kendisi", web_yol, web_yol, cikti, esikler)
    boz = karsilastir(ad + "_bozuk", web_yol, boz_yol, cikti, esikler)
    eksik = karsilastir(ad + "_eksik", web_yol, os.path.join(cikti, "yok.png"), cikti, esikler)
    kontroller = {
        "kendisi_ssim_1": ayni.get("ssim") == 1.0,
        "kendisi_fark_0": ayni.get("fark_yuzde") == 0.0,
        "kendisi_GECTI": ayni["durum"] == "GEÇTİ",
        "bozuk_ssim_dusuk": boz.get("ssim", 1.0) < esikler["ssim"],
        "bozuk_KALDI": boz["durum"] == "KALDI",
        "eksik_BEKLIYOR": eksik["durum"] == BEKLIYOR,
    }
    rapor, yol = rapor_yaz(cikti, [ayni, boz, eksik], esikler, {"oz_test": kontroller})
    print(json.dumps({"oz_test": kontroller, "kendisi": {k: ayni.get(k) for k in ("ssim", "ssim_skimage", "fark_yuzde")},
                      "bozuk": {k: boz.get(k) for k in ("ssim", "ssim_skimage", "fark_yuzde")}}, ensure_ascii=False, indent=2))
    print("rapor:", yol)
    return 0 if all(kontroller.values()) else 1


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--web", default=os.path.join(KOK, "web"))
    ap.add_argument("--unity", default=os.path.join(KOK, "unity"))
    ap.add_argument("--cikti", default=os.path.join(KOK, "unity", "karsilastirma"))
    ap.add_argument("--ssim-esik", type=float, default=0.90, help="görüntü başına en az SSIM (varsayılan 0.90)")
    ap.add_argument("--fark-esik", type=float, default=10.0, help="görüntü başına en çok piksel fark yüzdesi (varsayılan 10)")
    ap.add_argument("--piksel-esik", type=float, default=24.0, help="farklı sayılan kanal farkı, 0..255 (varsayılan 24)")
    ap.add_argument("--oz-test", action="store_true", help="web↔web, web↔bozulmuş ve eksik Unity görüntüsü ile kendini sınar")
    a = ap.parse_args()
    esikler = {"ssim": a.ssim_esik, "fark": a.fark_esik, "piksel": a.piksel_esik}

    if a.oz_test:
        return oz_test(a.web, a.cikti, esikler)

    kayitlar = [karsilastir(ad, w, u, a.cikti, esikler) for ad, w, u in ciftler(a.web, a.unity)]
    rapor, yol = rapor_yaz(a.cikti, kayitlar, esikler)
    for k in kayitlar:
        ek = f"SSIM {k['ssim']:.4f}  fark %{k['fark_yuzde']:.2f}" if "ssim" in k else k.get("hata", "")
        print(f"{k['ad']:<28} {k['durum']:<28} {ek}")
    print("KAPI:", rapor["kapi"], "→", yol)
    return {"GEÇTİ": 0, BEKLIYOR: 2}.get(rapor["kapi"], 1)


if __name__ == "__main__":
    sys.exit(main())
