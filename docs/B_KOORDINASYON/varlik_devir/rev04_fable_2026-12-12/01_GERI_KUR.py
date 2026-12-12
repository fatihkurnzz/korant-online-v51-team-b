#!/usr/bin/env python3
"""REV04 GitHub kaynak devrini bayt düzeyinde geri kurar; Python 3 stdlib."""
import csv, hashlib, io, json, pathlib, sys, zipfile
from collections import Counter
HERE = pathlib.Path(__file__).resolve().parent
OUT = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) == 2 else HERE / "GERI_KURULAN"
def must(ok, message):
    if not ok:
        raise SystemExit("FAIL: " + message)
def sha(b):
    return hashlib.sha256(b).hexdigest()
def gitsha(b):
    return hashlib.sha1(b"blob " + str(len(b)).encode() + b"\0" + b).hexdigest()
def checkzip(b, item):
    must(len(b) == item["size"] and sha(b) == item["sha256"], item["name"] + " boyut/SHA256")
    z = zipfile.ZipFile(io.BytesIO(b))
    must(z.testzip() is None, item["name"] + " CRC")
    names = [i.filename for i in z.infolist() if not i.is_dir()]
    must(len(names) == len(set(names)), item["name"] + " duplicate path")
    for n in names:
        p = pathlib.PurePosixPath(n)
        must(not p.is_absolute() and ".." not in p.parts and "\\" not in n, "gecersiz yol: " + n)
    return z, names
def write(p, b):
    p.parent.mkdir(parents=True, exist_ok=True)
    if p.exists():
        must(p.is_file() and p.read_bytes() == b, "mevcut farkli dosya: " + str(p))
    else:
        p.write_bytes(b)
m = json.loads((HERE / "GIT_AKTARIM_MANIFEST.json").read_text(encoding="utf-8"))
task = m["task"]
tb = (HERE / task["name"]).read_bytes()
must(gitsha(tb) == task["git_sha"], "gorev ZIP git nesnesi")
tz, tn = checkzip(tb, task)
checks = {}
for line in tz.read("SHA256SUMS.txt").decode("utf-8-sig").splitlines():
    if line.strip():
        h, name = line.split(maxsplit=1)
        checks[name.strip().lstrip("*")] = h
must(set(checks) == set(tn) - {"SHA256SUMS.txt"}, "gorev manifest kapsam")
for n,h in checks.items():
    must(sha(tz.read(n)) == h, "gorev dosyasi " + n)
rows = list(csv.DictReader(io.StringIO(tz.read("01_TUM_KAYNAK_DOSYA_SHA256.csv").decode("utf-8-sig"))))
expected = {(r["kaynak_koku"],r["arsiv_adi"],r["dosya_yolu"]):r["sha256"] for r in rows}
must(len(rows)==len(expected)==2340,"2340 kaynak manifesti")
seen = set()
archives=[]
for a in m["archives"]:
    blobs=[]
    for p in a["parts"]:
        b=(HERE / p["path"]).read_bytes()
        must(len(b)==p["size"] and gitsha(b)==p["git_sha"], p["path"]+" git SHA")
        blobs.append(b)
    b=b"".join(blobs)
    z,names=checkzip(b,a)
    must(len(names)==a["count"],a["name"]+" dosya sayisi")
    for n in names:
        k=(a["group"],a["name"],n)
        must(k in expected and sha(z.read(n))==expected[k],a["name"]+"/"+n)
        seen.add(k)
    archives.append((a,b,z,names))
    print("PASS",a["name"],len(b),len(names),a["sha256"])
must(seen==set(expected),"kaynak manifest kapsam")
must(len(archives)==6 and sum(len(a["parts"]) for a in m["archives"])==75,"arsiv/parca sayisi")
# Verify all before writing. Keep each source group separate.
for a,b,z,names in archives:
    write(OUT/"ZIP"/a["name"],b)
    for n in names:
        write(OUT/a["group"]/n,z.read(n))
write(OUT/"ZIP"/task["name"],tb)
for n in tn:
    write(OUT/"GOREV"/n,tz.read(n))
print("PASS: 6/6 kaynak ZIP, 75/75 parca, 2340/2340 kaynak, gorev ZIP.")
print("GOREV:", OUT/"GOREV"/"00_BASLA.md")
print("KOKLER:", OUT/"TABAN",OUT/"EK_URETIM",OUT/"KAPANIS")
