"""Arşivdeki ürün bağlarını ve seçili ölçümleri denetler. Unity çalıştırmaz."""
import csv
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
REPO = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT

def kontrol(ok, bilgi):
    if not ok:
        raise ValueError(bilgi)

def satirlar(ad):
    with (ROOT / ad).open(encoding="utf-8-sig", newline="") as kaynak:
        return list(csv.DictReader(kaynak, delimiter=";"))

def git(*args):
    return subprocess.check_output(["git", *args], cwd=REPO, text=True).strip()

ozet = (ROOT / "Ozet.txt").read_text(encoding="utf-8")
kosular = satirlar("Kosular.csv")
kapsam = set()
for row in kosular:
    pm, h = row["Koşu"], row["Ürün SHA"]
    kontrol(pm not in kapsam and re.fullmatch(r"PM[0-9]+", pm), pm)
    kapsam.add(pm)
    kontrol(re.fullmatch("[0-9a-f]{40}", h), pm)
    kontrol(git("rev-parse", h + "^{tree}") == row["Ürün ağacı"], pm + " ağaç")
    git("merge-base", "--is-ancestor", h, "HEAD")
    for k in ("Ham adım dosyası SHA256", "Kare listesi SHA256"):
        kontrol(re.fullmatch("[0-9a-f]{64}", row[k]), k)
    kontrol(int(row["Kare"]) > 0, pm + " kare")
    baslik = pm + " • " + row["Kapsam"] + "\n"
    kontrol(ozet.count(baslik) == 1, baslik)
    blok = ozet.split(baslik)[1].split("\n\n")[0].strip()
    kontrol(blok.endswith(row["Son satır"]) and row["Son satır"].endswith("EXIT 0 errors=0"), pm)
kontrol({"PM302", "PM303", "PM304", "PM305", "PM308", "PM309", "PM310", "PM312"} <= kapsam, "kapsam")
takim = satirlar("Takim.csv")
bag = {(r["Karakter"], r["Eşya"], r["Yuva"]) for r in takim}
kontrol(len(bag) == len(takim) == 1120, "tekrarlı veya eksik zırh")
kontrol(len({k for k, _, _ in bag}) == 16 and len({a for _, a, _ in bag}) == 280, "katalog")
for r in takim:
    kontrol(int(r["Görünür kaplama"]) > 0 or r["Ayrı miğfer"] == "True", r["Eşya"])
vitrin = re.findall(r" VIT306 (\S+) doğru (\d+) yanlış 0 tekrar 0", ozet)
kontrol(len(vitrin) == 16 and sum(int(n) for _, n in vitrin) == 224, "vitrin")
kontrol("HIT CHECK 8 of 8 misses=0" in ozet and "PANEL309 sayi simge=False" in ozet, "sonuç")
for tur in ("Texture2D", "Mesh", "RenderTexture", "Material", "AnimationClip"):
    d = re.findall(r" RAM310 (\d+) " + tur + r" (\d+) (\d+)", ozet)
    kontrol([int(n) for n, _, _ in d] == [4, 8, 12, 16, 20, 21], tur)
    kontrol(len({n for _, n, _ in d}) == 1 and max(int(b) for _, _, b in d) <= int(d[0][2]), tur)
print(len(kosular), "ürün bağı ve", len(bag), "zırh satırı uyumlu. Görsel kabul ve yeniden koşu ayrıca gerekli.")
