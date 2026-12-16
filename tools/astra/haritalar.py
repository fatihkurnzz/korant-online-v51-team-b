"""EK7 haritalarını yeniden kodlamadan, arşiv kimliğiyle ortak kite ekle."""
from zipfile import ZipFile
from sys import argv
from ekler import read_kit, write_kit, digest

MAPS = {
    'elentha_klan_obasi': '2fc42c716c8ae53d1d36770532c6460883581e688eb1dcf2b39f8794c2cbebe5',
    'kragmir_klan_obasi': '364882ffdd2fc9218f5909166c67dab7d9cb26946c3ea2c05060dbacf9118f59',
    'yemin_pazari': '17c7413738c63b1fc6013b92d8e991ccd9b9696f23c2c284ebdae0cd6e2a97a7'
}

if __name__ == '__main__':
    entries = read_kit()
    with ZipFile(argv[1]) as archive:
        for key, sha in MAPS.items():
            name = '07_SAHNELER_HARITALAR_ZINDANLAR_EK7/hub_haritalar/map_' + key + '_1920x1080.webp'
            data = archive.read(name)
            if digest(data) != sha:
                raise ValueError(name)
            entries['map_' + key] = data
    write_kit(entries)
