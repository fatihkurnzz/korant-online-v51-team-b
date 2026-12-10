// B07 · Hız askıdayken (battle.js SPEED_OFF, kullanıcı kararı) metinler dürüst: yetenek/durum açıklaması ve Rehber sırayı hıza bağlamaz;
// uzmanlık yolu vaatleri (paths.js desc/uses) yalnız yolun yeteneklerinin gerçekten verdiği etkileri anar; Kül Öfkesi sayacı tavanla gösterilir.
//   node --experimental-default-type=module test/birim/b07_hiz_yol_metin.mjs <oyun-son>
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const al = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [B, SK, { PATHS }, { STATUS }, BA] = await Promise.all(['battle', 'skills', 'paths', 'content', 'baskin'].map(al));
const { SKILLS, describe } = SK, oku = f => readFileSync(resolve(kok, f), 'utf8');
let n = 0; const tamam = (ad, f) => { f(); n++; console.log('GECTI', ad); };
const hizli = s => (s.fx || []).filter(f => f.k === 'st' && SK.HIZ_ASKIDA.includes(f.s));

tamam('hız kararı korunuyor: SPEED_OFF açık (hız kendiliğinden açılmadı)', () => assert.equal(B.SPEED_OFF, true));
tamam('Çabukluk/Yavaşlık veren her yetenek açıklamasında "hız askıda" notu var; vermeyenlerde yok', () => {
  const ilgili = Object.values(SKILLS).filter(s => hizli(s).length);
  assert(ilgili.length >= 16, 'hız etkili yetenek sayısı ' + ilgili.length);
  for (const s of Object.values(SKILLS)) { let d; try { d = describe(s); } catch { continue; }
    assert.equal(d.includes(SK.HIZ_NOTU.trim()), B.SPEED_OFF && hizli(s).length > 0, `${s.id}: ${d}`); }
  for (const k of SK.HIZ_ASKIDA) assert(STATUS[k].desc.includes('hız askıda'), `${k}: ${STATUS[k].desc}`);
});
tamam('yalnız hız etkisi veren (savaşta bir şey kazandırmayan) yetenekler: Sprint ×4, Light Feet, Slow', () => {
  const bos = Object.values(SKILLS).filter(s => s.type === 'active' && !s.gone && s.fx?.length && s.fx.every(f => f.k === 'st' && SK.HIZ_ASKIDA.includes(f.s))).map(s => s.name).sort();
  assert.deepEqual(bos, ['Light Feet', 'Slow', 'Sprint', 'Sprint', 'Sprint', 'Sprint']);
});
tamam('tek başına savaşta etkisiz Meydan Okuma/Kışkırtma: kendine Meydan Okuma ya da düşmana Kışkırtma veren her yetenek (Taunt, Binding, Provoke) "yalnız grup savaşında" der; öbürleri demez', () => {
  const grup = s => (s.fx || []).some(f => f.k === 'st' && (f.s === 'provoked' || (f.s === 'taunt' && f.to === 'self')));
  const ilgili = Object.values(SKILLS).filter(s => !s.gone && grup(s)).map(s => s.name).sort();
  assert.deepEqual(ilgili, ['Binding', 'Provoke', 'Taunt']);
  for (const s of Object.values(SKILLS)) { let d; try { d = describe(s); } catch { continue; } assert.equal(d.includes(SK.GRUP_NOTU.trim()), grup(s), `${s.id}: ${d}`); }
  // olumsuz: tek kahramanlı savaşta Meydan Okuma gerçekten hedefi değiştirmez (düşmanın seçebileceği tek hedef kahramandır)
  const b = new B.Battle({ party: [{ id: 'h', cls: 'warrior', maxHp: 500, atk: 50, mag: 0, def: 10, spd: 100, skills: ['iz8'] }], waves: [[{ mob: 'x', maxHp: 300, atk: 20, mag: 0, def: 5, spd: 100, skills: [] }, { mob: 'y', maxHp: 300, atk: 20, mag: 0, def: 5, spd: 100, skills: [] }]], seed: 7, v: 93 });
  const kahraman = b.units.find(u => u.side === 'A'), dusman = b.units.find(u => u.side !== 'A'), sk = dusman.skills?.[0] || Object.keys(SKILLS).find(k => SKILLS[k].target === 'enemy' && SKILLS[k].type === 'active');
  const once = b.targetsFor(dusman, sk); b.setStatus(kahraman, { s: 'taunt', t: 2 }); const sonra = b.targetsFor(dusman, sk);
  assert.deepEqual(once, sonra); assert.deepEqual(sonra, [kahraman.id]);
});
tamam('Rehber sırayı hıza bağlamıyor (eski yanlış cümleler yok, askı notu var)', () => {
  const r = oku('js/ui-rehber.js');
  for (const eski of ['hız kadar hızlı dolar', 'Hız yüksekse daha sık oynarsın', 'sırayı yalnızca hız belirler', 'Hız, savaşta en değerli statlardan biridir', 'hız ve can çoğu zaman'])
    assert(!r.includes(eski), 'Rehber hâlâ: ' + eski);
  assert(r.includes('Hız şu an askıdadır'));
});
tamam('uzmanlık vaatleri: motorun yol yeteneklerinde bulunmayan mekanikler (Himaye, Patlatma, Fırsat vuruşu, Sıra çubuğu, Nişan) anılmaz', () => {
  const etki = k => { const P = PATHS[k], S = Object.values(SKILLS).filter(s => !s.gone && (s.path === k || s.tree === P.tree)); return new Set(S.flatMap(s => (s.fx || []).map(f => f.k + (f.s && typeof f.s === 'string' ? ':' + f.s : '') + (f.vs ? '+vs' : '')))); };
  const GEREK = { 'Himaye': ['guard'], 'Patlatma': ['det'], 'Sıra çubuğu': ['tm'], 'Nişan': ['st:mark'], 'Kalkan': ['shield'], 'Sakınma': ['st:ward'], 'Sökme': ['strip'], 'Kanama': ['st:bleed'], 'Zehir': ['st:poison'],
    'Yanık': ['st:burn'], 'Sersemleme': ['st:stun'], 'Meydan Okuma': ['st:taunt'], 'Şifa': ['heal'], 'Kırık Zırh': ['st:defDown'], 'Zayıflık': ['st:atkDown'], 'Zırh': ['st:armorUp'], 'Can Artışı': ['st:hpUp'], 'Arındırma': ['cleanse'] };
  for (const [k, P] of Object.entries(PATHS)) {
    const E = etki(k);
    assert(!P.uses.includes('Fırsat vuruşu') || [...E].some(x => x.endsWith('+vs')), `${k}: Fırsat vuruşu vaadi karşılıksız`);
    for (const u of P.uses) for (const g of GEREK[u] || []) assert(E.has(g), `${k}: "${u}" vaadi için ${g} etkisi yok`);
    for (const [soz, g] of [['üstlenir', 'guard'], ['patlat', 'det'], ['sırasını çalar', 'tm'], ['geri iter', 'tm'], ['nişanlar', 'st:mark'], ['yavaşlat', '__hiz__']])
      if (P.desc.includes(soz)) assert(g !== '__hiz__' && E.has(g), `${k}: açıklama "${soz}" diyor, etki yok/askıda`);
  }
});
tamam('olumsuz denetim: eski vaat tablosu (Sur Bekçisi: Himaye, Sıra çubuğu) bu denetimden geçemezdi', () => {
  const S = Object.values(SKILLS).filter(s => s.path === 'sur' || s.tree === 'siper');
  assert(!S.some(s => (s.fx || []).some(f => f.k === 'guard' || f.k === 'tm')), 'sur yolunda artık himaye/sıra etkisi varsa vaat geri yazılabilir');
});
tamam('Kül Öfkesi: HUD sayacı tavanla gösterilir, kural sayıları değişmedi, metin ulaşılamayan Himaye’yi anmaz', () => {
  const c = oku('js/combat.js');
  assert(/Math\.min\(ev\.enrage, O\.c\)\}\/\$\{O\.c\}/.test(c), 'sayaç tavanı');
  assert.deepEqual(BA.BASKIN.ofke, { from: 50, full: 65, turn: 36, step: 0.1, cap: 10, hit: 0.3 });
  const m = BA.ofkeMetni('Kül Ağası Karadun'); assert(m.includes('en çok 10 basamak') && !m.includes('Himaye'), m);
});
console.log(`b07_hiz_yol_metin: ${n} denetim GEÇTİ`);
