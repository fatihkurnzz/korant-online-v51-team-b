// acilis_olc.js çıktılarından özet: medyan tablo + medyan koşunun şelalesi (metin) + fiziksel sınır hesabı.
// Kullanım: node tools/perf/ozet.mjs <ölçüm.json> [şelale.txt]
import fs from 'node:fs';
const [, , GIR, SEL] = process.argv; const S = JSON.parse(fs.readFileSync(GIR, 'utf8'));
const med = a => { const s = a.filter(x => x != null).sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
const HIZ = 200000, RTT = 150; // B/sn, ms (yavaş 4G tanımı)
const out = { etiket: S.etiket, url: S.url, kosul: S.kosul, tekrar: S.kosular.length, loadavg: S.kosular.map(k => k.soguk.loadavg_bas[0]) };
for (const t of ['soguk', 'sicak']) {
  const K = S.kosular.map(k => k[t]);
  out[t] = { fcp_ms: med(K.map(k => k.fcp_ms)), ilk_ekran_ms: med(K.map(k => k.ilk_ekran_ms)), karakter_ms: med(K.map(k => k.karakter_ms)), baskent_ms: med(K.map(k => k.baskent_ms)),
    oyuna_gir_baskent_ms: med(K.map(k => k.oyuna_gir_baskent_ms)),
    ilk_ekrana_istek: med(K.map(k => k.ilk_ekrana_dek.istek)), ilk_ekrana_MB: +(med(K.map(k => k.ilk_ekrana_dek.bayt)) / 1e6).toFixed(2),
    baskente_istek: med(K.map(k => k.baskente_dek.istek)), baskente_MB: +(med(K.map(k => k.baskente_dek.bayt)) / 1e6).toFixed(2),
    tekil: K.map(k => [k.ilk_ekran_ms, k.karakter_ms, k.baskent_ms]), hata: K.reduce((a, k) => a + k.hata.length, 0) };
}
// medyan soğuk koşu (ilk ekran süresine göre) şelalesi
const sirali = [...S.kosular].sort((a, b) => a.soguk.ilk_ekran_ms - b.soguk.ilk_ekran_ms), M = sirali[Math.floor((sirali.length - 1) / 2)].soguk;
const L = M.selale.filter(r => !/^data:|^blob:/.test(r.u)).sort((a, b) => a.bas - b.bas);
const ilk = M.ilk_ekran_perf_ms;
// fiziksel sınır: ilk ekrandan ÖNCE BİTMESİ GEREKEN baytlar (sayfa, stiller, 1. aşama betikleri ve verisi, ilk ekran görselleri, yazı tipleri)
const kritik = L.filter(r => r.son != null && r.son <= ilk && /^(|index\.html|css\/|js\/pk-giris|js\/p23-acilis-png|js\/main|js\/ui-acilis|img\/korant-acilis|fonts\/)/.test(r.u) && !/pk-gorsel/.test(r.u));
const kb = kritik.reduce((a, r) => a + r.bayt, 0);
out.fiziksel = { ilk_ekran_kritik_istek: kritik.length, ilk_ekran_kritik_bayt: kb, aktarim_ms: Math.round(kb / HIZ * 1000), en_az_gidis_donus: 3, en_az_ms: Math.round(kb / HIZ * 1000 + 3 * RTT),
  not: 'kritik = ilk ekran anından önce biten sayfa/stil/1. aşama/açılış görseli/yazı tipi istekleri; en az 3 gidiş-dönüş: sayfa → stil+betik+görsel → yazı tipi. Ayrıca açılış kuralı: ilk boyamadan sonra en az 3 sn yükleme ekranı (ui-acilis.js MIN_LOADING_MS).' };
const karakterOnce = L.filter(r => r.bas <= M.karakter_ms);
out.fiziksel.karaktere_dek_bayt = karakterOnce.reduce((a, r) => a + r.bayt, 0);
out.fiziksel.karaktere_dek_aktarim_ms = Math.round(out.fiziksel.karaktere_dek_bayt / HIZ * 1000);
console.log(JSON.stringify(out, null, 1));
if (SEL) {
  const olc = 500, w = Math.ceil(Math.max(...L.map(r => r.son || r.bas)) / olc);
  const satir = L.filter(r => r.bayt > 2000 || r.bas <= ilk).map(r => { const a = Math.floor(r.bas / olc), b = Math.max(a + 1, Math.ceil((r.son ?? r.bas) / olc));
    const ad = (r.u || '(sayfa)').slice(0, 52) + (r.kod ? ' [' + r.kod + ']' : '') + (r.onbellek ? ' (önb.)' : '');
    return `${String(r.bas).padStart(6)} ${String(r.son ?? '').padStart(6)} ${String(Math.round(r.bayt / 1024)).padStart(6)} KB ${(r.tur || '').padEnd(10)} ${ad.padEnd(62)} |${' '.repeat(Math.min(a, 450))}${'█'.repeat(Math.max(1, Math.min(b - a, 450 - Math.min(a, 450))))}`; });
  fs.writeFileSync(SEL, `# ${S.etiket} — medyan soğuk koşu şelalesi (bir karakter = ${olc} ms). ilk boyama ${M.fcp_ms} ms, ilk ekran ${M.ilk_ekran_ms} ms, karakter seçimi ${M.karakter_ms} ms, başkent ${M.baskent_ms} ms\n# başlangıç(ms) bitiş(ms) aktarılan tür\n` + satir.join('\n') + '\n');
}
