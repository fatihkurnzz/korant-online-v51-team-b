using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Nodes;
using Korant.Motor;
using Jint;

// Ortak görev ağacını (anagorev.js) Unity köprüsüyle aynı Jint kurulumunda okur; menü kodundan bağımsız kaynak.
sealed class Dugum
{
    public string id, go, grup, ad, acik;
    public int ch, need, min;
    public string[] pre;
}

static class Agac
{
    const string Kaynak=@"
import { MQ, mqMinLevel } from './anagorev.js';
import { UNLOCK } from './content.js';
import { DESTAN } from './destan.js';
import { SKILLS } from './skills.js';
import { PATHS } from './paths.js';
import { unlockedSkills } from './hero.js';
globalThis.GP_ACIK = j => JSON.stringify(unlockedSkills(JSON.parse(j), 'h0'));
globalThis.GP_BECERI = JSON.stringify({
  skills: Object.values(SKILLS).map(s => ({ id: s.id, cls: s.cls, type: s.type, tree: s.tree || null, req: s.req || 0, path: s.path || null })),
  paths: Object.fromEntries(Object.entries(PATHS).map(([k, v]) => [k, { cls: v.cls, tree: v.tree || null }]))
});
globalThis.GP_AGAC = JSON.stringify({
  mq: MQ.map(n => ({ id: n.id, go: n.go, grup: n.group, ad: n.ad, acik: n.acik, ch: n.ch, need: n.need, min: mqMinLevel(n), pre: n.pre })),
  unlock: UNLOCK, destan: DESTAN.map(c => ({ id: c.id, lvl: c.lvl }))
});
";
    static Engine Motor(Dictionary<string,string> mod)
    {
        var motor=MotorKurulumu.Olustur(mod,new Dictionary<string,string>{["gp_agac.js"]=Kaynak});
        YerelAyarEsdegeri.Kur(motor);
        motor.Modules.Import("./gp_agac.js");
        return motor;
    }
    // Ortak kuraldaki beceri kataloğu ve açık beceri hesabı (hero.js unlockedSkills).
    public sealed class Beceri
    {
        readonly Engine motor;
        public readonly JsonNode Katalog;
        public Beceri(Dictionary<string,string> mod) { motor=Motor(mod); Katalog=JsonNode.Parse(motor.GetValue("GP_BECERI").AsString()); }
        public string[] Acik(string oyuncuJson) =>
            JsonNode.Parse(motor.Invoke("GP_ACIK",oyuncuJson).AsString()).AsArray().Select(x=>(string)x).ToArray();
    }
    public static (List<Dugum> mq,JsonNode unlock,JsonArray destan) Oku(Dictionary<string,string> mod)
    {
        var motor=Motor(mod);
        var j=JsonNode.Parse(motor.GetValue("GP_AGAC").AsString());
        var liste=j["mq"].AsArray().Select(x=>new Dugum{
            id=(string)x["id"],go=(string)x["go"],grup=(string)x["grup"],ad=(string)x["ad"],acik=(string)x["acik"],
            ch=(int)x["ch"],need=(int)x["need"],min=(int)x["min"],pre=x["pre"].AsArray().Select(y=>(string)y).ToArray()
        }).ToList();
        return (liste,j["unlock"],j["destan"].AsArray());
    }
}
