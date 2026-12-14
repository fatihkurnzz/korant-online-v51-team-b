// Tek dünya. Yükleme, giriş ve hata denetimleri müziği ve sahneyi kesmeden aynı yüzeyde kalır.
import { LOCAL, hasToken } from './api-temel.js'; // api.js'in tamamı değil: açılış ekranı oyunun geri kalanını beklemesin (PERFORMANS.md)
import { SERVER } from '../shared/content.js';
import { v15GirisYukle } from './p35-v15-giris.js';

const SERVER_ID = 'ares';
const MIN_LOADING_MS = 3000;
const KEY = 'dd_server';
const g2 = () => document.documentElement.classList.contains('giris2');
const YAPIT = () => window.__KORANT_YAPIT || null;
export function serverName() { return SERVER.name; }

/** Giriş eylemi beklerken gerçek hata ve tekrar deneme denetimleri bağlı kalır. */
export async function showStart() {
  const L = document.getElementById('loading'), foot = L?.querySelector('.ld-foot');
  if (!foot) return;
  // hata olursa reddedilir → index.html yükleme hatası + "Tekrar yükle". İnince yükleme ekranı görseli de istenebilir (html.ld-bekle, p27-acilis.css)
  const gorsel = import('./p23-acilis-png.js').then(m => { const PNG = m.SUNUCU; document.documentElement.classList.remove('ld-bekle'); if (PNG?.logo) document.documentElement.style.setProperty('--sv-logo', `url(data:image/webp;base64,${PNG.logo})`); v15GirisYukle(); }); // B3 T7 (G4): --sv-logo kökte de (Karakter Seçme taçlı logo, b3-g4.css)
  // en az 3 sn kuralı: yükleme ekranının ilk boyandığı andan (index.html DDLoad.shownAt) sayılır; +50 ms kare payı
  const shown = window.DDLoad?.shownAt ?? 0;
  await new Promise(r => setTimeout(r, Math.max(0, MIN_LOADING_MS + 50 - (performance.now() - shown))));
  await gorsel;
  // Kullanıcı kararı (10.12.2026): yükleme bitince ekran AYNI açılış görseliyle kalır; sunucuyla ilgili hiçbir öğe gösterilmez, yalnız "Oyuna gir" düğmesi.
  L.classList.add(g2() ? 'basla' : 'ready');
  const modern = g2();
  const enter = document.createElement('button');
  enter.type = 'button';
  enter.className = modern ? 'sv-go' : 'ld-go';
  const caption = document.createElement('span');
  caption.textContent = modern || LOCAL || hasToken() ? 'Oyuna gir' : 'Giriş yap';
  enter.append(caption);
  const note = document.createElement('div');
  note.className = 'ld-note';
  note.setAttribute('role', 'status');
  if (!modern) note.textContent = YAPIT()?.sunucuNotu?.() || '';
  foot.append(enter, note);
  const extra = YAPIT()?.satir?.();
  if (extra) foot.insertAdjacentHTML('beforeend', extra);
  return new Promise(resolve => {
    enter.onclick = () => {
      if (enter.disabled) return;
      enter.disabled = true;
      enter.setAttribute('aria-busy', 'true');
      caption.textContent = 'Yükleniyor...';
      try { localStorage.setItem(KEY, SERVER_ID); } catch {}
      resolve(SERVER_ID);
    };
  });
}
export function startNote(t) { const n = document.querySelector('#loading .ld-note'); if (n) n.textContent = t; }
