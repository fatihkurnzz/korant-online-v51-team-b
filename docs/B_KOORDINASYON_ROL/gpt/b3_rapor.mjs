// GPT B3 evidence report — read only; consumes Codex verified summaries.
// node b3_rapor.mjs aday/summary.json B3_DALGA1_KARSILASTIRMA.json b3_cekirdek_varlik_manifest.json > rapor.json
import fs from 'node:fs';
function report(summary,delta,assets){
 if(summary.metadata.candidate!==delta.candidate||summary.metadata.publicationSha!==delta.publicationSha)throw Error("Aday/paket kimliği uyuşmuyor");
 const key=c=>[c.faction,c.viewport.join("x"),c.language,c.screen,c.state].join("/");
 const cases=new Map();
 for(const c of summary.cases){if(cases.has(key(c))||c.candidate!==delta.candidate||c.ok!==(c.failed.length===0))throw Error("Tutarsız kayıt: "+key(c));cases.set(key(c),c);}
 const rows=[];
 for(const f of ["sancak","ocak"])for(const v of ["880x406","667x375","412x915"])for(const l of ["tr","en"])for(const s of ["bag","anvil","win","loss","win-continue","bag-notice","rollback-query","rollback-storage"]){
 const screen=s.startsWith("bag")?(f==="sancak"?"P35-009":"P35-010"):s==="anvil"?(f==="sancak"?"P35-019":"P35-020"):s.startsWith("rollback")?"P35":f==="sancak"?"P35-089":"P35-090";
 const k=[f,v,l,screen,s].join("/"),c=cases.get(k),d=delta.cases[k];
 if(d&&(!c||d.after!==c.ok||d.newRecord!==c.record))throw Error("Eşleme uyuşmazlığı: "+k);
 const checks=c?.failed??[];
 const touch=Object.entries(d?.touchPx?.after??{}).filter(([_,px])=>px[0]<44).map(([target,px])=>({target,minCss:px[0],maxCss:px[1]}));
 rows.push({key:k,screen,faction:f,viewport:v,language:l,state:s,status:!c?"BEKLIYOR":c.ok?"GECTI":"KALDI",failure:checks,touch,mixedLanguage:checks.filter(x=>x.includes("mixed-language")),unmeasured:d?.unmeasuredInCandidate??[],flowIncomplete:checks.includes("flow"),musicCheckFailed:checks.includes("opening-music-played"),paired:!!d,record:c?.record??null});
 }
 if(rows.filter(r=>r.record).length!==cases.size||summary.selected!==cases.size||summary.passed!==rows.filter(r=>r.status==="GECTI").length)throw Error("Kapsam veya özet sayacı uyuşmuyor");
 const loaded=delta.candidateAssetsLoaded??{};
 const assetRows=assets.map(a=>{const k="/"+a.webp_yol.replace(/^oyun-son\//,"");return {path:k,status:!loaded[k]?"GOZLENMEDI":loaded[k]===a.webp_sha256?"KARMA_ESLESTI":"KARMA_UYUSMAZ",expected:a.webp_sha256,observed:loaded[k]??null}});
 return {candidate:delta.candidate,publicationSha:delta.publicationSha,expected:96,published:cases.size,passed:rows.filter(r=>r.status==="GECTI").length,failed:rows.filter(r=>r.status==="KALDI").length,pending:rows.filter(r=>r.status==="BEKLIYOR").length,paired:rows.filter(r=>r.paired).length,missingContexts:summary.missingContexts,priority667:rows.filter(r=>r.viewport==="667x375"&&(r.touch.length||r.mixedLanguage.length||r.unmeasured.length||r.flowIncomplete||r.musicCheckFailed)),assets:assetRows,rows,limitations:"Codex özet ve eşleme çıktıları işlenir; ham arşiv, PNG, trace ve hash doğrulaması topla.py sorumluluğunda. Gözlenmeyen varlık kayıp veya kullanılmıyor demek değildir. Görsel puan veya bağımsız kabul üretilmez."};
}
const args=process.argv.slice(2); if(args.length!==3)throw Error('summary.json, comparison.json, asset manifest.json gerekli');
console.log(JSON.stringify(report(...args.map(p=>JSON.parse(fs.readFileSync(p,'utf8')))),null,2));
