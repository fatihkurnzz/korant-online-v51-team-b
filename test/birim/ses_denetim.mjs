// Ses bağlantı denetimi (Fable, 30.11 — docs/fable/SES_DENETIMI.md). Saf Node + ffmpeg; tarayıcı gerekmez. DİNLEME DEĞİLDİR.
//   node --experimental-default-type=module test/birim/ses_denetim.mjs <oyun-son> [tablolar.json]
// Denetler:
//  A) Sahne → müzik/ortam: her oyun bağlamı (yükleme, iki başkent × 4 evre × 4 hava, çarşı, 8 iç mekân, 18 savaş kipi × bölge/gece,
//     Boss evresi, sonuç) kayıtlı döngülere çıkıyor; müziksiz bağlamlar yalnız bilinen ikisi (açılış, sonuç); 14 müzik + 22 ortam
//     en az bir bağlamda; zindan/keşif kiplerinin Boss evresi ortak Boss ezgisi (m07).
//  B) Tetikleyici kapsamı: 48 SFX'ten bağlı 44'ünün her adı gerçek bir tetikleyiciden istenebiliyor (savaş kancaları sürülerek,
//     tablolar ve arayüz dosyalarındaki adlar); 4 ayak sesi bilerek bağsız; durum etkilerinin tamamı tabloda (iyi etki → lanet sesi yok);
//     36 NPC repliğinin her biri için giriş/onay/veda tetikleyicisi var; EN dilinde kapalı.
//  C) Düzey: ölçüm kanıtı (docs/fable/kanit/ses/olcum_ozet.json) çalışma zamanı dosyalarıyla aynı (SHA-256); kayıttaki kazançlarla
//     etkin düzey her grupta ortancanın ±3 LU içinde; çözülünce 0 dBFS'i aşan dosya yalnız belgeli eski üç Opus kopyası (master yok).
//  D) Döngü dikişi: ortam dosyaları ffmpeg ile çözülür, audio.js dikisYumusat uygulanır: dönüşte sıçrama olağan örnek farkını aşmaz.
//  E) Bellek: aynı anda yaşayabilecek çözülmüş PCM (48 kHz float32) BUF_SINIR altında.
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
const OYUN = path.resolve(process.argv[2] || 'oyun-son'), CIKTI = process.argv[3] || '', KOK = path.resolve(OYUN, '..');
let ok = 0, bad = 0; const t = (k, m) => { if (k) ok++; else { bad++; console.log('KALDI', m); } };
globalThis.location = { search: '' }; globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.Audio = class { canPlayType(x) { return /opus|mp4a/.test(x) ? 'probably' : ''; } };
const H = await import(`${OYUN}/js/ses-v51-harita.js`), X = await import(`${OYUN}/js/sfx.js`), A = await import(`${OYUN}/js/audio.js`);
const MODES = Object.keys((await import(`${OYUN}/shared/modes.js`)).MODES);
const { SKILLS } = await import(`${OYUN}/shared/skills.js`), { STATUS } = await import(`${OYUN}/shared/content.js`);
const oku = f => readFileSync(`${OYUN}/${f}`, 'utf8');
const TAB = {};

// ---------------- A) Sahne tablosu ----------------
const FAZ = ['dawn', 'day', 'dusk', 'night'], HAVA = ['clear', 'rain', 'fog', 'wind'];
const ICM = ['han', 'ahir', 'ors', 'maden', 'klan', 'taht', 'karaborsa', 'balik'];
// savas-arka.js ZINDAN_BG (three yüklenmeden okunamaz; metinden): kip → zemin
const ZB = Object.fromEntries([...oku('js/savas-arka.js').match(/export const ZINDAN_BG = \{([^}]*)\}/)[1].matchAll(/(\w+): '(\w+)'/g)].map(m => [m[1], m[2]]));
const zeminOf = mod => ZB[mod] || (mod === 'arena' || mod === 'live' ? 'pvparena' : 'vahran');
const baglam = [{ ad: 'Yükleme ekranı', c: { place: 'loading' } }, { ad: 'Açılış (taraf seçilmeden)', c: { place: 'title' } }, { ad: 'Fragman', c: { place: 'fragman' } }];
for (const f of ['sancak', 'ocak']) for (const p of FAZ) for (const w of HAVA) baglam.push({ ad: `Başkent ${f} ${p} ${w}`, c: { place: 'hub', faction: f, phase: p, weather: w } });
for (const f of ['sancak', 'ocak']) baglam.push({ ad: `Yemin Pazarı (${f})`, c: { place: 'carsi', faction: f, phase: 'day', weather: 'clear' } });
for (const f of ['sancak', 'ocak']) for (const tur of ICM) baglam.push({ ad: `İç mekân ${tur} (${f})`, c: { place: 'icm', tur, faction: f } });
for (const mod of MODES) {
  const bolgeler = mod === 'stage' ? [1, 2, 3, 4] : [0];
  for (const bolge of bolgeler) for (const phase of mod === 'stage' ? ['day', 'night'] : ['day']) {
    const z = mod === 'stage' ? ['vahran', 'kulgecit', 'kizilbahar', 'sisli'][bolge - 1] : zeminOf(mod);
    baglam.push({ ad: `Savaş ${mod}${mod === 'stage' ? ` bölge ${bolge} ${phase}` : ''}`, c: { place: 'battle', mod, bolge, phase, zemin: z, weather: 'clear' } });
    baglam.push({ ad: `Boss evresi ${mod}${mod === 'stage' ? ` bölge ${bolge} ${phase}` : ''}`, c: { place: 'boss', mod, bolge, phase, zemin: mod === 'stage' ? 'bossmag' : z, weather: 'clear' } });
  }
}
baglam.push({ ad: 'Sonuç ekranı (zafer/yenilgi)', c: { place: 'result', zemin: 'vahran' } }, { ad: 'Sonuç ekranı (zindan)', c: { place: 'result', zemin: 'zkuyu' } });
const MUZIKSIZ = new Set(['title', 'result']); // tasarım: açılışta yalnız rüzgâr, sonuçta zafer/yenilgi ezgisi (tek seferlik) + ortam
const satir = baglam.map(({ ad, c }) => { const L = X.sceneLoops(c); const m = L.find(n => n.startsWith('mus.')); return { ad, baglam: c, dongu: L, muzik: m || null, muzik_dosya: m ? (X.LOOPS[m]?.url || 'sentez') : null, ortam: L.filter(n => n.startsWith('amb.')).map(n => `${n}${X.LOOPS[n]?.file ? ' → ' + X.LOOPS[n].file.replace('audio/v51/', '') : ' (sentez)'}`) }; });
for (const s of satir) { for (const n of s.dongu) t(A.hasLoop(n), `${s.ad}: ${n} kayıtlı değil`); if (!MUZIKSIZ.has(s.baglam.place)) t(!!s.muzik, `${s.ad}: müzik yok`); }
const calan = new Set(satir.map(s => s.muzik)), ortamlar = new Set(satir.flatMap(s => s.dongu));
for (const id of Object.keys(H.MUZIK).filter(i => /^m\d/.test(i))) t(calan.has('mus.v51.' + id), `müzik ${id} hiçbir bağlamda çalmıyor`);
for (const [n] of Object.entries(X.V51_AMB_ESLEME)) t(ortamlar.has(n), `ortam ${n} hiçbir bağlamda çalmıyor`);
for (const mod of [...X.BOSS_GENEL]) t(X.v51Muzik({ place: 'boss', mod }) === 'm07_boss', `${mod} Boss evresi m07 değil`);
t(X.v51Muzik({ place: 'boss', mod: 'seal' }) === 'm07_boss', 'Mühürlü Oda Boss ezgisi');
for (const mod of MODES) t(!!X.v51Muzik({ place: 'battle', mod, bolge: 1 }), `kip ${mod}: savaş müziği yok`);
TAB.sahne = satir;

// ---------------- B) Tetikleyici kapsamı ----------------
const istenen = new Set(); A.setPlayHook(n => istenen.add(String(n).replace(/^dosya:/, '')));
// savaş kancaları: her yetenek × silah türü için hareketler, her etki türü, olay akışı
const fakeChar = () => Object.fromEntries(X.MOTIONS.map(m => [m, () => null]));
for (const mob of [false, true]) {
  const a = { char: fakeChar(), unit: mob ? { mob: 'x' } : { cls: 'warrior' }, home: { x: 1 } }; X.SFX.actor(a);
  for (const S of Object.values(SKILLS)) for (const wt of X.WEAPON_KEYS) { X.SFX.skill({}, { wt }, S, 1); for (const m of X.MOTIONS) a.char[m](); X.SFX.fx({ k: 'dmg', amt: 5, abs: 0, crit: true }, a); X.SFX.fx({ k: 'dmg', amt: 5, abs: 0, killed: true }, a); }
}
const hedef = { char: { sfxPan: 0 }, unit: { cls: 'warrior' } }, yaratik = { char: { sfxPan: 0, sfxMob: true }, unit: { mob: 'x' } };
for (const f of [{ k: 'dmg', amt: 5, abs: 5 }, { k: 'heal', amt: 3 }, { k: 'resist' }, { k: 'cleanse' }, { k: 'revive' }, { k: 'phase' }, { k: 'det', s: ['burn'], killed: true }, { k: 'det', s: ['poison'] }, { k: 'guard', amt: 3, abs: 0 }, { k: 'guard', amt: 3, abs: 3 }, { k: 'strip' }, { k: 'ward' }, ...Object.keys(STATUS).map(s => ({ k: 'st', s }))]) { X.SFX.fx(f, hedef); X.SFX.fx(f, yaratik); }
X.SFX.ctx = X.skillCtx({ fx: [] }, { wt: 'dagger' }); X.SFX.fx({ k: 'st', s: 'atkUp' }, hedef);
const bat = { get: id => ({ 1: { boss: true }, 2: { mob: 'x' }, 3: { cls: 'mage' } })[id] };
X.SFX.event({ t: 'wave', n: 0, ids: [1] }, bat); X.SFX.event({ t: 'wave', n: 1, ids: [2] }, bat);
for (const u of [2, 3]) X.SFX.event({ t: 'turn', u, ticks: [{ s: 'burn', killed: true }, { s: 'poison' }, { s: 'regen' }], skip: 'stun', enrage: 2 }, bat);
X.SFX.event({ t: 'bdw', k: 'rise', u: 3 }, bat); X.SFX.event({ t: 'bdw', k: 'mend', u: 3 }, bat);
t(istenen.has('mob.death') && istenen.has('hero.death'), 'süren hasarla ölüm yaratık/kahraman ölüm sesini istiyor');
t(istenen.has('bt.revive') && istenen.has('bt.heal'), 'Anıt Savaşı dirilme/onarım sesi');
for (const [s, v] of Object.entries(STATUS)) { t(Object.hasOwn(X.STATUS_SFX, s), `durum ${s} ses tablosunda yok (varsayılan lanet sesi çalar)`); if (v.good) t(X.STATUS_SFX[s] !== 'bt.debuff', `iyi etki ${s} → bt.debuff`); }
// tablolar (arayüz, işlem sonucu, örs, bina)
for (const n of Object.values(X.TAP_SFX)) if (n) { istenen.add(n); for (const r of ['sancak', 'ocak']) { X.setRace(r); istenen.add(X.tapSound(n === 'ui.tab' ? 'tab' : n === 'ui.confirm' ? 'yes' : 'x')); } }
X.setRace('');
for (const n of Object.values(X.BUILDING_SFX)) istenen.add(n); istenen.add(X.buildingSound('yok'));
for (const out of ['ok', 'fail', 'drop', 'break', 'safe']) for (const plus of [3, 7, 8, 10]) for (const r of ['', 'sancak', 'ocak']) { X.setRace(r); for (const [n] of X.anvilSounds({ out, plus })) istenen.add(n); }
X.setRace('');
for (const [type] of Object.entries(X.ACTION_SFX)) for (const r of [{ win: true, loot: [{ t: 'item', g: 0 }, { t: 'item', g: 1 }] }, { win: false }, { win: true, loot: [{ t: 'item', g: 0 }] }, { win: false, mode: 'clanboss', loot: [{ t: 'item', g: 2 }] }]) for (const a of [{}, { mode: 'siege' }]) for (const [n] of X.actionSounds(type, r, a)) istenen.add(n);
istenen.add(X.errorSound('shop.buy'));
// coop.done (Kristal Nöbeti): savaş ekranında zafer/yenilgi ezgisi; ekran yoksa sessiz
X.SFX.over = true; globalThis.document = { getElementById: id => (id === 'battleUI' ? { hidden: false } : null) };
t(X.actionSounds('coop.done', { win: true })[0]?.[0] === 'bt.victory' && X.actionSounds('coop.done', { win: false })[0]?.[0] === 'bt.defeat', 'Kristal Nöbeti zafer/yenilgi ezgisi');
globalThis.document = { getElementById: () => ({ hidden: true }) }; t(!X.actionSounds('coop.done', { win: false }).length, 'lobide süre dolunca (savaş yok) yenilgi ezgisi çalmaz'); delete globalThis.document;
// döngülerin seyrek olay sesleri ve arayüz dosyalarındaki adlar
for (const L of Object.values(X.LOOPS)) for (const e of L.ev || []) istenen.add(e.s);
const jsDosya = readdirSync(`${OYUN}/js`).filter(f => f.endsWith('.js') && !['sfx.js', 'audio.js', 'ses-v51-harita.js'].includes(f));
// ses modülünü içe aktaran arayüz dosyalarındaki ad dizgeleri (ui('…'), play('…'), koşullu seçimler: ui(x ? 'ui.sale' : 'ui.bell'))
const sesMetin = jsDosya.map(f => oku('js/' + f)).filter(m => /from '\.\/(audio|sfx)\.js'/.test(m)).join('\n');
for (const n of A.soundNames()) if (sesMetin.includes(`'${n}'`)) istenen.add(n);
for (const [n, id] of Object.entries(X.V51_SFX_ESLEME)) t(!!H.SFX[id] && !!X.PATCHES[n]?.file, `eşleme ${n} → ${id}: sprite anahtarı yok`);
for (const [n, id] of Object.entries(X.V51_AMB_ESLEME)) t(!!H.AMB[id] && !!X.LOOPS[n]?.file, `ortam ${n} → ${id}: dosya anahtarı yok`);
for (const [n, id] of Object.entries(X.V51_TEK_MUZIK)) t(!!H.MUZIK[id], `kısa ezgi ${n} → ${id}: dosya anahtarı yok`);
const bagli = Object.entries(X.V51_SFX_ESLEME), tetiksiz = Object.keys(H.SFX).filter(id => !Object.values(X.V51_SFX_ESLEME).includes(id));
t(tetiksiz.length === 4 && tetiksiz.every(i => i.startsWith('sfx_ayak_')), 'yalnız 4 ayak sesi bağsız: ' + tetiksiz);
const kapsam = Object.keys(H.SFX).map(id => { const adlar = bagli.filter(([, i]) => i === id).map(([n]) => n); return { id, adlar, ulasilan: adlar.filter(n => istenen.has(n)), sprite: !!H.SFX[id] }; });
for (const k of kapsam) if (k.adlar.length) t(k.ulasilan.length === k.adlar.length, `SFX ${k.id}: ulaşılamayan ad ${k.adlar.filter(n => !istenen.has(n))}`);
for (const [n, id] of Object.entries(X.V51_TEK_MUZIK)) { t(istenen.has(n), `kısa ezgi ${n} (${id}) tetiklenmiyor`); t(X.PATCHES[n].gap >= H.MUZIK[id] * 1000 - 1, `${n} gap (${X.PATCHES[n].gap}) < dosya süresi: üst üste çalabilir`); }
for (const n of A.soundNames()) if (X.PATCHES[n]?.file) t(/^audio\/v51\/(sfx#[\d.]+,[\d.]+|muzik\/s0\d_\w+)$/.test(X.PATCHES[n].file), `${n}: dosya anahtarı biçimi ${X.PATCHES[n].file}`);
TAB.sfx_kapsam = kapsam; TAB.sentez_yalniz = A.soundNames().filter(n => !X.PATCHES[n]?.file).map(n => ({ ad: n, istenir: istenen.has(n) }));
TAB.tek_muzik = Object.entries(X.V51_TEK_MUZIK).map(([n, id]) => ({ ad: n, id, gap: X.PATCHES[n].gap, istenir: istenen.has(n) }));
// NPC: npc-ses.js arayüz modüllerini içe aktarır (DOM); tablolar metinden okunur
const npcJs = oku('js/npc-ses.js'), obj = k => Function(`return (${npcJs.match(new RegExp(`export const ${k} = (\\{[\\s\\S]*?\\});`))[1]})`)();
const BINA_KISI = obj('BINA_KISI'), ISLEM_KISI = obj('ISLEM_KISI');
const binaIdleri = new Set([...oku('js/ui-hub.js').matchAll(/id: '([a-z_]+)'/g)].map(m => m[1]));
// REV04 etkileşim noktaları: birleşen eski bina kimlikleri ACT.building içinde ESKI_NOKTA ile aynı işleve yönlenir (silinmedi)
for (const m of (oku('js/ui-hub.js').match(/const ESKI_NOKTA = \{([^\n]*)\};/)?.[1] || '').matchAll(/([a-z_]+): \(\)/g)) binaIdleri.add(m[1]);
for (const id of Object.keys(BINA_KISI)) t(binaIdleri.has(id), `NPC binası ${id} ui-hub.js'te yok`);
const isleyici = new Set(readdirSync(`${OYUN}/shared`).filter(f => f.endsWith('.js')).flatMap(f => [...readFileSync(`${OYUN}/shared/${f}`, 'utf8').matchAll(/['"]([a-z]+\.[a-zA-Z]+)['"]\s*(?:\(|:)/g)].map(m => m[1])));
for (const type of Object.keys(ISLEM_KISI)) t(isleyici.has(type), `NPC onay işlemi ${type} sunucu kurallarında yok`);
const girisKisi = new Set([...Object.values(BINA_KISI), ...(/gir\('gorev_veren'\)/.test(npcJs) ? ['gorev_veren'] : [])]), onayKisi = new Set(Object.values(ISLEM_KISI));
const npcT = [];
for (const h of ['elentha', 'kragmir']) for (const kisi of ['tuccar', 'demirci', 'han_sahibi', 'gorev_veren', 'klan_yetkilisi', 'muhafiz']) for (const cue of ['karsilama', 'onay', 'veda']) {
  const id = `npc_${h}_${kisi}_${cue}`, var_ = !!H.NPC[h][id], tetik = cue === 'onay' ? onayKisi.has(kisi) : girisKisi.has(kisi);
  t(var_ && tetik && !!H.NPC_METIN[id], `NPC ${id}: harita ${var_} tetikleyici ${tetik}`);
  npcT.push({ id, nokta: H.NPC[h][id], tetik: cue === 'onay' ? Object.entries(ISLEM_KISI).filter(([, k]) => k === kisi).map(([x]) => x) : cue === 'karsilama' ? (kisi === 'gorev_veren' ? ['ACT.quests'] : Object.entries(BINA_KISI).filter(([, k]) => k === kisi).map(([x]) => 'bina:' + x)) : ['pencere/modal kapanışı (≥1,5 sn, karşılama çaldıysa)'] });
}
// 2 Ara 2026 kullanıcı kararı: seslendirme her dilde Türkçe çalar, EN'de İngilizce altyazı (ui-erisim.js setPlayHook; metin EN sözlüğünde)
t(!/lang\(\) === 'tr'/.test(npcJs) && /metin: NPC_METIN\[id\]/.test(npcJs), 'NPC her dilde çalar ve altyazı metnini verir');
{ const er = oku('js/ui-erisim.js'); t(/lang\(\) !== 'tr'/.test(er) && /tr\(metin\)/.test(er), 'EN: NPC repliğinin İngilizce altyazısı gösterilir (ayar kapalı olsa da)'); }
t(/tekil: 'npc'/.test(npcJs) && /TEKIL\.get\(tekil\)/.test(oku('js/audio.js')), 'NPC tek replik (yenisi eskisini keser)');
t(/setTimeout\(\(\) => \{ if \(my === duckTok\) setVoiceDuck\(false\)/.test(oku('js/audio.js')), 'kısma her replikte süre sonunda bırakılır');
TAB.npc = npcT;

// ---------------- C) Düzey ve tepe (ölçüm kanıtı) ----------------
const OZ = `${KOK}/docs/fable/kanit/ses/olcum_ozet.json`;
t(existsSync(OZ), 'ölçüm özeti yok: python3 tools/ses/ses_ozet.py');
if (existsSync(OZ)) {
  const O = JSON.parse(readFileSync(OZ, 'utf8')), sha = f => createHash('sha256').update(readFileSync(`${OYUN}/${f}`)).digest('hex');
  for (const d of O.dosyalar) t(existsSync(`${OYUN}/${d.dosya}`) && sha(d.dosya) === d.sha256, `ölçüm bayat: ${d.dosya} değişmiş (tools/ses/ses_olc.py yeniden)`);
  // kayıttaki kazançlar (canlı) ile etkin düzey. SFX: kanalın temel fg'sine göre (arayüz 0,55 / savaş 0,75 kanal kararıdır) dosyaya özel çarpan.
  const FGB = { ui: 0.55, battle: 0.75 }, ad = (T, id) => Object.entries(T).find(([, i]) => i === id)?.[0];
  const kazanc = (grup, id) => grup === 'muzik_v51' ? X.LOOPS['mus.v51.' + id].g : grup === 'kisa_ezgi' ? X.PATCHES[ad(X.V51_TEK_MUZIK, id)].fg
    : grup === 'ortam' ? (n => (X.LOOPS[n].g ?? 1) * (X.LOOPS[n].fg ?? 1))(ad(X.V51_AMB_ESLEME, id)) : grup === 'sfx' ? (n => n ? X.PATCHES[n].fg / FGB[X.PATCHES[n].b] : null)(ad(X.V51_SFX_ESLEME, id)) : 0.95;
  const ort = a => { const v = [...a].sort((x, y) => x - y), m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
  const etkin = [];
  for (const [grup, L] of Object.entries(O.gruplar)) {
    const e = L.map(r => { const g = kazanc(grup, r.id); return g ? { ...r, kazanc: +g.toFixed(3), etkin: +(r.olcu + 20 * Math.log10(g)).toFixed(2), ...(r.olcu2 != null ? { etkin2: +(r.olcu2 + 20 * Math.log10(g)).toFixed(2) } : {}) } : null; }).filter(Boolean);
    const med = ort(e.map(x => x.etkin)), med2 = grup === 'sfx' ? ort(e.map(x => x.etkin2)) : null;
    for (const x of e) {
      x.sapma = +(x.etkin - med).toFixed(2); if (med2 != null) x.sapma2 = +(x.etkin2 - med2).toFixed(2);
      // SFX iki ölçüyle: kısa parçalarda biri yanıltabilir; ikisi de aynı yönde 3 LU'yu aşarsa tutarsızlık
      const asim = med2 != null ? Math.abs(x.sapma) > 3 && Math.abs(x.sapma2) > 3 && Math.sign(x.sapma) === Math.sign(x.sapma2) : Math.abs(x.sapma) > 3;
      t(!asim, `${grup} ${x.id}: etkin düzey ortancadan ${x.sapma}${med2 != null ? ' / ' + x.sapma2 : ''} LU`);
    }
    etkin.push({ grup, ortanca: med, ortanca2: med2, satir: e });
  }
  TAB.etkin_duzey = etkin;
  const kirpar = O.dosyalar.filter(d => d.tepe_dbfs > 0).map(d => d.dosya).sort();
  t(kirpar.length === 0, 'çözülünce 0 dBFS üstü dosya var (kırpılma): ' + kirpar); // 10.12: kizil-goz.ogg başlık kazancıyla (tools/ses/opus_kazanc.py, −2,2 dB, kayıpsız) düzeltildi
  // Gerçek tepe tavanı −1 dBTP. Bilinen, gerekçeli istisnalar dışında yeni bir dosya tavanı aşarsa test kalır.
  //  kizil-goz.mp3: korunan özgün kopya (değiştirilmez) · m04/s03 .m4a: AAC'de kayıpsız kazanç yok; yeniden kodlama tepeyi yükseltiyor (ölçüm: docs/fable/SES_DENETIMI.md "10.12 ek")
  const TP_ISTISNA = { 'audio/kizil-goz.mp3': -0.5, 'audio/v51/muzik/m04_acik_dunya_karanlik.m4a': -0.2, 'audio/v51/muzik/s03_seviye_atlama.m4a': -0.1 };
  for (const d of O.dosyalar) if (d.tp_dbtp != null) t(d.tp_dbtp <= (TP_ISTISNA[d.dosya] ?? -1.0), `${d.dosya}: gerçek tepe ${d.tp_dbtp} dBTP > ${TP_ISTISNA[d.dosya] ?? -1.0}`);
  for (const f of Object.keys(TP_ISTISNA)) t(O.dosyalar.some(d => d.dosya === f), 'tepe istisnası listesinde olmayan dosya: ' + f);
  for (const d of O.dosyalar) if (d.ikiz) t(Math.abs(d.n - d.ikiz_n) <= 1024, `${d.dosya}: .ogg/.m4a süre farkı ${d.n - d.ikiz_n} örnek`); // ≤ 1 AAC çerçevesi (sondaki dolgu; Chromium kırpar)
}

// ---------------- D) Döngü dikişi ----------------
const dikis = [];
for (const id of Object.keys(H.AMB)) for (const uz of ['.ogg', '.m4a']) {
  const ham = execFileSync('ffmpeg', ['-v', 'error', '-i', `${OYUN}/audio/v51/amb/${id}${uz}`, '-f', 'f32le', '-ac', '2', '-ar', '48000', '-'], { maxBuffer: 1 << 28 });
  const x = new Float32Array(ham.buffer, ham.byteOffset, ham.byteLength / 4), n = x.length / 2, ch = [new Float32Array(n), new Float32Array(n)];
  for (let i = 0; i < n; i++) { ch[0][i] = x[2 * i]; ch[1][i] = x[2 * i + 1]; }
  const olc = (s) => { let j = 0, d = []; for (const c of ch) { j = Math.max(j, Math.abs(c[s] - c[n - 1])); for (let i = n - 2400; i < n - 1; i++) d.push(Math.abs(c[i + 1] - c[i])); for (let i = s; i < s + 2400; i++) d.push(Math.abs(c[i + 1] - c[i])); } d.sort((a, b) => a - b); const p = d[Math.floor(d.length * 0.99)]; return { j: +j.toFixed(5), p99: +p.toFixed(5), oran: +(j / p).toFixed(2) }; };
  const once = olc(0), ls = A.dikisYumusat(ch, 48000), K = Math.round(ls * 48000), sonra = olc(K);
  t(K > 0 && sonra.oran <= 1.5, `${id}${uz}: yumuşatma sonrası dikiş oranı ${sonra.oran}`);
  dikis.push({ dosya: `amb/${id}${uz}`, once, sonra, loopStart_sn: +ls.toFixed(4) });
}
t(dikis.filter(d => d.once.oran > 2).length > 0, 'dikiş ölçümü anlamlı (ham dosyalarda sıçrama var)');
TAB.dikis = dikis;

// ---------------- E) Bellek ----------------
const B = (s, ch) => Math.round(s * 48000 * ch * 4), sinir = +oku('js/audio.js').match(/const BUF_SINIR = ([\d.e]+)/)[1];
const sfxDur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `${OYUN}/audio/v51/sfx.ogg`]).toString();
const npcDur = Math.max(...['elentha', 'kragmir'].map(h => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `${OYUN}/audio/v51/npc-${h}.ogg`]).toString()));
const amb = Object.values(H.AMB).sort((a, b) => b - a);
// kararlı durum: SFX tek dosyası + bir halkın NPC dosyası + iki ortam (yer + hava) + bir kısa ezgi. Geçiş anı: +2 ortam (sönen yer + hava).
const kisa = Math.max(...Object.entries(H.MUZIK).filter(([k]) => /^s0/.test(k)).map(([, d]) => B(d, 2)));
const butce = { sfx_sprite: B(sfxDur, 2), npc_sprite_buyuk: B(npcDur, 1), kisa_ezgi_1: kisa, ortam_2: amb.slice(0, 2).reduce((s, d) => s + B(d, 2), 0) };
butce.kararli = Object.values(butce).reduce((a, b) => a + b, 0); butce.gecis_ani = butce.kararli + amb.slice(2, 4).reduce((s, d) => s + B(d, 2), 0);
butce.BUF_SINIR = sinir; butce.ortam_tumu_22 = amb.reduce((s, d) => s + B(d, 2), 0); butce.kisa_ezgi_4 = Object.entries(H.MUZIK).filter(([k]) => /^s0/.test(k)).reduce((s, [, d]) => s + B(d, 2), 0);
t(butce.kararli < sinir, `kararlı durumda canlı PCM ${butce.kararli} > BUF_SINIR ${sinir}`);
t(/kullan\.has\(k\)/.test(oku('js/audio.js')), 'önbellek sınırı çalmakta olan tamponu atmaz');
TAB.bellek = butce;
// tembel yükleme: dosya ancak bağlam açıkken iner; önden indirme ilk dokunuştan sonra; servis işçisi ve index.html ses indirmez
t(/if \(!filesOn\(\) \|\| !ac \|\| BAD\.has\(base\)\) return Promise\.resolve\(null\)/.test(oku('js/audio.js')), 'loadFile bağlamsız indirmez');
t(!/audio\//.test(oku('sw.js')) && !/\.(ogg|m4a|mp3)/.test(oku('index.html')), 'sw.js / index.html ses önden indirmez');
t(/preloadFiles\(\['audio\/v51\/sfx'\]\)/.test(oku('js/ui-ses.js')) && /addEventListener\(ev, yukle, \{ once: true/.test(oku('js/ui-ses.js')), 'SFX tek dosyası ilk dokunuştan sonra iner');

if (CIKTI) writeFileSync(CIKTI, JSON.stringify(TAB, null, 1));
console.log(`${ok} geçti, ${bad} kaldı`);
process.exit(bad ? 1 : 0);
