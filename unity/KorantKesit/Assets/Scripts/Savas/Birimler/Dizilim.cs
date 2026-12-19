// Oyuncu tarafı (A, 1–5) solda, düşman tarafı (B, 1–6 + boss) sağda, anıt (N) arkada ortada. Saf hesap DizilimHesabi'ndadır;
// burada sahne köküne göre dünya konumuna çevrilir. Dalga girişinde birimler yuvalarının GirisMesafesi gerisinden yürür.
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    public sealed class Dizilim
    {
        readonly Transform _kok;
        readonly DizilimAyarlari _a;
        readonly List<BirimSablonu> _normal = new List<BirimSablonu>();
        readonly List<BirimSablonu> _boss = new List<BirimSablonu>();

        public Dizilim(Transform kok, DizilimAyarlari a)
        {
            _kok = kok;
            _a = (a ?? new DizilimAyarlari()).SavasKopyasi();
        }

        public DizilimAyarlari Ayarlar => _a;

        public Vector3 Dunya(DizilimKonumu k) => _kok != null ? _kok.TransformPoint(new Vector3(k.X, 0f, k.Z)) : new Vector3(k.X, 0f, k.Z);

        public float DunyaYonu(DizilimKonumu k) => (_kok != null ? _kok.eulerAngles.y : 0f) + k.Yon;

        public DizilimKonumu Giris(char taraf, DizilimKonumu yuva) => DizilimHesabi.Giris(taraf, yuva, _a);

        /// <summary>Bir tarafın (parti ya da bir dalga) yuvaları; boss olmayanlar Yuva sırasıyla, bosslar ayrı.</summary>
        public void Grup(IReadOnlyList<BirimSablonu> grup, Dictionary<int, DizilimKonumu> cikti)
        {
            _normal.Clear();
            _boss.Clear();
            for (int i = 0; i < grup.Count; i++) (grup[i].Boss && grup[i].Taraf == 'B' ? _boss : _normal).Add(grup[i]);
            _normal.Sort((x, y) => x.Yuva.CompareTo(y.Yuva));
            for (int i = 0; i < _normal.Count; i++) cikti[_normal[i].Id] = DizilimHesabi.Yuva(_normal[i].Taraf, i, _normal.Count, _a);
            for (int i = 0; i < _boss.Count; i++) cikti[_boss[i].Id] = DizilimHesabi.Boss(_boss[i].Taraf, i, _boss.Count, _a);
        }
    }
}
