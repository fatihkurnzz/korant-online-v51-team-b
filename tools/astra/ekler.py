"""Kullanıcının doğrulanmış PNG teslimini kit.bin içinde güncelle.
python tools/astra/ekler.py E01*.zip H01*.zip H02*.zip K01*.zip U0*.zip
Önceden paketlenmiş parçaları değiştirmeden bırakır. Kaynak ZIP'leri yayına girmez.
"""
from hashlib import sha256
from pathlib import Path
import json
import os
import subprocess
import sys
import zipfile

base = Path(__file__).resolve().parent
game = base.parents[1] / 'oyun-son'
binary = game / 'img/r4/kit.bin'
index = game / 'js/kit-dizin.js'
spec = json.loads((base / 'nb3.json').read_text())
prefix = 'export const KIT = '


def digest(data):
    return sha256(data).hexdigest()


def read_kit():
    desc = json.loads(index.read_text().removeprefix(prefix).strip().removesuffix(';'))
    raw = binary.read_bytes()
    if digest(raw) != desc['h']:
        raise ValueError('kit.bin sağlama toplamı')
    entries = {}
    for name, start, size, sha in desc['parts']:
        data = raw[start:start+size]
        if len(data) != size or digest(data) != sha or name in entries:
            raise ValueError(name)
        entries[name] = data
    return entries


def write_kit(entries):
    buf = bytearray()
    parts = []
    for key, data in entries.items():
        if data[:4] != b'RIFF' or data[8:12] != b'WEBP':
            raise ValueError(key)
        parts.append([key, len(buf), len(data), digest(data)])
        buf.extend(data)
    meta = prefix + json.dumps(dict(h=digest(buf), parts=parts)) + ';\n'
    for path, data in [(binary, buf), (index, meta.encode())]:
        tmp = path.with_suffix('.tmp')
        tmp.write_bytes(data)
        os.replace(tmp, path)


def update(paths):
    entries = read_kit()
    original = dict(entries)
    seen = set()
    for path in paths:
        with zipfile.ZipFile(path) as archive:
            for member in archive.infolist():
                name = Path(member.filename).name
                if name not in spec:
                    continue
                key, sha = spec[name]
                if member.file_size > 64 * 1024**2 or key in seen:
                    raise ValueError(name)
                data = archive.read(member)
                if digest(data) != sha:
                    raise ValueError(name)
                seen.add(key)
                limit = {'K01': 2560, 'U02': 768, 'H01': 384, 'H02': 384}.get(name[:3], 320)
                entries[key] = subprocess.run(
                    ['convert', 'png:-', '-resize', f'{limit}x{limit}>', '-strip',
                     '-quality', '87', '-define', 'webp:method=5', 'webp:-'],
                    check=True, input=data, stdout=subprocess.PIPE).stdout
    if seen != {key for key, _ in spec.values()} or not seen:
        raise ValueError('Teslim eksik')
    if entries != original:
        write_kit(entries)
    if entries != read_kit():
        raise ValueError('Yazma denetimi')
    print(len(seen), 'ek,', sum(len(entries[k]) for k in seen), 'bayt,', len(entries), 'parça')


if __name__ == '__main__':
    update(sys.argv[1:])
