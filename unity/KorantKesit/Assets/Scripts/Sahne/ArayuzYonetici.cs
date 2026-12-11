// Ekran arayüzü (uGUI, Screen Space Overlay, 1600x900 referans): birim can/mana çubukları (dünya konumunu izler),
// yüzen sayılar, yetenek çubuğu + iksirler, üst sağ düğmeler (Oto / Hız / İzle), dalga/kip yazıları, sonuç afişi, hata satırı.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed class BeceriDugmeVerisi
    {
        public string Id;
        public string Ad;
        public int Mp;
        public int Bekleme;
        public bool Kullanilabilir;
        public string HedefTuru;
    }

    public sealed class ArayuzYonetici : MonoBehaviour
    {
        Canvas kanvas;
        RectTransform kok, cubukKatmani, yaziKatmani;
        Camera kamera;

        // Üst
        Text kipYazisi, dalgaYazisi, baslik;
        Button otoDugme, hizDugme, izleDugme;
        Text otoYazi, hizYazi, izleYazi;
        // Alt
        RectTransform beceriPaneli;
        Text siraYazisi;
        Text hataYazisi, ipucuYazisi;
        Text beceriAfisi;
        float beceriAfisiKalan;
        readonly List<GameObject> beceriDugmeleri = new List<GameObject>();
        readonly Dictionary<string, Image> beceriArkaplan = new Dictionary<string, Image>();
        // Sonuç
        GameObject sonucKatmani;
        Text sonucBaslik, sonucAlt;
        Action yenidenEylemi;
        // Yükleme
        GameObject yuklemeKatmani;
        Text yuklemeYazisi;

        sealed class Cubuk
        {
            public BirimGorsel Birim;
            public RectTransform Kok, Can, Hayalet, Mp;
            public Text Ad, CanYazi, Durum;
            public float GorunenCan = 1f, HayaletCan = 1f, HayaletBekle;
            public string SonDurum = "";
            public int YaziSirasi;
            public float YaziSirasiSifirla;
        }

        readonly Dictionary<int, Cubuk> cubuklar = new Dictionary<int, Cubuk>();

        public Func<string, string> DurumAdi = s => s;
        public Func<string, bool> DurumIyi = s => false;

        public static ArayuzYonetici Kur(Transform ebeveyn, Camera kamera)
        {
            if (UnityEngine.Object.FindAnyObjectByType<EventSystem>() == null)
            {
                var es = new GameObject("EventSystem");
                es.AddComponent<EventSystem>();
                es.AddComponent<StandaloneInputModule>();
            }
            var go = new GameObject("Arayuz");
            go.transform.SetParent(ebeveyn, false);
            go.layer = 5;
            var a = go.AddComponent<ArayuzYonetici>();
            a.kamera = kamera;
            a.Olustur();
            return a;
        }

        void Olustur()
        {
            kanvas = gameObject.AddComponent<Canvas>();
            kanvas.renderMode = RenderMode.ScreenSpaceOverlay;
            kanvas.sortingOrder = 10;
            var olcek = gameObject.AddComponent<CanvasScaler>();
            olcek.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            olcek.referenceResolution = new Vector2(1600f, 900f);
            olcek.screenMatchMode = CanvasScaler.ScreenMatchMode.MatchWidthOrHeight;
            olcek.matchWidthOrHeight = 0.5f;
            gameObject.AddComponent<GraphicRaycaster>();
            kok = (RectTransform)transform;

            cubukKatmani = UiYardimci.Rect("Cubuklar", kok); UiYardimci.Doldur(cubukKatmani);
            yaziKatmani = UiYardimci.Rect("YuzenYazilar", kok); UiYardimci.Doldur(yaziKatmani);

            // --- Üst sol: başlık, kip, dalga ---
            var ustSol = UiYardimci.Panel("UstSol", kok, UiYardimci.PanelRengi, true);
            UiYardimci.Yerlestir(ustSol.rectTransform, new Vector2(0, 1), new Vector2(0, 1), new Vector2(16, -16), new Vector2(420, 96));
            baslik = UiYardimci.Yazi("Baslik", ustSol.transform, "KORANT · Kristal Nöbeti", 24, UiYardimci.Altin, TextAnchor.UpperLeft);
            UiYardimci.Yerlestir(baslik.rectTransform, new Vector2(0, 1), new Vector2(0, 1), new Vector2(14, -8), new Vector2(400, 32));
            kipYazisi = UiYardimci.Yazi("Kip", ustSol.transform, "", 18, UiYardimci.YaziRengi, TextAnchor.UpperLeft);
            UiYardimci.Yerlestir(kipYazisi.rectTransform, new Vector2(0, 1), new Vector2(0, 1), new Vector2(14, -40), new Vector2(400, 24));
            dalgaYazisi = UiYardimci.Yazi("Dalga", ustSol.transform, "", 18, UiYardimci.YaziRengi, TextAnchor.UpperLeft);
            UiYardimci.Yerlestir(dalgaYazisi.rectTransform, new Vector2(0, 1), new Vector2(0, 1), new Vector2(14, -64), new Vector2(400, 24));

            // --- Üst orta: yetenek adı afişi ---
            beceriAfisi = UiYardimci.Yazi("BeceriAfisi", kok, "", 34, UiYardimci.Altin);
            UiYardimci.Yerlestir(beceriAfisi.rectTransform, new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(0, -24), new Vector2(760, 50));

            // --- Alt: hata satırı, ipucu, sıra yazısı, yetenek paneli ---
            hataYazisi = UiYardimci.Yazi("Hata", kok, "", 14, new Color(1f, 0.55f, 0.45f), TextAnchor.LowerLeft);
            UiYardimci.Yerlestir(hataYazisi.rectTransform, new Vector2(0, 0), new Vector2(0, 0), new Vector2(10, 4), new Vector2(1580, 40));
            ipucuYazisi = UiYardimci.Yazi("Ipucu", kok, "", 24, UiYardimci.YaziRengi);
            UiYardimci.Yerlestir(ipucuYazisi.rectTransform, new Vector2(0.5f, 0), new Vector2(0.5f, 0), new Vector2(0, 180), new Vector2(900, 36));
            siraYazisi = UiYardimci.Yazi("Sira", kok, "", 22, UiYardimci.Altin);
            UiYardimci.Yerlestir(siraYazisi.rectTransform, new Vector2(0.5f, 0), new Vector2(0.5f, 0), new Vector2(0, 146), new Vector2(900, 32));

            var panel = UiYardimci.Panel("BeceriPaneli", kok, UiYardimci.PanelRengi, true, true);
            beceriPaneli = panel.rectTransform;
            UiYardimci.Yerlestir(beceriPaneli, new Vector2(0.5f, 0), new Vector2(0.5f, 0), new Vector2(0, 22), new Vector2(400, 120));
            var hl = panel.gameObject.AddComponent<HorizontalLayoutGroup>();
            hl.spacing = 10;
            hl.padding = new RectOffset(10, 10, 8, 8);
            hl.childAlignment = TextAnchor.MiddleCenter;
            hl.childControlWidth = true;
            hl.childControlHeight = true;
            hl.childForceExpandWidth = false;
            hl.childForceExpandHeight = false;
            var fit = panel.gameObject.AddComponent<ContentSizeFitter>();
            fit.horizontalFit = ContentSizeFitter.FitMode.PreferredSize;
            fit.verticalFit = ContentSizeFitter.FitMode.Unconstrained;
            beceriPaneli.gameObject.SetActive(false);

            // --- Üst sağ: Oto / Hız / İzle ---
            otoDugme = UiYardimci.Dugme("Oto", kok, "Oto: Kapalı", 20, () => OtoTik?.Invoke(), out otoYazi);
            UiYardimci.Yerlestir((RectTransform)otoDugme.transform, new Vector2(1, 1), new Vector2(1, 1), new Vector2(-16, -16), new Vector2(160, 64));
            hizDugme = UiYardimci.Dugme("Hiz", kok, "Hız x1", 20, () => HizTik?.Invoke(), out hizYazi);
            UiYardimci.Yerlestir((RectTransform)hizDugme.transform, new Vector2(1, 1), new Vector2(1, 1), new Vector2(-186, -16), new Vector2(120, 64));
            izleDugme = UiYardimci.Dugme("Izle", kok, "İzle", 20, () => IzleTik?.Invoke(), out izleYazi);
            UiYardimci.Yerlestir((RectTransform)izleDugme.transform, new Vector2(1, 1), new Vector2(1, 1), new Vector2(-316, -16), new Vector2(140, 64));

            // --- Sonuç afişi ---
            var sk = UiYardimci.Panel("SonucKatmani", kok, new Color(0, 0, 0, 0.55f), false, true);
            UiYardimci.Doldur(sk.rectTransform);
            sonucKatmani = sk.gameObject;
            var sp = UiYardimci.Panel("SonucPaneli", sk.transform, UiYardimci.PanelRengi, true);
            UiYardimci.Yerlestir(sp.rectTransform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0, 20), new Vector2(720, 360));
            sonucBaslik = UiYardimci.Yazi("SonucBaslik", sp.transform, "ZAFER", 110, UiYardimci.Altin);
            UiYardimci.Yerlestir(sonucBaslik.rectTransform, new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(0, -20), new Vector2(700, 140));
            sonucAlt = UiYardimci.Yazi("SonucAlt", sp.transform, "", 22, UiYardimci.YaziRengi);
            UiYardimci.Yerlestir(sonucAlt.rectTransform, new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(0, -165), new Vector2(680, 70));
            Text yy;
            var yeniden = UiYardimci.Dugme("Yeniden", sp.transform, "Yeniden", 30, () => yenidenEylemi?.Invoke(), out yy);
            UiYardimci.Yerlestir((RectTransform)yeniden.transform, new Vector2(0.5f, 0), new Vector2(0.5f, 0), new Vector2(0, 28), new Vector2(260, 80));
            sonucKatmani.SetActive(false);

            // --- Yükleme ---
            var yk = UiYardimci.Panel("Yukleme", kok, new Color(0.04f, 0.035f, 0.035f, 1f), false, true);
            UiYardimci.Doldur(yk.rectTransform);
            yuklemeKatmani = yk.gameObject;
            var yb = UiYardimci.Yazi("YuklemeBaslik", yk.transform, "KORANT", 72, UiYardimci.Altin);
            UiYardimci.Yerlestir(yb.rectTransform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0, 60), new Vector2(900, 100));
            yuklemeYazisi = UiYardimci.Yazi("YuklemeYazi", yk.transform, "Yükleniyor…", 26, UiYardimci.YaziRengi);
            UiYardimci.Yerlestir(yuklemeYazisi.rectTransform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0, -20), new Vector2(1200, 80));
        }

        public Action OtoTik, HizTik, IzleTik;

        // ---------- Genel ----------

        public void Yukleniyor(string mesaj)
        {
            yuklemeKatmani.SetActive(true);
            yuklemeYazisi.text = mesaj;
        }

        public void YuklemeBitti() => yuklemeKatmani.SetActive(false);

        public void Hata(string mesaj) => hataYazisi.text = mesaj ?? "";

        public void Ipucu(string mesaj) => ipucuYazisi.text = mesaj ?? "";

        public void Kip(string mesaj) => kipYazisi.text = mesaj ?? "";

        public void Dalga(int n, int toplam) => dalgaYazisi.text = toplam > 0 ? "Dalga " + (n + 1) + " / " + toplam : "";

        public void Sira(string mesaj) => siraYazisi.text = mesaj ?? "";

        public void UstDugmeler(bool oto, int hiz, bool izleKipi, bool canliMumkun)
        {
            otoYazi.text = oto ? "Oto: <color=#7CFC7C>Açık</color>" : "Oto: Kapalı";
            hizYazi.text = "Hız x" + hiz;
            izleYazi.text = izleKipi ? "Canlı" : "İzle";
            izleDugme.interactable = !izleKipi || canliMumkun;
            otoDugme.interactable = !izleKipi;
        }

        public void BeceriAfisi(string birimAd, string beceriAd, bool kahraman)
        {
            beceriAfisi.text = birimAd + ": <color=" + (kahraman ? "#9fd0ff" : "#ff9f8a") + ">" + beceriAd + "</color>";
            beceriAfisiKalan = 1.6f;
            beceriAfisi.color = UiYardimci.Altin;
        }

        /// <summary>Üst ortada büyük duyuru (dalga, boss evresi...).</summary>
        public void Duyuru(string metin, float sure = 2f)
        {
            beceriAfisi.text = metin;
            beceriAfisiKalan = sure;
            beceriAfisi.color = UiYardimci.Altin;
        }

        public void Temizle()
        {
            foreach (var c in cubuklar.Values) if (c.Kok != null) Destroy(c.Kok.gameObject);
            cubuklar.Clear();
            for (int i = yaziKatmani.childCount - 1; i >= 0; i--) Destroy(yaziKatmani.GetChild(i).gameObject);
            BeceriCubugunuGizle();
            SonucGizle();
            beceriAfisi.text = "";
            Ipucu("");
            Sira("");
        }

        // ---------- Birim çubukları ----------

        public void CubukEkle(BirimGorsel b)
        {
            if (cubuklar.ContainsKey(b.Id)) return;
            var c = new Cubuk { Birim = b };
            var kokImg = UiYardimci.Panel("Cubuk_" + b.Id, cubukKatmani, new Color(0, 0, 0, 0));
            c.Kok = kokImg.rectTransform;
            c.Kok.pivot = new Vector2(0.5f, 0f);
            c.Kok.sizeDelta = new Vector2(176, 64);
            c.Kok.anchorMin = c.Kok.anchorMax = Vector2.zero;

            var bi = b.Bilgi;
            string ad = bi != null ? bi.Ad : ("#" + b.Id);
            string sv = bi != null ? " <size=13><color=#c9b27a>Sv." + bi.Seviye + "</color></size>" : "";
            c.Ad = UiYardimci.Yazi("Ad", c.Kok, ad + sv, 16, b.Bilgi != null && b.Bilgi.Boss ? new Color(1f, 0.6f, 0.3f) : UiYardimci.YaziRengi);
            UiYardimci.Yerlestir(c.Ad.rectTransform, new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(0, 2), new Vector2(240, 22));

            var canArka = UiYardimci.Panel("CanArka", c.Kok, new Color(0.03f, 0.02f, 0.02f, 0.9f), true);
            UiYardimci.Yerlestir(canArka.rectTransform, new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(0, -22), new Vector2(170, 15));
            c.Hayalet = UiYardimci.Cubuk("Hayalet", canArka.transform, new Color(1f, 0.92f, 0.75f, 0.85f));
            c.Can = UiYardimci.Cubuk("Can", canArka.transform, b.Bilgi != null && b.Bilgi.Kahraman ? new Color(0.3f, 0.82f, 0.35f) : new Color(0.86f, 0.22f, 0.18f));
            c.CanYazi = UiYardimci.Yazi("CanYazi", canArka.transform, "", 11, Color.white);
            UiYardimci.Doldur(c.CanYazi.rectTransform);

            if (b.MpMax > 0)
            {
                var mpArka = UiYardimci.Panel("MpArka", c.Kok, new Color(0.03f, 0.02f, 0.02f, 0.9f));
                UiYardimci.Yerlestir(mpArka.rectTransform, new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(0, -39), new Vector2(170, 7));
                c.Mp = UiYardimci.Cubuk("Mp", mpArka.transform, UiYardimci.ManaRengi);
            }
            c.Durum = UiYardimci.Yazi("Durum", c.Kok, "", 13, UiYardimci.YaziRengi);
            UiYardimci.Yerlestir(c.Durum.rectTransform, new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(0, -47), new Vector2(260, 20));
            c.GorunenCan = c.HayaletCan = (float)(b.Can / Math.Max(1, b.CanMax));
            cubuklar[b.Id] = c;
        }

        public void CubukKaldir(int id)
        {
            Cubuk c;
            if (!cubuklar.TryGetValue(id, out c)) return;
            if (c.Kok != null) Destroy(c.Kok.gameObject);
            cubuklar.Remove(id);
        }

        void LateUpdate()
        {
            if (kamera == null) kamera = Camera.main;
            if (beceriAfisiKalan > 0f)
            {
                beceriAfisiKalan -= Time.unscaledDeltaTime;
                if (beceriAfisiKalan < 0.4f) beceriAfisi.color = new Color(UiYardimci.Altin.r, UiYardimci.Altin.g, UiYardimci.Altin.b, Mathf.Clamp01(beceriAfisiKalan / 0.4f));
                if (beceriAfisiKalan <= 0f) beceriAfisi.text = "";
            }
            if (kamera == null) return;
            float dt = Time.unscaledDeltaTime;
            foreach (var c in cubuklar.Values)
            {
                var b = c.Birim;
                if (b == null || c.Kok == null) continue;
                bool gorunur = b.Gorunur && b.Hazir;
                Vector3 sp = Vector3.zero;
                if (gorunur)
                {
                    sp = kamera.WorldToScreenPoint(b.BasUstu);
                    gorunur = sp.z > 0f;
                }
                if (c.Kok.gameObject.activeSelf != gorunur) c.Kok.gameObject.SetActive(gorunur);
                if (!gorunur) continue;
                c.Kok.position = new Vector3(Mathf.Round(sp.x), Mathf.Round(sp.y), 0f);

                float hedef = (float)Math.Max(0, Math.Min(1, b.Can / Math.Max(1, b.CanMax)));
                c.GorunenCan = Mathf.MoveTowards(c.GorunenCan, hedef, dt * 2.5f);
                if (hedef < c.HayaletCan)
                {
                    if (c.HayaletBekle <= 0f) c.HayaletBekle = 0.45f;
                    c.HayaletBekle -= dt;
                    if (c.HayaletBekle <= 0.0001f) c.HayaletCan = Mathf.MoveTowards(c.HayaletCan, hedef, dt * 0.9f);
                }
                else { c.HayaletCan = c.GorunenCan; c.HayaletBekle = 0f; }
                UiYardimci.CubukAyarla(c.Can, c.GorunenCan);
                UiYardimci.CubukAyarla(c.Hayalet, Mathf.Max(c.HayaletCan, c.GorunenCan));
                string cy = Math.Max(0, Math.Round(b.Can)).ToString("0") + " / " + Math.Round(b.CanMax).ToString("0");
                if (c.CanYazi.text != cy) c.CanYazi.text = cy;
                if (c.Mp != null) UiYardimci.CubukAyarla(c.Mp, (float)(b.Mp / Math.Max(1, b.MpMax)));

                string dz = DurumMetni(b);
                if (dz != c.SonDurum) { c.SonDurum = dz; c.Durum.text = dz; }
                if (c.YaziSirasiSifirla > 0f) { c.YaziSirasiSifirla -= dt; if (c.YaziSirasiSifirla <= 0f) c.YaziSirasi = 0; }
            }
        }

        string DurumMetni(BirimGorsel b)
        {
            if (b.Durumlar.Count == 0) return "";
            var sb = new System.Text.StringBuilder();
            int n = 0;
            var gorulen = new HashSet<string>();
            foreach (var s in b.Durumlar)
            {
                if (!gorulen.Add(s)) continue;
                if (n == 3) { sb.Append(" <color=#aaaaaa>+" + (b.Durumlar.Count - 3) + "</color>"); break; }
                if (n > 0) sb.Append(" ");
                sb.Append(DurumIyi(s) ? "<color=#8fe08f>" : "<color=#ff8c7a>");
                sb.Append(DurumAdi(s));
                sb.Append("</color>");
                n++;
            }
            return sb.ToString();
        }

        // ---------- Yüzen yazılar ----------

        /// <summary>Birimin başı üzerinde yükselip sönen yazı (hasar, şifa, durum).</summary>
        public void YuzenYazi(BirimGorsel b, string metin, Color renk, int boy = 30, bool vurgu = false)
        {
            if (b == null) return;
            Cubuk c;
            int sira = 0;
            if (cubuklar.TryGetValue(b.Id, out c))
            {
                sira = c.YaziSirasi++;
                c.YaziSirasiSifirla = 0.7f;
            }
            Vector3 dunya = b.BasUstu + Vector3.up * 0.35f;
            YuzenYazi(dunya, metin, renk, boy, vurgu, sira);
        }

        public void YuzenYazi(Vector3 dunya, string metin, Color renk, int boy, bool vurgu, int sira = 0)
        {
            var t = UiYardimci.Yazi("Yuzen", yaziKatmani, metin, boy, renk);
            t.horizontalOverflow = HorizontalWrapMode.Overflow;
            t.fontStyle = vurgu ? FontStyle.Bold : FontStyle.Normal;
            var o = t.GetComponent<Outline>();
            if (o != null) o.effectDistance = new Vector2(2f, -2f);
            var rt = t.rectTransform;
            rt.anchorMin = rt.anchorMax = Vector2.zero;
            rt.sizeDelta = new Vector2(400, boy + 10);
            float sure = vurgu ? 1.5f : 1.15f;
            float xKay = UnityEngine.Random.Range(-22f, 22f);
            float yBas = sira * (boy * 0.85f);
            var kam = kamera;
            var kanv = kanvas;
            Canlandirici.Baslat(t.gameObject, sure, k =>
            {
                if (kam == null) return;
                var sp = kam.WorldToScreenPoint(dunya);
                float s = kanv != null ? kanv.scaleFactor : 1f;
                float yuk = (yBas + Mathf.Lerp(0f, 70f, 1f - (1f - k) * (1f - k))) * s;
                rt.position = new Vector3(sp.x + xKay * s, sp.y + yuk, 0f);
                float olcek = k < 0.12f ? Mathf.Lerp(0.4f, vurgu ? 1.45f : 1.2f, k / 0.12f) : Mathf.Lerp(vurgu ? 1.45f : 1.2f, 1f, Mathf.Clamp01((k - 0.12f) / 0.15f));
                rt.localScale = Vector3.one * olcek;
                float a = k < 0.65f ? 1f : 1f - (k - 0.65f) / 0.35f;
                t.color = new Color(renk.r, renk.g, renk.b, a);
            });
        }

        // ---------- Yetenek çubuğu ----------

        public void BeceriCubugunuGoster(string siraMetni, List<BeceriDugmeVerisi> beceriler,
            string iksirHpAd, bool iksirHp, string iksirMpAd, bool iksirMp, Action<string> secildi)
        {
            BeceriCubugunuGizle();
            Sira(siraMetni);
            foreach (var v in beceriler)
            {
                var veri = v;
                Text yazi;
                var d = UiYardimci.Dugme("Beceri_" + veri.Id, beceriPaneli, "", 17, () => secildi?.Invoke(veri.Id), out yazi);
                var le = d.gameObject.AddComponent<LayoutElement>();
                le.preferredWidth = 150; le.preferredHeight = 104; le.minWidth = 96; le.minHeight = 88;
                yazi.text = veri.Ad;
                yazi.alignment = TextAnchor.UpperCenter;
                yazi.rectTransform.offsetMin = new Vector2(6, 26);
                yazi.rectTransform.offsetMax = new Vector2(-6, -8);
                var mp = UiYardimci.Yazi("Mp", d.transform, veri.Mp > 0 ? veri.Mp + " MP" : "—", 15, UiYardimci.ManaRengi, TextAnchor.LowerLeft);
                UiYardimci.Doldur(mp.rectTransform, 7f);
                var hd = UiYardimci.Yazi("Hedef", d.transform, HedefKisa(veri.HedefTuru), 13, new Color(0.8f, 0.75f, 0.65f), TextAnchor.LowerRight);
                UiYardimci.Doldur(hd.rectTransform, 7f);
                if (veri.Bekleme > 0)
                {
                    var ort = UiYardimci.Panel("Bekleme", d.transform, new Color(0, 0, 0, 0.62f));
                    UiYardimci.Doldur(ort.rectTransform);
                    var by = UiYardimci.Yazi("BeklemeYazi", ort.transform, veri.Bekleme.ToString(), 44, new Color(1f, 1f, 1f, 0.9f));
                    UiYardimci.Doldur(by.rectTransform);
                }
                d.interactable = veri.Kullanilabilir;
                beceriDugmeleri.Add(d.gameObject);
                beceriArkaplan[veri.Id] = (Image)d.targetGraphic;
            }
            IksirDugmesi("@hp", iksirHpAd, iksirHp, new Color(1f, 0.45f, 0.45f), secildi);
            IksirDugmesi("@mp", iksirMpAd, iksirMp, UiYardimci.ManaRengi, secildi);
            beceriPaneli.gameObject.SetActive(true);
        }

        void IksirDugmesi(string id, string ad, bool acik, Color renk, Action<string> secildi)
        {
            Text yazi;
            var d = UiYardimci.Dugme("Iksir_" + id, beceriPaneli, ad, 16, () => secildi?.Invoke(id), out yazi);
            var le = d.gameObject.AddComponent<LayoutElement>();
            le.preferredWidth = 104; le.preferredHeight = 104; le.minWidth = 88; le.minHeight = 88;
            ((Image)d.targetGraphic).color = new Color(0.1f, 0.08f, 0.1f, 0.95f);
            yazi.color = renk;
            yazi.alignment = TextAnchor.LowerCenter;
            yazi.rectTransform.offsetMin = new Vector2(4, 8);
            var sise = UiYardimci.Panel("Sise", d.transform, renk);
            UiYardimci.Yerlestir(sise.rectTransform, new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(0, -12), new Vector2(26, 34));
            var o = sise.gameObject.AddComponent<Outline>();
            o.effectColor = UiYardimci.Altin;
            d.interactable = acik;
            beceriDugmeleri.Add(d.gameObject);
            beceriArkaplan[id] = (Image)d.targetGraphic;
        }

        static string HedefKisa(string t)
        {
            switch (t)
            {
                case "enemy": return "Tek";
                case "enemies": return "Toplu";
                case "ally": return "Dost";
                case "allies": return "Dostlar";
                case "self": return "Kendi";
                case "dead": return "Ölü";
                case "random": return "Rastgele";
                default: return "";
            }
        }

        public void SeciliBeceri(string id)
        {
            foreach (var kv in beceriArkaplan)
                if (kv.Value != null)
                {
                    bool iksir = kv.Key.StartsWith("@");
                    kv.Value.color = kv.Key == id ? UiYardimci.DugmeSecili : (iksir ? new Color(0.1f, 0.08f, 0.1f, 0.95f) : UiYardimci.DugmeRengi);
                }
        }

        public void BeceriCubugunuGizle()
        {
            foreach (var g in beceriDugmeleri) if (g != null) { g.SetActive(false); Destroy(g); }
            beceriDugmeleri.Clear();
            beceriArkaplan.Clear();
            if (beceriPaneli != null) beceriPaneli.gameObject.SetActive(false);
            Sira("");
            Ipucu("");
        }

        // ---------- Sonuç ----------

        public void Sonuc(bool zafer, string altYazi, Action yeniden)
        {
            BeceriCubugunuGizle();
            sonucBaslik.text = zafer ? "ZAFER" : "YENİLGİ";
            sonucBaslik.color = zafer ? UiYardimci.Altin : new Color(0.85f, 0.2f, 0.18f);
            sonucAlt.text = altYazi ?? "";
            yenidenEylemi = yeniden;
            sonucKatmani.SetActive(true);
            var rt = sonucBaslik.rectTransform;
            Canlandirici.Baslat(gameObject, 0.5f, k => { if (rt != null) rt.localScale = Vector3.one * Mathf.Lerp(1.8f, 1f, 1f - (1f - k) * (1f - k) * (1f - k)); }, false);
        }

        public void SonucGizle()
        {
            if (sonucKatmani != null) sonucKatmani.SetActive(false);
        }
    }
}
