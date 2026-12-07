# B3 en6 — O-11 + EN kalanları (Batu adına, 07.12.2026)

Depo /home/user/korant-online-v51-team-b, dal `team-b/batu-devam`, HEAD e2a209a (commit YOK, git yazma YOK, paketleme YOK).
`shared/**`, `combat.js`, `world.js`, `sunucu/**`, `tools/denge/**`, `test/**`, Karakter_Ustalik: dokunulmadı.
Not: başlangıçta 8765 geliştirme sunucusu KAPALIYDI (curl 000, süreç yok). KURULUM.md'deki komutla açıldı
(`python3 -m http.server 8765 -d oyun-son`, kayıt `en6/http.log`) ve açık bırakıldı.
Çekim yöntemi: Tur 5 entegrasyonla aynı — `tools/p35/cek.js cek` + `devir/durum/z_{sancak,ocak}.json` + 8. argüman `en`
(localStorage `dd_lang`), OLCE = `devir/araclar/olce.js`. Betikler: `en6/cek.sh`, `en6/l_en.js` (9 ekran), `probe.js`/`f.sh`/`c.sh` (DOM ölçümü), `pano.py`/`mont.sh`.

## İŞ 1 — O-11 (ORTAK_DOSYA_ISTEKLERI.md, "B3 Tur 3–4 kaynaklı yeni istekler" tablosu, satır 44)
Kaynak okundu: posta işlemleri yalnız `shared/world.js` `mail.send` 109, `mail.nation` 121, `mail.who` 129, `mail.list` 133, `mail.claim` 145
ve `shared/metaops.js:103` `mail.seen`. `sunucu/**` içinde posta işlemi yok; Opus dalında da `mail.delete` yok (git grep, salt okunur).
**Ayrıntı (istek metnini daralttı):** `mail.claim` ekleri verip postayı siler (`world.js:163 del(ctx,'mail',id,m.ver)`) → "aldıktan sonra silme"
zaten MEVCUT; eksiz postada "Postayı sil" düğmesi de bu işlemle çalışıyor (`js/ui-town.js:367`, `ACT.mailClaim` 397). EKSİK olan: ekli postayı
ekleri ALMADAN silmek (çanta doluysa eşyalı posta `bag-full` 159 ile hiç kaldırılamıyor). O-11 bu kapsamla yazıldı; pazar satış postası
(listing), sanal postalar (`f:` 146, hoş geldin 152, tek karakter iadesi 147) için karar Opus'a bırakıldı. Durum: AÇIK — Opus'tan bekleniyor; düşük/orta.

## İŞ 2a — EN'de Türkçe kalanlar
| Bulgu | Sonuç | Gerekçe / kanıt |
|---|---|---|
| Otağ aday sözleri | **DÜZELDİ** | Sözlükte karşılıklar vardı (en-ui.js 3009–3014, en-content.js 1698–1703) ama `.cslo` `i18n.js:357 SKIP_SEL`'de (oyuncu sözü çevrilmesin diye). Yapay aday sözü sistem metni (`shared/realmops.js:72 BOT_SLOGANS`; aday id'si `bot:` ile başlar) → `js/ui-dunya.js` aday satırında yalnız `bot:` adayda `tr(c.slogan)`; oyuncu sözü yine çevrilmez. TR'de `tr()` kaynağı aynen döndürür. Görsel: `en_son/M_Otag.jpg` ("The treasury belongs to the brave.", "I'll feed both forge and plain.", "Few words, many campaigns."). |
| "Ak Kuleler salutes you." | **BİLİNÇLİ KALDI** | "Ak Kuleler" Elentha başkentinin özel yer adı; `test/dil/en_kaynak.mjs` KORUNAN listesinde ('Ak Kuleler', 'Ak Kuleleri') ve ICERIK_KAPANIS §2 "yer adları" korunur. Cümlenin geri kalanı zaten İngilizce (en-ui.js 4564). en-content.js de "the lights of the Ak Kuleler" kullanıyor. |
| "Kragmir Dağ Salonları" (Ansiklopedi) | **BİLİNÇLİ KALDI** | KORUNAN listesinde ('Dağ Salonları'); sözlük karşılığı kendisi (en-ui.js 913). Kaynak `shared/content.js:7 CAPITALS` ve `shared/destan.js` (dokunulmaz). Tutarsızlık notu: en-ui.js 4793 EN_CTX `.p25bres .mbtns button` için "Mountain Halls of Kragmir" çeviriyor (Elentha için "White Towers of Elentha") — karar kullanıcıya; değiştirilmedi. |
| "Yakut" | **BİLİNÇLİ KALDI (tutarlı)** | Yerleşik EN karşılığı "Yakut" (en-ui.js 1351 `'Yakut': 'Yakut'`, 2119; en-ui.js başlığı "Akçe, Yakut, Başbuğ… Türkçe kalır"; KORUNAN). Tek tutarsız yer düzeltildi: en-content.js 204 `"Premium para (Faz 2)."` → "Ruby, the Premium currency" yerine "Yakut, the Premium currency (Phase 2).". |
| EK: Ansiklopedi "146 CREATURE" tekil | **DÜZELDİ** | `ui-core.js:332 TAGS.codex` şablonu parça parça çevriliyordu. en-ui.js EN_UI sonuna `'{0} Yaratık · {1} Eşya'` (tekil/çoğul). `en_son/M_Rehber.jpg`: "146 CREATURES · 1,247 ITEMS". |

## İŞ 2b — EN kesilme/taşmalar (hepsi `oyun-son/css/b3-fable.css` yeni §8, yalnız `html.lang-en`; metin gizlenmez/kısaltılmaz)
Önce: `en_once/M_*.jpg` · ara: `en_1/M_*.jpg` · son: `en_son/M_*.jpg` (her pano: üst sancak 880 | ocak 880, alt sancak 667 | ocak 667). Hepsi açılıp bakıldı.
| Bulgu | Sonuç | Çözüm (ölçüm) |
|---|---|---|
| PVE_Zindanlar 880 şerit "HUNTER EXPEDITI" | **DÜZELDİ** | `.zsec-k > b` 134 px > 110 px → EN'de iki satıra sarar (52 px düğme aynı). 4 kombinasyonda tam. |
| PVE_Zindanlar 667 kart "HUNTER EXPEDIT…" | **DÜZELDİ** | `.zname` 164 > 148 px → 14 px, harf aralığı 0 (sarma yedekte). İki halkta tek satır tam. |
| Başarımlar 880 "20/119 TIER" plakanın altında | **DÜZELDİ** | `.wres.wtag` plaka koluyla 35 px örtüşüyordu → sağa yaslı 128 px kutu, plakadan sonra başlar, iki satır ("20/119 TIER · / +2.5% STRENGTH"). 667 değişmedi (zaten tam). |
| PVE_Bolgeler 667 başlık "… 75/…" | **DÜZELDİ** | h3 218 > 205 px → 14 px, harf aralığı .1px. "VAHRAN PLAIN · Lv. 1-20 · 75/75 ★" tam (iki halk). |
| PVE_Bolgeler 667 sekme "Crimson Spring Fi…" | **DÜZELDİ** | 97 > 96 px (1 px) → harf aralığı −.4px. Tam (iki halk). |
| Ansiklopedi 880 "1,247 I…" | **DÜZELDİ** | Kutu 141 px; kapatma düğmesine kadarki 36 px sağ boşluk kullanıldı, tek satır sağa yaslı. "146 CREATURES · 1,247 ITEMS" tam (880+667). |
| Tas_Yemini sayacı | **DÜZELDİ** | `.wctx` 150 px sınırında kesiliyordu (sayaç "· 17" görünüyordu). 880: sınır kalktı, tek satır "Superior Race: Elentha · 179 – 169"; 667: iki satır ("Superior Race: / Elentha · 179 – 169"), kutu 8 px yukarı. |
| Kader Çarkı 880 "WHEEL OF FATE" 3. çipte | **DÜZELDİ** | EN plakası TR'den 13 px geniş → çip iç boşluğu 0 5 0 3 px, şerit sol boşluğu 4 px; üçüncü çip ("30") plakadan önce bitiyor (iki halk). |
| Başkent Kragmir 667 "King's Pavilion" 81×41, "Inn" 48×41 | **DÜZELDİ (OLCE boş)** | Kök: EN levhaları uzun → `ui-hub.js h21Yerlesim` dar ekranda 3 px çakışma bırakıyordu (King Volgar 45..89 / King's Pavilion 86..130; Victory Monument 175..219 / Inn 216..260). Dar CSS: EN+narrow levha yan iç boşluğu 8 px (min-width 44). OLCE: dört kombinasyonda BOŞ (`en_son/*_olcum.json`). Yazı boyu aynı; levhalar görselde tam (`en_son/M_Hub.jpg`). |
| Destan 667 başlık kenara dayalı | **DÜZELDİ** | `.ds-head b` 207 > 200 px → 12,5 px; sütun içinde boşluklu (iki halk). |

Düzelmeyen bu listeden yok. Bilinen/kapsam dışı küçük not: Otağ 880 sancakta ilk aday sözü EN'de iki satıra sarıyor (kesik değil); "20/119 Tier" tekil (dokunulmadı).

## TR doğrulama (667, iki halk, aynı 9 ekran)
Değişiklikler geçici olarak HEAD içeriğiyle değiştirilip (`git show HEAD:<dosya> > <dosya>`, yalnız okuma komutu) `tr_once/` çekildi, sonra
yedekten (`en6/yedek/`) geri yüklendi ve `tr_sonra/` çekildi. Piksel farkı: 7 ekran **0**; Hub ve Otağ farkı yalnız saat (09:44→09:46),
sohbet satırı ve rastgele NPC sözü (`tr_karsi/*.jpg` yan yana açılıp bakıldı; levha yerleri birebir). CSS kuralları `html.lang-en` dışında çalışmaz.

## Değişen dosyalar
- `docs/B_KOORDINASYON/ORTAK_DOSYA_ISTEKLERI.md` — O-11 satırı.
- `oyun-son/js/ui-dunya.js` — `import { tr }` + yapay aday sözü çevirisi (Tur 5'ten kalan `kilit5/ui-dunya.js` kilidi duruyor; tek ajan olarak entegratör adına yazıldı).
- `oyun-son/js/i18n/en-ui.js` — `'{0} Yaratık · {1} Eşya'`.
- `oyun-son/js/i18n/en-content.js` — Yakut notu tutarlılığı.
- `oyun-son/css/b3-fable.css` — yeni §8 (11 kural grubu, yalnız `html.lang-en`).
`.mjs` kopyaları `node --check`: ui-dunya, en-ui, en-content GEÇTİ.

## Test
`node test/dil/en_kaynak.mjs oyun-son` → **`cevrilmemis 0`** (toplamParca 7934, kapsamDisi 116) — `en6/en_kaynak.log`.

## Kanıt yolları (K = /tmp/claude-0/s/353143847047/scratchpad/b3)
`K/en6/en_once/`, `K/en6/en_1/`, `K/en6/en_son/` (+ `*_olcum.json`), `K/en6/en_son_ozet.jpg`, `K/en6/tr_once/`, `K/en6/tr_sonra/`, `K/en6/tr_karsi/`,
`K/en6/t_hub_cmp.jpg` (Başkent deneme), `K/en6/en_kaynak.log`, `K/en6/yedek/` (değişen 4 dosyanın son hâli).
Paket ESKİ kalır (pk-* yeniden üretilmedi): kabulden önce `node tools/paket/paketle.mjs` entegratörde.
