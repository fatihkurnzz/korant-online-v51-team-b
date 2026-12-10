// Ön denetim B12 ses düzeltmeleri (10.12.2026). node --experimental-default-type=module test/birim/ses_on_denetim.mjs <oyun-son>
// Denetler: zafer ezgisi aralık kilidinin stop() ile kalkması (Gate.release) · Dünya Baskını kapanışında yenilgi ezgisi çalmaması ·
// sessiz kalan eylemlerin kayıtlı bir sese bağlı olması · Kristal Nöbeti sonuç kimliği (sabit 0 değil) · Ayarlar "Dene" (müzik, seslendirme) ·
// Opus başlık kazancı (kizil-goz.ogg, m09) ve aracın kayıpsızlığı · sunucu .m4a içerik türü ve derleme kimliği kapsamı (shared+js+css) ·
// servis çalışanının parçalı (Range) isteği atlaması. Her bölümde başarısız olabilen bir karşı durum vardır.
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
const K = path.resolve(process.argv[2] || 'oyun-son'), KOK = path.resolve(K, '..');
let ok = 0, bad = 0; const t = (k, m) => { if (k) ok++; else { bad++; console.log('KALDI', m); } };
const oku = f => readFileSync(path.join(K, f), 'utf8');
globalThis.location = { search: '' }; globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.Audio = class { canPlayType(x) { return /opus|mp4a/.test(x) ? 'probably' : ''; } };
const X = await import(`${K}/js/sfx.js`), A = await import(`${K}/js/audio.js`);

// 1) Zafer ezgisi: aralık (gap) dosya süresi kadar; durdurulunca kilit kalkar
{ const g = new A.Gate(), gap = X.PATCHES['bt.victory'].gap;
  t(gap >= 9000, 'bt.victory aralığı dosya süresini kapsar (üst üste çalmaz): ' + gap);
  t(g.allow('bt.victory', 'battle', 0, gap, 2) > 0, 'ilk çalma');
  t(g.allow('bt.victory', 'battle', 4000, gap, 2) === 0, 'karşı durum: durdurulmadan 4 sn sonra yeniden çalma engellenir (üst üste binmez)');
  g.release('bt.victory');
  t(g.allow('bt.victory', 'battle', 4500, gap, 2) > 0, 'stop() sonrası (release) 4,5 sn\'de yeniden çalar: ~9,6 sn kilit yok');
  t(/gate\.release\(name\)/.test(oku('js/audio.js').match(/export function stop\(name[\s\S]*?\n}/)[0]), 'audio.js stop() kapıyı serbest bırakır'); }

// 2) Savaş sonu ezgisi
{ const ad = (r) => X.actionSounds('battle.finish', r).map(x => x[0]);
  t(ad({ mode: 'baskin' })[0] === 'ui.reward' && ad({ mode: 'baskin', win: false })[0] === 'ui.reward', 'Dünya Baskını kapanışı: ödül sesi (yenilgi ezgisi değil): ' + ad({ mode: 'baskin' }));
  t(ad({ mode: 'clanboss' })[0] === 'ui.reward', 'klan avı: ödül sesi');
  t(ad({ mode: 'stage', win: true })[0] === 'bt.victory' && ad({ mode: 'stage', win: false })[0] === 'bt.defeat', 'karşı durum: olağan savaşta zafer/yenilgi ezgisi sürer'); }

// 3) Sessiz eylemler (ön denetim listesi): her biri kayıtlı bir sese bağlı
{ const L = ['kesif.start', 'kesif.claim', 'kesif.cancel', 'quick.run', 'quick.skip', 'fish.cast', 'fish.reel', 'fish.sell', 'monthly.claim', 'monthly.bonus', 'mq.claim', 'han.drink',
    'ahir.feed', 'ahir.unlock', 'destan.solve', 'zafer.claim', 'online.claim', 'rank.claim', 'karaborsa.buy', 'nobet.claim', 'promo.redeem', 'npc.buy', 'npc.pot'];
  for (const e of L) { const s = X.actionSounds(e, {}); t(s.length === 1 && A.hasSound(s[0][0]), `${e}: ses yok ya da kayıtsız (${JSON.stringify(s)})`); }
  t(X.actionSounds('kesif.view', {}).length === 0 && X.actionSounds('olmayan.eylem', {}).length === 0, 'karşı durum: sorgu/bilinmeyen eylem sessiz');
  // eşlenen her eylem türü gerçekten oyun kurallarında var (yazım hatası ölü eşleme bırakmasın)
  const kural = ['shared', 'js'].flatMap(d => execFileSync('grep', ['-rhoE', "'[a-z]+\\.[a-zA-Z]+'", path.join(K, d), '--include=*.js', '--exclude=pk-*', '--exclude=sfx.js'], { maxBuffer: 1 << 28 }).toString().split('\n'));
  const var_ = new Set(kural.map(x => x.slice(1, -1)));
  for (const e of L) t(var_.has(e), `${e}: kaynakta böyle bir eylem türü yok`); }

// 4) Kristal Nöbeti: sonuç kimliği oda kimliği; coop.done çaldıysa sonuç ekranı ikinci kez çalmaz
{ const n = oku('js/ui-nobet.js'), s = oku('js/ui-ses.js');
  t(!/showResult\(\{ id: 0\b/.test(n) && /showResult\(\{ id: 'coop:' \+ id/.test(n), 'ui-nobet.js sonuç kimliği sabit 0 değil, oda kimliği');
  t(/type === 'coop\.done'[\s\S]{0,200}lastBattleResultId = 'coop:' \+ payload\.id/.test(s), 'ui-ses.js coop.done sonucu aynı kimlikle tekilleştirir'); }

// 5) Ayarlar → Ses → Dene: müzik ve seslendirme kanalı kendi kanalından kayıt çalar; arayüz örneği kayıtlı bir ses
{ const a = oku('js/ui-ayarlar.js');
  t(/d\.b === 'music'[\s\S]{0,400}playFile\('audio\/v51\/muzik\/s03_seviye_atlama', \{ bus: 'music'/.test(a), 'Dene (müzik): müzik kanalından ezgi');
  t(/playFile\(`audio\/v51\/npc-\$\{h\}#[^`]+`, \{ bus: 'voice'/.test(a), 'Dene (seslendirme): seslendirme kanalından replik');
  const bt = a.match(/const BUS_TEST = (\{[^;]+\});/)[1]; const ui = [...bt.matchAll(/'([a-z.A-Z]+)'/g)].map(m => m[1]);
  t(ui.length >= 6 && ui.every(n => A.hasSound(n)), 'BUS_TEST içindeki her ses kayıtlı: ' + ui.filter(n => !A.hasSound(n)));
  const { NPC } = await import(`${K}/js/ses-v51-harita.js`);
  t(!!NPC.elentha.npc_elentha_tuccar_karsilama && !!NPC.kragmir.npc_kragmir_tuccar_karsilama, 'deneme repliği iki halkta var'); }

// 6) Opus başlık kazancı: dosyalar ≤ −1 dBFS çözülür; araç ses paketlerine dokunmaz
{ const kaz = f => +execFileSync('python3', ['-I', path.join(KOK, 'tools/ses/opus_kazanc.py'), f]).toString();
  const tepe = f => { const b = execFileSync('ffmpeg', ['-v', 'error', '-nostdin', '-i', f, '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }), x = new Float32Array(b.buffer, b.byteOffset, b.byteLength >> 2); let m = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > m) m = v; } return [20 * Math.log10(m), x.length]; };
  const kg = path.join(K, 'audio/kizil-goz.ogg'), m9 = path.join(K, 'audio/v51/muzik/m09_pvp_arena.ogg');
  t(Math.abs(kaz(kg) + 2.2) < 0.01 && Math.abs(kaz(m9) + 0.5) < 0.01, `başlık kazancı kizil-goz −2,2 dB, m09 −0,5 dB (${kaz(kg)}, ${kaz(m9)})`);
  const [p1, n1] = tepe(kg), [p2] = tepe(m9);
  t(p1 <= -1 && p2 <= -1, `çözülmüş örnek tepesi ≤ −1 dBFS (kizil-goz ${p1.toFixed(2)}, m09 ${p2.toFixed(2)})`);
  t(n1 === 7564800 * 2, 'kizil-goz.ogg örnek sayısı değişmedi (157,6 sn; içerik/süre aynı): ' + n1);
  const d = mkdtempSync(path.join(tmpdir(), 'opk-')); try {
    const s0 = path.join(d, 'sifir.ogg'); execFileSync('python3', ['-I', path.join(KOK, 'tools/ses/opus_kazanc.py'), kg, s0, '0']);
    const a = readFileSync(kg), b = readFileSync(s0); let fark = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) fark++;
    t(a.length === b.length && fark > 0 && fark <= 6, `araç yalnız başlık kazancı (2 bayt) + sayfa CRC'sini (4 bayt) değiştirir: ${fark} bayt fark`);
    const [p0] = tepe(s0); t(p0 > 0, 'karşı durum: kazanç 0 dB yazılınca özgün tepe (+0,9 dBFS, kırpılma) geri gelir: ' + p0.toFixed(2));
  } finally { rmSync(d, { recursive: true, force: true }); } }

// 7) Sunucu: .m4a içerik türü ve derleme kimliği kapsamı
{ const src = readFileSync(path.join(KOK, 'sunucu/sunucu.mjs'), 'utf8');
  t(/'\.m4a': 'audio\/mp4'/.test(src.match(/const MIME = \{[^\n]+/)[0]), 'sunucu MIME tablosunda .m4a → audio/mp4');
  const fn = new Function('crypto', 'fs', 'path', 'KOK', src.match(/export function buildId[\s\S]*?\n}\n/)[0].replace('export ', '') + '; return buildId;');
  const { default: crypto } = await import('node:crypto'), { default: fs } = await import('node:fs');
  const buildId = fn(crypto, fs, path, K), d = mkdtempSync(path.join(tmpdir(), 'bid-'));
  try { for (const k of ['shared', 'js', 'css']) mkdirSync(path.join(d, k)); writeFileSync(path.join(d, 'shared/a.js'), '1'); writeFileSync(path.join(d, 'js/b.js'), '1'); writeFileSync(path.join(d, 'css/c.css'), '1'); writeFileSync(path.join(d, 'js/resim.webp'), '1');
    const i0 = buildId(d); t(/^[0-9a-f]{12}$/.test(i0) && buildId(d) === i0, 'kimlik belirlenimci');
    writeFileSync(path.join(d, 'js/b.js'), '2'); const i1 = buildId(d); t(i1 !== i0, 'js/ değişince kimlik değişir (eskiden değişmiyordu)');
    writeFileSync(path.join(d, 'css/c.css'), '2'); const i2 = buildId(d); t(i2 !== i1, 'css/ değişince kimlik değişir');
    writeFileSync(path.join(d, 'shared/a.js'), '2'); const i3 = buildId(d); t(i3 !== i2, 'shared/ değişince kimlik değişir');
    writeFileSync(path.join(d, 'js/resim.webp'), '2'); t(buildId(d) === i3, 'karşı durum: kod olmayan dosya kimliği değiştirmez');
  } finally { rmSync(d, { recursive: true, force: true }); } }

// 8) Servis çalışanı: parçalı istek atlanır; yalnız tam (200) yanıt önbelleğe girer
{ const sw = oku('sw.js'); t(/if \(r\.headers\.has\('range'\)\) return;/.test(sw), 'sw.js Range isteğini atlar'); t(/res\.status === 200/.test(sw), 'sw.js yalnız 200 yanıtı önbelleğe koyar');
  t(/sw\.register\('sw\.js'/.test(oku('kaynak.html')), 'servis çalışanı kaydı giriş sayfasında (üst pencere + https/localhost)'); }

// 9) Ölü eşleme yok: ACTION_SFX'teki her eylem türü oyun kurallarında (shared/) tanımlı bir işlem; kaldırılmış sistemlerin eylemleri eşlenmez
{ const ops = new Set(execFileSync('grep', ['-rhoE', "'[a-z]+\\.[a-zA-Z]+'\\s*\\(", path.join(K, 'shared'), '--include=*.js'], { maxBuffer: 1 << 26 }).toString().split('\n').map(x => x.replace(/\s*\($/, '').slice(1, -1)).filter(Boolean));
  t(ops.has('battle.finish') && ops.has('kesif.claim'), 'işlem listesi okunabildi: ' + ops.size);
  for (const k of Object.keys(X.ACTION_SFX)) t(ops.has(k), `ACTION_SFX ölü eşleme: '${k}' oyun kurallarında işlem değil`);
  for (const k of ['idle.collect', 'farm.start', 'farm.collect', 'ofc.claim']) t(!(k in X.ACTION_SFX), `kaldırılmış sistemin eylemi hâlâ sese bağlı: ${k}`);
  const sahte = { ...X.ACTION_SFX, 'yok.boyle': 'ui.reward' }; t(Object.keys(sahte).some(k => !ops.has(k)), 'karşı durum: olmayan eylem eşlemesi yakalanır'); }

console.log(`${ok} geçti, ${bad} kaldı`);
process.exit(bad ? 1 : 0);
