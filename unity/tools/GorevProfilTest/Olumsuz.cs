// Olumsuz kontrol: ortak kuralların bellekteki kopyası bozulunca ilgili bölüm düşmeli. Dosyalara dokunulmaz.
using System;
using System.Collections.Generic;

static class Olumsuz
{
    static readonly (string ad,string dosya,string eski,string yeni,Action<Dictionary<string,string>> bolum)[] Bozmalar=
    {
        ("m24 ön koşuluna isteğe bağlı m28","anagorev.js","['m12']), // B10","['m12','m28']), // B10",m=>YonlendirmeTest.Sina(m)),
        ("klan kilidi Sv. 20 → 1","content.js","clan: 20,","clan: 1,",m=>YonlendirmeTest.Sina(m)),
        ("Örs denemesinde başarısızlık sayılmaz","anagorev.js","(p.stats?.upOk || 0) + (p.stats?.upFail || 0)","(p.stats?.upOk || 0)",m=>BasarisizlikTest.Sina(m)),
        ("Meydan yenilgisi sayılmaz","anagorev.js","(p.arena?.wins || 0) + (p.arena?.losses || 0)","(p.arena?.wins || 0)",m=>BasarisizlikTest.Sina(m)),
        ("kazanılmamış unvan seçilebilir","metaops.js","if (!def || achHeld(p, def.id) < 1) fail('title-locked'","if (!def) fail('title-locked'",m=>ProfilYuvaTest.Sina(m)),
        ("altıncı aktif beceri kabul edilir","game.js","act.length > LOADOUT_ACTIVES ||","false ||",m=>ProfilYuvaTest.Sina(m)),
        ("m56 ödülü 120 → 100 yakut (İş 3 kayıtları)","anagorev.js","zoneDone(4), [{ t: 'yakut', n: 120 }]","zoneDone(4), [{ t: 'yakut', n: 100 }]",m=>Is3KayitTest.Sina(m)),
    };

    public static int Sina(Dictionary<string,string> mod)
    {
        int kacan=0, atlanan=0;
        foreach(var b in Bozmalar)
        {
            if(!mod.ContainsKey(b.dosya) || mod[b.dosya].IndexOf(b.eski,StringComparison.Ordinal)<0)
            { Console.WriteLine($"OLUMSUZ · {b.ad}: bozma noktası bulunamadı"); kacan++; continue; }
            if(b.ad.Contains("İş 3") && Environment.GetEnvironmentVariable("KORANT_IS3_KAYIT")==null && Environment.GetEnvironmentVariable("KORANT_IS3_EK")==null)
            { Console.WriteLine($"OLUMSUZ · {b.ad}: ATLANDI (KORANT_IS3_KAYIT/KORANT_IS3_EK yok)"); atlanan++; continue; }
            var k=new Dictionary<string,string>(mod){[b.dosya]=mod[b.dosya].Replace(b.eski,b.yeni)};
            var cikti=Console.Out; Console.SetOut(System.IO.TextWriter.Null);
            string hata=null;
            try { b.bolum(k); } catch(Exception e) { hata=e.Message; }
            finally { Console.SetOut(cikti); }
            if(hata==null) { Console.WriteLine($"OLUMSUZ · {b.ad}: KAÇTI (bölüm geçti)"); kacan++; }
            else Console.WriteLine($"OLUMSUZ · {b.ad}: yakalandı · {hata}");
        }
        int n=Bozmalar.Length-atlanan;
        Console.WriteLine(kacan==0?$"SONUÇ: GEÇTİ ({n}/{n} bozma yakalandı{(atlanan>0?$", {atlanan} atlandı":"")})":$"SONUÇ: KALDI · {kacan} bozma yakalanmadı");
        return kacan==0?0:1;
    }
}
