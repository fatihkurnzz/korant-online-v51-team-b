// Git gerektirmeyen replay uyumu: test/uyum/kayitlar/*.json.gz içindeki, ESKİ motor sürümleriyle (V11, V19, V82, V90) gerçek
// battle.start dispatch'iyle başlamış savaş kayıtlarını GÜNCEL motorda yeniden oynatır. Her kayıt kendi setup.v'si ile oynar
// (motor sürüm kapıları kayda göre seçilir); özet (summary) ve tam olay akışının sha256'sı, kaydı üreten eski motorunkiyle aynı olmalı.
//   node --experimental-default-type=module test/uyum/replay_kayit.mjs [oyun-son] [kayit_klasoru]
// Kayıtlar test/uyum/kayit_uret.mjs ile bir kez üretildi (docs/fable/kanit/replay_kayit/OZET.json).
import { resolve, join, dirname } from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url'; import fs from 'node:fs'; import zlib from 'node:zlib';
import { kanon, sha, olayOzeti } from './kayit_ortak.mjs';
const kok = resolve(process.argv[2] || 'oyun-son'), klasor = resolve(process.argv[3] || join(dirname(fileURLToPath(import.meta.url)), 'kayitlar'));
const Nw = await import(pathToFileURL(resolve(kok, 'shared', 'battle.js')));
const GEREKEN = ['arena', 'stage', 'banner', 'anit', 'depth', 'kule', 'well']; // en az bu kiplerde kayıt olmalı (kuşatma: varsa denetlenir)
const dosyalar = fs.readdirSync(klasor).filter(f => f.endsWith('.json.gz')).sort();
const hata = [], ozet = { guncel_motor: Nw.ENGINE_V, dosya: {}, kip: {}, toplam: 0, esit: 0 };
for (const f of dosyalar) {
  const D = JSON.parse(zlib.gunzipSync(fs.readFileSync(join(klasor, f))).toString('utf8'));
  const F = (ozet.dosya[f] = { etiket: D.etiket, motor: D.motor, kayit: D.kayitlar.length, esit: 0, kipler: {} });
  if (D.motor > Nw.ENGINE_V) hata.push(`${f}: kayıt motoru ${D.motor} > güncel ${Nw.ENGINE_V}`);
  for (const k of D.kayitlar) { ozet.toplam++;
    const ad = `${f} ${k.mode} L${k.level} ${k.faction} seed ${k.seed}`;
    F.kipler[k.mode] = (F.kipler[k.mode] || 0) + 1; ozet.kip[k.mode] = (ozet.kip[k.mode] || 0) + 1;
    if (k.setup?.v !== D.motor) { hata.push(`${ad}: setup.v ${k.setup?.v} ≠ dosya motoru ${D.motor}`); continue; }
    let oz; try { oz = olayOzeti(Nw, k.setup, k.actions); } catch (e) { hata.push(`${ad}: güncel motor hata attı: ${e.message}`); continue; }
    if (!oz.r.ok) { hata.push(`${ad}: güncel motor replay reddetti (${oz.r.reason})`); continue; }
    if (oz.ozetHash !== k.summaryHash) { hata.push(`${ad}: özet farklı`); continue; }
    if (kanon(JSON.parse(JSON.stringify(oz.r.summary))) !== kanon(k.summary)) { hata.push(`${ad}: özet (JSON) farklı`); continue; }
    if (oz.hash !== k.eventHash || oz.olay !== k.events) { hata.push(`${ad}: olay akışı farklı (${oz.olay}/${k.events} olay)`); continue; }
    F.esit++; ozet.esit++;
  }
}
for (const m of GEREKEN) if (!ozet.kip[m]) hata.push(`kayıt yok: ${m}`);
if (!dosyalar.length) hata.push('kayıt dosyası yok: ' + klasor);
ozet.kayit_sha256 = Object.fromEntries(dosyalar.map(f => [f, sha(fs.readFileSync(join(klasor, f)))]));
console.log(JSON.stringify({ gecti: !hata.length, ...ozet, hata: hata.slice(0, 50), hata_sayisi: hata.length }, null, 1));
process.exit(hata.length ? 1 : 0);
