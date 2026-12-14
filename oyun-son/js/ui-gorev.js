// Görev panosu: Günlük, Haftalık ve Aylık görevlerin ortak görünümü (ui-town.js dailyQuestsHtml, ui-kalicilik.js).
// Üstte sandığa giden ilerleme yolu (bitirilen görev sayısı; hepsi bitince sandık parlar ve açılır), altında görev kartları:
// büyük simge, halka biçimli ilerleme, öne çıkan ödül, "Hazır" kartı nabız gibi parlar, biten görev mühürle damgalanır.
// Kural hesaplamaz; ilerleme ve ödüller çağıranın verdiği tablolardan okunur. Stiller css/gorevler.css.
import { lootChip, esc } from './ui-core.js';

const CHEST = (open) => `<svg viewBox="0 0 64 52" aria-hidden="true">
  <path d="M6 22 H58 V48 H6Z" fill="#7a4a22" stroke="#1a0f06" stroke-width="3"/><path d="M6 30 H58 M6 40 H58" stroke="#4a2a12" stroke-width="2"/>
  <path d="M12 22 V48 M52 22 V48" stroke="#c99a2e" stroke-width="4"/>
  ${open ? '<path d="M6 22 L10 4 H54 L58 22Z" fill="#8a5a2a" stroke="#1a0f06" stroke-width="3"/><path d="M14 20 Q32 2 50 20" fill="#ffe9a0" opacity=".85"/>'
    : '<path d="M6 22 Q6 6 32 6 Q58 6 58 22Z" fill="#8a5a2a" stroke="#1a0f06" stroke-width="3"/><path d="M12 21 Q12 9 32 9 Q52 9 52 21" fill="none" stroke="#c99a2e" stroke-width="3"/>'}
  <rect x="27" y="24" width="10" height="12" rx="2" fill="#e7c75a" stroke="#1a0f06" stroke-width="2"/></svg>`;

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
    return `<div class="period-row ${st}" data-quest="${esc(q.id)}">
      <span class="period-count">${n}/${q.need}</span>
      <div class="period-label"><b>${esc(q.name)}</b>${o.exempt?.(q) ? '<small class="mut">Bu dönem bonusu için gerekli değil</small>' : ''}</div>
      <div class="period-reward">${lootChip(q.reward)}</div>
      <div class="period-action">${ok ? '<span class="period-got">Alındı</span>' : can ? `<button class="btn green" data-a="${o.claim}" data-id="${q.id}">Ödülü al</button>` : o.go && !o.noGo?.(q) ? `<button class="btn blue" data-a="${o.go}" data-id="${q.id}">Git</button>` : `<span class="period-wait">${q.need - n} kaldı</span>`}</div>
      </div>`;
  };
  return `<div class="period-board">
    <div class="period-list">${o.extra || ''}${o.list.map(card).join('')}</div>
    <div class="period-summary ${ready ? 'ready' : ''}">
      <div><b>${esc(o.bonusName)} · ${finished}/${total}</b>
        <span>${o.needNote ? esc(o.needNote) + ' · ' : ''}${o.timer}</span></div>
      <div class="period-prizes">${o.bonus.map(lootChip).join(' ')}${o.bonusEk || ''}</div>
      <button class="period-chest" aria-label="${esc(o.bonusName)} · ${finished}/${total}" data-a="${o.bonusAct}" ${ready ? '' : 'disabled'} title="${esc(o.bonusName)}">
        ${CHEST(o.allGot)}${o.allGot ? 'Alındı' : ready ? 'Sandığı aç' : `${finished}/${total}`}</button>
    </div></div>`;
}
