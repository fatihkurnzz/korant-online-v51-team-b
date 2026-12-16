// Görev panosu: Günlük, Haftalık ve Aylık görevlerin ortak görünümü (ui-town.js dailyQuestsHtml, ui-kalicilik.js).
// Sayılar ve eşikler görev tablosundan gelir. Rozet ve sandık yalnız görünümü değiştirir.
// Kural hesaplamaz; ilerleme ve ödüller çağıranın verdiği tablolardan okunur. Stiller css/gorevler.css.
import { lootChip, esc, cur, doAct } from './ui-core.js';

// Halk kiti hazır değilken de sandığın durumu ve yazısı okunur.
const chest = open => `<span class="period-art${open ? ' opened' : ''}" aria-hidden="true"></span>`;
const progress = (value, max) => max > 0 ? Math.max(0, Math.min(100, 100 * value / max)) : 0;

// o: { list:[{id,name,need,reward}], prog(q), done(id), claim: işlem adı, go: işlem adı ya da null, icon(q), noGo(q),
//      allDone, allGot, bonusAct, bonus: [ödül], bonusEk: toplu ödül satırına eklenecek hazır HTML (ör. Hızlı Av tokeni), bonusName, timer: metin,
//      extra: listenin başına eklenecek kartlar (HTML),
//      need + count: eşikli toplu ödül (günlük: "10 görevden 7'si"): yol `need` adımlıdır, sayaç ödülü alınan görev sayısıdır;
//      needNote: eşiği açıklayan kısa metin; kompakt: önceki düzenle uyumlu giriş alanı }
export function questBoard(o) {
  const required = o.list.filter(q => !o.exempt?.(q));
  const esikli = Number.isInteger(o.need) && o.need > 0;
  const finished = esikli ? Math.min(o.need, o.count || 0) : required.filter(q => o.done(q.id)).length;
  const total = esikli ? o.need : required.length;
  const ready = total > 0 && o.allDone && !o.allGot;
  const card = q => {
    const n = o.prog(q), ok = o.done(q.id), can = n >= q.need && !ok, st = ok ? 'done' : can ? 'ready' : '';
    return `<div class="period-row ${st}" data-quest="${esc(q.id)}" role="group" aria-label="${esc(q.name)}${ok ? ' · Alındı' : ''}">
      <span class="period-count" style="--filled:${progress(n,q.need)}%" role="progressbar" aria-label="${esc(q.name)}" aria-valuemin="0" aria-valuemax="${q.need}" aria-valuenow="${Math.min(q.need,Math.max(0,n))}">${n}/${q.need}</span>
      <div class="period-label"><b>${esc(q.name)}</b>${o.exempt?.(q) ? '<small class="mut">Bu dönem bonusu için gerekli değil</small>' : ''}</div>
      <div class="period-reward">${lootChip(q.reward)}</div>
      <div class="period-action">${ok ? '<span class="period-got">Alındı</span>' : can ? `<button class="btn green" aria-label="${esc(q.name)} · Ödülü al" data-a="${o.claim}" data-id="${q.id}">Ödülü al</button>` : o.go && !o.noGo?.(q) ? `<button class="btn blue" aria-label="${esc(q.name)} · Git" data-a="${o.go}" data-id="${q.id}">Git</button>` : `<span class="period-wait">${q.need - n} kaldı</span>`}</div>
      </div>`;
  };
  return `<div class="period-board">
    <div class="period-list">${o.extra || ''}${o.list.map(card).join('')}</div>
    <div class="period-summary ${ready ? 'ready' : ''}" style="--filled:${progress(finished,total)}%">
      <div><b>${esc(o.bonusName)} · ${finished}/${total}</b>
        <span>${o.needNote ? esc(o.needNote) + ' · ' : ''}${o.timer}</span></div>
      <div class="period-prizes">${o.bonus.map(lootChip).join(' ')}${o.bonusEk || ''}</div>
      <button class="period-chest" aria-label="${esc(o.bonusName)} · ${finished}/${total}${ready ? ' · Sandığı aç' : o.allGot ? ' · Alındı' : ''}" data-a="${o.bonusAct}" ${ready ? '' : 'disabled'} title="${esc(o.bonusName)}">
        ${chest(o.allGot)}${o.allGot ? 'Alındı' : ready ? 'Sandığı aç' : `${finished}/${total}`}</button>
    </div></div>`;
}

// Aynı ödül beklerken ikinci istek gönderme. Başka sekmeye geçilirse odağı geri çekme.
const pendingRewards = new Set();
export async function collectQuestReward(type, id, button) {
  const key = JSON.stringify([type, id]);
  if (pendingRewards.has(key)) return;
  const view = cur(), tab = view?.tab;
  const row = button?.closest('.period-row, .period-summary');
  const keep = row && button.matches(':focus-visible');
  const current = row?.hasAttribute('aria-current');
  pendingRewards.add(key);
  button?.setAttribute('aria-busy', 'true');
  try {
    const result = await doAct(type, id == null ? undefined : { id });
    if (result && row && view === cur() && tab === view?.tab) {
      const next = row.matches('.period-summary') ? document.querySelector('#page .period-summary')
        : [...document.querySelectorAll('#page .period-row')].find(el => el.dataset.quest === row.dataset.quest);
      if (current) next?.setAttribute('aria-current', 'true');
      if (next && keep && document.activeElement === document.body) {
        next.tabIndex = -1;
        next.focus({ preventScroll: true });
      }
    }
    return result;
  } finally {
    button?.removeAttribute('aria-busy');
    pendingRewards.delete(key);
  }
}
