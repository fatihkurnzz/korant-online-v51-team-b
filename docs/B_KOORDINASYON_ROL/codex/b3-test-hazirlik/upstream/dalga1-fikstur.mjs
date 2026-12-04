import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

export async function fixture(root, faction, state) {
  const load = name => import(pathToFileURL(join(root, 'shared', name + '.js')));
  const [{ newPlayer }, { MemoryStore }, { addItem }] = await Promise.all([
    load('state'), load('memstore'), load('util'),
  ]);
  const now = Date.UTC(2026, 11, 4, 9);
  const player = newPlayer({ name: 'Dalga Bir', faction, cls: 'rogue' }, now);
  player.tut.end = now; // Saved post-tutorial character, no prior battle outcomes for the target encounter.
  player.pots = { hp: 0, mp: 0 };
  let itemId = null;
  if (['bag', 'anvil', 'bag-notice'].includes(state)) {
    if (state !== 'bag-notice') player.lvl = 16;
    player.akce = 20000;
    player.stones = [30, 30, 30];
    itemId = addItem(player, 'w:dagger:0', 0).id;
  }
  if (state === 'loss') {
    // Only the prerequisite is unlocked. Combat against the zone boss starts with the original Lv1 hero.
    player.stages['1-24'] = 1;
  }
  const store = new MemoryStore();
  await store.create('local', player);
  return { save: { v: 2, dump: store.dump() }, itemId, starting: player };
}
