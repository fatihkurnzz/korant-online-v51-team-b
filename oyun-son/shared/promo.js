// Promosyon kodları: her kod HESAP başına bir kez kullanılır. İki kayıt tutulur: karakterde p.promo[kod özeti] = zaman
// (eski kayıtlarla uyum; geçmiş kullanımlar olduğu gibi kalır, ödül geri alınmaz) ve hesap düzeyinde paylaşılan belge
// (coll 'acct_promo', anahtar `${hesap}|${özet}`). Hesap belgesi oyuncu kaydıyla AYNI commit'te "yeni olmalı" (ver: null)
// koşuluyla yazılır: hesabın başka karakteri aynı anda kullanırsa commit'lerden yalnız biri tutar, öbürü yeniden denemede
// 'used-code' alır. Eski sürümde işaret yalnız karakterdeydi; aynı hesap her karakteriyle kodu yeniden kullanabiliyordu.
// Kodlar düz yazı olarak
// tutulmaz (istemciye sunulan dosyada okunmasın): büyük harfe çevrilmiş kodun FNV-1a özeti anahtardır. Yeni kod eklemek
// için: node -e "…" ile özetini al, aşağıya ödülüyle yaz. until: son kullanım (ms, 0 = süresiz).
import { fail, grantAll } from './util.js';
import { acctGet } from './account.js';

export const promoKey = code => { let x = 2166136261; for (const c of String(code).trim().toLocaleUpperCase('tr-TR').replace(/İ/g, 'I').replace(/\s+/g, '')) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); };
const CODES = {
  '3r8rv2':  { give: [{ t: 'yakut', n: 100 }, { t: 'stone', g: 1, n: 3 }], until: 0 },   // açılış kodu
  '1k9ojij': { give: [{ t: 'akce', n: 20000 }, { t: 'charm', n: 1 }], until: 0 },         // Yemin Pazarı kodu
};

export const PROMO_HANDLERS = {
  'promo.redeem'(p, { code }, env) {
    if (typeof code !== 'string' || code.length < 3 || code.length > 32) fail('bad-code', 'Kodu doğru yaz.');
    const k = promoKey(code), C = Object.hasOwn(CODES, k) ? CODES[k] : null;
    if (!C || (C.until && env.now > C.until)) fail('bad-code', 'Bu kod geçersiz ya da süresi dolmuş.');
    p.promo ||= {};
    if (Object.hasOwn(p.promo, k) && p.promo[k]) fail('used-code', 'Bu kodu zaten kullandın.');
    p.promo[k] = env.now;
    return { loot: grantAll(p, C.give, { nt: 1 }) };
  },
};

// Hesap düzeyi tek kullanım (world.js dispatch; ctx.acct = hesap anahtarı: sunucuda oturumun hesabı, yerel kipte 'local').
// ctx.acct verilmeyen çağrılarda (hesapsız doğrudan dispatch: araçlar, benzetimler) yalnız karakter işareti denetlenir.
export const PROMO_COLL = 'acct_promo';
const KULLANILDI = () => fail('used-code', 'Bu kodu zaten kullandın.');
export const PROMO_WORLD = {
  async 'promo.redeem'(ctx, p, a) {
    const code = a?.code;
    if (ctx.acct && typeof code === 'string' && code.length >= 3 && code.length <= 32) {
      const k = promoKey(code);
      if (Object.hasOwn(CODES, k)) {
        const id = ctx.acct + '|' + k;
        if (await ctx.store.get(PROMO_COLL, id)) KULLANILDI();
        // Eski kayıt uyumu: hesap belgesi yokken hesabın başka bir karakteri kodu daha önce kullanmışsa hesap kullanmış sayılır
        for (const cid of (await acctGet(ctx.store, ctx.acct)).doc.chars) {
          if (String(cid) === String(ctx.pid)) continue;
          const r = await ctx.store.byId(cid); if (r?.state?.promo && Object.hasOwn(r.state.promo, k) && r.state.promo[k]) KULLANILDI();
        }
        const r = PROMO_HANDLERS['promo.redeem'](p, a, ctx); // geçersiz/süresi dolmuş kod ve bu karakterin işareti burada reddedilir
        ctx.ops.push({ t: 'put', coll: PROMO_COLL, id, doc: { at: ctx.now, pid: String(ctx.pid) }, ver: null, k1: ctx.acct, n1: ctx.now });
        return r;
      }
    }
    return PROMO_HANDLERS['promo.redeem'](p, a, ctx);
  },
};
