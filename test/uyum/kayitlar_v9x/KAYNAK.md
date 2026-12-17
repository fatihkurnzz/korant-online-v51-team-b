# v91–v93 kayıt fikstürleri

`kayit_uret.mjs` ile, her motor sürümünün **son** commit'inden (bir sonraki sürüm artışından hemen önceki durum) üretildi; N=4, OFF=910000.

| Dosya | Motor | Kaynak commit |
|---|---|---|
| v91.json.gz | 91 | `bddae7a4~1` |
| v92.json.gz | 92 | `10be0432~1` |
| v93.json.gz | 93 | `1d2f54d3~1` |

Tam SHA her dosyanın `kaynak` alanındadır.

Neden sürüm sonu: v91–v93 boyunca Meydan tablosu (ve v92 içinde K13 kodu) motor sürümü artırılmadan değişti. Bir sürümün ilk
commit'inden alınan kayıt, aynı sürümün sonraki commit'leriyle bile birebir oynamaz; tek tutarlı referans sürümün son hâlidir.
İlk fikstürler sürüm başı commit'lerinden üretilmişti (45/768 arena sapması; `docs/fable/kanit/v7/replay_v9x_ilk.json`).
Güncel motor v91/v92 düellolarında `shared/meydan-denge-eski.js` tablosunu, v93'te güncel tabloyu kullanır.
Sürüm başı ara durumlarının (ör. `bddae7a4` v92) birebir tekrarı sağlanmaz; o durumlar yayımlanmadı.
