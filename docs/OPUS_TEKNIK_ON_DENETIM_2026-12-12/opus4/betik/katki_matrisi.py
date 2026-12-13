# kanit/blame_opus.csv -> KATKI_MATRISI.csv (alan/dosya/test, Opus payı, Opus'un ilgili ön denetim hükümleri, bağımsızlık)
import csv, sys
H = {  # dosya: (alan, Opus ön denetim hükümleri, katkısız önerilen)
 'sunucu/sunucu.mjs': ('sunucu/otorite', 'PG güvenlik 30/30 PASS; PGB PASS; YTK/KAY FAIL', 'GPT/Neon'),
 'sunucu/auth.mjs': ('sunucu/kimlik', 'YTK-02 giriş kilidi FAIL; PG güvenlik PASS', 'GPT/Neon'),
 'sunucu/store-pg.mjs': ('depo/PG', 'PGB PASS; KAY-14 FAIL', 'Kök sonrası Opus katkısı yok; kök öncesi yazarlık bilinmiyor → katkısız teyit önerilir'),
 'sunucu/store-file.mjs': ('depo/File', 'KAY-03/04 FAIL', 'Kök sonrası Opus katkısı yok; kök öncesi yazarlık bilinmiyor → katkısız teyit önerilir'),
 'oyun-son/shared/nobet.js': ('Kristal Nöbeti', 'NBT-02/04/05 FAIL; oda/ödül PASS', 'GPT/Neon (oda PASS için)'),
 'oyun-son/shared/coop.js': ('ortak oda', 'NBT oda/kopma PASS; SAV-05 FAIL', 'GPT/Neon'),
 'oyun-son/shared/game.js': ('çekirdek eylem', 'KRT-01 FAIL; OPUS-04', 'GPT/Neon'),
 'oyun-son/shared/state.js': ('kayıt/durum', 'KAY-09..13', 'GPT/Neon'),
 'oyun-son/shared/battle.js': ('savaş motoru', 'JSC/SM/V8 1.320 savaş PASS; DS-12 çürütme; SAV-01/04', 'Neon'),
 'oyun-son/shared/meydan-denge.js': ('PvP denge', 'R28/R29 T2 (Opus geliştirici)', 'Neon + muhafız'),
 'oyun-son/shared/kitsecici.js': ('kurulum kiti', 'KIT_URUN=1 (Opus geliştirici)', 'Neon'),
 'oyun-son/shared/solo.js': ('tekli PvE', 'SRI-01 FAIL; DS-22', 'Neon'),
 'oyun-son/shared/grup.js': ('grup/Sancak/Anıt', '-', 'Neon (N2-PVE-02, NEON:SAV-05)'),
 'oyun-son/shared/hisar.js': ('Hisar', 'HSR-01..06', 'Kök sonrası Opus katkısı yok; kök öncesi yazarlık bilinmiyor → katkısız teyit önerilir'),
 'oyun-son/shared/kesif.js': ('Keşif', 'XP payı kararları (Opus geliştirici)', 'Neon/GPT'),
 'oyun-son/shared/hero.js': ('kahraman', '-', 'Neon'),
 'oyun-son/shared/items.js': ('eşya', '-', 'Neon'),
 'oyun-son/shared/katki.js': ('Köz/katkı', 'H1 altyapısı (Opus geliştirici)', 'Neon'),
 'oyun-son/shared/modes.js': ('kipler', 'UZN-01/KAY-12', 'GPT/Neon'),
 'oyun-son/shared/kule.js': ('Kül Kulesi', 'DS-12 çürütme (5 Kule kurulmadı)', 'Neon'),
 'test/calistir.sh': ('koşucu', 'KSU-01/03 FAIL; S1 PASS', 'GPT'),
 'test/bekci.mjs': ('koşucu', 'S1 RC PASS; KSU-09', 'GPT'),
 'test/statik/paket_taze.mjs': ('paket tazeliği', 'S3 241 modül PASS; KSU-05', 'GPT'),
 'tools/kabul/holdout_on_kontrol.py': ('holdout ön kontrol', 'S5 12/14 PASS; KSU-06', 'Muhafız/GPT'),
 'test/sunucu/guvenlik.test.mjs': ('güvenlik testi', 'PG 30/30 PASS', 'GPT/Neon + yeni negatifler'),
 'test/statik/referans.mjs': ('referans testi', 'N2-TEST-01 teyidi', 'Opus teyidi geçerli (çıkış satırları kök)'),
}
rows=[]
for f in sys.argv[1:]:
  for r in csv.DictReader(open(f, encoding='utf-8')):
    d=r['dosya']
    if d not in H or int(r['toplam_satir'])==0: continue
    a,h,k=H[d]; y=float(r['opus_yuzde'])
    b='BAGIMSIZ_DEGIL' if y>=20 else ('KISMI_SERH' if y>0 else 'KOK_SONRASI_OPUS_YOK(kok_oncesi_bilinmiyor)')
    rows.append([a,d,r['toplam_satir'],r['opus_satir'],r['opus_yuzde'],r['kok_icealim_satir'],h,b,k])
seen=set(); out=[]
for x in rows:
  if x[1] in seen: continue
  seen.add(x[1]); out.append(x)
w=csv.writer(open('KATKI_MATRISI.csv','w',newline='',encoding='utf-8'))
w.writerow(['alan','dosya','yasayan_satir','opus_satir','opus_yuzde','kok_icealim_satir','opus_on_denetim_hukmu','opus_PASS_bagimsizligi','onerilen_katkisiz_dogrulayici'])
w.writerows(sorted(out,key=lambda x:-float(x[4])))
print(len(out),'satir')
