import { itemBase, allBases } from '../../oyun-son/shared/items.js';
console.log(allBases().filter(b=>itemBase(b).unique).slice(0,3));
