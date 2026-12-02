// İngilizce tamamlama birim testi (2 Ara 2026). node --experimental-default-type=module test/birim/en_tamamlama.mjs <oyun-son>
// Kullanıcı kararı: P33 "çeviri gelene dek EN'de boş" kuralı kalktı. Denetler: GPT NPC replikleri (js/npc-soz.js), yükleme ekranı metinleri
// (js/yukleme-metin.js), NPC seslendirme altyazıları (js/ses-v51-harita.js NPC_METIN) EN kipinde VAR, İngilizce (korunan adlar dışında
// Türkçe harf/sözcük yok) ve Türkçe kaynaktan farklı; TR kipinde Türkçe kaynak aynen döner; aynı Türkçe satır tek karşılık alır.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const K = resolve(process.argv[2] || 'oyun-son'), imp = f => import(pathToFileURL(`${K}/${f}`).href);
let ok = 0, bad = 0; const t = (k, m) => { if (k) ok++; else { bad++; console.log('KALDI', m); } };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const I = await imp('js/i18n.js'); await I.loadDict('en');
// Korunan adlar (test/dil/en_kaynak.mjs KORUNAN ile aynı kural; o dosya içe aktarılınca taramayı koşturduğu için burada kısa liste)
const KORUNAN = ['Akçe', 'Yakut', 'Elentha', 'Kragmir', 'Ak Kuleler', 'Demirdiş', 'Volgar', 'Edran', 'Vahran', 'Kül Geçidi', 'Kızıl Bahar Meydanı', 'Sisli Çukur'];
const AD = new RegExp(KORUNAN.sort((a, b) => b.length - a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
const TRH = /[çğıöşüÇĞİÖŞÜâ]/, TRS = /(^|[^\p{L}])(ve|ile|bir|bu|için|gibi|yolcu|savaşçı|hoş|geldin)(?=$|[^\p{L}])/iu;
const ingilizce = s => typeof s === 'string' && s.trim().length > 0 && !TRH.test(s.replace(AD, '')) && !TRS.test(s.replace(AD, ''));
const S = await imp('js/npc-soz.js'), Y = await imp('js/yukleme-metin.js'), H = await imp('js/ses-v51-harita.js');
const sinif = { npc: [], yukleme: [], altyazi: [] };
for (const v of Object.values(S.SOZ)) for (const k of ['selamlama', 'basari', 'basarisizlik']) sinif.npc.push(...v[k]);
for (const v of [...Object.values(Y.BOLGE), ...Object.values(Y.ZINDAN)]) sinif.yukleme.push(v.metin);
sinif.yukleme.push(...Y.IPUCU);
sinif.altyazi.push(...Object.values(H.NPC_METIN));
I.forceLang('en');
for (const [ad, L] of Object.entries(sinif)) for (const s of L) { const e = I.tr(s); t(I.hasKey(s, 'en') && ingilizce(e) && e !== s, `${ad}: EN yok ya da Türkçe: ${s} → ${e}`); }
t(sinif.npc.length === 112 && sinif.yukleme.length === 29 && sinif.altyazi.length === 36, `sayılar ${sinif.npc.length}/${sinif.yukleme.length}/${sinif.altyazi.length}`);
// Çalışma zamanı uçları: EN kipinde soz()/ipucu()/savasMetni() İngilizce verir
for (const [rol, v] of Object.entries(S.SOZ)) { const [e, h] = rol.split(':'); for (const k of ['selamlama', 'basari', 'basarisizlik']) for (let i = 0; i < 8; i++) {
  const x = S.soz(e, k, h); t(ingilizce(x) && v[k].some(s => I.tr(s) === x), `soz(${rol},${k}) EN: ${x}`); } }
for (let i = 0; i < 40; i++) { const x = Y.ipucu(); t(ingilizce(x), `ipucu EN: ${x}`); }
for (const a of [{ stage: '1-3' }, { stage: '2-1' }, { stage: '3-5' }, { stage: '4-10' }, { mode: 'well' }, { mode: 'depth' }, { mode: 'rift' }, { mode: 'seal' }, { mode: 'kule' }]) {
  const m = Y.savasMetni(a); t(m && ingilizce(m.metin) && typeof m.ad === 'string' && m.ad.length > 0 && !TRH.test(m.ad.replace(AD, '')), `savasMetni ${JSON.stringify(a)} EN: ${JSON.stringify(m)}`); }
t(Y.savasMetni({ mode: 'yok' }) === null && Y.savasMetni(null) === null, 'bağlamsız savaşta metin yok');
// TR kipi: kaynak aynen
I.forceLang('tr');
for (const [rol, v] of Object.entries(S.SOZ)) { const [e, h] = rol.split(':'); for (const k of ['selamlama', 'basari', 'basarisizlik']) { const x = S.soz(e, k, h); t(v[k].includes(x), `soz(${rol},${k}) TR kaynak değil: ${x}`); } }
t(Y.IPUCU.includes(Y.ipucu()), 'ipucu TR kaynak');
t(Y.savasMetni({ stage: '1-1' }).metin === Y.BOLGE[1].metin, 'savasMetni TR kaynak');
console.log(JSON.stringify({ ok, bad, npc: sinif.npc.length, npcTekil: new Set(sinif.npc).size, yukleme: sinif.yukleme.length, altyazi: sinif.altyazi.length }));
process.exit(bad ? 1 : 0);
