#!/usr/bin/env python3
"""HUD V2.1 parçalarını tek JS modülüne gömer (oyun-son/js/v51-hud21-png.js).
Baytlar AYNEN base64'lenir (yeniden kodlama yok, kalite kaybı yok); her parçanın sha256'sı teslim manifestiyle karşılaştırılır.
Kullanım: python3 tools/hud21-gom.py /yol/hud_girdi  (varsayılan /home/claude/hud_girdi)"""
import base64, hashlib, json, sys, os
K = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/hud_girdi'
I = os.path.join(K, 'img/v51_hud')
ORTAK = {  # anahtar -> teslim dosyası (iki halkta aynı)
  'pill': 'topbar/hud_resource_pill.webp', 'plus': 'topbar/hud_plus_btn.webp',
  'akce': 'topbar/ico_akce.webp', 'yakut': 'topbar/ico_yakut.webp', 'enerji': 'topbar/ico_enerji.webp',
  'bell': 'topbar/ico_bell.webp', 'mail': 'topbar/ico_mail.webp', 'gear': 'topbar/ico_gear.webp',
  'help': 'topbar/ico_help.webp', 'pin': 'topbar/ico_pin.webp', 'crest': 'topbar/hud_logo_crest.webp',
  'medal': 'rail/hud_rail_medallion.webp', 'medal_p': 'rail/hud_rail_medallion_pressed.webp',
  'badge': 'badges/hud_badge_red.webp', 'exp': 'bar/hud_exp_track.webp',
  'd_karakter': 'dock/dock_karakter.webp', 'd_yetenek': 'dock/dock_yetenek.webp', 'd_canta': 'dock/dock_canta.webp',
  'd_gorevler': 'dock/dock_gorevler.webp', 'd_klan': 'dock/dock_klan.webp', 'd_kervan': 'dock/dock_kervan.webp',
}
HALK = {  # oyun kimliği: sancak = Elentha, ocak = Kragmir
  'sancak': {'topbar': 'topbar/hud_topbar_bg_elentha.webp', 'ring': 'topbar/hud_portrait_ring_elentha.webp', 'banner': 'topbar/hud_banner_elentha.webp',
             'diamond': 'dock/hud_diamond_elentha.webp', 'diamond_p': 'dock/hud_diamond_elentha_pressed.webp', 'savas': 'dock/hud_savas_elentha.webp',
             'plaque': 'world/hud_building_plaque_elentha.webp'},
  'ocak': {'topbar': 'topbar/hud_topbar_bg_kragmir.webp', 'ring': 'topbar/hud_portrait_ring_kragmir.webp', 'banner': 'topbar/hud_banner_kragmir.webp',
           'diamond': 'dock/hud_diamond_kragmir.webp', 'diamond_p': 'dock/hud_diamond_kragmir_pressed.webp', 'savas': 'dock/hud_savas_kragmir.webp',
           'plaque': 'world/hud_building_plaque_kragmir.webp'},
}
man = {a['path']: a['sha256'] for a in json.load(open(os.path.join(K, 'MANIFEST_V51_ZORUNLU_HUD_V2_1.json')))['assets']}
def b64(rel):
    b = open(os.path.join(I, rel), 'rb').read(); h = hashlib.sha256(b).hexdigest()
    assert man.get('img/v51_hud/' + rel) == h, ('manifest sha uyuşmuyor', rel)
    return base64.b64encode(b).decode()
out = {'ortak': {k: b64(v) for k, v in ORTAK.items()}, **{h: {k: b64(v) for k, v in m.items()} for h, m in HALK.items()}}
dst = os.path.join(os.path.dirname(__file__), '..', 'oyun-son', 'js', 'v51-hud21-png.js')
with open(dst, 'w') as f:
    f.write('// HUD V2.1 parçaları (otomatik üretim: tools/hud21-gom.py; teslim baytları aynen, yeniden kodlama yok)\n')
    f.write('// ortak: iki halk; sancak = Elentha, ocak = Kragmir. ui-hub.js s2Images() --h21-<anahtar> CSS değişkeni yazar (css/v51-hud21.css).\n')
    f.write('export default ' + json.dumps(out, separators=(',', ':')) + ';\n')
print(dst, os.path.getsize(dst))
