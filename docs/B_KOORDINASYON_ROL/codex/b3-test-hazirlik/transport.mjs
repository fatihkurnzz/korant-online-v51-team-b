import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, realpathSync } from 'node:fs';
import { join, extname } from 'node:path';

export const sha = value => createHash('sha256').update(value).digest('hex');
const mime = {'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css',
  '.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg',
  '.svg':'image/svg+xml','.ogg':'audio/ogg','.mp3':'audio/mpeg','.m4a':'audio/mp4',
  '.woff2':'font/woff2','.wasm':'application/wasm','.glb':'model/gltf-binary'};

export function publication(tree, configured) {
  const git=(...args)=>execFileSync('git',['-C',tree,...args],{encoding:'utf8'}).trim();
  const candidate=git('rev-parse','HEAD');
  const sourceTree=git('rev-parse','HEAD:oyun-son');
  if (git('status','--porcelain','--','oyun-son')) throw new Error('Aday oyun çalışma ağacı temiz değil');
  const dir=realpathSync(configured);
  if (readFileSync(join(dir,'SOURCE_SHA'),'utf8').trim()!==candidate) throw new Error('Yayın kaynak SHA eşleşmiyor');
  const manifest=readFileSync(join(dir,'PUBLICATION.sha256'));
  const assets=new Map();
  for (const line of manifest.toString().split('\n').filter(Boolean)) {
    const match=/^([a-f0-9]{64})  \.(\/[^\r\n]+)$/.exec(line);
    if (!match || match[2].split('/').includes('..') || assets.has(match[2])) throw new Error('Yayın manifesti geçersiz');
    const filename=join(dir,match[2]);
    if (!realpathSync(filename).startsWith(dir+'/')) throw new Error('Yayın girdisi kök dışında');
    if (sha(readFileSync(filename))!==match[1]) throw new Error('Yayın baytı değişti: '+match[2]);
    assets.set(match[2],match[1]);
  }
  if (!assets.has('/index.html')) throw new Error('Yayın giriş dosyası eksik');
  return {candidate,sourceTree,dir,manifest:sha(manifest),assets};
}

export async function serve(source) {
  const server=createServer((req,res)=>{
    try {
      if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405);res.end();return;}
      let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      if (path==='/') path='/index.html';
      if (!source.assets.has(path)) {res.writeHead(404);res.end();return;}
      const data=readFileSync(join(source.dir,path));
      if (sha(data)!==source.assets.get(path)) throw new Error('Etkin yayın değişti: '+path);
      res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream','Content-Length':data.length});
      res.end(req.method==='HEAD'?undefined:data);
    } catch {res.writeHead(500);res.end();}
  });
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  return {origin:'http://127.0.0.1:'+server.address().port,close:()=>new Promise(r=>server.close(r))};
}

export function treeHashes(dir, predicate = () => true) {
  const result={};
  function walk(path,prefix='') {
    for (const e of readdirSync(path,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en'))) {
      const relative=prefix+e.name, absolute=join(path,e.name);
      if (e.isDirectory()) walk(absolute,relative+'/');
      else if (e.isFile()&&predicate(relative)) result[relative]=sha(readFileSync(absolute));
    }
  }
  walk(dir);
  return result;
}
