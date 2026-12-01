// Şaman Yashka görsel kimlik denetimi (q_yashka, 2 Ara 2026). KULLANICI KARARI: Yashka, Kragmir'in YAŞLI ORK KADIN şamanıdır.
// Onaylı varlık kümesi test/icerik/yashka_varlik.json'dadır (modül + anahtar + çözülmüş görselin SHA-256'sı). Denetimler:
//  (1) Kümedeki her varlık modülde var ve içeriği onaylı karmayla aynı (görsel sessizce değiştirilemez).
//  (2) Yashka'ya bağlı HER kod yolu onaylı kadın kümesine çözülür: öğretici orman portresi (orman.js), anlatıcı yüzü (ui-kalicilik NARR.ocak),
//      Yemin Pazarı diyaloğu (ui-anit ACT.yashka + npc-kare göz/ağız kareleri), yedek çarşı dünya figürü (hub2d NPC_HAR, ?sehir=0),
//      varsayılan çarşı fotoğrafındaki figür (hub2d S2_CARSI_FIGUR), Destan VII savaş yoldaşı (savas-birim2d KIMLIK_SAVAS: asıl + yedek).
//  (3) Yasaklı varlıklar (sakallı erkek ork 'npc-saman-kragmir', eski kukuletalı erkek orman portresi) HİÇBİR yayın modülünde yok
//      (anahtar adına değil, görsel baytlarının karmasına bakılır: yeniden adlandırılmış kopya da yakalanır) ve kodda anahtar olarak geçmez.
//  (4) Erkek Şifacı çizimleri (genel erkek şifacılar için meşru) Yashka'ya bağlanmaz.
// Yeni çizim henüz gömülmediyse (yashka-saman / npc-yashka-pazar) UYARI yazar (başarısızlık değil: ara çözüm). Gömme: tools/yashka-gom.mjs.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OYUN, al, oku, sayac, tarayiciTaklidi } from './ortak.mjs';

const S = sayac('yashka_kimlik');
tarayiciTaklidi();
const V = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'yashka_varlik.json'), 'utf8'));
const sha = b => createHash('sha256').update(b).digest('hex');
const RX_B64 = /(?:UklG|iVBOR|\/9j\/)[A-Za-z0-9+/=]{64,}/g;

// ---- modül → anahtar → base64 (düz: "anahtar":"b64"; iç içe: a/b; npc-kare: [x,y,w,h,b64]) ----
const MOD = {};
async function modul(m) {
  if (MOD[m]) return MOD[m];
  if (m === 'js/gorsel-png.js') { const t = oku(m), o = {}; for (const x of t.matchAll(/"([^"\n]+)":"((?:UklG|iVBOR|\/9j\/)[A-Za-z0-9+/=]+)"/g)) o[x[1]] = x[2]; return (MOD[m] = o); }
  const e = await al(m); return (MOD[m] = e.default || e.B || e.K || e.KATMAN || e);
}
async function b64(m, yol) {
  let v = await modul(m); for (const p of yol.split('/')) v = v?.[p];
  if (Array.isArray(v)) v = v[4]; return typeof v === 'string' ? v : null;
}
// Kaynakta tek satırlık `export const AD = { … };` nesnesini çalıştırmadan okur (tarayıcı modülü Node'da yüklenemez)
const sabit = (t, ad) => { const m = t.match(new RegExp(`export const ${ad} = (\\{.*\\});`)); try { return m && Function(`return (${m[1]})`)(); } catch { return null; } };
const karma = s => sha(Buffer.from(s, 'base64'));
const ONAY = new Map(V.onayli.map(x => [x.modul + ':' + x.anahtar, x]));
const YEDEK = new Map(V.yedek.map(x => [x.modul + ':' + x.anahtar, x]));
const ONAY_SHA = new Set([...V.onayli, ...V.yedek].map(x => x.sha256));
const YASAK_SHA = new Map(V.yasak.map(x => [x.sha256, x]));
const YASAK_YASHKA_SHA = new Map(V.yasak_yashka.map(x => [x.sha256, x]));

// (1) küme bütünlüğü
for (const x of [...V.onayli, ...V.yedek]) {
  const s = await b64(x.modul, x.anahtar);
  if (S.t(s, `onaylı varlık modülde yok: ${x.modul} ${x.anahtar}`)) S.t(karma(s) === x.sha256, `onaylı varlığın içeriği değişmiş: ${x.modul} ${x.anahtar}`, karma(s).slice(0, 12));
  S.t(!YASAK_SHA.has(x.sha256) && !YASAK_YASHKA_SHA.has(x.sha256), `onaylı kümede yasaklı görsel: ${x.anahtar}`);
}

// Bir bağlamın çözdüğü varlık onaylı kümede mi? (yedek = ara çözüm; kabul edilir ama UYARI)
const bagli = []; // rapor
async function bagla(baglam, m, anahtar, { yedekOlur = false } = {}) {
  const s = await b64(m, anahtar), k = m + ':' + anahtar;
  if (!S.t(s, `${baglam}: bağlı görsel modülde yok`, k)) return;
  const h = karma(s);
  S.t(!YASAK_SHA.has(h), `${baglam}: YASAKLI ERKEK görsel Yashka'ya bağlı`, k);
  S.t(!YASAK_YASHKA_SHA.has(h), `${baglam}: erkek Şifacı çizimi Yashka'ya bağlı`, k);
  const onay = ONAY.has(k) && ONAY.get(k).sha256 === h, yedek = YEDEK.has(k) && YEDEK.get(k).sha256 === h;
  S.t(onay || (yedekOlur && yedek), `${baglam}: görsel onaylı yaşlı ork kadın kümesinde değil`, k);
  bagli.push({ baglam, varlik: k, durum: onay ? 'onayli' : yedek ? 'yedek' : 'ONAYSIZ' });
  return onay ? 'onayli' : yedek ? 'yedek' : null;
}

// (2a) öğretici orman: orman.js Yashka'yı gorsel-png 'yashka' ile çizer; p26-orman-png'de 'yashka' anahtarı yok
{ const t = oku('js/orman.js');
  S.t(/yashkaUrl = \(\) => YG\?\.url\('yashka'\)/.test(t), 'orman.js: Yashka portresi gorsel-png url(\'yashka\') değil');
  S.t(!/url\('yashka'\)(?![^\n]*YG)/.test(t.replace(/YG\?\.url\('yashka'\)/g, '')), 'orman.js: p26 paketinden yashka okunuyor');
  S.t(!(await b64('js/p26-orman-png.js', 'yashka')), 'p26-orman-png.js: eski orman Yashka portresi hâlâ yayında');
  await bagla('öğretici orman portresi', 'js/gorsel-png.js', 'yashka'); }
// (2b) anlatıcı yüzü (ui-kalicilik NARR.ocak → npcYuz(k) = gorsel k + '-yuz')
{ const t = oku('js/ui-kalicilik.js'), m = t.match(/ocak: \{ k: '([^']+)', name: 'Şaman Yashka'/);
  if (S.t(m, 'ui-kalicilik NARR.ocak Şaman Yashka satırı bulunamadı')) await bagla('öğretici anlatıcı yüzü', 'js/gorsel-png.js', m[1] + '-yuz'); }
// (2c) Yemin Pazarı diyaloğu (ui-anit ACT.yashka → diyalog kim → gorsel-png kim; npc-kare-png K[kim] göz/ağız kareleri)
{ const t = oku('js/ui-anit.js'), m = t.match(/ACT\.yashka = [\s\S]{0,200}?kim: '([^']+)'/);
  if (S.t(m, 'ui-anit ACT.yashka diyalog kimliği bulunamadı')) {
    await bagla('diyalog portresi', 'js/gorsel-png.js', m[1]);
    const K = (await modul('js/npc-kare-png.js'))[m[1]] || {};
    S.t(Object.keys(K).length, 'npc-kare-png: Yashka göz/ağız kareleri yok');
    for (const kare of Object.keys(K)) await bagla('diyalog canlanma karesi ' + kare, 'js/npc-kare-png.js', `${m[1]}/${kare}`); } }
// (2d) hub2d: yedek çarşı figürü (NPC_HAR, ?sehir=0) ve varsayılan çarşı fotoğrafındaki figür (S2_CARSI_FIGUR)
{ const t = oku('js/hub2d.js');
  const satirlar = [...t.matchAll(/\['(npc-[a-z-]+)', \d+, \d+, \d+, '([a-z_]+)'/g)];
  const yRows = satirlar.filter(x => x[2] === 'yashka');
  S.t(yRows.length >= 2, 'hub2d NPC_HAR: iki çarşı satırında Yashka figürü bekleniyordu', String(yRows.length));
  for (const [, k] of yRows) for (const p of ['_1', '_2']) await bagla(`yedek çarşı dünya figürü (${k}${p})`, 'js/p23-npc-png.js', k + p);
  S.t(!satirlar.some(x => x[1] === 'npc-saman-kragmir'), 'hub2d NPC_HAR: npc-saman-kragmir bir satıra bağlı');
  const F = sabit(t, 'S2_CARSI_FIGUR')?.yashka;
  if (S.t(F && Array.isArray(F.anahtar) && F.anahtar.length, 'hub2d S2_CARSI_FIGUR.yashka yok')) {
    const NB = await modul('js/p23-npc-png.js'), sec = F.anahtar.find(a => NB[a + '_1']);
    for (const a of F.anahtar) if (NB[a + '_1']) for (const p of ['_1', '_2']) if (NB[a + p]) await bagla(`çarşı fotoğrafı figürü (${a}${p})`, 'js/p23-npc-png.js', a + p);
    S.t(sec, 'çarşı fotoğrafı: hiçbir Yashka figür anahtarı modülde yok');
    if (sec !== 'npc-yashka-pazar') S.u(`çarşı fotoğrafı ARA ÇÖZÜM: '${sec}' (yedek çarşı figürü) kullanılıyor; yeni pazar figürü (npc-yashka-pazar) onay bekliyor`);
    S.t(F.x > 0 && F.x < 100 && F.y > 0 && F.y <= 100 && F.h > 3 && F.h < 40, 'çarşı fotoğrafı figür konumu/ölçüsü geçersiz', JSON.stringify(F)); } }
// (2e) Destan VII yoldaşı (savas-birim2d KIMLIK_SAVAS + cozum)
{ const t = oku('js/savas-birim2d.js'), KS = sabit(t, 'KIMLIK_SAVAS')?.['Şaman Yashka'];
  if (S.t(KS, 'savas-birim2d KIMLIK_SAVAS[Şaman Yashka] yok')) {
    const P = await modul(`js/b2d-${KS.ad}.js`), POZ = ['bekleme', 'saldiri-hazirlik', 'saldiri-vurus', 'buyu', 'vurulma', 'yere-dusus', 'zafer'];
    S.t(KS.yedek && P[KS.yedek], 'savaş: yedek çizim yok (yoldaş görünmez olur)', KS.yedek);
    for (const poz of POZ) await bagla(`savaş yoldaşı yedek (${KS.yedek}/${poz})`, `js/b2d-${KS.ad}.js`, `${KS.yedek}/${poz}`, { yedekOlur: true });
    if (P[KS.anahtar]) { for (const poz of POZ) await bagla(`savaş yoldaşı (${KS.anahtar}/${poz})`, `js/b2d-${KS.ad}.js`, `${KS.anahtar}/${poz}`); }
    else S.u(`savaş ARA ÇÖZÜM: '${KS.anahtar}' gömülmedi; Yashka genel kadın Şifacı (${KS.yedek}) ile çiziliyor — YENİ ÇİZİM BEKLİYOR`);
    S.t(!/erkek/.test(KS.anahtar + KS.yedek), 'savaş: Yashka erkek çizim anahtarına bağlı');
    // kod yolu: cozum() yapay yoldaşı adla bu tabloya çözer (t3/cinsiyet seçiminden ÖNCE); Birim2D asıl anahtar yoksa yedeğe düşer
    const coz = t.slice(t.indexOf('export function cozum('), t.indexOf('export function cozum(') + 1500);
    S.t(/const kim = !L && u\.ai && KIMLIK_SAVAS\[u\.name\]/.test(coz) && coz.indexOf('KIMLIK_SAVAS[u.name]') < coz.indexOf('t3Mi('), 'savaş: cozum() KIMLIK_SAVAS\'a t3/cinsiyet seçiminden önce bakmıyor');
    S.t(/P\?\.\[spec\.anahtar\] \? spec\.anahtar : spec\.yedek/.test(t), 'savaş: Birim2D yedek çizime düşmüyor (yoldaş görünmez kalabilir)');
    S.t(KS.sinif === 'sifaci', 'savaş: Yashka sınıfı şifacı değil', KS.sinif); } }

// (3) yasaklı görseller hiçbir yayın modülünde yok (bayt karması) + anahtar adı kodda geçmiyor
{ let tarandi = 0; const JS = join(OYUN, 'js');
  for (const f of readdirSync(JS).filter(f => f.endsWith('.js'))) {
    const t = readFileSync(join(JS, f), 'utf8');
    for (const m of t.matchAll(RX_B64)) { tarandi++; const h = karma(m[0]); if (YASAK_SHA.has(h)) S.t(false, `YASAKLI görsel yayında: ${YASAK_SHA.get(h).ad}`, 'js/' + f); }
    const kod = t.split('\n').map(l => l.replace(/(^|[^:'"`\\])\/\/.*$/, '$1')).join('\n'); // satır yorumları atılır
    S.t(!/['"`]npc-saman-kragmir/.test(kod), 'kodda npc-saman-kragmir anahtarı geçiyor', 'js/' + f); }
  for (const f of ['sw.js', 'index.html', 'kaynak.html']) { const t = readFileSync(join(OYUN, f), 'utf8'); S.t(!/saman-kragmir/.test(t), `${f}: önbellek/önyükleme listesinde erkek şaman`); }
  S.t(tarandi > 1000, 'gömülü görsel taraması beklenenden az', String(tarandi));
  S.bitir({ taranan_gomulu_gorsel: tarandi, bagli: bagli.length, yedek_kullanan: bagli.filter(b => b.durum === 'yedek').length, ayrinti: process.env.AYRINTI ? bagli : undefined }); }
