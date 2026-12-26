import json,glob
A=json.load(open('don_esya.json')); ad=lambda b:'-' if b is None else A[b]['ad']+f"({A[b]['sv']})"
S={}
for f in glob.glob('ham/dnsec_*.jsonl'):
    for l in open(f):
        try: o=json.loads(l)
        except Exception: continue
        S[o['y'],o['sv']]=o
if __name__=='__main__':
    for (y,sv),o in sorted(S.items(),key=lambda x:(x[0][1],x[0][0])): print(sv,y,'| N:',ad(o['nr']),ad(o['nl']),'| E:',ad(o['er']),ad(o['el']),'| nt:',', '.join(map(ad,o['nt'])).replace('(1)',''),'| et:',', '.join(map(ad,o['et'])).replace('(1)',''))
