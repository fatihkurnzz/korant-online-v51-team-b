# Soğuk açılış şelalesini aşamalara böler: ilk ekran / karakter / başkent / sonrası (bitiş zamanına göre). Kullanım: python3 -I parca.py <olcum.json>...
import json, sys, re
for f in sys.argv[1:]:
    d = json.load(open(f)); k = d['kosular'][0]['soguk']
    acik = None
    sinir = [('ilk ekran', k['ilk_ekran_ms']), ('karakter', k['karakter_ms']), ('başkent', k['baskent_ms']), ('başkent sonrası', 1e12)]
    print(f"\n### {d['etiket']} · soğuk tekrar 1 (ilk ekran {k['ilk_ekran_ms']/1e3:.1f} s, karakter {k['karakter_ms']/1e3:.1f} s, başkent {k['baskent_ms']/1e3:.1f} s)\n")
    print('| Aşama | İstek | MB | En büyük 4 (MB, bitiş s) |\n|---|---|---|---|')
    alt = 0
    for ad, ust in sinir:
        s = [x for x in k['selale'] if x['son'] is not None and alt <= x['son'] < ust]; alt = ust
        b = sum(x['bayt'] for x in s)
        top = sorted(s, key=lambda x: -x['bayt'])[:4]
        print(f"| {ad} | {len(s)} | {b/1e6:.2f} | " + ', '.join(f"{re.sub(r'[?].*','',x['u']) or '(belge)'} {x['bayt']/1e6:.2f} @{x['son']/1e3:.1f}" for x in top) + ' |')
