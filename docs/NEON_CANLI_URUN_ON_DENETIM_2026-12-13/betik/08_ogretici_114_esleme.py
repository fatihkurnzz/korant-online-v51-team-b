#!/usr/bin/env python3
"""114 tarihsel ogretici karesi (Antigravity TAM_EKRAN_VE_ISLEV_ESLEME.csv t_adim_* satirlari) ->
guncel TUT_STEPS evresi (shared/meta.js:262, bd6491a) -> bu denetimin canli FTUE gozlemi (kanit/02_ftue_devam).
Kaynak analizi + canli kanit birlesimi; 114 kare 114 ayri canli tamamlanmis adim DEGILDIR."""
import csv, json, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent.parent
AG = Path('/tmp/neon_audit_refs/antigravity/docs/EKRAN_ENVANTERI/BUTUNSEL_DENETIM_2026-12-13/TAM_EKRAN_VE_ISLEV_ESLEME.csv')
TUT = ['story', 'battle', 'bar', 'hunt', 'carsi', 'merchant', 'equip', 'child', 'worm', 'rescue', 'skills', 'quests', 'chat']
EVRE = {'R027_01': [0], 'R027_02': [1, 2, 3], 'R027_03': [4, 5, 6, 7, 8, 9], '08_Yetenek': [10]}
rows = [json.loads(l) for l in (HERE / 'kanit/02_ftue_devam/ftue_8_karakter.jsonl').open()]
n = len(rows)
gorulen = {i: sum(1 for r in rows if f'Adım {i}/12' in r['steps_reached']) for i in range(1, 13)}
softlock = sum(1 for r in rows if r.get('equip_softlock_observed'))
def durum(i):
    if i == 0:
        return ('DOGAL_CANLI', f'orman sahnesi {n}/{n} dogal gecildi (sonraki Adim 1 dogal ulasildi)')
    if i in (1, 2, 3, 5):
        return ('DOGAL_CANLI', f'{gorulen[i]}/{n} dogal gozlendi')
    if i == 4:
        return ('DOLAYLI', f'Adim 4 (carsi) ekran ornegi alinmadi; Adim 5 {gorulen[5]}/{n} dogal ulasildigi icin gecildigi cikarimi; ayri kanit yok')
    if i == 6:
        return ('DOGAL_CANLI_FAIL', f'{softlock}/{n} dogal softlock (NEON-CANLI-F01: eski secici + .tblk engeli)')
    return ('KURTARMALI', f'{gorulen[i]}/{n} yalniz ?tut=0 kurtarmasi sonrasi gozlendi; dogal FTUE basarisi sayilmaz')
out = HERE / '05_OGRETICI_114_ESLEME.csv'
with AG.open(encoding='utf-8') as f, out.open('w', newline='', encoding='utf-8') as g:
    w = csv.writer(g)
    w.writerow(['Esleme_ID', 'Halk', 'Tarihsel_Kare', 'Antigravity_Evre', 'Guncel_TUT_Adimlari', 'Canli_Durum', 'Canli_Not', 'Kanit'])
    k = 0
    for x in csv.DictReader(f):
        if 't_adim_' not in x['Tarihsel_ZIP_Yolu']:
            continue
        ev = next((e for e in EVRE if e in x['Yeni_Tasarim_Dosyasi']), None)
        idx = EVRE.get(ev, [])
        ds = [durum(i) for i in idx]
        en_kotu = next((d for d in ('DOGAL_CANLI_FAIL', 'KURTARMALI', 'DOLAYLI', 'DOGAL_CANLI') if any(s[0] == d for s in ds)), 'ESLENEMEDI')
        w.writerow([x['Esleme_ID'], x['Halk'], x['Tarihsel_ZIP_Yolu'].split('/')[-1], ev,
                    ' '.join(f'{i}:{TUT[i]}' for i in idx), en_kotu, ' | '.join(f'{TUT[i]}: {d[1]}' for i, d in zip(idx, ds)),
                    'kanit/02_ftue_devam/ftue_8_karakter.jsonl'])
        k += 1
print(k, 'satir ->', out)
