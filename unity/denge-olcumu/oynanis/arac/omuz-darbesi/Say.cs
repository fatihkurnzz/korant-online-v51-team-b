using System;using System.Linq;using System.Collections.Generic;
namespace Korant.Motor{ internal sealed partial class Kurallar{ internal static readonly SortedDictionary<string,int> OMUZ=new(StringComparer.Ordinal);
 static Kurallar(){ AppDomain.CurrentDomain.ProcessExit+=(a,b)=>{ foreach(var x in OMUZ) Console.WriteLine("SAYAC "+x.Key+" "+x.Value); }; }
 void OmuzSay(V S,V hedef,V hepsi){ string id=Oku(S,"id").AsString(); bool oy=Gez(hepsi).Any(x=>Olur(Oku(x,"cls"))),vur=Gez(hedef).Any(x=>Olur(Oku(x,"cls"))); string k=(id=="yeni_omuzdarbesi"?"omuz":"öteki")+(oy?" | rakip oyuncu":" | rakip canavar")+(vur?(Gez(hedef).Where(x=>Olur(Oku(x,"cls"))).All(x=>Olur(Oku(x,"npc")))?" | hedef oyunun yönettiği (npc)":" | HEDEF GERÇEK OYUNCU"):""); OMUZ[k]=OMUZ.GetValueOrDefault(k)+1; } } }
