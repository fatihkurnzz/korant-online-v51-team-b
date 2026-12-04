// KORANT ONLINE — V51 Neon UI/A11y görünüm katmanı (oyun mekaniklerine ve Opus rotalarına dokunmaz).
// Fable birleşimi: ortam VFX katmanı alınmadı (gerçek DOM'da doğrulanmadı); ARIA diyalog/sekme kancaları korunur.
const COMPACT_SCREENS = new Set(['gorev', 'posta', 'sohbet', 'halvor', 'promosyon', 'bildirimler', 'duyurular']);

function applyA11y(root) {
  if (!root) return;
  const win = root.querySelector('#win');
  if (win) {
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    const h2 = win.querySelector('header h2');
    if (h2 && h2.textContent.trim()) win.setAttribute('aria-label', h2.textContent.trim());
    const closeBtn = win.querySelector('.x:not(.bk)');
    if (closeBtn && !closeBtn.getAttribute('aria-label')) closeBtn.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Close' : 'Kapat');
    const backBtn = win.querySelector('.x.bk');
    if (backBtn && !backBtn.getAttribute('aria-label')) backBtn.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Back' : 'Geri');
    const tabs = win.querySelector('.tabs');
    if (tabs) {
      tabs.setAttribute('role', 'tablist');
      for (const b of tabs.querySelectorAll('button')) {
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', b.classList.contains('on') ? 'true' : 'false');
      }
    }
  }
}

export function setActiveScreen(screenKey) {
  const win = document.getElementById('win');
  if (!win) return;
  win.dataset.screen = screenKey || '';
  win.dataset.compact = COMPACT_SCREENS.has(screenKey) ? 'true' : 'false';
  applyA11y(document);
}

export function initNeonUi() {
  let p35Off = false;
  try { p35Off = localStorage.getItem('dd_p35') === '0' || /[?&]p35=0/.test(location.search); } catch {}
  if (!p35Off) document.documentElement.classList.add('p35');
  else document.documentElement.classList.remove('p35');
  applyA11y(document);
  const mo = new MutationObserver(() => { applyA11y(document); });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-faction'] });
  const win = document.getElementById('win');
  if (win) mo.observe(win, { childList: true, subtree: true });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initNeonUi);
  else initNeonUi();
  window.KORANT_NEON_UI = { setActiveScreen, applyA11y };
}
