#!/usr/bin/env python3
"""
Korant Online V51 — Canonical 16:9 Visual Fidelity Measurement Script
Measures PixelSim (%), MAE, and Wang-Bovik SSIM (%) for full screen and all 7 canonical HUD regions
against 2737.jpg (Elentha) and 2739.jpg (Kragmir) at 1334x750 (2x Retina of 667x375).
"""
import json, sys, cv2, numpy as np
from pathlib import Path

REFS = {race: str(Path(__file__).resolve().parent / "referanslar" / f"{number}.jpg") for race, number in [("elentha",2737),("kragmir",2739)]}

REGIONS = {
    "top_left_player": (0.00, 0.00, 0.30, 0.22),
    "top_right_resources": (0.55, 0.00, 1.00, 0.17),
    "center_capital_and_labels": (0.12, 0.18, 0.92, 0.80),
    "bottom_chat": (0.00, 0.82, 0.42, 1.00),
    "bottom_6_nav": (0.41, 0.82, 0.82, 1.00),
    "bottom_savas_trial": (0.81, 0.80, 1.00, 1.00),
    "left_rail": (0.00, 0.20, 0.12, 0.50),
}


def ssim_gray(img1: np.ndarray, img2: np.ndarray) -> float:
    C1, C2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
    g1 = img1.astype(np.float64)
    g2 = img2.astype(np.float64)
    mu1 = cv2.GaussianBlur(g1, (11, 11), 1.5)
    mu2 = cv2.GaussianBlur(g2, (11, 11), 1.5)
    s1 = cv2.GaussianBlur(g1 * g1, (11, 11), 1.5) - mu1 * mu1
    s2 = cv2.GaussianBlur(g2 * g2, (11, 11), 1.5) - mu2 * mu2
    s12 = cv2.GaussianBlur(g1 * g2, (11, 11), 1.5) - mu1 * mu2
    num = (2 * mu1 * mu2 + C1) * (2 * s12 + C2)
    den = (mu1 * mu1 + mu2 * mu2 + C1) * (s1 + s2 + C2)
    return float(np.mean(num / den)) * 100.0


def measure_pair(cur_path: str, ref_path: str) -> dict:
    cur = cv2.imread(cur_path)
    ref = cv2.imread(ref_path)
    if cur is None or ref is None:
        raise FileNotFoundError(f"Could not read {cur_path} or {ref_path}")
    H, W = cur.shape[:2]
    ref_r = cv2.resize(ref, (W, H), interpolation=cv2.INTER_AREA)
    mae = float(np.mean(np.abs(cur.astype(np.float32) - ref_r.astype(np.float32))))
    psim = (1.0 - mae / 255.0) * 100.0
    s = ssim_gray(cv2.cvtColor(cur, cv2.COLOR_BGR2GRAY), cv2.cvtColor(ref_r, cv2.COLOR_BGR2GRAY))
    res = {
        "pixel_similarity_pct": round(psim, 2),
        "ssim_pct": round(s, 2),
        "mae": round(mae, 2),
        "regions": {},
    }
    for name, (x0, y0, x1, y1) in REGIONS.items():
        c = cur[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)]
        r = ref_r[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)]
        rmae = float(np.mean(np.abs(c.astype(np.float32) - r.astype(np.float32))))
        rpsim = (1.0 - rmae / 255.0) * 100.0
        rs = ssim_gray(cv2.cvtColor(c, cv2.COLOR_BGR2GRAY), cv2.cvtColor(r, cv2.COLOR_BGR2GRAY))
        res["regions"][name] = {
            "pixel_similarity_pct": round(rpsim, 2),
            "ssim_pct": round(rs, 2),
            "mae": round(rmae, 2),
        }
    return res


def main():
    ss_dir = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).resolve().parent.parent / "preview" / "screenshots")
    out = {}
    for race in ["elentha", "kragmir"]:
        out[race] = measure_pair(f"{ss_dir}/{race}_667x375.png", REFS[race])
        d = out[race]
        print(f"{race.upper():8s} OVERALL: PixSim={d['pixel_similarity_pct']:.2f}%  SSIM={d['ssim_pct']:.2f}%  MAE={d['mae']:.2f}")
        for k, v in d["regions"].items():
            mark = "OK" if v["ssim_pct"] >= 90.0 else "  "
            print(f"  [{mark}] {k:28s}: PixSim={v['pixel_similarity_pct']:6.2f}%  SSIM={v['ssim_pct']:6.2f}%  MAE={v['mae']:5.2f}")
    if len(sys.argv) > 2:
        with open(sys.argv[2], "w") as f:
            json.dump(out, f, indent=2)


if __name__ == "__main__":
    main()
