using System;using System.Collections.Generic;using System.IO;
namespace Korant.Motor{
 internal sealed partial class Kurallar{
  static readonly string CY=Environment.GetEnvironmentVariable("CY")??"";   // "", sinif, hepsi
  static readonly bool WC_ORT=Environment.GetEnvironmentVariable("WC")!="0"; // düellodaki silah savunması ortalaması (kural; 0 = kapalı)
  static readonly HashSet<string> AC=new((Environment.GetEnvironmentVariable("AC")??"").Split(','));
  static bool Acik(int s)=>AC.Contains(s.ToString())||s>=3256&&s<=3687&&AC.Contains("P")||(s<=2260||s==4679)&&AC.Contains("D")||(s==3812||s==3876)&&AC.Contains("K");
  V SoloC(V b,int s)=>CY!=""&&!Acik(s)?Yanlis:Yontem(b,"soloPvp");
  void CarpanKapat(){ if(CY=="") return; if(CY!="sinif"&&CY!="hepsi") throw new Exception("CY?");
   V bir=Islev((V k,V[] g)=>(V)1d), ayni=Islev((V k,V[] g)=>g[0]);
   if(!AC.Contains("M")) { _meydan_denge_duelMultSpec=bir; _meydan_denge_duelMult=bir; }                                       // düello: uzmanlık eşleşmesi
   _grup_GRUP=Kayit("anit",Kayit(),"banner",Kayit(),"siege",Kayit()); _grup_GRUP_ESYA=Kayit();       // Anıt, Sancak, Hisar
   _battle_kutShare=bir; _battle_HPUP_FILL_GRP=1d;                                                   // mühür paylaşımı, Can Artışı dolumu
   _solo_soloHero=ayni; _solo_yamanBossHero=ayni; _solo_lowGearHero=ayni; _solo_avciDeepHero=ayni; _nobet_nobetUnit=ayni; // PvE kahraman
   if(CY=="hepsi") _solo_soloWaves=ayni;                                                             // yaratık ölçeği ve dalgada 3 sınırı
   Console.WriteLine("ÇARPAN KAPALI: "+CY+(WC_ORT?"":" +wc")); }
 }}
