# İkinci tur · İş 1 · Gerçek kurallarla baştan oyun sonuna ilerleme

Web adayı `15e0e4a8f86432daede20f26465ef8ef01355661` (değiştirilmedi). Yöntem koşudan önce kaydedildi: `../YONTEM_ILERLEME.md` (c799cb44),
koşucu değişikliği v3'ten önce `../YONTEM_ILERLEME_EK1.md` (7e86aafd).

## Kanıt katmanları (ayrı tutuldu)
| Katman | Bu turda | Not |
|---|---|---|
| **M · motor simülasyonu** | 4 tam koşu (v3) + 4 önceki sürüm koşusu (v1/v2) + 12 Unity tekrar örneği | Node, web `shared/` + istemci LOCAL yolu (`W.dispatch`, `charOp`); her savaş `battle.start → battle.act × n → battle.finish`, seçimler istemcinin OTO seçimi (`autoChoice`). |
| **U · gerçek arayüz (Chromium)** | **Bu turda koşulmadı** | Önceki turların arayüz kanıtı geçerli kayıttır; bu turun sonuçları arayüz kanıtı sayılmaz. |
| **A · Android** | **Yok** | H-7 kapsam dışı; fiziksel cihaz yok. |
| **J · Unity/Jint** | 12 örnek, Node ile fark 0 | `ORNEKLER.md`. |

## Kurallar ve saat
- Yalnız oyunun izin verdiği komutlar. Kayıt alanı düzenlenmedi, güç/para/ödül eklenmedi, sonuç zorlanmadı, kilit açılmadı. Kaybedince eski kayda dönülmedi.
  Kayıp sonrası aynı cephe, seviye ya da kuşanım değişene veya (Sv65'te) bir oyun günü geçene dek yeniden denenmez.
- Enerji, günlük 100 sefer sınırı (`farm-daily-cap`), günlük/haftalık ödüller ve tekrarlar oyunun kendi kuralıyla.
- **Bekleme taklidi:** desteklenen test saati (`Date.now` ve `env.now`) kullanıldı. Oturumlar 08/12/18/22 TSİ, her komut +3 sn. Gerçek bekleme yapılmadı.
  Aşağıdaki "oyun günü" sayıları, aynı yolu gerçek takvimde oynamak için gereken gün sayısıdır.
- Tek RNG akışı (`TOHUM = 20261218 + 1000·halk + 100·sınıf`); yeniden kurulmaz, kaybı silmek için kullanılmaz.

## Sonuç (v3, motor simülasyonu)
| Koşu | Yol | Sonuç | Oyun günü | Olağan 4-25 + m56 | Destan VIII | Sv65 | Çetin | Yaman | Savaş (zafer) | Kusur adayı |
|---|---|---|---:|---|---|---|---|---|---|---:|
| Kragmir savaşçı | sur | **durdu** (Yaman 1-15) | 50 | gün 10, Sv50 | gün 22 | gün 30 | 100/100 (gün 38) | 14/100 | 4.196 (4.069) | 0 |
| Elentha büyücü | alaz | **oyun sonu** | 51 | gün 5, Sv43 | gün 20 | gün 29 | 100/100 (gün 31) | 100/100 (gün 51) | 4.162 (4.075) | 0 |
| Kragmir suikastçı | agu | **oyun sonu** | 48 | gün 13, Sv54 | gün 21 | gün 30 | 100/100 (gün 31) | 100/100 (gün 48) | 3.968 (3.836) | 0 |
| Elentha rahip | otaci | **oyun sonu** | 36 | gün 18, Sv56 | gün 23 | gün 32 | 100/100 (gün 34) | 100/100 (gün 36) | 3.207 (3.080) | 0 |

Ayrıntılı kilometre taşları ve zorlu cepheler: `kosu/k_*.md`. Her koşuda öğretici, ilk silah, kuşanma, Küçük Bran, Dev Solucan ve Bran kurtarma 0. günde
tamamlandı. Destan I–VIII her bölüm ayrı tabloda. Sonsöz bir kural yapısı değil, istemci kapanış sahnesidir; motor katmanında ayrıca örneklenmez.
Ham günlükler yüklenmedi (toplu ham günlük yasağı). SHA-256'ları `kosu/*.ham.sha256` dosyalarında; tekrar üretim komutları aşağıda.

## Engel sınıflandırması
| Engel | Sınıf | Kanıt |
|---|---|---|
| Kragmir savaşçı Yaman 1-15 (Hobgoblin kaptanı, 17.585 can), 11 kayıp / 10 gün | **Kaynak/seviye + strateji (koşucu)**; oyun kusuru kanıtı yok | Son kayıttan teşhis (aşağıda): 1-14 %100, 1-15 %5 (60 deneme). Koşucunun Örs politikası +7'de durur; Tav Közü kullanmaz; seçim yalnız OTO. Aynı koşuda büyücü bu aşamayı %43 ile geçiyor. Durma, ön kayıtlı 10 günlük "durgun" kuralından. |
| v1: iki koşu Sv59'da durgun | **Yanlış strateji (koşucu)** | v1'de 4-25 sonrası kademe (Çetin/Yaman) cephe politikası yoktu. `kosu/v1_*.md`. |
| v2: savaşçı Yaman 1-10, büyücü Çetin 1-5'te durgun | **Yanlış strateji (koşucu)** | v2, `farm-daily-cap` retinde cepheyi kilitliyordu ve Sv65'te cepheyi yeniden denemiyordu. EK-1 ile düzeltildi; v3 bunu tekrarlamıyor. `kosu/v2_*.md`. |
| `farm-daily-cap` retleri (günde 100 sefer) | **Oyun kuralı** | `SEFER_RED` 0–3, `TEKRAR` retleri ~33–36 (neredeyse her gün). Beklenen ret. |
| Elentha rahip ana görev 45/46 | **Kapsam (koşucu)**, engel değil | Eksik `m55` (Meydan'da 50 zafer) m56 zincirinde değil; rahip hedefe daha erken vardığı için sayıya ulaşmadı. |
| Olağan/Çetin/Yaman kayıpları (ör. Olağan 2-15 savaşçı 9 kayıp) | **Seviye / RNG** | Seviye arttıkça geçildi. v1 ve v2'de aynı aşamalar farklı seviyelerde geçildi (ör. 4-20: Sv57 ↔ Sv48); RNG tüketimi farkı. |

İlk ciddi oyun kusuru **bulunmadı**: dört v3 koşusunda beklenmeyen istisna (`KUSUR_ADAYI`) 0. Bütün retler bilinen kodlar: `farm-daily-cap`,
`stage-locked`, `no-battle`, `claimed`, `wrong`, `tut-ended`, `pot-full`.

## Teşhis: Yaman kaptan aşamaları (ilerleme DEĞİL, sonradan ölçüm)
`arac/teshis.mjs` bir kaydı her tohumda **taze kopya** olarak açar, koşucu gibi iksiri 2'ye tamamlar, aynı aşamayı OTO seçimle oynar ve kayda geri yazmaz.
Kayıt tekrar tekrar açıldığı için bu ölçüm ilerlemeye hiç girmez; yalnız engelin sınıfını ayırmak içindir.
- Kalibrasyon: ilk sürüm iksir tamamlamıyordu (son kayıtta can iksiri 1) ve büyücüye 1-15'te %2–4 veriyordu. Bu, gerçek koşudaki 1 kayıp + 1 zaferle uyuşmadı.
  İksir eklendi; sonuç %43. İksirsiz sonuçlar `teshis/*_iksirsiz.jsonl` olarak ayrıca saklandı.
- Büyücü son kaydı, Yaman (30 deneme): x-14 %80–100, x-25 %80–100; kaptan/ara aşamalar 1-15 %43, 2-20 %30, 3-20 %33, 4-20 %53, 4-10 %63
  (`teshis/teshis_yaman_buyucu.jsonl`). Gerçek koşudaki kayıp yerleriyle (2-15, 2-18, 2-20, 3-5, 4-10) tutarlı.
- Savaşçı son kaydı, 60 deneme: 1-10 %35, 1-14 %100, **1-15 %5** (kalan düşman canı medyanı %11). Kayıplar ölümle bitiyor (tur sınırı değil).
- Yorum: Yaman'ın x-15/x-20 kaptan aşamaları belirgin sıçrama. Bu bir **denge gözlemi**dir (R28/R29 sahası); eşik veya kural önerisi değildir.

## Gözlemler (kusur değil, Astra'nın bilgisine)
1. **Enerji tavanı fiilen bağlayıcı değil:** her seviye atlama `+120` enerji ekler (`modes.js:98`, `ENERGY.levelUpBonus`), `max 120` sınırına bakılmaz. Gün sonu
   enerjisi 2.649–3.179'a çıktı (S01'de Sv7'de 876). Pratik sınırlayıcı günlük 100 sefer kuralı. Tasarım kararı olabilir; değiştirilmedi.
2. **Çetin çok hızlı:** Sv65 olunca 100 Çetin aşaması 1–8 oyun gününde bitiyor (savaşçı 4-20'de 3 kayıp).
3. **Bitmiş Destan tekrarı** serbest ve ödülsüz; yanlış bulmaca cevabı bedelsiz `wrong`. İkisi de örneklerde Unity'ye aktarıldı (S03, S04).
4. **Sınıf farkı:** aynı kurallarla rahip 36, suikastçı 48, büyücü 51 günde bitirdi; savaşçı 50. günde Yaman 1-15'te. Sv65'e varış 29–32. gün.

## Tekrar üretim
```
# web adayı kök dizininde (15e0e4a8)
node <is1>/arac/ilerleme.mjs oyun-son ocak warrior <çıktı> 240   # sancak mage · ocak rogue · sancak priest
node <is1>/arac/analiz.mjs <çıktı>                               # kosu/k_*.md
node <is1>/arac/teshis.mjs oyun-son <çıktı>/kayit_045_son.json 1-15 2 60
EK1=0 node <is1>/arac/ilerleme.mjs ...                          # v2 politikası; v1 için arac/ilerleme_v1.mjs
```
Tek RNG akışı nedeniyle aynı aday ve tohumla aynı komut dizisi beklenir; bu turda tam koşu ikinci kez koşularak bayt eşitliği **doğrulanmadı**
(belirlenimcilik yalnız 12 örneğin Node/Jint yeniden oynatmasıyla sınandı). Anlık kayıtların SHA-256'ları `kosu/*.ham.sha256` ve `kosu/*.ozet.json → anlik`.
