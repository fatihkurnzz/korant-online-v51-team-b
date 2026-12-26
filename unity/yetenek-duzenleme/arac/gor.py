import re
A='/tmp/claude-0/s/333146627877/scratchpad/agac/'
src=open(A+'kor.py').read(); exec(src[:src.index("M='Scripts")])
import builtins
d0=d
def d(f,*c):
    crlf=b'\r\n' in open(f,'rb').read(); k=lambda s:s.replace('\n','\r\n') if crlf else s
    d0(f,*[(k(a),k(b)) for a,b in c])
M='Scripts/Motor/Kurallar_'
f=M+'silah.cs'
d(f,('''        /// <summary>Karakterin azami manası.</summary>
''','''        /// <summary>
        /// Görünmezlik ("invis"): Görüş'ü ("see") olmayan rakip onu tek hedef olarak seçemez. Topluca ya da rastgele vuran yetenek yine değer.
        /// Durum yokken liste olduğu gibi döner; eski savaşların gidişi değişmez.
        /// </summary>
        V Gorulen(V birim,V rakipler)
        {
            bool gizli=false;
            foreach(V x in Gez(rakipler)) gizli|=Gizli(birim,x);
            if(!gizli) return rakipler;
            var acik=new List<V>();
            foreach(V x in Gez(rakipler)) if(!Gizli(birim,x)) acik.Add(x);
            return Dizi(acik.ToArray());
        }
        bool Gizli(V birim,V rakip)
            => Olur(Cagir(_battle_has,rakip,"invis")) && !Olur(Ayni(Oku(birim,"side"),Oku(rakip,"side"))) && !Olur(Cagir(_battle_has,birim,"see"));
        /// <summary>Tek hedef seçilebilen rakipler. Hiçbiri görünmüyorsa hepsi seçilebilir ama yetenek boşa gider (BosaGitti).</summary>
        V Secilebilen(V birim,V rakipler)
        {
            V acik=Gorulen(birim,rakipler);
            return Oku(acik,"length").Sayi>0 ? acik : rakipler;
        }
        /// <summary>Rakibe yönelen yetenek, kullananın görünmezliğini bozar.</summary>
        void GorunmezlikBoz(V birim,V beceri)
        {
            if(!Olur(Cagir(_battle_has,birim,"invis"))) return;
            V tur=Oku(beceri,"target");
            bool rakibe=Olur(Ayni(tur,"enemy")) || Olur(Ayni(tur,"enemies")) || Olur(Ayni(tur,"random"));
            foreach(V x in Gez(Oku(beceri,"fx"))) rakibe|=Olur(Ayni(Oku(x,"to"),"foes"));
            if(!rakibe) return;
            var kalan=new List<V>();
            foreach(V x in Gez(Oku(birim,"st"))) if(!Olur(Ayni(Oku(x,"s"),"invis"))) kalan.Add(x);
            Yaz(birim,"st",Dizi(kalan.ToArray()));
        }
        /// <summary>Göremediği rakibe vuran tek hedefli yetenek kimseye değmez.</summary>
        V HedefBirim(V birim,V hedef,V olay)
        {
            if(!Gizli(birim,hedef)) return Dizi(hedef);
            Yontem(Oku(olay,"fx"),"push",Kayit("k","ward","u",Oku(hedef,"id"),"s","invis"));
            return Dizi();
        }
        /// <summary>Karakterin azami manası.</summary>
'''),('Olur(Ayni(tur,"enemy")) ? Yontem(savas,"foesFor",birim,beceri)','Olur(Ayni(tur,"enemy")) ? Secilebilen(birim,Yontem(savas,"foesFor",birim,beceri))'))
d(M+'battle.cs',
('z330_foes = Yontem(z325_kendi, "foesFor", z327_u, z329_S);','z330_foes = Secilebilen(z327_u, Yontem(z325_kendi, "foesFor", z327_u, z329_S));'),
('z959_foes = Yontem(z951_kendi, "foes", z953_u);','z959_foes = Gorulen(z953_u, Yontem(z951_kendi, "foes", z953_u));'),
('                z969_targetId = KorHedef(z965_kendi, z967_u, z970_S, z969_targetId);\n','                z969_targetId = KorHedef(z965_kendi, z967_u, z970_S, z969_targetId);\n                GorunmezlikBoz(z967_u, z970_S);\n'),
('z972_targets = Dizi(Yontem(z965_kendi, "get", z969_targetId))','z972_targets = HedefBirim(z967_u, Yontem(z965_kendi, "get", z969_targetId), z971_ev)'))
C=r'\"blind\":{\"name\":\"Körlük\"'
d(M+'content.cs',(C,r'\"invis\":{\"name\":\"Görünmezlik\",\"good\":true,\"icon\":\"◍\",\"desc\":\"Düşmanlar onu göremez ve tek hedef olarak vuramaz; düşmana yetenek kullanınca biter\"},\"see\":{\"name\":\"Görüş\",\"good\":true,\"icon\":\"◉\",\"desc\":\"Görünmez düşmanları görür ve onlara vurabilir\"},'+C))
d(M+'skills.cs',('Metin(" (her tur +", Oku(z289_f, "p"), " can)")','Metin(" (her tur +", Oku(z289_f, "p"), " can)")') ,
('z294_P = (Olur(Ayni(Oku(z289_f, "p"), Yok)) ? D("") :','z294_P = Olur(Ayni(Oku(z289_f, "s"), D("see"))) ? D(" (görünmez düşmanları görür)") : (Olur(Ayni(Oku(z289_f, "p"), Yok)) ? D("") :'),
('D("Lupine Eyes"), D("self"), D(5d), D("buff"), Dizi(Cagir(_skills_st, D("critUp"), D(2d), D(1d), D("self")))','D("Lupine Eyes"), D("self"), D(5d), D("buff"), Dizi(Cagir(_skills_st, D("critUp"), D(2d), D(1d), D("self")), Cagir(_skills_st, D("see"), D(2d), D(1d), D("allies")))'))
G='Scripts/Savas/Saf/'
d(G+'Giris/GirisMetinleri.cs',('            { "Körlük", "Blind" },\n','            { "Körlük", "Blind" },\n            { "Görünmezlik", "Invisible" },\n            { "Görüş", "True Sight" },\n            { "Boşa gitti", "Hit nothing" },\n'))
d(G+'Cizelge/SavasSesi.cs',('or "strUp" or "apUp"','or "strUp" or "apUp" or "invis" or "see"'))
d(G+'Cizelge/BoyaliEfektSecimi.cs',('or "strUp" or "apUp" =>','or "strUp" or "apUp" or "invis" or "see" =>'))
d(G+'Durum/GorselDurum.cs',('or "strUp" or "apUp" or "resUp" or "ward";','or "strUp" or "apUp" or "resUp" or "ward" or "invis" or "see";'),
('''                case SakinmaEtkisi _:
                    b._durumlar.Remove("ward");
''','''                case SakinmaEtkisi w:
                    if (w.Durum == "invis") return GorselDegisim.Yok; // görünmeze değmeyen vuruş kalkanını harcamaz
                    b._durumlar.Remove("ward");
'''),
('''{ kaynak.Mp = bo.Mp.Value; return GorselDegisim.Mp; }
                    return GorselDegisim.Yok;''','''{ kaynak.Mp = bo.Mp.Value; return GorselDegisim.Mp | GorunmezlikBoz(bo); }
                    return GorunmezlikBoz(ip.Olay as BeceriOlayi);'''),
('        static void ZararlilariSil(','''        // Rakibe yönelen yetenek kullananı görünür yapar (Kurallar_silah.cs GorunmezlikBoz); motor bunun için ayrı olay göndermez.
        GorselDegisim GorunmezlikBoz(BeceriOlayi o)
        {
            if (o == null || !_birimler.TryGetValue(o.Birim, out var k) || !k._durumlar.Contains("invis")) return GorselDegisim.Yok;
            foreach (var e in o.Etkiler)
                if (_birimler.TryGetValue(e.Birim, out var h) && h.Taraf != k.Taraf)
                {
                    k._durumlar.Remove("invis");
                    return GorselDegisim.Durumlar;
                }
            return GorselDegisim.Yok;
        }

        static void ZararlilariSil('''))
d('Scripts/Savas/Yonetim/IpucuUygulayici.cs',('                    if (k != null && (degisim & GorselDegisim.Mp) != 0) Can(k);\n','                    if (k != null && (degisim & GorselDegisim.Mp) != 0) Can(k);\n                    if (k != null && (degisim & GorselDegisim.Durumlar) != 0 && _durum.Bul(k.Id, out var kd)) _arayuz.DurumlarDegisti(k, kd.Durumlar);\n'))
d('Scripts/Savas/Arayuz/Kit/HudKiti.cs',('weakP blind")','weakP blind see invis")'))
d('Scripts/Savas/Arayuz/Gorunumler/BasUstuGostergesi.cs',('            gorunur &= Canli;\n','            gorunur &= Canli && !Gizli;\n'),('        bool _hedef;\n','        /// <summary>Oyuncunun göremediği düşman: çubuğu yerini belli etmesin.</summary>\n        public bool Gizli { get; set; }\n        bool _hedef;\n'))
d('Scripts/Savas/Arayuz/SavasArayuzu.cs',
('b.Metin == "dodge" ? "Kaçındı" : "Savuşturdu"','b.Metin == "dodge" ? "Kaçındı" : b.Metin == "invis" ? "Boşa gitti" : "Savuşturdu"'),
('            _bilgiSatiri?.EtkileriYenile();\n            if (_basUstu == null) return;','            _bilgiSatiri?.EtkileriYenile();\n            Gizlilik();\n            if (_basUstu == null) return;'),
('                g.Hedeflenebilir(hedef,!b.Olu);\n','                g.Gizli = Gizlenen(b);\n                g.Hedeflenebilir(hedef,!b.Olu);\n'),
('        void BasUstuDurumlari()\n','''        // Görünmezlik: oyuncunun tarafında Görüş'ü olan yoksa düşman sahneden silinir. Kendi görünmez
        // savaşçısı ve gördüğü görünmez düşman yarı saydam durur.
        bool _gorus;
        bool Gizlenen(HudBirimi b) => b != null && !b.Olu && !b.Dost && !_gorus && b.Durumlar.Contains("invis");
        void Gizlilik()
        {
            _gorus = false;
            foreach (var b in _model.Birimler) _gorus |= b != null && b.Dost && !b.Olu && b.Durumlar.Contains("see");
            foreach (var b in _model.Birimler)
                if (b != null && _gorunumler.TryGetValue(b.Id, out var g) && g)
                    g.Gizle(b.Olu || !b.Durumlar.Contains("invis") ? Gorunurluk.Acik : Gizlenen(b) ? Gorunurluk.Gizli : Gorunurluk.Saydam);
        }

        void BasUstuDurumlari()
'''),
('                    if (b != null && !b.Olu && b.Dost == (tur == "allies")) _topluluk.Add(b.Id);\n            return _topluluk;','                    if (b != null && !b.Olu && b.Dost == (tur == "allies") && !Gizlenen(b)) _topluluk.Add(b.Id);\n            return _topluluk;'))
B='Scripts/Savas/Birimler/BirimGorunumu.cs'
d(B,('            HalkaGoster(false, Color.clear);\n            if (_hedefDairesi)','            Gizle(Gorunurluk.Acik);\n            HalkaGoster(false, Color.clear);\n            if (_hedefDairesi)'),
('        void OnDestroy()\n        {\n','''        Gorunurluk _gorunurluk;
        readonly List<Renderer> _kapali = new List<Renderer>();
        readonly List<(Renderer r, Material[] asil)> _saydam = new List<(Renderer, Material[])>();
        readonly Dictionary<Material, Material> _saydamlar = new Dictionary<Material, Material>();

        /// <summary>Görünmezlik: gövde yarı saydam olur ya da hiç çizilmez. Nesne açık kalır; hareket, efekt ve seçim halkaları işler.</summary>
        public void Gizle(Gorunurluk g)
        {
            if (_gorunurluk == g) return;
            _gorunurluk = g;
            foreach (var r in _kapali) if (r) r.forceRenderingOff = false;
            foreach (var (r, asil) in _saydam) if (r) r.sharedMaterials = asil;
            _kapali.Clear();
            _saydam.Clear();
            if (g == Gorunurluk.Acik) return;
            foreach (var r in GetComponentsInChildren<Renderer>(true))
            {
                if (r == _halka || r is ParticleSystemRenderer || r.GetComponent<HedefDairesi>()) continue;
                var mal = r.sharedMaterials;
                bool kati = mal.Length > 0;
                foreach (var m in mal) kati &= m && m.renderQueue < (int)UnityEngine.Rendering.RenderQueue.Transparent;
                // Yer gölgesi ve ışıma saydam gövdenin altında kalmasın.
                if (g == Gorunurluk.Gizli || !kati || !_halka || r.shadowCastingMode == UnityEngine.Rendering.ShadowCastingMode.ShadowsOnly)
                {
                    if (r.forceRenderingOff) continue;
                    r.forceRenderingOff = true;
                    _kapali.Add(r);
                    continue;
                }
                var yeni = new Material[mal.Length];
                for (int i = 0; i < mal.Length; i++)
                    if (!_saydamlar.TryGetValue(mal[i], out yeni[i]) || !yeni[i])
                        _saydamlar[mal[i]] = yeni[i] = SavasMalzemeleri.Saydam(_halka.sharedMaterial, mal[i]);
                _saydam.Add((r, mal));
                r.sharedMaterials = yeni;
            }
        }

        void OnDestroy()
        {
            foreach (var m in _saydamlar.Values) if (m) Destroy(m);
            _saydamlar.Clear();
'''),
('    public sealed class BirimGorunumu : MonoBehaviour\n','    /// <summary>Birimin sahnedeki görünürlüğü (Görünmezlik durumu).</summary>\n    public enum Gorunurluk { Acik, Saydam, Gizli }\n\n    public sealed class BirimGorunumu : MonoBehaviour\n'))
d('Scripts/Savas/Model/SavasMalzemeleri.cs',('        /// <summary>URP Unlit/Lit saydamlığı','''        static readonly string[] Dokular = { "_BaseMap", "baseColorTexture", "_MainTex" };

        /// <summary>Görünmez savaşçının yarı saydam gövdesi: aynı doku, soluk mavi. Şablon paketteki saydam malzemedir (seçim halkası).</summary>
        public static Material Saydam(Material sablon, Material asil)
        {
            var m = new Material(sablon) { name = asil.name + "_saydam" };
            foreach (var ad in Dokular)
                if (asil.HasProperty(ad) && asil.GetTexture(ad) is Texture t && t)
                {
                    if (m.HasProperty("_BaseMap")) m.SetTexture("_BaseMap", t);
                    break;
                }
            var c = Color.Lerp(RenkOku(asil), new Color(.62f, .80f, 1f), .6f);
            c.a = .42f;
            RenkVer(m, c);
            if (m.HasProperty(ZWrite)) m.SetFloat(ZWrite, 1f); // iç yüzler üst üste binmesin
            if (m.HasProperty(Cull)) m.SetFloat(Cull, (float)CullMode.Back);
            return m;
        }

        /// <summary>URP Unlit/Lit saydamlığı'''))
# veri
kay=lambda a,t,r,k:'  {\n   "anahtar": "%s",\n   "tanim": "%s",\n   "renk": "%s",\n   "kaynak": "%s"\n  },\n'%(a,t,r,k)
ek=''
for s,r in(('invis','#8fb4e8'),('see','#ffd27a')): ek+=kay('st:'+s,'durum.glint',r,'STATUS_FX.%s.mark=glint'%s)+kay('resist:'+s,'blok','','EVENT_FX.resist=resist')+kay('ward:'+s,'sakinma','','EVENT_FX.ward=wardOff')
d('_Korant/Savas/Efekt/efekt_eslemesi.json',('  {\n   "anahtar": "st:blind",',ek+'  {\n   "anahtar": "st:blind",'))
f='_Korant/Savas/Efekt/EfektKatalogu.asset';s=open(f,encoding='utf-8').read()
i=s.index('  - anahtar: st:critUp');j=s.index('  - anahtar: st:defDown');bir=s[i:j]
i=s.index('  - anahtar: resist:blind');j=s.index('  - anahtar: st:weakP');ik=s[i:j];assert ik.count('- anahtar')==2 and bir.count('- anahtar')==1
y=''
for n,c in(('invis','{r: 0.56078434, g: 0.7058824, b: 0.9098039, a: 1}'),('see','{r: 1, g: 0.8235294, b: 0.47843137, a: 1}')):
    y+=bir.replace('critUp',n).replace('{r: 1, g: 0.8784314, b: 0.4, a: 1}',c)+ik.replace('blind',n)
d(f,('  - anahtar: st:blind',y+'  - anahtar: st:blind'))
GU={'invis':'c4e2a9176b8d4f03a5719ed2806f3b1c','see':'d7f31b608c2e49a7b9054ce86a1f7d25'}
d('_Korant/Savas/Arayuz/SavasHudAyarlari.asset',('  - id: blind\n',''.join('  - id: %s\n    sprite: {fileID: 21300000, guid: %s, type: 3}\n'%x for x in GU.items())+'  - id: blind\n'))
d('StreamingAssets/kesit/kurulum_meta.json',('  "blind": {\n','  "invis": {\n   "ad": "Görünmezlik",\n   "iyi": true,\n   "cc": false\n  },\n  "see": {\n   "ad": "Görüş",\n   "iyi": true,\n   "cc": false\n  },\n  "blind": {\n'))
d('_Korant/Arayuz/Resources/KorantArayuz/rehber.json',('{"hucre":["Körlük",','{"hucre":["Görünmezlik","Düşmanlar onu göremez ve tek hedef olarak vuramaz; topluca vuran yetenekler değer. Düşmana yetenek kullanınca biter"]},{"hucre":["Görüş","Görünmez düşmanları görür ve onlara vurabilir"]},{"hucre":["Körlük",'))
# simgeler
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from math import cos,sin,pi
def goz(n):
    N=n*8;cx=cy=N/2;w=N*.34;h=N*.21;R=(w*w+h*h)/(2*h)
    def b(R):
        o=R0-h;q=[]
        for s in(1,-1):
            a=Image.new('L',(N,N),0);ImageDraw.Draw(a).ellipse((cx-R,cy+s*o-R,cx+R,cy+s*o+R),fill=255);q.append(a)
        return ImageChops.multiply(*q)
    R0=R;im=b(R);im.paste(0,(0,0),b(R-N*.055));p=N*.105;d=ImageDraw.Draw(im);d.ellipse((cx-p,cy-p,cx+p,cy+p),fill=255);r=N*.035;d.ellipse((cx+r*.4,cy-r*2.2,cx+r*2.4,cy-r*.2),fill=0)
    return im.resize((n,n),Image.LANCZOS)
def hayalet(n):
    # kesik çizgili insan silueti
    N=n*8;im=Image.new('L',(N,N),0);d=ImageDraw.Draw(im);k=N*.055;cx=N/2
    def yay(x,y,r,a,b,say):
        for i in range(say):
            u=a+(b-a)*i/say;v=u+(b-a)/say*.62;pts=[(x+r*cos(t*pi/180),y+r*sin(t*pi/180)) for t in [u+(v-u)*j/12 for j in range(13)]];d.line(pts,fill=255,width=int(k),joint='curve')
    yay(cx,N*.33,N*.125,0,360,6)
    yay(cx,N*.755,N*.24,180,360,6)
    for i in range(4): x=cx-N*.24+i*N*.133; d.line((x,N*.785,x+N*.08,N*.785),fill=255,width=int(k))
    return im.resize((n,n),Image.LANCZOS)
D='_Korant/UI/Sprites/Savas/Durum/';K='_Korant/Arayuz/Resources/KorantArayuz/kit/'
for h in 'ek':
    f=K+h+'_durum.png';x=Image.open(A+'once4/'+f).convert('RGBA');t=x.crop((256,64,320,128))
    for y in range(11,51):
        for z in range(10,54): t.putpixel((z,y),x.crop((256,64,320,128)).getpixel((8,y)))
    for i,e in enumerate((goz(64),hayalet(64))):
        u=t.copy();g=Image.new('RGBA',(64,64),(8,16,40,0));ga=Image.new('L',(64,64),0);ga.paste(e,(1,2));g.putalpha(ga.filter(ImageFilter.GaussianBlur(1)).point(lambda v:int(v*.6)))
        u.alpha_composite(g);b=Image.new('RGBA',(64,64),(250,245,236,0));b.putalpha(e);u.alpha_composite(b);x.paste(u,(192+64*i,192))
    x.save(f+'.y','PNG');os.replace(f+'.y',f)
o=Image.open(D+'critUp.png').convert('RGBA');print('critUp',o.size,o.getpixel((24,8)),o.getpixel((6,24)))
m=open(D+'blind.png.meta').read()
for n,e in(('see',goz(48)),('invis',hayalet(48))):
    b=o.copy()
    for yy in range(6,42):
        for zz in range(7,41): b.putpixel((zz,yy),o.getpixel((5,yy)))
    w=Image.new('RGBA',(48,48),(255,255,255,0));w.putalpha(e);b.alpha_composite(w);b.save(D+n+'.png')
    open(D+n+'.png.meta','w').write(re.sub(r'guid: \w{32}','guid: '+GU[n],m,1))
z=Image.new('RGB',(1040,300),(60,60,70))
for i,h in enumerate('ek'):
    c=Image.open(K+h+'_durum.png').crop((0,192,512,256)).resize((512,64));z.paste(c,(520*i,0),c);c=Image.open(K+h+'_durum.png').crop((128,192,320,256)).resize((450,150),Image.LANCZOS);z.paste(c,(520*i,70),c)
for i,n in enumerate(['critUp','blind','see','invis']):
    c=Image.open(D+n+'.png').convert('RGBA');z.paste(c,(i*60,240),c)
z.save(A+'durum2.png')
