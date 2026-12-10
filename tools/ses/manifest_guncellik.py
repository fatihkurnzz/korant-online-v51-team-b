#!/usr/bin/env python3
"""Ses manifesti güncellik denetimi (ölçüm; dinleme kabulü ya da bağımsız kabul DEĞİL). Hiçbir oyun dosyasına ve SES_MANIFEST.json'a yazmaz.
  python3 -I tools/ses/manifest_guncellik.py <oyun-son> <docs/fable/ses/SES_MANIFEST.json> <cikti.json>
oyun-son/audio altındaki HER dosyayı uzantıya göre ses / ses-dışı diye ayırır; ses dosyalarının SHA-256 ve boyutunu manifestteki
`dosyalar` kayıtlarıyla karşılaştırır. Ses-dışı dosyalar (ör. lisans metni) ses sayımına katılmaz, ayrı listelenir.
Çıkış kodu: 0 = yayındaki her ses dosyası manifestte ve SHA aynı; 1 = farklı ya da manifestte olmayan ses dosyası var."""
import sys, os, json, hashlib
oyun, manifest, cikti = sys.argv[1:4]
SES_UZ = ('.ogg', '.m4a', '.mp3', '.wav', '.flac', '.opus', '.aac')
KORUNAN = ('audio/intro.mp3', 'audio/intro.ogg', 'audio/kizil-goz.mp3', 'audio/kizil-goz.ogg')  # kizil-goz.ogg: 10.12'de yalnız başlık kazancı değişti (opus_kazanc.py); manifest kaydı da güncellendi, eşleşme yine aranır
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
M = json.load(open(manifest, encoding='utf-8'))
man = {d['yol']: d for d in M['dosyalar']}
ses, disi = {}, {}
for kok, _, adlar in os.walk(os.path.join(oyun, 'audio')):
    for a in adlar:
        tam = os.path.join(kok, a); yol = os.path.relpath(tam, oyun).replace(os.sep, '/')
        (ses if a.lower().endswith(SES_UZ) else disi)[yol] = {'sha256': sha(tam), 'boyut': os.path.getsize(tam)}
ayni = sorted(y for y in ses if y in man and man[y]['sha256'] == ses[y]['sha256'] and man[y]['boyut'] == ses[y]['boyut'])
farkli = sorted(y for y in ses if y in man and y not in ayni)
yok = sorted(y for y in ses if y not in man)
kalkmis = sorted(y for y in man if y not in ses)
R = {
    '_aciklama': 'SES_MANIFEST.json ile çalışma ağacındaki oyun-son/audio karşılaştırması. Ölçümdür; dinleme kabulü ve bağımsız kabul değildir.',
    'arac': 'tools/ses/manifest_guncellik.py', 'manifest': manifest, 'manifest_sha256': sha(manifest), 'manifest_uretim': M.get('uretim'),
    'audio_altindaki_dosya': len(ses) + len(disi), 'ses_dosyasi': len(ses), 'ses_disi_dosya': disi,
    'uzanti_dagilimi': {u: sum(1 for y in ses if y.endswith(u)) for u in SES_UZ if any(y.endswith(u) for y in ses)},
    'manifestle_ayni_sha_ve_boyut': len(ayni), 'farkli_sha': farkli, 'manifestte_olmayan_ses_dosyasi': yok,
    'manifestte_olup_agacta_olmayan': kalkmis, 'manifest_kayit_sayisi': len(man),
    'korunan': {k: (k in ayni) for k in KORUNAN},
    'sonuc': 'GECTI' if not farkli and not yok and all(k in ayni for k in KORUNAN) else 'KALDI',
}
json.dump(R, open(cikti, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps({k: R[k] for k in ('audio_altindaki_dosya', 'ses_dosyasi', 'manifestle_ayni_sha_ve_boyut', 'farkli_sha', 'manifestte_olmayan_ses_dosyasi', 'manifestte_olup_agacta_olmayan', 'sonuc')}, ensure_ascii=False))
print('ses-dışı:', list(disi))
sys.exit(0 if R['sonuc'] == 'GECTI' else 1)
