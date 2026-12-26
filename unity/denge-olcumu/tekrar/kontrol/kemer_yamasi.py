# Yalnız ölçüm kopyasındaki Motor/Kurallar_taki.cs için: iki kemerin isabeti (acc 50) yerine eski +%50 saldırı (atkPct 50). Oyuna uygulanmaz.
s=open('Motor/Kurallar_taki.cs').read()
for k in('beykemeri','sos'):
    i=s.index('\\"'+k+'\\":['); j=s.index('\\"acc\\":[50,50,50,50]',i); assert j-i<200
    s=s[:j]+'\\"atkPct\\":[50,50,50,50]'+s[j+len('\\"acc\\":[50,50,50,50]'):]
open('Motor/Kurallar_taki.cs','w').write(s)
