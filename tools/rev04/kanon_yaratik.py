#!/usr/bin/env python3
# esleme/yaratik.json + esleme/vfx.json (K03 analizi) → kanon/yaratik.json, kanon/vfx.json ve ÜRETİLMİŞ oyun-son/js/yaratik-olcu.js.
#   python3 -I tools/rev04/kanon_yaratik.py     (kaynak kökü REV04_KOK gerekir: portre kırpımı sprite'ın alfasından hesaplanır)
# Savaş karesi  `yaratik:<kimlik>`   : mob 384 px (512 kaynaktan), boss 512 px (768 kaynaktan) türev; kalite 88. Özgünler yayına girmez.
# Portre        `yaratik:<kimlik>:p` : baş bölgesi kare kırpımı → 128 px (kimlik başına; KIRP_ELLE ile elle düzeltilenler).
# Paket         `yaratik<bölge>` (1 Vahran … 4 Sisli Çukur; boss/etkinlik/dünya bossu kendi bölgesinde) · VFX tek paket `vfx` (384 px).
# Dönüşümler (ölçek, taban, çevirme, ankraj, gölge) KAYNAĞA PİŞİRİLMEZ: js/yaratik-olcu.js tablosunda durur, savas-birim2d.js uygular.
import json, os
from pathlib import Path
from PIL import Image
import numpy as np

D = Path(__file__).resolve().parent
OYUN = D.parents[1] / 'oyun-son'
KOK = Path(os.environ.get('REV04_KOK', '/tmp/claude-0/s/333146627877/scratchpad/rev04/kok'))
Y = json.loads((D / 'esleme/yaratik.json').read_text('utf8'))
V = json.loads((D / 'esleme/vfx.json').read_text('utf8'))

# Kapalı beyaz arka plan artığı temizliği açılan kimlikler (paketle.py beyaz_temizle). 12.12.2026: 89 adayın tamamı, silinecek pikseller
# macentaya boyanmış 300 px föyde tek tek görüldü (hepsi kol/gövde arası, zincir halkası, pelerin/kanat yırtığı, duman arası boşluk);
# 8'i (sand_man, mana_spectre, manticore, mana_predator, screamer, lich, blue_dragon, phantom) tam çözünürlükte önce/sonra karşılaştırıldı.
BEYAZ = set('''small_bandicoot rabid_bandicoot scavenger_bandicoot wood_leech goblin goblin_bouncer goblin_necromancer goblin_juggler skeleton
 burning_skeleton skeleton_champion dire_wolf gloom_hound tarantula black_widow scorpion paralyzer undying rotten_eyes man_eating_tarantula
 ash_knight lizardman mudman sand_man volcanic_rock dark_stone giant_golem tree_ghost tree_ghost_variant titan_sapling desert_golem
 tree_ghost_king saber_tooth troll_warrior troll_shaman troll_witch_doctor half_troll_warrior troll_captain troll_king centaur_archer
 centaur_sniper centaur_captain crimson_wing hornet harpy harpy_queen ape stegodon mastodon lycan manticore ghost ghost_warrior specter wraith
 phantom shadow red_ghost wandering_spectre shadow_spectre mana_spectre mage_ghost wandering_knight_ghost mana_predator dark_knight
 shade_knight shadow_knight revenge_knight death_knight evil_wizard skeleton_lord death_wizard reaper screamer lamentation lich dark_mare
 shade_mare death_mare dread_mare lamia dragon_servant bone_dragon blue_dragon dark_dragon devsolucan erlik bozdag kristalbekci'''.split())
# Ayağı yere basmayan (sis/duman/hortum tabanlı, süzülen) türler: temas gölgesi kısılır
SUZULEN = set('''ghost specter wraith phantom shadow red_ghost wandering_spectre shadow_spectre mana_spectre screamer lamentation mana_predator
 sand_man desert_golem mage_ghost ghost_warrior wandering_knight_ghost'''.split())
# Portre kırpımı elle düzeltmeleri: kimlik → [merkez x, merkez y, kenar] (tuval oranı; ızgaralı föyde gözle ayarlandı)
KIRP_ELLE = json.loads((D / 'esleme/yaratik_portre_elle.json').read_text('utf8')) if (D / 'esleme/yaratik_portre_elle.json').exists() else {}


def portre_kirp(x):
    """Baş bölgesi için kare kırpım [l, t, r, b] (kaynak pikseli). Dik duranlarda üst-orta, yatay hayvanlarda baktığı yanın üstü."""
    if x['id'] in KIRP_ELLE:
        cx, cy, k = KIRP_ELLE[x['id']]
        N = x['px'][0]
        s = int(k * N)
        l, t = max(0, min(N - s, int(cx * N - s / 2))), max(0, min(N - s, int(cy * N - s / 2)))
        return [l, t, l + s, t + s]
    from scipy import ndimage as ndi
    a = np.array(Image.open(KOK / x['kaynak']).convert('RGBA'))[:, :, 3] > 40
    N = a.shape[0]
    l, t, r, b = x['alfa_kutu']
    bw, bh = r - l, b - t
    # ince yapılar (silah, asa, boynuz ucu, kuyruk) açma işlemiyle atılır: baş, kalan kütlenin üst bandının ağırlık merkezinde aranır
    g = ndi.binary_opening(a, structure=np.ones((3, 3)), iterations=max(2, int(0.022 * N)))
    if not g.any():
        g = a
    if x['yon'] == 'belirsiz' or bh > 1.2 * bw:
        s = int(max(0.34 * N * 0.914, min(0.46 * bh, 0.6 * bw)))
        gt = int(np.where(g.any(1))[0][0])
        bant = g[gt: gt + int(0.16 * bh)]
        w = bant.sum(0).astype(float)
        cx = int((w * np.arange(N)).sum() / max(1, w.sum()))
        x0, y0 = cx - s // 2, gt - int(0.12 * s)
    else:
        s = int(min(0.62 * bh, 0.55 * bw))
        xs = np.where(g.any(0))[0]
        x0 = int(xs[0]) - int(0.06 * s) if x['yon'] == 'sol' else int(xs[-1]) - s + int(0.06 * s)
        kol = g[:, max(0, x0):max(0, x0) + s]
        ys = np.where(kol.any(1))[0]
        y0 = (int(ys[0]) if len(ys) else t) - int(0.08 * s)
    x0 = max(0, min(N - s, x0))
    y0 = max(0, min(N - s, y0))
    return [x0, y0, x0 + s, y0 + s]


kanon, olcu = [], {}
for x in Y:
    i, boss = x['id'], x['boss']
    paket = f"yaratik{x['bolge']}"
    px = 512 if x['px'][0] == 768 else 384
    ortak = {'paket': paket, 'kaynak': x['kaynak'], 'sha256': x['sha256']}
    if i in BEYAZ:
        ortak['beyaz_temizle'] = True
    kanon.append({'k': f'yaratik:{i}', **ortak, 'boyut': [px, px], 'kalite': 88})
    kanon.append({'k': f'yaratik:{i}:p', **ortak, 'kirp': portre_kirp(x), 'boyut': [128, 128], 'kalite': 86})
    ax = x['ayak_x']
    olcu[i] = [x['onerilen_olcek'], round(1 - x['ayak_y'], 3), {'sol': 0, 'sag': 1}.get(x['yon'], 2), x['gorunur_boy'],
               round((ax[0] + ax[1]) / 2 - 0.5, 3), round(ax[1] - ax[0], 3), 0.5 if i in SUZULEN else 1]
assert len(olcu) == 146
(D / 'kanon/yaratik.json').write_text(json.dumps(kanon, ensure_ascii=False, indent=0) + '\n', 'utf8')

vk = []
for e in V['efektler']:
    ad = e['vfx_id'][4:]  # vfx_01_steel_slash → 01_steel_slash · vfx_boss_phase2_aura → boss_phase2_aura
    vk.append({'k': 'vfx:' + ad, 'paket': 'vfx', 'kaynak': e['kaynak'], 'sha256': e['sha256'], 'boyut': [384, 384], 'kalite': 86})
(D / 'kanon/vfx.json').write_text(json.dumps(vk, ensure_ascii=False, indent=0) + '\n', 'utf8')

satir = ',\n'.join(f'  {k}: {json.dumps(v, separators=(",", ":"))}' for k, v in olcu.items())
(OYUN / 'js/yaratik-olcu.js').write_text(
    '// OTOMATİK ÜRETİLİR (tools/rev04/kanon_yaratik.py ← tools/rev04/esleme/yaratik.json) — elle düzenleme.\n'
    '// REV04 yaratık sprite\'larının kimlik başına dönüşüm tablosu (kaynağa pişirilmez; savas-birim2d.js uygular):\n'
    '// kimlik: [ölçek (bugünkü görünür dünya boyunu koruyan çarpan), taban (ayak çizgisinin alttan oranı), yön (0 doğal sola · 1 doğal sağa:\n'
    '// düşman tarafında çevrilir · 2 cepheden: çevrilmez), görünür boy (tuval oranı), gölge x kayması (ayak bandı merkezi − 0,5),\n'
    '// ayak bandı genişliği (tuval oranı), gölge koyuluk çarpanı (süzülen/sis tabanlı türlerde 0,5)]\n'
    'export const YOLCU = {\n' + satir + ',\n};\n', 'utf8')
print(len(kanon), 'yaratık kanon satırı;', len(vk), 'vfx; beyaz_temizle', sum(1 for k in kanon if k.get('beyaz_temizle')) // 2,
      '; çevrilen (doğal sağ)', sum(1 for v in olcu.values() if v[2] == 1))
