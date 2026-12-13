// Aynı yükleyici ve geri alma yolu. Halk değişimi CSS seçicisinden okunur.
import { r4Url, r4Yukle, r4Anahtarlar } from './rev04.js';

export async function astraBaslat() {
  kitLoad().catch(e=>console.warn(e.message));
  if (!await r4Yukle('astra')) return;
  const css = document.createElement('style');
  css.id = 'astra-kaynak';
  const common = [], factions = {elentha:[], kragmir:[]};
  for (const key of r4Anahtarlar('astra')) {
    const [type,name] = key.split(':');
    if (!['ui','sahne','vfx'].includes(type)) continue;
    const url = 'url("' + r4Url(key) + '")';
    const team = Object.keys(factions).find(f=>name.includes(f));
    const token = team ? name.replace(team,'halk') : name;
    (team ? factions[team] : common).push('--a-'+token+':'+url);
  }
  css.textContent = 'html.r4-astra{'+common.concat(factions.elentha).join(';')+'}'+
    'html.r4-astra[data-faction="ocak"]{'+factions.kragmir.join(';')+'}';
  document.head.append(css);
  window.addEventListener('dd-r4-geri',()=>css.remove(),{once:true});
}
export function konusan(tur, halk) {
  if (!r4Url('ui:prop_mine_cart_512')) return '';
  const ocak = halk === 'ocak';
  const kisi = {han:ocak?'kragmir_hanci':'hanci_elentha',maden:ocak?'kragmir_madenci':'madenci_elentha',
    taht:ocak?'volgar':'edran',ors:'ortak_demirci_ors',karaborsa:'ortak_karaborsa_kacakci',
    ahir:ocak?'kragmir_ahir_ustasi':null}[tur];
  return kisi && tur!=='han' ? r4Url('npc:'+kisi+'-yuz') : '';
}
export function ortam(tur) {
  if (!r4Url('ui:prop_mine_cart_512')) return '';
  const img = (klass,src)=>src?'<img class="a-'+klass+'" alt="" draggable="false" src="'+src+'">':'';
  const prop = (klass,id)=>img(klass,r4Url('ui:prop_'+id+'_512'));
  const esya = tur==='han'?'<span class="a-fener">'+prop('isik','han_hanging_lantern_glow')+prop('lamba','han_hanging_lantern')+'</span>':
    tur==='ahir'?prop('at','ahir_warhorse_bust')+prop('eyer','ahir_saddle_rack'):
    '';
  return '<div class="a-ortam" aria-hidden="true">'+esya+'</div>';
}

import { KIT } from './kit-dizin.js';
const kitUrls = new Map();
export const kitUrl = key => kitUrls.get(key);
async function kitLoad() {
  const res = await fetch('img/r4/kit.bin?v='+KIT.h.slice(0,10));
  if (!res.ok) throw Error('Arayüz '+res.status);
  const bytes = await res.arrayBuffer();
  if (crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256',bytes);
    if (Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')!==KIT.h) throw Error('Arayüz bütünlüğü');
  }
  const groups = {sancak:[],ocak:[],ortak:[]};
  for (const [key,start,len] of KIT.parts) {
    const url = URL.createObjectURL(new Blob([bytes.slice(start,start+len)],{type:'image/webp'}));
    kitUrls.set(key,url);
    const side = key.startsWith('elentha_')?'sancak':key.startsWith('kragmir_')?'ocak':'ortak';
    groups[side].push('--r-'+key.replace(/^(elentha|kragmir)_/,'')+':url("'+url+'")');
  }
  const st = document.createElement('style');
  st.textContent='html{'+groups.ortak.concat(groups.sancak).join(';')+'}html[data-faction=ocak]{'+groups.ocak.join(';')+'}';
  document.head.append(st);
}

export function heroBust(faction, cls, gender) {
  const key = cls === 'mage' && gender === 'm' ? 'buyucu_erkek' : cls === 'priest' && gender === 'f' ? 'sifaci_kadin' : '';
  const retouch = faction === 'ocak' && key && kitUrl('portre_kragmir_'+key+'_768');
  return retouch || r4Url('kahraman:bust.'+faction+'.'+cls+'.'+gender);
}
