// Rehber "Keşif ve Hızlı Av" + günlük toplu ödül token önizlemesi + gerçek ödül alma → Avantajlar "Token: 1" (TR/EN, 880×406)
const { gir } = require('/home/user/korant-online-v51-team-b/tools/hud11/gir.js'); const fs = require('fs');
const dil = process.argv[2] || 'tr', out = process.argv[3];
(async () => {
  const { b, p, err } = await gir({ race: 'sancak', W: 880, H: 406, dpr: 2, port: 8771, sorgu: 'kaynak.html', dil });
  const R = { dil, adimlar: {} };
  const act = (a, d = {}) => p.evaluate(async ({ a, d }) => { const { ACT } = await import('./js/ui-core.js'); await ACT[a](d); }, { a, d });
  const metin = sel => p.evaluate(s => [...document.querySelectorAll(s)].map(e => e.innerText.trim()).join('\n'), sel);
  const cek = async ad => { await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${ad}.png` }); };
  // 1) Rehber
  await act('rehber', { id: 'kesif' }); await p.waitForTimeout(1500);
  R.adimlar.rehber = await metin('.rh-page'); await cek('1_rehber_ust');
  await p.evaluate(() => { const g = document.querySelector('.rh-page'); let e = g; while (e && e.scrollHeight <= e.clientHeight + 4) e = e.parentElement; if (e || g) (e || g).scrollTop = 99999; }); await cek('2_rehber_alt');
  await act('rhSel', { id: 'gorev' }); await p.waitForTimeout(800);
  R.adimlar.rehber_gorev_satiri = await p.evaluate(() => [...document.querySelectorAll('.rh-t tr')].map(r => r.innerText.replace(/\s+/g, ' ').trim()).filter(t => /Token/.test(t)));
  await act('closeWin'); await p.waitForTimeout(500);
  // 2) Günlük görevler: önizleme
  await act('quests', { tab: 'daily' }); await p.waitForTimeout(1500);
  R.adimlar.gorev_onizleme = await metin('.qb2-bonus'); await cek('3_gorev_onizleme');
  // 3) Gerçek akış: yerel kayıtta yalnız günlük SAYAÇLAR hedefe getirilir (test fikstürü), ödüller arayüzden alınır
  R.adimlar.fikstur = await p.evaluate(async () => {
    const { S } = await import('./js/api.js'); const C = await import('./shared/content.js');
    let n = 0;
    for (const k of Object.keys(localStorage)) { let v; try { v = JSON.parse(localStorage.getItem(k)); } catch { continue; }
      const yuru = o => { if (!o || typeof o !== 'object') return; if (o.daily && o.daily.q && o.daily.qdone && 'avTok' in o) { for (const q of C.QUESTS) o.daily.q[q.key] = q.need; n++; } for (const x of Object.values(o)) yuru(x); };
      yuru(v); if (n) { localStorage.setItem(k, JSON.stringify(v)); return { anahtar: k, n, avTok0: S.avTok }; } }
    return { n };
  });
  await p.reload(); 
  const tk = async (sel, ms = 15000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  await tk('.ld-go', 60000); await tk('.sv-go', 6000); await p.waitForTimeout(1500);
  await tk('#tkenter', 30000);
  await p.waitForFunction(() => document.documentElement.dataset.hub2d, null, { timeout: 60000 }); await p.waitForTimeout(3500);
  await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
  await act('quests', { tab: 'daily' }); await p.waitForTimeout(1200);
  // tek tek görev ödülleri arayüz düğmesiyle alınır
  for (let i = 0; i < 8; i++) { const var_ = await p.evaluate(() => { const x = document.querySelector('.qb2-card [data-a="questClaim"]'); if (!x) return false; x.click(); return true; }); if (!var_) break; await p.waitForTimeout(900); }
  R.adimlar.gorev_hazir = { bonus: await metin('.qb2-bonus'), sandik_hazir: await p.evaluate(() => !!document.querySelector('.qb2-chest.rdy')) }; await cek('4_toplu_odul_hazir');
  await p.evaluate(() => document.querySelector('.qb2-chest')?.click());
  await p.waitForTimeout(350); R.adimlar.toast1 = await metin('#toastAlt');
  await p.waitForTimeout(1700); R.adimlar.toast2 = await metin('#toastAlt'); await p.screenshot({ path: `${out}/5_toplu_odul_alindi.png` });
  R.adimlar.kayit = await p.evaluate(async () => { const { S } = await import('./js/api.js'); return { avTok: S.avTok, qdoneAll: S.daily.qdone.all, yakut: S.yakut }; });
  await act('closeWin'); await p.waitForTimeout(400);
  await act('avantaj'); await p.waitForTimeout(1200);
  R.adimlar.avantajlar = await metin('#modal .kav-l'); await cek('6_avantajlar_token');
  fs.writeFileSync(`${out}/sonuc.json`, JSON.stringify({ ...R, hata: err }, null, 1));
  console.log(JSON.stringify(R, null, 1)); console.log('HATA', err.slice(0, 8));
  await b.close();
})().catch(e => { console.error('BETIK', e); process.exit(1); });
