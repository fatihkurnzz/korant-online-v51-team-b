"""Depo kökünden çalıştır. Yalnız grafik farkını, sürüm imzalarını ve aktarım aracını paketler."""
from hashlib import sha256
import json
from pathlib import Path
import subprocess as sp
import sys
from zipfile import ZipFile, ZIP_DEFLATED

BASE = 'bd6491aca9c1eabffa1282868ceeeb4df7bd1720'
HERE = Path(__file__).resolve().parent
SCOPE = ('oyun-son', 'tools/paket/durum.json')


def git(*args):
    return sp.check_output(['git', *args])


def tree(rev):
    files = {}
    for row in git('ls-tree', '-rz', rev, '--', *SCOPE).split(b'\0'):
        if not row:
            continue
        meta, name = row.split(b'\t', 1)
        key = name.decode()
        if key.startswith('oyun-son/_tasarim/'):
            continue
        if not meta.startswith(b'100644 blob '):
            raise ValueError(key)
        files[key] = meta.split()[2].decode()
    return files


def hashes(ids):
    result = {}
    with sp.Popen(['git', 'cat-file', '--batch'], stdin=sp.PIPE, stdout=sp.PIPE) as p:
        for oid in sorted(ids):
            p.stdin.write(oid.encode()+b'\n')
            p.stdin.flush()
            header = p.stdout.readline().split()
            if header[:2] != [oid.encode(), b'blob']:
                raise ValueError(oid)
            size = int(header[2])
            data = p.stdout.read(size)
            if len(data) != size or p.stdout.read(1) != b'\n':
                raise ValueError(oid)
            result[oid] = sha256(data).hexdigest()
        p.stdin.close()
    if p.returncode:
        raise RuntimeError(p.returncode)
    return result


def package(out):
    if git('status', '--porcelain', '--', *SCOPE):
        raise ValueError('Önce ürün değişikliklerini kaydet')
    head = git('rev-parse', 'HEAD').decode().strip()
    git('merge-base', '--is-ancestor', BASE, head)
    history = [BASE] + git('rev-list', '--reverse', '--first-parent', BASE+'..'+head).decode().split()
    versions = {rev: tree(rev) for rev in history}
    current = versions[head]
    keys = sorted(set().union(*(set(v) for v in versions.values())))
    sha = hashes(set().union(*(set(v.values()) for v in versions.values())))
    final = {k: sha.get(current.get(k)) for k in keys}
    bases = {}
    changed = set()
    for rev, v in versions.items():
        delta = {k: sha.get(v.get(k)) for k in keys if current.get(k) != v.get(k)}
        if not delta:
            continue
        bases[rev] = delta
        changed.update(delta)
    for name in changed:
        if not final[name] and not name.startswith(('oyun-son/js/pk-', 'oyun-son/css/pk-')):
            raise ValueError(f'Beklenmeyen kaldırma — {name}')
    needed = sorted(k for k in changed if final[k])
    data = dict(surum=head, hedef=final, dosyalar=needed, tabanlar=bases)
    prompt = f"""Korant V51 grafiklerini bu paketteki halleriyle birebir aktar. Hedef sürüm {head}.
Depo https://github.com/fatihkurnzz/korant-online-v51-team-b
Grafik dalı team-b/batu-devam. Hedefi dal adından tahmin etme. Yukarıdaki tam commit imzasını kullan.
KARARLAR.md ve AKTARIM.md içindeki uygulama sırasını izle. GitHub üzerinde yalnız okuma gerekir.
Temiz kaynak gerekiyorsa yeni ve boş bir konumda şu komutları sırayla çalıştır.
git -c core.autocrlf=false clone --no-checkout --single-branch --branch team-b/batu-devam https://github.com/fatihkurnzz/korant-online-v51-team-b.git KorantKaynak
git -C KorantKaynak -c core.autocrlf=false checkout --detach {BASE}
Bu komutlar eski tabanı temiz bir kopyaya getirir. Onun üstüne ZIP uygulanacak.
Depo kökünde oyun-son ve tools/paket bulunur. ZIP'i depo dışında boş bir dizine çıkar.
Python 3.9 veya üstü yeterli. Ek paket, internet ya da oyunu yeniden derleme gerekmez.
Önce 'python3 aktar.py /depo/koku' ile kontrol et. Kaynak doğrulanınca 'python3 aktar.py /depo/koku --uygula' çalıştır.
Sonra ilk komutu tekrarla. Birebir doğrulandı sonucunu ve sürümü bildir.
Windows'ta python3 yerine py -3 kullan. Boşluk içeren yolları çift tırnak içine al.
Aynı sürüm yeniden uygulandığında ek yazma yapılmaz. Önceki dosyaların yedeği depo yanında tutulur.
Kaynak uyuşmazlığında farkları bildir. Zorla kopyalama, Fable değişikliklerini ezme, yeniden tasarlama veya paylaşım yapma.
KARARLAR.md geçerlidir. manifest.json içindeki SHA-256 değerleri kod ve görsel aktarımını doğrular.
Oyun durumları, cihazlar ve çalışma ortamları arasındaki görsel benzerlik ayrıca kontrol edilir.
Bu paket sadece entegrasyon farkını içerir. Kullanılabilmesi için desteklenen oyunun tam kaynak ağacı gereklidir.
Başlangıç {BASE}. Desteklenen diğer kaynaklar manifest.json tabanlar bölümündedir.
"""
    with ZipFile(out, 'x', ZIP_DEFLATED, compresslevel=6) as z:
        z.writestr('00_BASLA.txt', prompt)
        z.writestr('manifest.json', json.dumps(data, indent=1, ensure_ascii=False))
        for f in ['aktar.py','KARARLAR.md','AKTARIM.md']:
            z.write(HERE/f, f)
        for k in needed:
            z.writestr('grafik/'+k, git('cat-file','blob',current[k]))
    with ZipFile(out) as z:
        if z.testzip():
            raise ValueError('ZIP bütünlüğü')
        for k in needed:
            if sha256(z.read('grafik/'+k)).hexdigest() != final[k]:
                raise ValueError(k)
    if out.stat().st_size > 30_000_000:
        raise ValueError('ZIP boyutu')
    print(head, len(needed), 'dosya', len(current), 'hedef', out.stat().st_size, 'bayt', sha256(out.read_bytes()).hexdigest())


if __name__ == '__main__':
    package(Path(sys.argv[1]))
