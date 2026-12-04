import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fixture as core } from './upstream/dalga1-fikstur.mjs';

const epoch = Date.UTC(2026, 11, 4, 9);
export async function createFixture(root, faction, preset = 'standard', heroClass) {
  const now = preset === 'nobet' ? epoch + 5*60_000 : epoch;
  if (!['empty','standard','win','loss','bag','bag-notice','tutorial','stage2','warrior53','collection',
    'no-stones','clan','clan-lobby','nobet','reward-mail','social'].includes(preset)) throw new Error('Fikstür bulunamadı: '+preset);
  if (heroClass&&!['warrior','rogue','mage','priest'].includes(heroClass)) throw new Error('Sınıf bulunamadı: '+heroClass);
  if (preset === 'empty') return {save:null, now};
  const imp = name => import(pathToFileURL(join(root, 'shared', name+'.js')));
  const [{newPlayer}, {MemoryStore}, {addItem}, {dispatch}] = await Promise.all(
    ['state','memstore','util','world'].map(imp));
  const corePreset = ['win','loss','bag','bag-notice'].includes(preset);
  const inherited = corePreset ? await core(root,faction,preset) : null;
  const cls = heroClass ?? (preset === 'warrior53' ? 'warrior' : 'rogue');
  const player = inherited && !heroClass ? inherited.starting : newPlayer({name:'Dalga Bir',faction,cls}, now);
  if (inherited&&heroClass) {
    if (!['win','loss'].includes(preset)) throw new Error('Sınıf değişimi savaş fikstüründe uygulanır');
    player.tut.end=now;
    player.pots={hp:0,mp:0};
    player.stages=inherited.starting.stages;
  }
  if (!corePreset && preset !== 'tutorial') player.tut.end = now;
  if (!corePreset && !['tutorial','stage2'].includes(preset)) {
    player.lvl = 53;
    player.akce = 5_051_500;
    player.stones = preset === 'no-stones' ? [0,0,0] : [230,230,230];
  }
  if (preset === 'stage2') player.stages['1-1'] = 1;
  if (preset === 'bag') {
    player.akce=5_051_500;
    player.stones=[230,230,230];
    const item=player.items.find(x=>x.id===inherited.itemId);
    item.b='w:dagger:3:1'; item.p=7; item.g=1;
  }
  const item = ['collection','no-stones'].includes(preset) ? addItem(player,'w:dagger:3:1',1,{p:7}) : null;
  const store = new MemoryStore();
  const {id} = await store.create('local', player);
  const env = {now, rand:()=>0.375, bots:true, dev:true, guard:false};
  if (preset === 'warrior53') {
    const [{specTrees},{treeSkills},{mainId}]=await Promise.all(['paths','skills','roster'].map(imp));
    const options=specTrees(cls,null);
    const tree=options.find(key=>treeSkills(key).length);
    if (tree) {
      const n=Math.max(1,treeSkills(tree)[0].req);
      await dispatch(store,id,{type:'skill.add',hero:mainId(player),tree,n},env);
    }
  }
  if (preset === 'nobet') await dispatch(store,id,{type:'nobet.join'},{...env,now:epoch-120_000});
  if (preset === 'clan') await dispatch(store,id,{type:'clan.create',name:'Denetim Obası'},env);
  let socialId;
  if (preset === 'social') {
    const other = newPlayer({name:'Denetim Konuğu',faction,cls:'warrior'}, now);
    other.lvl=53;
    other.tut.end=now;
    socialId=String((await store.create('fixture-peer',other)).id);
  }
  if (preset === 'reward-mail') {
    await store.commit([{t:'put', coll:'mail', id:'audit-reward', ver:null,
      k1:String(id), n1:now, doc:{to:id, at:now, text:'Sezon ödülün.', give:[{t:'stone',g:0,n:1}]}}]);
  }
  return {save:{v:2,dump:store.dump()}, now, playerId:id, itemId:item?.id ?? inherited?.itemId, socialId};
}
