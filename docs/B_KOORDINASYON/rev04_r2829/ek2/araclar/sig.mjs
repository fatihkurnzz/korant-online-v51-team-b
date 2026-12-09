// Kurulum imzaları: tablo çapalarından (K.s) ve uzman satırının kademe referanslarından (row[2|3]) türetilir (yaklaşık; savaş koşmaz).
import {writeFileSync} from 'node:fs';
const M=await import('/home/user/korant-online-v51-team-b/oyun-son/shared/meydan-denge.js');
const P=M.DENGE_PATHS, PR=['default','alt','offense'], out=[];
for(let L=12;L<=65;L++){const R=M.MEYDAN_KURULUM.K[L],U=M.MEYDAN_UZMAN.S[L];
  for(const [si,st] of [[0,'standard4'],[1,'rare7']])for(let k=0;k<8;k++)for(let p=0;p<3;p++){const s=R.s[p];
    out.push({L,st,a:P[k],pr:PR[p],gx:U[2+si][k],gq:s[si][k],gc:s[2+si][k],gw:s[4][k]});}}
writeFileSync(process.argv[2],JSON.stringify(out));console.log(out.length);
