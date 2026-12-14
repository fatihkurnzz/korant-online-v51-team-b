// ui-balik.js — Yemin Pazarı göleti: balık tutma mini oyunu (kurallar shared/balik.js).
// Akış: Olta at (fish.cast: sunucu bekleme süresini ve yeşil bölgeyi verir) → şamandıra bekler → batınca kısa sürede "Çek!" →
// zamanlama çubuğunda gidip gelen işaretçi yeşil bölgedeyken "Tut!" → fish.reel { ok } → yakaladın / kaçtı.
import { S, now } from './api.js';
import { ACT, modal, run, showModal, toast, fmt, esc, lootToast, confirmBox, redraw } from './ui-core.js';
import { ri } from './icons.js';
import { FISH, FISH_RAR, RODS, BITE_MS, fishOf, fishLeft, fishMax, fishPrice, fishBagValue } from '../shared/balik.js';
import { r4Hazir, r4Url } from './rev04.js';

const G = { st: 'idle', cast: null, raf: 0, timer: 0, res: null, zone: [0.4, 0.6], pos: 0 };
const open = () => !modal.hidden && modal.querySelector('.pier51');
const stop = () => { cancelAnimationFrame(G.raf); clearTimeout(G.timer); G.raf = 0; G.timer = 0; };

function iskeleResmi(box) {
  const boya = u => {
    if (open() !== box) return;
    if (!u) { box.classList.add('pier-fallback'); return; }
    box.style.setProperty('--gol', 'url("' + u + '")');
    for (const k of ['olta', 'sazan']) box.style.setProperty('--' + k, 'url("' + r4Url('iskele:' + k) + '")');
  };
  const url = r4Url('iskele:gol');
  if (url) boya(url);
  else r4Hazir('iskele:gol').then(boya);
}

function oltaDurumu() {
  const f = fishOf(S), next = RODS[(f.rod | 0) + 1];
  return `<span class="pier-cash">${ri('akce')} ${fmt(S.akce)}</span>
    <button class="pier-rod" data-a="balikRod" ${!next || S.akce < next.cost ? 'disabled' : ''}>
      <i aria-hidden="true"></i><span>${esc(RODS[f.rod | 0].name)}</span>${next ? '<strong>↑ ' + fmt(next.cost) + ' Akçe</strong>' : 'En üst seviye'}
    </button>`;
}

function kontrol() {
  const r = G.res, left = fishLeft(S, now()), max = fishMax(S, now());
  const mesaj = {
    idle: 'Şamandıra batınca çek', wait: 'Şamandırayı izle, batınca çek',
    bite: 'Balık vurdu! Şimdi çek!', bar: 'İşaretçi yeşildeyken tut!',
    res: r?.early ? 'Erken çektin, balık ürktü' : 'Balık kaçtı'
  };
  const yazi = { idle: 'Olta at', wait: 'Bekle…', bite: 'Çek!', bar: 'Tut!', res: 'Tekrar at' };
  const durgun = G.st === 'idle' || G.st === 'res';
  const durum = durgun && !left ? 'Bugünkü atış hakkın bitti' : mesaj[G.st];
  const bar = G.st === 'bar'
    ? `<i class="pier-zone" style="left:${100 * G.zone[0]}%;width:${100 * (G.zone[1] - G.zone[0])}%"></i><b class="pier-mark"></b>`
    : `<i class="pier-count" style="width:${100 * left / max}%"></i>`;
  return `<p role="status">${durum}${r && !r.ok ? ' · ' + FISH_RAR[r.r ?? 0].name : ''}</p>
    <div class="pier-track" aria-hidden="true">${bar}</div>
    <button class="pier-go" data-a="balikGo" ${durgun && !left ? 'disabled' : ''}>${yazi[G.st]}${durgun ? ' · ' + left + '/' + max : ''}</button>`;
}

function defter() {
  const f = fishOf(S), r = G.res?.ok ? G.res : null, val = fishBagValue(S);
  const satirlar = Object.entries(FISH).map(([k, F], i) => {
    const n = f.n[k] | 0, R = FISH_RAR[F.r], adet = f.c[k] | 0;
    const agirlik = n ? (f.w[k] / 1000).toFixed(2).replace('.', ',') : F.kg.join('–').replaceAll('.', ',');
    return `<li class="${n ? 'known' : ''} ${k === r?.id ? 'caught' : ''}" style="--rare:${R.color}">
      <strong>${i + 1}. ${n ? esc(F.name) : '???'} · ${R.name}</strong>
      <span>${n ? n + ' yakalama · En ağır ' : ''}${agirlik} kg${adet ? ' · Kovada ' + adet : ''}</span></li>`;
  }).join('');
  const sonuc = r ? `${FISH_RAR[FISH[r.id].r].name} · ${String(r.kg).replace('.', ',')} kg · ${fishPrice(r.id)} Akçe${r.rec ? ' · Yeni rekor!' : ''}` : 'Keşfedilen türler · ' + Object.keys(FISH).filter(k => f.n[k]).length + ' / ' + Object.keys(FISH).length;
  return `<header><b>${r ? 'Balık yakalandı · ' + esc(FISH[r.id].name) : 'Balık Defteri'}</b>
    <span>${sonuc}</span></header><ol>${satirlar}</ol>
    <footer><button class="pier-go" data-a="${r && fishLeft(S, now()) ? 'balikTekrar' : 'balik'}">${r && fishLeft(S, now()) ? 'Tekrar olta at' : 'Göle dön'}</button>
    <button class="pier-sell" data-a="balikSat" ${val ? '' : 'disabled'}>${val ? 'Balıkları sat · +' + fmt(val) : 'Kova boş'}</button></footer>`;
}

function draw() {
  const box = open();
  if (!box) return;
  const kitap = G.st === 'book', durgun = ['idle', 'res', 'book'].includes(G.st);
  box.dataset.state = G.st;
  box.querySelector('.pier-title').textContent = kitap ? (G.res?.ok ? 'Balık Defteri ve Yakalama Sonucu' : 'Balık Defteri') : 'Balık İskelesi · Yemin Pazarı';
  box.querySelector('.pier-tools').innerHTML = durgun ? '<span class="pier-energy">0 Enerji</span>' + oltaDurumu() +
    (kitap ? '' : '<button class="pier-book" data-a="balikDefter"><i aria-hidden="true"></i>Balık Defteri</button>') : '';
  box.querySelector('.pier-panel').innerHTML = kitap ? defter() : kontrol();
  const geri = box.querySelector('.mx');
  geri.dataset.a = kitap ? 'balik' : 'closeModal';
  geri.textContent = '‹ Geri';
  geri.setAttribute('aria-label', kitap ? 'Göle dön' : 'Pazara dön');
}

ACT.balik = () => {
  stop(); G.st = 'idle'; G.res = null;
  showModal(`<div class="pier-water" data-a="balikGo" aria-hidden="true"><i class="pier-float"></i></div>
    <div class="pier-head"><div class="pier-title" role="heading" aria-level="2"></div><div class="pier-tools"></div></div>
    <section class="pier-panel"></section>`, 'pier51');
  // Bu pencere kendi görsellerini yükler. Genel simge paketi indiğinde atışı başa alma.
  modal._acan = null;
  iskeleResmi(open());
  draw();
};
ACT.balikDefter = () => {
  if (!open()) ACT.balik();
  if (!['idle', 'res'].includes(G.st)) return;
  G.st = 'book'; draw();
};
ACT.balikTekrar = () => {
  if (G.st !== 'book' || !open()) return;
  G.st = 'idle'; G.res = null; draw(); ACT.balikGo();
};
ACT.balikGo = () => {
  if (!open()) return;
  if (G.st === 'idle' || G.st === 'res') return cast();
  if (G.st === 'wait') return reel(false, true); // erken çekiş: balık ürker
  if (G.st === 'bite') return startBar();
  if (G.st === 'bar') { const ok = G.pos >= G.zone[0] && G.pos <= G.zone[1]; return reel(ok); }
};
async function cast() {
  if (fishLeft(S, now()) <= 0) return toast('Bugünkü atış hakkın bitti.');
  const box = open();
  G.st = 'cast'; G.res = null;
  const r = await run('fish.cast');
  if (open() !== box) return;
  if (!r) { G.st = 'idle'; return draw(); }
  G.cast = r; G.st = 'wait'; draw();
  G.timer = setTimeout(() => { if (G.st !== 'wait' || !open()) return; G.st = 'bite'; draw(); G.timer = setTimeout(() => { if (G.st === 'bite') reel(false); }, BITE_MS); }, r.wait);
}
function startBar() {
  clearTimeout(G.timer);
  const w = G.cast.zone, a = 0.12 + Math.random() * (0.76 - w);
  G.zone = [a, a + w]; G.st = 'bar'; G.pos = 0; draw();
  const mk = modal.querySelector('.pier-mark'), t0 = performance.now(), sp = G.cast.speed;
  const step = t => { if (G.st !== 'bar' || !open()) return; const x = (Math.max(0, t - t0) / 1000) * sp % 2; G.pos = x < 1 ? x : 2 - x; mk.style.left = `${G.pos * 100}%`; if (t - t0 > 6000) return reel(false); G.raf = requestAnimationFrame(step); };
  G.raf = requestAnimationFrame(step);
}
async function reel(ok, early = false) {
  const box = open();
  stop(); G.st = 'reel';
  const r = await run('fish.reel', { ok });
  if (open() !== box) return;
  G.res = r ? { ...r, early } : { ok: false, early };
  G.st = r?.ok ? 'book' : 'res'; draw();
  if (r?.loot?.length) lootToast(r.loot);
}
ACT.balikRod = async () => {
  const f = fishOf(S), next = RODS[(f.rod | 0) + 1]; if (!next) return;
  confirmBox('Olta yükselt', `${next.name}: ${fmt(next.cost)} akçe. Şamandıra daha çabuk batar, yeşil bölge genişler.`, async () => { const r = await run('fish.rod'); if (r) { toast(`${RODS[r.rod].name} hazır.`); ACT.balik(); } }, 'Yükselt');
};
ACT.balikSat = async () => {
  const r = await run('fish.sell'); if (!r) return;
  toast(`${r.n} balık satıldı: +${fmt(r.akce)} akçe`);
  if (open() && G.st === 'book') { G.res = null; draw(); } else if (!open()) redraw();
};
