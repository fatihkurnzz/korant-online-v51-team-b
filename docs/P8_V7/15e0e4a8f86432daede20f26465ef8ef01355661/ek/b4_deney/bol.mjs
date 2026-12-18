// B4 deneyi: astra.bin ve kit.bin'i çekirdek (başkente dek) + ertelenen olarak böler. Yalnız deney ağacında çalışır.
// Kullanım: node bol.mjs <oyun-son kökü> [--yaz]
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const K = process.argv[2], YAZ = process.argv.includes('--yaz');
const { ASTRA } = await import(path.resolve(K, 'js/astra-dizin.js'));
const { KIT } = await import(path.resolve(K, 'js/kit-dizin.js'));
const sonda = new Set(JSON.parse(fs.readFileSync(new URL('./sonda_anahtar.json', import.meta.url))));
// Çekirdek: açılıştan başkente dek ekranda görülen anahtarlar (r4_anahtar_sonda, iki halk) + eşzamanlı (dize) tüketicilerin aileleri
// (heroBust: kahraman:*, konusan: npc:*-yuz, ortam: ui:prop_*, combat durum simgesi: durum:*, simge:*) + aynı denetimin kardeşleri.
const astraCek = k => sonda.has(k) || /^(kahraman|durum|simge):/.test(k) || /^npc:.*-yuz$/.test(k) || /^ui:prop_/.test(k)
  || /^ui:ui_(elentha|kragmir)_(slot_|tooltip_|portrait_ring)/.test(k) || /^sahne:secim-/.test(k) || k === 'vfx:ui_click_spark';
const kitCek = k => sonda.has('kit:' + k) || /^(elentha|kragmir)_(savas_butonu|alt_kisayol|karakter_karti|kaynak_grubu|sehir_basligi|sohbet|ana_cerceve|baslik_kemer|buton_birincil|liste_satiri|sekme)/.test(k)
  || /^nb3_(hair|beard|a|w|j|bos)_/.test(k) || /^portre_kragmir_/.test(k) || /^(buton_|girdi_|ilerleme_|tooltip_|kaydirma_)/.test(k) || /^nb5_/.test(k) || /^nb4_pirinc$/.test(k);
const bol = (bin, parcalar, cek, ad) => {
  const b = fs.readFileSync(path.resolve(K, bin)); const out = { c: [], e: [] };
  for (const [k, o, n] of parcalar) out[cek(k) ? 'c' : 'e'].push([k, b.subarray(o, o + n)]);
  const yap = (liste, son) => { let o = 0; const v = []; const parca = []; for (const [k, buf] of liste) { v.push([k, o, buf.length]); parca.push(buf); o += buf.length; }
    const tum = Buffer.concat(parca), h = crypto.createHash('sha256').update(tum).digest('hex'); const dosya = `img/r4/${ad}-${son}.bin`;
    if (YAZ) fs.writeFileSync(path.resolve(K, dosya), tum); return { u: dosya + '?v=' + h.slice(0, 10), n: tum.length, h, v }; };
  return { c: yap(out.c, 'c'), e: yap(out.e, 'e') };
};
const A = bol('img/r4/astra.bin', ASTRA.v, astraCek, 'astra');
const kitV = KIT.parts.map(([k, o, n]) => [k, o, n]);
const Kt = bol('img/r4/kit.bin', kitV, kitCek, 'kit');
Kt.c.v = Kt.c.v.map(([k, o, n]) => ['kit:' + k, o, n]); Kt.e.v = Kt.e.v.map(([k, o, n]) => ['kit:' + k, o, n]);
const ozet = x => `${x.v.length} parça ${(x.n / 1e6).toFixed(2)} MB`;
console.log('astra çekirdek', ozet(A.c), '| ertelenen', ozet(A.e)); console.log('kit çekirdek', ozet(Kt.c), '| ertelenen', ozet(Kt.e));
if (YAZ) fs.writeFileSync(path.resolve(K, 'js/b4-bol-dizin.js'), '// ÜRETİLMİŞ (B4 deneyi, bol.mjs). Elle düzenleme.\nexport const BOL = ' + JSON.stringify({ astra: A.c, astraErt: A.e, kit: Kt.c, kitErt: Kt.e }) + ';\n');
