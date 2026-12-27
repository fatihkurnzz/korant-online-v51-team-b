using System;using System.Collections.Generic;using System.IO;
namespace Korant.Motor{
 internal sealed partial class Kurallar{
  static readonly string CY=Environment.GetEnvironmentVariable("CY")??"";   // "", sinif, hepsi
  static readonly bool WC_ORT=Environment.GetEnvironmentVariable("WC")!="0"; // düellodaki silah savunması ortalaması (kural; 0 = kapalı)
  V SoloC(V b)=>CY!=""?Yanlis:Yontem(b,"soloPvp");
  void CarpanKapat(){ if(CY=="") return; if(CY!="sinif"&&CY!="hepsi") throw new Exception("CY?");
   V bir=Islev((V k,V[] g)=>(V)1d), ayni=Islev((V k,V[] g)=>g[0]);
   _meydan_denge_duelMultSpec=bir; _meydan_denge_duelMult=bir;                                       // düello: uzmanlık eşleşmesi
   _grup_GRUP=Kayit("anit",Kayit(),"banner",Kayit(),"siege",Kayit()); _grup_GRUP_ESYA=Kayit();       // Anıt, Sancak, Hisar
   _battle_kutShare=bir; _battle_HPUP_FILL_GRP=1d;                                                   // mühür paylaşımı, Can Artışı dolumu
   _solo_soloHero=ayni; _solo_yamanBossHero=ayni; _solo_lowGearHero=ayni; _solo_avciDeepHero=ayni; _nobet_nobetUnit=ayni; // PvE kahraman
   if(CY=="hepsi") _solo_soloWaves=ayni;                                                             // yaratık ölçeği ve dalgada 3 sınırı
   Console.WriteLine("ÇARPAN KAPALI: "+CY+(WC_ORT?"":" +wc")); }
 }}
