// Destan penceresi (20 Kas): "VAHRAN: Tarihin Külleri"nin sekiz bölümü. Kurallar shared/destan.js.
// Bölüm: giriş sahnesi (halkına göre) → oynanış (savaş: modes.js 'destan' · bulmaca/iz sürme/rün okuma: 'destan.solve') →
// bitiş sahnesi. Bitmiş bölümde öteki halkın anlatısı "kilitli anı" olarak açılır.
// Giriş: Kapı → Destan, kralın konuşması → Destan.
import { S } from './api.js';
import { ACT, esc, openWin, showModal, closeModal, redraw, toast, lootToast, lootChip, lootKind, dropText, run } from './ui-core.js';
import { ri, riBuyuk } from './icons.js';
import { FACTIONS } from '../shared/content.js';
import { DESTAN, DESTAN_BY, chapterOpen, chapterDone, otherFaction, needsBattle } from '../shared/destan.js';
import { startBattle } from './ui-battle.js';
import { destanMedia } from './destan-medya.js';
import { r4Hazir, r4Url } from './rev04.js';
import { gorselYukle } from './sahne.js';

const KIND = { battle: 'Savaş', puzzle: 'Arşiv bulmacası', trail: 'İz sürme', runes: 'Rün okuma + boss' };
const fac = f => FACTIONS[f]?.name || f;
const done = id => chapterDone(S, id);
// B3: ana–ayrıntı düzeni (P35 Vahran Destanı): solda 8 bölümlük kısa liste, sağda seçili bölümün resmi, özeti, ödülü ve eylemi.
// Yalnız görünüm: bölüm verisi, kilit kuralı ve eylemler (destanPlay / destanMemory) aynıdır. Resim: destanMedia (mevcut sahneler).
const DS = { sel: 0 };
// B3 V15-02: ilk bitiriş ödülü büyük döşeme (riBuyuk; V15/V13 boyalı simge). Çip yazısı ve küçük simge aynı öğede durur:
// html.v15 yokken (?v15=0) CSS döşemeyi gizler, eski çip görünür (css/b3-g4.css V15-02 Vahran). Eşya ödülü eski çipte kalır.
const rwTile = l => l.t === 'item' ? lootChip(l) : `<span class="chip rw dsx-rt">${ri(lootKind(l))}${riBuyuk(lootKind(l))}<span>${dropText(l)}</span></span>`;
const dsHall = f => `interiors/${f === 'ocak' ? 'kragmir' : 'elentha'}/taht-salonu/bg.webp`;
// Yalnız seçili bölümün çiftini getir. Hızlı seçimde önceki resim yeni bölüme yazılmaz.
function chapterImage(id, fallback, embedded) {
  const key = 'destan:' + id, src = r4Url(key);
  if (!src) queueMicrotask(async () => {
    const img = document.querySelector(`#win [data-epic="${id}"]`);
    if (!img) return;
    const u = await r4Hazir(key);
    if (!img.isConnected) return;
    if (u && r4Url(key) === u) img.src = u;
    else if (embedded) {
      const alt = await gorselYukle().then(m => m.url(embedded)).catch(() => '');
      if (alt && img.isConnected) img.src = alt;
    }
  });
  return `<img data-epic="${id}" src="${esc(src || fallback)}" alt="" decoding="async">`;
}
function listHtml() {
  const n = DESTAN.filter(c => done(c.id)).length;
  if (!DESTAN_BY[DS.sel]) DS.sel = (DESTAN.find(c => chapterOpen(S, c.id) && !done(c.id)) || DESTAN.find(c => !done(c.id)) || DESTAN[0]).id;
  const C = DESTAN_BY[DS.sel], open = chapterOpen(S, C.id), ok = done(C.id), a = destanMedia(C.id, S.faction, 'intro', ok);
  const art = chapterImage(C.id, a?.type === 'file' ? a.key : dsHall(S.faction), a?.type === 'embedded' ? a.key : null);
  const neighbour = (step, label) => {
    const next = DESTAN[DESTAN.indexOf(C) + step];
    return `<button class="epic-step" data-a="destanSel" ${next ? `data-id="${next.id}"` : 'disabled'}>${label}</button>`;
  };
  const st = c => (done(c.id) ? ['ok', 'Bitti', 'Tamamlandı'] : chapterOpen(S, c.id) ? ['open', 'Açık', 'Açık'] : ['lock', 'Kilitli', 'Kilitli']);
  return `<div class="dsx"><aside class="dsx-l"><div class="ds-head"><b>Bölümler</b><span class="mut">${n}/${DESTAN.length} bölüm · ${fac(S.faction)} anlatısı</span></div>
    <div class="dsx-list" role="listbox" aria-label="Destan bölümleri">${DESTAN.map(c => { const [k, g, lab] = st(c);
      return `<button class="dsx-it ${k}${c.id === C.id ? ' on' : ''}" data-a="destanSel" data-id="${c.id}" role="option" aria-selected="${c.id === C.id}" aria-label="${c.roman} · ${esc(c.name)} · ${lab}"><i class="dsx-rom">${c.roman}</i><b>${esc(c.name)}</b><em class="dsx-st" aria-hidden="true">${g}</em></button>`; }).join('')}</div></aside>
    <section class="dsx-r ${ok ? 'ok' : open ? 'open' : 'lock'}"><figure class="dsx-art">${art}<figcaption><small>Bölüm ${C.roman} · ${KIND[C.kind]}</small><b>${esc(C.name)}</b></figcaption></figure>
      <div class="dsx-info"><p class="dsx-play">${esc(C.play)}</p>
        <div class="dsx-odul"><b>${ok ? 'İlk bitiriş ödülü alındı' : 'İlk bitiriş ödülü'}</b><div class="chips">${C.reward.map(rwTile).join('')}</div></div>
        <div class="dsx-ft"><div class="chips">${ok ? `<span class="chip up">Tamam</span><span class="chip">Kilitli anı açıldı: ${fac(otherFaction(S.faction))}</span>` : open ? '<span class="chip">Açık</span>' : `<span class="chip">Kilitli · Sv. ${C.lvl}${C.id > 1 && !done(C.id - 1) ? ' · önceki bölüm' : ''}</span>`}</div>
          <div class="ds-btns">${neighbour(-1, 'Önceki')}${neighbour(1, 'Sonraki')}${ok ? `<button class="btn sm" data-a="destanMemory" data-id="${C.id}">Anı</button>` : ''}${open ? `<button class="btn ${ok ? '' : 'red'}" data-a="destanPlay" data-id="${C.id}">${ok ? 'Yeniden oyna' : 'Oyna'}</button>` : ''}</div></div></div></section></div>`;
}
ACT.destanSel = d => {
  if (!DESTAN_BY[+d?.id]) return;
  DS.sel = +d.id;
  const list = document.querySelector('#win .dsx-list'), y = list?.scrollTop || 0;
  redraw();
  const current = document.querySelector('#win .dsx-it.on');
  if (current) {
    current.parentElement.scrollTop = y;
    current.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
};
ACT.destan = () => { DS.sel = 0; openWin({ title: 'Destan', displayTitle: 'Destan · Vahran: Tarihin Külleri', scr: 'destan', render: listHtml }); };
// P35-01: dekoratif, mevcut kaynaklı illüstrasyon; oyun verisine dokunmaz.
function destanArt(C, f, phase) {
  const art = phase === 'intro' && r4Url('destan:' + C.id);
  if (art) return `<figure class="ds-art"><img src="${esc(art)}" alt="" decoding="async"></figure>`;
  const a = destanMedia(C.id, f, phase, done(C.id));
  if (!a) return '';
  const k = esc(a.key);
  return a.type === 'file'
    ? `<figure class="ds-art"><img src="${k}" alt="" decoding="async"></figure>`
    : `<figure class="ds-art ds-art-embedded" hidden><img data-ds-key="${k}" alt="" decoding="async"><figcaption>Mini Dizi illüstrasyonu</figcaption></figure>`;
}
function destanModal(html) {
  showModal(html, 'ds-box');
  const staticImg = document.querySelector('#modal .ds-art:not(.ds-art-embedded) img');
  if (staticImg) { const hide = () => { if (staticImg.isConnected) staticImg.parentElement.hidden = true; }; staticImg.addEventListener('error', hide, {once:true}); if (staticImg.complete && !staticImg.naturalWidth) hide(); }
  const img = document.querySelector('#modal .ds-art-embedded img[data-ds-key]');
  if (!img) return;
  const key = img.dataset.dsKey;
  gorselYukle().then(m => {
    if (!img.isConnected || img.dataset.dsKey !== key) return;
    const u = m?.url(key); if (!u) return;
    img.addEventListener('load', () => { if (img.isConnected) img.parentElement.hidden = false; }, {once:true});
    img.addEventListener('error', () => { if (img.isConnected) img.parentElement.hidden = true; }, {once:true});
    img.src = u;
  }).catch(() => {});
}
// Sahne: satırlar sırayla belirir; sonda düğme
const scene = (C, f, part, btn) => destanModal(`<div class="ds-scene ${f}" style="--fc:${FACTIONS[f]?.color || '#d9b04a'}"><small>${C.roman} · ${esc(C.name)}${f !== S.faction ? ' · kilitli anı' : ''}</small><h2>${part === 'intro' ? esc(C.name) : 'Bölüm sonu'}</h2>
  ${destanArt(C, f, part)}${C.tale[f][part].map((l, i) => `<p style="animation-delay:${0.25 + i * 0.9}s">${esc(l)}</p>`).join('')}<div class="mbtns">${btn}</div></div>`);
ACT.destanPlay = d => { const C = DESTAN_BY[+d.id]; if (!C) return; closeModal(); scene(C, S.faction, 'intro', `<button class="btn red" data-a="destanGo" data-id="${C.id}">${C.kind === 'battle' ? 'Savaşa' : 'Başla'}</button>`); };
ACT.destanGo = d => { const C = DESTAN_BY[+d.id]; closeModal(); if (C.kind === 'battle') return startBattle({ mode: 'destan', ch: C.id }); PZ = { id: C.id, picks: [], step: 0 }; puzzle(); };
ACT.destanOutro = d => { const C = DESTAN_BY[+d.id]; if (!C) return; scene(C, S.faction, 'outro', `<button class="btn" data-a="destanMemory" data-id="${C.id}">Öteki tarafın anısı</button><button class="btn red" data-a="destanBack">Destan</button>`); };
ACT.destanMemory = d => { const C = DESTAN_BY[+d.id]; if (!C || !done(C.id)) return toast('Bu anı bölüm bitince açılır.'); const o = otherFaction(S.faction);
  destanModal(`<div class="ds-scene ${o}" style="--fc:${FACTIONS[o].color}"><small>${C.roman} · ${esc(C.name)} · kilitli anı: ${fac(o)}</small><h2>Öteki taraftan</h2>${destanArt(C, o, 'memory')}${[...C.tale[o].intro, ...C.tale[o].outro].map((l, i) => `<p style="animation-delay:${0.2 + i * 0.6}s">${esc(l)}</p>`).join('')}<div class="mbtns"><button class="btn" data-a="destanBack">Destan</button></div></div>`); };
ACT.destanBack = () => { closeModal(); ACT.destan(); };

// ---------- Bulmacalar ----------
// puzzle (Arşiv) ve runes (Rün okuma): bütün satırlar seçilir, sonra doğrulanır. trail (İz sürme): her adımda yanlış işaret
// gözcüyü uyandırır; adım baştan (doğru cevap seçilene dek ilerlenmez).
let PZ = null;
function puzzle() {
  const C = DESTAN_BY[PZ.id], T = C.kind === 'trail', st = C.puzzle[PZ.step];
  const head = T ? `Adım ${PZ.step + 1}/${C.puzzle.length} · işarete karşılık ver` : C.kind === 'runes' ? `Taşın iki yüzü · ${PZ.step + 1}/${C.puzzle.length}` : `Yarı yanmış tutanak · ${PZ.step + 1}/${C.puzzle.length}`;
  destanModal(`<div class="ds-pz"><small>${C.roman} · ${esc(C.name)}</small><h2>${KIND[C.kind]}</h2>${destanArt(C, S.faction, 'puzzle')}<p class="mut">${head}</p><p class="ds-q">${esc(st.q)}</p>
    <div class="ds-opts">${st.opts.map((o, i) => `<button class="btn" data-a="destanPick" data-i="${i}">${esc(o)}</button>`).join('')}</div>${PZ.msg ? `<p class="ds-msg">${PZ.msg}</p>` : ''}
    <div class="mbtns"><button class="btn sm" data-a="destanBack">Vazgeç</button></div></div>`);
}
ACT.destanPick = async d => {
  const C = DESTAN_BY[PZ.id], i = +d.i, T = C.kind === 'trail';
  if (T && i !== C.puzzle[PZ.step].a) { PZ.msg = 'Bir gözcü kıpırdadı. Nefesini tut; işarete yeniden bak.'; return puzzle(); }
  PZ.msg = ''; PZ.picks.push(i); PZ.step++;
  if (PZ.step < C.puzzle.length) return puzzle();
  const r = await run('destan.solve', { id: C.id, picks: PZ.picks });
  if (!r) { PZ = { id: C.id, picks: [], step: 0, msg: 'Parçalar yerine oturmadı. Baştan, daha dikkatli.' }; return puzzle(); }
  closeModal();
  if (r.battle) { toast('Taş okundu. Mührün sahibi gölgeden çıkıyor…'); return startBattle({ mode: 'destan', ch: C.id }); }
  if (r.loot?.length) lootToast?.(r.loot);
  ACT.destanOutro({ id: C.id });
};
