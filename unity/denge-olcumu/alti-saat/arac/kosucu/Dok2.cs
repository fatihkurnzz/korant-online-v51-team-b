using System;using System.Linq;
namespace Korant.Motor{ internal sealed partial class Kurallar{
 internal static void DokYaz(Kurallar K,string ad,V b){ if(Environment.GetEnvironmentVariable("DOK2")==null) return; string U(V u)=>string.Join(" ",new[]{"key","id","lvl","maxHp","atk","mag","def","crit","dodge","acc","dr","pwrPct","healPct","pvePower","dmgMul","soloK","mult"}.Where(k=>Olur(Oku(u,k))).Select(k=>k+"="+JsonYaz(Oku(u,k)))); Console.WriteLine("DOK "+ad+" alan:"+string.Join(",",AlanAdlari(b).Select(x=>x.AsString()))); foreach(V u in Gez(Oku(b,"party"))) Console.WriteLine("  P "+U(u)); foreach(V d in Gez(Oku(b,"waves"))) foreach(V u in Gez(d)) Console.WriteLine("  D "+U(u)); }
}}
