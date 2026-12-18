using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Text;
using System.Text.Json.Nodes;
using Korant.Motor;

static class BeceriBilgisiTest
{
    public static void Sina(string kok, Dictionary<string,string> mod, string kaynak)
    {
        // Node açık oyun kaynağını, Unity köprüsü eşitlenmiş modülleri okur.
        var komut=new ProcessStartInfo("node") {
            WorkingDirectory=kok, UseShellExecute=false, RedirectStandardOutput=true, StandardOutputEncoding=Encoding.UTF8
        };
        komut.ArgumentList.Add("--input-type=module");
        komut.ArgumentList.Add("-e");
        komut.ArgumentList.Add(@"import {SKILLS,describe} from './oyun-son/shared/skills.js';
            console.log(JSON.stringify(Object.values(SKILLS).filter(s=>s.type!=='passive')
              .map(s=>[s.id,s.target,describe(s)])))");
        using var node=Process.Start(komut);
        var json=node.StandardOutput.ReadToEnd();
        node.WaitForExit();
        if(node.ExitCode!=0) throw new Exception("Beceri açıklamaları okunamadı");
        var tumu=JsonNode.Parse(json).AsArray();
        var k=JsonNode.Parse(kaynak);
        var beceriler=k["party"][0]["skills"].AsArray();
        beceriler.Clear();
        foreach(var s in tumu) beceriler.Add((string)s[0]);
        var motor=SavasMotoru.Olustur(mod,k.ToJsonString());
        int id=motor.Birimler().First(x=>x.Taraf=="A").Id;
        var secenekler=motor.Beceriler(id).ToDictionary(b=>b.Id);
        if(tumu.Count==0 || secenekler.Count!=tumu.Count) throw new Exception("Beceri listesi eksik");
        foreach(var s in tumu)
        {
            var b=secenekler[(string)s[0]];
            if(b.HedefTuru!=(string)s[1] || b.Aciklama!=(string)s[2] ||
                string.IsNullOrWhiteSpace(b.Aciklama) || b.Aciklama.Contains("undefined"))
                throw new Exception("Beceri kuralı uyuşmuyor "+b.Id);
        }
        Console.WriteLine($"I16 · {tumu.Count} beceri hedefi ve açıklaması Node ile eşleşti");
    }
}
