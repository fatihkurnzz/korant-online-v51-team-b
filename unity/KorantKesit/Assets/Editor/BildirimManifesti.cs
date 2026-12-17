#if UNITY_ANDROID
using System.IO;
using System.Linq;
using System.Xml.Linq;
using UnityEditor.Android;

namespace Korant.SahneEditor
{
    // Ana etkinliği Unity seçer. Yalnız bildirim iznini ve özel alıcıyı ekle.
    public sealed class BildirimManifesti : IPostGenerateGradleAndroidProject
    {
        public int callbackOrder => 100;
        public void OnPostGenerateGradleAndroidProject(string path)
        {
            var dosya=Path.Combine(path,"src","main","AndroidManifest.xml");
            var xml=XDocument.Load(dosya);
            XNamespace android="http://schemas.android.com/apk/res/android";
            var ad=android+"name";
            var kok=xml.Root;
            var uygulama=kok.Element("application") ?? throw new InvalidDataException("Android uygulama bildirimi bulunamadı.");
            const string izin="android.permission.POST_NOTIFICATIONS", alici="oyun.korant.uyari.KorantUyari";
            if(!kok.Elements("uses-permission").Any(x=>(string)x.Attribute(ad)==izin))
                uygulama.AddBeforeSelf(new XElement("uses-permission",new XAttribute(ad,izin)));
            var hedef=uygulama.Elements("receiver").SingleOrDefault(x=>(string)x.Attribute(ad)==alici);
            if(hedef==null)
            {
                hedef=new XElement("receiver",new XAttribute(ad,alici));
                uygulama.Add(hedef);
            }
            hedef.SetAttributeValue(android+"exported","false");
            xml.Save(dosya);
        }
    }
}
#endif
