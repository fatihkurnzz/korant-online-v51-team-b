// Bir GorunumCozumu'ndan sahne birimi kurar (YALNIZ yüklemede; havuzu doldurmak için). Model önceliği:
//   KarakterTanimi.Prefab → ModelAdresi (.glb, glTFast, Legacy klipler) → YerTutucuSekli (ilkel gövde) ; tanım yoksa ilkel insansı.
// Sonra: boyu tanımın yüksekliğine ölçekler, ayakları zemine oturtur, (renkOrani > 0) yer tutucu boyasını uygular, kemikleri ve
// efekt bağlantı noktalarını bulur, seçim halkası + can çubuğu çapası ekler, animasyon sürücüsünü kurar.
using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    public static class ModelKurucu
    {
        static readonly string[] OmurgaAdlari = { "Spine2", "Spine1", "Chest", "Spine" };

        public static IEnumerator Kur(GorunumCozumu c, Transform ebeveyn, SavasAyarlari ayar, GlbOnbellegi glb, BirimGorunumu[] sonuc)
        {
            var t = c.Iskelet ? c.Iskelet : c.Tanim;
            var adres = c.Sinif.Adres ?? (t ? ElDonanimi.Adres(c.Donanim,t.ModelAdresi) : null);
            bool insansi = t && !t.Prefab && adres=="modeller/Xbot.glb" && c.Insansi.yol!=null;
            // Hazır bir savaş modeli kendi silahını ve kliplerini taşıyabilir.
            // Mevcut prefab ve özgün model adresleri her zaman önceliklidir.
            bool ozelYaratik = t && !t.Prefab && (string.IsNullOrEmpty(adres) || adres=="modeller/Xbot.glb")
                && c.YaratikModeli != null;
            if (ozelYaratik) adres = c.YaratikModeli;
            bool dokulu = c.Sinif.Adres!=null || ozelYaratik || adres == ElDonanimi.Kragmir || adres == ElDonanimi.Elentha;
            var kok = new GameObject("Birim:" + c.Anahtar);
            kok.transform.SetParent(ebeveyn, false);
            var bg = kok.AddComponent<BirimGorunumu>();
            var pivot = new GameObject("Pivot").transform;
            pivot.SetParent(kok.transform, false);
            var model = new GameObject("Model").transform;
            model.SetParent(pivot, false);
            model.localRotation = Quaternion.Euler(0f, t != null ? t.YonDuzeltme : 0f, 0f);

            var malzemeler = new List<Material>();
            var govdeSablon = SavasMalzemeleri.GovdeSablonu(ayar);
            bool modelVar = false, ilkel = false;
            IlkelYaratikKurucu.Sonuc ilkelSonuc = default;
            Animator animator = null;
            Animation legacy = null;

            if (t != null && t.Prefab != null)
            {
                var o = UnityEngine.Object.Instantiate(t.Prefab, model, false);
                o.name = t.Prefab.name;
                if (c.Iskelet) o.AddComponent<SuruGorunumu>().Kur(c.Anahtar);
                if (c.Donanim != null)
                {
                    var takim = o.GetComponent<DonanimTakimi>();
                    takim.GorunusAta(c.Donanim.gorunus);
                    takim.Goster(c.Donanim.mevcut);
                }
                modelVar = true;
            }
            else if (t != null && !string.IsNullOrEmpty(adres) && glb != null)
            {
                yield return glb.Yukle(adres);
                var b = new bool[1];
                if (glb.Yuklu(adres)) yield return glb.Ornekle(adres, model, b);
                modelVar = b[0];
                if (!modelVar) Debug.LogWarning("[Savas] " + c.Anahtar + ": model yüklenemedi (" + (glb.Hata(adres) ?? adres) + "), ilkel gövde kullanılıyor");
            }
            if (!modelVar)
            {
                var govde = SavasMalzemeleri.Boyali(govdeSablon, c.Renk, malzemeler);
                var vurgu = SavasMalzemeleri.Boyali(govdeSablon, c.IkincilRenk, malzemeler);
                ilkelSonuc = IlkelYaratikKurucu.Kur(t != null ? t.YerTutucuSekli : YerTutucuSekli.Insansi, model, govde, vurgu);
                ilkel = true;
            }
            else
            {
                animator = model.GetComponentInChildren<Animator>(true);
                legacy = model.GetComponentInChildren<Animation>(true);
                if (dokulu && legacy)
                {
                    var durus=legacy.GetClip((ozelYaratik && !insansi) || adres == ElDonanimi.Kragmir ?"Korant_Bekleme":"idle");
                    if(durus) durus.SampleAnimation(legacy.gameObject,0);
                }
                if (insansi && adres=="modeller/KaraMuhafiz.glb")
                    DusmanBasligi.Muhafiz(model,c.Anahtar,malzemeler);
                if (insansi && adres=="modeller/Goblin.glb")
                {
                    GoblinYuzu(model,c.Anahtar,malzemeler);
                    if(c.Anahtar=="mob:goblin_necromancer")SavasCubbesi.Olucu(model,malzemeler);
                }
                if (!dokulu && t.RenkOrani > 0f) Boya(model, govdeSablon, c, t.RenkOrani, malzemeler);
            }

            if (!ilkel && adres=="modeller/ElenthaSifaci.glb")
            {
                bool acik=c.Sinif.Meslek=="mage" || c.Sinif.Meslek=="priest";
                foreach(var r in model.GetComponentsInChildren<SkinnedMeshRenderer>(true))
                {
                    if(!r.sharedMesh)continue;
                    switch(r.sharedMesh.name)
                    {
                        case "Lower_Armor": r.enabled=!acik; break;
                        case "Sancak_Yaka":
                        case "Sancak_TaraliSac":
                        case "Sancak_Ense": r.enabled=acik; break;
                        case "Sancak_UzunSac": r.enabled=c.Sinif.Meslek=="mage"; break;
                    }
                }
            }
            // Savaşçıdaki çıplak gövde ve askı eski zırhın yerine geçer.
            if (!ilkel && adres=="modeller/KragmirMuhafiz.glb")
            {
                bool savasci=c.Sinif.Meslek=="warrior";
                bool kapuson=c.Sinif.Meslek=="rogue" && !SavasZirhi.MigferTakili(c.Zirh);
                foreach(var r in model.GetComponentsInChildren<SkinnedMeshRenderer>(true))
                {
                    if(!r.sharedMesh)continue;
                    switch(r.sharedMesh.name)
                    {
                        case "Ocak_Sakal":
                            r.enabled=c.Sinif.Meslek=="mage" || c.Sinif.Meslek=="priest"; break;
                        case "Zirh_gloves_0":
                        case "Zirh_chest_1":
                        case "Ocak_Boyunluk":
                        case "Zirh_chest_0":
                            r.enabled=!savasci; break;
                        case "Ocak_Sac": r.enabled=!savasci && !kapuson; break;
                        case "Ocak_Kulak": r.enabled=!kapuson; break;
                        case "Ocak_Kapuson": r.enabled=kapuson; break;
                        case "Zirh_legs_plaka": r.enabled=false; break;
                        case "Ocak_DeriEtek":
                        case "Zirh_gloves_kor":
                        case "Zirh_chest_kor":
                        case "Ocak_Uyluk":
                        case "Zirh_boots_kor":
                        case "Zirh_legs_kayis":
                        case "Ocak_Govde":
                        case "Zirh_chest_aski": r.enabled=savasci; break;
                    }
                }
            }

            if (!ilkel && !t.Prefab && adres=="modeller/ElenthaAvci.glb")
                SavasGorunusu.SancakSaci(model,c.Zirh?.gorunus);
            if (!ilkel && !t.Prefab && adres==ElDonanimi.Elentha)
                SavasZirhi.BasligiAyarla(model,c.Zirh);

            if (!ilkel && c.Sinif.Adres!=null && c.Sinif.Silah!="bow")
                foreach(var r in model.GetComponentsInChildren<SkinnedMeshRenderer>(true))
                    if(r.name.StartsWith("Zirh_okluk_") || r.sharedMesh.name.StartsWith("Zirh_okluk_"))
                        r.gameObject.SetActive(false);

            var tutuslar = ilkel ? null : model.GetComponentsInChildren<CiftElTutus>(true);

            // ---- ölçü: boy → tanım yüksekliği × çözüm ölçeği; ayaklar zemine ----
            float hedefBoy = t != null && t.Yukseklik > 0f ? t.Yukseklik : (ilkel ? ilkelSonuc.Boy : 1.8f);
            // FBX yaratıklar önceden bağlıdır. Çalışma anında gelen glTF'in kemikleri
            // burada henüz ilk pozunu almamış olabilir, onun görünürlük kutusunu koru.
            bool dortAyak = t != null && t.Prefab && animator && !animator.isHuman &&
                (t.YerTutucuSekli == YerTutucuSekli.DortAyakli || c.Anahtar == SinifGorselHaritasi.KulKurdu ||
                 c.Anahtar == SinifGorselHaritasi.OnekMob + "small_bandicoot");
            bool olculdu = dortAyak || (dokulu && !ilkel);
            var sinir = Sinir(model, tutuslar, olculdu, out bool sinirVar);
            float hamBoy = sinirVar && sinir.size.y > 0.01f ? sinir.size.y : (ilkel ? ilkelSonuc.Boy : 1.8f);
            float olcek = hedefBoy / hamBoy * (c.Olcek > 0f ? c.Olcek : 1f);
            // Küçük dört ayaklıların siluetini koru. Boy, temas ve sağlık çapası
            // aynı gerçek ölçekten gelir. Uzun gövde sınırı aşağıda yine uygulanır.
            if(dortAyak && olcek*hamBoy<1.05f)
                olcek=Mathf.Min(olcek*1.25f,1.05f/hamBoy);
            // Yükselen baş, kısa gövdede sağlık etiketi hizasının altında kaybolmasın.
            // Küçük türlerin boy sıralamasını ve savaş kamerasını koru.
            bool kisa = ozelYaratik && !ilkel && (c.Anahtar is "mob:rabbit" or "mob:wood_leech" or
                "mob:cave_leech" or "mob:earth_worm" or "mob:blood_worm" or "mob:worm");
            if(kisa && sinirVar && olcek*hamBoy<1f)
                olcek=(.7f+.3f*olcek*hamBoy)/hamBoy;
            // Uzun gövdeli bir yaratığı insansı hedef boyuna büyütmek burun ve kuyruğu
            // diğer birimlerin yuvasına taşır. Uzunluğu da dizilim ölçeğiyle sınırla.
            if ((dortAyak || kisa) && sinirVar && sinir.size.z > hamBoy * 2.13f)
                olcek *= hamBoy * 2.13f / sinir.size.z;
            if ((dortAyak || (ozelYaratik && !insansi && !ilkel)) && sinirVar)
            {
                float ileri=sinir.max.z-model.position.z;
                // İki taraftan vurulan anıtta öne çıkan basamakları değil, her
                // yönde aynı olan gövde yarıçapını esas al.
                if (c.Anahtar==SinifGorselHaritasi.Anit) ileri=0f;
                // Mağara sülüğünün iki yan kıskacı başın önüne uzanır. Kılıç
                // aralarından geçer. Mesafeyi magara.py içindeki alın kesitinde
                // bitir, kıskaç uçlarında değil. Hasar ve vuruş saati aynı kalır.
                if (kisa && c.Anahtar=="mob:cave_leech")
                    ileri=Mathf.Min(ileri,.436f+.213f);
                bg.OneTasma = Mathf.Max(0f, ileri * olcek - .38f);
            }
            model.localScale = model.localScale * olcek;
            // Modelin tüm eksenlerini aynı oranda büyüttük. Doğru ölçüyü tekrar örnekleme.
            if (!olculdu) sinir = Sinir(model, tutuslar, false, out sinirVar);
            if (sinirVar) model.position += Vector3.up * ((kok.transform.position.y - sinir.min.y) * (olculdu ? olcek : 1f));
            float boy = !olculdu && sinirVar ? sinir.size.y : hamBoy * olcek;

            // ---- kemikler ----
            Transform omurga = null, sagKol = null, solKol = null, bas = null, sagEl = null, solEl = null;
            if (animator != null && animator.isHuman)
            {
                omurga = animator.GetBoneTransform(HumanBodyBones.Chest);
                if (omurga == null) omurga = animator.GetBoneTransform(HumanBodyBones.Spine);
                sagKol = animator.GetBoneTransform(HumanBodyBones.RightUpperArm);
                solKol = animator.GetBoneTransform(HumanBodyBones.LeftUpperArm);
                bas = animator.GetBoneTransform(HumanBodyBones.Head);
                sagEl = animator.GetBoneTransform(HumanBodyBones.RightHand);
                solEl = animator.GetBoneTransform(HumanBodyBones.LeftHand);
            }
            if (!ilkel)
            {
                for (int i = 0; omurga == null && i < OmurgaAdlari.Length; i++) omurga = SonekleBul(model, OmurgaAdlari[i]);
                if (sagKol == null) sagKol = SonekleBul(model, "RightArm");
                if (solKol == null) solKol = SonekleBul(model, "LeftArm");
                if (bas == null) bas = SonekleBul(model, "Head");
                if (sagEl == null) sagEl = SonekleBul(model, "RightHand");
                if (solEl == null) solEl = SonekleBul(model, "LeftHand");
            }
            else
            {
                sagKol = ilkelSonuc.SagKol;
                solKol = ilkelSonuc.SolKol;
                sagEl = sagKol != null ? sagKol.Find("El") : null;
                solEl = solKol != null ? solKol.Find("El") : null;
            }

            bg.BasKemigi = bas;

            // Boya ve beden ölçümüne silah dahil edilmez. Aynı soketler Çanta'da kullanılır.
            if (c.Sinif.Adres!=null && !ilkel)
            {
                if(!ElDonanimi.SinifSilahi(model,sagEl,solEl,c.Sinif))
                    Debug.LogWarning("[Savas] Sınıf için el yuvası bulunamadı: "+c.Anahtar);
            }
            else if (c.Donanim!=null && t && !t.Prefab && (ilkel || !ElDonanimi.Kur(model,c.Donanim)))
                Debug.LogWarning("[Savas] Silah için gerekli GLB el kemikleri bulunamadı.");

            // Göğüs noktası kalıp merkezini değil, sıçrama ve eğilme sırasındaki deriyi izler.
            if(!ilkel && ozelYaratik && (c.Anahtar=="mob:scavenger_bandicoot" || c.Anahtar=="mob:cannibal_bandicoot"))
            {
                bg.TemasGovdesi=omurga;
                bg.YerelTemas=new Vector3(0,1.186f,.202f);
            }
            else if(!ilkel && ozelYaratik && c.Anahtar=="mob:snatcher" && omurga)
            {
                // kapkacci.py tunik merkezini izle. Çuval ve bıçak gövdenin dışına taşıyor.
                bg.TemasGovdesi=omurga;
                bg.YerelTemas=new Vector3(0,1.33f,.041f);
            }
            else if(insansi && !ilkel && adres=="modeller/Goblin.glb" && omurga)
            {
                // Öne eğilen goblinde silahı başlığın veya kök ekseninin yerine
                // Spine2 bağ uzayında göğüs kafesinin ön bölümüne yönelt.
                bg.TemasGovdesi=omurga;
                // Bugbear’ın iri gövdesinde zırhın gerisindeki üst göğsü izle.
                bg.YerelTemas=c.Anahtar=="mob:bugbear" ? new Vector3(0,.128f,.136f) : new Vector3(0,.054f,.184f);
            }
            else if(kisa && bas)
            {
                // Hedef noktası model üreticisinin bağ pozunda. Sıçrama ve saldırıda başı izler.
                bg.TemasGovdesi=bas;
                bg.YerelTemas=c.Anahtar switch
                {
                    "mob:rabbit" => new Vector3(0,.678f,.551f),
                    "mob:cave_leech" => new Vector3(0,.369f,.436f),
                    _ => new Vector3(0,1.473f,.408f)
                };
            }
            if(insansi && !ilkel && !ElDonanimi.YaratikSilahi(model,sagEl,bas,c))
                Debug.LogWarning("[Savas] Yaratık silahı için el yuvası bulunamadı: "+c.Anahtar);

            if(c.Sinif.Adres!=null && !ilkel && model.TryGetComponent<ElDonanimi>(out var tasiyici))
                yield return tasiyici.OzgunSilahlar(glb,c.Sinif);

            if ((adres==ElDonanimi.Elentha || c.Sinif.Adres!=null) && !ilkel)
                tutuslar=model.GetComponentsInChildren<CiftElTutus>(true);

            // Sadak ve iki kanatlı cübbe, savaşçının peleriniyle aynı
            // sırtta üst üste gelmesin. Yalnız bu örneğin pelerinini kapat.
            if(!ilkel && adres=="modeller/KragmirMuhafiz.glb" && c.Sinif.Meslek!="warrior")
                foreach(var r in model.GetComponentsInChildren<SkinnedMeshRenderer>(true))
                    if(r.sharedMesh && r.sharedMesh.name=="Kor_Pelerin")r.enabled=false;

            if (!ilkel && adres==ElDonanimi.Kragmir) OmuzPlakasi.Bagla(model,sagKol,solKol);
            if (!ilkel && dokulu && !t.Prefab) SinifOmzu.Kur(model,adres,c.Sinif.Meslek,SavasZirhi.Gogusluk(c.Zirh),malzemeler);
            if (!ilkel && dokulu && !t.Prefab) SavasCubbesi.Kur(model,adres,c.Sinif.Meslek,malzemeler);
            if (!ilkel && dokulu && c.Zirh!=null && !t.Prefab)
                SavasZirhi.Giy(model,bas,c.Zirh,adres,malzemeler);
            if (!ilkel && adres=="modeller/KragmirMuhafiz.glb")
                SavasGorunusu.MuhafizTeni(model,malzemeler);
            if (!ilkel && dokulu && !t.Prefab) SavasGorunusu.Uygula(model,adres,c.Zirh?.gorunus,malzemeler);

            if (!ilkel && dokulu && c.Sinif.Yashka) SavasGorunusu.Yashka(model,malzemeler);

            // ---- bağlantı noktaları ----
            var noktalar = new Transform[BaglantiNoktalari.Sayi];
            var tanimlar = t != null && t.BaglantiNoktalari != null && t.BaglantiNoktalari.Length > 0 ? t.BaglantiNoktalari : BaglantiNoktasiTanimi.Varsayilan();
            for (int i = 0; i < tanimlar.Length; i++)
            {
                var nt = tanimlar[i];
                if (nt == null) continue;
                Transform kemik = null;
                if (animator != null && animator.isHuman && nt.InsansiKemik != HumanBodyBones.LastBone) kemik = animator.GetBoneTransform(nt.InsansiKemik);
                if (kemik == null && !string.IsNullOrEmpty(nt.KemikAdi))
                {
                    if (nt.KemikAdi == "RightHand") kemik = sagEl;
                    else if (nt.KemikAdi == "LeftHand") kemik = solEl;
                    else if (!ilkel) kemik = SonekleBul(model, nt.KemikAdi);
                }
                var n = new GameObject("Nokta_" + nt.Nokta).transform;
                if (kemik != null) { n.SetParent(kemik, false); n.localPosition = Vector3.zero; }
                else
                {
                    n.SetParent(pivot, false);
                    var o = nt.Ofset * (boy / 1.8f);
                    n.localPosition = new Vector3(o.x, nt.YukseklikOrani * boy + o.y, o.z);
                }
                noktalar[(int)nt.Nokta] = n;
            }
            for (int i = 0; i < noktalar.Length; i++)
                if (noktalar[i] == null)
                {
                    var n = new GameObject("Nokta_" + (BaglantiNoktasi)i).transform;
                    n.SetParent(pivot, false);
                    n.localPosition = new Vector3(0f, (BaglantiNoktasi)i == BaglantiNoktasi.Ayak ? 0f : boy * 0.6f, 0f);
                    noktalar[i] = n;
                }

            if(c.Sinif.Silah=="staff" && model.TryGetComponent<ElDonanimi>(out var asa))
                asa.AsaUcunuBagla(noktalar[(int)BaglantiNoktasi.Silah],c.Sinif);

            // ---- halka ve can çubuğu çapası ----
            var halkaGo = new GameObject("SecimHalkasi");
            halkaGo.transform.SetParent(kok.transform, false);
            halkaGo.transform.localPosition = new Vector3(0f, 0.03f, 0f);
            float yaricap = (t != null ? t.HalkaYaricapi : 0.6f) * Mathf.Max(0.5f, boy / 1.8f);
            halkaGo.transform.localScale = new Vector3(yaricap, 1f, yaricap);
            halkaGo.AddComponent<MeshFilter>().sharedMesh = HalkaAgi.Al();
            var halka = halkaGo.AddComponent<MeshRenderer>();
            halka.sharedMaterial = SavasMalzemeleri.HalkaSablonu(ayar);
            halka.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            halka.receiveShadows = false;
            halka.enabled = false;

            var can = new GameObject("CanCubuguCapasi").transform;
            can.SetParent(kok.transform, false);
            can.localPosition = new Vector3(0f, boy + 0.3f, 0f);

            // ---- animasyon ----
            var set = t != null ? t.AnimasyonSeti : null;
            float gecis = ayar != null ? ayar.GecisSuresi : 0.12f;
            IAnimasyonSurucusu surucu = null;
            if (animator != null)
                surucu = new AnimatorSurucusu(animator, t.AnimatorKontrolcusu != null ? t.AnimatorKontrolcusu : ayar != null ? ayar.TemelAnimator : null, set, gecis);
            else if (legacy != null)
                surucu = new GomuluKlipSurucusu(legacy, set, gecis, bg.Yay!=null);
            var yt = kok.AddComponent<YerTutucuAnimasyon>();
            yt.Kur(pivot, omurga, sagKol, solKol, bas, boy, surucu);

            bg.Kur(c, c.HavuzAnahtari, pivot, model, can, noktalar, halka, surucu, yt, set != null ? set.Zamanlar() : null, malzemeler, boy);
            if (tutuslar != null && tutuslar.Length > 0)
            {
                bool insan = animator != null && animator.isHuman;
                var sagAlt = insan ? animator.GetBoneTransform(HumanBodyBones.RightLowerArm) : null;
                var solAlt = insan ? animator.GetBoneTransform(HumanBodyBones.LeftLowerArm) : null;
                if (sagAlt == null) sagAlt = SonekleBul(model, "RightForeArm");
                if (solAlt == null) solAlt = SonekleBul(model, "LeftForeArm");
                bg.Tutuslar = tutuslar;
                foreach (var tutus in tutuslar)
                    if (!tutus.Kur(bg, pivot, sagKol, sagAlt, sagEl, solKol, solAlt, solEl))
                        Debug.LogWarning("[Savas] " + c.Anahtar + ": iki el bağlantıları doğrulanamadı.");
            }
            bg.Animasyon(AnimasyonAdi.Bekleme);
            kok.SetActive(false);
            sonuc[0] = bg;
        }

        // Ten ve zırh boyası yalnız bu örneğe ait. Önbellekteki gövdeyi,
        // bağ pozunu veya komşu birliğin paylaşılan malzemesini değiştirme.
        static void GoblinYuzu(Transform model,string anahtar,List<Material> olusanlar)
        {
            var (ten,zirh)=anahtar switch
            {
                "mob:goblin" => (new Color(.34f,.80f,.16f),new Color(.58f,.66f,.38f)),
                "mob:goblin_bouncer" => (new Color(.29f,.56f,.14f),new Color(.77f,.32f,.14f)),
                "mob:goblin_juggler" => (new Color(.52f,.86f,.18f),new Color(1.14f,.23f,.12f)),
                "mob:goblin_necromancer" => (new Color(.48f,.79f,.47f),new Color(.46f,.27f,.92f)),
                "mob:bugbear" => (new Color(.38f,.33f,.22f),new Color(.57f,.34f,.18f)),
                "mob:hobgoblin" => (new Color(.83f,.23f,.14f),new Color(.37f,.35f,.38f)),
                "mob:kobold" => (new Color(.68f,.21f,.11f),new Color(.79f,.43f,.18f)),
                _ => (Color.white,Color.white)
            };
            foreach(var r in model.GetComponentsInChildren<SkinnedMeshRenderer>(true))
            {
                var m=r.sharedMesh;
                if(!m || !r.sharedMaterial)continue;
                bool yuz=m.name=="Goblin_Yuz" || r.name=="Goblin_Yuz";
                bool goz=m.vertexCount==122 && m.name=="Goblin";
                if(yuz)
                {
                    int ix=m.GetBlendShapeIndex(anahtar.Substring(4));
                    if(ix<0)throw new InvalidOperationException("Baş biçimi bulunamadı "+anahtar);
                    r.SetBlendShapeWeight(ix,m.GetBlendShapeFrameWeight(ix,0));
                }
                if(goz && anahtar!="mob:goblin_necromancer")continue;
                var mal=new Material(r.sharedMaterial){name=anahtar+" "+m.name};
                var ton=goz?new Color(.23f,1.49f,1.06f):yuz?ten:zirh;
                SavasMalzemeleri.RenkVer(mal,SavasMalzemeleri.RenkOku(mal)*ton);
                if(mal.HasProperty("emissiveFactor"))
                    mal.SetColor("emissiveFactor",goz?new Color(.23f,1.77f,1.22f):mal.GetColor("emissiveFactor")*ton*.62f);
                if(mal.HasProperty("roughnessFactor") && yuz)mal.SetFloat("roughnessFactor",.69f);
                olusanlar.Add(mal);
                r.sharedMaterial=mal;
            }
        }

        /// <summary>Yer tutucu boyama: her malzeme şablonun boyalı örneğiyle değişir (0. malzeme ana renk, ötekiler ikincil).</summary>
        static void Boya(Transform model, Material sablon, GorunumCozumu c, float oran, List<Material> olusanlar)
        {
            var rler = model.GetComponentsInChildren<Renderer>(true);
            for (int i = 0; i < rler.Length; i++)
            {
                // İki elli silahın paletini ve ışımasını gövde şablonuyla değiştirme.
                if (rler[i].GetComponentInParent<CiftElTutus>(true) != null) continue;
                var asil = rler[i].sharedMaterials;
                var yeni = new Material[asil.Length];
                for (int j = 0; j < asil.Length; j++)
                {
                    var hedef = j == 0 ? c.Renk : c.IkincilRenk;
                    var renk = Color.Lerp(SavasMalzemeleri.RenkOku(asil[j]), hedef, oran);
                    yeni[j] = SavasMalzemeleri.Boyali(sablon, renk, olusanlar);
                }
                rler[i].sharedMaterials = yeni;
            }
        }

        // Animasyonların tamamını çevreleyen görünürlük kutusu ayak seviyesini vermez.
        // Havuzu kurarken yalnız başlangıç pozunu ölç. Savaş karelerinde BakeMesh çağrılmaz.
        static Bounds DurusSiniri(SkinnedMeshRenderer deri)
        {
            var ornek = new Mesh();
            try
            {
                // Unity 6.0.47f1 üzerinde true ile çıktı yerel uzayda kalır.
                // Aşağıdaki dönüşümde nesne ölçeği yalnız bir kez uygulanır.
                deri.BakeMesh(ornek, true);
                var noktalar = ornek.vertices;
                if (noktalar.Length == 0) return deri.bounds;
                var matris = deri.transform.localToWorldMatrix;
                var kutu = new Bounds(matris.MultiplyPoint3x4(noktalar[0]), Vector3.zero);
                for (int i = 1; i < noktalar.Length; i++)
                    kutu.Encapsulate(matris.MultiplyPoint3x4(noktalar[i]));
                return kutu;
            }
            finally
            {
                if (Application.isPlaying) UnityEngine.Object.Destroy(ornek);
                else UnityEngine.Object.DestroyImmediate(ornek);
            }
        }

        static Bounds Sinir(Transform kok, CiftElTutus[] tutuslar, bool durusOlc, out bool var)
        {
            var rler = kok.GetComponentsInChildren<Renderer>(true);
            var b = new Bounds(kok.position, Vector3.zero);
            var = false;
            for (int i = 0; i < rler.Length; i++)
            {
                if (rler[i] is ParticleSystemRenderer) continue;
                // Kılıcın ucu veya baltanın sapı bedenin boyunu ve ayak hizasını değiştirmesin.
                bool silah = false;
                if (tutuslar != null)
                    foreach (var tutus in tutuslar)
                        if (rler[i].transform.IsChildOf(tutus.transform)) { silah = true; break; }
                if (silah || rler[i].name=="SavasBaltasi") continue;
                if (durusOlc && (!rler[i].enabled || !rler[i].gameObject.activeSelf)) continue;
                var kutu = rler[i].bounds;
                if (durusOlc && rler[i] is SkinnedMeshRenderer deri && deri.sharedMesh && deri.sharedMesh.vertexCount > 0)
                    kutu = DurusSiniri(deri);
                if (!var) { b = kutu; var = true; }
                else b.Encapsulate(kutu);
            }
            return b;
        }

        /// <summary>Adı tam bu olan ya da ":ad" ile biten ilk dönüşüm (Mixamo "mixamorig:RightHand").</summary>
        public static Transform SonekleBul(Transform kok, string ad)
        {
            if (kok == null || string.IsNullOrEmpty(ad)) return null;
            string n = kok.name;
            if (n == ad || (n.Length > ad.Length && n.EndsWith(ad, StringComparison.Ordinal) && (n[n.Length - ad.Length - 1] == ':' || n[n.Length - ad.Length - 1] == '_')))
                return kok;
            for (int i = 0; i < kok.childCount; i++)
            {
                var b = SonekleBul(kok.GetChild(i), ad);
                if (b != null) return b;
            }
            return null;
        }
    }
}
