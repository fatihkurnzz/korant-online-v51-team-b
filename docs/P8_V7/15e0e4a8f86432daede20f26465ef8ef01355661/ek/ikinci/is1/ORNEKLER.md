# İkinci tur · İş 1 · Unity'de tekrar edilebilir sentetik örnekler

Web adayı `15e0e4a8f86432daede20f26465ef8ef01355661` (değiştirilmedi). Unity dalı `unity/v51-astra-27d44a44`, salt okunur alım tam SHA `aa8a7e1ae132c960d58057ffe639e10649e9e48c`.
Katman: **M = motor simülasyonu** (Node, web `shared/` + istemci LOCAL yolu `W.dispatch`). Gerçek UI ve Android kanıtı DEĞİLDİR.

## Ne içerir

Her `ornek/Sxx_*.json`:
- `baslangic`: küçük test kaydı (`ornek/kayit/*.json`, web dışa aktarım biçimi `{v, dump}`) + SHA-256.
- `komutlar`: yalnız oyunun yerel istemcisinin gönderdiği komutlar (`battle.start/act/finish`, `destan.*`, `mq.claim`, `tut.*`, `char.*` …) + her birinin `zaman`, `tohum`, beklenen `ok`/`kod`.
- Savaş seçimleri istemcinin OTO seçimidir (`autoChoice`); motor savaşı yeniden hesaplar, sonuç zorlanmaz.
- `beklenen`: son durum özeti + kanonik (anahtarı sıralı JSON) durum SHA-256'sı.
- Son sağlam adım = son komut; ödül tekilliği (çift `battle.finish` → `no-battle`, ikinci `mq.claim` → `claimed`, bitmiş Destan'a tekrar giriş ödülsüz `fark {}`), yeniden açma (dump → load) sonrası aynı sonuç.

Kayıtlarda yalnız sentetik oyuncu adları (DenemeKragA, DenemeElenD) var; `token: local#1` yerel hesap anahtarıdır, gizli bilgi değildir. Özel kullanıcı kaydı veya güvenlik bilgisi yoktur.

| Örnek | Başlangıç kaydı | Kapsam | Beklenen retler |
|---|---|---|---|
| S01_ogretici_bran | kragmir_savasci_yeni | Öğretici, ilk silah, kuşanma, Küçük Bran, Dev Solucan, kurtarma | ikinci finish `no-battle`; `tut.next`/`tut.skip` → `tut-ended` |
| S02_ilk_sefer | kragmir_savasci_ogretici_sonu | 1-2…1-5, m01 ödülü | çift finish `no-battle`; ikinci m01 → `claimed` |
| S03_destan_I | kragmir_savasci_once_destan_I | Destan I savaşı | çift finish; bitmiş bölüme yeniden giriş ödülsüz (`fark {}`) |
| S04_destan_IV_bulmaca | elentha_buyucu_once_destan_IV | Destan IV bulmacası | yanlış → `wrong` (bedelsiz); doğru çözümden sonra tekrar çözüm ödülsüz |
| S05_meydan_m13 | kragmir_savasci_once_meydan_m13 | Meydan m13 | çift finish; ikinci m13 → `claimed` |
| S06_bolge1_boss | kragmir_savasci_once_1-25 | 1-25 bölge bossu | çift finish (bu tohumla yenilgi: yenilgi yolu da örneklenir) |
| S07_4-25_adsiz_boss | kragmir_savasci_once_4-25 | 4-25 Adsız | çift finish |
| S08_m56_adsiz_odul | kragmir_savasci_once_m56 | m56 ödülü | ikinci talep `claimed`, yeniden açmadan önce ve sonra |
| S09_destan_VII_run | kragmir_savasci_once_destan_VII | Destan VII rünler + Marven | çift finish |
| S10_destan_VIII | elentha_buyucu_once_destan_VIII | Destan VIII | çift finish |
| S11_cetin_gecis | kragmir_savasci_once_cetin_1-1 | Sv65 Çetin 1-1 geçişi | Yaman 1-1 → `stage-locked`; çift finish |
| S12_yaman_1-15_duvar | kragmir_savasci_yaman_1-15_duvar (savaşçı koşusunun son kaydı) | İksir tamamlama, Yaman 1-15 Hobgoblin kaptanı (yenilgi), iksir, geçilmiş 1-14 tekrarı (zafer) | çift finish; Yaman 1-16 → `stage-locked` yeniden açmadan önce ve sonra |

Sonsöz bir kural yapısı değil, istemci kapanış sahnesidir; komutla örneklenmez.

## Node ↔ Jint karşılaştırması

- Node: `node arac/ornek_uret.mjs <oyun-son> --dogrula ornek/Sxx.json` → 12/12 fark 0.
- Jint: `unity/UC-05_ornek_tekrar.patch` (SHA-256 `18d7be5038bdaf2c414139eba7bca5998398ca65ef5890de55134dc3149e6dd6`) aa8a7e1a geçici kopyasına uygulanıp
  `dotnet run --project unity/tools/MotorTest -c Release -- --ornek <ornek dizini>` → `UC-05 · 12 örnek, toplam fark 0` (çıktı `unity/jint_sonuc.txt`).
- Negatif kontrol (ayrı kopyada bozulmuş S03): durum SHA farkı ve çift finish `ok` çevrilmesi yakalandı (`Node ok=True · Jint ok=False kod=no-battle`), çıkış kodu ≠ 0.
- Köprü ortamı: `DunyaMotoru.cs` ile aynı — `rand=rng(tohum)`, `nonce=rng(tohum^0x5bd1e995)` her çağrıda yeniden, bots/kor/localRunes açık, guard/dev kapalı, `acct=local`.

Yama Unity projesine yazılmadı; yalnız ayrı geçici çalışma ağacında denendi. UC yamaları yeniden yazılmadı.

## Yeniden üretim

```
# web adayı kök dizininde (15e0e4a8)
node <is1>/arac/ornek_uret.mjs oyun-son <is1>/ornek/S03_destan_I.senaryo.json /tmp/S03.json
node <is1>/arac/ornek_uret.mjs oyun-son --dogrula <is1>/ornek/S03_destan_I.json
# kayıtlar ilerleme koşusunun geçiş öncesi anlık görüntüleridir:
node <is1>/arac/ilerleme.mjs oyun-son ocak warrior <çıktı> 240
```
`senaryo_yaz.mjs` S04, S07–S11 senaryolarını `ornek/` altına yazar (is1 dizininden, `OYUN=<web adayı>/oyun-son`).
