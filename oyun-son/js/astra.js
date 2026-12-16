// Aynı yükleyici ve geri alma yolu. Halk değişimi CSS seçicisinden okunur.
import { r4Url, r4Yukle, r4Anahtarlar } from './rev04.js';

// İsteğe bağlı arayüz parçaları. Ekran açılışı indirmeyi beklemez.
function stilPaketi(paket, onek) {
  let stil;
  return async () => {
    if (stil || !await r4Yukle(paket) || stil) return;
    const vars = r4Anahtarlar(paket).map(k =>
      '--' + onek + '-' + k.split(':')[1] + ':url("' + r4Url(k) + '")');
    const el = document.createElement('style');
    el.textContent = 'html.r4-' + paket + '{' + vars.join(';') + '}';
    document.head.append(el);
    stil = el;
    window.addEventListener('dd-r4-geri', () => { el.remove(); stil = null; }, {once:true});
  };
}
// NB6 ve Vahran aynı isteğe bağlı pakette. Eski anahtarlar da kullanılabilir.
const rotaStili = stilPaketi('vahran', 'rota');
export async function gecitYukle() {
  const html = document.documentElement;
  if (html.classList.contains('nb6-ready')) return;
  html.classList.add('nb6-loading');
  try {
    await rotaStili();
    if (r4Url('vahran:nb6_s01') && !html.classList.contains('nb6-ready')) {
      html.classList.add('nb6-ready');
      window.addEventListener('dd-r4-geri', () => html.classList.remove('nb6-ready'), {once:true});
    }
  } finally {
    html.classList.remove('nb6-loading');
  }
}
export const formYukle = stilPaketi('form', 'form');
export const zaferYukle = stilPaketi('sonuc', 'zafer');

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
    // VS rakip kartı her iki halkta da bordo. Oyuncunun kartı kendi halkına ait.
    if (key === 'kragmir_liste_satiri_v10_9slice') groups.ortak.push('--r-duel_opponent:url("' + url + '")');
    const side = key.startsWith('elentha_')?'sancak':key.startsWith('kragmir_')?'ocak':'ortak';
    groups[side].push('--r-'+key.replace(/^(elentha|kragmir)_/,'')+':url("'+url+'")');
  }
  const st = document.createElement('style');
  st.textContent='html{'+groups.ortak.concat(groups.sancak).join(';')+'}html[data-faction=ocak]{'+groups.ocak.join(';')+'}';
  document.head.append(st);
  window.addEventListener('dd-r4-geri',()=>st.remove(),{once:true});
}

function bustRetouch(faction, cls, gender) {
  const key = cls === 'mage' && gender === 'm' ? 'buyucu_erkek' : cls === 'priest' && gender === 'f' ? 'sifaci_kadin' : '';
  return faction === 'ocak' && key && kitUrl('portre_kragmir_'+key+'_768');
}
export function bustFormat(faction, cls, gender) {
  if (cls === 'warrior' || bustRetouch(faction, cls, gender)) return 'square';
  return faction === 'ocak' ? 'tall' : 'standard';
}
export function heroBust(faction, cls, gender) {
  const retouch = bustRetouch(faction, cls, gender);
  return retouch || r4Url('kahraman:bust.'+faction+'.'+cls+'.'+gender);
}

// Cinsiyet kaydı olmayan rakiplerde sıralamadaki sabit kimlik seçimini kullan.
export function rivalKey(o, u = o.units?.[0]) {
  const cls = u?.cls || o.cls;
  let seed = 7;
  for (const ch of String(o.id ?? o.name ?? '')) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  return [o.faction, cls, u?.gender || u?.look?.gender || o.gender || ((seed >> 3) & 1 ? 'm' : 'f')];
}
