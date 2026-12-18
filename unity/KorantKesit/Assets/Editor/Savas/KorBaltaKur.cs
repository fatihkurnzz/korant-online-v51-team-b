using System;
using System.Linq;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

namespace Korant.Savas.Araclar
{
    public static class KorBaltaKur
    {
        [Serializable] class Ton { public float[] color; public float metal, smooth, emission; }
        [Serializable] class Palet { public Ton[] tones; }
        const string Yol = "Assets/_Korant/Savas/KorBaltasi/";

        static Texture2D Doku(string ad, Ton[] tonlar, Func<Ton,Color> renk)
        {
            var t = new Texture2D(8,1,TextureFormat.RGBA32,false,true)
                { name=ad, filterMode=FilterMode.Point, wrapMode=TextureWrapMode.Clamp };
            t.SetPixels(tonlar.Select(renk).ToArray());
            t.Apply(false,true);
            return t;
        }
        static Color Renk(Ton t) => new Color(t.color[0],t.color[1],t.color[2],1);

        static Shader PaletShader() => Shader.Find("Universal Render Pipeline/Lit")
            ?? throw new InvalidOperationException("URP Lit bulunamadı.");

        static void PaletBagla(Material mat,Texture2D renk,Texture2D metal,Texture2D kor)
        {
            mat.shader=PaletShader();
            mat.SetTexture("_BaseMap",renk);
            mat.SetTexture("_MetallicGlossMap",metal);
            mat.SetFloat("_Smoothness",1f);
            mat.EnableKeyword("_METALLICSPECGLOSSMAP");
            mat.SetTexture("_EmissionMap",kor);
            mat.SetColor("_EmissionColor",Color.white*3f);
            mat.EnableKeyword("_EMISSION");
            mat.globalIlluminationFlags=MaterialGlobalIlluminationFlags.None;
            EditorUtility.SetDirty(mat);
        }

        // Yalnız önceki üreticinin üç gömülü dokusu da mevcut ve tüm bağlar boşsa onar.
        public static void BosPaletleriOnar()
        {
            foreach (string ad in new[]{"KulKurdu","Bandikut"})
            {
                string yol=$"Assets/_Korant/Savas/{ad}/{ad}.mat";
                var mat=AssetDatabase.LoadAssetAtPath<Material>(yol);
                if (!mat || mat.mainTexture || mat.GetTexture("_MetallicGlossMap") || mat.GetTexture("_EmissionMap")) continue;
                var alt=AssetDatabase.LoadAllAssetsAtPath(yol).OfType<Texture2D>().ToArray();
                Texture2D Bul(string n) => alt.FirstOrDefault(t=>t.name==n && t.width==8 && t.height==1);
                var renk=Bul("Renk"); var metal=Bul("Metal"); var kor=Bul("Kor");
                if (renk && metal && kor) PaletBagla(mat,renk,metal,kor);
            }
        }

        internal static Material PaletOlustur(TextAsset veri, string ad, string yol)
        {
            var tonlar=JsonUtility.FromJson<Palet>(veri.text).tones;
            if(tonlar==null || tonlar.Length!=8 || tonlar.Any(t=>t?.color?.Length!=4)) throw new InvalidOperationException("Palet eksik.");
            // İlk yüklemede currentRenderPipeline henüz boş olabilir. Projenin URP shader'ını doğrudan seç.
            var mat=new Material(PaletShader()){name=ad};
            var renk=Doku("Renk",tonlar,Renk);
            var metal=Doku("Metal",tonlar,t=>new Color(t.metal,0,0,t.smooth));
            var kor=Doku("Kor",tonlar,t=>Renk(t)*(t.emission/3f));
            // Alt varlıklara kalıcı kimlik verildikten sonra doku bağlarını kaydet.
            AssetDatabase.CreateAsset(mat,yol);
            foreach(var t in new[]{renk,metal,kor}) AssetDatabase.AddObjectToAsset(t,mat);
            PaletBagla(mat,renk,metal,kor);
            AssetDatabase.SaveAssets();
            return mat;
        }

        [MenuItem("Korant/Kragmir/Kor Baltası oluştur")]
        public static void Kur()
        {
            var kaynak=AssetDatabase.LoadAssetAtPath<GameObject>(Yol+"Kragmir-Tek.fbx");
            var veri=AssetDatabase.LoadAssetAtPath<TextAsset>(Yol+"Palet.json");
            if(!kaynak || !veri) throw new InvalidOperationException("Balta veya palet bulunamadı.");
            var kok=new GameObject("Kragmir_Sag");
            try
            {
                var mesh=kaynak.GetComponentInChildren<MeshFilter>(true).sharedMesh;
                if(mesh.subMeshCount!=1 || mesh.GetIndexCount(0)!=5268*3 || Mathf.Abs(mesh.bounds.size.y-1.03272f)>.002f ||
                   Mathf.Abs(mesh.bounds.size.x-.496f)>.002f)
                    throw new InvalidOperationException("Modelin ekseni, metre ölçeği veya alt ağ sayısı değişmiş.");
                var baglar=kaynak.GetComponentsInChildren<Transform>(true);
                foreach(var ad in new[]{"Destek","Efekt"})
                {
                    var bag=baglar.Single(x=>x.name==ad);
                    float y=ad=="Destek"?-.32f:.53f;
                    if(Vector3.Distance(bag.localPosition,Vector3.up*y)>.0001f)
                        throw new InvalidOperationException("Bağlantı uyuşmazlığı "+ad);
                    var t=new GameObject(ad).transform;
                    t.SetParent(kok.transform,false);
                    t.localPosition=bag.localPosition;
                }
                // Sol avuç yalnız karakter prefabında atanır. Silah varlığı karaktere referans tutmaz.
                var tutus=kok.AddComponent<CiftElTutus>();
                using(var alanlar=new SerializedObject(tutus))
                {
                    alanlar.FindProperty("tur").intValue=(int)CiftElTuru.Balta;
                    alanlar.FindProperty("destek").objectReferenceValue=kok.transform.Find("Destek");
                    alanlar.FindProperty("efekt").objectReferenceValue=kok.transform.Find("Efekt");
                    alanlar.ApplyModifiedPropertiesWithoutUndo();
                }
                var mat=PaletOlustur(veri,"Kor Baltası",AssetDatabase.GenerateUniqueAssetPath(Yol+"KorBaltasi.mat"));
                kok.AddComponent<MeshFilter>().sharedMesh=mesh;
                kok.AddComponent<MeshRenderer>().sharedMaterial=mat;
                string prefab=AssetDatabase.GenerateUniqueAssetPath(Yol+"KorBaltasi.prefab");
                PrefabUtility.SaveAsPrefabAsset(kok,prefab,out bool ok);
                if(!ok) throw new InvalidOperationException("Prefab kaydedilemedi.");
                Debug.Log("Kor Baltası oluşturuldu · "+prefab);
            }
            finally { UnityEngine.Object.DestroyImmediate(kok); }
        }
    }
}
