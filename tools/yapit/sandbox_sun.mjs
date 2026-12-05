// Yapıt derlemesini Claude Artifact'a olabildiğince yakın koşulda sunan küçük doğrulama sunucusu (bağımlılıksız).
// Kullanım: node tools/yapit/sandbox_sun.mjs [yapit_cikti] [port=8881]
// Sayfalar:
//   /            → kabuk: oyun <iframe sandbox="allow-scripts allow-same-origin" src="/a/b/index.html"> içinde (alt yol: kök varsayımı kırılır)
//   /katı.html   → aynı kabuk, en katı depo durumu: iframe /k/a/b/index.html — sunucu index.html'in en başına localStorage/sessionStorage
//                  erişimini FIRLATAN bir betik enjekte eder (yapıt kendi güvenli sarmalayıcısıyla açılabilmeli)
// Kurallar (yalnız yapıt dosyalarına; kabuk sayfası serbest):
//   - Sıkı CSP başlığı (Artifact belgesi: kendi dosyaları + data:/blob:; satır içi betik/stil; dış ana makine yok; iç içe çerçeve yok)
//   - Query string'li istek → 404 (yapıt sorguya güvenmemeli) · /a/b/ ve /k/a/b/ dışındaki yollar → 404 (kök-mutlak yol yakalanır)
//   - sw.js yok; Service-Worker-Allowed verilmez. Range istekleri (ses akışı) desteklenir.
// Kayıt: her istek GUNLUK'te; GET /__gunluk JSON döndürür (test betiği 404/sorgu/kök yolu sayar).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ARAC = path.dirname(fileURLToPath(import.meta.url));
const KOK = path.resolve(process.argv[2] || path.join(ARAC, '../../yapit_cikti'));
const PORT = +(process.argv[3] || process.env.YAPIT_PORT || 8881);
export const CSP = ["default-src 'self' data: blob:", "script-src 'self' 'unsafe-inline' blob:", "style-src 'self' 'unsafe-inline' data: blob:",
  "img-src 'self' data: blob:", "media-src 'self' data: blob:", "font-src 'self' data:", "connect-src 'self' data: blob:", "frame-src 'none'",
  "worker-src 'self' blob:", "object-src 'none'", "base-uri 'self'"].join('; ');
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.mp4': 'audio/mp4', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.bin': 'application/octet-stream', '.glb': 'model/gltf-binary', '.txt': 'text/plain; charset=utf-8' };
const KATI = `<script>(function(){var f=function(){throw new DOMException("Depolama bu ortamda kapali (yapit katı deneme)","SecurityError")};` +
  `["localStorage","sessionStorage"].forEach(function(k){try{Object.defineProperty(window,k,{configurable:true,get:f})}catch(e){}});` +
  `try{Object.defineProperty(window,"indexedDB",{configurable:true,get:f})}catch(e){}})();</script>`;
const kabuk = (src, baslik) => `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${baslik}</title>
<style>html,body{margin:0;height:100%;background:#111}iframe{border:0;width:100%;height:100%;display:block}</style></head>
<body><iframe id="yapit" sandbox="allow-scripts allow-same-origin" allow="autoplay; fullscreen; clipboard-write" src="${src}"></iframe></body></html>`;
const GUNLUK = [];
const srv = http.createServer((q, s) => {
  const u = q.url; const kayit = { yol: u, durum: 0 }; GUNLUK.push(kayit); if (GUNLUK.length > 20000) GUNLUK.shift();
  const bitir = (d, h, b) => { kayit.durum = d; s.writeHead(d, h); s.end(b); };
  if (u === '/__gunluk') return bitir(200, { 'content-type': 'application/json' }, JSON.stringify(GUNLUK));
  if (u === '/__gunluk_sifirla') { GUNLUK.length = 0; return bitir(200, {}, 'ok'); }
  if (u === '/' || u === '/index.html') return bitir(200, { 'content-type': TUR['.html'] }, kabuk('/a/b/index.html', 'Yapıt benzetimi'));
  if (u === '/kati.html' || u === '/kat%C4%B1.html') return bitir(200, { 'content-type': TUR['.html'] }, kabuk('/k/a/b/index.html', 'Yapıt benzetimi (depo kapalı)'));
  const csp = { 'content-security-policy': CSP, 'x-content-type-options': 'nosniff', 'cache-control': 'no-cache' };
  if (u.includes('?')) { kayit.sorgu = true; return bitir(404, csp, 'query string yok'); }
  let m = u.match(/^\/(k\/)?a\/b\/(.*)$/); if (!m) { kayit.kok_disi = true; return bitir(404, csp, 'yapit alt yolunun disi'); }
  const kati = !!m[1]; let rel; try { rel = decodeURIComponent(m[2].split('#')[0]) || 'index.html'; } catch { return bitir(400, csp, 'kotu yol'); }
  const f = path.resolve(KOK, rel); if (!f.startsWith(KOK + path.sep)) return bitir(403, csp, 'yasak');
  let st; try { st = fs.statSync(f); } catch { return bitir(404, csp, 'yok'); } if (!st.isFile()) return bitir(404, csp, 'yok');
  const tur = TUR[path.extname(f).toLowerCase()] || 'application/octet-stream';
  if (rel === 'index.html' && kati) { const h = fs.readFileSync(f, 'utf8'); const i = h.indexOf('>', h.indexOf('<meta charset')) + 1; return bitir(200, { ...csp, 'content-type': tur }, h.slice(0, i) + KATI + h.slice(i)); }
  const r = q.headers.range && q.headers.range.match(/bytes=(\d*)-(\d*)/);
  if (r) { const bas = r[1] ? +r[1] : st.size - +r[2], son = r[1] && r[2] ? +r[2] : st.size - 1;
    if (bas >= st.size) return bitir(416, { ...csp, 'content-range': `bytes */${st.size}` }, '');
    kayit.durum = 206; s.writeHead(206, { ...csp, 'content-type': tur, 'accept-ranges': 'bytes', 'content-range': `bytes ${bas}-${son}/${st.size}`, 'content-length': son - bas + 1 }); return fs.createReadStream(f, { start: bas, end: son }).pipe(s); }
  kayit.durum = 200; s.writeHead(200, { ...csp, 'content-type': tur, 'accept-ranges': 'bytes', 'content-length': st.size }); fs.createReadStream(f).pipe(s);
});
srv.listen(PORT, '127.0.0.1', () => console.log(JSON.stringify({ sandbox: `http://127.0.0.1:${PORT}/`, kati: `http://127.0.0.1:${PORT}/kati.html`, kok: KOK })));
