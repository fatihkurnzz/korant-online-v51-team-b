"""NB4 ortak pencere ve NB5 sohbet katmanlarını güncelle veya --verify ile kaynağa karşı denetle."""
import argparse
from pathlib import Path
import json
import subprocess
from zipfile import ZipFile
from ekler import base, digest, read_kit, write_kit

def run(paths, verify):
    entries = read_kit()
    record = base / 'nb45.json'
    proof = json.loads(record.read_text())
    if len(proof) != 50 or 'nb5_afacan' in proof:
        raise ValueError('NB4/5 kapsamı')
    # Kullanıcı tercihi. Eski kiti güncellerken de kaldır.
    if verify and 'nb5_afacan' in entries:
        raise ValueError('İstenmeyen sohbet simgesi')
    entries.pop('nb5_afacan', None)
    seen = set()
    for path in paths:
        with ZipFile(path) as archive:
            update(archive, proof, entries, seen, verify)
    if seen != set(proof):
        raise ValueError(set(proof) - seen)
    if not verify:
        write_kit(entries)
        record.write_text(json.dumps(proof, sort_keys=True, indent=2) + "\n")

def update(archive, proof, entries, seen, verify):
    for key, row in proof.items():
        name, source, encoded = row
        if name not in archive.namelist():
            continue
        seen.add(key)
        data = archive.read(name)
        prefix = 'nb5_' if name.startswith('I01/') else 'nb4_'
        limit = {'I01': '112x112>', 'G02': '128x128>', 'E01': '256x256>'}.get(name[:3], '512x512>')
        if digest(data) != source or key != prefix + Path(name).stem:
            raise ValueError(name)
        image = subprocess.run(
            ['convert', 'png:-', '-resize', limit, '-strip', '-quality', '90',
             '-define', 'webp:method=5', 'webp:-'],
            input=data, stdout=subprocess.PIPE, check=True).stdout
        if verify and (entries.get(key) != image or digest(image) != encoded):
            raise ValueError(key)
        entries[key] = image
        row[2] = digest(image)

if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('archive', nargs='+')
    cli.add_argument('--verify', action='store_true')
    args = cli.parse_args()
    run(args.archive, args.verify)
