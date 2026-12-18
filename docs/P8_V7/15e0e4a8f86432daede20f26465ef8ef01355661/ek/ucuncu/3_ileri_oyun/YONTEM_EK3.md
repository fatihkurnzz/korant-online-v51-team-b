# İş 3 · devam koşusu 2 (EK-3) — koşudan ÖNCE kayıt

Kayıt anı: 2026-12-18 ~22:55 UTC, devam2 koşusu başlamadan önce.

## Neden
Devam koşusu 1 (`devam.mjs`, elle karar politikası) S12'yi Yaman 14/100 → 39/100 taşıdı; Yaman 2-15 (Kertenkele Yüzbaşı, boss)
11 gün üst üste kaybedildi ve koşu `durgun` bitti. Teşhis (yalnız taze kopyalarda, ilerleme değil, `yaman.mjs`):

| Plan (aynı kayıt `k12/kayit_003_son.json`) | Politika | Kazanma |
|---|---|---|
| hiçbir değişiklik | OTO, N=40 | `y215_oto.json` |
| hiçbir değişiklik | elle K=8, N=10 | 1/10 |
| hiçbir değişiklik | elle K=16, N=6 | 1/6 |
| Kaba dereceli 3 eşyayı Örs'te +10'a dek bas | elle K=8, N=10 | 1/10 |
| Ahır: Kül Ejderi aç+kuşan; Han: Demir Kalkan Birası | elle K=8, N=10 | 9/10 |
| Ahır: Demir Yaban Domuzu; Han: Demir Kalkan Birası | elle K=8, N=10 | 8/10 |
| Ahır: Kül Ejderi; Han: Kanlı Bal Şarabı | elle K=8, N=10 | 6/10 |

Koşucu (ikinci tur `ilerleme.mjs` ve devam 1) Ahır yoldaşını, Han içeceklerini ve haftalık görev ödüllerini hiç kullanmıyordu.
Bunlar oyunun yasal, akçe/yakutla erişilen araçlarıdır. Kural, eşik veya kayıt değişmez.

## EK-3 politikası (devam2.mjs = devam.mjs + aşağıdakiler)
1. Her oturum başında: kendi halkının, `lvReq ≤ seviye` olan yoldaşlarından en pahalısı (Kül Ejderi → Demir Yaban Domuzu → Kara Savaş Kurdu)
   henüz açılmamışsa ve akçe/yakut `bedel + 5.000 akçe` yedekle yetiyorsa `ahir.unlock` + `ahir.equip`. Günlük 3 beslemeyi akçe yettikçe yap (`ahir.feed`).
2. Cephe savaşından (kademeli ilk geçiş) önce etkin Han içeceği yoksa ve akçe `bedel + 5.000` yetiyorsa `han.drink savunma`.
3. Her oturumda hazır haftalık görev ödüllerini ve haftalık bonusu al (`weekly.claim`, `weekly.bonus`).
4. Elle karar (K=8, DER=40), kayıp sonrası kilit ve tavan seviyede ertesi gün yeniden deneme kuralı değişmez. Geri sarma yok.
5. Başlangıç: devam 1'in son kaydı `k12/kayit_003_son.json`; saat o kaydın son anından sonraki gün 08:00 TSİ.
6. Durma: Yaman 100/100 (`hedef`) ya da 10 gün yeni Yaman/seviye ilerlemesi yok (`durgun`) ya da 60 gün.

Bu kayıt teşhisten SONRA yazıldı; teşhis yalnız ayrı kopyalarda ve farklı zar akışlarıyla yapıldı, koşunun kendi zarlarını görmedi.
