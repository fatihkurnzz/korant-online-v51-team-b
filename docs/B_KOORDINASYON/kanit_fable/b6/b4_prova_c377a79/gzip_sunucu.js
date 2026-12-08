// Yalnız B4 karşılaştırma varyantı: python http.server ile aynı başlıklar (Last-Modified, Cache-Control yok) + metin türlerinde gzip -6.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const [, , KOK, PORT = '8791'] = process.argv;
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.bin': 'application/octet-stream', '.glb': 'model/gltf-binary' };
const METIN = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg']); const onb = new Map();
http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0].split('#')[0]); if (u.endsWith('/')) u += 'index.html';
  const f = path.join(KOK, path.normalize(u)); if (!f.startsWith(KOK)) { r.writeHead(403); return r.end(); }
  fs.stat(f, (e, s) => {
    if (e || !s.isFile()) { r.writeHead(404); return r.end(); }
    const x = path.extname(f).toLowerCase(), h = { 'Content-Type': TUR[x] || 'application/octet-stream', 'Last-Modified': s.mtime.toUTCString() };
    if (q.headers['if-modified-since'] && new Date(q.headers['if-modified-since']) >= new Date(s.mtime.toUTCString())) { r.writeHead(304, h); return r.end(); }
    if (METIN.has(x) && /gzip/.test(q.headers['accept-encoding'] || '')) {
      let g = onb.get(f); if (!g) { g = zlib.gzipSync(fs.readFileSync(f), { level: 6 }); onb.set(f, g); }
      r.writeHead(200, { ...h, 'Content-Encoding': 'gzip', 'Content-Length': g.length, Vary: 'Accept-Encoding' }); return r.end(g);
    }
    r.writeHead(200, { ...h, 'Content-Length': s.size }); fs.createReadStream(f).pipe(r);
  });
}).listen(+PORT, '127.0.0.1');
