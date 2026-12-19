using UnityEngine;

namespace Korant.Savas
{
    internal sealed partial class GecitArazisi
    {
        // Yalnız savaş alanının dış yarısında. Yürünebilir zemine, kameralara ve
        // dizilim noktalarına dokunmadan mevcut arazi ağına eklenir.
        // Geniş boss çekiminde kare zeminin arka kenarı görünmesin.
        // Kapalı dağ silueti aynı ağ ve malzemede. Ayrı örnekleme
        // dizisi sayesinde ağaç ve taşların yerleri değişmez.
        void Sirtlar()
        {
            const int adet=112;
            for(int kat=0;kat<2;kat++)
            {
                float yaricap=18.8f+kat*9.2f;
                var renkli=Orman ? Color.Lerp(tas,yosun,.56f) : tas;
                int ilk=v.Count;
                for(int i=0;i<adet;i++)
                {
                    float a=2*Mathf.PI*i/adet;
                    float u=Mathf.Sin(a*7+kat*2.3f)*.9f+Mathf.Cos(a*13-kat)*.7f;
                    float t=Mathf.PerlinNoise(15+Mathf.Sin(a)*14,30+kat*4+Mathf.Cos(a)*14);
                    float h=2.7f+kat*3.2f+u+4.7f*t;
                    var yon=Yon(a);
                    var orta=yon*(yaricap-2+t*1.3f)+Vector3.up*h*.39f;
                    var tepe=yon*(yaricap+t*1.7f)+Vector3.up*h;
                    int j=Ekle(yon*(yaricap-4)-Vector3.up*.7f,Ton(renkli,.31f));
                    Ekle(orta,Ton(renkli,.56f+.34f*t));
                    Ekle(tepe,Ton(renkli,.98f+.75f*t));
                    int k=i==adet-1?ilk:j+3;
                    Dort(j,k,k+1,j+1);
                    Dort(j+1,k+1,k+2,j+2);
                }
            }
            // Zirvelerin gerisinde göğün ufka yakın bölümü. Aynı ağ,
            // ek malzeme yok. Uzak sırt en fazla 29,7 birim yarıçapta.
            const int dilim=48;
            int bas=v.Count;
            for(int i=0;i<dilim;i++)
            {
                var uzak=Yon(2*Mathf.PI*i/dilim)*39f;
                int k=Ekle(uzak-Vector3.up*2,Color.white);
                Ekle(uzak+Vector3.up*25,Color.white);
                int j=i==dilim-1?bas:k+2;
                Dort(k,j,j+1,k+1);
            }
        }

        void Ufuk()
        {
            Sirtlar();
            Vector3 ileri=Yon(.52f),yan=Yon(.52f-Mathf.PI*.5f),y=Vector3.up;
            var metal=kizil?new Color(.28f,.104f,.054f,.5f):new Color(.29f,.34f,.39f,.5f);
            var lacivert=new Color(.038f,.074f,.19f,.5f);
            var bayrak=kizil?new Color(.29f,.029f,.012f,.5f):lacivert;
            var kor=new Color(.8f,.13f,.013f,1);
            var buz=new Color(.044f,.27f,.51f,1);
            var ruh=new Color(.034f,.34f,.24f,1);
            Vector3 Nokta(float x,float d)=>ileri*d+yan*x;
            void Goz(Vector3 o,float r,Color c,int n=8)
            {
                Kat(o,.026f,r,r,c,n);
                Kat(o+y*r,r,.009f,r*1.42f,c,n);
            }
            void Dikme(Vector3 p,float h,Color m,Color parilti)
            {
                Kat(p,.43f,.34f,.22f,tas,8);
                Kat(p+y*.22f,.32f,.235f,h-.21f,m,8,.032f);
                Kat(p+y*(h-.13f),.27f,.31f,.085f,altin,8);
                Kat(p+y*h,.32f,.41f,.11f,m,8);
                Kat(p+y*(h+.11f),.396f,.31f,.069f,altin,8);
                Goz(p+y*(h+.18f),.155f,parilti);
            }
            void Bayrak(Vector3 p,float h,Color c,int yon)
            {
                Kat(p,.133f,.09f,.34f,tas,7);
                Kat(p+y*.34f,.055f,.034f,h-.34f,kabuk,8);
                Goz(p+y*h,.088f,altin);
                for(int k=0;k<=12;k++)
                {
                    float u=k/12f;
                    Vector3 a=p+yan*(yon*(.02f+u*.77f))+ileri*(.091f*Mathf.Sin(9*u))+y*(h-.08f-u*.14f);
                    int i=Ekle(a,altin);
                    Ekle(a-y*.048f,c);
                    Ekle(a-y*(.78f-.18f*Mathf.Sin(u*3.14f)),Ton(c,.68f));
                    Ekle(a-y*(.826f-.18f*Mathf.Sin(u*3.14f)),altin);
                    if(k>0)for(int j=0;j<3;j++)Dort(i-4+j,i+j,i+j+1,i-3+j);
                }
            }
            void Basamak(Vector3 o,float r,Color m,int n)
            {
                for(int i=0;i<n;i++)
                    Kat(o+y*i*.125f,r-i*.11f,r-i*.11f-.036f,.124f,Ton(m,i%2==0?1:.80f),16);
            }
            if(son)
            {
                for(int i=-1;i<=1;i+=2)
                    Bayrak(Nokta(3.66f*i,4.88f),2.34f,bayrak,-i);
            }
            for(int i=-1;i<=1;i+=2)
            {
                var a=Nokta(3.64f*i,5.3f);
                var b=Nokta(2.4f*i,5.95f);
                switch(ortam)
                {
                    case Ortam.Koru:
                        Cam(a,4.1f);Cam(b,5.8f);
                        for(int j=0;j<6;j++)Ot(b-ileri*.86f+yan*j*.14f,.39f);
                        break;
                    case Ortam.Ova:
                        for(int j=0;j<14;j++)Ot(b-ileri*R(.4f,.83f)+yan*R(-1.35f,1.35f),R(.19f,.69f));
                        if(!son)Bayrak(b,1.77f,bayrak,i);
                        break;
                    case Ortam.Ocak: case Ortam.Baskin: case Ortam.Derinlik:
                        int count=ortam==Ortam.Baskin?9:5;
                        for(int j=0;j<count;j++){
                            var p=a-yan*i*j*.33f+ileri*R(.04f,.52f);
                            float h=R(.35f,ortam==Ortam.Derinlik?3.7f:1.65f);
                            Kat(p,.29f,.24f,h,kabuk,6,.12f);
                            Kat(p+y*h,.24f,.18f,.054f,ortam==Ortam.Derinlik?ruh:kor,6);
                            Kat(p+y*(h+.054f),.18f,.05f,.22f,tas,6,.1f);
                        }
                        break;
                    case Ortam.Guz: Cam(b,5);Cam(a,4);break;
                    case Ortam.Sis: case Ortam.Kuyu:
                        for(int j=0;j<5;j++)Goz(a-yan*i*j*.63f+ileri*R(.2f,.74f),R(.042f,.11f),ruh,6);
                        if(ortam==Ortam.Kuyu)Dikme(b,1.31f,tas,ruh);
                        break;
                    case Ortam.Hisar: case Ortam.Sancak: case Ortam.Akin:
                        Bayrak(b,2.26f,ortam==Ortam.Sancak && i==1?new Color(.30f,.03f,.02f,.5f):bayrak,i);
                        if(ortam==Ortam.Hisar)Dikme(a,3.38f,metal,kor);
                        if(ortam==Ortam.Akin)Cam(a,3.73f);
                        break;
                    case Ortam.Av:
                        Sutun(a,1.58f,true);Cam(b,5.54f);break;
                    case Ortam.Muhur: case Ortam.Mabet: case Ortam.Nobet:
                        Dikme(b,1.44f,tas,buz);
                        if(ortam==Ortam.Muhur)for(int j=0;j<3;j++)Goz(a+yan*i*.24f*j,.24f-j*.048f,buz,4);
                        if(ortam==Ortam.Nobet)Bayrak(a,2.12f,bayrak,-i);
                        break;
                    case Ortam.Meydan: case Ortam.Yemin: case Ortam.Destan:
                        Dikme(a,1.75f,metal,kizil?kor:buz);
                        if(ortam==Ortam.Meydan || ortam==Ortam.Destan)Bayrak(b,1.89f,bayrak,-i);
                        break;
                    default:Dikme(a,2.24f,tas,kizil?kor:buz);break;
                }
            }
            var o=Nokta(0,6.35f);
            switch(ortam)
            {
                case Ortam.Kule: case Ortam.Anit:
                    Basamak(o,1.8f,metal,5);
                    Kat(o+y*.625f,.91f,.77f,ortam==Ortam.Kule?4f:1.06f,tas,8);
                    if(ortam==Ortam.Anit)Goz(o+y*1.69f,.43f,buz,4);
                    break;
                case Ortam.Kuyu: case Ortam.Muhur:
                    Basamak(o,1.48f,tas,3);
                    Kat(o+y*.375f,1.18f,1.08f,.087f,altin,24);
                    Kat(o+y*.463f,.98f,.96f,.013f,ortam==Ortam.Kuyu?ruh:buz,24);
                    break;
                case Ortam.Baskin: case Ortam.Yemin: case Ortam.Destan:
                    Basamak(o,1.67f,tas,3);Dikme(o+y*.375f,.86f,metal,ortam==Ortam.Baskin?kor:buz);break;
            }
            if(ortam==Ortam.Nobet)KulKristali(Nokta(-4.26f,2.91f));
        }

        // Kristal Nöbeti'nin Kül Kristali. Sınır Anıtı gibi bir savaş
        // birimi değildir. Mevcut sahne ağı ve yüzey malzemesini paylaşır.
        void KulKristali(Vector3 p)
        {
            var y=Vector3.up;
            var patina=new Color(.125f,.094f,.068f,.5f);
            var tunc=new Color(.73f,.49f,.25f,.5f);
            var parlak=new Color(.13f,.70f,.95f,1f);
            var isik=new Color(.007f,.30f,.48f,1f);
            var deniz=new Color(.023f,.25f,.52f,.79f);
            var turkuaz=new Color(.05f,.65f,.82f,.79f);
            // İç içe basamaklar. Süs kuşakları ardışık ve ortak kenarlı.
            Kat(p,.986f,.93f,.088f,patina,24);
            Kat(p+y*.088f,.93f,.91f,.047f,tunc,24);
            Kat(p+y*.135f,.91f,.83f,.121f,patina,24);
            Kat(p+y*.256f,.83f,.81f,.041f,tunc,24);
            Kat(p+y*.297f,.78f,.68f,.032f,patina,24);
            Kat(p+y*.329f,.657f,.625f,.018f,isik,24);
            Kat(p+y*.347f,.572f,.56f,.012f,deniz,24);
            for(int i=0;i<8;i++)
            {
                var c=p+Yon(i*Mathf.PI/4)*.85f;
                Kat(c,.143f,.106f,.312f,tunc,6);
                Kat(c+y*.312f,.072f,.023f,.049f,parlak,6);
            }
            var dip=p+y*.435f;
            var zirve=p+y*2.64f;
            for(int i=0;i<8;i++)
            {
                float a=.52f+Mathf.PI*i/4;
                var sol=Yon(a-.3926991f);
                var sag=Yon(a+.3926991f);
                var alt=p+y*.98f;
                var ust=p+y*2.101f;
                var a0=alt+sol*.491f;
                var a1=alt+sag*.491f;
                var b0=ust+sol*.354f;
                var b1=ust+sag*.354f;
                float f=(i%2==0?.89f:.58f);
                var j=Ekle(a0,Ton(deniz,f));
                Ekle(b0,Ton(turkuaz,.73f*f));
                Ekle(b1,Ton(deniz,f));
                Ekle(a1,Ton(turkuaz,.88f*f));
                int merkez=Ekle((a0+a1+b0+b1)*.25f+Yon(a)*.029f,Ton(deniz,f*.58f));
                for(int k=0;k<4;k++)Uc(j+k,j+(k+1)%4,merkez);
                Uc(Ekle(dip,parlak),j,j+3);
                Uc(Ekle(zirve,parlak),j+2,j+1);
                // Faset başına tek rün. Şerit yüzeyin dışına oturur.
                Vector3 Nokta(float u,float h)
                {
                    var l=Vector3.Lerp(a0,b0,h);
                    var r=Vector3.Lerp(a1,b1,h);
                    return Vector3.Lerp(l,r,u)+Yon(a)*.035f;
                }
                void Ciz(float u,float h,float x,float z)
                {
                    var yon=(Nokta(x,z)-Nokta(u,h)).normalized;
                    var n=Vector3.Cross(yon,Yon(a))*.018f;
                    var t=Ekle(Nokta(u,h)-n,parlak);
                    Ekle(Nokta(u,h)+n,parlak);
                    Ekle(Nokta(x,z)+n,parlak);
                    Ekle(Nokta(x,z)-n,parlak);
                    Dort(t,t+1,t+2,t+3);
                }
                Ciz(.48f,.12f,.48f,.36f);
                Ciz(.48f,.36f,.21f,.49f);
                Ciz(.21f,.49f,.52f,.62f);
                Ciz(.52f,.62f,.8f,.49f);
                Ciz(.8f,.49f,.48f,.36f);
                Ciz(.52f,.62f,.52f,.84f);
            }
        }
    }
}
