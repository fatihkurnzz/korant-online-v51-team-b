"""Sabit protokol girdilerinden denetim dalının kapsam taslağını üretir."""
import csv
import json
from collections import Counter
from pathlib import Path
from subprocess import check_output

HERE = Path(__file__).resolve().parent
SOURCE = "2b09488ebbae855ccb7f0b495e5de31b09daec01"
PROTOCOL = "42547f4b4a53c59fa896ad1279d9b020995ad5a1"

def git_csv(revision, path):
    lines = check_output(["git", "show", f"{revision}:{path}"], cwd=HERE).decode("utf-8-sig").splitlines()
    return list(csv.DictReader(lines))

def inventory(name):
    with (HERE / "inventory" / name).open(encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))

def generate():
    tracked = {x["hedef_id"]: x for x in git_csv(SOURCE, "docs/B_TAKIP/108_EKRAN_TAKIP.csv")}
    plan = {x["p35_id"]: x for x in git_csv(SOURCE, "docs/B_KOORDINASYON_ROL/neon/B3_DALGA_PLANI.csv")}
    refs = {x["hedef_id"]: x for x in inventory("P35_108_ORIJINAL_JPG_SHA256_UTF8.csv")}
    specials = {x["hedef_id"]: x for x in inventory("P35_17_DOGRU_DURUM_CEKIM_FISLERI_UTF8.csv")}
    history = inventory("OPUS_21_HAM_EKRAN_YENIDEN_CEKIM_FISLERI_UTF8.csv")
    assert set(plan) == set(tracked) == set(refs) == {f"P35-{i:03d}" for i in range(1, 109)}
    assert set(specials) == {i for i, x in tracked.items() if x["durum_eslesmesi"].startswith("YENİ")}
    screen = []
    for i, src in tracked.items():
        wave = int(plan[i]["dalga"][5])
        assert plan[i]["ozgun_jpg_sha256"] == refs[i]["sha256"], i
        screen.append({"id": i, "name": src["ekran"], "wave": wave, "faction": src["halk"],
                       "route": src["oyun_eylemi_tarihsel"], "reference": refs[i],
                       "legacyPng": src["referans"], "legacyPngSha256": src["referans_sha256"],
                       "special": specials.get(i)})
    assert Counter(x["wave"] for x in screen) == {1: 6, 2: 46, 3: 56}
    assert len(history) == 21 and len(specials) == 17
    history_map = [
        ("065", "server"), ("037", "create"), ("039", "created"), ("015", "first-hub"),
        ("015", "base"), ("009", "bag-detail"), ("019", "anvil-item"), ("019", "anvil-no-stones"),
        ("015", "battle-entry"), ("069", "campaign"), ("069", "stage2-locked"),
        ("087", "vs"), ("085", "battle-opening"), ("085", "battle-09"), ("089", "win"),
        ("015", "return-1"), ("087", "vs-2"), ("085", "battle-2-06"), ("085", "battle-2-15"),
        ("089", "result-2"), ("015", "return-2"),
    ]
    matrix = []
    def row(item, faction, size, language, state, kind, record=None, dpr=1):
        return {"id": item["id"], "family": item["name"], "wave": item["wave"], "faction": faction,
                "size": size, "language": language, "state": state, "kind": kind, "dpr": dpr,
                "history": record}
    for item in screen:
        factions = {"Elentha": ["sancak"], "Kragmir": ["ocak"], "Ortak": ["sancak", "ocak"]}[item["faction"]]
        for faction in factions:
            for size in ("880x406", "667x375", "412x915"):
                for lang in ("tr", "en"):
                    kind = "PORTRAIT" if size == "412x915" else ("ORTAK_IKINCI_HALK" if faction != factions[0] else "TEMEL")
                    matrix.append(row(item, faction, size, lang, "base", kind))
                    if item["special"]:
                        matrix.append(row(item, faction, size, lang, "special", "OZEL"))
                    if item["name"] in ("Savas_Sonucu_Zafer", "Bagimsiz_Canta"):
                        state = "loss" if item["name"] == "Savas_Sonucu_Zafer" else "notice"
                        matrix.append(row(item, faction, size, lang, state, "CEKIRDEK_EK"))
    screens = {x["id"]: x for x in screen}
    for h, (id_, state) in zip(history, history_map, strict=True):
        matrix.append(row(screens[f"P35-{id_}"], "sancak", "880x406", "tr", state, "TARIHSEL", h, 2.66))
    assert Counter(x["kind"] for x in matrix) == {
        "TEMEL": 432, "ORTAK_IKINCI_HALK": 8, "PORTRAIT": 220, "OZEL": 108, "CEKIRDEK_EK": 24, "TARIHSEL": 21}
    av = git_csv(SOURCE, "docs/B_TAKIP/115_SES_ANIM_TAKIP.csv")
    closures = git_csv(SOURCE, "docs/B_TAKIP/32_KAPANIS_TAKIP.csv")
    assert len(av) == 115 and len(closures) == 32
    for i, item in enumerate(av, 1):
        item["id"] = f"AV-{i:03d}"
    (HERE / "kapsam.json").write_text(json.dumps({"source": SOURCE, "protocol": PROTOCOL,
        "screens": screen, "matrix": matrix, "av": av, "closures": closures}, ensure_ascii=False, indent=2) + "\n")
    existing = list(git_csv(PROTOCOL, "docs/B_KOORDINASYON/B3_KAPSAM.csv"))
    assert not existing, "Protokol tabanında kapsam satırları bulundu"
    with (HERE / "B3_KAPSAM.csv").open("w", encoding="utf-8", newline="") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["p35_id","halk","ekran_aile","dalga","durum_id","olcu","dil","aday_sha",
                      "etkin_girdi_sha256","checkpoint","dom_tap","hedef_44","clipping","overlap",
                      "asset_sha","gorsel_puan","ham_kanit","bagimsiz_karar","tekrar_gerekcesi",
                      "baglam_tipi","dpr","tarihsel_fis"])
        for x in matrix:
            out.writerow([x["id"],x["faction"],x["family"],x["wave"],x["state"],x["size"],x["language"],
                          SOURCE,"","BEKLIYOR","","","","","","","","","",x["kind"],x["dpr"],
                          x["history"]["yerel_fis_id"] if x["history"] else ""])

if __name__ == "__main__":
    generate()
