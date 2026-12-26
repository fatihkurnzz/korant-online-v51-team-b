# Kullanım: python3 dogrulama/dogrula.py
# korant_hesap.py'nin sonucunu oyunun kendi motorundan alınmış örneklerle karşılaştırır.
import json, os
from korant_hesap import *

B = os.path.dirname(os.path.abspath(__file__))
oku = lambda *p: json.load(open(os.path.join(B, *p), encoding="utf-8"))
ESYA = {x["kimlik"]: x for x in oku("..", "veri", "esyalar.json")}


def paket_yetenek(y):
    """veri/yetenekler.json kaydını hesap işlevlerinin beklediği alanlara çevirir."""
    fx = []
    for f in y["etkiler"]:
        f = dict(f)
        if "gucTuru" in f: f["sc"] = f.pop("gucTuru")
        fx.append(f)
    s = {"id": y["kimlik"], "cls": y["sinif"], "tree": y["agac"], "type": {"etkin": "active", "pasif": "passive", "temel saldırı": "basic"}[y["tur"]],
         "cd": y["bekleme"], "target": y["hedef"], "sc": y["gucTuru"], "fx": fx, "manaTemel": y["manaTemel"]}
    for a, b in (("manaBedeliAzamiManaOrani", "mpPct"), ("rastgeleDusmanSayisi", "pick"), ("dusmanPayi", "share")):
        if a in y: s[b] = y[a]
    return {k: v for k, v in s.items() if v is not None}


YET = {y["kimlik"]: paket_yetenek(y) for d in ("yetenekler", "yaratik_yetenekleri") for y in oku("..", "veri", d + ".json")}


def birim(u, durumlar, can, azami, **e):
    u = dict(u); u.setdefault("mods", {}); u["st"] = [dict(x) for x in durumlar]
    u.update(hp=can, maxHp=azami, alive=True, **e); return u


def hamleler():
    fark = 0; H = oku("hamle_ornekleri.json")
    for c in H:
        S = YET[c["id"]]; o = c["once"]
        k = birim(o["kim"], o["kst"], 1, o["kim"]["maxHp"], mp=10**6, maxMp=10**6)
        h = birim(o["hedef"], o["tst"], 9000000, 10000000, mp=o["hedef"].get("maxMp", 0))
        y = birim(o["yoldas"], [], 1, o["yoldas"]["maxHp"], mp=o["yoldas"].get("maxMp", 0))
        h2 = birim(o["hedef"], [], c["thp"], c["thp"], mp=o["hedef"].get("maxMp", 0))
        if S["target"] == "dead": y.update(alive=False, hp=0, st=[])
        sec = {"enemy": h, "ally": y, "dead": y}.get(S["target"])
        olay = yetenek_kullan(k, S, sec, [k, y], [h, h2], lambda: c["zar"], c["grup"])
        kid, yid, tid = c["idler"]; ad = {id(k): kid, id(y): yid, id(h): tid}
        cev = {"hasar": "d", "ek": "e", "sifa": "s", "yansima": "y", "direndi": "r", "kacti": "k", "durum": "st", "dirildi": "dir", "mana": "m"}
        a = [(ad[id(e[1])], cev[e[0]]) + tuple(e[2:4 if e[0] == "hasar" else 3]) for e in olay if e[0] in cev and id(e[1]) in ad]
        b = []
        for x in c["olay"]:
            i = x["u"]
            if i not in (kid, yid, tid): continue
            if x["k"] == "dmg": b.append((i, "y", x["amt"]) if x.get("rep") else (i, "e", x["amt"]) if x.get("efx") else (i, "d", x["amt"], x["abs"]))
            elif x["k"] == "heal": b.append((i, "s", x["amt"]))
            elif x["k"] == "resist": b.append((i, "r", x["s"]))
            elif x["k"] == "ward" and x["s"] == "dodge": b.append((i, "k"))
            elif x["k"] == "st": b.append((i, "st", x["s"]))
            elif x["k"] == "revive": b.append((i, "dir", x["hp"]))
            elif x["k"] == "mpBurn": b.append((i, "m", x["n"]))
        st = lambda l: sorted((x["s"], x["t"], round(x["v"], 4), bool(x.get("fresh"))) for x in l)
        if a != b or st(k["st"]) != st(c["kst2"]) or st(h["st"]) != st(c["tst2"]) or st(y["st"]) != st(c["yst2"]):
            fark += 1
            if fark < 6: print("FARK", c["id"], "\n  hesap", a, "\n  oyun ", b)
    print(len(H), "hamle,", fark, "fark"); return fark


NIT = ("str", "vit", "dex", "int", "mp")
TABAN = dict(warrior=(65, 65, 60, 50, 50), rogue=(60, 60, 70, 50, 50), priest=(60, 60, 55, 65, 55), mage=(50, 55, 60, 60, 70))


def karakterler():
    fark = 0; K = oku("karakter_ornekleri.json")
    for x in K:
        es = []
        for e in x["esya"]:
            E = ESYA[e["b"]]
            r = [r for r in E["satirlar"] if r["derece"] == ("Standart", "Nadir", "Eşsiz")[e["g"]] and r["arti"] == e["p"] and r["suVerilmis"] == bool(e.get("r"))][0]
            t = dict(r["degerler"])                                   # ana değer paketin eşya tablosundan
            for y in e["yan"]: t[y["k"]] = round(t.get(y["k"], 0) + y["v"], 6)   # yan statlar örnekten
            es.append(dict(yuva=e["yuva"], toplam=t, tur={"silahlar": "weapon", "kalkanlar": "shield", "zirhlar": "armor", "takilar": "jewel"}[E["grup"]], el=E["el"], rq=r.get("sart"), b=e["b"]))
        top = {k: TABAN[x["sinif"]][i] + x["dagitilan"].get(k, 0) + sum(e["toplam"].get(k, 0) for e in es if not e["rq"]) for i, k in enumerate(NIT)}
        t, ap = esya_topla(x["sinif"], es, lambda e: not e["rq"] or all(top[k] >= v for k, v in e["rq"].items()))
        so = x["sonuc"]
        r = karakter(x["sinif"], x["sv"], x["dagitilan"], t, x["pasif"], x["set"], ap, x.get("yol"), so.get("wfx") if so.get("wfx") != "poison" else None, x["basarim"])
        d = [(k, r.get(k), so.get(k)) for k in ("maxHp", "atk", "mag", "def", "fire", "bolt", "crit", "critDmg", "pen", "maxMp", "mpr", "pdmg", "mpRec", "dodge", "rep", "ccRes") if abs((r.get(k) or 0) - (so.get(k) or 0)) > 1e-6]
        if r["res"] != so.get("res"): d.append(("direnç", r["res"], so.get("res")))
        d += [(k, r[k], so["mods"].get(k)) for k in ("dr", "steal", "healPct", "debuffAcc", "acc", "ccAcc", "critBurn", "elPct") if abs((r[k] or 0) - (so["mods"].get(k) or 0)) > 1e-6]
        d += [(yi, mana_bedeli(YET[yi], x["sv"], so["maxMp"]), m) for yi, m in x["mpc"].items() if yi in YET and mana_bedeli(YET[yi], x["sv"], so["maxMp"]) != m]
        if d:
            fark += 1
            if fark < 6: print("FARK", x["sinif"], x["sv"], d[:5])
    print(len(K), "karakter,", fark, "fark"); return fark


def savas_akisi():
    """Üç örnek savaşı baştan sona izler; sıra, tur başı manası, tur hasarı, kilit, bekleme, bedel ve durum sürelerini
    kendi sayar (belge 2.1 - 2.4) ve oyunun her hamleden önceki kaydıyla karşılaştırır. Hasar sayıları kayıttan alınır;
    onlar hamleler() içinde ayrıca sınanır."""
    fark = say = 0
    for sv in oku("ornek_savaslar.json"):
        U, bek, st, can, mana, sayac = {}, {}, {}, {}, {}, {}

        def bak(ad, hesap, oyun):
            nonlocal fark, say
            say += 1
            if hesap != oyun:
                fark += 1
                if fark < 9: print("FARK", sv["takim"], ad, "| hesap", hesap, "| oyun", oyun)

        def ekle(b, ilk):
            i = b["id"]; U[i] = b; bek[i] = {}; st[i] = []; can[i] = b["maxHp"]; mana[i] = b.get("maxMp") or 0; sayac[i] = ilk

        for b in sv["baslangic"]: ekle(b, b["tm"])
        # Sonraki dalgaların başlangıç sayacı kayıtta yoktur; ilk görüldükleri andaki sayaçtan geriye sayılır.
        bekleyen, artis, oynama = {}, {}, {}
        yeni = {b["id"]: b for h in sv["hamleler"] for b in h.get("yeniBirimler", [])}
        oynayan = None

        def tur_sonu():
            nonlocal oynayan
            if oynayan is None: return
            for x in st[oynayan]:
                if x["s"] == "blind": continue
                if x["fresh"]: x["fresh"] = False
                else: x["t"] -= 1
            st[oynayan] = [x for x in st[oynayan] if x["t"] > 0]; oynayan = None

        def sirala(gercek):
            """Sıradaki birimi bulur. Sayacı henüz bilinmeyen birim varsa yalnız sayım yapılır."""
            canli = lambda: [i for i in U if can[i] > 0]
            if bekleyen:                                  # bilinmeyen var: bilinenlerle kaç kez +100 verildiğini bul
                bilinen = [i for i in canli() if i not in bekleyen]
                if gercek in bekleyen: oynama[gercek] += 1; return None
                while not sayac[gercek] >= 1000:
                    for i in bilinen: sayac[i] += 100
                    for i in bekleyen: artis[i] += 1
                sayac[gercek] -= 1000; return None
            while not any(sayac[i] >= 1000 for i in canli()):
                for i in canli(): sayac[i] += 100
            b = max(canli(), key=lambda i: (sayac[i], -i)); sayac[b] -= 1000; return b

        for h in [None] + sv["hamleler"] + ["son"]:
            kayit = sv["son"] if h == "son" else h["once"] if h else []
            for o in kayit:
                i = o["id"]
                if i not in U: continue
                bak(f"{i} yaşıyor", can[i] > 0, o["hayatta"])
                if i in bekleyen: sayac[i] = o["tm"]; del bekleyen[i]
                elif o["hayatta"]: bak(f"{i} sıra sayacı", sayac[i], o["tm"])
                if o["hayatta"]:
                    bak(f"{i} can", can[i], o["hp"])
                    if U[i].get("maxMp"): bak(f"{i} mana", mana[i], o["mp"])
                    bak(f"{i} durum süreleri", sorted((x["s"], x["t"]) for x in st[i]), sorted((x["s"], x["t"]) for x in o["st"]))
                    for x in st[i]: x["v"] = next((y["v"] for y in o["st"] if y["s"] == x["s"]), x["v"])
            if h == "son": break
            if h: bak("hamle sırası", oynayan, h["oynayan"])
            for e in (h["olaylar"] if h else sv["giris"]):
                if e["t"] == "wave":
                    for i in e["ids"]:
                        if i not in U: ekle(yeni[i], 0); bekleyen[i] = True; artis[i] = oynama[i] = 0
                elif e["t"] == "turn":
                    tur_sonu(); i = e["u"]; b = sirala(i)
                    if b is not None: bak("sıradaki birim", b, i)
                    oynayan = i; bek[i] = {k: v - 1 for k, v in bek[i].items() if v > 1}
                    if U[i].get("maxMp"): mana[i] = min(U[i]["maxMp"], mana[i] + U[i]["mpr"]); bak("tur başı manası", mana[i], e["mp"])
                    gelen = [x["s"] for x in e["ticks"]]
                    bak("tur başı etkileri", [x["s"] for x in st[i] if x["s"] in ("burn", "poison", "bleed") or x["s"] == "regen" and can[i] < U[i]["maxHp"]][:len(gelen) or None], gelen)
                    for x in e["ticks"]: can[i] = x["hp"]
                    kilit = any(x["s"] in ("stun", "freeze") for x in st[i])
                    if can[i] <= 0: st[i] = []; oynayan = None
                    else: bak("kilitli birim oynamaz", kilit, bool(e.get("skip")))
                elif e["t"] == "skill":
                    i = e["u"]; S = YET[e["skill"]]
                    bak("kullanılan yetenek hazır", bek[i].get(S["id"], 0), 0); bek[i][S["id"]] = S["cd"]
                    if U[i].get("maxMp"): mana[i] -= mana_bedeli(S, U[i]["lvl"], U[i]["maxMp"])
                    for f in e["fx"]:
                        j = f["u"]
                        # Vurulan hasardan mana (belge 2.6, adım 11): silah efektinin ek hasarı saymaz.
                        dusen = can[j] - f["hp"] if f["k"] == "dmg" and not f.get("efx") else 0
                        if dusen > 0 and U[i].get("mpRec") and U[i].get("maxMp"): mana[i] = min(U[i]["maxMp"], mana[i] + max(1, yuvarla(dusen * U[i]["mpRec"])))
                        if "hp" in f: can[j] = f["hp"]
                        if f["k"] == "revive": sayac[j] = 0; st[j] = []; mana[j] = f["mp"]; bak("diriltme", (f["hp"], f["mp"]), (yuvarla(U[j]["maxHp"] * .6), yuvarla(U[j]["maxMp"] * .6)))
                        if f["k"] == "st":
                            g = next((x for x in st[j] if x["s"] == f["s"]), None)
                            if g: g["t"] = max(g["t"], f["t"]); g["fresh"] = g["fresh"] or j == i
                            else: st[j].append(dict(s=f["s"], t=f["t"], v=0, fresh=j == i))
                        if f.get("killed"): st[j] = []
                    if U[i].get("maxMp"): bak("bedel ve geri dönüşten sonra mana", mana[i], e["mp"])
    print(say, "savaş akışı denetimi,", fark, "fark"); return fark


if __name__ == "__main__":
    n = karakterler() + hamleler() + savas_akisi()
    print("SONUÇ: hesap oyunun motoruyla aynı" if n == 0 else "SONUÇ: fark var"); raise SystemExit(n != 0)
