"""Korant Online kural hesabı (başvuru uygulaması).
Belgedeki formüllerin çalışan hâlidir. Oyun motorunun çıktısıyla karşılaştırmak için dogrula.py'yi çalıştır.
Bütün oranlar 0-1 arasıdır (0,20 = %20). Yuvarla() yarımı yukarı yuvarlar.
"""
import math

def yuvarla(x): return math.floor(x + 0.5)
def r4(x): return math.floor(x * 10000 + 0.5) / 10000

# ---------- Karakter ----------
SINIF = {
 "warrior": dict(can=440, canArt=46, atk=30, atkArt=3.2, mag=0,  magArt=0, savunma=28, savArt=2.9, kritik=.08, manaTaban=50, manaZeka=2, manaYen=.10),
 "rogue":   dict(can=260, canArt=24, atk=34, atkArt=3.6, mag=0,  magArt=0, savunma=15, savArt=1.5, kritik=.18, manaTaban=55, manaZeka=2, manaYen=.10),
 "priest":  dict(can=320, canArt=32, atk=22, atkArt=2.2, mag=28, magArt=3, savunma=20, savArt=2.0, kritik=.06, manaTaban=85, manaZeka=3, manaYen=.13),
 "mage":    dict(can=250, canArt=25, atk=10, atkArt=1.0, mag=38, magArt=4, savunma=13, savArt=1.3, kritik=.10, manaTaban=95, manaZeka=3, manaYen=.12),
}
GUC_SILAH_PAYI = 0.03156
SAGLIK_ARALIK = [(1, 20), (21, 35), (36, 50), (51, 58), (59, 65)]
SAGLIK_CAN = {
 "warrior": [(3, 7), (7, 12), (12, 17), (16, 19), (18, 22)],
 "rogue":   [(2, 5), (5, 9), (9, 13), (12, 15), (14, 18)],
 "priest":  [(2, 5), (5, 9), (9, 13), (12, 15), (14, 18)],
 "mage":    [(1.5, 4), (4, 7), (7, 10), (9, 11), (10, 13)],
}
def esya_vit_cani(sinif, sv):
    """Eşyadan gelen 1 Dayanıklılığın verdiği can."""
    en = 0
    for (a, b), (c, d) in zip(SAGLIK_ARALIK, SAGLIK_CAN[sinif]):
        if sv < a: break
        en = max(en, c + (d - c) * (min(sv, b) - a) / (b - a))
    return en or SAGLIK_CAN[sinif][0][0]

DIRENC_ADLARI = ["sword", "axe", "spear", "dagger", "bow", "mace", "staff", "fire", "ice", "bolt", "poison", "magic"]
PUANLI = {"fire", "ice", "bolt", "poison", "magic"}      # bunlar puandır: 1 puan = %0,35
def kayit_adi(k): return "r" + k[0].upper() + k[1:]

def karakter(sinif, sv, dagitilan, esya, pasif, set_bonus, silah_ap, yol=None, silah_efekti=None, basarim=None, san=None):
    """esya: işleyen bütün eşyaların toplam değerleri (tek el/sol el düzeltmeleri yapılmış). pasif: açık pasiflerin toplamı."""
    S, L = SINIF[sinif], sv - 1
    g = lambda k: esya.get(k, 0)
    m = dict(pasif)
    # eşya ve set yüzdeleri pasiflerle toplanır; "pwrPct" (yan stat Güç) hem saldırıyı hem büyüyü artırır
    for kaynak in (esya, set_bonus):
        for k, v in kaynak.items():
            for hedef in {"critDmg": ["critDmg"], "pwrPct": ["atkPct", "magPct"], "hpPct": ["hpPct"], "defPct": ["defPct"], "atkPct": ["atkPct"], "magPct": ["magPct"],
                          "ccRes": ["ccRes"], "acc": ["acc"], "steal": ["steal"], "dr": ["dr"], "healPct": ["healPct"], "critBurn": ["critBurn"]}.get(k, []):
                m[hedef] = r4(m.get(hedef, 0) + v)
    P = {k: dagitilan.get(k, 0) + g(k) for k in ("str", "vit", "dex", "int", "mp")}
    hb = lambda k: (1 + (san or {}).get(k, 0) * .02) * (1 + (basarim or {}).get(k, 0))
    can = (S["can"] + S["canArt"] * L + dagitilan.get("vit", 0) * 15 + g("vit") * esya_vit_cani(sinif, sv) + g("hp")) * (1 + m.get("hpPct", 0)) * hb("hp")
    guc = silah_ap * GUC_SILAH_PAYI if sinif == "warrior" else (3 if sinif == "priest" else 0)
    atk = (S["atk"] + S["atkArt"] * L + P["str"] * guc + (P["dex"] * 3 if sinif == "rogue" else 0) + g("atk")) * (1 + m.get("atkPct", 0)) * hb("atk")
    mag = (S["mag"] + S["magArt"] * L + (P["mp"] * 3 if sinif == "mage" else 0) + (P["int"] * 2 if sinif == "priest" else 0) + g("mag")) * (1 + m.get("magPct", 0)) * hb("atk")
    sav = (S["savunma"] + S["savArt"] * L + P["vit"] * .3 + g("def")) * (1 + m.get("defPct", 0)) * hb("def")
    kendi_mana = yuvarla(S["manaTaban"] * (1 + .045 * L) + (dagitilan.get("int", 0) + g("int")) * S["manaZeka"])
    mana = max(math.ceil(kendi_mana * .5), kendi_mana + g("mana"))
    direnc = {}
    for k in DIRENC_ADLARI:
        v = g(kayit_adi(k)) * (.35 if k in PUANLI else 1) + (m.get("elRes", 0) if k in ("fire", "ice", "bolt") else m.get("wcRes", 0))
        if v > 0: direnc[k] = r4(min(.40, v))
    o = dict(maxHp=yuvarla(can), atk=yuvarla(atk), mag=yuvarla(mag), **{"def": yuvarla(sav)},
             fire=yuvarla(g("fire") + (g("elx") if yol != "boran" else 0)), bolt=yuvarla(g("bolt") + (g("elx") if yol == "boran" else 0)),
             crit=S["kritik"] + (P["dex"] * .0005 if sinif == "rogue" else 0) + g("crit") + m.get("crit", 0), critDmg=1.5 + m.get("critDmg", 0),
             pen=r4(min(.5, g("pen") + m.get("pen", 0))), res=direnc, maxMp=mana, mpr=max(1, yuvarla(mana * S["manaYen"])),
             dr=min(.5, m.get("dr", 0)), steal=m.get("steal", 0), healPct=m.get("healPct", 0), debuffAcc=m.get("debuffAcc", 0), acc=m.get("acc", 0), ccAcc=m.get("ccAcc", 0),
             ccRes=m.get("ccRes", 0), critBurn=m.get("critBurn", 0), elPct=m.get("elPct", 0))
    o["pdmg"] = g("pdmg"); o["wfx"] = silah_efekti or ("poison" if g("pdmg") else None)
    o["mpRec"] = r4(min(.1, g("mpRec"))); o["dodge"] = r4(g("dodge") + m.get("dodge", 0)); o["rep"] = r4(g("rep"))
    return o

def esya_topla(sinif, esyalar, tasima_sarti_tutan=lambda e: True):
    """Kuşanılan eşyaların toplamı. Her eşya: {yuva, toplam:{...}, tur: weapon/armor/jewel, el: 0/1/2}."""
    top, etkin = {}, [e for e in esyalar if tasima_sarti_tutan(e)]
    sag = next((e for e in etkin if e["yuva"] == "wr"), None); sol = next((e for e in etkin if e["yuva"] == "wl"), None)
    tek = bool(sag and sag["tur"] == "weapon" and sag["el"] == 1 and not sol)
    ap = 0
    for e in etkin:
        s = dict(e["toplam"])
        if e["tur"] == "weapon": ap += s.get("atk", 0) * (.5 if e["yuva"] == "wl" else 1)
        if tek and e["yuva"] == "wr":
            for k in ("atk", "mag"):
                if s.get(k): s[k] = yuvarla(s[k] * 1.5)
        if e["yuva"] == "wl" and e["tur"] == "weapon":
            for k in ({"warrior": ("atk", "mag", "pdmg"), "priest": ("atk", "mag", "pdmg"), "rogue": ("pdmg",)}.get(sinif, ())):
                if s.get(k): s[k] = yuvarla(s[k] * .5)
        for k, v in s.items(): top[k] = top.get(k, 0) + v
    return top, ap

def mana_bedeli(yetenek, sv, azami_mana):
    if yetenek.get("mpPct"): return max(1, math.ceil(azami_mana * yetenek["mpPct"]))
    t = yetenek["manaTemel"]
    return max(1, yuvarla(t * (1 + .045 * (sv - 1)))) if t > 0 else 0

# ---------- Savaş ----------
ELEMENT_AGACI = {"ates": "fire", "yildirim": "bolt"}                    # büyünün element gücünü kullanan ağaçlar
VURUS_ELEMENTI = {"ates": "fire", "yildirim": "bolt", "buz": "ice"}      # element yazmayan vuruşun zayıflık elementi
EFEKT_ELEMENTI = {"flame": "fire", "glacier": "ice", "lightning": "bolt"}  # silah efektinin elementi (zehrin elementi yok)
IYI = {"atkUp", "armorUp", "defUp", "spdUp", "critUp", "regen", "shield", "taunt", "guard", "hpUp", "apUp", "strUp", "resUp", "invis", "fireRes", "boltRes", "see", "ward"}
KILIT = {"stun", "freeze"}

def var(b, s): return any(x["s"] == s for x in b["st"])
def deger(b, s, olagan):
    x = next((x for x in b["st"] if x["s"] == s), None)
    return (x["v"] or olagan) if x else 0
def direnc_orani(p): return min(100, max(0, p) * 35 / 100) / 100
def direnc_ekle(kesinti, hedef, el):
    p = deger(hedef, {"fire": "fireRes", "bolt": "boltRes"}.get(el, "-"), 0)
    return 1 - (1 - kesinti) * (1 - direnc_orani(p)) if p > 0 else kesinti
def saldiri_carpani(b): return (1.3 if var(b, "atkUp") else 1) * (.7 if var(b, "atkDown") else 1)
def fiziksel_carpan(b): return (1 + deger(b, "apUp", .2)) * (1 - deger(b, "weakP", .2))

def guc_hesapla(k, yet, sc):
    """Yeteneğin çarpanından önceki güç."""
    if sc == "mag":
        el = ELEMENT_AGACI.get(yet.get("tree"))
        return ((.8 * k["mag"] + k.get(el, 0)) if el else k["mag"]) * saldiri_carpani(k)
    return (k["atk"] + deger(k, "strUp", 0)) * saldiri_carpani(k) * fiziksel_carpan(k)

def vurus(k, h, guc, f, buyu, agac, zar, rakip=True):
    """Tek vuruş: (hasar, kalkanın emdiği, cana giden, silah efektinin ek hasarı, kritik mi). zar(): 0-1 arası rastgele sayı.
    Fiziksel (büyü değil ve element yazmıyor) vuruşta önce kaçınma denenir: şans = hedefin kaçınması - vuranın isabeti. Kaçarsa None döner."""
    if rakip and not buyu and not f.get("el"):
        kacma = (h.get("dodge") or 0) - k["mods"].get("acc", 0)
        if kacma >= 1e-9 and zar() < kacma: return None          # şans kalmadıysa zar atılmaz
    # savunma
    sagla = deger(h, "defUp", .4) if not buyu else 0
    carp = (1 + sagla) * (.7 if var(h, "defDown") else 1)
    sav = (h["def"] + (0 if buyu else deger(h, "armorUp", 0))) * carp
    if buyu and k.get("cls") == "mage": sav *= 1 - .8
    sav *= (1 - f.get("pierce", 0)) * (1 - min(.5, k.get("pen", 0)))
    kritik = zar() < k["crit"] + f.get("crit", 0) + (.25 if var(k, "critUp") else 0)
    K = 120 + 3 * (k["lvl"] - 1)
    d = guc * f["m"] * K / (K + sav) * (.95 + zar() * .1)
    if kritik: d *= k["critDmg"]
    if f.get("exec") and h["hp"] / h["maxHp"] < f["exec"]["below"]: d *= 1 + f["exec"]["bonus"]
    if var(h, "mark"): d *= 1.2
    yaratik = not h.get("cls")
    el = f.get("el") or ((VURUS_ELEMENTI.get(agac) or (None if buyu else EFEKT_ELEMENTI.get(k.get("wfx")))) if yaratik else None)
    if el and h.get("weak") == el: d *= 1.25
    if f.get("el") and k["mods"].get("elPct"): d *= 1 + k["mods"]["elPct"]
    if f.get("el") in ("fire", "bolt") and var(h, "resUp"): d *= 1 - deger(h, "resUp", .2)
    R = h.get("res") or {}
    kes = min(.40, R.get(k.get("wt"), 0) + (R.get(f["el"], 0) if f.get("el") else 0) + (R.get("magic", 0) if buyu else 0))
    kes = direnc_ekle(kes, h, f.get("el"))
    if kes > 0: d *= 1 - kes * (1 - k["mods"].get("cutIgnore", 0))
    d = max(1, yuvarla(d * (1 - h["mods"].get("dr", 0))))
    emilen, kal = 0, next((x for x in h["st"] if x["s"] == "shield"), None)
    if kal:
        emilen = min(kal["v"], d); kal["v"] -= emilen
        if kal["v"] <= 0: h["st"].remove(kal)
    can = min(h["hp"], d - emilen); h["hp"] -= can
    ek = 0
    if can > 0 and h["hp"] > 0 and k.get("wfx"):
        e = EFEKT_ELEMENTI.get(k["wfx"], k["wfx"])
        rs = direnc_ekle(min(.40, R.get(e, 0)), h, EFEKT_ELEMENTI.get(k["wfx"]))
        ek = min(h["hp"], max(1, yuvarla((can * .01 + (k.get("pdmg") or 0)) * (1 - rs)))); h["hp"] -= ek
    return d, emilen, can, ek, kritik

def durum_sansi(k, h, yet, f):
    """Durumun tutma şansı (1 ve üstü: kesin)."""
    c = f["c"]; el = ELEMENT_AGACI.get(yet.get("tree"))
    if f["s"] not in IYI: c += k["mods"].get("debuffAcc", 0)
    if "pvpc" in f and h.get("cls"): c = f["pvpc"]
    if f["s"] == "stun" and el == "bolt" and k["mag"] > 0: c += min(.1, .3 * k.get("bolt", 0) / k["mag"]) + k.get("lock", 0)
    if f["s"] in KILIT: c = (c + k["mods"].get("ccAcc", 0)) * (1 - h.get("ccRes", 0))
    simsek = any(x.get("el") == "bolt" for x in yet["fx"])
    if f["s"] == "stun" and var(h, "resUp") and simsek: c *= .75
    if f["s"] == "stun" and (simsek or el == "bolt"):
        c *= 1 - direnc_orani(deger(h, "boltRes", 0))
        if h.get("cls"): c *= 1 - (h.get("res") or {}).get("bolt", 0)
    return c

def durum_degeri(k, h, yet, f, guc, grup_savasi, alici_sayisi):
    s, el = f["s"], ELEMENT_AGACI.get(yet.get("tree")); m = k["mods"]
    v = 0
    if s == "burn": v = max(1, yuvarla(guc * .35 * (1 + m.get("burnPct", 0)) * (1 + k.get("fire", 0) / k["mag"] if el == "fire" and k["mag"] > 0 else 1)))
    elif s == "poison": v = max(1, yuvarla(guc * .25 * (1 + m.get("dotPct", 0))))
    elif s == "bleed": v = max(1, yuvarla(guc * .30 * (1 + m.get("dotPct", 0))))
    elif s == "regen": v = yuvarla(k["mag"] * .4 + h["maxHp"] * .04)
    elif s in ("hpUp", "hpDown"): v = f.get("p") or .2
    if "p" in f: v = f["p"]
    if s == "strUp" and h.get("wap") is not None: v = r4(v * h["wap"] * GUC_SILAH_PAYI)
    if s == "mpDown": v = r4((v or 30) * h["mpk"]) if h.get("mpk") else (v or 30)
    if grup_savasi and yet.get("tree") == "kutsama" and s in ("armorUp", "hpUp") and alici_sayisi > 1:
        p = min(1, .8 / alici_sayisi); v = yuvarla(v * p) if v >= 1 else v * p
    return v

def durum_koy(h, s, t, v, taze):
    if s == "defDown": h["st"] = [x for x in h["st"] if x["s"] != "armorUp"]
    e = next((x for x in h["st"] if x["s"] == s), None)
    if e: e["t"] = max(e["t"], t); e["v"] = max(e["v"], v); e["fresh"] = taze
    else: h["st"].append(dict(s=s, t=t, v=v, fresh=taze))

def sifa_miktari(k, h, f):
    ham = (f.get("m", 0) * k["mag"] + f.get("pct", 0) * h["maxHp"] + f.get("flat", 0)) * (1 + k["mods"].get("healPct", 0)) * (.5 if var(h, "rot") else 1)
    return min(h["maxHp"] - h["hp"], yuvarla(ham))

def yetenek_kullan(k, yet, secilen, takim, rakipler, zar, grup_savasi=False):
    """Bir yeteneği uygular; birimleri yerinde değiştirir, olan biteni sırayla döndürür.
    k ve öbürleri: {cls, lvl, hp, maxHp, atk, mag, def, fire, bolt, crit, critDmg, pen, mods, res, weak, wt, wfx, pdmg, st:[...], alive}."""
    olay, asil_mag, degdi, kacti = [], k["mag"], set(), set()
    k["mag"] = max(0, asil_mag - deger(k, "mpDown", 30))          # Büyü Kırığı bu hamlenin tamamında geçerli
    yasayan = lambda l: [x for x in l if x["alive"]]
    hedefler = {"enemy": [secilen], "ally": [secilen], "dead": [secilen], "enemies": yasayan(rakipler), "allies": yasayan(takim), "self": [k], "random": []}[yet["target"]]
    if yet["target"] == "enemies" and yet.get("share") and len(hedefler) > 1:
        havuz, hedefler, n = list(hedefler), [], max(1, math.ceil(len(hedefler) * yet["share"]))
        while len(hedefler) < n: hedefler.append(havuz.pop(int(zar() * len(havuz))))
    if yet["target"] == "enemies" and yet.get("pick") and len(hedefler) > 1:
        havuz, hedefler, n = list(hedefler), [], min(yet["pick"], len(hedefler))
        while len(hedefler) < n: hedefler.append(havuz.pop(int(zar() * len(havuz))))
    vurulan = list(hedefler)
    for f in yet["fx"]:
        sc = f.get("sc") or yet["sc"]; buyu = sc == "mag"; guc = guc_hesapla(k, yet, sc)
        grup = {"self": [k], "allies": yasayan(takim), "foes": yasayan(rakipler)}.get(f.get("to"), vurulan)
        if f["k"] == "dmg":
            def vur(h):
                rakip = not any(h is x for x in takim)
                v = vurus(k, h, guc, f, buyu, yet.get("tree"), zar, rakip)
                if v is None: kacti.add(id(h)); olay.append(("kacti", h)); return
                degdi.add(id(h))
                d, em, can, ek, kr = v; olay.append(("hasar", h, d, em, kr))
                cal = f.get("steal", 0) + k["mods"].get("steal", 0)
                if cal > 0 and can > 0:
                    a = min(k["maxHp"] - k["hp"], yuvarla(can * cal * (.5 if var(k, "rot") else 1)))
                    if a > 0: k["hp"] += a; olay.append(("sifa", k, a))
                if rakip and h.get("rep") and not buyu and not f.get("el") and can > 0:
                    y = min(k["hp"] - 1, yuvarla(can * h["rep"]))
                    if y >= 1: k["hp"] -= y; olay.append(("yansima", k, y))
                if kr and h["hp"] + ek > 0 and k["mods"].get("critBurn", 0) > 0 and zar() < k["mods"]["critBurn"]:
                    durum_koy(h, "burn", 2, max(1, yuvarla(guc * .35 * (1 + k["mods"].get("burnPct", 0)))), False); olay.append(("durum", h, "burn"))
                if ek: olay.append(("ek", h, ek))
                if h["hp"] <= 0: h["alive"] = False; h["st"] = []       # ölenin bütün durumları silinir
            if yet["target"] == "random":
                for _ in range(f.get("hits", 1)):
                    r = yasayan(rakipler)
                    if not r: break
                    h = r[int(zar() * len(r))]
                    if h not in vurulan: vurulan.append(h)
                    vur(h)
            else:
                for h in hedefler:
                    for _ in range(f.get("hits", 1)):
                        if h["alive"]: vur(h)
        elif f["k"] == "st":
            n = len([x for x in grup if x["alive"]])
            for h in grup:
                if not h["alive"]: continue
                if f["s"] not in IYI and id(h) in kacti and id(h) not in degdi: continue   # bütün vuruşlardan kaçan, vuruşun taşıdığı zararlı etkiyi de almaz
                c = durum_sansi(k, h, yet, f)
                if c < 1 and zar() >= c: olay.append(("direndi", h, f["s"])); continue
                w = next((x for x in h["st"] if x["s"] == "ward"), None)
                if f["s"] not in IYI and w: h["st"].remove(w); olay.append(("savusturdu", h, f["s"])); continue
                durum_koy(h, f["s"], f["t"], durum_degeri(k, h, yet, f, guc, grup_savasi, n), h is k); olay.append(("durum", h, f["s"]))
        elif f["k"] == "heal":
            for h in grup:
                if h["alive"]: a = sifa_miktari(k, h, f); h["hp"] += a; olay.append(("sifa", h, a))
        elif f["k"] == "shield":
            v = yuvarla((k["mag"] * f["m"] if f.get("m") else k["maxHp"] * f["pctSelf"]) * (1 + k["mods"].get("shieldPct", 0)))
            for h in grup:
                if h["alive"]: durum_koy(h, "shield", f["t"], v, h is k); olay.append(("durum", h, "shield"))
        elif f["k"] == "cleanse":
            for h in grup: h["st"] = [x for x in h["st"] if x["s"] in IYI]
        elif f["k"] == "purge":
            for h in grup: h["st"] = [x for x in h["st"] if x["s"] not in f["s"]]
        elif f["k"] == "strip":
            for h in grup:
                iyi = [x for x in h["st"] if x["s"] in IYI and x["t"] < 90]; iyi.sort(key=lambda x: x["s"] != "ward")
                sok = [id(x) for x in iyi[:f["n"]]]; h["st"] = [x for x in h["st"] if id(x) not in sok]
        elif f["k"] == "mpBurn":
            for h in grup:
                if h["alive"] and h.get("maxMp"): n = min(h["mp"], f["n"]); h["mp"] -= n; olay.append(("mana", h, n))
        elif f["k"] == "revive":
            for h in hedefler:
                if h["alive"]: continue
                h.update(alive=True, hp=max(1, yuvarla(h["maxHp"] * f["pct"])), st=[], tm=0)
                if f.get("mp"): h["mp"] = math.floor(h["maxMp"] * f["mp"] + .5)
                olay.append(("dirildi", h, h["hp"], h.get("mp")))
    k["mag"] = asil_mag
    return olay
