# Korant Online — ses, animasyon ve efekt BAĞLANTI denetimi (Fable, 30.11.2026)

**Kapsam:** 18 müzik + 4 eski müzik dosyası, 22 ortam döngüsü + 48 tek seferlik ses (= 70), 36 Türkçe NPC repliği, savaş olay → ses/efekt eşlemesi.
**Bu bir dinleme kabulü DEĞİLDİR.** Hiçbir ses dinlenmedi; aşağıdaki her şey ölçüm (ffmpeg, numpy, Chromium'un kendi çözücüsü) ya da
kaynak kod okumasıdır. "Tık olabilir", "boşluk var" gibi ifadeler ölçülen sayının yorumudur, duyulduğu anlamına gelmez.

Ham veri: `docs/fable/kanit/ses/` — `olcum_ham.json` (her dosya ve sprite parçası), `olcum_ozet.json` (test girdisi),
`tablo_dosyalar.md`, `tablo_parcalar.md`, `tablo_sahne.md` (105 bağlam), `denetim_tablolari.json` (test çıktısı),
`tarayici_dongu.json` + `tarayici_dongu_kosu1.json` (Chromium çözme/akış döngüsü, iki koşu), `tarayici_ses_grafik.json`,
`tarayici_v51_sancak.json`, `tarayici_v51_ocak.json`.
Araçlar: `tools/ses/ses_olc.py` (ölçüm), `tools/ses/ses_ozet.py` (özet + tablolar). Kalıcı denetim: `test/birim/ses_denetim.mjs`
(1056 denetim; `test/calistir.sh` birim döngüsü kendiliğinden koşar), `test/tarayici/ses_dongu.js` (calistir.sh `tarayici` kipine eklendi).

## 0. Özet

| | Sayı |
|---|---|
| Ölçülen çalışma zamanı dosyası | 94 (müzik 44, ortam 44, sprite 6) + 84 sprite parçası × 2 biçim |
| Bağlam (sahne tablosu) | 105 |
| Düzeltilen kusur | 12 (S-01 … S-12) |
| Açık bırakılan kusur / risk | 9 (A-01 … A-09) |
| Ulaşılabilir SFX | 44 / 48 (4 ayak sesi bilerek bağsız) |
| Ulaşılabilir ortam | 22 / 22 · müzik 14 / 14 döngü + 4 / 4 kısa ezgi |
| Ulaşılabilir NPC repliği | 36 / 36 (statik: tetikleyici + harita noktası); tarayıcıda demirci karşılama/veda iki halkta, EN'de sessizlik |

## 1. Sahne → müzik / ortam

Seçim: `js/ui-ses.js scene()` (DOM durumu, `DD_SAVAS.mod/bolge`, `DD_ZEMIN.aktif`, gün evresi, hava) → `js/sfx.js sceneLoops()` →
`v51Muzik()`. Dosyalar kapalıyken (`?v51ses=0`, ya da tarayıcı ne Opus ne AAC bildirirse) eski adlar çalar (son sütun).
Tam tablo (105 satır, her başkent × 4 evre × 4 hava, 18 kip × bölge/gece, Boss evresi): `kanit/ses/tablo_sahne.md`.

| Bağlam | Müzik (dosyalar açık) | Ortam | Dosyalar kapalı |
|---|---|---|---|
| Yükleme ekranı | `audio/intro.*` (mus.intro, korunan açılış) | — | aynı |
| Açılış (taraf seçilmeden) | **yok** (tasarım) | amb.title (yalnız sentez; dosyası yok) | aynı |
| Fragman | `kizil-goz.*` (mus.fragman) | — | aynı |
| Elentha başkenti (gündüz/şafak · gece/alacakaranlık) | m01_elentha_baskent | amb_elentha_gunduz · amb_elentha_gece + amb.portal (sentez) + hava (yağmur/rüzgâr/sis dosyası; açıkta yok) | mus.tema (`arka-plan.*`) |
| Kragmir başkenti | m02_kragmir_baskent | amb_kragmir_gunduz · amb_kragmir_gece + amb.portal + hava | mus.tema |
| Klan toprağı | başkent ezgisi (m01/m02) — `scene()` yalnız `carsi`'yi ayırır | başkent ortamı | mus.tema |
| Yemin Pazarı (çarşı) | m01/m02 (halka göre) | amb_yemin_pazari + hava | mus.tema |
| İç mekân: Han | m14_han (2,2 kHz alçak geçiren süzgeçle) | amb_han | mus.tema |
| İç mekân: Ahır, Örs, Maden, Klan karargâhı | m01/m02 (süzgeçli) | amb_ahir · amb_ors · amb_maden · amb_klan_karargahi | mus.tema |
| Taht/Otağ, Karaborsa, Balık | m01/m02 (süzgeçli) | amb_taht_salonu · amb_karaborsa · amb_balikcilik | mus.tema |
| Zafer Anıtı iç mekânı | başkent ezgisi, süzgeçsiz | başkent ortamı (iç mekân ortamı yok — A-08) | — |
| Savaş `stage` bölge 1–3 gündüz/şafak | m05_pve_farm | amb_acik_dunya_kesif (+hava) | mus.battle (sentez) |
| Savaş `stage` bölge 1–3 gece/alacakaranlık, bölge 4 her zaman | m04_acik_dunya_karanlik | amb_acik_dunya_kesif | mus.battle |
| Zindan: depth / rift / seal / kule | m06_zindan | amb_zindan_zocak / zyarik / zmuhur / zkule | mus.battle |
| Dipsiz Kuyu `well`, Akın `akin` | m03_acik_dunya_kesif | amb_zindan_zkuyu / amb_acik_dunya_kesif | mus.battle |
| Destan, Yemin, Dev Solucan (`destan`, `yemin`, `worm`) | m13_hikaye_destan | amb_acik_dunya_kesif | mus.battle |
| Meydan / Canlı Meydan (`arena`, `live`) | m09_pvp_arena | amb_acik_dunya_kesif | mus.battle |
| Sancak / Anıt (`banner`, `anit`) | m10_sancak_anit | amb_acik_dunya_kesif | mus.battle |
| Hisar kuşatması (`siege`) | m11_hisar_kusatma | amb_acik_dunya_kesif | mus.battle |
| Kristal Nöbeti (`nobet`) | m12_kristal_nobeti | amb_acik_dunya_kesif | mus.battle |
| Dünya baskını (`baskin`), klan Boss'u (`clanboss`) | m08_dunya_baskini (Boss evresinde de) | amb_acik_dunya_kesif | mus.battle / mus.boss |
| Boss evresi: stage, depth, rift, kule, well, akin, **seal** | m07_boss | kipin ortamı | mus.boss (`boss.*`) |
| Boss evresi: destan/yemin/worm, banner/anit, siege, nobet, baskin/clanboss | kipin kendi ezgisi | kipin ortamı | mus.boss |
| Sonuç ekranı (zafer/yenilgi) | **yok** — s01_zafer / s02_yenilgi tek seferlik (9,5 sn) savaş kanalında | savaş ortamı sürer | sentez zafer/yenilgi |

Ulaşılamayan kayıtlar: `mus.hub.ocak`, `mus.hub.sancak` (sentez ezgiler; hiçbir bağlam istemiyor), `mus.boss` sentez üreteci (yorumda da
"kullanılmıyor"). `arka-plan.*`, `boss.*`, `mus.battle` yalnız dosyalar kapalıyken. `V51_MOD_MUZIK` içindeki `feud`, `duel`, `pk`
anahtarları `shared/modes.js MODES` içinde yok (zararsız ölü anahtar).

**Geçişler (kod, `js/audio.js`):**

| Geçiş | Giriş | Çıkış | Not |
|---|---|---|---|
| Müzik (dosya, `mus.v51.*`, `mus.tema`) | doğrusal 0→g, 2,5 sn (`fade`) | `setTargetAtTime` τ = 0,625 sn (2,5 sn'de −34,7 dB), öğe 2,6 sn sonra bırakılır | eski ve yeni öğe ≤ 2,6 sn birlikte (çapraz solma); yükleme → ana ekran: intro 1 sn giriş / 2,5 sn çıkış |
| Fragman / eski Boss | 0,4 sn / 0,8 sn | 2,5 sn | |
| Ortam döngüsü | doğrusal 1,5 sn | τ = 0,2 sn (0,8 sn'de −34,7 dB) | dosya sonradan inerse sentez → dosya 1,5 sn çapraz geçiş; önbellekteyse 0,05 sn |
| NPC kısması | müzik ×0,501 (−6,0 dB), ortam ×0,631 (−4,0 dB), τ 0,06 sn | τ 0,25 sn | `setVoiceDuck` kanal kazancı; tarayıcıda ölçüldü (9/9, `tarayici_ses_grafik.json`) |
| İç mekân süzgeci | 20 kHz → 2,2 kHz, τ 0,18 sn | geri 20 kHz | yalnız müzik kuru yolu |

Çift çalma: döngüler ada göre tektir (`wanted`/`loops` Map). A→B→A hızlı dönüşünde sönen A'nın öğesi devralınır (aynı URL; dosya
ikinci kez inmez). Bağlamdan çıkılınca `pump()` istenmeyen döngüyü söndürür, kaynakları durdurur, öğeyi bırakır. Kanal susturulunca
o kanalın döngüleri 0,8 sn'de söner. Savaş başında `SFX.over` önceki savaştan `true` kalır: ilk `wave` olayına (≈0,5 sn) kadar sahne
"sonuç" sayılır, müzik o an başlamaz (çift çalma yok; ≈0,5 sn gecikme — gözlem).

## 2. Tetikleyici kapsamı

### 2.1 70 ortam/SFX dosyası

22 ortamın hepsi en az bir bağlamda (bölüm 1). 48 SFX:

| SFX (sprite anahtarı) | Ses adı | Tetikleyici | Ulaşılır |
|---|---|---|---|
| sfx_ayak_su / tahta / tas / toprak | — | yok (oyunda yürüme yok; bilerek bağlanmadı) | hayır |
| sfx_boss_faz_gecisi | bt.phase | fx `phase` | evet |
| sfx_boss_kukreme | bt.boss | `wave` olayında Boss | evet |
| sfx_boss_tehlike_uyari | bt.enrage | `turn.enrage` | evet |
| sfx_boss_yer_sarsintisi | bt.stomp | `stomp` hareketi | evet |
| sfx_buyucu_ates_topu / buz_patlamasi / yildirim_carp | cast.fire / cast.ice / cast.bolt | `castSpell`/`raiseArms`, elementli yetenek | evet |
| sfx_buyucu_buyu_odak | cast.arcane | elementsiz büyü hazırlığı | evet |
| sfx_buyucu_karanlik_lanet | bt.debuff | kötü durum etkisi, `strip` | evet |
| sfx_buyucu_mana_kalkan | bt.shield | shield/guard/ward/resUp, fx `guard` | evet |
| sfx_oyuncu_olum_dirilis | hero.death | kahraman ölümü (fx ya da süren hasar — S-03) | evet |
| sfx_rahip_diriltme | bt.revive | fx `revive`, Anıt dirilmesi (S-04) | evet |
| sfx_rahip_grup_sifa | bt.heal | fx `heal`, regen, iksir, Anıt onarımı (S-04) | evet |
| sfx_rahip_kutsal_darbe | imp.arcane | elementsiz büyü mermisi isabeti | evet |
| sfx_rahip_kutsama / sifa_isigi / temizle | cast.buff / cast.heal / bt.cleanse | anim buff / heal hazırlığı, fx `cleanse` | evet |
| sfx_savasci_agir_darbe | hit.axe, hit.mace | isabet: balta, gürz | evet |
| sfx_savasci_hucum | bt.special | bekleme süreli (cd>0) her yetenek başı | evet |
| sfx_savasci_kalkan_blok | bt.absorb | hasar tamamen emildi | evet |
| sfx_savasci_kilic_kesik | hit.sword | isabet: kılıç (ve bilinmeyen silah) | evet |
| sfx_savasci_savas_narasi | bt.taunt | taunt/provoked | evet |
| sfx_savasci_zirh_darbe | hero.hit | kahramana fiziksel isabet (+0,05 sn) | evet |
| sfx_suikastci_cift_darbe / hancer_kesik / kritik_sapla | swing.dagger / hit.dagger / bt.crit | hançer savurma / isabet, kritik | evet |
| sfx_suikastci_golge_gizlen | bt.buff.golge | güçlendirme + hançer bağlamı | evet |
| sfx_suikastci_kacinma / zehir_uygula | bt.resist / bt.poison | resist/ward, zehir | evet |
| sfx_ui_altin_ganimet | ui.reward | ödül işlemleri | evet |
| sfx_ui_gorev_tamam | ui.quest | görev ödülleri | evet |
| sfx_ui_klan_bildirim | ui.bell | `notif.peek` okunmamış arttı | evet |
| sfx_ui_kusanim | ui.equip | kuşanma, unvan, sancak… | evet |
| sfx_ui_menu_ac / menu_kapa | ui.open / ui.close | pencere açılış / kapanış | evet |
| sfx_ui_nadir_dusus | rar.1, rar.2 | ganimette Nadir / Eşsiz | evet |
| sfx_ui_ors_basari / basarisiz / gerilim | anvil.ok / anvil.fail / anvil.tension | Örs | evet |
| sfx_ui_pazar_islem | ui.coins, ui.sale | alım-satım, pazar satışı bildirimi | evet |
| sfx_ui_yetersiz_mana | ui.error | her işlem hatası (salt sorgular hariç) — adı "yetersiz mana", kullanım genel hata (gözlem) | evet |
| sfx_yaratik_olum / saldiri / vurulma | mob.death / mob.attack / mob.hit | yaratık ölümü (S-03), savurma/ok, isabet | evet |

Ulaşılabilirlik `ses_denetim.mjs` içinde savaş kancaları (203 yetenek × 6 silah × yaratık/kahraman, her fx türü, her durum etkisi,
`wave/turn/bdw` olayları) gerçekten sürülerek, ses motorunun `setPlayHook` kancasıyla toplanan adlardan ölçülür; arayüz/işlem
tablolarıyla birleştirilir. Bozuk sprite anahtarına giden eşleme yok (44/44 anahtar `ses-v51-harita.js`'de). Kısa ezgiler: s01 →
bt.victory, s02 → bt.defeat, s03 → ui.levelup, s04 → ui.horn ve id.siege; hepsi tetiklenir.

### 2.2 36 NPC repliği (`js/npc-ses.js`)

| Kişi | Karşılama (giriş) | Onay (pencere açıkken başarılı işlem) | Veda |
|---|---|---|---|
| tuccar | bina `tuccar`, `c_silah`, `c_zirh`, `c_taki`, `c_sarf` | shop.buy, item.sell | pencere/modal kapanınca, ziyaret ≥ 1,5 sn ve karşılama çalmışsa |
| demirci | bina `anvil` | anvil.craft, anvil.reforge (`ok !== false`) | aynı |
| han_sahibi | bina `han` | han.drink | aynı |
| gorev_veren | `ACT.quests` | quest.claim, weekly.claim, quest.bonus | aynı |
| klan_yetkilisi | bina `clanhq`, `k_salon`, `k_hq` | clan.donate, clan.claim, clan.quest | aynı |
| muhafiz | bina `gate` | battle.start (onaydan sonra ziyaret biter, veda çalmaz) | aynı |

2 halk × 6 kişi × 3 an = 36; her birinin harita noktası ve metni var, bina kimlikleri `ui-hub.js`'te, işlem türleri `shared/`
kurallarında var (test). Kurallar: aynı anda tek replik (`tekil: 'npc'`, yenisi eskisini 0,15 sn'de keser — vedanın karşılamayı
kesmesi dahil); karşılama kişi başına 120 sn, onay 8 sn, veda 4 sn'de bir; yalnız `lang() === 'tr'`; kanal susturulmuşsa çalmaz.
Kısmanın bırakılması: her replik kendi süresi + 0,2 sn sonra `setTimeout` ile bırakır (son replik jetonu); pencere replik ortasında
kapanırsa ya da savaş başlarsa replik kesilmez, kısma yine süre sonunda kalkar (en çok ≈4,4 sn). `stopFile` hiçbir yerden çağrılmıyor
(gözlem). Sekme gizlenince zamanlayıcı yine işler: kısma, replik bağlam askıdayken bitmeden kalkabilir (kalıcı kısma oluşmaz).
Tarayıcıda (iki halk): demirci karşılama + veda çaldı, EN'de replik istenmedi (`degisti: false`, S-11 sonrası gerçek ölçüm).
Çalışma zamanı NPC dosyası `npc_neon` teslimiyle eşleşiyor (farklı 3 replikte ilinti 0,98–0,99; `npc` teslimiyle −0,18…0,97).

## 3. Yükseklik ve tepe

Yöntem: `ffmpeg ebur128=peak=true` (bütünleşik LUFS, gerçek tepe dBTP), çözülmüş PCM üzerinde örnek tepesi. Sprite parçaları harita
noktalarıyla kesildi. 0,4 sn'den kısa parçalarda ebur128 bütünleşik değeri −70 döner; o yüzden SFX için iki ölçü: parça süresince
kapısız K-ağırlıklı LUFS ve en yüksek anlık (400 ms) yükseklik. NPC mono: ikili-mono (+3 dB, tarayıcı iki kanala verir).
Tam tablolar: `kanit/ses/tablo_dosyalar.md`, `kanit/ses/tablo_parcalar.md`.

**Etkin düzey = ölçü + 20·log10(kayıttaki kazanç)** (düzeltmelerden sonra; `ses_denetim.mjs` canlı kayıttan hesaplar):

| Grup | n | Ortanca (etkin) | Sapma aralığı | ±3 LU dışı |
|---|---|---|---|---|
| V51 müzik (g 0,93) | 14 | −16,6 LUFS | −0,05 … +0,15 | yok |
| Kısa ezgi s01–s04 (fg 0,8) | 4 | −16,2 | −0,35 … +0,05 | yok |
| Ortam (g·fg) | 22 | −27,05 | −1,95 … +1,65 | yok (düzeltme öncesi: yağmur +5,2, balık −4,4 — S-05) |
| SFX (dosyaya özel çarpan) | 44 | −17,6 kapısız / −15,4 anlık | −4,84 … +3,52 | iki ölçünün ikisinde birden yok; tek ölçüde: yer_sarsintisi −4,8, buz_patlamasi +4,3 (anlık), hancer_kesik +3,5, menu_ac/kapa, kusanim, yetersiz_mana (anlık, 0,24–0,35 sn parçalar), ors_basarisiz −3,7 |
| NPC Elentha / Kragmir (0,95) | 18 / 18 | −13,0 / −12,85 | −0,85 … +0,9 | yok |

Eski müzik (etkin): intro −15,4 (0,83), tema −16,7 (0,62), fragman −14,1 (0,8), eski Boss −15,7 (0,8) — V51 ortancasına ±2,5 LU içinde.
SFX'te kanal temel kazancı arayüz 0,55 / savaş 0,75'tir (kanal kararı; arayüz sesleri ≈2,7 dB alçak); karşılaştırma bu tabana göre.

**Tepe > −1 dBTP** (çözülmüş):

| Dosya | dBTP | Örnek tepe dBFS | Durum |
|---|---|---|---|
| audio/kizil-goz.ogg | +1,0 | +0,92 | **0 dBFS üstü**; master depoda/teslimde yok → yeniden kodlanmadı (A-03). `.mp3` −0,5 |
| audio/arka-plan.ogg | +0,7 | +0,64 | aynı (yalnız dosyalar kapalıyken çalar) |
| audio/boss.ogg | +0,6 | +0,63 | aynı (yalnız dosyalar kapalıyken çalar) |
| v51/muzik/m09_pvp_arena.m4a | +2,5 → **−1,4** | +2,54 → −1,39 | S-09: teslim M4A'nın akış kopyası |
| v51/muzik/m02_kragmir_baskent.m4a | +0,1 → **−1,5** | +0,11 → −1,55 | S-09 |
| v51/muzik/m09_pvp_arena.ogg | −0,7 | −0,75 | 0 dBFS altı; değiştirilmedi |
| v51/muzik/m04_acik_dunya_karanlik.m4a | −0,2 | −0,15 | 0 dBFS altı; değiştirilmedi |
| v51/muzik/s03_seviye_atlama.m4a | −0,1 | −0,14 | 0 dBFS altı; değiştirilmedi |
| audio/arka-plan.mp3, boss.mp3, kizil-goz.mp3 | −0,5 … −0,6 | | eski, değiştirilmedi |

Web Audio yolunda çözülmüş örnekler kayan noktalıdır; 0 dBFS üstü değerler kazanç düğümünden (müzik ≤ 0,93 × kanal 0,5 × ana 0,7)
geçerken kırpılmadan küçülür. "Kırpma", tamsayıya çözen ya da dosyayı doğrudan çalan her yolda oluşur; bu yüzden 0 dBFS üstü ölçü kusur
sayıldı. Tüm NPC parçaları −1,2…−2,6 dBTP, SFX parçaları ≤ −4,0 dBTP, ortamlar ≤ −6,6 dBTP, V51 müzik `.ogg` ≤ −0,7 dBTP.

**Yeniden kodlama belgesi (S-09):** m02 ve m09'un `.m4a` çalışma zamanı kopyaları `v51-ses-hazirla.py` ile teslim M4A'dan (AAC 112k,
−1,5/−1,4 dBTP) ffmpeg `aac` 64k'ya kodlanmıştı; kodlayıcı tepeyi +1,6/+3,9 dB taşırdı. 80k/96k denendi: m09 +0,5/−0,3, m02 −0,3/−0,2
dBTP (yine −1'in üstü). Seçilen: **yeniden kodlama yok** — teslim dosyasının ses akışı `-c copy` ile, üst veri atılarak, `+faststart`
ile konuldu. Çözülmüş PCM teslim dosyasınınkiyle bayt bayt aynı (SHA-256 eşit). Boyut +1,67 MB (1 130 285 → 1 977 949;
1 098 897 → 1 921 974 B). Araç aynı kuralı uygular (64k kodlaması çözülünce > 0 dBFS ise akış kopyası; raporda `m4a_kip`).
Açılış müziği (`audio/intro.*`, `masters/audio/`) değiştirilmedi (SHA testleri geçiyor).

## 4. Döngü dikişleri ve biçimler

Ölçü: son 50 ms / ilk 50 ms RMS farkı; dikişteki örnek sıçraması |x[0] − x[N−1]| (kanal en büyüğü); "oran" = sıçrama / dikiş
çevresindeki ardışık örnek farklarının 99. yüzdeliği. Oran > 2 ve sıçrama > 0,02: olası tık.

**Ortam (AudioBufferSourceNode `loop=true`, karıştırmasız dönüş):** 22 dosyanın 20'sinde en az bir biçimde oran > 2 (en yüksek:
amb_zindan_zkuyu.ogg 40,5, amb_han.ogg 38,9, amb_hava_sis.ogg 31,1, amb_ahir.m4a 28,5). Chromium'un `decodeAudioData` çıktısında da aynı
sıçramalar var (`tarayici_dongu.json`). Teslim QA'sının "dikiş RMS farkı ≤ 1,98 dB" değeri RMS ölçüsüdür; örnek düzeyindeki sıçramayı
göstermez. **Düzeltme S-08** (motor, dosya değişmedi): çözülen tamponun son 40 ms'si ilk 40 ms ile eşit güçte karıştırılır, döngü
40 ms'den başlar (`loopStart`). Sonuç: 44/44 biçimde oran ≤ 0,84 (ffmpeg çözümü) ve Chromium çözümünde sıçrama < olağan p99.
Tablo (ilk 6; tamamı `denetim_tablolari.json → dikis`):

| Ortam | ogg sıçrama (oran) → sonra | m4a sıçrama (oran) → sonra |
|---|---|---|
| amb_zindan_zkuyu | 0,0361 (40,5) → 0,0007 (0,74) | 0,0344 (20,5) → 0,0007 (0,81) |
| amb_han | 0,0783 (38,9) → 0,0003 (0,13) | 0,0114 (2,7) → 0,0002 (0,08) |
| amb_hava_sis | 0,0633 (31,1) → 0,0015 (0,84) | 0,0676 (16,9) → 0,0013 (0,73) |
| amb_ahir | 0,0357 (5,4) → 0,0009 (0,19) | 0,2065 (28,5) → 0,0009 (0,15) |
| amb_yemin_pazari | 0,0130 (1,5) → 0,0028 (0,35) | 0,1181 (13,1) → 0,0026 (0,32) |
| amb_klan_karargahi | 0,0051 (2,3) → 0,0012 (0,56) | 0,0457 (19,1) → 0,0011 (0,52) |

**Müzik (HTMLMediaElement `loop=true`, `audio.js` `mediaPlay`):** dosyaların kendi dikişi: V51 `.ogg`'da m14 oran 5,6, m07/m13 2,5,
m08/m09/m01 2,1–2,4 (teslim Opus kaynağında da m03 3,2, m13 3,5, m14 4,8 — kaynak özelliği). m02 başı/sonu arasında 13,7 dB RMS farkı
(seviye basamağı). Chromium'da öğe döngüsü ölçüldü: dönüş anında en uzun sessiz aralık iki koşuda 2,7–81,5 ms (ortanca 12,1 ms);
28 dosyanın 26'sında başta ve sonda |x| < 1e-4 olan örnek yok; m02/m09 `.m4a` (teslim kopyası) sonunda 455 örnek (9,5 ms). Yani boşluğun
en az büyük kısmı öğe döngüsünden geliyor. Açık: A-01. (`tarayici_dongu_kosu1.json` m02/m09 `.m4a` için S-09 öncesi dosyaları ölçtü.)

**ogg / m4a eşitliği:** ffmpeg çözümünde m4a 0–768 örnek uzun (sondaki AAC dolgusu edit list ile kırpılmıyor; en çok m13 768 = 16 ms);
Chromium `decodeAudioData` ortam m4a'larını ogg ile aynı uzunlukta çözüyor (dolguyu kırpıyor). Edit list yok sayılırsa her m4a'da başta
1024 örnek (21,3 ms) ön dolgu var (`m4a_editlistsiz_fazla_ornek`); bunu kırpmayan bir çözücüde 21 ms boşluk + kayma olur (Safari ölçülmedi).
Sprite parçalarında ogg↔m4a kayması 0…4 örnek.

**Biçim seçimi:** `DOSYA_UZ` = `canPlayType('audio/ogg; codecs=opus')` ise `.ogg`, AAC ise `.m4a`, ikisi de → `['.ogg', '.m4a']`
(Opus önce). Tampon dosyaları: çözülemeyen biçimde sıradakine geçer (`loadFile`). Akış müziği: öğe `error` verirse `urls` listesinde
sıradakine geçer — V51 parçalarında vardı, eski dört parçada yoktu (S-07). Opus bildirmeyen tarayıcı (eski iOS Safari) doğrudan `.m4a`
alır (`test/birim/v51_ses.mjs` `aac` kipi). Chromium: opus "probably", aac "probably"; 22 ortam + 4 kısa ezgi + 3 sprite iki biçimde
de çözüldü (0 hata).

## 5. Mobil / başarım

| Konu | Bulgu |
|---|---|
| Çözülmüş PCM (48 kHz float32) | SFX sprite 20,7 MB · NPC sprite 10,9 MB (Elentha) / 9,0 MB · kısa ezgi 3,65 MB / adet · ortam 9,7–12,3 MB / adet (22'si 260 MB) · müzik çözülmez (akış) |
| Kararlı durum (SFX + NPC + yer ortamı + hava + 1 kısa ezgi) | 59,9 MB < `BUF_SINIR` 64 MB (test) |
| Yer değişimi anı (+ sönen 2 ortam, ≤ 0,9 sn) | ≈ 84,5 MB geçici (A-04) |
| Önbellek sınırı | LRU; önceden çalmakta olan döngünün tamponunu da atabiliyordu (S-10). AudioContext 44,1 kHz ise ×0,919 |
| Tembel yükleme | Hiçbir dosya ilk dokunuştan önce inmez: `loadFile` bağlam (`ac`) yoksa çıkar; döngüler bağlam açılınca başlar; SFX sprite ilk dokunuştan 1,5 sn sonra; `sw.js` ve `index.html` ses önden indirmez; müzik öğeleri `preload='none'`, yalnız çalan parça (Range) iner |
| Ses sınırı | `Gate`: toplam 20, kanal ui 7 / battle 12 / amb 10 / music 4 / voice 2; saniyede jeton ui 14 / battle 16 / amb 12. Döngülerin seyrek olay sesleri ve `playFile` (NPC) bu sınırdan geçmez; NPC'yi `tekil` sınırlar. Öğe havuzu `MEDIA_CAP` 4 |
| Sekme gizlenince | `ac.suspend()`, döngü zamanlayıcısı durur, çalan müzik öğeleri `pause()`; görünür olunca `resume()` + `play()` |
| Bağlam askıya alınırsa (iOS "interrupted") | `live()` yanlış → yeni sesler atılır (birikip açılışta üst üste çalmaz); sıradaki dokunuş `unlock()` ile açar; müzik öğesi bu sürede ilerler (kaldığı yerden değil, daha ileriden sürer) |
| Otomatik çalma kilidi | `pointerup/touchend/keydown/click` (capture) → `AudioContext` kurulur, `resume()`, 1 örneklik sessiz tampon; ilk 2 öğe sessiz WAV ile "kutsanır" (iOS öğe başına hareket ister). 3. ve 4. öğe dokunuş dışında kurulursa iOS'ta `play()` reddedilebilir; sıradaki dokunuşta yeniden denenir (A-06) |

## 6. Savaş olayı → animasyon / ses

`shared/battle.js` olayları, `js/combat.js` (salt okundu) oynatımı, `js/sfx.js SFX` kancaları:

| Olay | Animasyon / efekt (combat.js) | Ses | Zamanlama |
|---|---|---|---|
| `wave` n=0, Boss | birimler 0,5 sn kayarak girer; Boss tanıtımı: 0,1 + 1,5 sn bekle, kart, +0,7 sn `EVENT_FX.boss` | bt.boss (kükreme dosyası) olay anında; müzik Boss ezgisine 2,5 sn'de geçer | kükreme Boss efektinden **2,3 oyun-sn önce** (÷ hız) — A-05 |
| `wave` n>0 | şerit + 0,5 sn, kayma, Boss ise +0,6 + 0,7 sn sonra efekt | Boss: bt.boss (efektten 1,8 oyun-sn önce); değilse bt.wave | şeritle aynı an |
| `wave` restore (raunt) | A tarafı dirilme efekti | bt.wave | |
| `turn` | `EVENT_FX.turn` | yok (tasarım) | |
| `turn.ticks` | yüzen yazı + `fxOfTick` | bt.tick.* ; ölüm: mob.death / hero.death (+0,12 sn) | S-03 öncesi her zaman sentez bt.death |
| `turn.skip` / `enrage` | efekt + yazı | STATUS_SFX (×0,7) / bt.enrage | |
| `skill` | özel yetenekte şerit + yakın çekim (0,2/0,35 sn bekleme), hareketler | bt.special yetenek başında; hareket sesi hareket çağrısında (swing/shoot/whirl/stomp/castSpell/raiseArms); meteor: hazırlık + bt.meteor (+0,22 sn) | isabet sesi `applyFx` anında (çarpma karesi) |
| fx `dmg` | vuruş, yazı, kıvılcım/kritik/ölüm efekti | isabet / emilme + kritik + ölüm (+0,12) + yaratık/kahraman vurulma (+0,05) | aynı kare |
| fx `heal`, `st`, `resist`, `cleanse`, `revive`, `phase`, `det`, `guard`, `strip`, `ward` | her biri efektli | her birinin sesi (iyi durum etkilerinin dördü önceden lanet sesiydi — S-12) | |
| fx `tm` (sıra çubuğu) | efekt | yok (tasarım) | |
| fx `pet` (yoldaş güçlendirmesi) | yalnız yazı | yok | |
| `pet` (yoldaş hamlesi) | şerit + `EVENT_FX.skill` | şerit/efekt için yok; alt etkiler `applyFx` ile sesli | A-07 |
| `bdw` rise / mend | dirilme / şifa efekti | **yoktu** → bt.revive ×0,8 / bt.heal ×0,6 (S-04) | |
| `bdw` round, `bannerPoint` | şerit | yok | A-07 |
| `pot` (iksir) | şifa efekti | bt.heal | |
| `lastStand` | combat.js işlemiyor (efekt de yok) | yok | gözlem |
| savaş sonu | kazananlar sevinir, `EVENT_FX.victory/defeat` hemen | zafer/yenilgi ezgisi sunucu sonucu gelince (`battle.finish`; Kristal Nöbeti `coop.done` — S-02); ganimet nadirliği +0,9 sn | ezgi efektten ağ gecikmesi kadar sonra |

İki kez çalma: hareket sarmalayıcısı `f.sfx` bayrağıyla bir kez kurulur; savaş arayüzü düğmeleri `data-a` taşımadığı için dokunuş
sesi tek; aynı adın arka arkaya isteği `gap` ile süzülür. Bulunan tek çift çalma riski 9 sn'lik kısa ezgilerdi (S-06).

## 7. Kullanım hakları — kayıtlar

**Depoda olan:**
- `masters/OKU.md`: açılış müziği master'ının SHA-256'sı (teslim adı FABLE_ORIJINAL_ACILIS.mp3) ve "beste/kayıt değiştirilmez" notu; lisans/sahiplik metni yok.
- `oyun-son/js/sfx.js` başlığı: sentez seslerin kodla üretildiği ve başka eserden alınmadığı beyanı (yazarın beyanı); sfx.js: `kizil-goz` "kullanıcının verdiği parça (Under the Crimson Eye)".
- `oyun-son/_tasarim/v51-teknik/ses_hazirla_raporu.json`: 18 müziğin teslim OGG/M4A SHA-256'ları ve ortam dosyalarının SHA-256'ları (köken bağı; lisans değil).
- `docs/fable/FABLE_NIHAI_RAPOR.md` ve `_tasarim/araclar/fable/matris.py` P34-B10: "müzik dosyalarının lisans belgesi" ve "lisans/üretim kayıtları" AÇIK, kullanıcıda.

**Depoda olmayan, teslim girdilerinde olan** (`korant_work/ses/*/LICENSE_MANIFEST.json`, depoya kopyalanmamış):
- 18 müzik (OGG ve M4A paketleri): `model: ACE-Step 1.5 XL`, `license_type: MIT License (Commercial Use Permitted)`, kaynak URL github.com/ace-step/ACE-Step-1.5; `preserved_original: audio/intro.mp3`.
- 22 ortam + 48 SFX: `origin: 100% Original Procedural DSP & Foley Synthesis`, `license_type: CC0 / Commercial Game Use Permitted Without Attribution`, `paid_tools_used: false`.
- 36 NPC (iki teslim, `npc` ve `npc_neon`): `model: ACE-Step 1.5 XL`, MIT; her replikte `source_recording` (ör. "Hoş geldin yolcu.mp3") ve SHA-256. Aynı teslim kümesindeki `as/NPC_SESLENDIRME_SENARYO_VE_KAYIT_PLANI.json` 36 repliği "URETILMEDI — harici seslendirme veya onaylı TTS gerektirir" diye listeliyor.

**Eksik (bulunamadı):** `kizil-goz`, `arka-plan`, `boss` için köken/lisans kaydı; açılış müziğinin lisans/sahiplik kaydı; NPC
`source_recording` MP3'lerinin kökeni, seslendiren kişi/model ve ses kullanım izni; teslim manifestlerinde geçen MIT lisansı modelin
koduna atıf yapıyor — üretilen çıktıların kullanım hakkına dair ayrı bir kayıt yok. Lisans manifestlerinin depoda bir kopyası yok.
Bu bölüm hukuki değerlendirme değildir; yalnız hangi kaydın nerede olduğunu listeler.

## 8. Kusurlar

### Düzeltilenler

| No | Dosya / satır | Kusur | Düzeltme | Kanıt |
|---|---|---|---|---|
| S-01 | `js/sfx.js:544,552` (önce :535) | Mühürlü Oda (`seal`) Boss evresi zindan ezgisi (m06) çalıyordu; öbür zindan kipleri m07 | `BOSS_GENEL` kümesine `seal` | ses_denetim A |
| S-02 | `js/sfx.js:523` | Kristal Nöbeti `coop.done` ile biter; zafer/yenilgi ezgisi hiç çalmıyordu | `ACTION_SFX['coop.done']`; yalnız savaş ekranı görünürken (lobide süre dolunca sessiz) | ses_denetim B |
| S-03 | `js/sfx.js:580,613` (önce :593) | Süren hasarla ölümde sentez `bt.death` (dosyası yok); doğrudan vuruşta yaratık/kahraman ölüm dosyası | `deathOf(unit)` | ses_denetim B |
| S-04 | `js/sfx.js:610,620` | Anıt Savaşı `bdw` rise/mend: efekt var, ses yok | bt.revive ×0,8 / bt.heal ×0,6 | ses_denetim B |
| S-05 | `js/sfx.js:414-415` | `amb.icm.balik` g 0,5 (sentez yedeği için) dosyaya da uygulanıyordu (etkin −4,4 LU); yağmur dosyası +5,2 LU | `V51_AMB_FG`: balık fg 2 (net 1), yağmur fg 0,55 | ses_denetim C |
| S-05b | `js/sfx.js:398-399` | yildirim_carp (cast.bolt) iki ölçüyle −5,8 / −3,9; golge_gizlen −3,9 / −3,5 LU | `V51_FG_DUZELT` ×1,57 / ×1,5 (küçük sapma kadar) | ses_denetim C |
| S-06 | `js/sfx.js:401` | 9–9,5 sn'lik kısa ezgiler `gap` 600–3000 ms: ör. ui.horn (kahraman alımı, klan katılımı) üst üste çalabiliyordu | `gap ≥ dosya süresi` | ses_denetim B |
| S-07 | `js/sfx.js:21,368-372` | Eski dört akış parçasında biçim yedeği yoktu: Opus "maybe" deyip çözemeyen tarayıcıda açılış müziği sessiz kalırdı | `urls: [ogg, mp3]` (dosya değişmedi) | kod |
| S-08 | `js/audio.js:285-302` | Ortam döngüsü karıştırmasız dönüyor; dikişte sıçrama 20/22 dosyada olağanın 2–40 katı | `dikisYumusat` 40 ms eşit güç + `loopStart` (bellekte, tampon başına bir kez) | ses_denetim D, tarayici_dongu |
| S-09 | `audio/v51/muzik/m02_kragmir_baskent.m4a`, `m09_pvp_arena.m4a`; `_tasarim/araclar/v51-ses-hazirla.py` | 64k AAC kopyaları çözülünce +0,11 / +2,54 dBFS | teslim M4A akış kopyası (yeniden kodlama yok); araç aynı kuralı uygular | bölüm 3 |
| S-10 | `js/audio.js:262-268` | Önbellek sınırı çalmakta olan döngü/ses tamponunu atabiliyordu (bellek boşalmaz, dönüşte yeniden indirme+çözme) | kullanımdaki tabanlar atılmaz | ses_denetim E |
| S-11 | `test/tarayici/v51_ses_yaratik.js` | EN denetimi `setLang`'ı (async) beklemiyordu: replik o an TR'de çalıyor, test yine geçiyordu (`degisti: true`) | `await` + `!degisti` koşulu | tarayici_v51_*.json |
| S-12 | `js/sfx.js:428-429` | `armorUp`, `hpUp`, `strUp`, `resUp` (iyi etkiler) tabloda yoktu → lanet sesi (`bt.debuff`) | tabloya eklendi (+ `weakP`, `hpDown`) | ses_denetim B |

### Açık bırakılanlar

| No | Yer | Bulgu | Neden açık |
|---|---|---|---|
| A-01 | `js/audio.js:540` `m.el.loop = true` | Müzik akış döngüsünde Chromium'da 2,7–81,5 ms sessiz aralık (ortanca 12 ms) her ≈130 sn'de | Örnek doğruluğunda dönüş için parçayı tümüyle çözmek gerekir (≈51 MB / parça); iki öğeyle çapraz solma vuruşu kaydırır. Diğer tarayıcılar ölçülmedi |
| A-02 | V51 müzik dosyaları | Dosyaların kendi dikiş sıçraması (m14 oran 5,6; m07/m13 2,5; teslim kaynağında da) ve m02'de 13,7 dB başlangıç/bitiş farkı | Kaynak özelliği; yeniden kurgu/kodlama gerektirir, kurallar gereği dosya değiştirilmedi |
| A-03 | `audio/kizil-goz.ogg`, `arka-plan.ogg`, `boss.ogg` | Çözülünce +0,6…+0,9 dBFS | Master depoda ve teslim girdilerinde yok; MP3'ten yeniden kodlamak "master'dan" değildir |
| A-04 | `js/audio.js` önbellek | Yer değişimi anında ≈84,5 MB geçici çözülmüş PCM (48 kHz) | Gerçek cihaz belleği ölçülmedi; tasarım kararı (SFX'i stereo 54 sn tek tampon) |
| A-05 | `js/sfx.js` `SFX.event` wave | Boss kükremesi Boss efektinden 2,3 / 1,8 oyun-sn önce | Giriş anında mı efekt anında mı olacağı tasarım kararı; combat.js salt okunur |
| A-06 | `js/audio.js` `mediaUnlock` | iOS'ta dokunuş dışında kurulan 3./4. müzik öğesi `play()` reddine düşebilir (sonraki dokunuşta düzelir) | Cihazda doğrulanamadı |
| A-07 | combat.js olayları | `bannerPoint`, `bdw round`, yoldaş hamlesi şeridi: efekt/şerit var, ses yok | Hangi sesin uygun olduğu tasarım kararı; yeni dosya yok |
| A-08 | `js/ui-ses.js scene()` | Zafer Anıtı iç mekânı ve Klan toprağı için ayrı ortam yok (başkent ortamı + başkent ezgisi; Anıt'ta süzgeç yok) | Ses varlığı teslim edilmedi |
| A-09 | Lisans kayıtları | Bölüm 7'deki eksikler | Kayıt uydurulmaz; kullanıcıda |

## 9. Dinlemeden doğrulanamayanlar

- Hiçbir parçanın kulağa nasıl geldiği: müzik/ortam/NPC/SFX denge yargısı, düzeltilen kazançların (S-05) algıda doğru olup olmadığı.
- Ölçülen dikiş sıçramalarının duyulur tık olup olmadığı ve 40 ms yumuşatmanın duyulur bir iz bırakıp bırakmadığı (eşit güç karışımı
  ilintili içerikte ≤ +3 dB, 40 ms).
- Müzik akış döngüsündeki 3–80 ms aralığın duyulup duyulmadığı; Safari/iOS/Firefox'taki karşılığı (yalnız Chromium ölçüldü).
- m4a ön dolgusunu (1024 örnek) Safari'nin kırpıp kırpmadığı.
- NPC metinlerinin telaffuzu/anlaşılırlığı (teslim manifesti "dinlendi" diyor; doğrulanmadı), kısmanın −6/−4 dB'sinin yeterliliği.
- Animasyon ile sesin algısal eşzamanlılığı (yalnız koddaki gecikmeler listelendi).
- Gerçek cihazda bellek, iOS kilit/kesinti davranışı.

## 10. Koşturulan denetimler

| Denetim | Sonuç |
|---|---|
| `node --experimental-default-type=module test/birim/ses_denetim.mjs oyun-son` | 1056 geçti, 0 kaldı |
| `test/birim/v51_ses.mjs` | 301 geçti, 0 kaldı |
| `test/tarayici/ses_grafik.js` (8774) | 9/9 |
| `test/tarayici/v51_ses_yaratik.js sancak` / `ocak` | geçti / geçti (ocak ilk koşuda 50 sn savaş süresi içinde bitmedi — yük ≈6,4 iken; ikinci koşu geçti, kanıt ikinci koşu) |
| `test/tarayici/ses_dongu.js` (kendi Range sunucusu, 8775) | 58/58 çözme, 44/44 dikiş; akış boşluğu ölçüldü |
| `bash test/calistir.sh` (tarayıcısız) | 33/34 geçti; `KORANT_V11_PVP_DISPATCH` 170 sn zaman aşımı (yük ≈6,4, boş günlük). Tek başına 600 sn sınırla: geçti, 148 sn (yalnız `shared/` okur; bu iş `shared/`'a dokunmadı). `birim/ses_denetim`, `birim/v51_ses` geçti |

## 10.12 ek — ses ön denetimi bulgularının kapatılması

Hiçbir değişiklik **kulakla doğrulanmadı**; aşağıdakiler ölçüm, kod okuma ve birim testidir.

### Tepe (true peak) düzeltmesi

Opus dosyalarında kazanç kayıpsız uygulandı (`tools/ses/opus_kazanc.py`: OpusHead çıkış kazancı; yalnız 2 bayt + sayfa CRC değişir, ses verisi yeniden kodlanmaz). Ölçüm `tools/ses/ses_olc.py` (ffmpeg ebur128), ham `docs/fable/kanit/ses/olcum_ham.json`.

| Dosya | Kazanç | TP önce → sonra (dBTP) | LUFS önce → sonra | Not |
|---|---|---|---|---|
| `audio/kizil-goz.ogg` | −2,2 dB | +1,0 → −1,2 | −12,2 → −14,4 | 24 kırpık örnek → 0; korunan `.mp3` dokunulmadı |
| `audio/v51/muzik/m09_pvp_arena.ogg` | −0,5 dB | −0,7 → −1,2 | −15,8 → −16,3 | |

İstisna kalanlar (`test/birim/ses_denetim.mjs` `TP_ISTISNA`, diğer her dosya ≤ −1 dBTP ve kırpık örnek 0):

| Dosya | TP (dBTP) | Neden |
|---|---|---|
| `audio/kizil-goz.mp3` | −0,5 | Korunan özgün varlık; değiştirilmez. Oyun Opus destekli tarayıcıda `.ogg`'u çalar. |
| `audio/v51/muzik/m04_acik_dunya_karanlik.m4a` | −0,2 | AAC'de kayıpsız kazanç yok. Yeniden kodlama denemesi tepeyi yükseltti: −1,2 dB → **+1,0 dBTP**, −1,6 dB → **+0,3 dBTP** (ölçüldü). Mevcut kopya en düşük tepeli seçenek. |
| `audio/v51/muzik/s03_seviye_atlama.m4a` | −0,1 | −1,2 dB yeniden kodlama −0,4 dBTP; −1,6 dB −1,6 dBTP'ye iner ama ikinci kayıplı kuşak ve `.ogg` (−14,6 LUFS) ile 1,7 LU ses yüksekliği farkı (−16,3 LUFS) doğar. Yedek kopya (Opus çalmayan tarayıcı) için bu bedel seçilmedi. |

`decodeAudioData` float çözer; bu iki AAC'nin −0,1/−0,2 dBTP tepesi 0 dBFS altında olduğundan en yüksek ayarda (ana 1 × müzik 1) bile çıkışta kırpılmaz; varsayılan ana 0,7 × müzik 0,5'tir (`audio.js AUDIO_DEFAULTS`). Bu bir hesap/kod okumasıdır, dinleme değildir.

### Kod düzeltmeleri

- **Zafer kilidi:** `audio.js` `Gate.release(name)`; `stop()` kilidi bırakır. Önceden `bt.victory` durdurulsa da ≈9,6 sn yeniden çalınamıyordu.
- **Baskın/klan boss bitişi:** `sfx.js` `'battle.finish'` → Baskın ve klan boss sonunda `ui.reward`.
- **Sessiz eylemler:** Keşif, Hızlı Av, balık, aylık giriş, ana görev, Destan, Han, Ahır, Zafer/çevrimiçi/rütbe ödülleri, Nöbet ödülü, promosyon, Karaborsa ve NPC alım/satımı ses eşlemesi aldı; `collection.claim` (koleksiyon ödülü) da eklendi.
- **Ölü eşlemeler silindi:** `idle.collect`, `farm.start`, `farm.collect`, `hero.recruit`, `hero.rename` (shared'de işlemi yok ya da kaldırılmış). `test/birim/ses_on_denetim.mjs` bölüm 9: her `ACTION_SFX` anahtarı `shared/`'da gerçek bir işlem olmalı (sahte anahtar karşı durumu yakalanıyor).
- **Kristal Nöbeti sonucu:** `ui-nobet.js` sonucu `coop:<id>` kimliğiyle gösterir; `ui-ses.js` aynı kimlikle tekilleştirir (önce `id: 0` her ortak savaşı aynı sonuç saydırıyordu).
- **Ayarlar → Dene:** müzik kanalı `s03_seviye_atlama`, ses kanalı halka göre tüccar karşılaması çalar; kayıtlı ses dosyaları kapalıysa TR/EN açıklama gösterilir.
- **Sunucu:** `.m4a` → `audio/mp4` MIME; derleme kimliği `shared/ + js/ + css/ + index.html` özetinden.
- **Servis çalışanı ve Range:** `sw.js` Range başlıklı isteği artık hiç karşılamaz (tarayıcı doğrudan ağa gider). Not: eski kod da yalnız `status 200` yanıtı önbelleğe alıyordu, yani 206 yanıtın önbelleğe girip bozulduğu iddiası doğru değildi; gerçek risk, önbellekteki tam 200 yanıtın parçalı isteğe verilmesiydi. Servis çalışanı yalnız üst pencerede ve https/localhost'ta kaydedilir; yapıt derlemesinde yoktur. `DD_BUILD`'i dolduran bir araç depoda yok (dosya başı yorumu düzeltildi): her yayında önce ağ.

### Bu ekte koşulan denetimler

| Denetim | Sonuç |
|---|---|
| `node --experimental-default-type=module test/birim/ses_denetim.mjs oyun-son` | 1140 geçti, 0 kaldı |
| `node --experimental-default-type=module test/birim/ses_on_denetim.mjs oyun-son` | 168 geçti, 0 kaldı |
| `node --experimental-default-type=module test/birim/v51_ses.mjs oyun-son` | 301 geçti, 0 kaldı |

Koşulmadı: tarayıcı ses testleri (`ses_grafik`, `ses_dongu`, `v51_ses_yaratik`), dinleme, gerçek cihaz.
