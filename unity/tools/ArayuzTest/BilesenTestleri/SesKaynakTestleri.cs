using System;
using System.IO;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using NUnit.Framework;

namespace Korant.Arayuz.Testler
{
    public class SesKaynakTestleri
    {
        internal static Dictionary<string,string> WebReplikleri()
        {
            var d=new DirectoryInfo(AppContext.BaseDirectory);
            const string dosya="oyun-son/js/ses-v51-harita.js";
            while(d!=null && !File.Exists(Path.Combine(d.FullName,dosya))) d=d.Parent;
            Assert.NotNull(d);
            const string atama="export const NPC_METIN = ";
            var satir=File.ReadLines(Path.Combine(d.FullName,dosya)).Single(x=>x.StartsWith(atama,StringComparison.Ordinal));
            return JsonSerializer.Deserialize<Dictionary<string,string>>(satir.Substring(atama.Length).TrimEnd(';'));
        }

        [Test]
        public void OtuzAltiReplikGercekWebHaritasiylaEslesir()
        {
            var metinler=WebReplikleri();
            var liste=new HashSet<string>();
            var ziyaret=new ZiyaretSesi(ad=>
            {
                liste.Add(ad);
                // İkinci ziyarette aynı karşılama yeniden çalabilir.
                return metinler.ContainsKey(ad);
            });
            foreach(var taraf in new[]{false,true})
            {
                foreach(var (menu,komut) in new[]{("kervan","shop.buy"),("anvil","anvil.upgrade"),("yol","battle.start"),
                    ("han","han.drink"),("quests","quest.claim"),("k_hazine","clan.donate")})
                {
                    ziyaret.Gir(taraf,menu,0);
                    ziyaret.Islem(komut,true,2);
                    ziyaret.Cik(5);
                }
                ziyaret.Gir(taraf,"gate",121);
                ziyaret.Cik(123);
            }
            Assert.AreEqual(36,liste.Count);
            CollectionAssert.AreEquivalent(metinler.Keys,liste);
            Assert.IsTrue(metinler.Values.All(x=>!string.IsNullOrWhiteSpace(x)));
        }

        [TestCase("ok",true)]
        [TestCase("fail",false)]
        [TestCase("drop",false)]
        [TestCase("safe",false)]
        [TestCase(null,false)]
        public void DemirciBasariKosulu(string sonuc,bool onay)
        {
            var replik=new List<string>();
            var ziyaret=new ZiyaretSesi(ad=>{ replik.Add(ad); return true; });
            ziyaret.Gir(true,"anvil",0);
            ziyaret.Islem("anvil.upgrade",ZiyaretSesi.IslemBasarili("anvil.upgrade",sonuc),2);
            Assert.AreEqual(onay,replik.Contains("npc_kragmir_demirci_onay"));
        }
    }
}
