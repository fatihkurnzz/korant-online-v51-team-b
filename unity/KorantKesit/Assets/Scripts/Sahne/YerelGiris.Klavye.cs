using Korant.Arayuz;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        readonly YaziGirisi adYazimi = new YaziGirisi(), defterYazimi = new YaziGirisi();
        bool odakBekliyor;
        int odakIstegi = -2;
        InputField yukarida;
        RectTransform klavyePerde, klavyeSatiri, eskiKok;
        Text alanAdi;
        Vector2 eskiAlt, eskiUst;
        int eskiSira;

        void KlavyeKur()
        {
            Izle(ad, adYazimi);
            Izle(girdi, defterYazimi);
            klavyePerde = Alan(tuslar.transform,"Yazı düzenleme",0,0,1,1);
            klavyePerde.gameObject.AddComponent<Image>().color = new Color(.025f,.025f,.04f,.86f);
            BosTus(klavyePerde, YazimiBitir);
            klavyeSatiri = Alan(klavyePerde,"Giriş satırı",0,.795f,1,.18f);
            alanAdi = Yazi(klavyeSatiri,"",.01f,0,.16f,1,24,true);
            Tus(klavyeSatiri,"Bitti",.81f,0,.18f,1,YazimiBitir);
            klavyePerde.gameObject.SetActive(false);
        }

        void Izle(InputField kutu, YaziGirisi yazi)
        {
            kutu.onValueChanged.AddListener(s => yazi.Degisti(s,kutu.wasCanceled));
            kutu.onEndEdit.AddListener(s =>
            {
                var taslak = yazi.Bitir(Time.frameCount,s,kutu.wasCanceled);
                if (!kapandi && taslak != kutu.text) kutu.text = taslak;
            });
        }

        InputField Odak => ad && ad.isFocused ? ad : girdi && girdi.isFocused ? girdi : null;

        bool GeriYazida()
        {
            var kutu = Odak;
            bool gorunur = TouchScreenKeyboard.visible;
            bool bekliyor = odakBekliyor || Time.frameCount == odakIstegi + 1;
            if (!adYazimi.GeriYazidaKalir(Time.frameCount,kutu != null,gorunur,bekliyor) &&
                !defterYazimi.GeriYazidaKalir(Time.frameCount,kutu != null,gorunur,bekliyor)) return false;
            YazimiBitir();
            return true;
        }

        void YazimiBitir()
        {
            odakBekliyor = false;
            var kutu = Odak;
            if (kutu) kutu.DeactivateInputField();
            var sistem = EventSystem.current;
            if (sistem && !sistem.alreadySelecting && sistem.currentSelectedGameObject &&
                (sistem.currentSelectedGameObject == ad.gameObject ||
                 (girdi && sistem.currentSelectedGameObject == girdi.gameObject)))
                sistem.SetSelectedGameObject(null);
            YerineKoy();
        }

        void YerineKoy()
        {
            if (!yukarida) return;
            var r = (RectTransform)yukarida.transform;
            yukarida = null;
            r.SetParent(eskiKok,false);
            r.SetSiblingIndex(eskiSira);
            r.anchorMin = eskiAlt;
            r.anchorMax = eskiUst;
            klavyePerde.gameObject.SetActive(false);
        }

        void LateUpdate()
        {
            if (kapandi || !klavyePerde) return;
            if (odakBekliyor && !mesgul)
            {
                odakBekliyor = false;
                if (girdi.isActiveAndEnabled && girdi.IsInteractable())
                {
                    defterYazimi.Degisti(girdi.text,false);
                    odakIstegi = Time.frameCount;
                    girdi.Select();
                    girdi.ActivateInputField();
                }
            }
            var kutu = Odak;
            bool goster = kutu && TouchScreenKeyboard.visible;
            if (yukarida && (!goster || yukarida != kutu || !eskiKok.gameObject.activeInHierarchy))
                YerineKoy();
            if (!goster || !kutu.isActiveAndEnabled) return;
            if (!yukarida)
            {
                // Tek düzenleyici ve tek imleç. Klavye kapanınca özgün düzeni geri yükle.
                yukarida = kutu;
                var r = (RectTransform)kutu.transform;
                eskiKok = (RectTransform)r.parent;
                eskiSira = r.GetSiblingIndex();
                eskiAlt = r.anchorMin;
                eskiUst = r.anchorMax;
                alanAdi.text = kutu == ad ? "Karakter adı" : konu.text;
                klavyePerde.SetAsLastSibling();
                klavyePerde.gameObject.SetActive(true);
                r.SetParent(klavyeSatiri,false);
                r.anchorMin = new Vector2(.18f,0);
                r.anchorMax = new Vector2(.80f,1);
            }
            var yer = YaziGirisi.Satir(guvenli.yMin,guvenli.height,TouchScreenKeyboard.area.yMax);
            klavyeSatiri.anchorMin = new Vector2(0,yer.alt);
            klavyeSatiri.anchorMax = new Vector2(1,yer.ust);
        }
    }
}
