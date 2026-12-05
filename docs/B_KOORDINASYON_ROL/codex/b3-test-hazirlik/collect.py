"""Verify checkpoint bytes and render an offline evidence index with optional original JPGs."""
import argparse
import hashlib
import html
import json
import shutil
from pathlib import Path
from zipfile import ZipFile

HERE=Path(__file__).resolve().parent
DATA=json.loads((HERE/"kapsam.json").read_text())
REFS={s["id"]:s["reference"] for s in DATA["screens"]}
PACKAGE_SHA="f14c9326b03c50e990853d1af9452ad2d114b7a6c833d355a2e17e1c8876c157"

def sha(data):
    return hashlib.sha256(data).hexdigest()

def validated_runs(root):
    for f in sorted(root.glob("*/*/*/checkpoint.json")):
        cp=json.loads(f.read_text())
        for name,digest in cp["files"].items():
            p=(f.parent/name).resolve()
            if not p.is_relative_to(f.parent.resolve()) or not p.is_file() or sha(p.read_bytes())!=digest:
                raise ValueError("Bozuk checkpoint girdisi: "+str(p))
        run=json.loads((f.parent/"measurement.json").read_text())
        if run["inputSha"]!=cp["inputSha"]:
            raise ValueError("Checkpoint kimliği eşleşmiyor")
        yield f.parent,run

def collect(root,out,reference_zip,historical_zip=None):
    out.mkdir(parents=True,exist_ok=False)
    if reference_zip and sha(reference_zip.read_bytes())!=PACKAGE_SHA:
        raise ValueError("Özgün JPG ZIP SHA-256 eşleşmiyor")
    archive=ZipFile(reference_zip) if reference_zip else None
    historical=ZipFile(historical_zip) if historical_zip else None
    try:
        members={Path(x).name:x for x in archive.namelist() if x.lower().endswith(".jpg")} if archive else {}
        rows=[]
        for n,(src,run) in enumerate(validated_runs(root),1):
            cell=run["input"]["cell"]
            bundle=out/f"{n:04d}-{cell['id']}"
            shutil.copytree(src,bundle)
            ref=cell["history"] or REFS[cell["id"]]
            if cell["history"]:
                name=ref["tarihsel_arsiv_ici_yol"]
                member=next((path for path in historical.namelist() if path==name or path.endswith("/"+name)),None) if historical else None
                selected_archive=historical
            else:
                member=members.get(Path(ref["arsiv_ici_yol"]).name)
                selected_archive=archive
            if member:
                content=selected_archive.read(member)
                if sha(content)!=ref["sha256"]:
                    raise ValueError("Özgün JPG eşleşmiyor: "+member)
                (bundle/"reference.jpg").write_bytes(content)
            rows.append({"candidate":run["input"]["candidate"],"scope":cell,"inputSha":run["inputSha"],
                         "status":run["status"],"dir":bundle.name,"referenceSha":ref["sha256"],
                         "referenceVerified":bool(member),"verdict":"BEKLIYOR"})
        if not rows: raise ValueError("Doğrulanabilir checkpoint yok")
        (out/"index.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2)+"\n")
        cards=[]
        for r in rows:
            cell=r["scope"]
            d=r["dir"]
            title=html.escape(f"{cell['id']} · {cell['faction']} · {cell['size']} · {cell['language']} · {cell['state']} · {r['status']}")
            pair=f'<img alt="Özgün JPG" loading="lazy" src="{d}/reference.jpg">' if r["referenceVerified"] else '<p>Özgün JPG bu pakete eklenmedi</p>'
            live=f'<img alt="Ham Chromium karesi" loading="lazy" src="{d}/screen.png">' if (out/d/"screen.png").exists() else '<p>Ham kare yok</p>'
            cards.append(f'<section><h2>{title}</h2><div>{pair}{live}</div><a href="{d}/measurement.json">Ham ölçüm</a></section>')
        (out/"index.html").write_text('<!doctype html><html lang="tr"><meta charset="utf-8"><title>B3 Kanıt</title>'
            '<style>body{font:16px system-ui;margin:24px;background:#11151c;color:#f2eee8}'
            'section{padding:12px;border-bottom:1px solid #555}section div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}'
            'img{max-width:100%;max-height:550px;object-fit:contain}a{color:#a7d9ff}</style>'
            '<h1>B3 kanıt incelemesi</h1><p>Canlı kareler bağımsız rubrik değerlendirmesi bekliyor.</p>'+''.join(cards))
        files=sorted(p for p in out.rglob("*") if p.is_file())
        (out/"SHA256SUMS").write_text("".join(f"{sha(p.read_bytes())}  {p.relative_to(out)}\n" for p in files))
        return rows
    finally:
        if archive: archive.close()
        if historical: historical.close()

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("raw",type=Path)
    parser.add_argument("delivery",type=Path)
    parser.add_argument("--reference-zip",type=Path)
    parser.add_argument("--historical-zip",type=Path)
    args=parser.parse_args()
    print(len(collect(args.raw,args.delivery,args.reference_zip,args.historical_zip)))
