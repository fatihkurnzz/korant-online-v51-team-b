// Mühürlü Oda. Taş üretimi savaş zarlarından bağımsızdır. Tekrar kaydı yalnız iki hücre taşır.
import { rng } from './rng.js';
export const N = 7;
const count = N*N;
const line = (i,step) => step===N ? i%N : i-i%N;
function runs(a) {
  const found=[];
  for (const step of [1,N]) for(let j=0;j<N;j++) {
    const start=step===1?j*N:j;
    for(let x=0;x<N;) {
      const from=x, i=start+x*step;
      while(++x<N && a[start+x*step]===a[i]) {}
      if(x-from>=3) found.push({i,step,len:x-from});
    }
  }
  return found;
}
function attempt(a,i,j) {
  if(!Number.isInteger(i)||!Number.isInteger(j)||i<0||j<0||i>=count||j>=count||
    Math.abs(i%N-j%N)+Math.abs(Math.floor(i/N)-Math.floor(j/N))!==1||a[i]===a[j]) return null;
  const b=a.slice();
  [b[i],b[j]]=[b[j],b[i]];
  return runs(b).length ? b : null;
}
export function options(a) {
  const moves=[];
  for(let i=0;i<count;i++) for(const j of [i+1,i+N]) if(attempt(a,i,j)) moves.push([i,j]);
  return moves;
}
function fresh(random) {
  for(;;) {
    const a=[];
    for(let i=0;i<count;i++) {
      const colors=[0,1,2,3,4].filter(c=>!(i%N>=2&&a[i-1]===c&&a[i-2]===c)&&!(i>=2*N&&a[i-N]===c&&a[i-2*N]===c));
      a.push(colors[Math.floor(random()*colors.length)]);
    }
    if(options(a).length) return a;
  }
}
export const opening = seed => fresh(rng(seed^0x6d41e5));
export function match(a,i,j,seed,turn) {
  let grid=attempt(a,i,j);
  if(!grid) return null;
  const random=rng(seed ^ Math.imul(turn+1,0x9e3779b9));
  const frames=[],colors=[0,0,0,0,0];
  for(let n=0;n<32;n++) {
    const groups=runs(grid);
    if(!groups.length) break;
    const cells=new Set();
    for(const g of groups) {
      if(g.len>=5) grid.forEach((v,k)=>{if(v===grid[g.i]) cells.add(k);});
      const from=g.len===4?line(g.i,g.step):g.i;
      for(let k=0;k<(g.len===4?N:g.len);k++) cells.add(from+k*g.step);
    }
    frames.push({grid,cells:[...cells],longest:Math.max(...groups.map(g=>g.len))});
    cells.forEach(k=>colors[grid[k]]++);
    const next=grid.slice();
    for(let x=0;x<N;x++) {
      let dest=count-N+x;
      for(let k=dest;k>=0;k-=N) if(!cells.has(k)) {next[dest]=grid[k];dest-=N;}
      for(;dest>=0;dest-=N) next[dest]=Math.floor(random()*5);
    }
    grid=next;
  }
  const reset=!!runs(grid).length||!options(grid).length;
  return {grid:reset?fresh(random):grid,colors,frames,reset};
}
