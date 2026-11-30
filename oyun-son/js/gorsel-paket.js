// OTOMATİK ÜRETİLİR (tools/dosya/gorsel_paketle.mjs) — elle düzenleme. Dosya sınırı (docs/fable/DOSYA_SINIRI.md):
// birlikte gösterilen küçük görsel takımları js/gp-<takım>.js modüllerindedir (baytlar aynı, data: URI).
// gp(yol): <img> için öznitelik dizesi. Takım modülü yüklüyse src="data:…"; yüklü değilse indirmeyi başlatır ve data-gp="yol" döner,
// modül inince belgede bekleyen img[data-gp] öğelerine src yazılır. Takımda olmayan yol için src="yol" (eski davranış).
const TAKIM = {"img/p27/yakut_1_avuc.webp":"p27-yakut","img/p27/yakut_2_kese.webp":"p27-yakut","img/p27/yakut_3_sandik.webp":"p27-yakut","img/p27/yakut_4_kupu.webp":"p27-yakut","img/p27/yakut_5_hazine.webp":"p27-yakut","img/p27/yakut_6_hakan.webp":"p27-yakut","img/p27/yakut_karti_arma.webp":"p27-yakut","img/silah/asa-insan.webp":"silah","img/silah/asa-ork.webp":"silah","img/silah/hancer-insan.webp":"silah","img/silah/hancer-ork.webp":"silah","img/silah/kalkan-insan.webp":"silah","img/silah/kalkan-ork.webp":"silah","img/silah/tirpan-insan.webp":"silah","img/silah/tirpan-ork.webp":"silah","img/p28/han_hanci.webp":"p28-han","img/p28/han_icecek_enerji.webp":"p28-han","img/p28/han_icecek_exp.webp":"p28-han","img/p28/han_icecek_saldiri.webp":"p28-han","img/p28/han_icecek_savunma.webp":"p28-han","img/p28/pet_elentha_at.webp":"p28-ahir","img/p28/pet_elentha_sahin.webp":"p28-ahir","img/p28/pet_elentha_aslan.webp":"p28-ahir","img/p28/pet_kragmir_kurt.webp":"p28-ahir","img/p28/pet_kragmir_domuz.webp":"p28-ahir","img/p28/pet_kragmir_ejder.webp":"p28-ahir","img/p28/anit_bayrak_elentha.webp":"p28-anit","img/p28/anit_bayrak_kragmir.webp":"p28-anit","img/p28/anit_zafer_sandigi.webp":"p28-anit"};
const MOD = {}, YUK = {};
const doldur = () => { if (typeof document === 'undefined') return;
  for (const im of document.querySelectorAll('img[data-gp]')) { const y = im.getAttribute('data-gp'), m = MOD[TAKIM[y]]; if (m && m[y]) { im.src = m[y]; im.removeAttribute('data-gp'); } } };
const yukle = t => (YUK[t] ||= import(`./gp-${t}.js`).then(m => { MOD[t] = m.default; doldur(); }, () => { YUK[t] = null; }));
/** Takım görselini önceden indirir (isteğe bağlı). */
export const gpYukle = yol => TAKIM[yol] ? yukle(TAKIM[yol]) : Promise.resolve();
/** <img> öznitelik dizesi: src="…" ya da (takım henüz inmediyse) data-gp="…". */
export const gp = yol => { const t = TAKIM[yol]; if (!t) return `src="${yol}"`; const m = MOD[t]; if (m && m[yol]) return `src="${m[yol]}"`; yukle(t); return `data-gp="${yol}"`; };
