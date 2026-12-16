"""Kullanıcının doğrulanmış PNG teslimini kit.bin içinde güncelle.
python tools/astra/ekler.py E01*.zip H01*.zip H02*.zip K01*.zip U0*.zip
Yeni teslimde nb3.json kaydına özgün isim, oyun anahtarı ve SHA256 ekle.
Önceki teslimin kaynağı ve paket özeti eşleşiyorsa ZIP tekrar gerekmez.
--verify seçeneği ile verilen kaynakların dönüşümünü yazmadan denetle. Kaynak ZIP'leri yayına girmez.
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
    meta = prefix + json.dumps(dict(h=digest(buf), parts=parts), separators=(',', ':')) + ';\n'
    for path, data in [(binary, buf), (index, meta.encode())]:
        tmp = path.with_suffix('.tmp')
        tmp.write_bytes(data)
        os.replace(tmp, path)


def update(paths, *, verify=False):
    entries = read_kit()
    original = dict(entries)
    seen = set()
    # Son teslimde doğrulanan eşdeğer 73 kaynak ilk arşivlerin izini korur.
    final = json.loads((base.parent / 'rev04/esleme/nb3-karar.json').read_text())['arsivler']
    for path in paths:
        is_final = digest(Path(path).read_bytes()) in final
        with zipfile.ZipFile(path) as archive:
            for member in archive.infolist():
                name = Path(member.filename).name
                if name not in spec or (is_final and not name.startswith('U04_')):
                    continue
                key, sha = spec[name]
                if member.file_size > 64 * 1024**2 or key in seen:
                    raise ValueError(name)
                data = archive.read(member)
                if digest(data) != sha:
                    raise ValueError(name)
                seen.add(key)
                limit = {'K01': 2560, 'U02': 768, 'U04': 768, 'H01': 384, 'H02': 384}.get(name[:3], 320)
                entries[key] = subprocess.run(
                    ['convert', 'png:-', '-resize', f'{limit}x{limit}>', '-strip',
                     '-quality', '87', '-define', 'webp:method=5', 'webp:-'],
                    check=True, input=data, stdout=subprocess.PIPE).stdout
    record = base / 'gemini.json'
    prior = json.loads(record.read_text()) if record.exists() else {}
    keys = {key for key, _ in spec.values()}
    if len(keys) != len(spec) or any(not key.startswith('nb3_') for key in keys):
        raise ValueError('Tekil Gemini kimlikleri gerekli')
    if not seen:
        raise ValueError('Teslim eksik')
    for name, (key, sha) in spec.items():
        if key in seen:
            continue
        if key not in original or prior.get(key) != [name, sha, digest(original[key])]:
            raise ValueError('Eksik veya değişen kaynak: ' + name)
    if entries != original:
        if verify:
            raise ValueError('Teslim ile paket farklı')
        write_kit(entries)
    if entries != read_kit():
        raise ValueError('Yazma denetimi')
    # Ölçümde yalnız doğrulanan kaynak ve yayın türevi birlikte sayılır.
    provenance = {key: [name, sha, digest(entries[key])] for name, (key, sha) in spec.items()}
    encoded = json.dumps(provenance, ensure_ascii=False, sort_keys=True, indent=2) + '\n'
    if verify:
        if not record.exists() or record.read_text() != encoded:
            raise ValueError('Gemini kaynak kaydı güncel değil')
        return
    if not record.exists() or record.read_text() != encoded:
        tmp = record.with_suffix('.json.tmp')
        tmp.write_text(encoded)
        os.replace(tmp, record)
    print(len(seen), 'ek,', sum(len(entries[k]) for k in seen), 'bayt,', len(entries), 'parça')


if __name__ == '__main__':
    verify = sys.argv[1:2] == ['--verify']
    update(sys.argv[2:] if verify else sys.argv[1:], verify=verify)
