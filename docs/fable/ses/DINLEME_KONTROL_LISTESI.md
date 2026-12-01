# Korant Online — kullanıcı dinleme kontrol listesi (1 Aralık 2026)

Bu liste dinleme kabulünün girdisidir. Aşağıdaki hiçbir madde dinlenmedi: sayılar ölçümdür (`docs/fable/ses/SES_MANIFEST.json`),
"neye dikkat" sütunu ölçümün işaret ettiği yerdir. Kabul yalnız sizin kulağınızla olur. Her satırı **Evet / Hayır / Not** diye işaretleyin;
"Hayır" için dosya adını ve kaçıncı saniye olduğunu yazmanız yeter.

Önce hazırlık: kulaklık **ve** telefon hoparlörü (alçak sesler hoparlörde kaybolur); oyun ayarları varsayılan (ana 0,7 · arayüz 0,8 ·
savaş 0,8 · ortam 0,5 · müzik 0,5 · seslendirme 0,85); Chrome ve mümkünse bir iOS Safari. Sesleri tek tek duymak için `?v51ses=0`
(eski sentez sesler) ile karşılaştırabilirsiniz.

## 1. Açılış (en öncelikli: özgün kayıt)
| Dosya | Nerede | Neye dikkat |
|---|---|---|
| `audio/intro.ogg` (56k Opus), `intro.mp3` (96k) | Yükleme ekranı | Melodi/kayıt özgün açılışla aynı mı (master: `masters/audio/intro_ozgun_master_128k.mp3`; ikisini art arda dinleyin). Kodlama kaybı duyuluyor mu? Ses −1,5 dB kısık kodlandı |
| geçiş | Yükleme → ana ekran | 1 sn giriş / 2,5 sn çıkış; açılış ile başkent müziği üst üste bindiğinde bozuk duyuluyor mu |

## 2. Müzik (18 + 4 eski)
| Dosya | Sahne | Neye dikkat |
|---|---|---|
| `m01_elentha_baskent`, `m02_kragmir_baskent` | Başkent (gündüz/gece, her hava), Yemin Pazarı | **Döngü dikişi** (≈134 / 136 sn'de tekrar): kısa duraklama ya da tık? m02'de dosyanın başı ile sonu arasında 13,7 dB seviye farkı ölçüldü (başlangıç belirgin sessiz/yüksek mi) |
| `m14_han` | Han içi | Dikiş (ölçülen sıçrama oranı 5,6, en yükseği); 2,2 kHz alçak geçiren süzgeçle kapalı kapı hissi doğal mı |
| `m05_pve_farm` / `m04_acik_dunya_karanlik` | Bölge 1–3 savaş gündüz / gece, bölge 4 | Gündüz–gece arası değişimde doğru parça mı; savaş başında ≈0,5 sn gecikmeli başlıyor (kod gözlemi) — rahatsız ediyor mu |
| `m07_boss` | Boss evresi (stage, zindan, kule, kuyu, akın, mühür) | Boss girişinde 2,5 sn'lik geçiş; dikiş (oran 2,5) |
| `m06_zindan`, `m03_acik_dunya_kesif`, `m08_dunya_baskini`, `m09_pvp_arena`, `m10_sancak_anit`, `m11_hisar_kusatma`, `m12_kristal_nobeti`, `m13_hikaye_destan` | Kendi savaş kipleri (tablo: rapor §3) | Kipe uygun duygu; dikişler (m08/m09/m13/m12 oranı 1,8–2,5); m09 ve m04 çok yüksek tepe (−0,7 / −0,2 dBTP): bozulma var mı |
| `s01_zafer`, `s02_yenilgi` | Savaş sonucu | Tek seferlik (9,5 sn); savaş ortamı altında sürerken boğuşuyor mu; ağ gecikmesiyle geç mi çalıyor |
| `s03_seviye_atlama`, `s04_cagri_borusu` | Seviye atlama, kahraman alımı/klan katılımı | s03 tepe −0,1 dBTP (cızırtı?); peş peşe iki kez çalınca üst üste binmiyor olmalı |
| `kizil-goz` | Fragman | Tema; tepe +1,0 dBTP (`.ogg`): çatlama/kırpma duyuluyor mu (`.mp3` −0,5) |
| `arka-plan`, `boss` (eski) | Yalnız `?v51ses=0` iken | Normalde çalmaz; yalnız yedek olarak duyun |

## 3. Ortam (22) — döngü dikişleri ve seviye
Motor her ortam tamponunda son 40 ms'yi ilk 40 ms ile karıştırıyor; ham dosyada örnek sıçraması yüksekti (ölçülen en yüksek oranlar:
`amb_zindan_zkuyu` 40, `amb_han` 39, `amb_hava_sis` 31, `amb_ahir` (m4a) 28, `amb_maden` 25). Dosyaları tarayıcıda 2 tur dinleyin:
- [ ] Her döngünün dönüş anında tık/boşluk yok (özellikle yukarıdaki beşi + `amb_yemin_pazari`)
- [ ] Seviye dengesi: en yüksek `amb_balikcilik` / `amb_zindan_zyarik`, en kısık `amb_zindan_zkuyu` / `amb_maden` (ortancadan −2…+1,7 LU). Yağmur dosyası kısıldı (×0,55), balık yükseltildi (×2): doğru mu
- [ ] Hava (yağmur/rüzgâr/sis) ortamı üstüne bindiğinde ana ortamı boğmuyor
- [ ] Sahneden sahneye geçişte (1,5 sn giriş, 0,8 sn çıkış) iki ortam bir an üst üste ama rahatsız etmiyor

## 4. Savaş ve arayüz sesleri (44 bağlı dosya)
- [ ] Vuruşlar animasyonun çarpma karesiyle aynı anda mı (kılıç/balta/gürz/hançer; zırh vurma; yaratık vuruş/ölüm)
- [ ] Büyüler: hazırlık sesi (ateş/buz/yıldırım) ve isabet sesi birbirine uyuyor mu. Dikkat: elementli isabet (`imp.fire/ice/bolt`), yay/asa isabeti (`hit.bow`, `hit.staff`), `bt.burn/stun/freeze` ve kılıç-balta-gürz-asa savurma sesleri dosyasız, **kodla sentezleniyor**: dosya sesleriyle aynı üslupta mı
- [ ] Seviye aykırıları: çok kısık mı → `sfx_boss_yer_sarsintisi`, `sfx_ui_menu_ac/kapa`, `sfx_ui_kusanim`, `sfx_ui_yetersiz_mana`, `sfx_ui_ors_basarisiz`; çok yüksek mi → `sfx_buyucu_buz_patlamasi`, `sfx_suikastci_hancer_kesik`
- [ ] Birbirine fazla benzeyenler: `sfx_ui_altin_ganimet` ≈ `sfx_ui_pazar_islem` (neredeyse aynı), `sfx_yaratik_olum` ≈ `sfx_yaratik_vurulma`; ayrı ayrı çalınca ayırt ediliyor mu
- [ ] Boss girişi: kükreme Boss efektinden 2,3 oyun-sn önce başlıyor (önceki denetim A-05; bu turda yeniden ölçülmedi); tuhaf duruyor mu
- [ ] 3x hızda otomatik savaş gürültüye dönmüyor
- [ ] `sfx_ui_ors_gerilim`: son 5 ms'de sinyal kalmış (bitişte −25,7 dBFS; kesik bitiş olabilir) — kuyruk doğal mı (tüm SFX içinde tek işaretli parça)
- [ ] Yetenek sesleri: 203 yeteneğin 184'ü bekleme süreli ve `bt.special` çalar: çok mu sık

## 5. NPC seslendirmesi (36 replik, yalnız Türkçede)
Tetikleyiciler: Tüccar (çarşı binaları), Demirci (Örs), Han Sahibi (Han), Görev Veren (görev penceresi), Klan Yetkilisi (klan binaları),
Muhafız (Kapı) — karşılama / onay / veda, iki halk. Örs'te (Demirci) tarayıcıda ölçüldü.
- [ ] Türkçe telaffuz ve metin doğruluğu (manifest "dinlenerek doğrulandı" diyor, bir başka manifest dinleme yapılamadığını söylüyor: **kimse dinlemedi sayın**)
- [ ] Ses, karakterle uyumlu mu (cinsiyet/yaş/ırk). Kayıtlarda cinsiyet bilgisi yok; kaba temel frekans 103–343 Hz arası dağılıyor, yani tek tip bir ses değil: halk başına tek ham kayıt var, dosyaları dinleyip kimin konuştuğuna karar verin
- [ ] **Şaman Yashka'nın sesi yok**: 36 replik arasında Yashka yok; Yashka diyaloğu yalnız yazı. Bu bir eksik mi, bilerek mi
- [ ] Kısma: replik sürerken müzik −6 dB, ortam −4 dB; replik bitince 0,25 sn'de geri dönüyor, yeterli mi
- [ ] `npc_*_klan_yetkilisi_veda` (iki halk): manifest sonda hafif ambiyans kuyruğu var diyor; `npc_elentha_klan_yetkilisi_veda` bitişi sönmeden kesik olabilir (−28,8 dBFS)
- [ ] Pencere replik ortasında kapanınca replik kesilmiyor (kod böyle) — doğal mı
- [ ] Dil İngilizce iken replik çalmıyor (beklenen)

## 6. Cihaz ve tarayıcı (yalnız Chromium ölçüldü)
- [ ] iOS Safari / Safari: `.m4a` dosyaları başta 1024 örneklik (21 ms) ön dolgu taşıyor; çözücü kırpmazsa müzik/ortam girişinde boşluk, döngüde kayma olur
- [ ] Müzik akış döngüsünde Chromium'da dönüşte 6,5–20 ms sessiz aralık ölçüldü (4 parçada); Firefox/Safari'de de duyuluyor mu
- [ ] Mobil bellek: yer değiştirirken ≈84 MB geçici çözülmüş ses; düşük bellekli telefonda takılma/ses kopması
- [ ] Sekme arka plana gidip dönünce müzik ve ortam kaldığı yerden toparlıyor
- [ ] "Tek kanal" erişilebilirlik ayarı açıkken sesler dengeli

## Sonuç satırı
Kabul: ☐ Tam  ☐ Koşullu (maddeler: ________)  ☐ Red. Dinleyen / tarih / cihaz: ________
Hak durumu ayrıdır: dinleme kabulü lisans yerine geçmez (`SES_VE_LISANS_RAPORU.md` §6).
