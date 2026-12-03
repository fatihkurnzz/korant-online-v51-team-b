// B2-01 (Opus) yalnız ölçüm: koşucuların eşya kurulumuna örnek (k) × yuva tohumlu `x` ekler → nadir/eşsiz yan stat zarı örneklenir.
// Kaynak dosyalar DEĞİŞMEZ; süreç içi ESM yükleme kancası. Kullanım: node --import ./subrnd_kanca.mjs r28_actual.mjs ...
// SUBRND_TUZ (isteğe bağlı) zar ailesini değiştirir (geliştirme/doğrulama ayrımı için).
import { register } from 'node:module';
if (process.env.SUBRND !== '0') register('data:text/javascript,' + encodeURIComponent(`
const TUZ = ${JSON.stringify(process.env.SUBRND_TUZ || '0')};
const ek = "x:(Math.imul((k>>>0)+1,2654435761)^Math.imul([...(x.slot+'#'+" + JSON.stringify(TUZ) + ")].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7),40503))>>>0";
export async function load(url, ctx, next) {
  const r = await next(url, ctx);
  if (!/(r28_actual|meydan_kalibre)\\.mjs$/.test(url)) return r;
  let s = String(r.source), n = 0;
  s = s.replace(/it:\\{id:p\\.nextItem\\+\\+,b:x\\.b,g:x\\.g,p:x\\.p/g, m => (n++, m + ',' + ek));
  if (!n) throw Error('subrnd_kanca: kalıp bulunamadı ' + url);
  return { ...r, source: s, shortCircuit: true };
}`));
