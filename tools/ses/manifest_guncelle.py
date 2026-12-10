#!/usr/bin/env python3
"""Güncel ses manifesti üreticisi (ölçüm aktarımı; dinleme kabulü ya da bağımsız kabul DEĞİL). SES_MANIFEST.json'a ve oyun dosyalarına yazmaz.
  python3 -I tools/ses/manifest_guncelle.py <oyun-son> <docs/fable/ses/SES_MANIFEST.json> <cikti.json> [--tarih YYYY-MM-DD] [--ffprobe-yok]

Neden: SES_MANIFEST.json (01.12.2026) 94 kayıt taşır; 4'ü sonradan yayından kaldırıldı. Tam yeniden üretim (test/ses/ses_manifest.py) bu
ortamda olmayan teslim dizinlerini ister. Bu araç güncel ağaçtaki her ses dosyası için:
  1. SHA-256 ve boyutu yeniden hesaplar; eski manifestteki kayıtla AYNIYSA o kaydın ölçüm alanlarını (LUFS, tepe, dikiş …) aynen taşır.
     SHA farklıysa ya da kayıt yoksa ölçüm TAŞINMAZ (uydurulmaz): kayıt `olcum_tasinamadi` ile işaretlenir, çıkış kodu 1 olur.
  2. ffprobe varsa kap/kodek/profil/örnekleme/kanal/süre/bit hızını dosyadan YENİDEN ölçer ve eski kayıtla karşılaştırır (`yeniden_olcum`).
     ffprobe yoksa bu bölüm yazılmaz (değer uydurulmaz), `uretim.yeniden_olcum` = "yapilmadi".
  3. Eski manifestte olup ağaçta olmayan kayıtları `kaldirilan` bölümüne, kaldıran commit (git günlüğünden) ve gerekçeyle yazar.
  4. Ses olmayan dosyaları (ör. lisans metni) `ses_disi` bölümüne yazar; ses sayımına katmaz.
Belirlenimci: aynı ağaç + aynı eski manifest + aynı --tarih → bayt eşit çıktı (dosyalar yola göre sıralı; saat/ortam bilgisi yazılmaz).
--tarih verilmezse SOURCE_DATE_EPOCH, o da yoksa bugünün UTC tarihi kullanılır.
Çıkış kodu: 0 = her ses dosyası eski kayıtla SHA+boyut eşleşti ve (ölçüldüyse) yeniden ölçüm farksız; 1 = aksi."""
import sys, os, json, hashlib, subprocess, shutil, datetime

secenek = sys.argv[1:]
tarih = secenek[secenek.index('--tarih') + 1] if '--tarih' in secenek and secenek.index('--tarih') + 1 < len(secenek) else None
arg = [a for i, a in enumerate(secenek) if not a.startswith('--') and not (i and secenek[i - 1] == '--tarih')]
if len(arg) != 3: sys.exit(__doc__)
oyun, eski_yol, cikti = arg
if tarih is None:
    e = os.environ.get('SOURCE_DATE_EPOCH')
    tarih = (datetime.datetime.fromtimestamp(int(e), datetime.timezone.utc) if e else datetime.datetime.now(datetime.timezone.utc)).strftime('%Y-%m-%d')
SES_UZ = ('.ogg', '.m4a', '.mp3', '.wav', '.flac', '.opus', '.aac')
KIMLIK = ('yol', 'boyut', 'sha256')
PROBE = ('kodek', 'profil', 'ornekleme_hz', 'kanal', 'sure_sn', 'bit_hizi_bps', 'kap')  # ses_manifest.py ile aynı alanlar ve yuvarlama
KALDIRMA_GEREKCE = {  # yalnız bilinen, belgelenmiş kaldırmalar; listede olmayan için gerekçe uydurulmaz
    'audio/arka-plan.mp3': 'Eski arka plan müziği; yayından kaldırıldı (devir kaydı §14/§15). Kodda başvuru yok.',
    'audio/arka-plan.ogg': 'Eski arka plan müziği; yayından kaldırıldı (devir kaydı §14/§15). Kodda başvuru yok.',
    'audio/boss.mp3': 'Eski boss müziği; yayından kaldırıldı (devir kaydı §14/§15). Kodda başvuru yok.',
    'audio/boss.ogg': 'Eski boss müziği; yayından kaldırıldı (devir kaydı §14/§15). Kodda başvuru yok.',
}

def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()

def git(*a):
    try: return subprocess.check_output(['git', '-C', oyun, *a], stderr=subprocess.DEVNULL).decode().strip()
    except Exception: return None

ffprobe = None if '--ffprobe-yok' in secenek else shutil.which('ffprobe')
def probe(p):
    j = json.loads(subprocess.check_output([ffprobe, '-v', 'error', '-show_format', '-show_streams', '-of', 'json', p]))
    s = [x for x in j['streams'] if x.get('codec_type') == 'audio'][0]; f = j['format']
    return {'kodek': s['codec_name'], 'profil': s.get('profile'), 'ornekleme_hz': int(s['sample_rate']), 'kanal': int(s['channels']),
            'sure_sn': round(float(f['duration']), 4), 'bit_hizi_bps': int(f.get('bit_rate') or 0), 'kap': f['format_name']}

eski_ham = open(eski_yol, 'rb').read()
E = json.loads(eski_ham.decode('utf-8'))
eski = {d['yol']: d for d in E['dosyalar']}
if len(eski) != len(E['dosyalar']): sys.exit('eski manifestte yinelenen yol var')

ses, disi = [], []
for kok, dizinler, adlar in os.walk(os.path.join(oyun, 'audio')):
    dizinler.sort()
    for a in sorted(adlar):
        tam = os.path.join(kok, a); yol = os.path.relpath(tam, oyun).replace(os.sep, '/')
        (ses if a.lower().endswith(SES_UZ) else disi).append((yol, tam))
ses.sort(); disi.sort()

dosyalar, tasinamayan, probe_fark = [], [], []
for yol, tam in ses:
    k = {'yol': yol, 'boyut': os.path.getsize(tam), 'sha256': sha(tam)}
    o = eski.get(yol)
    if o and o['sha256'] == k['sha256'] and o['boyut'] == k['boyut']:
        k.update({a: v for a, v in o.items() if a not in KIMLIK})  # ölçüm alanları: SHA aynı → aynı baytlara ait
        k['olcum_kaynagi'] = 'eski_manifest_sha_eslesti'
    else:
        k['olcum_tasinamadi'] = 'eski manifestte kayıt yok' if not o else 'SHA ya da boyut farklı (eski sha256 %s, boyut %s)' % (o['sha256'], o['boyut'])
        tasinamayan.append(yol)
    if ffprobe:
        y = probe(tam); k['yeniden_olcum'] = y
        if o and 'olcum_tasinamadi' not in k:
            fark = {a: {'eski': o.get(a), 'yeni': y[a]} for a in PROBE if o.get(a) != y[a]}
            k['yeniden_olcum_fark'] = fark
            if fark: probe_fark.append(yol)
    dosyalar.append(k)

kaldirilan = []
for yol in sorted(set(eski) - {y for y, _ in ses}):
    c = git('log', '--diff-filter=D', '--format=%H %cI', '-1', '--', os.path.join('audio', os.path.relpath(yol, 'audio')))
    kaldirilan.append({'yol': yol, 'gerekce': KALDIRMA_GEREKCE.get(yol), 'kaldiran_commit': c.split(' ')[0] if c else None, 'kaldirma_tarihi': c.split(' ')[1] if c else None,
                       'kodda_basvuru': None, 'eski_kayit': eski[yol]})
# Kaldırılan dosyaya kaynak kodda başvuru kalmış mı (paket çıktıları ve bu manifestler hariç; yalnız dosya adı aranır)
def basvuru(ad):
    bulunan = []
    for alt in ('js', 'shared'):
        for kok, dizinler, adlar in os.walk(os.path.join(oyun, alt)):
            dizinler.sort()
            for a in sorted(adlar):
                if not a.endswith('.js') or a.startswith('pk-'): continue
                try:
                    if ad in open(os.path.join(kok, a), encoding='utf-8', errors='ignore').read(): bulunan.append(os.path.relpath(os.path.join(kok, a), oyun).replace(os.sep, '/'))
                except OSError: pass
    return bulunan
for k in kaldirilan: k['kodda_basvuru'] = basvuru(k['yol'])

ses_disi = []
for yol, tam in disi:
    ham = open(tam, 'rb').read()
    try: m = ham.decode('utf-8'); metin = {'satir': len(m.splitlines()), 'ilk_satir': (m.splitlines() or [''])[0].strip(), 'metin': m}
    except UnicodeDecodeError: metin = {'satir': None, 'ilk_satir': None, 'metin': None}
    ses_disi.append({'yol': yol, 'boyut': len(ham), 'sha256': hashlib.sha256(ham).hexdigest(), **metin})

say = lambda f: {a: sum(1 for d in dosyalar if f(d) == a) for a in sorted({str(f(d)) for d in dosyalar})}
R = {
    '_aciklama': 'Korant Online GÜNCEL ses manifesti: çalışma ağacındaki ses dosyaları + SES_MANIFEST.json kayıtlarından SHA eşleşmesi doğrulanarak taşınan ölçümler. '
                 'ÖLÇÜM AKTARIMIDIR; dinleme kabulü, lisans değerlendirmesi ya da bağımsız kabul DEĞİLDİR. LUFS/tepe/dikiş değerleri yeniden ölçülmedi: '
                 'kaynak manifestin ölçümüdür ve yalnız baytları aynı (SHA-256 eşit) dosyalara taşınmıştır. Yeniden üretim: python3 -I tools/ses/manifest_guncelle.py oyun-son docs/fable/ses/SES_MANIFEST.json <cikti> --tarih <tarih>',
    'uretim': {'tarih_utc': tarih, 'arac': 'tools/ses/manifest_guncelle.py', 'kaynak_manifest': 'docs/fable/ses/SES_MANIFEST.json', 'kaynak_manifest_sha256': hashlib.sha256(eski_ham).hexdigest(),
               'kaynak_manifest_uretim': E.get('uretim'), 'kaynak_manifest_kayit': len(eski),
               'yeniden_olcum': ({'arac': subprocess.check_output([ffprobe, '-version']).decode().splitlines()[0], 'alanlar': list(PROBE)} if ffprobe else 'yapilmadi (ffprobe yok)')},
    'sayilar': {'ses_dosyasi': len(dosyalar), 'uzanti': {u: sum(1 for d in dosyalar if d['yol'].endswith(u)) for u in SES_UZ if any(d['yol'].endswith(u) for d in dosyalar)},
                'tur': say(lambda d: d.get('tur')), 'lisans_durumu_dosya_basina': say(lambda d: d.get('lisans_durumu')),
                'olcumu_tasinan': len(dosyalar) - len(tasinamayan), 'olcumu_tasinamayan': tasinamayan,
                'yeniden_olcum_farkli': probe_fark if ffprobe else None, 'kaldirilan': len(kaldirilan), 'ses_disi': len(ses_disi)},
    'dosyalar': dosyalar,
    'kaldirilan': kaldirilan,
    'ses_disi': ses_disi,
    'tasinmayan_bolumler': {'not': 'Kaynak manifestin dosya dışı bölümleri (kimlikler, teslim_butunlugu, olcum özetleri, lisans kayıtları, bağlantı) buraya kopyalanmadı; o tarihli kayıt olarak '
                                   'SES_MANIFEST.json içinde durur ve kaldırılan 4 dosyayı da sayar. Güncel bağlantı ölçümü: test/ses/ses_baglanti.mjs.',
                            'bolumler': sorted(a for a in E if a not in ('dosyalar', '_aciklama', 'uretim'))},
    'sonuc': 'GECTI' if not tasinamayan and not probe_fark else 'KALDI',
}
with open(cikti, 'w', encoding='utf-8') as f: json.dump(R, f, ensure_ascii=False, indent=1); f.write('\n')
print(json.dumps({'ses_dosyasi': len(dosyalar), 'olcumu_tasinan': R['sayilar']['olcumu_tasinan'], 'tasinamayan': tasinamayan, 'yeniden_olcum_farkli': R['sayilar']['yeniden_olcum_farkli'],
                  'kaldirilan': [k['yol'] for k in kaldirilan], 'ses_disi': [s['yol'] for s in ses_disi], 'sonuc': R['sonuc']}, ensure_ascii=False))
sys.exit(0 if R['sonuc'] == 'GECTI' else 1)
