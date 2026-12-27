# Motor kopyasına tek anahtar koyar: CY=sinif (sınıf/uzmanlık çarpanları kapalı) | hepsi (yaratık ölçekleri de kapalı). Anahtar yoksa davranış aynı.
import re
f='Motor/Kurallar_battle.cs'; L=open(f).read().split('\n'); n=[]
for i,l in enumerate(L,1):
    bol = 3256<=i<=3687 or i in (2188,2210,2231,2260,3812,3876,4679)
    if bol and '"soloPvp")' in l:
        y=re.sub(r'Yontem\((z\d+_kendi), "soloPvp"\)',r'SoloC(\1)',l); assert y!=l and '"soloPvp"' not in y; L[i-1]=y; n.append(i)
    if i==2154: L[i-1]=l.replace('Yontem(z670_kendi, "soloPvp")','(WC_ORT ? Yontem(z670_kendi, "soloPvp") : Yanlis)'); assert L[i-1]!=l; n.append(i)
    if i==687: L[i-1]=l.replace('return (Olur((Oku(z179_kendi, "grp")','return CY!="" ? D(1d) : (Olur((Oku(z179_kendi, "grp")'); assert L[i-1]!=l; n.append(i)
open(f,'w').write('\n'.join(L)); print(len(n),n)
open('Carpan.cs','w').write('''using System;using System.Collections.Generic;using System.IO;
namespace Korant.Motor{
 internal sealed partial class Kurallar{
  static readonly string CY=Environment.GetEnvironmentVariable("CY")??"";   // "", sinif, hepsi
  static readonly bool WC_ORT=Environment.GetEnvironmentVariable("WC")!="0"; // düellodaki silah savunması ortalaması (kural; 0 = kapalı)
  static V SoloC(V b)=>CY!=""?Yanlis:Yontem(b,"soloPvp");
  void CarpanKapat(){ if(CY=="") return; if(CY!="sinif"&&CY!="hepsi") throw new Exception("CY?");
   V bir=Islev((V k,V[] g)=>(V)1d), ayni=Islev((V k,V[] g)=>g[0]);
   _meydan_denge_duelMultSpec=bir; _meydan_denge_duelMult=bir;                                       // düello: uzmanlık eşleşmesi
   _grup_GRUP=Kayit("anit",Kayit(),"banner",Kayit(),"siege",Kayit()); _grup_GRUP_ESYA=Kayit();       // Anıt, Sancak, Hisar
   _battle_kutShare=bir; _battle_HPUP_FILL_GRP=1d;                                                   // mühür paylaşımı, Can Artışı dolumu
   _solo_soloHero=ayni; _solo_yamanBossHero=ayni; _solo_lowGearHero=ayni; _solo_avciDeepHero=ayni; _nobet_nobetUnit=ayni; // PvE kahraman
   if(CY=="hepsi") _solo_soloWaves=ayni;                                                             // yaratık ölçeği ve dalgada 3 sınırı
   Console.WriteLine("ÇARPAN KAPALI: "+CY+(WC_ORT?"":" +wc")); }
 }}
''')
s=open('Olc.cs').read(); s2=s.replace('internal void Calis(string[] a){ Dunya();','internal void Calis(string[] a){ Dunya(); CarpanKapat();',1); assert s!=s2
s2=s2.replace('if(a[0].StartsWith("t")){ DonHazir(); Takim(a); return; }','if(a[0].StartsWith("cy")){ DonHazir(); Denet(a); return; } if(a[0]=="takim2"||a[0]=="tek"||a[0]=="takim"||a[0].StartsWith("tur")){} else if(a[0].StartsWith("t")){ DonHazir(); Takim(a); return; }'); open('Olc.cs','w').write(s2)
c=open('donolc.csproj').read(); c=re.sub(r'<Compile Include="[^"]*" Link="[^"]*"/>','',c); open('donolc.csproj','w').write(c)
