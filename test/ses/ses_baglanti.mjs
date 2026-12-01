// Ses denetimi (Faz 3 / g_ses) — KOD BAĞLANTISI dökümü. Oyun kodunu yalnız OKUR (içe aktarır), hiçbir şey yazmaz (yalnız <cikti.json>).
//   node --experimental-default-type=module test/ses/ses_baglanti.mjs <oyun-son> <cikti.json>
// Çıktı: harita sayıları, kimlik→kod eşlemeleri, kazançlar, sahne tablosu, yetenek→SFX, NPC tetikleyicileri, kod sabitleri.
// DİNLEME DEĞİLDİR; yalnız statik/çalıştırılmış kod okuması.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
const OYUN = path.resolve(process.argv[2] || 'oyun-son'), CIKTI = process.argv[3];
globalThis.location = { search: '' }; globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.Audio = class { canPlayType(x) { return /opus|mp4a/.test(x) ? 'probably' : ''; } };
const H = await import(`${OYUN}/js/ses-v51-harita.js`), X = await import(`${OYUN}/js/sfx.js`), A = await import(`${OYUN}/js/audio.js`);
const MODES = Object.keys((await import(`${OYUN}/shared/modes.js`)).MODES);
const { SKILLS } = await import(`${OYUN}/shared/skills.js`);
const oku = f => readFileSync(`${OYUN}/${f}`, 'utf8');
const satirNo = (f, re) => { const L = oku(f).split('\n'); const i = L.findIndex(l => re.test(l)); return i < 0 ? null : `${f}:${i + 1}`; };
const R = { arac: 'test/ses/ses_baglanti.mjs' };

// ---- sayılar (harita) ----
R.harita = { muzik: Object.keys(H.MUZIK).length, muzik_dongu: Object.keys(H.MUZIK).filter(i => /^m\d/.test(i)).length, muzik_kisa: Object.keys(H.MUZIK).filter(i => /^s\d/.test(i)).length,
  amb: Object.keys(H.AMB).length, sfx: Object.keys(H.SFX).length, npc: Object.values(H.NPC).reduce((t, o) => t + Object.keys(o).length, 0), npc_metin: Object.keys(H.NPC_METIN).length };
R.muzik_sure = H.MUZIK; R.amb_sure = H.AMB; R.sfx_nokta = H.SFX; R.npc_nokta = H.NPC; R.npc_metin = H.NPC_METIN;

// ---- kimlik → kod eşlemesi ----
const adlar = (T, id) => Object.entries(T).filter(([, i]) => i === id).map(([n]) => n);
R.eski_muzik = { 'mus.intro': X.INTRO_URL, 'mus.fragman': X.MUSIC_URL, 'mus.tema': X.HUB_URL, 'mus.battle': 'sentez', 'mus.boss': X.BOSS_URL };
for (const n of Object.keys(R.eski_muzik)) { const L = X.LOOPS[n]; R.eski_muzik[n] = { url: L?.url ?? null, urls: L?.urls ?? null, g: L?.g, fade: L?.fade, b: L?.b, sentez_yedek: !L?.url }; }
R.muzik = Object.keys(H.MUZIK).map(id => {
  const kisa = adlar(X.V51_TEK_MUZIK, id), n = `mus.v51.${id}`, L = X.LOOPS[n];
  return kisa.length ? { id, tur: 'kisa_ezgi', ad: kisa, sure_harita: H.MUZIK[id], bus: kisa.map(k => X.PATCHES[k].b), fg: X.PATCHES[kisa[0]].fg, gap: X.PATCHES[kisa[0]].gap, dosya: X.PATCHES[kisa[0]].file }
    : { id, tur: 'dongu', ad: [n], sure_harita: H.MUZIK[id], bus: L?.b, g: L?.g, fade: L?.fade, urls: L?.urls ?? null };
});
R.amb = Object.keys(H.AMB).map(id => { const ad = adlar(X.V51_AMB_ESLEME, id); return { id, ad, sure_harita: H.AMB[id], bus: ad.map(n => X.LOOPS[n]?.b), g: ad.map(n => X.LOOPS[n]?.g), fg: ad.map(n => X.LOOPS[n]?.fg), fade: ad.map(n => X.LOOPS[n]?.fade ?? 1.5), dosya: ad.map(n => X.LOOPS[n]?.file) }; });
R.sfx = Object.keys(H.SFX).map(id => { const ad = adlar(X.V51_SFX_ESLEME, id); return { id, nokta: H.SFX[id], ad, bus: ad.map(n => X.PATCHES[n]?.b), fg: ad.map(n => X.PATCHES[n]?.fg), gap: ad.map(n => X.PATCHES[n]?.gap), pr: ad.map(n => X.PATCHES[n]?.pr), dosya: ad.map(n => X.PATCHES[n]?.file) }; });
R.esleme_kayit_sayisi = { sfx_ad: Object.keys(X.V51_SFX_ESLEME).length, amb_ad: Object.keys(X.V51_AMB_ESLEME).length, tek_muzik_ad: Object.keys(X.V51_TEK_MUZIK).length };
R.kazanc_duzeltme = { fg_duzelt: X.V51_FG_DUZELT, amb_fg: X.V51_AMB_FG };

// ---- sahne tablosu (ses_denetim.mjs ile aynı bağlam kümesi) ----
const FAZ = ['dawn', 'day', 'dusk', 'night'], HAVA = ['clear', 'rain', 'fog', 'wind'], ICM = ['han', 'ahir', 'ors', 'maden', 'klan', 'taht', 'karaborsa', 'balik'];
const ZB = Object.fromEntries([...oku('js/savas-arka.js').match(/export const ZINDAN_BG = \{([^}]*)\}/)[1].matchAll(/(\w+): '(\w+)'/g)].map(m => [m[1], m[2]]));
const zeminOf = mod => ZB[mod] || (mod === 'arena' || mod === 'live' ? 'pvparena' : 'vahran');
const baglam = [{ ad: 'Yükleme ekranı', c: { place: 'loading' } }, { ad: 'Açılış (taraf seçilmeden)', c: { place: 'title' } }, { ad: 'Fragman', c: { place: 'fragman' } }];
for (const f of ['sancak', 'ocak']) for (const p of FAZ) for (const w of HAVA) baglam.push({ ad: `Başkent ${f} ${p} ${w}`, c: { place: 'hub', faction: f, phase: p, weather: w } });
for (const f of ['sancak', 'ocak']) baglam.push({ ad: `Yemin Pazarı (${f})`, c: { place: 'carsi', faction: f, phase: 'day', weather: 'clear' } });
for (const f of ['sancak', 'ocak']) for (const tur of ICM) baglam.push({ ad: `İç mekân ${tur} (${f})`, c: { place: 'icm', tur, faction: f } });
for (const mod of MODES) for (const bolge of mod === 'stage' ? [1, 2, 3, 4] : [0]) for (const phase of mod === 'stage' ? ['day', 'night'] : ['day']) {
  const z = mod === 'stage' ? ['vahran', 'kulgecit', 'kizilbahar', 'sisli'][bolge - 1] : zeminOf(mod), ek = mod === 'stage' ? ` bölge ${bolge} ${phase}` : '';
  baglam.push({ ad: `Savaş ${mod}${ek}`, c: { place: 'battle', mod, bolge, phase, zemin: z, weather: 'clear' } });
  baglam.push({ ad: `Boss evresi ${mod}${ek}`, c: { place: 'boss', mod, bolge, phase, zemin: mod === 'stage' ? 'bossmag' : z, weather: 'clear' } });
}
baglam.push({ ad: 'Sonuç ekranı (zafer/yenilgi)', c: { place: 'result', zemin: 'vahran' } }, { ad: 'Sonuç ekranı (zindan)', c: { place: 'result', zemin: 'zkuyu' } });
R.sahne = baglam.map(({ ad, c }) => { const L = X.sceneLoops(c), m = L.find(n => n.startsWith('mus.')) || null; return { ad, baglam: c, muzik: m, muzik_dosya: m ? (X.LOOPS[m]?.url || 'sentez') : null, ortam: L.filter(n => !n.startsWith('mus.')) }; });
R.modlar = MODES;

// ---- yetenek → SFX ----
// Her yetenek için ses bağlamı (silah türü, element, animasyon, büyü, bekleme süreli = özel): hazırlık sesi (castSound), isabet sesi (hitSound,
// silah türüne göre) ve 'bt.special' (cd>0). Hareket sesleri (swing/shoot/whirl/stomp) combat.js'in çağırdığı harekete bağlıdır: R.hareket_sfx.
R.yetenek_sfx = Object.entries(SKILLS).map(([id, S]) => { const c = X.skillCtx(S, { wt: 'sword' }); const hit = {}; for (const wt of X.WEAPON_KEYS) hit[wt] = X.hitSound(X.skillCtx(S, { wt }));
  const hs = [...new Set(Object.values(hit))];
  return { id, ad: S.name ?? S.n ?? null, ozel_bt_special: c.special, anim: c.anim, element: c.el, buyu: c.mag, hazirlik_ses: X.castSound(c), isabet_ses: hs.length === 1 ? hs[0] : hit }; });
R.yetenek_sayisi = Object.keys(SKILLS).length;
R.yetenek_ozet = { ozel: R.yetenek_sfx.filter(y => y.ozel_bt_special).length, elementli: R.yetenek_sfx.filter(y => y.element).length, buyu: R.yetenek_sfx.filter(y => y.buyu).length,
  isabet_dagilim: R.yetenek_sfx.reduce((o, y) => { const k = typeof y.isabet_ses === 'string' ? y.isabet_ses : 'silaha_gore:hit.<silah>'; o[k] = (o[k] || 0) + 1; return o; }, {}),
  hazirlik_dagilim: R.yetenek_sfx.reduce((o, y) => { o[y.hazirlik_ses] = (o[y.hazirlik_ses] || 0) + 1; return o; }, {}) };
R.hareket_sfx = {}; for (const wt of X.WEAPON_KEYS) for (const [ad, c] of [['fiziksel', { wt, el: null, anim: 'melee', mag: false }], ['buyu', { wt, el: null, anim: 'bolt', mag: true }], ['meteor', { wt, el: 'fire', anim: 'meteor', mag: true }]]) R.hareket_sfx[`${wt}/${ad}`] = Object.fromEntries(X.MOTIONS.map(m => [m, X.motionSounds(m, c)]));
R.sentez_yalniz_adlar = A.soundNames().filter(n => !X.PATCHES[n]?.file); R.dosyali_adlar = A.soundNames().filter(n => X.PATCHES[n]?.file);
R.durum_sfx = X.STATUS_SFX; R.tick_sfx = X.TICK_SFX; R.eylem_sfx = X.ACTION_SFX; R.bina_sfx = X.BUILDING_SFX; R.anvil_sfx = X.ANVIL_OUT;

// ---- NPC ----
const npcJs = oku('js/npc-ses.js'), obj = k => Function(`return (${npcJs.match(new RegExp(`export const ${k} = (\\{[\\s\\S]*?\\});`))[1]})`)();
R.npc_bina_kisi = obj('BINA_KISI'); R.npc_islem_kisi = obj('ISLEM_KISI');
R.npc_kurallar = { bekle_ms: { karsilama: 120000, onay: 8000, veda: 4000 }, kanal: 'voice', gain: 0.95, tekil: 'npc', yalniz_tr: /lang\(\) === 'tr'/.test(npcJs), kapatma: ['localStorage dd_npcses=0', '?npcses=0'] };

// ---- kod sabitleri (kanıt satırlarıyla) ----
const dm = oku('js/audio.js');
R.kod = {
  kanal_varsayilan: A.AUDIO_DEFAULTS, kanallar: A.BUSES,
  duck: { muzik: +(dm.match(/DUCK\.music = active \? ([\d.]+)/)?.[1]), ortam: +(dm.match(/DUCK\.amb = active \? ([\d.]+)/)?.[1]), giris_tau: +(dm.match(/applyTo\(G, S, active \? ([\d.]+)/)?.[1]), cikis_tau: +(dm.match(/applyTo\(G, S, active \? [\d.]+ : ([\d.]+)/)?.[1]), kanit: satirNo('js/audio.js', /export function setVoiceDuck/) },
  ic_mekan_suzgec: { hz_ic: 2200, hz_dis: 20000, tau: 0.18, kanit: satirNo('js/audio.js', /export function setIndoorAudio/) },
  dongu_dikis: { ms: +(dm.match(/export function dikisYumusat\(chs, sr, ms = (\d+)/)?.[1]), kanit: satirNo('js/audio.js', /export function dikisYumusat/) },
  ortam_fade_varsayilan_sn: +(dm.match(/\(P\.fade \?\? ([\d.]+)\)/)?.[1]), ortam_cikis: { fade_sn: +(dm.match(/function endLoop\(g, st, t, fade = ([\d.]+)/)?.[1]), tau_orani: '/4', kanit: satirNo('js/audio.js', /function endLoop/) },
  muzik_fade_sn: [...new Set(Object.values(X.LOOPS).filter(l => l.b === 'music').map(l => l.fade))], muzik_kanit: satirNo('js/audio.js', /m\.el\.loop = true/),
  gate: dm.match(/class Gate[\s\S]{0,40}/) ? satirNo('js/audio.js', /^export class Gate/) : null,
  buf_sinir_bayt: +(dm.match(/const BUF_SINIR = ([\de.]+)/)?.[1]), media_cap: +(dm.match(/const MEDIA_CAP = (\d+)/)?.[1]), post_gain: A.POST_GAIN,
  kanal_temel_fg: { ui: 0.55, battle: 0.75, amb: 0.7, music: 0.9 }, kanal_temel_kanit: satirNo('js/sfx.js', /^const FG = /),
  dosya_uz: A.DOSYA_UZ, v51_kapat: '?v51ses=0',
};
// 44 + 4 + 22 eşleme hedeflerinin harita anahtarı var mı (kod tarafı)
R.kontrol = {
  sfx_esleme_hedef_yok: Object.entries(X.V51_SFX_ESLEME).filter(([, id]) => !H.SFX[id]).map(([n]) => n),
  amb_esleme_hedef_yok: Object.entries(X.V51_AMB_ESLEME).filter(([, id]) => !H.AMB[id]).map(([n]) => n),
  tek_muzik_hedef_yok: Object.entries(X.V51_TEK_MUZIK).filter(([, id]) => !H.MUZIK[id]).map(([n]) => n),
  sfx_baglantisiz: Object.keys(H.SFX).filter(id => !Object.values(X.V51_SFX_ESLEME).includes(id)),
  amb_baglantisiz: Object.keys(H.AMB).filter(id => !Object.values(X.V51_AMB_ESLEME).includes(id)),
  muzik_hic_calmayan: Object.keys(H.MUZIK).filter(id => /^m\d/.test(id) && !R.sahne.some(s => s.muzik === `mus.v51.${id}`)),
  v51_mod_muzik_olmayan_kip: Object.keys(X.V51_MOD_MUZIK).filter(k => !MODES.includes(k)),
};
writeFileSync(CIKTI, JSON.stringify(R, null, 1));
console.log('baglanti.json yazıldı:', JSON.stringify(R.harita), JSON.stringify(R.kontrol));
