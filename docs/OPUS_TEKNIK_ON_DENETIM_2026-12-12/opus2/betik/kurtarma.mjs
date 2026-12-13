// OPUS2 — işlem kurtarma sınırları: yanıtı kaybolan (ya da 20 sn zaman aşımına düşen, api.js:51) bir işlemi kullanıcı yeniden gönderirse
// ne olur? Her işlem aynı yükle ART ARDA iki kez (önce sunucu A, sonra B) gönderilir; ilk ve ikinci gönderimin durum farkı ölçülür.
// Sınıf: TEK (ikincisi ret ya da etkisiz) · CIFT (ikincisi de uygulandı: kurtarmada çift uygulama) · ATLANDI (ön koşul kurulamadı).
// node kurtarma.mjs [mem|pg]
import { ortam, saat, zengin, esya } from './ortam.mjs';
import { merchantShelves } from '../../oyun-son/shared/npc.js';
import { SHOP } from '../../oyun-son/shared/content.js';
const tur = process.argv[2] || 'mem'; const E = await ortam(tur); const out = { tur, satir: [] }; const kod = r => r.j.ok ? 'ok' : r.j.code;
const ozet = s => ({ akce: s.akce, yakut: s.yakut || 0, energy: s.energy, items: s.items.length, hp: s.pots?.hp ?? null, stones: JSON.stringify(s.stones), toz: s.toz, shards: JSON.stringify(s.shards || {}), welcome: !!s.welcome, gift: !!s.daily?.gift });
const fark = (a, b) => Object.fromEntries(Object.keys(a).filter(k => a[k] !== b[k]).map(k => [k, [a[k], b[k]]]));
async function ikiKez(ad, X, type, yuk, hazirla) {
  try {
    if (hazirla) await hazirla();
    const s0 = ozet(await X.kayit()); const r1 = await X.act(type, yuk(), 0); const s1 = ozet(await X.kayit());
    const r2 = await X.act(type, yuk(), 1); const s2 = ozet(await X.kayit());
    const d1 = fark(s0, s1), d2 = fark(s1, s2);
    const sinif = !r1.j.ok ? 'ATLANDI' : (r2.j.ok && Object.keys(d2).length) ? 'CIFT' : 'TEK';
    out.satir.push({ ad, type, sinif, ilk: kod(r1), ikinci: kod(r2), ilkFark: d1, ikinciFark: d2, neden: !r1.j.ok ? r1.j.message : undefined });
  } catch (e) { out.satir.push({ ad, type, sinif: 'ATLANDI', HATA: String(e.message).slice(0, 200) }); }
}
let yukId;
try {
  const zen = s => { zengin({ lvl: 40, akce: 5_000_000, yakut: 5000 })(s); s.energy = 50; s.toz = 100000; s.shards = { kor: 100, ayaz: 100, simsek: 100 }; s.pots = s.pots || { hp: 0, mp: 0 }; };
  const X = await E.oyuncu('KurX' + tur, { yama: zen }), Y = await E.oyuncu('KurY' + tur, { yama: zen }), R = await E.oyuncu('KurR' + tur, { yama: zen });
  await X.act('ping', {}, 0);
  const shelf = merchantShelves(await X.kayit(), saat.T);
  await ikiKez('İksir alımı (Tüccar)', X, 'npc.pot', () => ({ k: 'hp', n: 1 }));
  await ikiKez('Tüccar malı (malzeme)', X, 'npc.buy', () => ({ id: shelf.mats[0]?.id }));
  await ikiKez('Tüccar malı (silah)', X, 'npc.buy', () => ({ id: shelf.weapons[0]?.id }));
  await ikiKez('Yakut dükkânı', X, 'shop.buy', () => ({ id: SHOP.find(s => s.id !== 'ticket')?.id }));
  await ikiKez('Karaborsa rafı', X, 'karaborsa.buy', () => ({ i: 0 }));
  await ikiKez('Han çorbası', X, 'han.drink', () => ({ id: 'corba' }), async () => { await E.yama(X.pid, s => { s.energy = 10; }); });
  await ikiKez('Çark (parça)', X, 'wheel.spin', () => ({ k: 'kor' }));
  await ikiKez('Örs taşı üretimi', X, 'anvil.craft', () => ({ g: 0, n: 1 }));
  await ikiKez('Günlük giriş ödülü', X, 'daily.gift', () => ({}));
  let sat; await ikiKez('Eşya satışı (Tüccar)', X, 'item.sell', () => ({ ids: [sat] }), async () => { const s = await X.kayit(); sat = s.items.at(-1)?.id; });
  let par; await ikiKez('Eşya parçalama', X, 'item.dismantle', () => ({ ids: [par] }), async () => { const s = await X.kayit(); par = s.items.at(-1)?.id; });
  // Klan bağışı
  await Y.act('clan.create', { name: 'KurKlan' + tur }, 0);
  await ikiKez('Klan bağışı', Y, 'clan.donate', () => ({ n: 1000 }));
  // Pazar: ilan ver (aynı eşya), sonra başka oyuncu satın alır
  let ilanEsya; await ikiKez('Pazara ilan', R, 'market.sell', () => ({ id: ilanEsya, price: 500 }), async () => { const s = await E.yama(R.pid, esya('w:sword:2', 1, 0)); ilanEsya = s.items.at(-1)?.id; });
  const mine = (await R.act('market.mine', {}, 0)).j.result; const ilanId = (mine?.list || mine?.mine || mine || [])[0]?.id;
  await ikiKez('Pazardan alım', X, 'market.buy', () => ({ id: ilanId }));
  // Posta ödülü: hoş geldin postası (mail.list'te), talep
  await ikiKez('Posta ödülü talebi', Y, 'mail.claim', () => ({ id: yukId }), async () => { const l = (await Y.act('mail.list', {}, 0)).j.result?.mail || []; const w = l.find(m => m.system && m.give?.length); if (w) yukId = w.id; });
  out.hatalar = E.hatalar.slice(0, 5);
} catch (e) { out.HATA = e.stack; } finally { await E.kapat(); }

out.ozet = out.satir.reduce((m, x) => (m[x.sinif] = (m[x.sinif] || 0) + 1, m), {});
console.log(JSON.stringify(out, null, 1));
