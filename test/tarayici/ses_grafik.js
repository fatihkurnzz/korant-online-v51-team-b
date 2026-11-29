// Ses grafiği bağlantı testi (Playwright): 5. kanal, seslendirme kısması ve iç mekân süzgeci GERÇEKTEN zincirde mi?
// Kullanım: python3 -m http.server 8765 -d oyun-son & ; node test/tarayici/ses_grafik.js [çıktı.json]
// Not: bu bir bağlantı (wiring) testidir; dinleme kabulü değildir.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const p = await (await b.newContext({ viewport: { width: 880, height: 406 } })).newPage();
  const err = []; p.on('pageerror', e => err.push(e.message.slice(0, 200)));
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/'); await p.waitForTimeout(2500);
  await p.mouse.click(440, 200); await p.waitForTimeout(800); // ses bağlamı ilk dokunuşla açılır
  const r = await p.evaluate(async () => {
    const A = await import('/js/audio.js'); const bekle = ms => new Promise(r => setTimeout(r, ms));
    await A.initAudio?.(); try { await A.unlock?.(); } catch { }
    await bekle(400);
    const o = { kanallar: A.BUS_KEYS, varsayilan: A.AUDIO_DEFAULTS.vol.voice, p0: A.audioProbe() };
    if (!o.p0) return o;
    A.setVoiceDuck(true); await bekle(600); o.kisik = A.audioProbe();
    A.setVoiceDuck(false); await bekle(1500); o.acik = A.audioProbe();
    A.setIndoorAudio(true); await bekle(1500); o.icerde = A.audioProbe();
    A.setIndoorAudio(false); await bekle(1500); o.disarida = A.audioProbe();
    return o;
  });
  const yakin = (a, b, t = 0.03) => Math.abs(a - b) <= t; const s = [];
  const t = (ok, ad) => s.push({ ad, ok: !!ok });
  t(r.kanallar.includes('voice') && r.kanallar.length === 5, '5 kanal (voice dahil)');
  t(r.p0 && r.p0.icmZincirde, 'iç mekân süzgeci grafikte');
  if (r.p0) {
    t(yakin(r.kisik.bus.music / r.p0.bus.music, 0.501, 0.05), 'kısma: müzik ≈ −6 dB'); t(yakin(r.kisik.bus.amb / r.p0.bus.amb, 0.631, 0.05), 'kısma: ortam ≈ −4 dB');
    t(yakin(r.kisik.bus.ui, r.p0.bus.ui) && yakin(r.kisik.bus.voice, r.p0.bus.voice), 'kısma: arayüz ve seslendirme etkilenmez');
    t(yakin(r.acik.bus.music, r.p0.bus.music) && yakin(r.acik.bus.amb, r.p0.bus.amb), 'kısma bırakılınca kazanç geri döner');
    t(r.icerde.icmHz < 2600 && r.icerde.icmHz > 2000, 'iç mekân: kesim ≈ 2,2 kHz (' + Math.round(r.icerde.icmHz) + ')'); t(r.disarida.icmHz > 18000, 'dışarıda süzgeç açık (' + Math.round(r.disarida.icmHz) + ')');
  }
  t(!err.length, 'JS hatası yok ' + err.join(' | '));
  const out = { sonuc: s, gecti: s.filter(x => x.ok).length, kaldi: s.filter(x => !x.ok).length, ham: r };
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ gecti: out.gecti, kaldi: out.kaldi, kalan: s.filter(x => !x.ok) }));
  await b.close(); process.exit(out.kaldi ? 1 : 0);
})();
