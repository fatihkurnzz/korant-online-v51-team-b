using System;
using System.Collections.Generic;
using NUnit.Framework;

namespace Korant.Arayuz.Testler
{
    public sealed class SesAyariTestleri
    {
        [Test]
        public void EskiSessizSecimiVeBesKanalYenidenAcilir()
        {
            var depo=new Dictionary<string,int>{{"korant.ses.acik",0},{"korant.ses.music",110}};
            int Oku(string k,int d)=>depo.TryGetValue(k,out var v)?v:d;
            var a=new SesAyarlari();
            a.Oku(Oku);
            Assert.AreEqual(0,a.Kazanc(SesGrubu.Muzik));
            Assert.AreEqual(50,a.Duzey(SesGrubu.Muzik));
            a.Sustur(SesGrubu.Genel);
            foreach(SesGrubu grup in Enum.GetValues(typeof(SesGrubu)))
            {
                a.Ayarla(grup,10+(int)grup*13);
                if((int)grup%2==1) a.Sustur(grup);
            }
            a.Yaz((k,v)=>depo[k]=v);
            var b=new SesAyarlari();
            b.Oku(Oku);
            foreach(SesGrubu g in Enum.GetValues(typeof(SesGrubu)))
            {
                Assert.AreEqual(a.Duzey(g),b.Duzey(g));
                Assert.AreEqual(a.Sessiz(g),b.Sessiz(g));
                Assert.AreEqual(a.Kazanc(g),b.Kazanc(g));
            }
            b.Sustur(SesGrubu.Seslendirme);
            Assert.AreEqual(.075,b.Kazanc(SesGrubu.Seslendirme),1e-6);
            b.Sifirla();
            Assert.AreEqual(.595,b.Kazanc(SesGrubu.Seslendirme),1e-6);
        }

        [Test]
        public void ReplikYalnizMuzikVeOrtamiKisar()
        {
            var a=new SesAyarlari();
            Assert.AreEqual(.35*.501,a.Kazanc(SesGrubu.Muzik,true),1e-6);
            Assert.AreEqual(.35*.631,a.Kazanc(SesGrubu.Ortam,true),1e-6);
            Assert.AreEqual(.56,a.Kazanc(SesGrubu.Savas,true),1e-6);
            Assert.AreEqual(.56,a.Kazanc(SesGrubu.Arayuz,true),1e-6);
            a.Sustur(SesGrubu.Arayuz);
            Assert.AreEqual(0,a.Kazanc(SesAyarlari.Kanal("anvil.ok")));
            Assert.Greater(a.Kazanc(SesAyarlari.Kanal("bt.victory")),0);
            a.Ayarla(SesGrubu.Genel,-1);
            Assert.AreEqual(0,a.Kazanc(SesGrubu.Ortam));
            a.Ayarla(SesGrubu.Genel,111);
            Assert.AreEqual(100,a.Duzey(SesGrubu.Genel));
        }

        [TestCase("merchant","npc.buy","tuccar")]
        [TestCase("tezgah:zirh:mage","npc.buy","tuccar")]
        [TestCase("tuccarSat:genel:1,2","npc.sell","tuccar")]
        [TestCase("iksir","npc.pot","tuccar")]
        [TestCase("iksir","npc.scroll","tuccar")]
        [TestCase("anvil","anvil.upgrade","demirci")]
        [TestCase("han","han.drink","han_sahibi")]
        [TestCase("yol","battle.start","muhafiz")]
        [TestCase("anaAdim:m01","mq.claim","gorev_veren")]
        [TestCase("anaHazir","mq.claim","gorev_veren")]
        [TestCase("quests","quest.claim","gorev_veren")]
        [TestCase("quests","daily.gift","gorev_veren")]
        [TestCase("quests","quest.bonus","gorev_veren")]
        [TestCase("weekly","weekly.claim","gorev_veren")]
        [TestCase("weekly","weekly.bonus","gorev_veren")]
        [TestCase("monthly","monthly.claim","gorev_veren")]
        [TestCase("monthly","monthly.bonus","gorev_veren")]
        [TestCase("k_hq","clan.donate","klan_yetkilisi")]
        public void IkiHalktaZiyaret(string ekran,string komut,string kisi)
        {
            var secilen=new List<string>();
            var z=new ZiyaretSesi(ad=>{ secilen.Add(ad); return true; });
            foreach(bool kragmir in new[]{false,true})
            {
                string onek="npc_"+(kragmir?"kragmir":"elentha")+"_"+kisi+"_";
                secilen.Clear();
                z.Gir(kragmir,ekran,0);
                z.Gir(kragmir,ekran,1);
                z.Islem(komut,false,1);
                z.Islem("item.equip",true,1);
                if(ekran=="yol") z.Gir(kragmir,"asama:0:1",1);
                if(ekran=="k_hq") z.Gir(kragmir,"k_hazine",1);
                z.Islem(komut,true,1.2);
                z.Islem(komut,true,1.4);
                z.Cik(2);
                CollectionAssert.AreEqual(ekran=="yol" ? new[]{onek+"karsilama",onek+"onay"} :
                    new[]{onek+"karsilama",onek+"onay",onek+"veda"},secilen);
                if(ekran=="yol")
                {
                    z.Gir(kragmir,"gate",120);
                    z.Cik(122);
                    Assert.AreEqual(onek+"veda",secilen[3]);
                }
            }
        }

        [Test]
        public void BeklemeSinirlariKisaZiyaretVeSessizGirisiKorur()
        {
            var sesler=new List<string>();
            bool acik=false;
            var z=new ZiyaretSesi(ad=>{ if(acik) sesler.Add(ad); return acik; });
            z.Gir(false,"han",0);
            acik=true;
            z.Cik(2);
            Assert.IsEmpty(sesler);
            z.Gir(false,"han",3);
            z.Cik(4.5);
            Assert.AreEqual(1,sesler.Count);
            z.Gir(false,"han",8);
            z.Islem("han.drink",true,9);
            z.Islem("han.drink",true,16.99);
            z.Islem("han.drink",true,17);
            z.Cik(19);
            Assert.AreEqual(3,sesler.Count);
            z.Gir(false,"han",122.99);
            z.Cik(123);
            z.Gir(false,"han",123);
            z.Cik(125);
            z.Cik(135);
            Assert.AreEqual(5,sesler.Count);
            Assert.AreEqual("npc_elentha_han_sahibi_veda",sesler[4]);
        }

        [Test]
        public void SehirSaatleriWebIleAyni()
        {
            Assert.AreEqual("amb_elentha_gece",SesAyarlari.SehirOrtami(false,0,7199999));
            Assert.AreEqual("amb_elentha_gunduz",SesAyarlari.SehirOrtami(false,0,7200000));
            Assert.AreEqual("amb_kragmir_gunduz",SesAyarlari.SehirOrtami(true,0,53999999));
            Assert.AreEqual("amb_kragmir_gece",SesAyarlari.SehirOrtami(true,0,54000000));
            Assert.AreEqual("amb_yemin_pazari",SesAyarlari.SehirOrtami(false,1,0));
            Assert.AreEqual("amb_klan_karargahi",SesAyarlari.SehirOrtami(true,2,0));
        }
    }
}
