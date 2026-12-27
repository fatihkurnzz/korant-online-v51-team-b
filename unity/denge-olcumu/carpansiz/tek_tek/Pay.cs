using System;using System.Collections.Generic;using System.Linq;
namespace Korant.Motor{ internal sealed partial class Kurallar{
 void PayYaz(){ SecimOku(); foreach(int lv in new[]{16,26,36,46,56,65}) foreach(string bs in new[]{"zayif","iyi","essiz"}) foreach(string y in YOL){ V p=Giydir(y,lv,Basamak(bs,y,lv),5u,"default",null); V u=Cagir(_hero_heroUnit,p,"h0"); V b=SeferSavasi(p,"1-6",0,5u); V v=Oku(Oku(b,"party"),0d); string O(string f)=>Oku(u,f).Sayi>0?N(Oku(v,f).Sayi/Oku(u,f).Sayi):"0"; Console.WriteLine($"PAY {lv} {bs} {y} {O("maxHp")} {O("atk")} {O("mag")} {O("def")}"); } }
}}
