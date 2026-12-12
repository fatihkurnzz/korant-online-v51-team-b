// Ses döngüsü ve biçim testi (Playwright Chromium). Dinleme değildir: tarayıcının kendi çözücüsüyle sayısal ölçüm.
// Kullanım: NODE_PATH=… node test/tarayici/ses_dongu.js <çıktı.json> [müzik sayısı] [oyun-son]
// Kendi küçük sunucusunu açar (Range destekli; python http.server Range vermez, akışta süre/atlama ölçülemez). PORT (varsayılan 8775).
// Ölçer:
//  1) decodeAudioData: 22 ortam döngüsü + 4 kısa müzik + 3 sprite, .ogg ve .m4a — çözülür mü, örnek sayısı (48 kHz bağlam),
//     iki biçimin farkı, döngü dikişindeki örnek sıçraması (AudioBufferSourceNode loop=true tamponun tamamını döndürür)
//  2) HTMLMediaElement loop=true (müzik akışı, audio.js mediaPlay): parçanın son 1,2 sn'sinden başlatılıp
//     MediaElementSource → ScriptProcessor ile 3 sn kaydedilir; dönüş anındaki en uzun sessiz aralık (|x| < 1e-4) ölçülür.
const { chromium } = require('playwright'); const fs = require('fs');
const [, , out = 'ses_dongu.json', nMuz = '14', kokDiz = require('path').join(__dirname, '../../oyun-son')] = process.argv;
const http = require('http'), path = require('path');
const TUR = { '.js': 'text/javascript', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.html': 'text/html', '.json': 'application/json' };
const sunucu = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(kokDiz, u.endsWith('/') ? u + 'index.html' : u);
  if (!f.startsWith(path.resolve(kokDiz)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(u.endsWith('/') ? 200 : 404, { 'content-type': 'text/html' }); return r.end('<!doctype html><title>s</title>'); }
  const n = fs.statSync(f).size, m = /bytes=(\d*)-(\d*)/.exec(q.headers.range || ''), h = { 'content-type': TUR[path.extname(f)] || 'application/octet-stream', 'accept-ranges': 'bytes', 'access-control-allow-origin': '*' };
  if (m) { const a = m[1] ? +m[1] : n - +m[2], b = m[1] && m[2] ? +m[2] : n - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${n}`, 'content-length': b - a + 1 }); fs.createReadStream(f, { start: a, end: b }).pipe(r); }
  else { r.writeHead(200, { ...h, 'content-length': n }); fs.createReadStream(f).pipe(r); }
});
(async () => {
  await new Promise(r => sunucu.listen(+(process.env.PORT || 8775), r));
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await (await b.newContext()).newPage(); const err = [];
  p.on('pageerror', e => err.push(e.message.slice(0, 200)));
  const kok = 'http://localhost:' + (process.env.PORT || 8775);
  await p.goto(kok + '/audio/v51/');
  const harita = await p.evaluate(async () => { const H = await import('/js/ses-v51-harita.js'); return { AMB: H.AMB, MUZIK: H.MUZIK }; });
  const R = { ua: await p.evaluate(() => navigator.userAgent), canPlay: await p.evaluate(() => { const a = new Audio(); return { opus: a.canPlayType('audio/ogg; codecs=opus'), aac: a.canPlayType('audio/mp4; codecs="mp4a.40.2"') }; }) };
  // 1) Çözme
  const dosyalar = [...Object.keys(harita.AMB).map(i => 'amb/' + i), ...Object.keys(harita.MUZIK).filter(i => /^s0/.test(i)).map(i => 'muzik/' + i), 'sfx', 'npc-elentha', 'npc-kragmir'];
  R.coz = await p.evaluate(async L => {
    const ac = new OfflineAudioContext(2, 48000, 48000), o = {}, A = await import('/js/audio.js');
    for (const f of L) for (const x of ['.ogg', '.m4a']) {
      try {
        const ab = await (await fetch('/audio/v51/' + f + x)).arrayBuffer(); const buf = await ac.decodeAudioData(ab);
        let srm = 0, yerel = [];
        for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); srm = Math.max(srm, Math.abs(d[0] - d[d.length - 1])); for (let i = d.length - 2400; i < d.length - 1; i++) yerel.push(Math.abs(d[i + 1] - d[i])); }
        yerel.sort((a, b) => a - b);
        o[f + x] = { n: buf.length, ch: buf.numberOfChannels, sure: +(buf.length / 48000).toFixed(4), dikis_sicrama: +srm.toFixed(5), yerel_p99: +yerel[Math.floor(yerel.length * 0.99)].toFixed(5) };
        if (f.startsWith('amb/')) { // motorun döngü dikişi yumuşatması (audio.js dikisYumusat) tarayıcının çözdüğü tamponda
          const chs = Array.from({ length: buf.numberOfChannels }, (_, c) => buf.getChannelData(c)), ls = A.dikisYumusat(chs, buf.sampleRate), K = Math.round(ls * buf.sampleRate);
          o[f + x].yumusak_sicrama = +Math.max(...chs.map(d => Math.abs(d[K] - d[d.length - 1]))).toFixed(5); o[f + x].loopStart = +ls.toFixed(4);
        }
      } catch (e) { o[f + x] = { hata: String(e && e.message || e).slice(0, 120) }; }
    }
    return o;
  }, dosyalar);
  // 2) Akış döngüsü (müzik)
  const muz = Object.keys(harita.MUZIK).filter(i => /^m\d/.test(i)).slice(0, +nMuz);
  R.akis = {};
  for (const id of muz) for (const x of ['.ogg', '.m4a']) {
    R.akis[id + x] = await p.evaluate(async ([url]) => {
      const ac = new AudioContext({ sampleRate: 48000 }); await ac.resume();
      const el = new Audio(); el.crossOrigin = 'anonymous'; el.src = url; el.loop = true; el.preload = 'auto';
      const ok = await new Promise(r => { let son = Date.now(); const iz = setInterval(() => { if (Date.now() - son > 20000) { clearInterval(iz); r(false); } }, 1000); const bit = v => { clearInterval(iz); r(v); }; el.onprogress = el.onloadedmetadata = el.onloadeddata = () => { son = Date.now(); }; el.oncanplaythrough = () => bit(true); el.onerror = () => bit(false); }); // ilerleme tabanlı: 20 sn indirme/çözme olayı yoksa kaldı (DUZELTME.md)
      if (!ok) { ac.close(); return { hata: 'yüklenemedi/çözülemedi' }; }
      const src = ac.createMediaElementSource(el), sp = ac.createScriptProcessor(1024, 2, 2), g = ac.createGain(); g.gain.value = 0;
      const kay = []; let bas = null; sp.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0); kay.push(Float32Array.from(d)); };
      src.connect(sp); sp.connect(g); g.connect(ac.destination);
      const dur = el.duration; el.currentTime = Math.max(0, dur - 1.2); await new Promise(r => { el.onseeked = r; setTimeout(r, 2000); });
      await el.play(); bas = performance.now();
      let dondu = null; const iz = setInterval(() => { if (dondu === null && el.currentTime < 1) dondu = (performance.now() - bas) / 1000; }, 10);
      await new Promise(r => setTimeout(r, 3000)); clearInterval(iz); el.pause(); ac.close();
      const x = new Float32Array(kay.reduce((t, a) => t + a.length, 0)); let o = 0; for (const a of kay) { x.set(a, o); o += a.length; }
      // ilk sesli örnekten sonra en uzun sessiz koşu
      let i0 = x.findIndex(v => Math.abs(v) > 1e-3), en = 0, enAt = -1, run = 0;
      for (let i = Math.max(0, i0); i < x.length; i++) { if (Math.abs(x[i]) < 1e-4) { run++; if (run > en) { en = run; enAt = i - run + 1; } } else run = 0; }
      return { sure: +dur.toFixed(3), kayit_ornek: x.length, ilk_ses: i0, en_uzun_sessiz_ms: +(en / 48).toFixed(1), sessiz_konum_sn: enAt >= 0 ? +(enAt / 48000).toFixed(3) : null, donus_gercek_sn: dondu };
    }, [kok + '/audio/v51/muzik/' + id + x]);
    console.log(id + x, JSON.stringify(R.akis[id + x]));
  }
  R.err = err;
  fs.writeFileSync(out, JSON.stringify(R, null, 1));
  const cozHata = Object.entries(R.coz).filter(([, v]) => v.hata).map(([k]) => k);
  const dikisKotu = Object.entries(R.coz).filter(([k, v]) => k.startsWith('amb/') && !(v.yumusak_sicrama <= v.yerel_p99 * 1.5)).map(([k]) => k);
  // akış döngüsündeki boşluk (HTMLMediaElement loop) bilinen açık bulgudur (SES_DENETIMI.md): ölçülür, başarısızlık sayılmaz
  console.log(JSON.stringify({ canPlay: R.canPlay, cozHata, dikisKotu, err, akisBosluk_ms: Object.fromEntries(Object.entries(R.akis).map(([k, v]) => [k, v.en_uzun_sessiz_ms])) }));
  await b.close(); sunucu.close();
  process.exit(cozHata.length || dikisKotu.length || err.length ? 1 : 0);
})();
