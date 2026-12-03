// B2-01 (Opus) yalnız ölçüm yaması: kaynak dosya değişmez; süreç içinde Battle.prototype üzerinde karşı-olgusal deney.
// node --import ./yama_olcum.mjs r28_actual.mjs ../../oyun-son   (YAMA=ls0 | yok)
import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const root = resolve(process.env.KOK || '../../oyun-son');
const { Battle } = await import(pathToFileURL(resolve(root, 'shared', 'battle.js')));
const Y = (process.env.YAMA || '').split(',');
if (Y.includes('ls0')) Battle.prototype.canLastStand = () => false;
if (Y.includes('say')) { // son karşılık sonuç yolları: ls=tetiklenme, kar=karşılık öldürdü (aşırı hasar kıyası), son=karşılık öldüremedi
  const C = globalThis.__ls = { savas: 0, ls: 0, karsilikOldurdu: 0, kiyasIlkKazandi: 0, kiyasIkinciKazandi: 0, kiyasBerabere: 0, karsilikOlduremedi: 0 };
  const oT = Battle.prototype.triggerLastStand, oF = Battle.prototype.finish, oR = Battle.prototype.resolveLastStandEnd;
  Battle.prototype.triggerLastStand = function (t, o) { if (this.soloPvp() && !this.__fork) { this.__lsU = t.id; C.ls++; } return oT.call(this, t, o); };
  Battle.prototype.resolveLastStandEnd = function (u) { if (this.__lsU === u.id && u.lastStand && !this.over && this.lsActive()) this.__olduremedi = true; return oR.call(this, u); };
  Battle.prototype.finish = function (w) { if (this.soloPvp() && !this.__done && this.events !== undefined && this.__lsU !== undefined) { this.__done = 1; const s = this.units.find(x => x.id === this.__lsU).side; if (this.__olduremedi) C.karsilikOlduremedi++; else { C.karsilikOldurdu++; if (w === 'D') C.kiyasBerabere++; else if (w === s) C.kiyasIkinciKazandi++; else C.kiyasIlkKazandi++; } } return oF.call(this, w); };
  const oFork = Battle.prototype.fork; Battle.prototype.fork = function () { const b = oFork.call(this); b.__fork = 1; b.__lsU = undefined; return b; };
  process.on('exit', () => process.stderr.write('LS_SAYAC ' + JSON.stringify(C) + '\n'));
}
// Aşırı hasar kıyası varyantları (yalnız ölçüm): rel = aşırı hasar / kurbanın azami canı · ilk = berabere/ yakın kıyasta ilk oynayan
for (const v of Y.filter(y => y.startsWith('kiyas='))) {
  const mode = v.split('=')[1];
  Battle.prototype.settle = function () {
    for (const u of this.units) if (u.hpb || u.hpd || u.st.some(y => y.s === 'hpUp' || y.s === 'hpDown')) this.syncHp(u);
    if (this.over) return;
    if (this.bdw) { if (this.bdw.monDown) this.finish(this.bdwWinner(true)); return; }
    if (this.bannerResults) { const a = this.alive('A').length, b = this.alive('B').length; if (!a || !b) this.finishBannerPoint(a ? 'A' : b ? 'B' : 'D'); return; }
    if (this.lsActive()) {
      const aU = this.units.find(x => x.side === 'A'), bU = this.units.find(x => x.side === 'B');
      if (aU && bU && ((aU.lastStand && !bU.alive) || (bU.lastStand && !aU.alive))) {
        let okA = bU.lsOverkill || 0, okB = aU.lsOverkill || 0;
        if (mode === 'rel') { okA /= Math.max(1, bU.maxHp); okB /= Math.max(1, aU.maxHp); }
        if (mode === 'once' && this.__pre) { okA = this.__pre[aU.id] ?? 0; okB = this.__pre[bU.id] ?? 0; }
        aU.lastStand = false; bU.lastStand = false;
        return this.finish(okA === okB ? 'D' : okA > okB ? 'A' : 'B');
      }
    }
    if (!this.alive('A').length) return this.finish('B');
    if (!this.alive('B').length) { if (this.wave + 1 < this.waves.length) this.spawnWave(); else this.finish('A'); }
  };
}
if (Y.some(y => y === 'kiyas=once')) { // son karşılık tetiklendiğinde, tetikleyen hamleden ÖNCEKİ can oranları saklanır
  const oP = Battle.prototype.perform, oT2 = Battle.prototype.triggerLastStand, oS = Battle.prototype.startTurn;
  Battle.prototype.perform = function (u, id, t) { if (this.lsActive()) this.__snap = Object.fromEntries(this.units.map(x => [x.id, Math.max(0, x.hp) / x.maxHp])); return oP.call(this, u, id, t); };
  Battle.prototype.startTurn = function (u) { if (this.lsActive()) this.__snap = Object.fromEntries(this.units.map(x => [x.id, Math.max(0, x.hp) / x.maxHp])); return oS.call(this, u); };
  Battle.prototype.triggerLastStand = function (t, o) { if (!this.__pre) this.__pre = { ...(this.__snap || {}) }; return oT2.call(this, t, o); };
  const oFk = Battle.prototype.fork; Battle.prototype.fork = function () { const b = oFk.call(this); if (this.__pre) b.__pre = { ...this.__pre }; if (this.__snap) b.__snap = { ...this.__snap }; return b; };
}
