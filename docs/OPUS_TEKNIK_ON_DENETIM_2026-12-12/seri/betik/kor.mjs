// SRI (3): DD_KOR varsayılanı kör mü; istemci zayıf kipi seçebilir mi? — gerçek HTTP. kor seçeneği VERİLMEZ (varsayılan yol).
//   cd sunucu && env -u DD_KOR node ../_opus_denetim/betik/kor.mjs   |   DD_KOR=0 node ../_opus_denetim/betik/kor.mjs (karşılaştırma)
import { kur, saat } from '../../test/sunucu/guvenlik-yardim.mjs';
import { setupOf } from '../../oyun-son/shared/modes.js';
import { autoPlay } from '../../oyun-son/shared/battle.js';
const K = await kur({ srv: { proxy: true } });
const not = (k, v) => console.log(k, JSON.stringify(v));
const hz = p => { p.lvl = 40; p.energy = 999; p.tut = p.tut || {}; p.tut.end = 'skip'; p.createdAt = saat.T - 30 * 86400000; };
try {
  not('env_DD_KOR', process.env.DD_KOR ?? '(tanımsız)');
  const P = await K.oyuncu('korvars', { yama: hz }); const sonuc = {};
  for (const [ad, args, hdr, yol] of [['duz', {}, {}, '/api/act'], ['arg_kor0', { kor: 0 }, {}, '/api/act'], ['arg_korfalse_dev', { kor: false, dev: true, guard: false }, {}, '/api/act'], ['baslik', {}, { 'X-DD-Kor': '0', 'X-DD-Dev': '1' }, '/api/act'], ['sorgu', {}, {}, '/api/act?kor=0&dd_kor=0']]) {
    const r = await K.call(yol, { type: 'battle.start', mode: 'stage', stage: '1-1', ...args }, P.tok, { ...P.hdr, ...hdr });
    const b = r.j.result?.battle; const st = r.j.state?.battle;
    // istemci kendi (kazanan) listesini gönderir: kör kipte yok sayılmalı
    let fin = null;
    if (b) { const acts = []; const res = autoPlay(setupOf(b)); saat.T += 120000; const f = await P.act('battle.finish', { id: b.id, actions: res.actions || acts }); fin = f.j.ok ? 'ok(winner=' + f.j.result?.win + ')' : f.j.code; }
    sonuc[ad] = { status: r.status, code: r.j.code, b_kor: b?.kor, state_kor: st?.kor, acts_dizi: Array.isArray(b?.acts), nz_dizi: Array.isArray(b?.nz), istemci_listesiyle_finish: fin };
  }
  // battle.act zayıf kipte (b.kor yok) çalışmaz; kör kipte çalışır
  not('3_kor_varsayilan', sonuc);
} catch (e) { console.error('HATA', e); process.exitCode = 1; }
finally { await K.close(); }
