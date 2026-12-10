// NI-3 — Rehber/arayüz kural metni ↔ kural kaynağı yeniden denetimi (geliştirici denetimi; bağımsız kabul DEĞİL). Hiçbir oyun dosyasına yazmaz.
//   node --experimental-default-type=module tools/kabul/ni3_denetim.mjs <oyun-son> <cikti.json>
// 10.12.2026 güncellemesi: 8, V6, V7 denetimleri yeni duruma göre yazıldı (Muska metni EN anahtarıyla; jeton kaynağı content.js HIZLI_AV_JETON;
// Rehber bölümü kuraldan canlı okuma + konu kapsamı + EN). Eski sürüm V6'da yalnız sabit dosya listesine, V7'de yalnız iki sözcüğe bakıyordu.
// Dayanak: docs/B_KOORDINASYON/kanit_fable/b6/b2_tur2/d_ni3/NI3_DENETIM.md (07.12.2026, 10 bulgu) + V51K (Keşif / Hızlı Av) metinleri.
// Yöntem: kural değerleri shared/*.js'ten içe aktarılır; metinler kaynak dosyalardan statik okunur (şablon ifadeleri dahil).
// Durum: KAPALI (metin kuralla tutarlı / canlı okunuyor) · ACIK (çelişki ya da eksik sürüyor) · BILGI (oyuncuya görünmeyen kalıntı).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const root = resolve(process.argv[2] || 'oyun-son'), cikti = process.argv[3];
const S = n => import(pathToFileURL(resolve(root, 'shared', n + '.js')));
const oku = f => readFileSync(resolve(root, f), 'utf8');
const satir = (f, re) => { const L = oku(f).split('\n'); const i = L.findIndex(l => re.test(l)); return i < 0 ? null : `${f}:${i + 1}`; };
const [items, baskin, katki, content, rules, kesif, clan] = await Promise.all(['items', 'baskin', 'katki', 'content', 'rules', 'kesif', 'clan'].map(S));
const tr = x => String(x).replace('.', ',');
const reh = oku('js/ui-rehber.js'), bas = oku('js/ui-baskin.js'), kal = oku('js/ui-kalicilik.js'), bat = oku('js/ui-battle.js'), esy = oku('js/ui-esya.js'),
  eri = oku('js/ui-erisim.js'), town = oku('js/ui-town.js'), en = oku('js/i18n/en-ui.js'), cc = oku('js/i18n/en-content.js'), kes = oku('js/ui-kesif.js');
const B = []; const ekle = (no, ad, durum, kanit, not = '') => B.push({ no, ad, durum, kanit, not });
const cap = katki.KATKI.cap;

// --- Kural kaynağı (canlı değerler) ---
const kural = {
  UP_CHANCE: items.UP_CHANCE, UP_BREAK: items.UP_BREAK, SAFE_PLUS: items.SAFE_PLUS, MAX_PLUS: items.MAX_PLUS, EMBER_MULT: items.EMBER_MULT, FOG_UP: items.FOG_UP,
  KO_takı_tavanları: items.KO_JEWEL_IDS.map(b => items.maxPlusOf({ b })), BASKIN_tries: baskin.BASKIN.tries,
  BASKIN_baraj_koz: baskin.BASKIN.gifts.map((g, i) => [i + 1, g.filter(x => x.t === 'ember').reduce((a, x) => a + x.n, 0)]).filter(([, n]) => n),
  akin: { emberAt: rules.RULES.akin.emberAt, stoneAt: rules.RULES.akin.stoneAt }, KATKI_cap: cap,
  PREMIUM: content.PREMIUM, KESIF: kesif.KESIF, HAV: kesif.HAV,
};

// --- 07.12 bulguları (1–10) ---
{ const m = bas.match(/export const KOZ_KURAL = '([^']+)'/)?.[1] || '';
  const tamam = /Hasarın sert tavanı yoktur; destek katkısının vardır/.test(m) && m.includes(`en çok ${tr(cap.H)}`) && m.includes(`denetim en çok ${tr(cap.C)}`) && m.includes(`toplamı en çok ${tr(cap.sup)}`) && cap.H === cap.A && cap.A === cap.M;
  const enK = en.split('\n').find(l => l.includes("'Köz kuralı: geçerli katılım")) || '';
  const enTamam = enK.includes(String(cap.H)) && enK.includes(String(cap.C)) && enK.includes(String(cap.sup));
  ekle(1, 'KOZ_KURAL destek tavanları (TR + EN)', tamam && enTamam ? 'KAPALI' : 'ACIK', [satir('js/ui-baskin.js', /export const KOZ_KURAL/), satir('js/i18n/en-ui.js', /'Köz kuralı: geçerli katılım/)], `TR ${tamam}, EN ${enTamam}; KATKI.cap H/A/M ${cap.H}/${cap.A}/${cap.M}, C ${cap.C}, sup ${cap.sup} (metin sabit sayı içerir: kural değişirse elle güncellenmeli)`); }
ekle(2, 'Rehber Dünya Baskını: savaş başı Köz payı ve barajdaki Tav Közü', /Köz: savaştaki katkın[^`]*Köz payı biriktirir/.test(reh) && /BASKIN\.gifts\.map/.test(reh) ? 'KAPALI' : 'ACIK', [satir('js/ui-rehber.js', /Köz: savaştaki katkın/), satir('js/ui-rehber.js', /const BASKIN_KOZ/)]);
ekle(3, 'Rehber Örs: Köz kaynakları, "zorunlu değil", ondalık virgül', /Köz kullanmak zorunlu değildir; Közsüz de artı basılır/.test(reh) && /×\$\{dec\(EMBER_MULT\)\}/.test(reh) && /RULES\.akin\.emberAt/.test(reh) ? 'KAPALI' : 'ACIK', [satir('js/ui-rehber.js', /Köz kullanmak zorunlu değildir/), satir('js/ui-rehber.js', /dec\(EMBER_MULT\)/)]);
ekle(4, 'Akın kartı ve Akın kuralları: emberAt', /RULES\.akin\.emberAt\}\+ puanda Tav Közü/.test(kal) && /RULES\.akin\.emberAt\}\+ puan: \+1 Tav Közü/.test(bat) ? 'KAPALI' : 'ACIK', [satir('js/ui-kalicilik.js', /RULES\.akin\.emberAt/), satir('js/ui-battle.js', /RULES\.akin\.emberAt/)],
  /Günde 3 hak\./.test(kal) ? 'Akın kartındaki "Günde 3 hak." elle yazılmış sabit (kural: modes.js useDaily(p, \'akin\', 3)); şu an tutarlı' : '');
ekle(5, 'Rehber: KO takısı artı tavanı istisnası', /KO takılarında en çok \+\$\{KO_CAP\}/.test(reh) && /maxPlusOf\(\{ b \}\)/.test(reh) ? 'KAPALI' : 'ACIK', [satir('js/ui-rehber.js', /KO takılarında en çok/)], `maxPlusOf: ${JSON.stringify(kural.KO_takı_tavanları)}`);
ekle(6, 'Rehber: ölü UP_BREAK "kırılır" metin dalı', /UP_BREAK/.test(reh) || /kırılır \(\+/.test(reh) ? 'ACIK' : 'KAPALI', [satir('js/ui-rehber.js', /ayrı kırılma yoktur/)], `UP_BREAK tümü 0: ${items.UP_BREAK.every(x => x === 0)}`);
ekle(7, 'Arayüz: "Kırılma! … +5 döndü" kalıntı metni', /Kırılma!/.test(esy) || /Kırılma!/.test(eri) ? 'ACIK' : 'KAPALI', [satir('js/ui-erisim.js', /'anvil\.break'/)], `ui-erisim 'anvil.break' etiketi: ${eri.match(/'anvil\.break': '([^']+)'/)?.[1]}`);
{ const d = clan.CLAN_SHOP?.find?.(x => x.id === 'muska')?.desc ?? oku('shared/clan.js').match(/id: 'muska'[^\n]*desc: '([^']+)'/)?.[1];
  ekle(8, 'Klan dükkânı Muska açıklaması: +6 ve üstü koşulu', new RegExp(`\\+${items.SAFE_PLUS + 1} ve üstünde`).test(d || '') && cc.includes(`"${d}"`) ? 'KAPALI' : 'ACIK', [satir('shared/clan.js', /id: 'muska'/), satir('js/i18n/en-content.js', /"Örste \+6 ve üstünde seviye kaybını önler"/)], `metin: "${d}"; kural: +${items.SAFE_PLUS} ve altında Muska reddedilir (game.js charm-useless); EN içerik sözlüğünde anahtar: ${cc.includes(`"${d}"`)}`); }
{ const m = town.match(/Boss'lardan[^<`]*/)?.[0] || '';
  ekle(9, 'Kasaba: Muska kaynak listesi', /Karaborsa/.test(m) && /Çark/.test(m) && /görev/.test(m) ? 'KAPALI' : 'ACIK', [satir('js/ui-town.js', /Boss'lardan/)], `metin: "${m.trim()}"`); }
{ const y = oku('shared/items.js').split('\n').find(l => /KO takıları \+3 \(SPECIAL maxP\)/.test(l));
  ekle(10, 'items.js kod yorumu "KO takıları +3" (oyuncuya görünmez)', y ? 'BILGI' : 'KAPALI', [satir('shared/items.js', /KO takıları \+3 \(SPECIAL maxP\)/)], y ? `eskimiş yorum sürüyor; gerçek tavan ${Math.min(...kural.KO_takı_tavanları)}. Oyuncu metni değil` : ''); }

// --- 07.12'de "çelişki yok" denenlerin yeniden doğrulanması ---
ekle('D1', 'Baskın hakkı canlı okunuyor (BASKIN.tries)', /BASKIN\.tries/.test(reh) && /BASKIN\.tries/.test(bas) ? 'KAPALI' : 'ACIK', [satir('js/ui-rehber.js', /BASKIN\.tries/), satir('js/ui-baskin.js', /BASKIN\.tries/)], `tries = ${baskin.BASKIN.tries}`);
ekle('D2', 'Premium tablosu PREMIUM\'dan canlı okunuyor', /PREMIUM/.test(reh) && !/Bronz[^`'\n]{0,40}%1[0-9]/.test(reh) ? 'KAPALI' : 'ACIK', [satir('js/ui-rehber.js', /PREMIUM\./)], `PREMIUM (ölçüm anı): ${JSON.stringify(Object.fromEntries(Object.entries(content.PREMIUM).map(([k, v]) => [k, { xp: v.xp, akce: v.akce, drop: v.drop, yakut: !!v.yakut }])))} — Premium tanımı başka görevde değişirse tablo kendiliğinden izler`);
ekle('D3', 'Örs oran tablosu ve güvenli sınır canlı okunuyor', /UP_CHANCE\.map/.test(reh) && /SAFE_PLUS/.test(reh) ? 'KAPALI' : 'ACIK', [satir('js/ui-rehber.js', /UP_CHANCE\.map/)]);

// --- V51K: Keşif / Hızlı Av metinleri (yeni kapsam; 07.12 denetiminde yoktu) ---
const K = kesif.KESIF, H = kesif.HAV;
{ const m = kes.match(/const DUR_AD = (\{[^;]+\});/)?.[1]; const ad = m ? Function(`return ${m}`)() : {};
  const dk = { Dakika: 60000, Saat: 3600000 }; const uy = Object.keys(K.durs).every(k => ad[k] && Number(ad[k][0]) * dk[ad[k][1]] === K.durs[k].ms) && Object.keys(ad).length === Object.keys(K.durs).length;
  ekle('V1', 'Keşif süre kartı adları = KESIF.durs', uy ? 'KAPALI' : 'ACIK', [satir('js/ui-kesif.js', /const DUR_AD/)], 'adlar elle yazılmış (DUR_AD); değerler şu an kuralla birebir'); }
ekle('V2', 'Keşif kilit metni onaylı metinle aynı ve tek kaynaktan', K.lockMsg === 'Şu an keşiftesin. Başka bir yerde savaşamazsın.' && /KESIF\.lockMsg/.test(kes) && en.includes(`'${K.lockMsg}'`) ? 'KAPALI' : 'ACIK', [satir('shared/kesif.js', /lockMsg/), satir('js/i18n/en-ui.js', /Şu an keşiftesin/)]);
ekle('V3', '"Premium 2×" / "Keşif 2×" metni = KESIF.premMult', K.premMult === 2 ? 'KAPALI' : 'ACIK', [satir('js/ui-kesif.js', /Premium 2×/), satir('js/ui-kesif.js', /Keşif 2×/)], `premMult = ${K.premMult}; "2×" elle yazılmış sabit (kural değişirse elle güncellenmeli)`);
ekle('V4', '24 saatlik keşif Premium metni = KESIF.durs.k24.prem', K.durs.k24.prem === 1 && /24 saatlik keşif Premium üyelere açıktır/.test(kes) ? 'KAPALI' : 'ACIK', [satir('js/ui-kesif.js', /24 saatlik keşif Premium/)]);
ekle('V5', 'Hızlı Av Premium günlük hak sayısı canlı okunuyor (HAV.premFree)', /HAV\.premFree/.test(kes) ? 'KAPALI' : 'ACIK', [satir('js/ui-kesif.js', /HAV\.premFree/)], `premFree = ${H.premFree}, cdMs = ${H.cdMs}`);
{ const tokMetin = [...kes.matchAll(/Token: \$\{[^}]+\}/g)].length;
  // 10.12.2026: kaynak tanımlandı (content.js HIZLI_AV_JETON; daily.js 'quest.bonus'). Denetim: shared/ içinde avTok'u artıran dosyalar, sabitin varlığı,
  // toplu ödül satırında önizleme (ui-town.js) ve Rehber'de kaynağın sabitten okunması. Hepsi varsa KAPALI.
  const kaynak = readdirSync(resolve(root, 'shared')).filter(n => n.endsWith('.js')).filter(n => /avTok\s*(\+=|\+\+|=(?!=)\s*(?!0\b))/.test(oku(`shared/${n}`).replace(/avTok: 0/g, '')));
  const J = content.HIZLI_AV_JETON, onizleme = /HIZLI_AV_JETON\.n\} Hızlı Av Tokeni/.test(town), rehberde = /HIZLI_AV_JETON\.tavan/.test(reh) && /HIZLI_AV_JETON\.n/.test(reh);
  const enVar = en.includes("'+{0} Hızlı Av Tokeni'") && en.includes("'Kaldır · Token: {0}'");
  ekle('V6', 'Hızlı Av "Token" metni ↔ jeton kaynağı', kaynak.length && J && onizleme && rehberde && enVar ? 'KAPALI' : 'ACIK', [satir('shared/content.js', /export const HIZLI_AV_JETON/), satir('shared/daily.js', /havTokGain\(p\)/), satir('js/ui-town.js', /const avTokChip/), satir('js/ui-kesif.js', /Token: \$\{tok\}/), satir('js/ui-kesif.js', /Token: \$\{S\.avTok/)],
    `arayüzde ${tokMetin} yerde "Token: N"; shared/ içinde avTok artıran: ${kaynak.length ? kaynak.join(', ') : 'YOK'}; HIZLI_AV_JETON = ${JSON.stringify(J ?? null)}; toplu ödül önizlemesi ${onizleme}; Rehber sabitten okuyor ${rehberde}; EN ${enVar}. Davranış testi: test/birim/hizliav_jeton.mjs (statik denetim davranışı koşmaz)`); }
{ const var_ = /Keşif/.test(reh), hav = /Hızlı Av/.test(reh);
  // Bölüm sayıları kuraldan okumalı (elle yazılmış süre/bekleme/hak olmamalı) ve EN karşılığı bulunmalı.
  const bolum = reh.match(/\{ id: 'kesif'[\s\S]*?\n\n/)?.[0] || '';
  const canli = ['KS.map', 'KESIF.premMult', 'HAV_DK', 'HAV.premFree', 'HIZLI_AV_JETON.tavan'].filter(x => !bolum.includes(x));
  const konu = { 'erken dönüşte ödül yok': /Erken dönersen hiç ödül alamazsın/, 'savaş kilidi': /Keşif sürerken hiçbir savaşa giremezsin/, 'kısa keşif saatlik verim': /Kısa keşfin saatlik verimi daha yüksektir/, 'ortak bekleme': /dakika ortak bekler/, 'token kaynağı': /Token yalnız günlük görevlerin toplu ödülüyle gelir/, 'Premium günlük hak': /Premium üyeler beklemeyi günde/ };
  const eksikKonu = Object.keys(konu).filter(k => !konu[k].test(bolum)), elle = /(300|5 dakika|15 dakika|24 saat|günde 3)/.exec(bolum)?.[0] || null;
  const enEksik = ["'Keşif ve Hızlı Av'", "'Erken dönersen hiç ödül alamazsın.'", "'Premium üyeler beklemeyi günde {0} kez ücretsiz kaldırır; kullanılmayan hak ertesi güne birikmez.'"].filter(k => !en.includes(k));
  ekle('V7', 'Rehber\'de Keşif ve Hızlı Av bölümü', var_ && hav && bolum && !canli.length && !eksikKonu.length && !elle && !enEksik.length ? 'KAPALI' : 'ACIK', [satir('js/ui-rehber.js', /\{ id: 'kesif'/), satir('js/i18n/en-ui.js', /'Keşif ve Hızlı Av'/)],
    `ui-rehber.js "Keşif": ${var_}, "Hızlı Av": ${hav}; bölüm ${bolum ? 'var' : 'YOK'}; kuraldan okunmayan: ${JSON.stringify(canli)}; eksik konu: ${JSON.stringify(eksikKonu)}; elle yazılmış sayı: ${elle}; EN eksik: ${JSON.stringify(enEksik)}. Kural (ölçüm anı): süreler ${Object.entries(K.durs).map(([k, d]) => `${k}=${d.ms / 60000}dk×${d.w}`).join(' ')}, premMult ${K.premMult}, cdMs ${H.cdMs}, premFree ${H.premFree}`); }
{ const trSet = ['24 saatlik keşif Premium üyelere açıktır.', 'Premium hakkı kullanıldı: bekleme kalktı.', 'Token kullanıldı: bekleme kalktı.', 'Keşif ödülü hazır', 'Tamamlandı: ödül seni bekliyor'];
  const eksik = trSet.filter(t => !en.includes(`'${t}'`));
  ekle('V8', 'Keşif/Hızlı Av kural metinlerinin EN karşılığı (örnek 5 dize)', eksik.length ? 'ACIK' : 'KAPALI', [], eksik.length ? `EN sözlükte tam anahtar olarak bulunamayan: ${JSON.stringify(eksik)} (parçalı/şablonlu çeviri olabilir; tarayıcıda EN turu ile doğrulanmalı)` : '5/5 bulundu'); }

const say = d => B.filter(b => b.durum === d).length;
const R = { arac: 'tools/kabul/ni3_denetim.mjs', sinif: 'geliştirici denetimi — bağımsız kabul DEĞİL', kok: root, kural, bulgular: B, ozet: { toplam: B.length, KAPALI: say('KAPALI'), ACIK: say('ACIK'), BILGI: say('BILGI'), acik_listesi: B.filter(b => b.durum === 'ACIK').map(b => `${b.no}: ${b.ad}`) } };
if (cikti) writeFileSync(cikti, JSON.stringify(R, null, 1) + '\n');
for (const b of B) console.log(String(b.no).padEnd(3), b.durum.padEnd(7), b.ad, b.not ? `— ${b.not}` : '');
console.log(JSON.stringify(R.ozet));
