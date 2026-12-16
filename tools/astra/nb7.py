"""Doğrulanan NB7 tesliminden yalnız şeffaf süslemeleri paketle."""
from pathlib import Path
import json
import subprocess
import sys
from zipfile import ZipFile
from ekler import read_kit, write_kit, digest

ARCHIVE = '826b91dbe792a446b97538c8ceaecee902dd504a67d28612bdd36eedb0eb5748'
PARTS = 'sure_yayi ibre gun_seridi lig_kanat portre_yatagi cilt sancak_aski'.split()


def pack(path):
    if digest(path.read_bytes()) != ARCHIVE:
        raise ValueError('NB7 teslimi değişti')
    kit = read_kit()
    proof = {}
    with ZipFile(path) as src:
        for number, name in enumerate(PARTS, 18):
            member = f'Parca/{number}_{name}.png'
            key = 'nb7_' + name
            png = src.read(member)
            data = subprocess.check_output(['convert','png:-','-strip','-define','webp:lossless=true','webp:-'], input=png)
            for matte in ('black', 'white'):
                def rgb(blob):
                    return subprocess.check_output(['convert','-','-background',matte,'-alpha','remove','-depth','8','rgb:-'],input=blob)
                if rgb(png) != rgb(data):
                    raise ValueError(member)
            proof[key] = [member, digest(png), digest(data)]
            kit[key] = data
    write_kit(kit)
    Path(__file__).with_suffix('.json').write_text(json.dumps(proof, indent=2)+'\n')


if __name__ == '__main__':
    pack(Path(sys.argv[1]))
