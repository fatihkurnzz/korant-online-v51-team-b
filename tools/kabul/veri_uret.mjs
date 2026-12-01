// Belgelerden kabul verisi üretir → kullanici_kabul/veri/kabul_veri.js (window.KABUL_VERI = {...}).
// Okunanlar (yalnız okuma): docs/fable/FABLE_NIHAI_RAPOR.md ("Karar" satırı + açık liste), FABLE_DENETIM_DURUMU.json, FABLE_TUM_HATALAR.json,
// XP_VE_EKONOMI.md, PERFORMANS.md, ses/SES_MANIFEST.json, ses/SES_VE_LISANS_RAPORU.md, ses/DINLEME_KONTROL_LISTESI.md ve bütün belgelerde
// "karar" taraması. Elle yazılan içerik: tools/kabul/icerik.mjs.
// Kullanım: node tools/kabul/veri_uret.mjs [--cikti kullanici_kabul/veri/kabul_veri.js]
import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import * as ICERIK from './icerik.mjs';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const D = p => path.join(KOK, 'docs/fable', p);
const oku = p => fs.readFileSync(D(p), 'utf8');
const i = process.argv.indexOf('--cikti'); const CIKTI = i > 0 ? path.resolve(process.argv[i + 1]) : path.join(KOK, 'kullanici_kabul/veri/kabul_veri.js');
const sade = s => s.replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim();

// --- Markdown tablolarını başlıklarıyla topla
function tablolar(md) {
  const L = md.split('\n'), out = []; let baslik = '', onceki = '';
  for (let k = 0; k < L.length; k++) {
    const s = L[k];
    if (/^#{1,4} /.test(s)) { baslik = s.replace(/^#+ /, ''); continue; }
    if (s.startsWith('|') && L[k + 1] && /^\|[\s:|-]+\|$/.test(L[k + 1].trim())) {
      const hucre = x => x.trim().replace(/^\||\|$/g, '').split('|').map(c => sade(c));
      const t = { bolum: baslik, onceki: sade(onceki).slice(0, 300), basliklar: hucre(s), satirlar: [] }; k += 2;
      while (k < L.length && L[k].startsWith('|')) { t.satirlar.push(hucre(L[k])); k++; } out.push(t); k--; continue;
    }
    if (s.trim()) onceki = s;
  }
  return out;
}

// --- 1. Teknik kabul (Fable nihai raporu)
const RAPOR = oku('FABLE_NIHAI_RAPOR.md');
const kararSatir = RAPOR.split('\n').find(s => /\*\*Karar:/.test(s)) || '';
const kararMetni = sade(kararSatir.replace(/^\*\*Karar:\s*/, '').replace(/\*\*/, ''));
const kararKisa = (kararSatir.match(/\*\*Karar:\s*([^*]+)\*\*/) || [])[1]?.trim().replace(/\.$/, '') || '?';
const kararDevam = []; { const L = RAPOR.split('\n'); let k = L.indexOf(kararSatir) + 1; while (k > 0 && k < L.length && L[k].trim() && !L[k].startsWith('#')) kararDevam.push(L[k++]); }
const acikBolum = (() => { const m = RAPOR.split(/^## /m).find(b => /^Açık kalanlar/i.test(b)); return m ? m.split('\n').slice(1).map(sade).filter(Boolean) : []; })();
const kaynakSatir = sade(RAPOR.split('\n').find(s => /^Kaynak:/.test(s)) || '');
const DUR = JSON.parse(oku('FABLE_DENETIM_DURUMU.json'));
const HAT = JSON.parse(oku('FABLE_TUM_HATALAR.json'));
const teknik = {
  kaynak_dosya: 'docs/fable/FABLE_NIHAI_RAPOR.md', baslik: sade(RAPOR.split('\n')[0].replace(/^# /, '')), karar: kararKisa,
  karar_metni: sade([kararMetni, ...kararDevam].join(' ')), kaynak: kaynakSatir, acik_bolum: acikBolum,
  tablolar: tablolar(RAPOR),
  durum: { tarih: DUR.tarih, karar: DUR.karar, engelleyen: DUR.tam_kabulu_engelleyenler, acik: DUR.acik, yapilmayan: DUR.yapilmayan_ya_da_sinirli, engelli: DUR.engelli, kaynak: DUR.kaynak },
  hatalar: HAT.bulgular.map(b => ({ id: b.id, onem: b.onem, alan: b.alan, bulgu: b.bulgu, durum: b.durum, kapali: /^(KAPANDI|DÜZELTİLDİ)/.test(b.durum) })),
};

// --- 2. Belgelerde "karar" taraması (yeni maddeler sonradan eklenirse burada görünür)
const TARA = /karar bekl|tasarım kararı|kullanıcı kararı|karar kullanıcı|kullanıcıya bırakıldı|üretim kararı kullanıcıda|ürün kararı/i;
const taranan = [];
for (const f of [...fs.readdirSync(D('')).filter(f => f.endsWith('.md')).map(f => f), ...fs.readdirSync(D('ses')).filter(f => f.endsWith('.md')).map(f => 'ses/' + f)].sort()) {
  oku(f).split('\n').forEach((s, n) => { if (TARA.test(s)) taranan.push({ dosya: 'docs/fable/' + f, satir: n + 1, metin: sade(s).slice(0, 420) }); });
}

// --- 3. XP
const XPMD = oku('XP_VE_EKONOMI.md'); const XT = tablolar(XPMD);
const bul = (T, f) => T.find(t => f(t)) || null;
const xp = {
  kaynak: 'docs/fable/XP_VE_EKONOMI.md',
  sonra: bul(XT, t => /^sonra: R21 doğrulama/.test(t.basliklar[0])), once: bul(XT, t => /^önce: R20/.test(t.basliklar[0])),
  uzmanlik: bul(XT, t => t.basliklar[0] === 'yol' && /Uzmanlık başına ortalama/.test(t.onceki)),
  uzmanlik_once: bul(XT, t => t.basliklar[0] === 'yol' && /Önce \(R20/.test(t.onceki)),
  egri: bul(XT, t => t.basliklar[0] === 'Sv' && t.basliklar[1] === 'R20 gereken'),
  kaynak_payi: bul(XT, t => /XP kaynak payı/.test(t.basliklar[1] || '')),
  not: 'Bütün süreler yerel benzetimdir (günde 70 bölge girişi, 4 oturum; gerçek oyuncu verisi değil). "Gün" = 65. seviyeye ulaşılan günün sonu.',
  hedef: { Normal: 40, Bronz: 36, 'Gümüş': 32, Platin: 28 },
};

// --- 4. Performans
const PT = tablolar(oku('PERFORMANS.md'));
const perf = {
  kaynak: 'docs/fable/PERFORMANS.md', uyari: 'EMÜLASYON, GERÇEK TELEFON DEĞİL: başsız Chromium, yavaş 4G ağ ve 4× işlemci yavaşlatma benzetimi, yüklü 2 çekirdekli makine. Gerçek cihazda farklı olabilir.',
  ozet: PT.find(t => t.bolum === 'Özet') || PT[0],
  soguk: PT.find(t => t.bolum.startsWith('2.') && t.satirlar.some(r => /İlk etkileşimli/.test(r[0]))) || null,
  sicak: PT.filter(t => t.bolum.startsWith('2.') && t.satirlar.some(r => /İlk etkileşimli/.test(r[0])))[1] || null,
  kare: PT.find(t => t.bolum.startsWith('5.') && /fps/.test(t.basliklar.join(' '))) || null,
  bellek: PT.find(t => t.bolum.startsWith('5.') && t.satirlar.some(r => /yığın/i.test(r[0]))) || null,
  sinirlar: (oku('PERFORMANS.md').split(/^## /m).find(b => /^8\./.test(b)) || '').split('\n').filter(s => /^- /.test(s)).map(s => sade(s.slice(2))),
};

// --- 5. Lisans
const MAN = JSON.parse(oku('ses/SES_MANIFEST.json'));
const LT = tablolar(oku('ses/SES_VE_LISANS_RAPORU.md'));
const lisans = {
  kaynak: 'docs/fable/ses/SES_MANIFEST.json · SES_VE_LISANS_RAPORU.md §6',
  not: 'Bu bir HUKUKİ DEĞERLENDİRME DEĞİLDİR: yalnız yazılı kayıtların varlığını ve tutarlılığını gösterir. Beyan kanıt sayılmadı; "beğendim/onayladım" hak yerine geçmez.',
  ozet: MAN.lisans_ozeti, gruplar: LT.find(t => t.basliklar[0] === 'Varlık grubu') || null,
};

// --- 6. Dinleme listesi
const DL = oku('ses/DINLEME_KONTROL_LISTESI.md'); const dinleme = { kaynak: 'docs/fable/ses/DINLEME_KONTROL_LISTESI.md', giris: [], bolumler: [] };
{ let b = null; const L = DL.split('\n'); let n = 0;
  const kimlik = s => [...s.matchAll(/`([^`]+)`/g)].flatMap(m => m[1].split(/[,\s/]+/)).map(x => x.replace(/^audio\/(v51\/)?(muzik\/|amb\/)?/, '').replace(/\.(ogg|mp3|m4a)$/, ''))
    .filter(x => /^(m\d\d_|s0\d_|amb_|sfx_|npc_)\w+$|^(intro|kizil-goz|arka-plan|boss)$/.test(x));
  for (let k = 0; k < L.length; k++) { const s = L[k];
    if (/^## /.test(s)) { b = { baslik: s.replace(/^## /, ''), maddeler: [] }; dinleme.bolumler.push(b); continue; }
    if (!b) { if (s.trim() && !s.startsWith('#')) dinleme.giris.push(sade(s)); continue; }
    if (s.startsWith('|') && !/^\|[\s:|-]+\|$/.test(s.trim()) && !/^\| *Dosya *\|/.test(s)) { const c = s.replace(/^\||\|$/g, '').split('|'); n++;
      b.maddeler.push({ id: 'D' + String(n).padStart(2, '0'), metin: sade(c[0]) + ' — ' + sade(c[1] || '') + (c[2] ? ': ' + sade(c[2]) : ''), sesler: [...new Set(kimlik(s))] }); continue; }
    if (/^- \[ \]/.test(s)) { n++; let t = s.slice(6); while (L[k + 1] && /^ {2,}\S/.test(L[k + 1])) t += ' ' + L[++k].trim(); b.maddeler.push({ id: 'D' + String(n).padStart(2, '0'), metin: sade(t), sesler: [...new Set(kimlik(t))] }); continue; }
    if (s.trim() && !s.startsWith('|')) (b.not ||= []).push(sade(s));
  }
  for (const b2 of dinleme.bolumler) { if (/^3\./.test(b2.baslik)) b2.grup = 'ortam'; if (/^4\./.test(b2.baslik)) b2.grup = 'sfx'; if (/^5\./.test(b2.baslik)) b2.grup = 'npc'; }
}

let git = {}; try { git = { head: execSync('git rev-parse HEAD', { cwd: KOK }).toString().trim(), dal: execSync('git rev-parse --abbrev-ref HEAD', { cwd: KOK }).toString().trim() }; } catch { }
const out = { uretim: new Date().toISOString(), git, teknik, taranan, xp, perf, lisans, dinleme,
  yashka: ICERIK.YASHKA, kararlar: ICERIK.KARARLAR, sade: ICERIK.SADE, telefon: ICERIK.TELEFON, hukuki: ICERIK.HUKUKI };
fs.mkdirSync(path.dirname(CIKTI), { recursive: true });
fs.writeFileSync(CIKTI, '// OTOMATİK: node tools/kabul/veri_uret.mjs — elle düzenlemeyin (elle yazılan içerik: tools/kabul/icerik.mjs).\nwindow.KABUL_VERI = ' + JSON.stringify(out) + ';\n');
const eksik = Object.entries({ xp_sonra: xp.sonra, xp_once: xp.once, xp_uz: xp.uzmanlik, perf_ozet: perf.ozet, perf_soguk: perf.soguk, perf_kare: perf.kare, perf_bellek: perf.bellek, lisans_grup: lisans.gruplar }).filter(([, v]) => !v).map(([k]) => k);
console.log(JSON.stringify({ cikti: path.relative(KOK, CIKTI), bayt: fs.statSync(CIKTI).size, karar: kararKisa, acik: acikBolum.length, taranan: taranan.length, dinleme: dinleme.bolumler.map(b => b.maddeler.length), eksik }));
