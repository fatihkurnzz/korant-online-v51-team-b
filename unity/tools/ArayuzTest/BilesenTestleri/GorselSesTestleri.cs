using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;
using System.Text.RegularExpressions;
using NUnit.Framework;

namespace Korant.Arayuz.Testler
{
    public class GorselSesTestleri
    {
        [Test]
        public void TercihlerGenelSesiDegistirmez()
        {
            var d=new Dictionary<string,int>{{"korant.ses.acik",0}};
            int Oku(string k,int v)=>d.GetValueOrDefault(k,v);
            var g=new GorselSes();
            g.Oku(Oku);
            Assert.True(g.Hatirlat);
            Assert.False(g.Konus("Merhaba",1,0));
            g.Bildir("bt.wave",0);
            Assert.IsNull(g.Ipucu(0));
            g.AltyaziDegistir();
            g.HatirlatDegistir();
            g.Yaz((k,v)=>d[k]=v);
            var ses=new SesAyarlari();
            ses.Oku(Oku);
            Assert.AreEqual(0,ses.Kazanc(SesGrubu.Seslendirme));
            g=new GorselSes();
            g.Oku(Oku);
            Assert.True(g.Konus("Merhaba",1,1));
            Assert.False(g.Hatirlat);
            g.Sifirla();
            Assert.IsNull(g.Replik(1));
            Assert.False(g.Altyazi);
            Assert.True(g.Hatirlat);
            Assert.AreEqual(0,d["korant.ses.acik"]);
        }

        [Test]
        public void MetinlerAyriSurelerleSilinir()
        {
            var g=new GorselSes();
            g.AltyaziDegistir();
            Assert.False(g.Konus(" ",0,1));
            Assert.True(g.Konus("Hoş geldin",4,1));
            g.Bildir("anvil.drop",2);
            g.Bildir("ui.open",3);
            Assert.AreEqual("Örs · Seviye düştü",g.Ipucu(3.79));
            Assert.IsNull(g.Ipucu(3.8));
            Assert.AreEqual("Hoş geldin",g.Replik(5.79));
            Assert.IsNull(g.Replik(5.8));
            g.Bildir("bt.wave",6);
            g.Bildir("bt.victory",6.2);
            Assert.AreEqual("Zafer",g.Ipucu(6.3));
            g.AltyaziDegistir();
            g.AltyaziDegistir();
            Assert.IsNull(g.Ipucu(6.4));
            Assert.IsNull(GorselSes.Ors("bilinmeyen",2));
            Assert.AreEqual("id.plus10",GorselSes.Ors("ok",10));
            Assert.AreEqual("anvil.ok",GorselSes.Ors("ok",9));
            Assert.AreEqual("anvil.ok",GorselSes.Klip("id.plus10"));
            foreach(var ad in new[]{"safe","drop","break","fail"})
            {
                string olay=GorselSes.Ors(ad,5);
                Assert.AreEqual("anvil."+ad,olay);
                Assert.AreEqual("anvil.fail",GorselSes.Klip(olay));
            }
            Assert.AreNotEqual(GorselSes.Karsilik("anvil.safe"),GorselSes.Karsilik("anvil.drop"));
            Assert.AreEqual(SesGrubu.Arayuz,SesAyarlari.Kanal("id.siege"));
        }

        [Test]
        public void WebIpuclariVeTumReplikler()
        {
            var d=new DirectoryInfo(AppContext.BaseDirectory);
            const string yol="oyun-son/js/ui-erisim.js";
            while(d!=null && !File.Exists(Path.Combine(d.FullName,yol))) d=d.Parent;
            Assert.NotNull(d);
            var tablo=File.ReadAllText(Path.Combine(d.FullName,yol)).Split("const CAP = {")[1].Split("};")[0];
            var adlar=Regex.Matches(tablo,"'([^']+)':");
            Assert.AreEqual(16,adlar.Count);
            foreach(Match m in adlar) Assert.IsNotEmpty(GorselSes.Karsilik(m.Groups[1].Value));
            using var paket=JsonDocument.Parse(File.ReadAllText(Path.Combine(d.FullName,
                "unity/KorantKesit/Assets/_Korant/Ses/Resources/ses/olaylar.json")));
            var g=new GorselSes();
            g.AltyaziDegistir();
            int sayi=0;
            foreach(var o in paket.RootElement.GetProperty("olaylar").EnumerateArray())
            {
                var s=o.GetProperty("metin").GetString();
                if(string.IsNullOrEmpty(s)) continue;
                Assert.True(g.Konus(s,0,0));
                double son=Math.Max(1.8,s.Length*.055);
                Assert.AreEqual(s,g.Replik(son-.001));
                Assert.IsNull(g.Replik(son));
                sayi++;
            }
            Assert.AreEqual(36,sayi);
        }
    }
}
