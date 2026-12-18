// Koşu kanıtından kilometre taşı tablosu (olaylar.jsonl → markdown). Ham günlük gönderilmez; bu özet gönderilir.
import { readFileSync, existsSync } from 'node:fs';
const dir = process.argv[2];
const L = readFileSync(dir + '/olaylar.jsonl', 'utf8').trim().split('\n').map(JSON.parse);
const oz = existsSync(dir + '/ozet.json') ? JSON.parse(readFileSync(dir + '/ozet.json', 'utf8')) : null;
const satir = [], ilk = (f, ad) => { const e = L.find(f); if (e) satir.push([ad, e.gun, e.lvl ?? '', e.k]); };
ilk(e => e.tur === 'ILK_SILAH', 'İlk silah (tüccar)'); ilk(e => e.tur === 'KUSANMA', 'Kuşanma');
ilk(e => e.tur === 'OGRETICI_ADIM' && e.adim === 'child', 'Küçük Bran'); ilk(e => e.tur === 'DEV_SOLUCAN', 'Dev Solucan (öğretici)');
ilk(e => e.tur === 'OGRETICI_ADIM' && e.adim === 'rescue', 'Bran kurtarıldı'); ilk(e => e.tur === 'OGRETICI_SONUC' && e.tamam, 'Öğretici tamam');
ilk(e => e.tur === 'YOL', 'Uzmanlık yolu (10)');
for (const z of ['1-5', '1-25', '2-25', '3-25', '4-25']) ilk(e => e.tur === 'SEFER' && e.id === z && e.win, `Olağan ${z}`);
for (const m of ['m13', 'm17', 'm56']) ilk(e => e.tur === 'ANA_GOREV' && e.id === m, `Ana görev ${m}`);
for (let c = 1; c <= 8; c++) ilk(e => e.tur === 'DESTAN_BITTI' && e.id === c, `Destan ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][c]}`);
ilk(e => e.tur === 'GUN' && e.lvl >= 65, '65. seviye (gün sonu)');
for (const t of ['Çetin', 'Yaman']) for (const z of ['1-1', '1-25', '2-25', '3-25', '4-25']) ilk(e => e.tur === 'SEFER' && e.id === `${t} ${z}` && e.win, `${t} ${z}`);
// zorlu cepheler: 2+ kayıp
const m = {}; for (const e of L.filter(e => e.tur === 'SEFER')) { const x = (m[e.id] ||= { w: 0, l: 0, g0: e.gun, g1: e.gun, l0: e.lvl, l1: e.lvl }); e.win ? x.w++ : x.l++; x.g1 = e.gun; x.l1 = e.lvl; }
const zor = Object.entries(m).filter(([, x]) => x.l >= 2).map(([id, x]) => `| ${id} | ${x.l} | ${x.w} | ${x.l0}→${x.l1} | ${x.g0}→${x.g1} |`);
const ret = {}; for (const e of L.filter(e => e.tur === 'SEFER_RED' || e.tur === 'KUSUR_ADAYI' || e.tur === 'SAVAS_HAMLE_RED' || e.tur === 'MEYDAN_LISTE_RED')) { const k = e.tur + ' ' + (e.kod || ''); ret[k] = (ret[k] || 0) + 1; }
console.log(`### ${dir}\n`);
if (oz) console.log(`Sonuç: **${oz.sonuc}** · oyun günü ${oz.gun} · seviye ${oz.lvl} · yol ${oz.yol} · Destan ${Object.keys(oz.destan).length}/8 · ana görev ${oz.mq.length} · Çetin ${oz.cetin}/100 · Yaman ${oz.yaman}/100 · cephe ${JSON.stringify(oz.cephe)} · savaş ${oz.savas} (zafer ${oz.zafer}) · komut ${oz.komut} · kusur adayı ${oz.kusurAdayi}\n`);
console.log('| Kilometre taşı | Oyun günü | Seviye | Komut no |\n|---|---:|---:|---:|'); for (const r of satir) console.log(`| ${r.join(' | ')} |`);
console.log('\nZorlu cepheler (≥2 kayıp):\n\n| Aşama | Kayıp | Zafer | Seviye | Gün |\n|---|---:|---:|---|---|'); console.log(zor.join('\n') || '| — | | | | |');
console.log('\nRetler/kusur adayları: ' + (JSON.stringify(ret) || '{}') + '\n');
