using System.IO;
using Jint;
using Jint.Native;

namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        // Yalnız api.js tarafından yazılan yerel oyun zarfı. Tarayıcı deposu, oturumlar ve
        // sunucu hesapları alınmaz. Yeni MemoryStore üzerinde çalışır, canlı store değişmez.
        const string WebKaynagi = @"
import { replay as webReplay, ENGINE_V as webEngine } from './battle.js';
import { STATE_VERSION as webStateVersion } from './state.js';
import { CHAR as webChar } from './roster.js';
import { nameKey as webNameKey } from './memstore.js';
function webJson(text) {
  // JSON.parse ve stringify öncesi derinliği sınırla. İç belgeler de ayrı JSON metinleridir.
  if (typeof text !== 'string') throw new Error('json');
  let depth=0, quoted=false, start=0;
  const compact=[];
  for (let i=0; i<text.length; i++) {
    const c=text[i];
    if (quoted && c==='\\') { i++; continue; }
    if (c==='""') quoted=!quoted;
    if (quoted) continue;
    if (c==='[' || c==='{') { if (++depth>96) throw new Error('derinlik'); }
    if (c===']' || c==='}') { if (--depth<0) throw new Error('derinlik'); }
    if (c===' ' || c==='\t' || c==='\n' || c==='\r') {
      if (start<i) compact.push(text.slice(start,i));
      start=i+1;
    }
  }
  if (depth || quoted) throw new Error('json');
  const obj=JSON.parse(text);
  // JSON.stringify ile çıkmış bir kayıtta aynı anahtarın iki kez gelmesini ve sayı kaybını reddet.
  if (start) compact.push(text.slice(start));
  if (JSON.stringify(obj)!==(start ? compact.join('') : text)) throw new Error('kayıp');
  return obj;
}
// Yerel açılış ve dışa aktarılmış kayıt için aynı içerik denetimi.
// Eski sürümlerin eksik alanlarını burada doldurma, göçe bırak.
function kayitNesnesi(x) { return x!==null && typeof x==='object' && !Array.isArray(x); }
function oyuncuBicimi(r) {
  if (!kayitNesnesi(r) || !kayitNesnesi(r.state)) return false;
  const s=r.state;
  return typeof s.name==='string' && (s.items===undefined || Array.isArray(s.items)) &&
    ['heroes','daily'].every(k=>s[k]===undefined || kayitNesnesi(s[k])) &&
    // V7 api.js: geçersiz sayının JSON karşılığı null olabilir. Bakiye ve XP'yi olduğu gibi taşı.
    // Karakter kartı için seviye zorunlu. Ortak kurallarda kayıp seviyeyi türeten bir göç yok.
    (s.lvl===undefined || Number.isFinite(s.lvl)) &&
    ['xp','akce','yakut'].every(k=>s[k]==null || Number.isFinite(s[k]));
}
function yerelBicim(d) {
  if (!kayitNesnesi(d) || !Array.isArray(d.players) || !d.players.every(oyuncuBicimi) ||
      (d.docs!==undefined && !Array.isArray(d.docs))) return false;
  for (const pair of d.docs || []) {
    if (!Array.isArray(pair) || typeof pair[0]!=='string' || !Array.isArray(pair[1])) return false;
    for (const row of pair[1]) {
      if (!kayitNesnesi(row)) return false;
      if (row.json===undefined) continue;
      if (typeof row.json!=='string') return false;
      try { JSON.parse(row.json); } catch { return false; }
    }
  }
  return true;
}
async function webDogrula(text) {
  const z=webJson(text);
  if (!z || !Number.isInteger(z.v)) return 'bicim';
  if (z.v!==1 && z.v!==2) return 'surum';
  if (Object.keys(z).length!==2 || !z.dump) return 'bicim';
  const d=z.dump, poz=n=>Number.isSafeInteger(n)&&n>0;
  if (!Array.isArray(d.players) || !d.players.length || d.players.length>webChar.slots ||
      !poz(d.nextId) || (d.docs!==undefined && !Array.isArray(d.docs))) return 'bicim';
  if (d.docs===undefined) d.docs=[];
  const ids=new Set(), tokens=new Set(), names=new Set();
  for (const r of d.players) {
    if (!oyuncuBicimi(r)) return 'icerik';
    if (!poz(r.id) || r.id>2147483647 || r.id>=d.nextId || ids.has(r.id) || !poz(r.ver) ||
        typeof r.token!=='string' || !/^local(#[1-9][0-9]*)?$/.test(r.token) || tokens.has(r.token)) return 'kimlik';
    const p=r.state;
    if (!p || !poz(p.v) || p.v>webStateVersion) return 'surum';
    if (!p.name || typeof p.name!=='string' || names.has(webNameKey(p.name)) ||
        !['sancak','ocak'].includes(p.faction) || !poz(p.lvl) || !p.heroes ||
        !Object.keys(p.heroes).length || !Array.isArray(p.items) || !poz(p.nextItem)) return 'karakter';
    ids.add(r.id); tokens.add(r.token); names.add(webNameKey(p.name));
    const items=new Set();
    for (const it of p.items) {
      if (!poz(it.id) || it.id>=p.nextItem || items.has(it.id)) return 'esya';
      items.add(it.id);
    }
    for (const h of Object.values(p.heroes))
      for (const id of Object.values(h.eq||{})) if (id!=null && !items.has(id)) return 'esya';
    // Eski parti göçü yarım savaşı siler. Oyuncuya ait kaybı sessizce kabul etme.
    if (p.battle) {
      const b=p.battle;
      if (p.v<6 || !b.kor || !poz(b.id) || b.id>2147483647 || !poz(b.eng) || b.eng>webEngine ||
          !poz(b.turnCap) || b.turnCap>100000 || !Array.isArray(b.acts) || !Array.isArray(b.nz) ||
          b.acts.length!==b.nz.length || b.nz.some(n=>!Number.isInteger(n) || n<0 || n>4294967295) ||
          b.acts.some(a=>!Array.isArray(a) || a.length<1 || a.length>2 || typeof a[0]!=='string' ||
              (a[1]!=null && (!Number.isInteger(a[1]) || a[1]<0 || a[1]>=10000)))) return 'savas';
      const replay=webReplay(setupOf(b),b.acts,null,b.nz);
      if (!replay.ok && replay.reason!=='incomplete') return 'savas';
    }
  }
  const collections=new Set();
  for (const pair of d.docs) {
    if (!Array.isArray(pair) || pair.length!==2) return 'belge';
    const [key,rows]=pair;
    if (!key || typeof key!=='string' || collections.has(key) || !Array.isArray(rows)) return 'belge';
    collections.add(key);
    const keys=new Set();
    for (const row of rows) {
      if (!kayitNesnesi(row) || typeof row.id!=='string' || !poz(row.ver) || keys.has(row.id)) return 'belge';
      keys.add(row.id);
      const doc=webJson(row.json);
      if (key==='acct' && (row.id!=='local' || !Array.isArray(doc.chars) ||
          doc.chars.some(id=>!ids.has(id)) || new Set(doc.chars).size!==doc.chars.length ||
          (doc.cur!=null && !doc.chars.includes(doc.cur)) || (doc.next!=null && !poz(doc.next)))) return 'kimlik';
    }
  }
  const tmp=new MemoryStore();
  tmp.load(d);
  if (JSON.stringify(tmp.dump())!==JSON.stringify(d)) return 'kayip';
  // char.list, v1 hesabını sahiplenir ve yarım kalan karakter bağını ortak kuralla onarır.
  const list=()=>charOp(tmp,'local','char.list',{},{});
  const kart=await list();
  if (kart.chars.length!==ids.size || kart.chars.some(c=>!ids.delete(Number(c.id))) || ids.size) return 'kimlik';
  if (kart.chars.some(c=>!CLASS_KEYS.includes(c.cls) || !LOOK_RACES.includes(c.race) ||
      !c.look || !LOOK_GENDERS.includes(c.look.gender))) return 'karakter';
  const dump=tmp.dump(), json=JSON.stringify(dump);
  if (JSON.stringify(dump.players)!==JSON.stringify(d.players) ||
      JSON.stringify(await list())!==JSON.stringify(kart) || JSON.stringify(tmp.dump())!==json) return 'kayip';
  return {v:z.v, adet:kart.chars.length, json};
}
";

        internal WebKaydi WebDogrula(string metin, long zaman)
        {
            JsValue sonuc;
            try { sonuc=Bekle("webDogrula",new DunyaOrtami{Simdi=zaman},new JsString(metin)); }
            catch (System.Exception ex) when (ex is Jint.Runtime.JavaScriptException || ex is Jint.Runtime.PromiseRejectedException)
            {
                throw new InvalidDataException("Oyun kaydı çözülemedi. Kaynak korunuyor.");
            }
            if (sonuc.IsString())
            {
                string neden=sonuc.AsString();
                if(neden=="surum") throw new System.NotSupportedException("Kayıt sürümü desteklenmiyor.");
                throw new InvalidDataException(neden switch {
                    "icerik" => "Karakter verileri bozuk. Kaynak dosya korundu.",
                    "savas" => "Yarım savaş bu sürümde güvenle sürdürülemiyor.",
                    "esya" => "Çanta ve kuşanılan eşyalar uyuşmuyor.",
                    "kimlik" => "Yerel hesap ve karakter kimlikleri uyuşmuyor.",
                    "kayip" => "Yeniden açıldığında kayıt değişiyor.",
                    _ => "Geçerli bir Korant yerel oyun kaydı seçin."
                });
            }
            var o=sonuc.AsObject();
            return new WebKaydi(JsDonusturucu.Tam(o,"v"),JsDonusturucu.Tam(o,"adet"),o.Get("json").AsString());
        }
    }
}
