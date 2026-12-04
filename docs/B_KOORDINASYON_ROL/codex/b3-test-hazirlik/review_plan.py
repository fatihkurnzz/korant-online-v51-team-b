"""Build review queues without promoting collected evidence to acceptance."""
import csv
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
INVENTORY = json.loads((HERE / "kapsam.json").read_text())

MUSIC = {
    "m01": ("015", "Başkentte temayı başlat ve bina geçişini kaydet"),
    "m02": ("016", "Kragmir başkentinde açılış ve geçiş"),
    "m03": ("085", "Gündüz açık dünya savaşı"),
    "m04": ("085", "Gece açık dünya savaşı"),
    "m05": ("085", "Gerçek Sefer savaşı"),
    "m06": ("073", "Zindanı seç, gerçek savaşa geç"),
    "m07": ("085", "1-25 boss önkoşulu ve gerçek boss savaşı"),
    "m08": ("071", "Etkin Dünya Baskını oturumu"),
    "m09": ("055", "Geçerli rakiple Meydan savaşı"),
    "m10": ("097", "Sancak/Anıt için geçerli grup durumu"),
    "m11": ("045", "Geçerli Hisar oturumu ve katılım"),
    "m12": ("049", "Aktif nöbet, kayıtlı oyuncu ve savunma"),
    "m13": ("101", "Destan bölümüne giriş, sahne değişimi"),
    "m14": ("029", "Han'a gir ve gerçek başkente dön"),
    "s01": ("089", "Gerçek zafer, ezgi aktifken şehir ve çıkışsız kontrol"),
    "s02": ("089", "Yenilgi durumu, şehir dokunuşu ve çıkışsız kontrol"),
    "s03": ("089", "Seviye artışı üreten ilk zafer"),
    "s04": ("045", "Normal klan oluşturma/onay olayı"),
}
AMBIENT = {
    "ahir": "001", "balikcilik": "011", "elentha_gece": "015", "elentha_gunduz":"015",
    "han": "029", "karaborsa": "035", "klan_karargahi":"045", "kragmir_gece":"016",
    "kragmir_gunduz":"016", "maden":"051", "ors":"019", "taht_salonu":"047",
    "yemin_pazari":"105", "acik_dunya_kesif":"085",
}
UI_SFX = {
    "altin_ganimet":"089","gorev_tamam":"101","klan_bildirim":"043","kusanim":"041",
    "menu_ac":"053","menu_kapa":"053","nadir_dusus":"089","ors_basari":"019",
    "ors_basarisiz":"019","ors_gerilim":"019","pazar_islem":"067","yetersiz_mana":"085",
}
CLOSURE_KIND = {
    **{n:"MEVCUT_KANIT_INCELEME" for n in range(1,15)},
    15:"HUD_MATRISI",16:"P35_MATRISI",17:"DOM_MATRISI",18:"YASHKA_GORSEL_SES",
    19:"DIL_MATRISI",20:"LISANS_VE_HASH",21:"DINLEME",22:"V42_KAPSAM_DISI",
    23:"MEVCUT_PERFORMANS_KOSUCUSU",24:"CHECKPOINT_VE_DURGUNLUK",25:"DONDURULMUS_ADAY_REGRESYONU",
    26:"BAGIMSIZ_KARAR",27:"TESLIM_INCELEME",28:"YAPIT_INCELEME",29:"MANIFEST_VE_BUNDLE",
    30:"UZAK_REF",31:"MEVCUT_KAYIT_UYUM_KANITI",32:"ICERIK_INCELEME",
}

def av_route(row):
    key=row["kaynak_id"]
    if key=="intro.mp3": return "065","Aynı Media playerId ile kLoad/kPlay, doğal bitiş ve özgün dosya"
    m=re.match(r"([ms]\d\d)_",key)
    if m:
        id_,guide=MUSIC[m.group(1)]
        return id_,guide+(" · canlı döngü birleşimi" if "dikis" in key else "")
    if key.startswith("amb_"):
        id_=AMBIENT.get(key[4:],"073" if key.startswith("amb_zindan") else "015")
        return id_,"İstenen sahne/hava/evreyi doğrula, gerçek loop ve çıkış geçişini dinle"
    if key.startswith("sfx_ui_"):
        first=key.split(";")[0][7:]
        return UI_SFX.get(first,"053"),"Satırdaki her tetik için gerçek eylem, ses düğümü ve görünür tepki"
    if key.startswith("sfx_ayak"):
        return "","Kaynakta yürüme tetikleyicisi aranır. Bağsız dosya için otomatik canlı başarı verilmez"
    if key.startswith("sfx_"):
        return "085","Kaynak sınıf/yaratık yeteneğine göre gerçek savaş; eylem, hasar ve ses zamanını eşle"
    if key.startswith("npc_"):
        id_="099" if "tuccar" in key else "019" if "demirci" in key else "043" if "klan" in key else "029"
        return id_,"NPC karşılaşma/çıkış işlevi. Konuşma kimliklerini tek tek zaman çizelgesine bağla"
    exact={"yashka_npc":"083","ors_canli_senkron":"019","baskent_han_gecis_ve_arka_plan":"029"}
    if key in exact: return exact[key],"Eksik gerçek sesli çekim. Canlı eylemi, görüntü ve sesi aynı zaman çizelgesinde sakla"
    if key.endswith("_zafer"): return "089","Zafer, 1× eşzamanlı görüntü ve ezgi"
    return "085","Uygun sınıf/boss/hamle ile 1× gerçek savaş, görüntü ve ses eşzamanı"

def generate():
    with (HERE/"SES_ANIM_MATRISI.csv").open("w",newline="") as handle:
        out=csv.writer(handle,lineterminator="\n")
        out.writerow(["av_id","kaynak","kaynak_id","başlangıç","bitiş","kanıt_tipi","ekran_ailesi_başlangıç_id",
                      "koşu_bağlamı","tetik_ve_inceleme","lisans","durum","ham_kanıt"])
        for row in INVENTORY["av"]:
            id_,how=av_route(row)
            faction="ocak" if re.search(r"kragmir|^ocak_",row["kaynak_id"],re.I) else "sancak" if re.search(r"elentha|^sancak_",row["kaynak_id"],re.I) else "sancak|ocak"
            out.writerow([row["id"],row["dosya_adi"],row["kaynak_id"],row["baslangic_sn"],row["bitis_sn"],row["kanit_tipi"],
                f"P35-{id_}" if id_ else "",f"{faction} / TR|EN / 1×",how,
                "docs/fable/ses/SES_MANIFEST.json","BEKLIYOR",""])
    with (HERE/"KAPANIS_MATRISI.csv").open("w",newline="") as handle:
        out=csv.writer(handle,lineterminator="\n")
        out.writerow(["kimlik","başlık","yöntem","tarihsel_kanıt_yolu","aday_sha","etkin_girdi_sha256","durum","ham_kanıt"])
        for row in INVENTORY["closures"]:
            kind=CLOSURE_KIND[int(row["kaynak_id"].split("-")[1])]
            status="KAPSAM_DISI" if kind=="V42_KAPSAM_DISI" else "BEKLIYOR"
            out.writerow([row["kaynak_id"],row["baslik"],kind,row["kanit_yolu"],"","",status,""])

if __name__=="__main__":
    generate()
