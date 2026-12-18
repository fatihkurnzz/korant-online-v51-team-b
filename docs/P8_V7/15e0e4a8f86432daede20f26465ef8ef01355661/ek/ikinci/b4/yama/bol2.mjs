// B4 deneyi (ikinci tur): astra.bin ve kit.bin'i dört parçaya böler. Yalnız deney ağacında çalışır; ürüne girmez.
//   çekirdek (her oyuncu, açılışta) · halk eki Elentha (S) · halk eki Kragmir (O) · ertelenen (başkentten sonra).
// Çekirdek/ertelenen ayrımı önceki deneyle (ek/b4_deney/bol.mjs) aynı. Yeni olan: çekirdekteki karşı halka ait, yalnız CSS değişkeniyle
// tüketilen parçalar (eşzamanlı dize tüketen aileler ve karşı halkın sonda koşusunda görülen anahtarlar HARİÇ) halk ekine ayrılır.
// Dönen tek halklı oyuncu açılışta yalnız kendi ekini, karşı eki ertelenenle birlikte indirir. Yeni oyuncu iki eki de açılışta alır.
// Kullanım: node bol2.mjs <oyun-son kökü> [--yaz]
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const K = process.argv[2], YAZ = process.argv.includes('--yaz');
const { ASTRA } = await import(path.resolve(K, 'js/astra-dizin.js'));
const { KIT } = await import(path.resolve(K, 'js/kit-dizin.js'));
const sonda = new Set(JSON.parse(fs.readFileSync(new URL('./sonda_anahtar.json', import.meta.url))));
// halka göre sonda (ek/b4/anahtar_{urun,deney}_{0,1}.json birleşimi): S = Elentha koşusunda, O = Kragmir koşusunda çizilen anahtarlar
const SH = JSON.parse(fs.readFileSync(new URL('./sonda_halk.json', import.meta.url))), sondaS = new Set(SH.S), sondaO = new Set(SH.O);
const astraCek = k => sonda.has(k) || /^(kahraman|durum|simge):/.test(k) || /^npc:.*-yuz$/.test(k) || /^ui:prop_/.test(k)
  || /^ui:ui_(elentha|kragmir)_(slot_|tooltip_|portrait_ring)/.test(k) || /^sahne:secim-/.test(k) || k === 'vfx:ui_click_spark';
const kitCek = k => sonda.has('kit:' + k) || /^(elentha|kragmir)_(savas_butonu|alt_kisayol|karakter_karti|kaynak_grubu|sehir_basligi|sohbet|ana_cerceve|baslik_kemer|buton_birincil|liste_satiri|sekme)/.test(k)
  || /^nb3_(hair|beard|a|w|j|bos)_/.test(k) || /^portre_kragmir_/.test(k) || /^(buton_|girdi_|ilerleme_|tooltip_|kaydirma_)/.test(k) || /^nb5_/.test(k) || /^nb4_pirinc$/.test(k);
const esz = k => /^(kahraman|durum|simge):/.test(k) || /^npc:.*-yuz$/.test(k) || /^ui:prop_/.test(k);
const halk = k => { const x = k.toLowerCase(); return /elentha|sancak/.test(x) ? 'S' : /kragmir|ocak/.test(x) ? 'O' : ''; };
// tam anahtar (kit için 'kit:' önekli) → hangi parça
// halk eki: o halka ait, eşzamanlı aileden değil ve KARŞI halkın koşusunda açılıştan başkente dek görülmemiş çekirdek parçası
const yer = (tam, cek) => { if (!cek) return 'e'; const h = halk(tam); if (!h || esz(tam)) return 'c'; return (h === 'S' ? sondaO : sondaS).has(tam) ? 'c' : h; };
function bol(bin, parcalar, cek, ad, onek) {
  const b = fs.readFileSync(path.resolve(K, bin)), out = { c: [], S: [], O: [], e: [] };
  for (const [k, o, n] of parcalar) out[yer(onek + k, cek(k))].push([onek + k, b.subarray(o, o + n)]);
  const yap = (liste, son) => { let o = 0; const v = [], parca = []; for (const [k, buf] of liste) { v.push([k, o, buf.length]); parca.push(buf); o += buf.length; }
    const tum = Buffer.concat(parca), h = crypto.createHash('sha256').update(tum).digest('hex'), dosya = `img/r4/${ad}-${son}.bin`;
    if (YAZ) fs.writeFileSync(path.resolve(K, dosya), tum); return { u: dosya + '?v=' + h.slice(0, 10), n: tum.length, h, v }; };
  return { c: yap(out.c, 'c'), S: yap(out.S, 'cs'), O: yap(out.O, 'co'), e: yap(out.e, 'e') };
}
const A = bol('img/r4/astra.bin', ASTRA.v, astraCek, 'astra', '');
const Kt = bol('img/r4/kit.bin', KIT.parts.map(([k, o, n]) => [k, o, n]), kitCek, 'kit', 'kit:');
const oz = x => `${x.v.length} parça ${(x.n / 1e6).toFixed(2)} MB`;
for (const [ad, X] of [['astra', A], ['kit', Kt]]) console.log(ad, 'çekirdek', oz(X.c), '| Elentha eki', oz(X.S), '| Kragmir eki', oz(X.O), '| ertelenen', oz(X.e));
if (YAZ) fs.writeFileSync(path.resolve(K, 'js/b4-bol-dizin.js'), '// ÜRETİLMİŞ (B4 deneyi ikinci tur, bol2.mjs). Elle düzenleme.\nexport const BOL = ' +
  JSON.stringify({ astra: A.c, astraS: A.S, astraO: A.O, astraErt: A.e, kit: Kt.c, kitS: Kt.S, kitO: Kt.O, kitErt: Kt.e }) + ';\n');
