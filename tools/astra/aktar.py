"""Çıkarılmış grafik paketini kaynak ağacına doğrulayarak uygula. Python 3.9+."""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path, PurePosixPath
import shutil
import tempfile

HERE = Path(__file__).resolve().parent


def digest(path):
    if not path.exists():
        return None
    if not path.is_file():
        raise ValueError(f"Dosya bekleniyor — {path}")
    return sha256(path.read_bytes()).hexdigest()


def check_path(root, key):
    parts = PurePosixPath(key).parts
    if not parts or '..' in parts or ':' in key or '\\' in key or not (
            key.startswith('oyun-son/') or key == 'tools/paket/durum.json'):
        raise ValueError(f"Geçersiz yol — {key}")
    p = root
    for part in parts:
        p /= part
        if p.is_symlink():
            raise ValueError(f"Bağlantı içeren yol — {p}")
    if root not in p.resolve().parents:
        raise ValueError(f"Kök dışı yol — {p}")
    return p


def replace(src, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=dest.parent, delete=False) as f:
        tmp = Path(f.name)
    try:
        shutil.copyfile(src, tmp)
        tmp.chmod(0o644)
        os.replace(tmp, dest)
    finally:
        tmp.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('depo', type=Path, help='oyun-son klasörünün üst dizini')
    parser.add_argument('--uygula', action='store_true', help='Doğrulamadan sonra aktar')
    args = parser.parse_args()
    root = args.depo.resolve(strict=True)
    info = json.loads((HERE/'manifest.json').read_text(encoding='utf-8'))
    final = info['hedef']
    payload = HERE/'grafik'
    paths = {k: check_path(root, k) for k in final}
    present = {k: digest(v) for k, v in paths.items()}
    for k in info['dosyalar']:
        if not final[k] or digest(check_path(payload, k)) != final[k]:
            raise ValueError(f"Paket içeriği doğrulanamadı — {k}")
    changes = [k for k in final if present[k] != final[k]]
    if not changes:
        print('Birebir doğrulandı', info['surum'], len(final), 'yol')
        return
    # Birden fazla eski sürümün dosyalarını karıştıran kaynaklara yazma.
    mismatches = {rev: [k for k in final if present[k] != old.get(k, final[k])]
                  for rev, old in info['tabanlar'].items()}
    match = min(mismatches, key=lambda rev: len(mismatches[rev]))
    if mismatches[match]:
        print('Tanımsız kaynak. En yakın sürüm', match)
        for name in mismatches[match][:15]:
            print('Fark', name, present[name])
        raise ValueError('Dosyalar değiştirilmedi. Sürüm farklarını koruyun.')
    print('Kaynak doğrulandı', match, 'Değişecek yol sayısı', len(changes))
    if not args.uygula:
        return
    backup = Path(tempfile.mkdtemp(prefix='KorantOnceki-', dir=root.parent))
    print('Geri alma kopyası', backup, flush=True)
    for k in changes:
        if present[k]:
            dst = backup/k
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(paths[k], dst)
            if digest(dst) != present[k]:
                raise ValueError(f'Yedek uyuşmuyor — {k}')
    (backup/'onceki.json').write_text(json.dumps({k: present[k] for k in changes}, indent=2), encoding='utf-8')
    # Önce görseller ve kod, sonra giriş dosyası, en son eski imzalı paketler.
    written = []
    try:
        for k in sorted(changes, key=lambda k: (final[k] is None, k == 'oyun-son/index.html')):
            if digest(paths[k]) != present[k]:
                raise ValueError(f'Aktarım sırasında değişiklik — {k}')
            if final[k] is None:
                paths[k].unlink()
            else:
                replace(payload/k, paths[k])
            written.append(k)
        for k, p in paths.items():
            if digest(p) != final[k]:
                raise ValueError(f'Son kontrol başarısız — {k}')
    except BaseException:
        for k in reversed(written):
            if present[k]:
                replace(backup/k, paths[k])
            else:
                paths[k].unlink(missing_ok=True)
        raise
    print('Birebir doğrulandı', info['surum'], len(final), 'yol')


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, KeyError) as exc:
        raise SystemExit(str(exc))
