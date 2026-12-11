from pathlib import Path
import hashlib, zipfile
p=Path(__file__).resolve().parent
n="KORANT_GEMINI_TAM_TASARIM_DANISMANLIK_REV03.zip"
out=p/n
parts=[p/f"{n}.part{i:02d}" for i in range(1,27)]
assert all(x.is_file() for x in parts), "Eksik parca"
with out.open("wb") as f:
    for i,x in enumerate(parts):
        b=x.read_bytes()
        assert len(b)==(2000000 if i<25 else 1255624), x
        f.write(b)
assert out.stat().st_size==51255624
assert hashlib.sha256(out.read_bytes()).hexdigest()=="345a03c76048eb90607b16d402641c67982007694f3e9866049c8921b21212ef"
with zipfile.ZipFile(out) as z:
    assert z.testzip() is None
    for line in z.read("SHA256SUMS.txt").decode().splitlines():
        h,n=line.split(None,1)
        assert hashlib.sha256(z.read(n.strip())).hexdigest()==h,n
print("REV03 dogrulandi:",out)
