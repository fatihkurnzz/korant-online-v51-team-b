"""Checks whether a closure record points to existing evidence. Never writes a verdict."""
import argparse
import csv
import hashlib
import json
from pathlib import Path
import subprocess

HERE=Path(__file__).resolve().parent

def snapshot(tree):
    candidate=subprocess.check_output(["git","-C",str(tree),"rev-parse","HEAD"],text=True).strip()
    with (HERE/"KAPANIS_MATRISI.csv").open() as records:
        rows=list(csv.DictReader(records))
    for row in rows:
        path=row["tarihsel_kanıt_yolu"]
        p=tree/path
        try:
            p.resolve().relative_to(tree.resolve())
        except ValueError:
            continue
        if p.is_file():
            row["adayda_yol"] = True
            row["adayda_sha256"] = hashlib.sha256(p.read_bytes()).hexdigest()
        else:
            row["adayda_yol"] = p.is_dir()
    return {"aday":candidate,"closings":rows}

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("tree",type=Path)
    args=parser.parse_args()
    print(json.dumps(snapshot(args.tree),ensure_ascii=False,indent=2))
