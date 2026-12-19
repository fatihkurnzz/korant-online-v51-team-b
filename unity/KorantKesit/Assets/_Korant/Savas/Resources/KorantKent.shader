Shader "Korant/Kent"
{
    Properties
    {
        [PerRendererData] _MainTex ("Şehir",2D)="white" {}
        _Kent ("Halk, zaman, gece, ışık",Vector)=(0,0,0,1)
    }
    SubShader
    {
        Tags { "Queue"="Transparent" "RenderType"="Transparent" "IgnoreProjector"="True" }
        Cull Off ZWrite Off ZTest [unity_GUIZTestMode]
        Blend SrcAlpha OneMinusSrcAlpha
        Pass
        {
            CGPROGRAM
            #pragma target 3.0
            #pragma vertex vert
            #pragma fragment frag
            #include "UnityCG.cginc"
            sampler2D _MainTex;
            float4 _Kent;
            struct InData { float4 pos:POSITION; float2 uv:TEXCOORD0; half4 color:COLOR; };
            struct OutData { float4 pos:SV_POSITION; float2 uv:TEXCOORD0; half4 color:COLOR; };
            OutData vert(InData v)
            {
                OutData o;
                o.pos=UnityObjectToClipPos(v.pos);
                o.uv=v.uv;
                o.color=v.color;
                return o;
            }

            float leke(float2 d,float2 yari)
            {
                d/=yari;
                float k=saturate(1-dot(d,d));
                return k*k;
            }
            // İki bacanın dumanı rüzgarla farklı hızda yayılır.
            float duman(float2 q,float t)
            {
                if(abs(q.x)>68 || q.y>0 || q.y< -74)return 0;
                float h=-q.y;
                float s=h*.19-t*1.9;
                q.x-=h*(.48+.11*sin(t*.54))+sin(s*.69)*(1+h*.072);
                return leke(q+float2(0,30),float2(5+h*.33,34))*(.68+.32*sin(s));
            }
            float kor(float2 q,float t)
            {
                if(abs(q.x)>52 || abs(q.y)>82)return 0;
                float c=0;
                [unroll] for(int i=0;i<5;i++)
                {
                    float u=frac(t*(.24+.027*i)+i*.39);
                    float2 d=q-float2(sin(9.8*i)*21+6*sin(i*6.8+u*5),6-81*u);
                    c+=leke(d,float2(1.45,2.4))*4*u*(1-u);
                }
                return c;
            }
            half4 frag(OutData i):SV_Target
            {
                // Her iki resim 16:9. Konumlar üst soldan 880x495 tasarım birimi.
                float2 p=float2(i.uv.x,1-i.uv.y)*float2(880,495);
                float t=_Kent.y, gece=_Kent.z;
                bool k=_Kent.x>.5;
                float2 kap=p-float2(440,k?379:375);
                float2 kristal=p-float2(440,k?241:254);
                float2 ocak=p-(k?float2(220,167):float2(226,217));
                float2 su=float2(abs(p.x-440)-(k?128:270),p.y-(k?110:124));
                float akinti=leke(su,k?float2(14,56):float2(25,50));
                float2 uv=i.uv;
                if(akinti>0)
                    uv.y+=.005*akinti*sin(su.y*.27+su.x*.33-6*t);
                half4 a=tex2D(_MainTex,uv);
                float3 c=a.rgb;
                float3 ton=k?float3(1,.19,.045):float3(.095,.55,1);
                float3 sicak=float3(1,.49,.11);
                float ates=.83+.1*sin(t*4)+.07*sin(t*7.4);
                float nabiz=.68+.32*sin(t*1.85);
                float iz=leke(kristal,float2(53,71))*(.16+.26*nabiz);
                float halka=leke(kap,float2(50,57));
                if(halka>0)
                {
                    float2 yon=kap*rsqrt(max(1,dot(kap,kap)));
                    float aci=t*1.8-length(kap)*.19;
                    float dalga=dot(yon,float2(cos(aci),sin(aci)));
                    iz+=halka*(.13+.39*dalga*dalga);
                }
                iz+=akinti*(.16+.09*sin(7*t-.38*su.y));
                iz+=kor(kristal,t)*.95;
                float baca=duman(p-float2(215,k?108:143),t)+
                    duman(p-(k?float2(662,103):float2(684,146)),t+3.7);
                float isik=leke(ocak,float2(46,35))*ates+.87*kor(ocak,t+2);
                isik+=leke(p-(k?float2(139,344):float2(160,361)),float2(31,29))*(.32+.41*gece);
                isik+=leke(float2(abs(p.x-440)-(k?36:30),p.y-(k?139:169)),float2(17,21))*(.6+.3*sin(4*t+p.x));
                // Akşam aydınlanan pencereler ve kapılar. Yazılar ayrı tuvalde.
                float pencere=saturate((c.r-c.b-.06)*2.4)*smoothstep(.25,.72,c.r);
                c*=lerp(float3(1,1,1),float3(.49,.59,.76),gece*(1-pencere));
                c=lerp(c,float3(.77,.79,.83),baca*.29);
                c+=_Kent.w*(ton*iz+sicak*(.42*isik+.15*gece*pencere))*(1-saturate(c));
                return half4(c,a.a)*i.color;
            }
            ENDCG
        }
    }
}
