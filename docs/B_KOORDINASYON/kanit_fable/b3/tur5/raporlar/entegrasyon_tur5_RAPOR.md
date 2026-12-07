# B3 Tur 5 — ENTEGRASYON raporu (Batu adına, 07.12)

Depo /home/user/korant-online-v51-team-b, dal team-b/batu-devam (HEAD 07a012a üstünde, commit YOK). Git yazma, paketleme, B2 alanı
(shared/**, combat.js, world.js, sunucu/**), tools/denge, test/** yazımı YOK. Karakter_Ustalik ve Yükleme armalarına dokunulmadı.
Bütün çekimler kaynak sayfadan (http://localhost:8765/kaynak.html, `tools/p35/cek.js`, EN için cek.js'in 8. argümanı `en` →
localStorage `dd_lang`) alındı ve açılıp bakıldı. Kök: `/tmp/claude-0/s/353143847047/scratchpad/b3/ent5/`.

## 1. Uygulanan / uygulanmayan
| İş | Durum | Not |
|---|---|---|
| 1 Kader Çarkı `wh-pool` (G5) | UYGULANDI, değiştirilerek | `WHEEL.pool` (shared/content.js) okundu: Usta Bileği Taşı (stone g2) 30, 3 İnce Bileği Taşı (stone g1) 25, Nadir kademe eşyası (gear) 22, Uğur Muskası (charm) 15, 20 Yakut 6, Eşsiz eşya 2 → toplam 100. G5'in `'stone','stone'` eşlemesi YANLIŞTI: `ri('stone')` = Kaba taş görseli (tas-kaba). Bu yüzden sabit dizi yerine türe göre seçen `WH_IC(x)` yazıldı: stone → `'stone'+g` (stone2 = tas-usta, stone1 = tas-ince; RES_PNG'de var), gear → sword, charm → charm, yakut → gem (oyunda Yakut simgesi `ri('gem')`), unique → star. Yüzde `whPct = round(100·w/toplam)` (bugün w ile aynı). `title` `esc()` ile. Sonuç ekranında (`wheelLast`) ve animasyonda liste çizilmez (G5 önerisi gibi). |
| 2 Posta "Tüm ekleri al" `ekli > 1` → `ekli` (G3 (2)) | UYGULANDI | `ACT.mailClaimAll` ekli postaları `filter` ile tek tek `mail.claim` eder; tek ekte de doğru çalışır (koddan). Çekimde 1 ekli postada düğme görünüyor (`tr1/M_Posta.jpg`). |
| G3 (1) liste kartında konu yerine tür, (3) bilgi notu | UYGULANMADI | Talimat gereği (metin değiştirme / doğrulanmamış beyan). |
| 3 Takvim 7. gün "· Büyük Ödül" | UYGULANDI | Veri doğrulandı (shared/meta.js CAL7): 7. gün tek 3 kalemli gün — kademe eşyası (gear, tek bu günde) + 50 Yakut (diğer günlerde en çok 20) + Mühür Taşı (tek bu günde); kart zaten `big` sınıflı. `<small>7. gün<b class="cal7-buyuk"> · Büyük Ödül</b></small>`. 4 kombinasyonda tek satır, kesilmiyor (`tr1/M_Takvim.jpg`, EN "Day 7 · Grand Prize" `en2/M_Takvim.jpg`). |
| 4 EN sözlüğü | UYGULANDI (kısmen; §3) | |
| 5 EN 667 kesilmeleri | 4/4 düzeldi + 2 ek (§3) | |
| 6 Ortak kaydırma maskesi | DEĞİŞİKLİK GEREKMEDİ | §4 |
| 7 Genel duman | YAPILDI | §5 |

## 2. Değişen dosyalar
- `oyun-son/js/ui-town.js` (kilit5/ui-town.js G1'de duruyor; entegratör olarak yazıldı): `WH_IC`, `whPct`, `ACT.wheel` render'a `ul.wh-pool`; Posta `ekli > 1` → `ekli`. `.mjs` kopyası `node --check` GEÇTİ.
- `oyun-son/js/ui-kalicilik.js`: cal7 7. gün etiketi. `node --check` GEÇTİ.
- `oyun-son/js/i18n/en-ui.js`: EN_UI sonuna "B3 tur 5 entegrasyon" bölümü, EN_EXTRA sonuna 2 kalıp, Han çorbası karşılığı kısaltıldı, EN_CTX 'Açık' Destan çipi. `node --check` GEÇTİ.
- `oyun-son/css/b3-fable.css`: yeni §7 (yalnız `html.lang-en`, çoğu `.narrow`); §6 maske değişmedi.
- DİKKAT (kabul için): `kaynak.html`'de b3-fable.css b3-g1..g5'ten ÖNCE yükleniyor (dosya başındaki "Kaynak sırası: en son" notu artık doğru değil). §7 kuralları bu yüzden yalnız özgüllükle kazanıyor; hepsi çekimle doğrulandı.

## 3. EN
**Eklenen karşılıklar:** `Başlangıç saati` → Start time · `{0} dilim daha ▾` → `{0} more period ▾|{0} more periods ▾` (+ `0 dilim daha ▾`) ·
`Çarkın ödülleri` → Wheel rewards · `Büyük Ödül` → Grand Prize · `Oyna` → Play, `Yeniden oyna` → Play again (Vahran Destanı "OYNA") ·
`Gölge: {0}`, `Zemin lekesi` → Ground blot, `Efektler: {0}` → Effects: {0}, `Sade` → Simple (Ayarlar önizleme çipleri) ·
`{0} · {1} G / {2} M / {3} B` ve `{0} G / {1} M / {2} B` → W / L / D (Meydan lig satırı; Tur 4'te gözden kaçan Türkçe kısaltmalar) ·
`Kral Volgar` → King Volgar (ui-hub.js `'Kral ' + ad` tek düğüm; "Kral Edran" en-content'te zaten vardı) · EN_CTX `Açık` `.dsx-ft .chip` → Open (Destan bölüm çipi "On" görünüyordu).
Han: "Instant +35 Energy (does not exceed max energy)" → "(up to max energy)" (aynı anlam; 667 kartına sığması için; CSS ile sığmıyordu).

**Bilinçli olarak değiştirilmeyenler (sözlük kararı):** "Akçe", "Otağ", "Başbuğ", "Demirdiş" (ve Volgar/Edran) — `docs/fable/ICERIK_KAPANIS.md` §2 ve
`test/dil/en_kaynak.mjs` KORUNAN listesinde; en-ui.js başlığı "özel adlar (Akçe, Yakut, Başbuğ…) Türkçe kalır". Sözlükteki mevcut karşılık
Türkçe sözcüğün kendisi olduğundan EN'de aynen kalır (Akçe: Karakter oluşturma, Han "DRINK · 600 AKÇE"; Otağ düğmesi/başlığı; Başbuğ sekmesi).
Değiştirmek kullanıcı kararı.

**Kaynağı i18n'in yazamadığı yerde:** Sunucu seçimi "SUNUCU SEÇİMİ / Sunucu Adı / Durum / Nüfus" — panel görselinin (P23 `PNG.panel`) içine
çizili; DOM'daki `h2.sv-head` gizli ve zaten çevriliyor ("Server Select"), satırlar çevrili (Active/High). Düzeltme yeni görsel ister → V15.

**Denetim:** `node test/dil/en_kaynak.mjs oyun-son` → önce `cevrilmemis 2` (`{0} dilim daha ▾`, `Başlangıç saati`), sonra **`cevrilmemis 0`**
(toplamParca 7934, kapsamDisi 116). `--yarim` raporu (yalnız rapor): 15 aday, hepsi önceden var (shared/skills.js describe parçaları, ui-core.js:129, ui-klan.js:332, ad-zar), bu turun dizgileri yok. `tools/i18n-check.js` depoda yok.

**667 EN kesilmeleri (b3-fable.css §7, yalnız EN):**
| Bulgu | Durum | Kanıt |
|---|---|---|
| Profil "MEMBERSHIP: NO…" | DÜZELDİ — sütunlar `auto`, yazı 11,5 px, satır 17 px (düğme TR gibi 45 px) | `t_prof.png` (kaydırılmış), ölçüm: 152 px düğme / 124 px iç |
| Takvim ödül çipi CLAIM REWARD altında (880+667) | DÜZELDİ — düğme dolgusu 8 px, çip 11 px | `en2/M_Takvim.jpg` (4 komb.) |
| Meydan "50 pts to the Silver league…" sağda kesik | DÜZELDİ — satır arma sütunundan başlar; "10/10 hak" → "10/10" + altında "tokens" | `en2/M_MeydanD.jpg` |
| Han "Instant +35 Energy…" düğme altında | DÜZELDİ — kısa EN karşılığı (880'de iki satıra sarar, kesik değil) | `en2/M_Han.jpg` |
| EK: Kristal Nöbeti 667 alt kutu ("Start time 03:20") çerçeve altında | DÜZELDİ — EN'de dikey aralıklar sıkıldı (iki satırlı Empowerment enjekte edilerek de denendi) | `nb_zoom.png`, `t_nb_en_o.png` |
| EK: Kristal Nöbeti 667 kayıt evresi "REGISTRATION OPEN · N SENTINELS" sütundan taşıyor | DÜZELDİ — EN'de iki satıra kırılır | `t_nb_reg.png` |

**Kalan EN bulguları (düzeltilmedi):**
- Başkent HUD Kragmir 667 EN OLCE: "King's Pavilion" 81×41 ve "Inn" 48×41. Uzun EN etiketleri ("King Volgar", "Victory Monument") komşu etiketin üst 3 px'ini örtüyor; TR'de OLCE boş. Tur 5'ten önce de vardı (`en0`). Etiket yerleşimi ui-hub/hub2d'de, risk alınmadı.
- Kader Çarkı 880 EN: "WHEEL OF FATE" plakası üçüncü parça çipinin ("30") üstüne biniyor (TR'de yok). 667'de sorun yok.
- Vahran Destanı 667 EN: "VAHRAN: ASHES OF HISTORY" başlığı sütunun sağ kenarına dayanıyor (kesik değil).
- Sunucu seçimi görsel içi Türkçe başlıklar (V15). Sohbetteki Türkçe iletiler oyuncu içeriği.

## 4. Ortak kaydırma maskesi (G1 bilgisi)
667'de iki halkta çekilip bakıldı (`mask0/`), ayrıca kaplar ölçüldü (`j_mask.js`): Pazar `#pzlist` taşmıyor (sayfalı, tam satır) → maske yok, son satır net;
Bölgeler `.stg` maske listesinde değil (G2'nin kaydırma çubuğu animasyonu) → son satır net (Bölge 4 dahil); Diyarın Hâli `.wfcs` maske listesinde değil;
Sohbet `#chlist` açılışta sona kaydırılı → kaydırma zaman çizelgesi %100 → maske kalkar; Koleksiyon `section#page` maskeli ama alt şerit
(Silahlar…Sadece eksikler) yakın planda tam ve soluk değil, liste bilinçli olarak görünür alanın altında başlıyor. Görünür kesik/soluk son satır
bulunmadığı için ortak katmana dokunulmadı.

## 5. Genel duman (TR, 667×375, iki halk)
`devir/araclar/liste.js` (45 ekran: 32 pencere + 13 iç mekân; talimattaki "55" bu listede 45) + OLCE `devir/araclar/olce.js`, `cek.js`, tek oturum:
- **OLCE: yalnız Karakter (Karakter_Ustalik) — `kxSlot 34×33`, `kx-plus 41×22`, `kxF 36×44` ×2 (iki halkta aynı, bilinen kullanıcı kararı). Diğer 44 ekran BOŞ.**
- Konsol (pageerror) hatası: YOK (cek.js "HATALAR" satırı yazmadı). Başkente giriş iki halkta başarılı.
- 90 görüntü 8 temas sayfasında açılıp bakıldı (`duman/S_*.jpg`); bozulma görülmedi.
- Ek TR 4 kombinasyon (Takvim, Posta, Meydan, Profil, Çark, Han): `tr1/M_*.jpg`, OLCE boş. Ek EN 4 kombinasyon (10 ekran): `en2/M_*.jpg`, OLCE yalnız yukarıdaki Hub/ocak/667.

## 6. Kabul çekimi notları
- Paket ESKİ: ui-town.js (G1 Pazar + Çark + Posta), ui-kalicilik.js, en-ui.js, ui-battle/zindan/nobet/dunya/yetenek (gruplar) ve CSS → kabulden önce paket yeniden üretilmeli (paketleme yapılmadı).
- Çark: varsayılan durumda 6 simge + yüzde çarkın üstünde; bir mücevher kırılınca (sonuç ekranı) liste gizlenir, "Mücevherlere dön" ile geri gelir.
- Takvim: "7. gün · Büyük Ödül" yeni TR dizgisi (EN "Day 7 · Grand Prize").
- Kristal Nöbeti EN düzeni evreye bağlı (kayıt açık / sürüyor + kayıtsız); iki evre de denendi.
- Kilit dizinleri `K/kilit5/` (ui-town.js G1, ui-battle/zindan/nobet G2, ui-dunya G5, ui-meydan G3) hâlâ duruyor; temizlik entegratörde.

## 7. Kanıt yolları
`/tmp/claude-0/s/353143847047/scratchpad/b3/ent5/` altında: `tr1/M_Cark.jpg`, `cark_zoom.png`, `tr1/M_Posta.jpg`, `tr1/M_Takvim.jpg`,
`en2/M_{Takvim,MeydanD,Han,Ayarlar,Destan,Hub,Nobet,DiyarHal,Cark,Profil}.jpg`, `t_prof.png`, `t_nb_reg.png`, `nb_zoom.png`, `mask0/`, `duman/S_*.jpg`,
`duman.log`, `en_once.json` / `en_son.json` (denetim). Önce (EN): `en0/`.
