// Motor olaylarını (wave / turn / skill / pet / pot / end ...) sırayla sahnede oynatır.
// Olay biçimi: unity/tools/SAVAS_API.md §5. Ölüm ayrı olay değildir: fx/tick içinde `killed:true`.
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Sahne
{
    public sealed class OlayOynatici
    {
        readonly KesitYonetici y;

        static readonly Color Beyaz = new Color(1f, 1f, 1f);
        static readonly Color KritikSari = new Color(1f, 0.86f, 0.2f);
        static readonly Color SifaYesil = new Color(0.45f, 1f, 0.5f);
        static readonly Color KalkanMavi = new Color(0.55f, 0.8f, 1f);
        static readonly Color Gri = new Color(0.75f, 0.75f, 0.75f);

        public OlayOynatici(KesitYonetici yonetici) { y = yonetici; }

        ArayuzYonetici Ui => y.Arayuz;
        KameraYonetici Kam => y.Kamera;
        KesitVeri Veri => y.Veri;

        public IEnumerator Oynat(List<Dictionary<string, object>> olaylar)
        {
            if (olaylar == null) yield break;
            foreach (var o in olaylar)
            {
                if (o == null) continue;
                yield return Olay(o);
            }
        }

        IEnumerator Olay(Dictionary<string, object> o)
        {
            switch (V.Str(o, "t"))
            {
                case "wave": yield return y.DalgaGetir(V.Int(o, "n"), V.Int(o, "of"), V.IntListesi(o, "ids")); break;
                case "turn": yield return Tur(o); break;
                case "skill": yield return Beceri(o, false); break;
                case "pet": yield return Beceri(o, true); break;
                case "pot": yield return Iksir(o); break;
                case "lastStand":
                    {
                        var b = y.Birim(V.Int(o, "u"));
                        if (b != null) { Ui.YuzenYazi(b, "Son Direniş!", KritikSari, 30, true); b.Flas(KritikSari, 0.5f); }
                        yield return new WaitForSeconds(0.5f);
                        break;
                    }
                case "end": y.SonucGoster(V.Str(o, "winner")); break;
                default: break; // bdw / bannerPoint: PvE'de yok
            }
        }

        // ---------- turn ----------

        IEnumerator Tur(Dictionary<string, object> o)
        {
            int uid = V.Int(o, "u");
            y.AktifBirim(uid);
            var b = y.Birim(uid);
            if (b == null) yield break;
            if (V.Var(o, "mp")) b.Mp = V.Dbl(o, "mp");
            var ticks = V.SozlukListesi(o, "ticks");
            bool oldu = false;
            foreach (var t in ticks)
            {
                string s = V.Str(t, "s");
                int amt = V.Int(t, "amt");
                if (V.Var(t, "hp")) b.Can = V.Dbl(t, "hp");
                Color renk;
                string metin;
                switch (s)
                {
                    case "regen": renk = SifaYesil; metin = "+" + amt; Efektler.Parilti(b.Gogus, SifaYesil); break;
                    case "burn": renk = new Color(1f, 0.55f, 0.15f); metin = "-" + amt; Efektler.KucukAlev(b.Gogus, renk); break;
                    case "poison": renk = new Color(0.6f, 0.95f, 0.3f); metin = "-" + amt; Efektler.KucukAlev(b.Gogus, renk); break;
                    case "bleed": renk = new Color(0.85f, 0.1f, 0.1f); metin = "-" + amt; Efektler.KucukAlev(b.Gogus, renk); break;
                    default: renk = Gri; metin = (s == "regen" ? "+" : "-") + amt; break;
                }
                Ui.YuzenYazi(b, metin + " <size=14>" + Veri.DurumAdi(s) + "</size>", renk, 20);
                if (s != "regen") b.Flas(renk, 0.2f, 0.5f);
                if (V.Bool(t, "killed")) oldu = true;
                yield return new WaitForSeconds(0.22f);
            }
            if (V.Var(o, "enrage") && V.Dbl(o, "enrage") > 0)
            {
                Ui.YuzenYazi(b, "Öfke!", new Color(1f, 0.3f, 0.2f), 26, true);
                b.Flas(new Color(1f, 0.2f, 0.1f), 0.4f);
            }
            string skip = V.Str(o, "skip");
            if (!string.IsNullOrEmpty(skip))
            {
                Ui.YuzenYazi(b, Veri.DurumAdi(skip) + " — tur yok", Gri, 22);
                b.Oynat(b.Gorunum.Klipler.Uzgun, false, 0.15f);
                yield return new WaitForSeconds(0.6f);
                if (b != null && b.Canli) b.Bekle();
            }
            if (oldu)
            {
                Kam.Salla(0.3f, 0.3f);
                yield return b.Olum();
            }
            else yield return new WaitForSeconds(ticks.Count > 0 ? 0.15f : 0.05f);
        }

        // ---------- skill / pet ----------

        IEnumerator Beceri(Dictionary<string, object> o, bool evcil)
        {
            int uid = V.Int(o, "u");
            var a = y.Birim(uid);
            var fx = V.SozlukListesi(o, "fx");
            string sid = evcil ? V.Str(o, "pet") : V.Str(o, "skill");
            int hedefId = V.Int(o, "target");
            var yet = evcil ? null : Veri.Yetenek(uid, sid);
            string ad = evcil ? V.Str(o, "name", "Yoldaş") : Veri.YetenekAdi(uid, sid);
            string anim = yet != null ? yet.Anim : (evcil ? "bolt" : null);
            string el = null;
            foreach (var f in fx) if (V.Str(f, "k") == "dmg" && V.Var(f, "el")) { el = V.Str(f, "el"); break; }
            var tur = Efektler.TurBul(sid, ad, anim, el);

            if (a == null)
            {
                // Saldıran sahnede değilse yalnızca sonuçları uygula
                bool b0 = false;
                y.StartCoroutine(FxUygula(fx, null, tur, true, () => b0 = true));
                while (!b0) yield return null;
                yield break;
            }

            y.AktifBirim(uid);
            if (a.Bilgi != null) Ui.BeceriAfisi(evcil ? a.Bilgi.Ad + " · yoldaş" : a.Bilgi.Ad, ad, a.Bilgi.Kahraman);
            if (!evcil && V.Var(o, "mp")) a.Mp = V.Dbl(o, "mp");

            // Etkilenen düşmanlar ve ana hedef
            var dusmanlar = new List<BirimGorsel>();
            foreach (var f in fx)
            {
                string k = V.Str(f, "k");
                if (k != "dmg" && k != "det") continue;
                var t = y.Birim(V.Int(f, "u"));
                if (t != null && t != a && t.Bilgi != null && a.Bilgi != null && t.Bilgi.Taraf != a.Bilgi.Taraf && !dusmanlar.Contains(t)) dusmanlar.Add(t);
            }
            BirimGorsel anaHedef = hedefId > 0 ? y.Birim(hedefId) : null;
            if (anaHedef == null && dusmanlar.Count > 0) anaHedef = dusmanlar[0];
            bool saldiri = dusmanlar.Count > 0 && anaHedef != null && anaHedef != a;
            bool yakin = saldiri && !evcil && (anim == "melee" || (anim == null && tur == EfektTuru.Kesik)) && dusmanlar.Count <= 1;
            bool tekHedefYakin = saldiri && !evcil && anim == "melee"; // toplu yakın vuruş: ana hedefe koşar
            yakin = yakin || tekHedefYakin;

            Kam.Odaklan(a.Gogus, 0.45f, 0.35f);
            yield return new WaitForSeconds(0.28f);

            bool bitti = false;
            if (yakin)
            {
                var hp = anaHedef.transform.position;
                var yon = hp - a.transform.position; yon.y = 0;
                var varis = hp - yon.normalized * 1.35f;
                Kam.IkiliOdak(a.Gogus, anaHedef.Gogus, 0.55f);
                yield return a.Git(varis, 9.5f, true);
                if (a == null) yield break;
                a.Bekle();
                yield return a.Hamle(() =>
                {
                    y.StartCoroutine(FxUygula(fx, a, tur, true, () => bitti = true));
                }, 0.75f);
                while (!bitti) yield return null;
                yield return new WaitForSeconds(0.15f);
                Kam.Varsayilan(0.7f);
                if (a != null && a.Canli) yield return a.YuvayaDon(9.5f);
            }
            else if (saldiri)
            {
                Kam.IkiliOdak(a.Gogus, anaHedef.Gogus, 0.5f);
                bool hazir = false;
                y.StartCoroutine(Bekleyen(a.Hamle(() => hazir = true, 0.35f), null));
                while (!hazir) yield return null;
                bool ok = anim == "arrow" || anim == "arrowBig";
                bool goktasi = anim == "meteor";
                int bekleyen = 0;
                foreach (var t in dusmanlar)
                {
                    if (goktasi)
                    {
                        bekleyen++;
                        y.StartCoroutine(Bekleyen(Efektler.Goktasi(t.Gogus, tur, 0.5f), () => bekleyen--));
                        yield return new WaitForSeconds(0.08f);
                    }
                    else if (tur == EfektTuru.Simsek && !ok)
                    {
                        Efektler.Simsek(t.Gogus, a.Gogus + a.Ileri * 0.5f);
                    }
                    else
                    {
                        bekleyen++;
                        float sure = Mathf.Clamp(Vector3.Distance(a.Gogus, t.Gogus) / 16f, 0.2f, 0.55f);
                        y.StartCoroutine(Bekleyen(Efektler.Mermi(a.Gogus + a.Ileri * 0.4f, t.Gogus, ok ? EfektTuru.Kesik : tur, sure, ok), () => bekleyen--));
                    }
                }
                while (bekleyen > 0) yield return null;
                y.StartCoroutine(FxUygula(fx, a, tur, !goktasi, () => bitti = true));
                while (!bitti) yield return null;
                yield return new WaitForSeconds(0.2f);
                Kam.Varsayilan(0.7f);
            }
            else
            {
                // Kendine / dosta: güçlendirme, şifa, kalkan...
                yield return a.Buyu(Efektler.Renk(tur));
                if (tur != EfektTuru.Kutsal || anim == "buff") Efektler.KutsalIsik(a.Ayak, Efektler.Renk(tur));
                y.StartCoroutine(FxUygula(fx, a, tur, false, () => bitti = true));
                while (!bitti) yield return null;
                yield return new WaitForSeconds(0.2f);
                Kam.Varsayilan(0.6f);
            }
            yield return new WaitForSeconds(0.12f);
        }

        IEnumerator Bekleyen(IEnumerator ic, System.Action son)
        {
            yield return ic;
            son?.Invoke();
        }

        static void DarbeEfekti(BirimGorsel t, EfektTuru tur)
        {
            switch (tur)
            {
                case EfektTuru.Ates: Efektler.AtesPatlamasi(t.Gogus, 0.75f); break;
                case EfektTuru.Buz: Efektler.BuzKiriklari(t.Gogus); break;
                case EfektTuru.Simsek: Efektler.KesikKivilcim(t.Gogus, Efektler.Renk(tur)); break;
                case EfektTuru.Kutsal: Efektler.KutsalIsik(t.Ayak, Efektler.Renk(tur)); Efektler.KesikKivilcim(t.Gogus, Efektler.Renk(tur)); break;
                case EfektTuru.Karanlik: Efektler.KutsalIsik(t.Ayak, Efektler.Renk(tur)); Efektler.KesikKivilcim(t.Gogus, Efektler.Renk(tur)); break;
                default: Efektler.KesikKivilcim(t.Gogus); break;
            }
        }

        /// <summary>fx[] öğelerini uygula: sayılar, parlamalar, çubuklar, durumlar, ölümler.</summary>
        IEnumerator FxUygula(List<Dictionary<string, object>> fx, BirimGorsel saldiran, EfektTuru tur, bool darbeEfekti, System.Action bitti)
        {
            var olecekler = new List<BirimGorsel>();
            var darbeAlan = new HashSet<int>();
            foreach (var f in fx)
            {
                string k = V.Str(f, "k");
                var t = y.Birim(V.Int(f, "u"));
                if (t == null) continue;
                switch (k)
                {
                    case "dmg":
                    case "det":
                        {
                            int amt = V.Int(f, "amt");
                            bool crit = V.Bool(f, "crit");
                            int abs = V.Int(f, "abs");
                            if (V.Var(f, "hp")) t.Can = V.Dbl(f, "hp");
                            if (darbeEfekti && darbeAlan.Add(t.Id)) DarbeEfekti(t, tur);
                            t.Flas(k == "det" ? new Color(1f, 0.45f, 0.2f) : Color.white, 0.22f, crit ? 1f : 0.8f);
                            if (saldiran != null) t.GeriIt(t.transform.position - saldiran.transform.position, crit ? 0.5f : 0.3f);
                            int gorunen = amt - abs;
                            if (gorunen > 0 || abs == 0)
                            {
                                if (crit) Ui.YuzenYazi(t, Mathf.Max(0, gorunen) + "!", KritikSari, 44, true);
                                else Ui.YuzenYazi(t, Mathf.Max(0, gorunen).ToString(), k == "det" ? new Color(1f, 0.6f, 0.3f) : Beyaz, 32);
                            }
                            if (abs > 0) Ui.YuzenYazi(t, "<size=16>Kalkan</size> " + abs, KalkanMavi, 22);
                            var w = V.Al(f, "weak");
                            if ((w is bool wb && wb) || (w is double wd && wd > 1.0001)) Ui.YuzenYazi(t, "Zayıf nokta!", new Color(1f, 0.6f, 0.2f), 18);
                            if (V.Var(f, "efx")) Ui.YuzenYazi(t, "+" + V.Int(f, "efx"), new Color(1f, 0.75f, 0.4f), 20);
                            if (crit) Kam.Salla(0.22f, 0.25f);
                            if (V.Bool(f, "killed") && !olecekler.Contains(t)) olecekler.Add(t);
                            yield return new WaitForSeconds(0.07f);
                            break;
                        }
                    case "guard":
                        {
                            int amt = V.Int(f, "amt") - V.Int(f, "abs");
                            if (V.Var(f, "hp")) t.Can = V.Dbl(f, "hp");
                            Efektler.KalkanBaloncugu(t.transform, t.Boy);
                            Ui.YuzenYazi(t, "Himaye", KalkanMavi, 18);
                            Ui.YuzenYazi(t, Mathf.Max(0, amt).ToString(), Beyaz, 28);
                            t.Flas(KalkanMavi, 0.25f, 0.6f);
                            if (V.Bool(f, "killed") && !olecekler.Contains(t)) olecekler.Add(t);
                            yield return new WaitForSeconds(0.07f);
                            break;
                        }
                    case "heal":
                        {
                            if (V.Var(f, "hp")) t.Can = V.Dbl(f, "hp");
                            Efektler.KutsalIsik(t.Ayak, SifaYesil);
                            t.Flas(SifaYesil, 0.4f, 0.5f);
                            Ui.YuzenYazi(t, "+" + V.Int(f, "amt"), SifaYesil, 30, true);
                            yield return new WaitForSeconds(0.07f);
                            break;
                        }
                    case "revive":
                        {
                            if (V.Var(f, "hp")) t.Can = V.Dbl(f, "hp");
                            Ui.YuzenYazi(t, "Dirildi!", KritikSari, 30, true);
                            y.StartCoroutine(t.Dirilis());
                            break;
                        }
                    case "st":
                        {
                            string s = V.Str(f, "s");
                            bool iyi = Veri.DurumIyi(s);
                            if (!string.IsNullOrEmpty(s) && !t.Durumlar.Contains(s)) t.Durumlar.Add(s);
                            Ui.YuzenYazi(t, Veri.DurumAdi(s), iyi ? new Color(0.55f, 1f, 0.55f) : new Color(1f, 0.5f, 0.4f), 22);
                            if (s == "shield" || s == "armorUp" || s == "defUp" || s == "taunt") Efektler.KalkanBaloncugu(t.transform, t.Boy, s == "taunt" ? new Color(1f, 0.6f, 0.3f, 0.3f) : (Color?)null);
                            else if (iyi) Efektler.Parilti(t.Gogus, new Color(1f, 0.9f, 0.5f));
                            DurumBilgi db;
                            if (s != null && Veri.Durumlar.TryGetValue(s, out db) && db.Cc) t.Oynat(t.Gorunum.Klipler.Uzgun, false, 0.15f);
                            yield return new WaitForSeconds(0.05f);
                            break;
                        }
                    case "resist":
                        Ui.YuzenYazi(t, "Direndi", Gri, 22);
                        t.Oynat(t.Gorunum.Klipler.Ret, false, 0.1f);
                        break;
                    case "ward":
                        Efektler.KalkanBaloncugu(t.transform, t.Boy);
                        Ui.YuzenYazi(t, "Sakındı", KalkanMavi, 22);
                        break;
                    case "strip":
                        foreach (var x in V.Liste(f, "s") ?? new List<object>()) t.Durumlar.Remove(x as string);
                        Ui.YuzenYazi(t, "Güçlendirmeler söküldü", new Color(1f, 0.6f, 0.4f), 18);
                        break;
                    case "cleanse":
                        t.Durumlar.RemoveAll(x => !Veri.DurumIyi(x));
                        Ui.YuzenYazi(t, "Arındı", SifaYesil, 22);
                        Efektler.Parilti(t.Gogus, Color.white);
                        break;
                    case "mpBurn":
                        {
                            int n = V.Int(f, "n");
                            t.Mp = System.Math.Max(0, t.Mp - n);
                            Ui.YuzenYazi(t, "-" + n + " MP", UiYardimci.ManaRengi, 22);
                            break;
                        }
                    case "tm":
                        {
                            double v = V.Dbl(f, "v");
                            Ui.YuzenYazi(t, v >= 0 ? "Sıra ▲" : "Sıra ▼", new Color(0.8f, 0.8f, 1f), 18);
                            break;
                        }
                    case "phase":
                        Ui.Duyuru(V.Str(f, "text", "Yeni evre!"), 2.5f);
                        t.Flas(new Color(1f, 0.3f, 0.2f), 0.6f);
                        Kam.Salla(0.3f, 0.5f);
                        break;
                    default: break;
                }
            }
            yield return new WaitForSeconds(0.3f);
            if (olecekler.Count > 0)
            {
                Kam.Salla(0.4f, 0.4f);
                foreach (var o in olecekler) y.StartCoroutine(o.Olum());
                yield return new WaitForSeconds(0.75f);
            }
            bitti?.Invoke();
        }

        // ---------- pot ----------

        IEnumerator Iksir(Dictionary<string, object> o)
        {
            var b = y.Birim(V.Int(o, "u"));
            if (b == null) yield break;
            bool can = V.Str(o, "k") == "hp";
            if (V.Var(o, "hp")) b.Can = V.Dbl(o, "hp");
            if (V.Var(o, "mp")) b.Mp = V.Dbl(o, "mp");
            var renk = can ? SifaYesil : UiYardimci.ManaRengi;
            if (b.Bilgi != null) Ui.BeceriAfisi(b.Bilgi.Ad, can ? Veri.IksirHpAd : Veri.IksirMpAd, b.Bilgi.Kahraman);
            b.Oynat(b.Gorunum.Klipler.Onay, false, 0.1f);
            Efektler.Parilti(b.Gogus, renk);
            Efektler.KutsalIsik(b.Ayak, renk, 1.2f);
            b.Flas(renk, 0.4f, 0.5f);
            Ui.YuzenYazi(b, "+" + V.Int(o, "amt") + (can ? "" : " MP"), renk, 30, true);
            yield return new WaitForSeconds(0.8f);
            if (b != null && b.Canli) b.Bekle();
        }
    }
}
