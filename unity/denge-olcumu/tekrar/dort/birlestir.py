# aday yetenek kümelerini ayrı dosyalara böler: ham/kit2 -> aday/ana.txt (ağaç ""), aday/yan.txt (ağaç "2")
import glob,os
os.makedirs('aday',exist_ok=True); L=[l for f in glob.glob('ham/kit2/tkitara_*.jsonl') for l in open(f) if l.startswith('KIT|')]
open('aday/ana.txt','w').writelines(sorted(l for l in L if l.split('|')[1]=='')); open('aday/yan.txt','w').writelines(sorted(l for l in L if l.split('|')[1]=='2')); print(len(L))
