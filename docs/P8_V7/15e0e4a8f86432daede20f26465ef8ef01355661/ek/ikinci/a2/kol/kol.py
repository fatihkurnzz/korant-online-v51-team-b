import sys, pathlib
root = pathlib.Path(sys.argv[1]); kol = set(sys.argv[2].split('+'))
def rep(rel, a, b):
    p = root / rel; s = p.read_text()
    assert s.count(a) == 1, (rel, a[:60], s.count(a)); p.write_text(s.replace(a, b))
if 'K01' in kol:
    rep('oyun-son/shared/hero.js', "export const OFF_KEYS = { warrior: ['atk', 'mag', 'pdmg'], priest: ['atk', 'mag', 'pdmg'], rogue: ['pdmg'] };", "export const OFF_KEYS = { warrior: ['atk'] };")
if 'K02' in kol:
    I = 'oyun-son/shared/items.js'
    rep(I, "\n    if (o.atk && itemBase(it.b)?.type === 'staff') { o.mag = Math.round(o.atk * staffMagK(it.b, X)); delete o.atk; } return o; }", " return o; }")
    rep(I, "hp: L8(80, 10), str: L8(12, 1), int: L8(10, 1), res: { rBolt", "hp: L8(80, 10), dex: L8(12, 1), mp: L8(10, 1), res: { rBolt")
    rep(I, "ed: L8(20, 10), dex: L8(6, 1), hp: L8(100, 10)", "ed: L8(20, 10), str: L8(6, 1), hp: L8(100, 10)")
    rep(I, "vit: [6, 7, 8, 9, 10, 11, 13, 16, 20, 25], str: [12, 14, 16, 18, 20, 22, 24, 26, 28, 30], rq: { str: [182", "vit: [6, 7, 8, 9, 10, 11, 13, 16, 20, 25], dex: [12, 14, 16, 18, 20, 22, 24, 26, 28, 30], rq: { str: [182")
    rep(I, "mana: [45, 70, 95, 120, 145, 170, 195, 220, 245, 270], mp: [7, 9, 10, 12, 14, 16, 18, 20, 22, 24], res:", "mana: [45, 70, 95, 120, 145, 170, 195, 220, 245, 270], str: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14], mp: [2, 3, 3, 4, 5, 6, 7, 8, 9, 10], res:")
    rep(I, "mpRec: [20], rq: { int: [46]", "mpRec: [30], rq: { int: [46]")
if 'GK303' in kol:
    B = 'oyun-son/shared/battle.js'
    rep(B, "if (this.v >= 94 && SPEED_OFF && !this.soloPvp()) ids = dropSpdOnly(ids);", "if (false) ids = dropSpdOnly(ids);")
    rep(B, "else if (this.v >= 94 && SPEED_OFF) ids = dropSpdOnly(ids);", "else if (false) ids = dropSpdOnly(ids);")
    rep('oyun-son/shared/hero.js', "(HIZ_ASKIDA ? 100 : u.spd)", "u.spd")
    rep('oyun-son/shared/items.js', "pool = (it.sv || 0) >= 2 && HIZ_ASKIDA ? SUB_KEYS", "pool = false ? SUB_KEYS")
if 'PARCALA' in kol:
    rep('test/pve/EKONOMI_65.mjs', "if(sell.length)run('sell',{type:'item.sell',ids:sell});", "if(sell.length)run('sell',{type:'item.dismantle',ids:sell});")
    rep('test/pve/b2_h1_ledger.mjs', "run('h1_workshop_sell',{type:'item.sell',ids:[item.id]});", "run('h1_workshop_sell',{type:'item.dismantle',ids:[item.id]});")
print('ok', sorted(kol))
