// docs/fable/YAPIT_DERLEMESI.md içindeki ÜRETİLEN bölümü (tablolar) tools/yapit/ozellikler.mjs'ten yazar — oyun içi panelle aynı veri.
// İşaretler arası (<!-- YAPIT_URETILEN_BASLA --> … <!-- YAPIT_URETILEN_BITIR -->) her uret.mjs koşusunda yeniden yazılır; dışı elle yazılır.
import fs from 'node:fs';
import * as V from './ozellikler.mjs';
const BAS = '<!-- YAPIT_URETILEN_BASLA (tools/yapit/belge.mjs; elle düzenleme, ozellikler.mjs\'i düzelt) -->', SON = '<!-- YAPIT_URETILEN_BITIR -->';
const h = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
export function blok() {
  const say = k => V.OZELLIKLER.filter(o => o.durum === k).length;
  const L = [BAS, '', '## 4. Özellik durum tablosu', '',
    `Üç sınıf (kullanıcı kararı): **${V.SINIF.tam.tr}** (${say('tam')}) · **${V.SINIF.yerel.tr}** (${say('yerel')}) · **${V.SINIF.yok.tr}** (${say('yok')}). Oyun içinde: giriş ekranı ve Ayarlar → "Bu derleme hakkında" (aynı veri, TR/EN).`, '',
    '| Özellik | Durum | Not |', '|---|---|---|',
    ...V.OZELLIKLER.map(o => `| ${h(o.ad)} | ${V.SINIF[o.durum].tr} | ${h(o.not)} |`), '',
    '### Pencere notları (yapıtta pencere başlığının altında, TR/EN)', '', '| Pencere (başlık öneki) | Not |', '|---|---|',
    ...V.PENCERE_NOTLARI.map(n => `| ${h(n.b.join(', '))} | ${h(n.tr)} |`), '',
    '## 5. Yapıta dahil edilemeyenler', '', ...V.HARIC.map(x => `- **${h(x.ne)}** — ${h(x.neden)}`), '',
    '## 6. Artifact ile tam sunuculu oyun arasındaki teknik farklar', '', ...V.FARKLAR.map((f, i) => `${i + 1}. ${f}`), '',
    '## 7. Uyumluluk denetimi (kaynak → yapıt)', '', '| Konu | Kaynakta bulgu | Yapıt derlemesinde |', '|---|---|---|',
    ...V.DENETIM.map(d => `| ${h(d.konu)} | ${h(d.bulgu)} | ${h(d.yapit)} |`), '', SON];
  return L.join('\n');
}
export function belgeGuncelle(dosya) {
  if (!fs.existsSync(dosya)) return false;
  const s = fs.readFileSync(dosya, 'utf8'); const a = s.indexOf('<!-- YAPIT_URETILEN_BASLA'), b = s.indexOf(SON);
  if (a < 0 || b < 0) return false;
  const y = s.slice(0, a) + blok() + s.slice(b + SON.length);
  if (y !== s) fs.writeFileSync(dosya, y);
  return true;
}
