# V7 F04 · 65/180/365 gün defteri (Ö5) · kaynak `9709beb7` (ürün kodu `486167e0` ile aynı)

Komutlar (`xp_r23/defter` ile aynı): `python3 test/pve/b2_h1_ledger_run.py <çıktı> havuz.json --prepare-humans`, aynı komut `--jobs 4`,
`python3 test/pve/b2_h1_ledger_ozet.py <çıktı>`. Koşu: 12 profil + 16 Normal rota, hepsi rc 0 (`defter.log`, ham `ham.tar.gz`).

## Hüküm: Ö5 kayıtlı araçla **GEÇMEDİ (özet ön koşulda durdu)** — açık madde
Resmî özet aracı `low` senaryosunun ön koşulunda durur (`ozet.err`): "düşük katılımlı (40 nüfus, başka katılımcı yok) oyuncu Dünya Baskını'nın
ilk barajını tek başına aşamaz". Güncel adayda bu artık doğru değil. Araç ve beklenen sonuç **değiştirilmedi**.

Neden: yalnız oyuncunun haftalık Baskın hasarı R23 kaydına göre arttı (kademe 0/1/3 ortalama +%11/+%14/+%28, kademe 2 −%2; en yüksek
851–985 bin → 915 bin–1,107 milyon). İlk baraj 3,2 milyon hedefin %33'ü = 1,056 milyon; Bronz ve Platin profili bazı haftalarda aşıyor.
Kaynak V7 F03 savaş düzeltmeleridir (K-01, K-02, GK3-03 Hız; hangisinin ne kadar katkı verdiği ayrıştırılmadı).

Oyuncu etkisi: düşük profil 365 günde posta ile Bronz +4, Platin +18 Köz alır (Normal ve Gümüş 0). Kimse zarar görmez; modelin "tek başına
baraj yok" varsayımı aşılır. Baskın hedefi (`BASKIN.perPlayer`, `minPop`) değiştirilmedi: ürün kuralı olarak "tek oyuncu baraj aşamaz" hiçbir
belgede yok, ayar dengesi V7 kapsamında ayrı karar ister.

## Teşhis (kabul sayılmaz)
`ozet_tani.diff` yalnız bu iki ön koşul satırını gevşetir (Nöbet koşulu korunur). Teşhis kopyasıyla (`defter_ozet_tani.json`):
`complete = true`, `gate3 = true`, `normal_route.gate = true` (16/16 rota Akın'dan Köz aldı), sıfır Köz alan hücre 0.
Avcı derin rota +1 Usta ödülü kapıları bozmadığı için korunur (ON_KAYIT §4).

| Profil | Kademe | +7 ilk gün (R23 → şimdi) | 365 günde Baskın postası Köz |
|---|---|---|---|
| düşük | Normal | 41 → 40 | 0 |
| düşük | Bronz | 39 | 4 |
| düşük | Gümüş | 33 | 0 |
| düşük | Platin | 30 | 18 |
| orta | hepsi | 30–40 | 124–129 |
| yüksek | hepsi | 30–40 | 364 |

Sınıf: açık geliştirici ölçümü; bağımsız kabul değildir.
