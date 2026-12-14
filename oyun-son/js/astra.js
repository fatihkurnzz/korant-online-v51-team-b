// Aynı yükleyici ve geri alma yolu. Halk değişimi CSS seçicisinden okunur.
import { r4Url, r4Yukle, r4Anahtarlar } from './rev04.js';

let formStil;
export async function formYukle() {
  if (formStil || !await r4Yukle('form') || formStil) return;
  const style = document.createElement('style');
  style.textContent = 'html.r4-form{' + r4Anahtarlar('form').map(k =>
    '--form-' + k.split(':')[1] + ':url("' + r4Url(k) + '")').join(';') + '}';
  document.head.append(style);
  formStil = style;
  window.addEventListener('dd-r4-geri', () => { style.remove(); formStil = null; }, {once:true});
}

export async function astraBaslat() {
  const [ready, kit] = await Promise.all([r4Yukle('astra'), r4Yukle('kit')]);
  if (!ready || !kit) return;
  installKit();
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
  const effects = new AbortController();
  document.addEventListener('click', e => {
    if (!e.isTrusted || !e.detail || !e.target.closest?.('#game button:not(:disabled)')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const url = r4Url('vfx:ui_click_spark');
    if (!url) return;
    const flash = document.createElement('img');
    flash.alt = ''; flash.className = 'touch-spark'; flash.src = url;
    flash.style.left = e.clientX+'px'; flash.style.top = e.clientY+'px';
    document.body.append(flash);
    setTimeout(()=>flash.remove(),350);
  }, {capture:true, signal:effects.signal});
  window.addEventListener('dd-r4-geri',()=>{ css.remove(); effects.abort(); },{once:true});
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

const kitUrl = key => r4Url('kit:'+key);
function installKit() {
  const groups = {sancak:[],ocak:[],ortak:[]};
  for (const token of r4Anahtarlar('kit')) {
    const key = token.slice(4), url = r4Url(token);
    const side = key.startsWith('elentha_')?'sancak':key.startsWith('kragmir_')?'ocak':'ortak';
    groups[side].push('--r-'+key.replace(/^(elentha|kragmir)_/,'')+':url("'+url+'")');
  }
  const st = document.createElement('style');
  st.textContent='html{'+groups.ortak.concat(groups.sancak).join(';')+'}html[data-faction=ocak]{'+groups.ocak.join(';')+'}';
  document.head.append(st);
  window.addEventListener('dd-r4-geri',()=>st.remove(),{once:true});
}

export function heroBust(faction, cls, gender) {
  const key = cls === 'mage' && gender === 'm' ? 'buyucu_erkek' : cls === 'priest' && gender === 'f' ? 'sifaci_kadin' : '';
  const retouch = faction === 'ocak' && key && kitUrl('portre_kragmir_'+key+'_768');
  return retouch || r4Url('kahraman:bust.'+faction+'.'+cls+'.'+gender);
}
