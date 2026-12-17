using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed class SehirSavasTusu : Button
    {
        Texture2D[] parcalar;
        int halk;
        public void Gorseller(Texture2D[] doku,int taraf)
        {
            parcalar=doku;
            halk=taraf;
            DoStateTransition(currentSelectionState,true);
        }

        protected override void DoStateTransition(SelectionState durum,bool hemen)
        {
            if(parcalar==null || !(targetGraphic is RawImage im)) return;
            int i=durum==SelectionState.Pressed?14:durum==SelectionState.Highlighted?12:10;
            im.texture=parcalar[i+halk];
            im.color=durum==SelectionState.Disabled?colors.disabledColor:Color.white;
        }
    }
}
