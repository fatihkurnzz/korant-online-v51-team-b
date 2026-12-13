// Motorlar arası determinizm (V8 / JavaScriptCore / SpiderMonkey). Yalnız saf ES: Node API'si, structuredClone, crypto yok.
// Girdi: savas/kanit/kurulumlar.json (1320 gerçek battle.start kurulumu, sha256 47c1e1c7…). Ürün: shared/ → bd6491ac oyun-son/shared.
// Her kurulumda: (A) canlı Battle + karışık politika (SAV determinizm.mjs ile aynı politika) + hamle başına nonce;
// (B) JSON gidiş-dönüşünden sonra replay(); A ve B olay akışı özeti eşit mi. Çıktı: kurulum başına özet + toplam özet (FNV-1a 64).
// node det_motor.mjs | jsc -m det_motor.mjs | gjs -m det_motor.mjs
import * as B from './shared/battle.js';
import { rng } from './shared/rng.js';
import KUR from './kurulumlar_veri.mjs';
const out = typeof print === 'function' ? print : (s => console.log(s));
const kanon = v => v === null || typeof v !== 'object' ? JSON.stringify(v) : Array.isArray(v) ? '[' + v.map(kanon).join(',') + ']' : '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + kanon(v[k])).join(',') + '}';
// FNV-1a 64 bit (BigInt'siz: iki 32 bit yarım)
function fnv() { let h = 0xcbf29ce4 >>> 0, l = 0x84222325 >>> 0; return { up(s) { for (let i = 0; i < s.length; i++) { l ^= s.charCodeAt(i) & 0xff; l ^= 0; const c = s.charCodeAt(i) >> 8; if (c) l ^= c; // 0x100000001b3 çarpımı
      const ll = l & 0xffff, lh = l >>> 16, hl = h & 0xffff, hh = h >>> 16; let p0 = ll * 0x01b3, p1 = lh * 0x01b3 + (p0 >>> 16), p2 = hl * 0x01b3 + (p1 >>> 16) + ll * 0x0100, p3 = hh * 0x01b3 + (p2 >>> 16) + lh * 0x0100;
      l = ((p1 & 0xffff) << 16 | (p0 & 0xffff)) >>> 0; h = ((p3 & 0xffff) << 16 | (p2 & 0xffff)) >>> 0; } }, hex() { return h.toString(16).padStart(8, '0') + l.toString(16).padStart(8, '0'); } }; }
const kopya = o => JSON.parse(JSON.stringify(o));
const N = +(globalThis.DET_N || KUR.length); const toplam = fnv(); let uyusmaz = 0, hamle = 0, olay = 0, mathExp = 0;
const bas = Date.now();
for (let k = 0; k < N; k++) {
  const K = KUR[k], pol = rng((K.seed ^ 0xabcdef) >>> 0);
  const hA = fnv(); const bt = new B.Battle(kopya(K.setup)); let r = bt.advance(); hA.up(kanon(r.events)); olay += r.events.length;
  const acts = [], nzs = []; let g = 0;
  while (!r.over && g++ < 200000) {
    const u = bt.pending; let c; const x = pol();
    if (x < 0.1 && bt.canDrink(u, 'hp')) c = ['@hp', 0];
    else if (x < 0.15 && bt.canDrink(u, 'mp')) c = ['@mp', 0];
    else if (x < 0.55) { const us = bt.usable(u); if (us.length) { const id = us[Math.floor(pol() * us.length)], ts = bt.targetsFor(u, id); c = [id, ts[Math.floor(pol() * ts.length)]]; } }
    if (!c) c = bt.autoChoice();
    const nz = Math.floor(pol() * 4294967296) >>> 0; acts.push(c); nzs.push(nz);
    r = bt.advance(c, nz); hA.up(kanon(r.events)); olay += r.events.length;
  }
  const sumA = kanon(bt.summary()), a = hA.hex();
  const J = JSON.parse(JSON.stringify({ setup: K.setup, acts, nz: nzs }));
  const hB = fnv(); B.replay(J.setup, J.acts, (bb, ev) => { hB.up(kanon(ev)); }, J.nz); const b = hB.hex();
  if (a !== b) uyusmaz++;
  hamle += acts.length; toplam.up(k + ':' + a + ':' + sumA + '\n');
  out('K ' + k + ' ' + K.kip + ' ' + a + ' ' + (a === b ? '=' : 'X') + ' ' + acts.length);
}
out('OZET n=' + N + ' hamle=' + hamle + ' olay=' + olay + ' AvsB_uyusmaz=' + uyusmaz + ' toplam=' + toplam.hex() + ' ms=' + (Date.now() - bas));
