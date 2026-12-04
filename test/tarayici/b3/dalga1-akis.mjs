import { measure, observeResult } from './dalga1-olcum.mjs';
import progress from '../ilerleme.js';

const bag = '#win .ivbag';
const anvil = '#win #anv';
const result = '#modal .p25bres';
const close = '#win header .x[data-a="closeWin"]';
const bagOpen = 'button[data-a="bag"]:visible';
const action = (name, root = '') => `${root} [data-a="${name}"]:visible`.trim();
const save = page => page.evaluate(() => JSON.parse(localStorage.getItem('dd_local_world_v2')).dump.players[0].state);

export function ui(page, tracker, evidence, identity) {
  const check = (name, ok, actual) => evidence.checks.push({ name, ok: !!ok, actual });
  // Explicit UI transitions use a per-step actionability watcher. Combat uses the engine progress watcher below.
  const wait = async (s, state = 'visible') => page.locator(s).first().waitFor({ state, timeout: 12000 });
  const tap = async s => {
    evidence.steps.push(s);
    let latest = null;
    const modalTarget = s.includes('#modal') || s.includes('.p25bres');
    const next = await progress.bekle({
      ad: 'touch ' + s, aralikMs: 120,
      kosul: async () => {
        latest = await page.locator(s).evaluateAll((nodes, modalTarget) => {
          const e = nodes[0];
          if (!e) return 'absent';
          if (modalTarget && performance.now() - (window.__b3ModalOpened || 0) < 410) return 'modal guard';
          if (e.disabled) return 'disabled';
          const point = () => {
            const r = e.getBoundingClientRect();
            return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 };
          };
          let p = point();
          if (!e.contains(document.elementFromPoint(p.x, p.y))) {
            e.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
            p = point();
          }
          const hit = document.elementFromPoint(p.x, p.y);
          return e.contains(hit) ? p : `occluded at ${Math.round(p.x)},${Math.round(p.y)} by ${hit?.outerHTML.slice(0, 120) || 'viewport'}`;
        }, modalTarget);
        return typeof latest === 'object' && latest;
      },
      sinyaller: { hedef: { oku: () => JSON.stringify(latest), esikSn: 30 } },
      kanit: tracker.ekran,
    });
    if (!next.tamam) {
      evidence.touchFailure = next;
      throw new Error(next.hukum);
    }
    await page.touchscreen.tap(next.deger.x, next.deger.y);
  };
  const screenshot = async name => evidence.capture(name, await page.screenshot({ timeout: 12000 }));
  const inspect = async (name, options) => {
    const data = await page.evaluate(measure, options);
    evidence.dom[name] = data;
    check(name + '/root', data.found && data.faction === identity.faction && data.language === identity.language
      && data.viewport.join() === identity.viewport.join(),
    { found: data.found, faction: data.faction, language: data.language, viewport: data.viewport });
    for (const selector of options.targets) {
      const rows = data.targets.filter(r => r.selector === selector);
      check(name + '/touch/' + selector, rows.length && rows.every(r => r.css.every(px => px >= 44)
        && r.clip <= 0.5 && (r.disabled || r.receivesTouch)), rows);
    }
    for (const selector of options.requiredText ?? options.text) {
      const rows = data.fields.filter(r => r.selector === selector);
      check(name + '/field/' + selector, rows.length && rows.every(r => r.text.length && r.clip <= 0.5), rows);
    }
    check(name + '/overlap', !data.overlap.length, data.overlap);
    if (identity.language === 'en') {
      const translated = data.text.replace(/Akçe|Yakut|Başbuğ\p{L}*|Otağ\p{L}*|Elentha|Kragmir|Vahran|Demirdiş|Tepegöz|Türkçe|Dağ Salonları|Ak Kuleleri|Ak Kuleler|Yerkıran|Ovası|Kül Geçidi|Kızıl Bahar Meydanı|Sisli Çukur|Yalın|Onbaşı|Çavuş|Yüzbaşı|Binbaşı|Yashka|Ugrath|Edran|Volgar|Marven|Korant|Ares|Kağan|Hatun|Thrak|Ardanver/giu, '');
      check(name + '/mixed-language', !/[çğıöşüÇĞİÖŞÜ]/.test(translated),
        translated.split('\n').filter(line => /[çğıöşüÇĞİÖŞÜ]/.test(line)));
    }
    check(name + '/images', data.images.every(i => i.complete && i.width > 0), data.images);
    await screenshot(name);
    return data;
  };
  const text = async (selector, tr, en) => {
    const got = (await page.locator(selector).first().innerText({ timeout: 12000 })).trim();
    const expected = identity.language === 'tr' ? tr : en;
    check('language/' + selector, expected.test(got), got);
  };
  async function enter(origin, fixture, rollback) {
    await page.addInitScript(({ save, language, rollback }) => {
      localStorage.setItem('dd_local_world_v2', JSON.stringify(save));
      localStorage.setItem('dd_lang', language);
      localStorage.setItem('dd_speed', '3');
      localStorage.setItem('dd_oto', '1');
      localStorage.setItem('dd_oto_intro', '1');
      const watchModal = () => {
        const modal = document.getElementById('modal');
        if (modal) new MutationObserver(() => {
          if (!modal.hidden) window.__b3ModalOpened = performance.now();
        }).observe(modal, { attributes: true, attributeFilter: ['hidden'] });
      };
      addEventListener('DOMContentLoaded', watchModal, { once: true });
      if (rollback === 'storage') localStorage.setItem('dd_p35', '0');
    }, { save: fixture.save, language: identity.language, rollback });
    await page.goto(`${origin}/?lang=${identity.language}${rollback === 'query' ? '&p35=0' : ''}`,
      { waitUntil: 'domcontentloaded', timeout: 30000 });
    await wait('.ld-go:visible, .sv-go:visible, #tkenter:visible');
    if (await page.locator('.ld-go').isVisible()) await tap('.ld-go');
    await wait('.sv-go:visible, #tkenter:visible');
    if (await page.locator('.sv-go').isVisible()) await tap('.sv-go');
    await tap('#tkenter');
    await wait(bagOpen);
    check('p35', await page.locator('html').evaluate(e => e.classList.contains('p35')) === !rollback, rollback);
    if (await page.locator('#modal:not([hidden]) [data-a="closeModal"]').first().isVisible()) await tap('#modal [data-a="closeModal"]');
  }
  async function pickBag(itemId) {
    await tap(bagOpen);
    await wait(bag);
    await tap(`${bag} [data-a="bagPick"][data-id="${itemId}"]`);
  }
  async function bagFlow(itemId) {
    await pickBag(itemId);
    await wait('#win .ivinfo .cmpl');
    const head = '#win .ivinfo .ivhead .grow';
    const comparison = '#win .ivinfo .cmpl';
    const bagMeasures = { root: bag, targets: [close], notices: ['.p33-serit'], obstacles: ['#win .ivacts'] };
    await inspect('bag', { ...bagMeasures, text: [head] });
    await page.locator(comparison).scrollIntoViewIfNeeded({ timeout: 12000 });
    await inspect('bag-comparison', { ...bagMeasures, text: [comparison] });
    await text('#win header', /Çanta/, /Bag|Inventory/i);
    await tap(close);
    await wait(bag, 'hidden');
    await pickBag(itemId);
    await tap('#win [data-a="bagGo"][data-to="party"]:visible');
    await tap(`#win [data-a="kxPick"][data-id="${itemId}"]`);
    await inspect('equip', { root: '#modal .kxcard', targets: ['#modal [data-a="kxEquip"]'],
      text: ['#modal .ivhead', '#modal .cmpl'], requiredText: [], notices: ['.p33-serit'] });
    await text('#modal [data-a="kxEquip"]', /^Kuşan$/, /^Equip$/i);
    await tap(action('kxEquip', '#modal'));
    await page.waitForFunction(id => Object.values(JSON.parse(localStorage.getItem('dd_local_world_v2'))
      .dump.players[0].state.heroes.h0.eq).includes(id), itemId, { timeout: 12000 });
    check('equip/persisted', Object.values((await save(page)).heroes.h0.eq).includes(itemId));
  }
  async function anvilFlow(itemId) {
    await pickBag(itemId);
    await tap(`${bag} [data-a="bagGo"][data-to="anvil"]`);
    await wait(`${anvil} .orsok`);
    const data = await inspect('anvil', { root: '#win .ors-l', targets: [close, `${anvil} .ors-btns button`, `${anvil} button.ors-c`],
      text: [`${anvil} .ors-line`, `${anvil} .ors-cost`, `${anvil} .arisk`], notices: ['.p33-serit'], exclusive: true });
    check('anvil/no-scroll', data.scroll?.[0] === 0 && data.scroll[1] <= data.scroll[2] + 1, data.scroll);
    await text(`${anvil} .orsok`, /Başarı/, /Success/i);
    await text(`${anvil} [data-a="upPrev"]`, /Önizleme/, /Preview/i);
    await tap(action('upPrev', anvil));
    await wait('#modal:not([hidden]) h2');
    await text('#modal h2', /Önizleme/, /Preview/i);
    await screenshot('preview');
    await tap(action('closeModal', '#modal'));
    const before = await save(page);
    await tap(action('upgrade', anvil));
    await wait(`${anvil} .ares`);
    const after = await save(page);
    check('anvil/paid', before.akce > after.akce && before.stones[0] > after.stones[0],
      { akce: [before.akce, after.akce], stone: [before.stones[0], after.stones[0]] });
    check('anvil/settled', after.stats.upOk + after.stats.upFail === before.stats.upOk + before.stats.upFail + 1,
      { before: before.stats, after: after.stats, item: after.items.find(i => i.id === itemId) });
    await screenshot('upgrade');
  }
  async function battleFlow(win, follow, itemId) {
    const stage = win ? '1-1' : '1-25';
    await tap(action('savas'));
    await tap(action('svGo', '#modal'));
    await tap(`[data-a="stage"][data-id="${stage}"]:visible`);
    await page.evaluate(observeResult);
    const before = await save(page);
    await tap(action('vsStart'));
    const progressResult = await progress.bekle({
      ad: stage, aralikMs: 150,
      kosul: () => page.locator(result).isVisible(),
      sinyaller: {
        kare: { oku: tracker.kare, esikSn: 30 },
        savas: { oku: () => page.evaluate(() => ['#bwho', '#bwave', '#btitle'].map(
          s => document.querySelector(s)?.textContent || '').join('|')), esikSn: 60 },
      },
      kanit: tracker.ekran,
    });
    evidence.battle = progressResult;
    if (!progressResult.tamam) throw new Error(progressResult.hukum);
    const winner = await page.locator(result + '.zafer').count() > 0;
    check('battle/outcome', win === winner, { expected: win, actual: winner, stage });
    await text(result + ' .p25r-t', win ? /Zafer/i : /yen[İi]lg[İi]/iu, win ? /Victory/i : /Defeat/i);
    await inspect(win ? 'victory' : 'defeat', { root: result,
      targets: [result + ' [data-a="repLog"]', result + (win ? ' .mbtns [data-a="next"]' : ' .mbtns [data-a="hub"]')],
      text: [result + ' .p25r-t', result + ' .p25r-card'], notices: ['.p33-serit'], exclusive: true });
    const after = await save(page);
    check('battle/persisted', after.stats.battles === before.stats.battles + 1 && after.battle === null
      && after.stats.wins === before.stats.wins + Number(win), { before: before.stats, after: after.stats, stage });
    check('battle/loot-and-stars', win ? after.stages[stage] > 0 && after.akce > before.akce
      && await page.locator(result + ' .p25r-yil .on').count() === after.stages[stage]
      : !after.stages[stage] && after.items.length === before.items.length && await page.locator(result + ' .p25r-yil').count() === 0,
    { stars: after.stages[stage], coin: [before.akce, after.akce], inventory: [before.items, after.items] });
    if (win) {
      await wait('.p33-serit.basarim.savas-altta');
      await screenshot('achievement');
    }
    if (follow === 'continue') {
      check('achievement/next-live', await page.locator('.p33-serit.basarim').first().isVisible());
      await tap(action('next', result + ' .mbtns'));
      await wait(result, 'hidden');
      await wait('#battleUI:not([hidden])');
      check('achievement/next-started-battle', true);
    } else if (follow === 'bag') {
      await tap(action('hub', result + ' .mbtns'));
      await wait(result, 'hidden');
      await pickBag(itemId);
      const notice = '.p33-serit.basarim';
      await wait(notice);
      await inspect('bag-notice', {
        root: bag, targets: [close],
        text: ['#win header h2', '#win .ivinfo .ivhead .grow'],
        notices: [notice], obstacles: ['#win .ivacts'],
      });
    } else {
      if (win) check('achievement/report-live', await page.locator('.p33-serit.basarim').first().isVisible());
      await tap(action('repLog', result));
      await wait('#modal .dokum');
      await screenshot('report');
      await tap(action('repBack', '#modal'));
      await tap(action('hub', result + ' .mbtns'));
      await wait(result, 'hidden');
    }
    if (win) {
      const samples = await page.evaluate(() => window.__b3Frames);
      evidence.animation = samples;
      check('achievement/geometry', samples.length > 1 && samples.every(s => s.buttons.length === 2
        && s.buttons.every(b => b.area === 0 && b.receivesTouch)), samples.length);
    }
  }
  async function rollbackFlow() {
    await tap(bagOpen);
    await wait(bag);
    await screenshot('rollback');
    await tap(close);
    await wait(bag, 'hidden');
    check('rollback/bag-open-close', true);
  }
  return { enter, bagFlow, anvilFlow, battleFlow, rollbackFlow, screenshot, check };
}
