const win = '#win:not([hidden])';
const modal = '#modal:not([hidden])';
const hub = '#hud:not([hidden])';
const vs = win + ':has([data-a="vsStart"])' + ',' + modal + ':has([data-a="vsStart"])';
const result = modal + ' .p25bres';
const panel = (action, title, args = {}, marker = '') => ({action, title, args, root:win, marker});
const dialog = (action, marker, title) => ({action, root:modal, marker, title});
export const routes = {
  Ahir_Ic_Mekan:{action:'ahir',root:'#p28bina.korant-modal-stable',probe:'.icm-goz'},
  Ansiklopedi_Rehber:panel('rehber','Ansiklopedi'),
  Arkadaslar:panel('friends','Arkadaşlar'),
  Ayarlar_Grafik_Onizleme:panel('settings','Ayarlar',{tab:'gfx'}),
  Bagimsiz_Canta:panel('bag','Çanta',{},'.ivbag'),
  Balik_Tut:{action:'balik',root:'#modal:not([hidden]):has(.blk)',title:'Balık Tut'},
  Basarimlar_Koleksiyon:panel('achs','Başarımlar',{tab:'collection'},'.pa-cats'),
  Baskent_Ana_Ekran_HUD:{root:hub,place:['','baskent','capital']},
  Bildirimler:panel('notifs','Bildirimler'),
  Buyuk_Ors:panel('anvil','Örs',{},'.ors-wrap'),
  Cevrimici_Oduller:dialog('onlineOpen','.onl'),
  Diyar_Haritasi:panel('diyarMap','Otağ',{tab:'map'},'[data-a="tab"][data-id="map"].on, .dh-map, .dmap, [data-a="mapZone"]'),
  Diyarin_Hali:dialog('worldInfo','.wxin'),
  Duyurular:panel('news','Duyurular'),
  Han:{action:'han',root:'#p28bina.korant-modal-tavern',probe:'.icm-goz'},
  Iksirci_Maelis:panel('iksir','İksir ve Parşömen'),
  Kader_Carki:panel('wheel','Kader Çarkı'),
  Karaborsa:panel('karaborsa','Karaborsa'),
  Karakter_Olusturma:{opening:'create',root:'#olz'},
  Karakter_Secme:{opening:'roster',root:'#tksel'},
  Karakter_Ustalik:panel('party','Karakter',{tab:'eq'},'[data-a="slot"]'),
  Klan:panel('clan','Klan Karargâhı',{tab:'hq'},'#cname'),
  Klan_Obasi_HUD:{action:'goKlan',root:hub,place:['klan'],fixture:'clan'},
  Kral_Otagi:panel('otag','Otağ',{tab:'ruler'}),
  Kristal_Nobeti:panel('nobet','Kristal Nöbeti',{},'.nb'),
  Maden:panel('mine','Maden'),
  Menu_Cekmecesi:dialog('drawer','.box.menu'),
  Meydan_Dovus:panel('meydan','Meydan',{tab:'fight'}),
  Meydan_Marketi:panel('meydan','Meydan',{tab:'shop'}),
  Meydan_San_Divani:panel('meydan','Meydan',{tab:'san'}),
  Meydan_Sezonu:panel('season','Meydan Sezonu'),
  Ogretici_Orman:{opening:'forest',root:'#p26orman:not(.yukleniyor)',marker:'.p26o-say',fixture:'tutorial'},
  Ortak_Sunucu_Secimi:{opening:'server',root:'#loading.ready',marker:'.sv-go, .ld-go'},
  Ortak_Yukleme:{opening:'loading',root:'#loading:not(.ready)',marker:'.ld-bar'},
  Oyuncu_Pazari:panel('pazar','Pazar',{},'.pz-sub'),
  PVE_Bolgeler:panel('gate','Kapı',{tab:'zones'},'[data-a="stage"]'),
  PVE_Dunya_Baskini:panel('gate','Kapı',{tab:'events'}),
  PVE_Zindanlar:panel('gate','Kapı',{tab:'dungeons'}),
  Posta:panel('mail','Posta',{tab:'sys'}),
  Premium:panel('premium','Premium'),
  Profil:panel('profile','Dalga Bir'),
  Promosyon_Kodu:dialog('promoMenu','input','Promosyon kodu'),
  Saman_Yashka_Diyalogu:dialog('yashka','.dlg'),
  Savas_Ici_Minimum_HUD:{battle:'hud',root:'#battleUI:not([hidden])',marker:'#bwave',fixture:'win'},
  Savas_Oncesi_VS:{battle:'vs',root:vs,fixture:'win'},
  Savas_Sonucu_Zafer:{battle:'victory',root:result+'.zafer',fixture:'win'},
  Siralama:panel('rank','Sıralama'),
  Sohbet:{action:'chatOpen',root:[win,modal].join(','),title:'Sohbet'},
  Takvim_Yedi_Gun:panel('calendar','Takvim',{tab:'n7'}),
  Tas_Yemini:panel('monument','Taş Yemini'),
  Tuccar_Halvor:panel('tuccar','Tüccar'),
  Vahran_Destani:panel('destan','Destan'),
  Yakut_Al:{action:'yakutMenu',root:[win,modal].join(','),title:'Yakut Al'},
  Yemin_Pazari_HUD:{action:'goCarsi',root:hub,place:['carsi']},
  Yetenekler_Agac:panel('party','Karakter',{tab:'skill'},'.yt-n[data-a="ytSel"], .node[data-a="skill"]'),
};

const special = {
  Basarimlar_Koleksiyon:{fixture:'collection'},
  Karakter_Ustalik:{fixture:'warrior53',comparison:'REMOVED_MASTERY'},
  Klan:{fixture:'clan-lobby'},
  Kristal_Nobeti:{fixture:'nobet',marker:'.nb-st.run:has([data-a="nbGo"]) .nb-bar.wv'},
  Ogretici_Orman:{marker:'.p26o-say'},
  Ortak_Yukleme:{marker:'.ld-bar'},
  Posta:{fixture:'reward-mail',after:'reward-mail'},
  Profil:{fixture:'social',action:'pcard',root:modal,title:undefined,marker:'.pc [data-a="pm"]'},
  Yetenekler_Agac:{fixture:'warrior53',after:'skill',marker:'.yt-det .yt-dh'},
};

const historical = {
  server: {}, create: {}, created:{opening:'created',root:'#tksel'},
  'first-hub':{opening:'first-hub',root:hub},
  'bag-detail':{fixture:'bag'},
  'anvil-item':{fixture:'bag',after:'anvil-item'},
  'anvil-no-stones':{fixture:'no-stones',after:'anvil-item',comparison:'VERIFY_NO_STONES'},
  'battle-entry':{after:'battle-entry',root:modal,marker:'[data-a="svGo"]'},
  campaign:{args:{tab:'zones'},marker:'[data-a="stage"]'},
  'stage2-locked':{fixture:'win',after:'stage2-locked',comparison:'VERIFY_LOCK_FEEDBACK'},
  vs:{}, 'battle-opening':{marker:'.bopen'}, 'battle-09':{at:9_000},
  win:{}, 'return-1':{battle:'return',fixture:'win',root:hub},
  'vs-2':{fixture:'stage2',stage:'1-2'},
  'battle-2-06':{fixture:'stage2',stage:'1-2',at:6_000},
  'battle-2-15':{fixture:'stage2',stage:'1-2',at:15_000},
  'result-2':{fixture:'stage2',stage:'1-2',root:result},
  'return-2':{battle:'return',fixture:'stage2',stage:'1-2',root:hub},
  base:{},
};

export function routeFor(cell) {
  const route = routes[cell.family];
  if (!route) throw new Error('Ekran rotası eksik: ' + cell.family);
  if (cell.state === 'special') {
    if (!special[cell.family]) throw new Error('Özel durum rotası eksik: ' + cell.family);
    return {...route,...special[cell.family]};
  }
  if (cell.state === 'loss') return {...route,battle:'defeat',root:result+'.yenilgi',stage:'1-25',fixture:'loss'};
  if (cell.state === 'notice') return {...route,battle:'notice',fixture:'bag-notice',marker:'.ivbag'};
  if (cell.history) {
    if (!historical[cell.state]) throw new Error('Tarihsel rota eksik: ' + cell.state);
    return {...route,...historical[cell.state]};
  }
  return route;
}
