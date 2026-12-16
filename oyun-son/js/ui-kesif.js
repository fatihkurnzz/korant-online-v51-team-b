// FABLE nihai uygulama (09.12.2026): Savaş menüsü (1×4), Keşif, Sefer haritası, Hızlı Av ve HUD Avantajlar paneli.
// Kural yok: bütün kararlar shared/kesif.js + kesifops.js'te (sunucu/yerel kip aynı kod); burası yalnız görünüm ve istek.
// Görseller tembel iner: kit (img/v51k/kit.bin: 7 yüzey + ikon atlası) ilgili ekran ilk açılınca; panoramalar yalnız seçilen bölgede.
import { S, now } from './api.js';
import { ACT, hooks, fmt, esc, run, toast, clearToast, openWin, showModal, closeModal, confirmBox, redraw, cur, locked, lockNote, stars, myTier, energyNow, xpGain, lootBox } from './ui-core.js';
import { playerPreview } from './kahraman-renk.js';
import { r4Hazir } from './rev04.js';
import { ri, svg } from './icons.js';
import { PREMIUM, WAR_BONUS, UNLOCK, dayKey } from '../shared/content.js';
import { stageOpen, bossAvailable } from '../shared/calc.js';
import { tavernBuff } from '../shared/han.js';
import { zaferBuffActive, ZAFER } from '../shared/zafer.js';
import { KESIF, KESIF_KEYS, kesifActive, kesifDone, HAV, havCd, havFreeLeft } from '../shared/kesif.js';
import { kesifReward, havTarget } from '../shared/kesifops.js';
import { KIT, ATLAS } from './v51k-kit-dizin.js';

// ---------- Kit (tek ikili paket → blob URL → CSS değişkenleri) ----------
let kitIs = null;
export function kitYukle() {
  return kitIs ||= fetch('img/v51k/kit.bin').then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('kit')))).then(buf => {
    const st = document.documentElement.style;
    for (const [k, [o, n]] of Object.entries(KIT)) st.setProperty(`--k-${k}`, `url(${URL.createObjectURL(new Blob([buf.slice(o, o + n)], { type: 'image/webp' }))})`);
    document.documentElement.classList.add('v51k');
    return true;
  }).catch(() => { kitIs = null; return false; });
}
// Atlas ikonu: px boyunda kare; kit inmeden boş kutu (yerleşim kaymaz)
const ik = (ad, px, cls = '') => { const s = ATLAS.s[ad]; if (!s) return ''; const k = px / s[2]; return `<i class="k-ik ${cls}" aria-hidden="true" style="width:${px}px;height:${px}px;background-size:${(ATLAS.w * k).toFixed(2)}px ${(ATLAS.h * k).toFixed(2)}px;background-position:${(-s[0] * k).toFixed(2)}px ${(-s[1] * k).toFixed(2)}px"></i>`; };
const sure = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60, p = v => String(v).padStart(2, '0'); return h ? `${p(h)}:${p(m)}:${p(x)}` : `${p(m)}:${p(x)}`; };
const halk = () => (S.faction === 'sancak' ? 'sancak' : 'ocak');
const kAktif = () => kesifActive(S, now()), kBitti = () => kesifDone(S, now());

// ---------- Canlı sayaç: açık ekrandaki [data-ks] / [data-hc] metinleri saniyede bir güncellenir; durum değişince yeniden çizilir ----------
let tik = 0, sonDurum = '';
const durum = () => `${S?.kesif ? (kBitti() ? 'b' : 'a') : '-'}${S && havCd(S, now()) > 0 ? 'c' : '-'}`;
function tikle() {
  if (!S) return;
  const t = now();
  for (const e of document.querySelectorAll('[data-ks]')) e.textContent = sure((S.kesif?.end || 0) - t);
  for (const e of document.querySelectorAll('[data-hc]')) e.textContent = sure(havCd(S, t));
  for (const e of document.querySelectorAll('.kf-cubuk > [data-kp]')) if (S.kesif) e.style.width = `${Math.min(100, Math.max(0, 100 * (t - S.kesif.start) / (S.kesif.end - S.kesif.start))).toFixed(2)}%`;
  if (S.daily && S.daily.day !== dayKey(t) && document.querySelector('.duel-actions [data-daily-cap]')) redraw();
  const d = durum();
  if (d !== sonDurum) { sonDurum = d; if (HV.info && d[1] === '-' && HV.info.why === 'hav-cd') havBilgi(true); yenile(); }
}
function yenile() { if (document.querySelector('#modal .k4sv')) ACT.savas(); else if (document.querySelector('#modal .kav')) ACT.avantaj(); else redraw(); if (!cur()) hooks.hud?.(); }
const tikBasla = () => { if (!tik) { sonDurum = durum(); tik = setInterval(tikle, 1000); } };

// ---------- Savaş menüsü: 1×4 (Sefer / Keşif / Zindan / Meydan) ----------
ACT.savas = () => {
  clearToast();
  kitYukle(); tikBasla();
  const cz = locked('arena'), ka = kAktif(), kb = kBitti();
  const kilit = ka ? `<em class="k4-kilit">${ik('kesif_kilitli_savas', 22)}<span>Keşiftesin</span></em>` : '';
  const kart = (a, k, ad, alt, rozet = '', off = false, not = '') => `<button class="k4-kart k4-${k}${off ? ' off' : ''}" data-a="${a}"${off ? ' disabled aria-disabled="true"' : ''}><span class="k4-res"></span><span class="k4-bas"><b>${ad}</b><small>${alt}</small></span>${rozet}${not}<span class="k4-gir">${off ? svg('lock') : 'Giriş'}</span></button>`;
  const kRozet = ka ? `<em class="k4-rz">${ik('kesif_aktif', 20)}<span data-ks>${sure(S.kesif.end - now())}</span></em>` : kb ? `<em class="k4-rz hazir">${ik('kesif_tamamlandi_bildirim', 20)}<span>Ödül hazır</span></em>` : '';
  const kisaYol = (action, title, gate) => {
    const kapali = gate && locked(gate);
    const attr = kapali ? ` disabled title="${lockNote(gate)}"` : '';
    const seviye = kapali ? `<span class="k4-lvl">Sv. ${UNLOCK[gate]}</span>` : '';
    return `<button class="btn k4-ek" data-a="${action}"${attr}>${title}${seviye}</button>`;
  };
  showModal(`<h2>Savaş seçimi · Tüm kipler</h2><div class="in"><div class="k4-izgara">${[
    kart('svGo', 'sefer', 'Sefer', 'Bölge Savaşları', '', false, kilit),
    kart('kesif', 'kesif', 'Keşif', 'Pasif Sefer', kRozet),
    kart('svZindan', 'zindan', 'Zindan', 'Zindan Akını', '', false, kilit),
    kart('svCz', 'meydan', 'Meydan', cz ? lockNote('arena') : 'PvP Düello', '', cz, cz ? '' : kilit),
  ].join('')}</div><div class="k4-alt">
    ${kisaYol('svDivan', 'Şan Divanı', 'hall')}
    ${kisaYol('svCzPk', 'CZ - PK', 'arena')}
    ${kisaYol('svEtkinlik', 'Etkinlikler')}
  </div></div><button class="route-close" data-a="closeModal">Kapat</button>`, `k4sv route-select k4-${halk()}`);
};
ACT.svZindan = () => { closeModal(); ACT.gate({ tab: 'dungeons' }); };
ACT.svEtkinlik = () => { closeModal(); ACT.gate({ tab: 'events' }); };
ACT.svCzPk = () => { closeModal(); ACT.gateCz ? ACT.gateCz() : ACT.czpk(); };

// ---------- Keşif ----------
const KV = { dur: 'k4' };
const DUR_AD = { k15: ['15', 'Dakika'], k1: ['1', 'Saat'], k4: ['4', 'Saat'], k8: ['8', 'Saat'], k24: ['24', 'Saat'] };
const durMetin = k => `${DUR_AD[k][0]} ${DUR_AD[k][1]}`;
ACT.kesif = () => { closeModal(); kitYukle(); tikBasla(); openWin({ title: 'Keşif', scr: 'kesif', derli: false, render: kesifCiz }); };
// Çok küçük pozitif ödüllerin yuvarlandığında sıfır gibi görünmesini önle.
function kesifXp(amount, level) {
  const text = xpGain(amount, level);
  return amount > 0 && text === '+%0,00 XP' ? '&lt;%0,01 XP' : text;
}
function kesifCiz() {
  const t = now(), k = S.kesif, prem = myTier() > 0;
  let panel;
  if (k && t < k.end) {
    panel = `<h3 class="kf-bas">Keşifte</h3>
      <p class="kf-sec">Seçilen Süre: <b>${durMetin(k.dur)}</b>${k.mult > 1 ? ` · <span class="kf-2x">${ik('kesif_premium_2x', 18)} Premium 2×</span>` : ''}</p>
      <div class="kf-saat">${ik('kesif_aktif', 30)}<b data-ks>${sure(k.end - t)}</b></div>
      <div class="kf-cubuk"><i data-kp style="width:${(100 * (t - k.start) / (k.end - k.start)).toFixed(2)}%"></i></div>
      <p class="kf-odul">${ri('akce')} +${fmt(k.akce)} · ${ri('xp')} ${kesifXp(k.xp)}</p>
      <p class="kf-uyari kilit">${ik('kesif_kilitli_savas', 22)}<span>${KESIF.lockMsg} Erken dönersen ödül alamazsın.</span></p>
      <button class="btn kf-don" data-a="kesifDon">${ik('kesif_erken_donus', 20)}Erken Dön</button>`;
  } else if (k) {
    panel = `<h3 class="kf-bas">Keşif Tamamlandı</h3>
      <div class="kf-saat bitti">${ik('kesif_tamamlandi_bildirim', 34)}<b>${durMetin(k.dur)}</b></div>
      <p class="kf-sec">Kazanılan ödüller${k.mult > 1 ? ` · <span class="kf-2x">${ik('kesif_premium_2x', 18)} Premium 2×</span>` : ''}</p>
      <div class="kf-oduller"><span>${ri('akce')}<b>+${fmt(k.akce)}</b><small>Akçe</small></span><span>${ri('xp')}<b>${kesifXp(k.xp)}</b></span></div>
      <p class="kf-uyari">Ödülü almadan yeni keşfe çıkılmaz.</p>
      <button class="btn red big kf-git" data-a="kesifAl">Ödülü Al</button>`;
  } else {
    if (KESIF.durs[KV.dur].prem && !prem) KV.dur = 'k4';
    const od = kesifReward(S, KV.dur, prem ? KESIF.premMult : 1);
    panel = `
      <div class="kf-sureler">${KESIF_KEYS.map(d => { const kil = KESIF.durs[d].prem && !prem; return `<button class="kf-sure${d === KV.dur ? ' on' : ''}${kil ? ' kil' : ''}${KESIF.durs[d].prem ? ' pr' : ''}" data-a="kesifSure" data-d="${d}" aria-disabled="${kil}" aria-pressed="${d === KV.dur}"><b>${DUR_AD[d][0]}</b><small>${DUR_AD[d][1]}</small>${KESIF.durs[d].prem ? '<em>Premium</em>' : ''}</button>`; }).join('')}</div>
      <p class="kf-sec">Tahmini Ödüller${prem ? ` · <span class="kf-2x">${ik('kesif_premium_2x', 18)} Premium 2×</span>` : ''}</p>
      <div class="kf-oduller"><span>${ri('akce')}<b>+${fmt(od.akce)}</b><small>Akçe</small></span><span>${ri('xp')}<b>${kesifXp(od.xp)}</b></span></div>
      <p class="kf-uyari">${svg('lock')}<span>Keşif sırasında savaşamazsın. Enerji harcanmaz.</span></p>
      <button class="btn red big kf-git" data-a="kesifCik"${S.battle ? ' disabled' : ''}>Keşfe Çık</button>`;
  }
  const hero = playerPreview(S, 'explorer');
  const explorer = hero ? `<div class="kf-explorer" aria-hidden="true">${hero}</div>` : '';
  return `<div class="kf social-room kf-${halk()}" data-phase="${!k ? 'idle' : t < k.end ? 'active' : 'complete'}"><div class="kf-bg" role="img" aria-label="Vahran Diyar Haritası"></div>${explorer}<div class="kf-panel">${panel}</div></div>`;
}
let starting = false;
ACT.kesifSure = d => {
  if (starting || !d || !Object.hasOwn(KESIF.durs, d.d)) return;
  if (KESIF.durs[d.d].prem && myTier() <= 0) return toast('24 saatlik keşif Premium üyelere açıktır.');
  if (KV.dur === d.d) return;
  const focused = document.activeElement?.matches('.kf-sure');
  KV.dur = d.d;
  redraw();
  if (focused) document.querySelector('.kf-sure[aria-pressed=true]')?.focus({ preventScroll:true });
};
ACT.kesifCik = async () => {
  if (starting) return;
  const button = document.querySelector('.kf-git');
  starting = true;
  button?.setAttribute('aria-busy', 'true');
  try {
    if (await run('kesif.start', { dur: KV.dur })) {
      sonDurum = durum();
      if (cur()?.scr === 'kesif') redraw();
      else hooks.hud?.();
    }
  } finally {
    starting = false;
    button?.removeAttribute('aria-busy');
  }
};
ACT.kesifDon = () => confirmBox('Erken Dön', 'Keşiften şimdi dönersen <b>hiç ödül alamazsın</b>. Dönmek istiyor musun?', async () => { const r = await run('kesif.cancel'); if (r) { toast('Keşiften döndün. Ödül verilmedi.'); sonDurum = durum(); yenile(); } }, 'Erken Dön');
ACT.kesifAl = async () => {
  const id = S.kesif?.id, lv = S.lvl, r = await run('kesif.claim', { id }); if (!r) return;
  sonDurum = durum();
  showModal(`<h2>Keşif tamamlandı · Keşif ödülü</h2><div class="in"><p><b>${durMetin(r.dur)}</b>${r.mult > 1 ? ' · Premium 2×' : ''}</p><p>${ri('xp')} ${kesifXp(r.xp, lv)} · ${ri('akce')} +${fmt(r.akce)} akçe</p>${r.levels ? `<p class="up">Seviye atladın: ${lv} → ${S.lvl}</p>` : ''}<div class="mbtns"><button class="btn" data-a="closeModal">Tamam</button></div></div>`, 'trip-loot');
  redraw();
};
// Keşif kilidi: istemci de savaş girişlerinde aynı metni gösterir (asıl ret sunucudadır: startBattle / coop.join)
export const kesifKilit = () => kAktif();

// ---------- Hızlı Av (savaş öncesi ekranı) ----------
const HV = { info: null, at: 0, stage: null, bekle: false };
async function havBilgi(zorla) {
  if (HV.bekle || (!zorla && HV.info && now() - HV.at < 1500)) return;
  HV.bekle = true;
  try { const r = await run('quick.info'); if (r) { HV.info = r; HV.at = now(); } } finally { HV.bekle = false; }
  if (cur()?.scr === 'vs') redraw();
}
const HAV_NEDEN = { 'hav-na': 'Güvenilir zafer yok', 'no-energy': 'Enerji yetersiz', 'bag-full': 'Çanta dolu', 'farm-daily-cap': 'Günlük sefer hakkı bitti', kesif: 'Keşiftesin', 'in-battle': 'Savaş sürüyor', locked: 'Öğretici bitince açılır', nobet: 'Nöbete kayıtlısın' };
// ui-battle.js renderVs buradan sorar: { btn, serit, kilit } (yalnız olağan kademe sefer aşaması)
hooks.vsHav = c => {
  if (!c?.args?.stage || c.args.mode || c.args.tier) return null;
  tikBasla(); kitYukle();
  const t = now(), cd = havCd(S, t), hedef = havTarget(S), buAsama = hedef?.id === c.args.stage, I = HV.info;
  // Uygun değil yanıtı kısa ömürlüdür (keşiften dönüş, enerji dolması, çanta boşalması hemen yansısın)
  // Aşama II düzeltmesi: hedef yokken sunucu stage:null, istemci undefined verir; katı karşılaştırma her çizimde zorla yenileme →
  // quick.info + redraw sonsuz döngüsü (savaş öncesi ekranı işlemciyi kilitliyordu). Boş değerler eşitlenir; uyumsuzluk sürse de 2,5 sn'den sık sorulmaz.
  const uyumsuz = !I || (I.stage || null) !== (hedef?.id || null);
  if (uyumsuz ? (!I || t - HV.at > 2500) : t - HV.at > (I.ok ? 20000 : 2500)) havBilgi(uyumsuz);
  const tok = S.avTok || 0, free = havFreeLeft(S, myTier());
  // Şerit yok: hazırlık ekranı dikeyde dolu; durum, alt sıradaki düğmenin ikinci satırında durur.
  if (kAktif()) return { kilit: true, serit: '', btn: `<span class="hv-not kilit">${ik('kesif_kilitli_savas', 20)}<span>${KESIF.lockMsg} Erken dönersen ödül alamazsın.</span></span>` };
  if (cd > 0) return { kilit: true, serit: '',
    btn: `<button class="btn vs2-hav hv-atla" data-a="havAtla" data-v="tok" title="Sefer savaşı ve Hızlı Av ortak bekleme"${tok > 0 ? '' : ' disabled'}>${ik('hizli_av_tokeni', 18)}<span><i>Bekleme <b data-hc>${sure(cd)}</b></i><small>Kaldır · Token: ${tok}</small></span></button>${myTier() > 0 ? `<button class="btn vs2-hav hv-atla" data-a="havAtla" data-v="prem"${free > 0 ? '' : ' disabled'}><span><i>Premium hakkı</i><small>${free}/${HAV.premFree}</small></span></button>` : ''}` };
  if (!buAsama) return null;
  const uygun = I && I.stage === c.args.stage && I.ok, neden = I && !I.ok ? HAV_NEDEN[I.why] || I.msg || 'Uygun değil' : '';
  return { serit: '', btn: `<button class="btn vs2-hav hv-iki" data-a="havKos"${uygun ? '' : ' disabled'}><span><i>Hızlı Av${c.energy ? ` ${ri('energy', '#fff')} ${c.energy}` : ''}</i><small>${!I || I.stage !== c.args.stage ? 'denetleniyor…' : uygun ? 'Uygun ✓' : neden}</small></span></button>` };
};
let havIs = false;
ACT.havKos = async () => {
  if (havIs) return; havIs = true; // çift tık: tek istek (sunucu da ikinciyi bekleme ile reddeder)
  const lv = S.lvl, asama = cur()?.scr === 'vs' ? HV.info?.stage : null;
  let r; try { r = await run('quick.run', asama ? { stage: asama } : {}); } finally { havIs = false; }
  HV.info = null; sonDurum = durum();
  if (!r) return havBilgi(true);
  hooks.sfx?.(r.win ? 'win' : 'lose');
  showModal(`<h2>Hızlı Av</h2><div class="in">
    <div class="series-tally"><b>${esc(r.title || '')}</b>
      ${r.win ? `<strong>Zafer</strong><span>${stars(r.stars)}</span>` : '<b class="down">Yenilgi</b>'}</div>
    <div class="series-gains">
      ${r.win ? `<span>${ri('xp')} ${xpGain(r.xp, lv)}</span><span>${ri('akce')} +${fmt(r.akce)} akçe</span>` : ''}
      <span>${ri('energy')} Kalan enerji ${fmt(energyNow().e)}</span></div>
    ${r.win ? `${r.levels ? `<p class="up">Seviye atladın: ${lv} → ${S.lvl}</p>` : ''}
      ${r.loot?.length ? lootBox(r.loot) : '<p class="mut">Eşya düşmedi.</p>'}
      <p class="mut">Sefer savaşı ve Hızlı Av için bekleme süresi ${Math.round(HAV.cdMs / 60000)} dakika.</p>`
      : '<p class="mut">Av kaybedildi. Enerji harcandı, ödül yok. Bekleme başlamadı.</p>'}
    </div><div class="mbtns"><button class="btn" data-a="closeModal">Tamam</button></div>`, 'diyar-dialog diyar-sweep series-result');
  redraw(); havBilgi(true);
};
ACT.havAtla = async d => { const r = await run('quick.skip', { via: d?.v === 'prem' ? 'prem' : 'tok' }); if (!r) return; toast(r.via === 'prem' ? 'Premium hakkı kullanıldı: bekleme kalktı.' : 'Token kullanıldı: bekleme kalktı.'); HV.info = null; sonDurum = durum(); redraw(); havBilgi(true); };

// ---------- Sefer haritası (Kapı → Bölgeler): panorama + çalışma anında çizilen düğümler ----------
// Koordinatlar: kayan rota tuvalinin yüzdesi (3061×1312), bölge manzarası sabit; aşama sırası = düğüm sırası. Kimlik/zorluk/ilerleme shared/zones.js'ten.
const ROTA = [
  [[6,88],[9.2,82.6],[12.3,77.1],[16.1,74.8],[19.9,73.4],[23.5,69.8],[27,65.5],[30.6,63.8],[34.5,65.7],[38.3,67.7],[41.8,64.3],[45.2,59.7],[48.7,55.5],[52.4,52.7],[56.2,50.1],[60,51.8],[63.9,53.5],[67.7,56],[71.4,58.8],[75.1,57.9],[78.7,54.3],[82.5,53],[86.5,53],[90.2,50.7],[94,48]],
  [[5,77],[11,71],[17.1,65],[23.3,61.3],[29.7,61.3],[34.7,71.1],[40.2,76.9],[46.3,71.3],[50.9,60.3],[52.6,45.6],[50.1,32.6],[53.6,30],[58,36.1],[58,51.4],[59.8,65.7],[63.1,78.8],[67.6,90],[71.5,79.8],[76.2,70],[82.3,64.3],[86.6,52.8],[86.1,39.8],[82.3,28],[76.3,24],[70,28]],
  [[5,23],[9.1,26.3],[11.6,34],[14.4,41.5],[18,46.8],[22.1,50.3],[26.3,52.7],[30.6,54],[34.9,54.7],[39.1,53.1],[43.3,50.7],[47.3,46.7],[49.7,53.4],[52.6,59.6],[56.9,61.2],[61,60],[65,56],[69,52],[73,48.5],[77.2,46.4],[80.3,41.5],[81.2,31.8],[84.9,26.5],[88.7,22],[93,22]],
  [[5,24],[9.8,30.7],[7.3,41.9],[11.8,47],[15.9,55.4],[20.9,60.9],[26.3,63.6],[31.8,61.7],[36.5,55.6],[40.8,47.2],[46,43.6],[51.3,46.4],[55.8,38.4],[60.2,30.4],[65.2,33.2],[70.4,38.4],[75.6,38.8],[80.7,36.6],[84.6,46],[88.3,55.7],[88.2,66],[85,76.8],[80.1,82.9],[74.5,81],[69,79]],
];
const SF_EN = 3061, SF_BOY = 1312;
let sfOdak = '', sfX = 0, sfY = 0, sfElle = false;
// ui-battle.js gateZones buradan sorar: aşama ızgarasının yerine harita (aynı data-a="stage" düğmeleri)
hooks.seferMap = ({ Z, T, stages, SS }) => {
  const R = ROTA[Z.id - 1]; if (!R) return '';
  const yol = R.map((p, i) => `${i ? 'L' : 'M'}${(p[0] * SF_EN / 100).toFixed(0)} ${(p[1] * SF_BOY / 100).toFixed(0)}`).join(' ');
  let son = 0, hedef = 0;
  const dugum = stages.map((s, i) => {
    const open = stageOpen(S, s.id, T), st = SS[s.id] || 0, p = R[i];
    if (st) son = i + 1; if (open) hedef = i;
    const boss = s.kind === 'boss', yarin = boss && open && !bossAvailable(S, s.id, T);
    return `<button class="sf-d ${s.kind}${open ? '' : ' lock'}${st ? ' gecti' : ''}" style="left:${p[0]}%;top:${p[1]}%" data-a="stage" data-id="${s.id}" data-t="${T}" aria-label="${s.n}. ${esc(s.name)}${!open ? ' · Kilitli' : yarin ? ' · Yarın' : st ? ' · ' + st + ' yıldız' : ''}"><b>${open ? s.n : svg('lock')}</b>${open ? (yarin ? '<em class="sf-y">Yarın</em>' : st ? stars(st) : '') : ''}${s.kind !== 'mob' ? `<i class="sf-tur">${boss ? 'Boss' : 'Kapı'}</i>` : ''}</button>`;
  }).join('');
  const gecen = son > 1 ? R.slice(0, son).map((p, i) => `${i ? 'L' : 'M'}${(p[0] * SF_EN / 100).toFixed(0)} ${(p[1] * SF_BOY / 100).toFixed(0)}`).join(' ') : '';
  const anahtar = `${Z.id}:${T}:${hedef}`;
  if (sfOdak !== anahtar) { sfOdak = anahtar; sfElle = false; }
  // Pencere açılış geçişinde ölçü henüz oturmamış olabilir: oyuncu elle kaydırana dek odak yinelenir.
  const odakla = () => {
    const g = document.querySelector('#win .sf-gor'), d = g?.querySelectorAll('.sf-d')[hedef]; if (!g || !d || sfOdak !== anahtar) return;
    if (g.dataset.land === '1' && !g.style.getPropertyValue('--vadi')) {
      r4Hazir('vahran:vadi').then(url => {
        if (url && g.isConnected && g.dataset.land === '1') g.style.setProperty('--vadi', 'url("' + url + '")');
      });
    }
    const previous = g.querySelector('.sf-d.simdi');
    if (previous && previous !== d) {
      previous.classList.remove('simdi');
      previous.removeAttribute('aria-current');
    }
    d.classList.add('simdi');
    d.setAttribute('aria-current','step');
    if (sfElle) { g.scrollLeft = sfX; g.scrollTop = sfY; } // aynı bölge yeniden çizilince oyuncunun kaydırması korunur
    else { g.scrollLeft = d.offsetLeft - g.clientWidth / 2; g.scrollTop = d.offsetTop - g.clientHeight / 2; }
    if (!g.dataset.b) { g.dataset.b = '1';
      // Ekran döndüğünde, elle kaydırılmamış haritada geçerli düğüm görünür kalır.
      const watch = new ResizeObserver(() => {
        if (!g.isConnected) return watch.disconnect();
        if (!sfElle && sfOdak === anahtar) {
          g.scrollLeft = d.offsetLeft - g.clientWidth / 2;
          g.scrollTop = d.offsetTop - g.clientHeight / 2;
        }
      });
      watch.observe(g);
      const elle = () => { sfElle = true; sfX = g.scrollLeft; sfY = g.scrollTop; };
      g.addEventListener('pointerdown', elle, { passive: true }); g.addEventListener('wheel', elle, { passive: true }); g.addEventListener('touchstart', elle, { passive: true });
      g.addEventListener('scroll', () => { if (sfElle) { sfX = g.scrollLeft; sfY = g.scrollTop; } }, { passive: true });
    }
  };
  requestAnimationFrame(odakla); setTimeout(odakla, 260);
  // Mevcut bölgenin son açık düğümü. Aynı stage eylemi hazırlık ekranına gider.
  const current = stages[hedef];
  return `<div class="sf-kap"><div class="sf-gor" data-land="${Z.id}"><div class="sf-tuval"><svg class="sf-yol" viewBox="0 0 ${SF_EN} ${SF_BOY}" preserveAspectRatio="none" aria-hidden="true"><path class="sf-y0" d="${yol}"/>${gecen ? `<path class="sf-y1" d="${gecen}"/>` : ''}</svg>${dugum}</div></div>
    <div class="route-actions">
      <button class="btn sm sf-diyar" data-a="routeOverview">‹ Bölgeler</button>
      <button class="route-focus" data-a="routeFocus" aria-label="Geçerli aşamayı göster">${svg('zones')} <span>${current.n}/${stages.length}</span></button>
      <button class="route-prepare" data-a="stage" data-id="${current.id}" data-t="${T}" aria-label="Savaş öncesi · ${esc(Z.name)} · ${current.n}. ${esc(current.name)}">Savaş öncesi</button>
    </div></div>`;
};
ACT.routeFocus = () => {
  const g = document.querySelector('#win .sf-gor'), d = g?.querySelector('.sf-d.simdi');
  if (!d) return;
  sfElle = false;
  g.scrollLeft = d.offsetLeft - g.clientWidth / 2;
  g.scrollTop = d.offsetTop - g.clientHeight / 2;
  d.focus({preventScroll:true});
};

// ---------- HUD: kompakt Avantajlar erişimi + panel (gerçek, mevcut bonuslar ve kalan süreler) ----------
const kalan = ms => { const d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000), m = Math.ceil(ms % 3600000 / 60000); return d ? `${d} gün ${h} sa` : h ? `${h} sa ${m} dk` : `${m} dk`; };
// HUD kutucuğu (ui-hub.js havaHtml): eski sunucu adı yerine. Keşif sürüyorsa kalan süre, bittiyse "Ödül hazır".
hooks.avHud = () => {
  tikBasla();
  const alt = kAktif() ? `<small class="av-ks">Keşif <span data-ks>${sure(S.kesif.end - now())}</span></small>` : kBitti() ? '<small class="av-ks hazir">Keşif ödülü hazır</small>' : '<small>Bonuslar</small>';
  return `<button class="ph-srv ph-av${kBitti() ? ' hazir' : ''}" data-a="avantaj" title="Aktif avantajlar"><span class="s2-sv"><b>Avantajlar</b>${alt}</span>▾</button>`;
};
// HUD v11 (ui-hub.js k11Html): karttaki sayı = şu an etkin avantajların sayısı (panelin gösterdiği gerçek kayıtlar)
hooks.avSay = () => { const t = now(); return { n: (myTier() ? 1 : 0) + (tavernBuff(S, t) ? 1 : 0) + (zaferBuffActive(S, t) ? 1 : 0) + (S.war?.buffUntil > t ? 1 : 0) + (kAktif() ? 1 : 0), hazir: kBitti() }; };
ACT.avantaj = () => {
  kitYukle(); tikBasla();
  const t = now(), T = myTier(), P = PREMIUM[T], sat = [];
  const s = (ikon, ad, alt, a = '') => sat.push(`<${a ? `button data-a="${a}"` : 'div'} class="kav-s${a ? ' tik' : ''}">${ikon}<span><b>${ad}</b><small>${alt}</small></span>${a ? '<i aria-hidden="true">›</i>' : ''}</${a ? 'button' : 'div'}>`);
  s(ik('kesif_premium_2x', 34), T ? `${P.name} Premium` : 'Premium Üyelik', T ? `${kalan(S.premium.until - t)} kaldı · Deneyim +%${Math.round(P.xp * 100)} · Akçe +%${Math.round(P.akce * 100)} · Keşif 2× · Hızlı Av günlük ${HAV.premFree} hak` : 'Üyelik yok', 'premium');
  const hb = tavernBuff(S, t); if (hb) s(ik('hud_avantajlar_ikon', 34), esc(hb.name), esc(hb.desc));
  if (zaferBuffActive(S, t)) s(ik('hud_avantajlar_ikon', 34), esc(ZAFER.win.name), `+%${ZAFER.win.xpPct} Deneyim · +%${ZAFER.win.akcePct} Akçe · ${kalan(S.zafer.buffUntil - t)} kaldı`);
  if (S.war?.buffUntil > t) s(ik('hud_avantajlar_ikon', 34), 'Sefer Galibi', `Eşya düşme +%${WAR_BONUS.drop} · ${kalan(S.war.buffUntil - t)} kaldı`);
  s(ik(kBitti() ? 'kesif_tamamlandi_bildirim' : kAktif() ? 'kesif_aktif' : 'kesif_pusulasi', 34), 'Keşif', kAktif() ? `Keşifte · kalan <span data-ks>${sure(S.kesif.end - t)}</span>` : kBitti() ? 'Tamamlandı: ödül seni bekliyor' : 'Hazır: keşfe çıkabilirsin', 'kesif');
  const cd = havCd(S, t);
  s(ik('hizli_av_tokeni', 34), 'Hızlı Av', `${cd > 0 ? `Bekleme <span data-hc>${sure(cd)}</span>` : 'Bekleme yok'} · Token: ${S.avTok || 0}${T ? ` · Premium: ${havFreeLeft(S, T)}/${HAV.premFree}` : ''}`);
  showModal(`<h2>Aktif Avantajlar</h2><div class="in"><div class="kav-l">${sat.join('')}</div><div class="mbtns"><button class="btn" data-a="server">Sunucu bilgileri</button><button class="btn" data-a="closeModal">Kapat</button></div></div>`, 'kav');
};
