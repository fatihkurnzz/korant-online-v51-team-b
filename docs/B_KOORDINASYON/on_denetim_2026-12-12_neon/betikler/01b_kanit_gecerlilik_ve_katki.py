#!/usr/bin/env python3
"""Adım 1.4: Etkin girdi eşitliği, geçmiş kanıt geçerlilik denetimi ve Neon/Gemini/Antigravity katkı çatışması matrisi."""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
OUT_DIR = Path(__file__).resolve().parents[1] / "kanit"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def git_lines(args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).splitlines()


def main():
    head_sha = git_lines(["rev-parse", "HEAD"])[0]
    batu_sha = git_lines(["rev-parse", "origin/team-b/batu-devam"])[0]
    integ_sha = git_lines(["rev-parse", "origin/team-b/integration"])[0]

    # 1) Mevcut dosya SHA256 karmaları
    cur_hashes = {}
    for folder in ["oyun-son/shared", "test/denge", "test/pve", "tools/denge", "tools/kabul"]:
        base = ROOT / folder
        if not base.exists():
            continue
        for p in sorted(base.rglob("*")):
            if p.is_file() and "__pycache__" not in p.parts:
                cur_hashes[str(p.relative_to(ROOT))] = sha256_file(p)

    # 2) T3 (R28/R29) manifest karşılaştırması
    t3_manifest = json.loads((ROOT / "docs/B_KOORDINASYON/rev04_r2829/ek2/T3/manifest.json").read_text())
    t3_inputs = t3_manifest["inputs"]
    t3_diffs = []
    for rel, old_h in sorted(t3_inputs.items()):
        new_h = cur_hashes.get(rel)
        if new_h != old_h:
            t3_diffs.append({"file": rel, "t3_sha256": old_h, "current_sha256": new_h})
    t3_added = sorted(set(k for k in cur_hashes if k.startswith("oyun-son/shared/")) - set(k for k in t3_inputs if k.startswith("oyun-son/shared/")))

    # 3) R23 (H1, Defter, K1/K2, Keşif) karşılaştırması
    # R23 commit: c85e364091d7716520eaf43d1d31f792acac7f23 (tam + defter + k1k2), kesif002: 0b6a0457f7 (xpShare=0.02)
    r23_proof = json.loads((ROOT / "docs/B_KOORDINASYON/kanit_fable/v51k/b2/xp_r23/defter/havuz.json.proof.json").read_text())
    r23_inputs = r23_proof.get("inputs", {})
    r23_diffs = []
    for rel, old_h in sorted(r23_inputs.items()):
        new_h = cur_hashes.get(rel)
        if new_h != old_h:
            r23_diffs.append({"file": rel, "r23_sha256": old_h, "current_sha256": new_h})

    # c85e364091 ile mevcut HEAD arasındaki tüm farklar
    c85_diff_files = git_lines(["diff", "--name-only", "c85e364091d7716520eaf43d1d31f792acac7f23", "HEAD", "--", "oyun-son/shared/", "test/pve/", "tools/kabul/"])
    c0b6_diff_files = git_lines(["diff", "--name-only", "0b6a0457f7", "HEAD", "--", "oyun-son/shared/", "test/pve/", "tools/kabul/"])

    # R23 H1 aday_manifest koşucu karmaları kontrolü
    h1_manifest = json.loads((ROOT / "docs/B_KOORDINASYON/kanit_fable/v51k/b2/xp_r23/tam/aday_manifest.json").read_text())
    h1_runner_diffs = []
    for rel, old_h in sorted(h1_manifest.get("kosucu", {}).items()):
        new_h = cur_hashes.get(rel)
        if new_h != old_h:
            h1_runner_diffs.append({"file": rel, "h1_sha256": old_h, "current_sha256": new_h})

    # etkin_girdi_denetle.py ve b2_girdi_esitligi.py çalıştır
    eg_rc, eg_out = None, ""
    try:
        eg_out = subprocess.check_output([sys.executable, str(ROOT / "tools/kabul/h1/etkin_girdi_denetle.py"), "--kok", str(ROOT)], text=True)
        eg_rc = 0
    except subprocess.CalledProcessError as e:
        eg_rc = e.returncode
        eg_out = e.output

    # 4) Neon / Gemini / Antigravity katkı çatışması matrisi
    katki_matrisi_path = ROOT / "docs/B_KOORDINASYON/kanit_neon/KATKI_MATRISI.json"
    katki_matrisi = json.loads(katki_matrisi_path.read_text()) if katki_matrisi_path.exists() else {}

    # Git geçmişinde Neon / Antigravity / Gemini / Fatih (team-b/neon*, gemini*) izleri
    neon_commits_raw = git_lines([
        "log", "--format=%H|%ad|%an|%ae|%s", "--date=short",
        "HEAD"
    ])
    neon_related_commits = []
    neon_touched_files = {}
    for line in neon_commits_raw:
        parts = line.split("|", 4)
        if len(parts) < 5:
            continue
        sha, dt, an, ae, msg = parts
        low = (an + " " + ae + " " + msg).lower()
        is_neon_side = (
            "neon" in low
            or "antigravity" in low
            or "gemini" in low
            or sha.startswith("20547cc6")
            or sha.startswith("62e29ce4")
            or sha.startswith("40a059d4")
            or sha.startswith("0335b17")
            or sha.startswith("a00c7c49")
        )
        if is_neon_side:
            files = git_lines(["diff-tree", "--no-commit-id", "--name-only", "-r", sha])
            # Yalnız mekanik/ekonomi/test/araç/koordinasyon dosyalarını özetle (görsel ikili dosyaları grupla)
            shared_test_files = [f for f in files if f.startswith(("oyun-son/shared/", "test/", "tools/denge/", "tools/kabul/", "sunucu/"))]
            neon_related_commits.append({
                "sha": sha,
                "date": dt,
                "author": an,
                "subject": msg,
                "shared_test_tools_count": len(shared_test_files),
                "shared_test_tools": shared_test_files[:60],
                "total_files": len(files),
            })
            for f in shared_test_files:
                neon_touched_files.setdefault(f, []).append({"sha": sha[:10], "date": dt, "subject": msg})

    # KATKI_MATRISI.json'daki Neon girişlerini de ekle
    neon_matrix_entries = []
    for c in katki_matrisi.get("contributors", []):
        actor = c.get("actor", "")
        if "Neon" in actor:
            for e in c.get("entries", []):
                neon_matrix_entries.append(e)
                for f in e.get("files", []):
                    if f.startswith(("oyun-son/shared/", "test/", "tools/denge/", "tools/kabul/", "sunucu/")):
                        neon_touched_files.setdefault(f, []).append({
                            "sha": e.get("commit", "katki_matrisi"),
                            "date": "2026-12-08/10",
                            "subject": e.get("component", ""),
                        })

    # Kendi katkımız olan somut mekanik/ekonomi/araç alanları (P8 gereği bağımsız doğrulayıcıya atanmalı)
    conflict_areas = [
        {
            "alan": "Seviye atlama +120 enerji bonusu (tavana kırpılmama) & P7A-AL çevrimiçi ödül",
            "dosyalar": ["oyun-son/shared/metaops.js", "oyun-son/shared/world.js", "test/birim/cevrimici_odul.mjs"],
            "katki_kaynagi": "Neon Faz 2 Ara Checkpoint (a00c7c49 / KATKI_MATRISI.json)",
            "durum": "KATKI_CATISMASI — Ölçüm raporda verilir ancak bağımsız kabul verilmez; ayrı doğrulayıcıya (Opus / GPT 6.2) atanır",
        },
        {
            "alan": "REV04 KS1 & R29 v2 araç yaması (rev04_araclar.patch -> r29_secici, kabul.py, kabul_altyapi.mjs, meydan_kalibre.mjs)",
            "dosyalar": ["tools/denge/r29_secici.mjs", "tools/denge/meydan_kalibre.mjs", "test/denge/kabul.py", "test/denge/kabul_altyapi.mjs", "test/denge/KS1_KABUL_TANIMI.json"],
            "katki_kaynagi": "Neon+GPT REV04 araç yaması (20547cc6) + B2/D-2 kurulum freni entegrasyonları",
            "durum": "KATKI_CATISMASI — Bağımsız araç/formül doğrulayıcısına (Opus / GPT 6.2) atanır",
        },
        {
            "alan": "B2 Köz H1/K1/K2 entegrasyonu & test altyapısı (62e29ce4, H1/K1-K4 devri, H1 negatif/etkin girdi)",
            "dosyalar": ["test/pve/b2_koz_kos.py", "test/pve/b2_h1_gates.py", "tools/kabul/h1/etkin_girdi_denetle.py", "tools/kabul/b2_girdi_esitligi.py"],
            "katki_kaynagi": "Neon B2/H1 entegrasyonu ve koordinasyon doğrulama araçları",
            "durum": "KATKI_CATISMASI — Son H1/K1-K2 bağımsız P8 onayı ayrı doğrulayıcıya atanır",
        },
        {
            "alan": "Savaş P33/B3/O-5/O-6/O-8/O-10/O-12 görsel/ses ve HUD v11 düzenleri",
            "dosyalar": ["oyun-son/css/*", "oyun-son/js/ui-*.js", "oyun-son/js/sfx.js", "oyun-son/shared/content.js (O-12)"],
            "katki_kaynagi": "Neon Faz 0-2 & Rev3 O-5/O-6/O-8/O-10",
            "durum": "KATKI_CATISMASI + GÖREV AYRIMI (Görsel Astra 6.3, Ses/Animasyon Opus, teknik/UI Fable->P8)",
        },
    ]

    report = {
        "pinned_shas": {
            "head": head_sha,
            "batu_devam": batu_sha,
            "integration": integ_sha,
        },
        "t3_parity_check": {
            "t3_commit": t3_manifest.get("commit"),
            "t3_total_inputs": len(t3_inputs),
            "changed_files_count": len(t3_diffs),
            "changed_files": t3_diffs,
            "added_shared_files": t3_added,
            "strict_input_parity": len(t3_diffs) == 0 and len(t3_added) == 0,
            "note": "T3'ten bu yana 38 oyun-son/shared/*.js dosyası değişti; R28/R29 paritesi mevcut HEAD üzerinde yeniden doğrulanmalıdır.",
        },
        "r23_parity_check": {
            "r23_commit_tam": h1_manifest.get("aday"),
            "r23_commit_kesif002": "0b6a0457f7",
            "havuz_proof_inputs_count": len(r23_inputs),
            "changed_from_havuz_proof": r23_diffs,
            "h1_runner_diffs": h1_runner_diffs,
            "diff_c85e364_to_head_shared_pve": c85_diff_files,
            "diff_0b6a0457_to_head_shared_pve": c0b6_diff_files,
            "etkin_girdi_denetle_rc": eg_rc,
            "etkin_girdi_denetle_json": json.loads(eg_out) if eg_out.strip().startswith("{") else eg_out,
            "note": "c85e364 -> HEAD arası shared farkı yalnız kesif.js (xpShare 0.03->0.02); 0b6a0457 -> HEAD arası shared/test/pve/tools/kabul farkı 0 dosya.",
        },
        "current_shared_hashes": {k: v for k, v in sorted(cur_hashes.items()) if k.startswith("oyun-son/shared/")},
    }

    (OUT_DIR / "kanit_gecerlilik_ozeti.json").write_text(json.dumps(report, ensure_ascii=False, indent=2))

    conflict_report = {
        "pinned_head": head_sha,
        "policy": "P8_NIHAI_DENETIM_PLANI §3/§5: Kendi geçmiş katkısına bağımsız kabul yasaktır.",
        "conflict_areas": conflict_areas,
        "neon_matrix_entries": neon_matrix_entries,
        "neon_related_commits": neon_related_commits,
        "neon_touched_shared_test_tools_files": neon_touched_files,
    }
    (OUT_DIR / "katki_catisma_matrisi.json").write_text(json.dumps(conflict_report, ensure_ascii=False, indent=2))

    print(f"HEAD={head_sha}")
    print(f"T3 diffs={len(t3_diffs)}, added_shared={len(t3_added)}")
    print(f"R23 havuz diffs={len(r23_diffs)}, c85->HEAD={c85_diff_files}, 0b6->HEAD={c0b6_diff_files}")
    print(f"etkin_girdi_denetle RC={eg_rc}")
    print(f"Neon related commits={len(neon_related_commits)}, touched files={len(neon_touched_files)}")


if __name__ == "__main__":
    main()
