# KORANT ONLINE V51 — Güncel uygulama planı ve gönderilecek mesajlar

> **07.12.2026 — SON BAĞLAYICI KULLANICI KARARI: R28/R29 Opus'ta, kalan geliştirme Batu'da.** Kullanıcı önceki tek geliştirici kararını yalnız R28/R29 için değiştirdi. Opus mevcut `claude/opus-55-developer-prep-5qkdws` dalı `859ef66111093ef6f36f3ffa12cba0a9d1b9a296` üzerinden yalnız R28/R29 savaş dengesi, Ö1/Ö2/Ö3 ve D-2'nin bağımlı mekanik/kalibrasyon çalışmalarını yürütür. Batu `team-b/batu-devam` dalı son doğrulanan `002df1592d110c5c4ccae55a7616823a2f80afc6` üzerinden diğer tüm işleri (D-1/S1, H1, ekonomi, PvE, B3/V15, oynanabilirlik, paket, B4/B5/B6-Ara) tamamlar ve tek nihai entegratör olarak kalır. Yetki iki kısa kullanıcı mesajıyla etkinleşir; bu belge gönderim/çalışma başlatma iddiası değildir. Başka paralel geliştirici yok. Önceki tek geliştirici/Opus tekrar açılmaz hükümleri yalnız bu sınırlı kapsamda yürürlük dışı; diğer kararlar, eşikler, küçük set önce/tam koşu sonra, bağımsız dört AI denetimi ve gizli holdout ayrımı korunur. Ortak motor dosyaları için kesin sahiplik, devir ve entegrasyon kuralları `BATU_SON_DEVIR_HAZIRLIK.md` §14'tedir. İki taraf kendi dalına yazar, birbirinin alanını tekrar yapmaz; tek birleşik adayda etkilenen zorunlu kanıtlar doğrulanmadan B6-Ara PASS yok.

> **07.12.2026 — SON DEVRİN GÜNCEL YÜRÜRLÜK KAYDI:** [BATU_SON_DEVIR_HAZIRLIK.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/BATU_SON_DEVIR_HAZIRLIK.md) §11–14 ve güncel REV03 bağlayıcı uygulama kaydıdır. Opus/Orchestrator önceki teslimleri tamamlandı; §14'le Opus yalnız R28/R29 için yeniden yetkilendirilir. Batu kendi mevcut dalından R28/R29 dışındaki kalan B geliştirmesini devralır; dört özgün ZIP'in edinimi ve SHA/CRC/manifest kontrolü ilk normal kaynak alımının parçasıdır, ayrı devir önkoşulu/ara kullanıcı onayı değildir. Eksik ZIP yalnız bağımlı işi açık tutar; diğer işler sürer. §13 kaynak teslim yöntemi geçerlidir. D-1 S1, Ö2 dondurulmuş resmî koşucu ve H1 N=64 kararları kesin; teknik uygulama/ölçüm açık. B3 6/46/56 yalnız kapsam izlenebilirliği; mevcut 108 ekran tek geliştirme görevi, ayrı dalga kabul/onay/durma kapısı yok. Her ekran ≥85, hedef 90 ve tüm teknik zorunluluklar korunur. P7-A kısa smoke B4'ten önce; B5 tam E2E, B6-Ara → P7 → dört bağımsız P8 ürün/kalite denetimi → P8-T → P9/P9-R → ayrı P9-D → P10 B6-Final. Gizli tohum geliştiriciye hiçbir aşamada verilmez. Tarihsel şablon ve checkpoint'ler yeniden görev/yetki vermez; güncel aday kanıtı olmadan PASS yok.

> **07.12.2026 — Bağlayıcı nihai teknik karar (kullanıcının açık karar yetkisi devriyle GPT 6.2):** D-1 S1 kontrollü Sv65 baskın hayatta kalma mekaniği geliştirmesi yetkili; S2–S5 RED, eşit yasal bütçe/H1=0,30/[1,15;1,30] ve diğer mevcut kurallar değişmez. Ö2: dondurulmuş resmî R29 koşucusu ve alt/offense kapsamı korunur; deneysel tüm-v2 koşucusu resmîleştirilmez. Ürün kit seçicisi v1/v2 kısa nedensel karşılaştırmayla, yasal güçlü alternatifleri ölçümden çıkarmadan düzeltilir; default ürün davranışı ve etkin kit sürümü açıkça kaydedilip tam kalibrasyondan önce dondurulur. Gerekirse v1'e kontrollü geri dönüş ve Ö2'nin yeniden tasarımı yetkili; seçim PASS avcılığı değil işlev, strateji çeşitliliği ve gerçek savaş değeriyle yapılır. H1 resmî snapshot_savas=64; günlük 3 hak, 16×64 yörünge, df15 GA, tüm eşikler değişmez. Batu tanım ve karar kayıtlarını kendi kaynak dalında ilk uygun commit'te uyumlaştırır; eski geliştirici SHA'larındaki null ve açık kararlar tarihsel durumdur, uygulama henüz yapılmadı. D-2 önce küçük ayırıcı/fizibilite doğrulaması sonra tam kalibrasyon; ayrıca rutin kullanıcı onayı yok. Bu karar teknik başarı/kabul değildir. D-1/D-2 uygulama ve doğrulaması açık; gizli holdout muhafızı/erişimi ve özel teslim erişimi ayrı operasyon şartları olarak kalır. Batu tek entegratör, Opus yalnız R28/R29 (§14), P8 dört bağımsız AI; bu kayıt eski aksi karar ifadelerine üstün gelir.

> **07.12.2026 — Kullanıcı kararı: bütün oyun sistemlerinin eksik/kalite denetimi P8'dedir.** Batu'nun normal geliştirici kalite yükümlülüğü, mevcut kusurları giderme yetkisi, açık görevleri ve zorunlu testleri aynen sürer. Ayrı kapsamlı ürün denetimi/pilot şimdi açılmaz. B6-Ara sonrası aynı temiz P7 SHA üzerinde dört bağımsız AI, yalnız atanmış bileşenlerde bağımsız hüküm vererek tüm mevcut ürün sistemlerini kapsayan ortak eksik/kalite envanterini P8 içinde çıkarır. P8-T tek matriste birleştirir; kapsanmayan işlevler açık olarak işaretlenir. P9'da Batu kanıtlı kusurları düzeltir; P9-R'de katkısız denetçi hedefli doğrular. Yeni özellik/kapsam, değiştirilmiş ölçüt veya beşinci denetçi yok. D-2 küçük örneklemine mevcut cap=0,2'nin fizibilitesi ve Ö2 kit etkisinin ayrıştırılması dahil edilir; sonuçsuz tam kalibrasyon başlatılmaz. D-1/Ö2/H1-N kararları geçerli; uygulama/doğrulama açık, yalnız §14 sınırlı iş bölümü geçerli.

> **07.12.2026 — Bağlayıcı D-2 çalışma kararı (kullanıcı onayı):** Batu R28/R29 için yeni ayırt edici kurulum imzasını veya kural içi eşdeğer çözümünü önce küçük, önceden tanımlanmış açık geliştirici doğrulama setinde sınar. Olağan/olağan dışı kurulum ayrımı, frenin gerçekten ilgili kurulumlara ulaşması, olağan kurulumların korunması, yasal cap=0,2 ve zayıf kurulumları güçlendirmeme kuralı, deterministik tekrar ve motor/kit sürüm uyumu denetlenir. Özellikle daha önce ayırt edilemeyen Otacı/Bozan örnekleri ve olumsuz kontroller bulunur. Başarı ölçütü ve örnek seçimi sonuçtan önce kaydedilir; küçük set başarısızsa tam kalibrasyon başlatılmaz, neden giderilip hedefli doğrulama yenilenir. Küçük set başarılıysa Batu kendi geliştirici kararıyla tam gerekli KUR/z/R28/R29 kalibrasyonu ve özgün zorunlu doğrulamalara geçer; ayrıca kullanıcı onayı veya ayrı pilot görevi gerekmez. Küçük doğrulama nihai PASS değildir, eşik/örneklem azaltmaz; resmî NT=10, NI-2(a), 54×200, eski 1024 replay ve bağımsız holdout koşulları aynen korunur. Ö2 resmî semantiği açıkken sonuçlar yalnız geliştirici teşhisidir; resmî ölçüm kararı varsayılmaz. Eski imzayla sonuçsuz z taraması tekrarlanmaz. D-1 S1, Ö2 ve H1 snapshot sayısı yukarıdaki son yetkilendirilmiş kararla kesinleşti. R28/R29 Opus, kalan işler Batu (§14); Orchestrator yeniden görevlendirilmez.

> **07.12.2026 — Son kullanıcı kararı: paralel geliştirici düzeni yok.** Opus ve Orchestrator'ın tamamlanan devirleri geri açılmaz; ayrı Opus/R28-R29 veya başka paralel geliştirici oturumu görevlendirilmez. Tek nihai devirden sonra Batu bütün kalan geliştirme, dengeleme, entegrasyon ve geliştirici testlerinin sahibidir. Kendi çalışma planı ve önceki yetkileri korunur; ayrı geliştirici sahipliği/koordinasyon döngüsü oluşturulmaz. Bağımsız nihai denetimler ayrı aşamadır, kaldırılmadı. Grok 4.7 görüşleri danışmanlık kaydıdır; yukarıdaki son yetkilendirilmiş karar geçerlidir. Teknik eşikler korunur.

> **07.12.2026 — Son devir ve kalite yetkisi:** Tek kısa kullanıcı devir mesajı, doğrulanmış teslimler ve eski sahiplerin yazmayı bırakmasıyla kalan B geliştirme yetkisi Batu'ya geçer; ayrı P2-B/P4/P5/P7-A görev veya onay döngüsü yok. [BATU_SON_DEVIR_HAZIRLIK.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/BATU_SON_DEVIR_HAZIRLIK.md) son devir/öncelik kaydıdır; güncel REV03, PROTOKOL ve RUBRIK uygulanır. Tamamlanmış/PASS diye işaretlenmiş çalışma dokunulmaz değildir: gerçek kusur, yetersiz kalite, entegrasyon sorunu, regresyon veya kanıt geçersizliği varsa Batu kendi planıyla düzeltir, gerektiğinde yeniden geliştirir ve etkilenen testleri yeniler. Geçerli başarılı işleri ve kanıtları koru; kör tekrar yok. B0/B1 fazları idari olarak kapalıdır, baştan açılmaz; bu durum mevcut üründe tespit edilen kusurun B2–B6 kapsamında düzeltilmesini engellemez. Teknik eşikler, onaylı ürün kuralları, korunan özgün varlıklar, bağımsız kabul ve yayın/harcama sınırları değişmez. Tarihsel PASS yeni aday için otomatik PASS değildir. A ekibi çalışma kapsamı dışında; sabit kota durdurma kuralı yok.

> **07.12.2026 — BAĞLAYICI KULLANICI KARARI (U-2/K-12/O-4, mobil test ve erken prova):** Çevrimiçi oyuncu listesi ürün kapsamından çıkarıldı; sohbet/kanallar ve diğer mevcut sosyal işlevler korunur. Batu birleşik geliştirme adayında liste/sütun/başlık, boş yer tutucu ve yalnız bu işleve ait bağları kaldırır; mevcut gerçek sohbeti bozmaz, yeni presence veya sahte oyuncu üretmez. P35 Sohbet Elentha/Kragmir ekranları korunur; özgün referanslar değişmez, yalnız kaldırılan listeye ilişkin fark artık puan düşümü, zorunlu ret veya açık görev değildir. Kalan düzen gerçek sohbet verisiyle doldurulur ve normal rubrikle değerlendirilir. Eski U-2/K-12/O-4, V15, B3_DEVAM, görev/çekim/test kayıtlarındaki liste şartları bu kararla aşılır; tarihsel kanıt ve puanlar geriye dönük değiştirilmez. Gerçek Chromium mobil emülasyonu (dokunmatik, 880×406, 667×375, ek 412×915; TR/EN ve gerekli gerçek durumlar) zorunlu, H-7 fiziksel Android/iOS/Safari kapsam dışı kalır. Erken oynanabilirlik provası birleşik B2+B3+V15 adayında B4'ten önce Batu'nun kısa geliştirici smoke kontrolüdür: iki halkta giriş, temel oyun döngüsü, savaş, çanta/Örs, ödül/ilerleme, kayıt ve temel UI/A/V; engelleyici hata düzeltilir, mevcut kanıta kısa sonuç kaydedilir. Ayrı faz, pilot, görev mesajı, dış denetim, kapsamlı tekrar veya kullanıcı onayı değildir; B5 tam E2E ve bağımsız nihai kabul korunur. Diğer teknik eşikler, kaynak koruma ve mevcut sahiplik değişmez. Aktif geliştirici dalları bu kayıtla değiştirilmez; son birleşik devirde Batu güncel kapsamı uygular.

> **07.12.2026 13:58 TSİ — SON DEVİR HAZIRLIĞI (henüz etkinleştirilmedi):** Batu mevcut `team-b/batu-devam` dalında B3 ve tek ana entegratör olarak devam eder. Opus Medium ve Orchestrator Neon önceki teslimlerini tamamladı; §14 kapsamında yalnız Opus R28/R29 için yeniden yetkilendirilir. Batu'ya nihai yetki tek devir mesajı ile geçer. Kullanıcının son birleşik teslim mesajı, bu iki geliştiricinin yazmayı bırakması ve doğrulanmış teslimleriyle birlikte Batu'ya kalan B2–B6-Ara geliştirme kapsamının tamamını ve ilgili tek dosya sahipliğini devreder; ayrıca eski P2-B/P4/P5 mesajı veya rutin ara onay beklenmez. Birleşik özel geliştirme/test adayı, oynanabilirlik provası, B4, B5 ve B6-Ara çalışmaları tamamlanabilir; resmî bağımsız kabul kapıları ve yayın yetkisi bundan ayrı kalır. Açık ürün/ölçüm kararları, teknik eşikler ve kaynak koruma sınırları değişmez. [Devir hazırlık kaydı](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/BATU_SON_DEVIR_HAZIRLIK.md) ve [güncel REV03](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/KORANT_ONLINE_V51_NIHAI_PLAN_VE_PROMPTLAR_REV03.md) rol ve uygulama bakımından aşağıdaki eski metinlere üstün gelir.


> **06.12.2026 — Kaynak ağacı temizliği:** Yayın dışında kalan `oyun-son/_tasarim/arsiv/` dizinindeki 117 özgün kaynak (13.921.850 bayt) kullanıcı kararıyla güncel integration ağacından kaldırılmıştır. Tam ve değişmemiş kaynaklar önceki Git commit'i [`b1ef931c6a2a5205c40c0eefb364db82f78a5a57`](https://github.com/fatihkurnzz/korant-online-v51-team-b/tree/b1ef931c6a2a5205c40c0eefb364db82f78a5a57/oyun-son/_tasarim/arsiv) içinde, arşiv ağaç SHA'sı `17629e66ef0bb8e508a6a8ec56edf14be2a80d2a` ile erişilebilir; geçmiş yeniden yazılmaz. `tools/dosya/{esya2_birlestir,gorsel_paketle,model_paketle,vendor_paketle,veri_birlestir}.mjs` için, özgün bayt eşitliği denetimi ve eksiksiz kaynak teslimi için gerekirse ayrı, geçici çalışma ağacında depo kökünden `git archive b1ef931c6a2a5205c40c0eefb364db82f78a5a57 oyun-son/_tasarim/arsiv | tar -xf -` ile özgünleri geri getir. Önce `git rev-parse b1ef931c6a2a5205c40c0eefb364db82f78a5a57:oyun-son/_tasarim/arsiv` değerinin `17629e66ef0bb8e508a6a8ec56edf14be2a80d2a` olduğunu kontrol et. Restore edilmiş kaynakları yeniden commit etme veya yayına alma. Aday kaynak SHA'sı ve tarihsel arşiv SHA'sı ayrı manifestte kayıtlı olmalı; `test/statik/dosya_siniri.mjs` arşivsiz koşulduğunda özgün bayt eşitliği doğrulanmış sayılmaz. Final kaynak ZIP'i/Git bundle için gerekli özgünler ve erişilebilir geçmiş korunur. Mevcut `fonts/OFL.txt` ve `vendor/three/addons.js` içindeki tam lisanslar korunmuştur.

> **06.12.2026 — Tarihsel görev paketi:** V4.2'nin yedi geçersiz rol/gönderim mesajı güncel ağaçtan kaldırıldı. Özgün dosyalar ve eski manifest [önceki commit'te](https://github.com/fatihkurnzz/korant-online-v51-team-b/tree/b1ef931c6a2a5205c40c0eefb364db82f78a5a57/docs/B_KOORDINASYON/ROLLER) korunur. Kalan dört kayıt yalnız tarihsel izlenebilirlik içindir; `ROLLER/SHA256SUMS.txt` güncel klasörü değil eski paketi tarif eder. Yeni görev için yalnız REV03 mesajları kullanılır.

**Plan REV03 — güncellenmiş uygulama metni · 7 Aralık 2026.** Tek güncel uygulama belgesi; teknik REV02 ve açıkça yetkilendirilmiş §0/son devir §11 kararları bağlayıcıdır. Önceki Opus ve Orchestrator teslimleri tamamlandı; §14 ile Opus yalnız R28/R29, Batu kalan geliştirme ve tek entegrasyon sahibi. Kullanıcı kapsam mesajlarıyla etkinleşir. Bu belge kendi başına kullanıcı mesajının gönderildiğini, teknik kabulü, gizli erişimi veya yayın yetkisini iddia etmez.

**Tek ana hat B.** Batu tek ana entegratör; Opus yalnız R28/R29 ve bağlı Ö1/Ö2/Ö3/D-2 geliştirme sahibi. Batu kalan B2 ve B3–B6-Ara işlerini yürütür. İki kısa kullanıcı kapsam mesajı ve §14 dosya sahipliğiyle etkinleşir; ara onay yok. [Son devir hazırlığı §14](BATU_SON_DEVIR_HAZIRLIK.md).

**Dört nihai denetçi:** GPT 6.2, Neon, Opus ve doğrudan Grok Build. Grok teknik destek sağlayabilir; yazma yetkisi ancak sınırlı açık kullanıcı talimatıyla, aksi halde salt okunur. Astra, Codex, Dot yeni görev almaz; geçerli eski kanıtları korunur. Gemini yalnız onaylı V15 varlıkları. Hiçbir kişi kendi ürettiği veya değiştirdiği bileşene bağımsız kabul vermez; tasarım tavsiyesi ve önceki danışmanlık hükmü beyan edilir, tek başına diskalifiye etmez (§6).

## 0. Yetkilendirilmiş karar kutusu ve kalan operasyon şartları

| Karar | Durum / uygulanacak kural |
|---|---|
| H1 snapshot başına savaş sayısı | **KARAR KAPALI: 64.** Günlük 3 hak, 16×64 yörünge ve özgün GA değişmez. Batu kaynak tanımını/etkilenen doğrulayıcıyı uyumlaştırır; eski açık prova bağımsız kabul değil. |
| Ö2 resmî koşucu sürümü | **KARAR KAPALI: dondurulmuş koşucu ve güçlü yasal alt/offense kapsamı korunur.** Ürün default kit v1/v2 nedensel küçük ölçüm, gerçek işlev/çeşitlilik, açık semantik ve sürüm kaydıyla düzeltilir; deneysel tüm-v2 koşucusu resmî değil. |
| D-1 Sv65 | **KARAR KAPALI: S1 kontrollü geliştirme yetkili; S2–S5 RED.** H1/bant/fikstür ve ürün sınırları korunur; uygulama ve ölçüm açık. Ayrıntı BATU_SON_DEVIR_HAZIRLIK.md §11. |
| Bağımsız holdout muhafızı/ortamı ve H1 taahhüdü | **BLOCKED.** Kullanıcı yetkili muhafızı ve gerçekten izole, salt okunur kaynakla hesap çalıştıran ortamı seçer. Mevcut R28/R29 taahhüdü korunur; H1 kapsamı ve özgün bayt bağı doğrulanmazsa ayrı H1 taahhüdü gerekir. Kullanıcı mevcut R28/R29 taahhüdünü kendi özel muhafazasında şimdi doğrular; tohumları paylaşmaz. Doğrulanamazsa yeni yetkili taahhüt gereksinimi kaydedilir, eskisi sessizce değiştirilmez. Grok olası teknik destek; muhafız veya gizli yürütücü olarak otomatik atanmaz. |

Ek açık operasyon kararları: B6-Ara ve final özel kalıcı teslim hedefi, yetkili nihai dal. H1/Sv65 açık zorunlu kapıysa sonraki fazlarda yalnız geliştirme/test hazırlığı; nihai kabul yok. Hiçbir gizli tohum geliştiriciye veya genel denetçiye gönderilmez.

**Şu anda:** Opus ve Orchestrator teslimleri doğrulandı; eski P0/P2/P2-B/P4/P5/P5-V mesajları tekrar gönderilmez. Batu mevcut dalından son tek devir ile ilerler. B2 D-1/Ö2/H1 kararları kesin, uygulama ve doğrulama açık.

## 1. Tarihsel 6 Aralık başlangıç durumu (güncel durum için BATU_SON_DEVIR_HAZIRLIK.md)

6 Aralık 2026 GitHub salt okunur dal kontrolü: Neon High'ın ilettiği `413b03c` ve `4ac0ebf` uçları GPT tarafından da doğrulandı. Aşağıdaki test hükümleri yayımlanmış geliştirici/Neon raporlarıdır; GPT bu güncellemede simülasyon çalıştırmadı. Oturum içindeki push edilmemiş ilerleme ve gerçek kotalar bilinmez.

| Alan | Son doğrulanmış SHA / durum |
|---|---|
| Sarı `claude/korant-online-v51-delivery-ix3sco` | `413b03c0e5801351d7e0b280c5a98f3af36618d3` (06:09 TSİ; 3. tur ara kaydı, paket üretilmedi) |
| Opus `claude/opus-55-developer-prep-5qkdws` | `4ac0ebf61fecfec8ba9d15465ea85a311af673a3` (12:55 TSİ; Ö1 hedefli R28 etki ölçümü) |
| B2 temiz taban | `57b04f14297ac4a2966186547ca8a80b53b74eb1`; mevcut Opus dalından devam, tabana sıfırlama yok |
| `team-b/integration` | `799231e2ca955db5a6791d0089114dfa689a3142` |
| B0/B1 | Kapalı; yeniden açılmaz |

- Sarı B3: ilk ort. 66,73; ikinci ort. 78,71/100; ≥85: 21/108; ≥90: 2/108; zorunlu ret 28; yanlış durum 2; grafik 144, yerleşim 652. İlk tur: 88 ret, 13 yanlış, 196 grafik, 715 yerleşim. Önceki paket 492/511, son ara kaynakta tazelik doğrulanmadı. Üçüncü puanlama ve birleşik V15 listesi bekleniyor. Sarı'nın durmuş olduğu yalnız commit sessizliğinden çıkarılamaz.
- Opus: H1 negatif 55/55 (ağaç `ab45f39`), 1.024 açık prova sürüyor (daha eski ağaç `000c82b`, kesinti/devam); bu yalnız altyapı provasıdır. H1 koşucu düzeltmesi ve shared/ değişiklikleri etkin girdileri değiştirdiğinden nihai geliştirici adayında 1.024 yörüngelik açık koşu yeniden yapılır; gerekli hesap bütçesine dahil edilir. Ara ham kanıtlar altyapı teşhisi için korunur. Sv65 15.000 savaş, oran 1,106; ≥1,15 kapısı açık. Artı tavanı 5/5; Ö1 v93 11/11; Ö2 6/6; eski replay 1024/1024 ve solo dışı 208/208 aday raporları. `4ac0ebf` Sv34–41 hedefli R28 ilk hamle 8/8 aşım kapanışı; Boran kalibrasyon bekliyor. Bu tam R28/R29 geçişi değildir. Birleşik kalibrasyon ve nihai aday regresyonu açık.
- O-1 Sarı'nın çizim/kamera alanı; O-2 ve O-3 Opus'ta uygulandı, birleşik canlı ekran doğrulaması gerekir; O-4/U-2/K-12 kullanıcı kararıyla KAPSAM_DIŞI: çevrimiçi oyuncu listesi üründen kaldırılır, sohbet korunur; puan/ret gerekçesi değildir. Neon'un raporunda iki sabit dal farkı arasında 0 ortak dosya; sonraki birleşimde yeniden kontrol edilir. B-1 protokol §5 yetki atfı integration koordinasyon kaydında işlendi; aktif Sarı/Opus dalları değiştirilmedi, birleşimde korunmalı.
- H1 üçlü döngüsel hash kusuru: `h1_kos.py`, `h1_dogrula.py`, `ortak.py`, `tanim.json`. §6 ve P2-H uygulanmadan gizli koşu yok. 55/55 negatif test, pozitif bağımsız kabul kipinin çalışabilirliğini kanıtlamaz.
- Önceki kaba iş yükü tahmini %61 (B0 100, B1 100, B2 65, B3 40, B4 40, B5 70, B6 25); kabul yüzdesi veya kota değildir. Yeni ölçülmüş genel tahmin yok.

Bağlantılar: [Sarı](https://github.com/fatihkurnzz/korant-online-v51-team-b/commit/413b03c0e5801351d7e0b280c5a98f3af36618d3), [Opus](https://github.com/fatihkurnzz/korant-online-v51-team-b/commit/4ac0ebf61fecfec8ba9d15465ea85a311af673a3), [B2 yetki kaydı](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/4ac0ebf61fecfec8ba9d15465ea85a311af673a3/docs/B_KOORDINASYON/kanit_fable2/YETKI_KAYDI.md), [B2 devam](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/4ac0ebf61fecfec8ba9d15465ea85a311af673a3/docs/B_KOORDINASYON/kanit_fable2/DEVAM.md).

## 2. Rol ve yetki modeli

| Rol | Şu an | Sonraki yetki/görev |
|---|---|---|
| Sarı Fable | Devir tamamlandı | Yeni görev yok; tarihsel kanıtlar korunur |
| Opus 5.5 Medium | Son teslim 859ef66; §14 sınırlı yeniden görev | R28/R29, Ö1/Ö2/Ö3/D-2, kendi dalında; aday/ham kanıt Batu'ya. P8 yalnız katkısız alanlar |
| Opus High (ayrı oturum) | Son danışmanlık tamam; yeni danışmanlık turu yok | P8 B3/oynanabilirlik, yalnız katkısız alanlar; B2/H1 katkı ve erişim beyanı, Medium ile birlikte beşinci denetçi sayılmaz |
| Batu Fable | B3 ve tek B entegratörü | R28/R29 hariç kalan B2–B6-Ara geliştirme; Opus adayının tek entegrasyonu; §14 |
| GPT 6.2 | Koordinasyon, kanıt, V15 ihtiyaç analizi ve kalite kontrol | P8 bütünsel kalite ve ürün tutarlılığı; kendi katkısında çapraz bağımsızlık |
| Neon | Orchestrator son teslim fd27d02/c085d8d tamamlandı | Yeni geliştirme yok; P8 yalnız katkısız alanlarda |
| Grok Build | P0 ve önceki teknik destek tamamlandı | P8 teknik yeniden üretim, kendi katkısı başka denetçide; yeni geliştirici görevi yok |
| Gemini | V15 üretim teslimi bildirildi; 31 kalem | Yeni üretim görevi yok; kaynak erişimi ve canlı entegrasyon Batu tarafından doğrulanır |
| Kullanıcı | Yetki, ölçüm, kapsam, devir, nihai karar | bağımsız muhafaza ve özel teslim/yayın yetkisi |

V5-FABLE tek ana entegratör ilkesi geçerlidir. §14 yalnız R28/R29 için sınırlı Opus yetkisini yeniden açar; eski P2/P2-B'nin tamamı yeniden açılmaz. B-1 atfı ve teknik REV02 korunur. Diğer ayrı geliştiricilere yeni görev yok.

## 3. Yol haritası ve geçişler

Prompt kimlikleri geriye dönük izlenebilirlik için korunur; P7-A, P7'den önce uygulanır. B6-Ara ile B6-Final ayrıdır; yeni gizli koşu açılmaz.

| Sıra | İş | Geçiş kuralı |
|---|---|---|
| 0 | P0 Grok | Tamamlandı, tekrar yok |
| 1 | Son geliştirici teslimleri | Opus ve Orchestrator kapandı; kesin SHA'lar doğrulandı; dört ZIP ilk kaynak alımında doğrulanır |
| 3 | Kullanıcının iki kısa kapsam mesajı (§14) | Opus R28/R29; Batu kalan geliştirme ve tek entegrasyon. Dört ZIP Batu ilk kaynak alımında; eski P2-B/P4/P5 tekrar yok |
| 4 | Opus R28/R29 ve Batu kalan B2/B3/V15 | Ayrı dal/sahiplik; Batu hazır bağımsız işleri sürdürür, Opus geçerli adayını teslim eder; birleşik etkin girdiler ve açık kapılar doğrulanır |
| 5 | P7-A (Batu'nun kısa geliştirici smoke provası, ayrı kapı değil) → B4 → B5 → B6-Ara | B ekibinin geliştirici teslimi, gizli holdout HARİÇ; açık zorunlu kusur varsa bitmiş/başarılı gösterme |
| 7 | P7 birleşik temiz aday | Etkilenen kanıtlar ve zorunlu geliştirici testleri güncel; aynı SHA dört denetçiye |
| 8 | P8 ve P8-T | Dört bağımsız rapor; katkı bazlı çapraz atama, tek bulgu listesi |
| 9 | P9, P9-R, P9-D | Son düzeltmeler, hedefli yeniden kontrol, dondurma, ayrı yetkili ortamda nihai gizli holdout |
| 10 | P10 B6-Final | B tabanlı birleşik nihai kabul, tüm zorunlu kapılar, kalıcı erişilebilir teslim |

**B6-Ara tanımı:** B0–B6 geliştirme işlerinin ve gereken geliştirici kanıtlarının tamamlanmış ara sürümü; bağımsız son holdout ve final kabul hariç. B2'nin bağımsız kapısı açıkken sonraki fazlar üretim açısından resmen kapanmış sayılmaz. Bu durum birleşik özel geliştirme/test adayında B3, oynanabilirlik, B4, B5 ve B6-Ara geliştirici işlerinin fiilen tamamlanmasına engel değildir; yalnız resmî kabul/yayın ayrı kalır. Bilinen Sv65 gibi zorunlu geliştirici başarısızlığını holdout hariç kapsamına sokarak tamamlanmış sayma. Açıklar yetkili geliştirici tarafından çözülür; çözülemezse geliştirici kanıtını ve devir kaydını tamamla; kullanıcı karar noktası aç: (a) izinli çözüm/devir; (b) açıkça yetkilendirilmiş ürün/ölçüm kararı; (c) tüm B geliştirme işleri tamamlanmışsa, kullanıcı açık onayıyla zorunlu FAIL/BLOCKED kapısı korunarak şerhli B6-Ara teslimi. Şerhli teslim başarılı kabul değildir. Hiçbir eşik kendiliğinden değişmez; B6-Final için tüm zorunlu kapılar geçmelidir.

### Güvenli devam ve görev devri

- Oturumlar yetkili güncel görevlerini sürdürür; gerçek erişim kaybında son doğrulanmış checkpoint ve durum alınır. Kullanıcı açık yetkisi olmadan devir yapılmaz.
- Opus gerçek kesinti veya yetkili devirde güvenli checkpoint ve tek devir kaydı bırakır; üç karşılaştırılabilir turda geçerli ilerleme yoksa kör tekrar yapmaz, açık kalanı `B2_BATU_DEVIR.md` ile kaydeder. Opus'un çözemediği görevler dahil tüm kalan geliştirme, kullanıcının tek son birleşik devir mesajı ve eski sahiplerin yazmayı bırakmasıyla Batu'ya geçer. Ayrı P2-B veya P5 gerekmez; devirden önce mevcut sahiplik korunur.
- Tek entegratör ve ayrı B2 sahipliği korunur. Gerçek kesinti veya açık kullanıcı devir kararı halinde PY ile güvenli devam sağlanır; otomatik yeni entegratör yok.
- Kabul kriteri, örneklem, zaman veya kalite sınırı oturum kısıtları nedeniyle düşürülmez.

## 4. Teknik değişmezler ve dosya sahipliği

**Bağlayıcı dayanaklar:** [B2_KARAR_REV02.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/docs/B_KOORDINASYON/B2_KARAR_REV02.md), [B2_KARAR_KAYDI.md](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/docs/B_KOORDINASYON/B2_KARAR_KAYDI.md), [V5-FABLE](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/57b04f14297ac4a2966186547ca8a80b53b74eb1/docs/B_KOORDINASYON/PROTOKOL.md), `FAZ_KAPILARI.md`, `B6_KAPANIS_MATRISI.md`, `B2_KOZ_URUN_KARARI_H1.md`, `B2_OLCUM_TANIMI_NI2.md`, `kanit_fable/b2_k2/BULGULAR.md`, `kanit_fable/b2_koz_sv65/MALIYET_KARSILASTIRMA.md` ve kullanıcı kararları. Bu planın REV03 sürümü, teknik B2 REV02'nin yerine geçmez. Çelişki varsa belge/madde belirtilir; teknik eşik tahmin edilmez.

- B2: H1 altyapısı ve tam açık 16×64=1.024 yörünge provası, Sv65 yasal fikstür ve tek-yuva nedensel teşhis, Ö1 ayrı deney/sürüm kapısı ve gerçek olay simetrisi, Ö2 ortak yasal kit seçicisinin ürün/ölçüm sürümlemesi, eski bot kimliğinden eski kit ve 1.024 replay uyumu, Ö3 yalnız teşhis (resmî ölçüme alınmaz). R28/R29 ayrı 54×200, NI-2(a), NT=10, 5.184 eşit bütçe fikstürü, 45 solo aktör hamlesi, cap=0,2, ww=0, zayıf kurulumları yapay güçlendirmeme; özgün eşikler değişmez. H1=0,30, blok %95 GA tamamı [0,285;0,315]; uzmanlık oranı ≤1,50, Sv30/50/65 +7/+5 %95 GA'larının tamamı [1,15;1,30]. XP 40/36/32/28 ±1 gün, 65/180/365 defter, Köz/Örs, eşit bütçe, gerçek PvE/PvP ve eski kayıt kuralları teknik REV02'deki haliyle geçerli. Başarısız v93 kapısız A+B, tekdüze yasal olmayan +7/+5, ödeme eğrisi taraması, KITFIX tek başına çözüm, resmî döngü ortalaması/karma strateji tekrarlanmaz. Aday/koşucu sürümünü sonuçlara göre değiştirme.
- B3: 108 özgün ekran ID'sinin her biri ≥85/100, hedef ≥90/100 (90 kalite hedefi, 95 zorunlu değildir; yalnız 95 için yeni tur yok); 35/20/20/15/10 rubrik. 6/46/56 yalnız kapsam grubu, ayrı dalga durma/onay kapısı yok; 108 ID × 2 çözünürlük × 2 dil = 432 temel kombinasyon (880×406 ve 667×375 TR/EN), ek 412×915 portrait, gerekli halk/durum kontrolleri, 17 doğru durum, 21 tarihsel çekim, 115 ses/animasyon bulgusu, 32 kapanış ve onaylı varlık kanıtları korunur. Kapsam içi 44×44 CSS px, sıfır kritik çakışma/kırpılma, doğru oyun verisi ve canlı çekim; ortalama, mockup veya yanlış durum kabul değildir. P35'e mümkün olduğunca birebir sadakat, 42 özgün sahne, özgün karakter/armalar, yeşil Kragmir, mevcut hikâye/isim/mekanik, açılış müziği korunur. Onaylı V15 nihai teslimi mevcut; BATU_SON_DEVIR_HAZIRLIK.md §3 dosya kimliğini doğrula, özgün varlıkları koruyarak entegre et. Yeni Gemini üretim veya danışmanlık turu yok. Erişim eksikse bağımlı ekran açık; diğer çalışmalar sürer.
- B3 puanlama girdileri: geçici scratchpad tek kanıt olamaz. Çekim/çift referans üretim betiği, kaynak ve referans kimliği, gerçek durum/dil/çözünürlük/ID, aday SHA, rubrik, dosya SHA-256 ve kalıcı erişim yolu korunur. Güvenli paylaşım yetkisi olan uygun boyutlu kanıt repo içinde; diğerleri özel kalıcı depoda. Ham görüntüler yoksa eski puanın yeniden üretilebilirliği açık eksik sayılır, doğru durumdan yeniden çekilir. İlk turdaki 13 yanlış durum ve güncel kalan yanlış durumlar (ikinci tur 2) UI/veri/test fikstürü olarak sınıflandırılır; yeni turdan gerçek sayı doğrulanır.
- B4: 667×375, CDP 4× CPU, 1.6Mbit/750kbit/150ms, 3 soğuk/3 sıcak medyan <10 sn (ideal <6), gerçek dağıtım paketi ve işlev regresyonu. Önce oynanabilirlik provası, sonra optimizasyon; resmî kapanış B4→B5→B6. B6-Ara geliştirici teslimi, B6-Final birleşik kabul. B5 H-4/N1, özel Yapıt, 7/7 sandbox ve iki halkta uçtan uca rota, kayıt/yükleme ve diğer bağlayıcı testler. B6 final sabit SHA, kaynak/Git bundle, özel Yapıt, kapanış matrisi, manifest. Gerçek PostgreSQL dahil RC=0, sıfır atlama, 1.024 eski replay birebir, PvE/Avcı/boss/grup, etkinlikler, TR/EN, güvenlik/otorite, paket tazeliği. H-7 fiziksel Android ve iOS/Safari KAPSAM_DISI; Chromium mobil emülasyonu zorunlu. Erişilemeyen canlı Yapıt kontrolü yapılmış sayılmaz.

| Alan | Tam devir öncesi tek yazan |
|---|---|
| `oyun-son/shared/`, `oyun-son/js/combat.js`, `oyun-son/js/world.js`, ilgili sunucu kaynakları, `tools/denge/`, B2'ye ait `tools/kabul/`, `test/denge/`, `test/pve/`, B2 birim testleri | Opus; tek son birleşik devir etkinleştiğinde Batu (tüm kalan B kapsamı) |
| `oyun-son/css/`, `fonts/`, `img/`, `js/ui-*`, `fx.js`, `p35-fx.js`, görsel/ses/animasyon, `kaynak.html` | Batu; Orchestrator yalnız kendisine ayrılmış son hedefli savaş görünümü kapsamını ayrı dalda tamamlar |
| `test/calistir.sh`, i18n, ortak sunucu/istemci sözleşmesi | Tek yazan kayıtla belirlenir; B2 testleri ayrı dosya ve sınırlı blok; zorunlu arayüz farkı belgelenir |
| Üretilmiş `pk-*`, `index.html`, `tools/paket/durum.json` | Yerel test veya ayrı atılabilir üretim commit'i; kaynak merge'ine taşınmaz, birleşik kaynaktan yeniden üretilir |
| Koordinasyon durum/matris belgeleri | GPT ortak koordinasyon kaydı; Batu kendi dalı ve birleşik teslim; Opus kendi DEVAM ve kanıtları; Orchestrator kendi teslim ve kanıtları |

Devir öncesi ortak dosyalar mevcut sahiplik sözleşmesine bağlıdır. Tek son birleşik devir etkinleştiğinde combat.js ve tüm kalan B kaynaklarının tek entegratörü Batu'dur; alt ajanlara çakışmayan dosya kapsamı verebilir. O-2/O-3/O-7/O-8/O-9/O-11 Opus kaynaklarında uygulanmış; O-5/O-6/O-10 Orchestrator tesliminde, birleşik doğrulama açık. O-4/U-2/K-12 liste üründen kaldırılacak; sohbet korunur. O-12 doğrulanacak. B-1 tarihsel yetki atfı mevcut. Dosya listesi mutlak mekanik engel değildir: zorunlu çapraz değişiklik gerekirse önce olay/alan/sürüm sözleşmesi ve tek sahip kaydı, sonra hedefli test. B2 yeni yayın dosyası eklememeyi varsayılan alır; kanıtlanmış zorunlu istisna kayıtlıdır. ≤511 yayın dosyası sınırı ve V15 bütçesi birlikte yeniden ölçülür (önceki 506/511 Yapıt ölçümü güncel aday sayısı değildir). Onaylı varlıklar sırf yer açmak için silinmez. Pakete dahil olmayan ham kanıtlar yayın dizinine eklenmez.

**Kanıt disiplini:** aday SHA, transitive etkin kod/veri/fikstür/koşucu/ölçüt/paket çalışma yolu SHA-256, ortam, kapsam, N/NT, tohum kimliği/taahhüt, komut, çıkış kodu, ham manifest ve atlama/kabul. `artimli.py` gibi cache/etkin girdi denetimlerinde motor/kit ve diğer gerçek bağımlılıklar dahil. Sadece bütün etkin girdiler, kapsam ve bağımsızlık eşitse kanıt taşınabilir. Değişenler yenilenir; tam birleşik zorunlu kabul kapsamı azaltılmaz. Birleşik özel TEST_ADAYI üzerinde geliştirme entegrasyonu ve tüm sonraki geliştirici fazları mümkündür; önceki zorunlu teknik kapı geçmeden resmî üretim kabulü ve yayın yasaktır.

## 5. Kaynak güvenliği ve bağımsızlık

Özgün kaynakların SHA/ağaç/manifesti yetkili konumda korunur. Depo paylaşım ve yazma erişimi, token/şifre/.env/gizli tohum/kişisel veri, özel ve üçüncü taraf varlık/lisans, geçmiş ve büyük dosya taraması önkoşuldur. ZIP/bundle/geçici büyük ikili arşivleri açık kaynak dalına push etme. Gerekli ve paylaşımı izinli oyun varlıkları boyut sınırlarıyla kalır. Yetki dışı kaynaklara ve dallara yazma; geçmişi yeniden yazma, force push yok.

Gizli holdout B6-Ara öncesi veya sırasında harcanmaz. Kaynak kökeni, geri dönüş ve etkili girdi eşitliği kanıtlanmadan eski kabul taşınmaz.

## 6. Bağımsız doğrulama, kararlar ve kalıcı teslim

### H1 taahhüt kusuru — tarihsel teşhis ve korunacak teknik çözüm

07.12 güncellemesi: Opus `4224458` düzeltmesinde 72/72 negatif ve 10/10 sentetik pozitif geliştirici testi raporlandı (`03c3e39`); Grok altyapı çapraz kanıtı önceki sabit SHA'larda mevcut. Çözümü baştan yapma; etkin girdi eşitliğini ve son adayda açık provayı doğrula. Gerçek gizli kabul/muhafız açık; snapshot/Ö2 kararları kesinleşti, kaynak uygulama ve doğrulama bekliyor.

Girdi dosyasının SHA-256'sı `tanim.json[kabul_taahhutleri]` içine yazılıyor; aynı girdi, `tanim.json` hash'ini, onu içeren koşucu kimliğini ve taahhüt listesiyle değişecek aday Git SHA'sını içeriyor. Üç iç içe öz başvuru, pozitif bağımsız kabul koşusunun geçerli kurulmasını engeller. `h1_kos.py:74–105`, `h1_dogrula.py` taahhüt denetimi, `ortak.py` koşucu kimliği ve `tanim.json` referansları kontrol edildi (Neon raporu + GPT önceki kaynak incelemesi). 55 negatif testin geçmesi bu kusuru kapatmaz.

- Önerilen çözüm (P2-H): değişken kabul taahhüt listesini `tanim.json` ve aday/koşucu hash alanından çıkar; sabit tanım ve koşucu kodu hash'i korunur, **tanim.json'ın ölçüm tanımı olarak hash'lenmesi kaldırılmaz**. İki ayrı katman: (A) gizli tohum paketi — önceden dondurulmuş örnekleme, snapshot, protokol tanımı hash'i, tohumlar/ayrıklık için zorunlu özel girdiler; aday SHA ve kendi commitment hash'i yok; (B) bağımsız koşu manifesti — dondurulmuş aday SHA, gerçek koşucu/analiz/fikstür/etkin girdi hash'leri ve A paketinin doğrulanmış commitment'i. Taahhüt kaydı aday ağacı dışında, muhafızın doğrulanabilir ve değiştirilmesine karşı korunan önceden yetkilendirilmiş kaydında. Koşucu ve bağımsız doğrulayıcı aynı doğrulanmış girdi baytlarını ve yetkili kayıt bağını kontrol eder; kullanıcı girdisi tek başına yetki sayılmaz.
- Testler: açık/sentetik, gerçek holdout olmayan bir örnekle pozitif uçtan uca bağımsız kip testi (kabul kanıtı DEĞİL); yanlış taahhüt/aday/tanım/koşucu, kayıt yok/değişmiş, kapsam/çakışma, eksik/tekrar, kirli kaynak, resume bağları negatif testleri; önceki 55'i koru ve yeni kapsamla güncelle. Dondurulmuş tanım/adayla döngüsüz kurulum gösterilmeden hazır sayma. Örneklem ve kabul eşiklerini değiştirme.
- Grok Build odaklı salt okunur teknik denetim/öneri ve test desteği verir; Opus yetkili B2 geliştirici olarak uygular. Grok'a kod yazma gerekiyorsa ayrı sınırlı kullanıcı yetkisi ve tek dosya sahibi. Opus kendi ilk H1 altyapısını veya düzeltmesini bağımsız kabul edemez; Grok kendi ürettiği düzeltmeye bağımsız hüküm veremez. Tasarım önerisi tek başına diskalifiye etmez; öneri beyan edilir ve kabul sabit ölçütler ile ham kanıta dayanır. Neon iki katmanlı H1 tasarımına katkısını beyan eder ve H1'de tek bağımsız onaylayıcı olmaz. Bağlayıcı teknik kontrol P9-D ortamındaki pozitif sentetik ve negatif testlerin yeniden üretimi, ardından yetkili gizli koşudur. Neon/GPT veya katkısı olmayan yetkili denetçi gerçek çapraz doğrulama yapar. Neon'un geçmiş H1 kararlarına/araçlarına dokunan kısım başka katkısız denetçiye. Yazarın geliştirici testi bağımsız onay değil.

### Gizli holdout ve örnekleme

H1 16×64=1.024 yörünge, 18 baskın günü, 16 blok ortalaması ve df15 Student-t %95 GA, REV02 bütün kapıları, kesinti/devam, negatif test ve bağımsız yeniden hesap korunur. §0 snapshot=64 ve Ö2 koşucu kapsamı yetkilendirilmiş karardır; kaynak uygulama/etkin girdi kimliği dondurulur. Açık prova sonuçları görüldüyse bunu beyan et, en iyi sonucu veren parametreyi seçme. 64 açık provası resmî kabul değildir; mevcut 000c82b altyapı provası nihai aday kanıtı değildir. Dondurulmuş geliştirici adayında 1.024 açık yörünge yeniden koşulur. 3/8 ön ek analizleri ancak snapshot kararı kaydedildikten sonra ve doğrulanmış ham kanıtla; parametre seçimi için sonuç açılmaz. Sv30/50/65 ve 65/180/365 defter, XP, uzmanlık oranı gibi ayrı kapılar H1 tek koşucusu dışında ayrıca doğrulanır.

R28/R29 özgün taahhüt `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75` korunur. Kapsamı, özgün serileştirme, kullanım geçmişi ve gerçek bayt bağı doğrulanmadan yeni biçime bağlandığı varsayılmaz. H1 ayrı yetkili taahhüt gerekirse muhafız ortamında yöntem kesinleşince, sonuç görülmeden kaydedilir. Gizli tohum kamuya açık hash'ten türetilmez. B6-Ara'da ve P8'de gizli holdout YOK. P9-D yalnız dört denetim, düzeltmeler, geliştirici kapıları ve son dondurma sonrası. Yetkili salt okunur ortam, çıktı git dışında, muhafız ayrı; geliştiriciler gizli girdiyi görmez/istemez/üretmez; geçmiş erişim beyanı zorunlu. RC=0 hesap tamamlandı demektir; PASS ayrı. Açığa çıkan/kullanılan holdout ayar girdisi yapılamaz; etkilenmiş bağımsızlık kapsamı kaydedilir. Gerekli şart eksikse BLOCKED, final kabul yok. Kamuya yalnız güvenli özet/commitment/manifest, özel ham kanıt yetkili konumda.

### P8 çapraz bağımsızlık matrisi

Dört denetçi aynı temiz P7 SHA ve erişilebilir kanıt indeksiyle ayrı oturumlarda başlar. Önce geçmiş ve yeni katkılar beyan edilir, raporlar teslim edilene kadar birbirine gösterilmez. Aşağıdaki isimler odak/aday çapraz atamadır, koşulsuz üç imza veya oy çokluğu değildir; her bulguda gerçek katkı/erişim durumu belirleyicidir.

| Alan | Ana denetçi ve çapraz kapsam |
|---|---|
| B2 savaş/ekonomi, Ö1/Ö2, Sv65, R28/R29 | Neon; Grok teknik yeniden üretim, GPT ürün/kanıt tutarlılığı. Opus geliştirici, kendi B2'sine bağımsız kabul yok. Neon kendi geçmiş entegrasyon/araçlarına hükmetmez. |
| H1 altyapı/taahhüt | Neon ve katkısız GPT/Grok bileşen bazında; Opus geliştirici testi yapabilir, kendi H1 altyapısına bağımsız kabul veremez. Grok kod/düzeltme ürettiyse o bileşen başka katkısız denetçiye gider; yalnız teknik tavsiye beyan edilir. Neon tek H1 onaylayıcısı değildir; P9-D gerçek pozitif/negatif yeniden üretimi bağlayıcıdır. |
| B3/V15, iki halk, TR/EN, dar/portrait, canlı durum, ses | Opus görsel/oynanış ana denetçisi; Neon/Grok hedefli çapraz denetim. Opus kendi B2/O-2/O-3/ses katkılarını, Neon kendi B3 katkılarını bağımsız onaylamaz. GPT/Gemini kendi V15 üretimine bağımsız hüküm vermez. |
| Ürün, köken, kapsam ve kapanış | GPT ana; kendi katkısını katkısız Neon/Grok doğrular. Geliştirici kendi çalışmasına bağımsız hüküm vermez. |
| B4/B5, paket, manifest, geri kurulum | Grok ana; Neon/GPT/Opus yalnız katkısız alanlarda çapraz; kendi P0 makbuzu final kabul değildir. |

Erişim yoksa adını yaz; gerçek koşuyu katkısız ve yeteneği doğrulanmış denetçiye kaydır. Hiçbir denetçi kendi yazdığı kodun, yaptığı kalibrasyonun, ürettiği varlığın veya uyguladığı düzeltmenin bağımsız onaylayıcısı değildir. Tasarım tavsiyesi, önceki danışmanlık hükmü veya ölçütlerin belgelenmesi beyan edilir ancak tek başına diskalifiye etmez; sabit eşikler, ham kanıt ve gerçek yeniden üretim esastır. Neon H1 tasarım tavsiyesini beyan eder ve tek H1 onaylayıcısı olmaz. Aynı kişinin yeni oturumu çatışmayı kaldırmaz. Dört ürün raporu ve ayrı gizli teknik koşu farklı iş; oy çokluğu zorunlu kapıyı kapatmaz. Çatışmasız doğrulayıcı bulunamazsa açık kalır, kullanıcı yetkilendirmesi gerekir. P8 SHA → bulgu ID → düzeltme commit → hedefli kanıt → final SHA. Tek liste, kör tekrar yok.

Kalıcı teslim hedefi B6-Ara ve final için ayrı SHA/manifest ile erişim ve kapasite bakımından doğrulanır. Açık repo büyük arşiv deposu değildir; Drive 10 MB eski engeli çözülmüş sayılmaz. ZIP başına ≤30.000.000 bayt, tek mantıksal final, SHA-256 manifesti, gerçek temiz geri kurulum/erişim. Kaynak, Git bundle, özel oynanabilir Yapıt, skill/kurulum ve geri dönüş; kamuya oyun yayını ayrı kullanıcı yetkisi. B6-Ara paketleri final diye adlandırılmaz; final aynı nihai SHA'dan üretilir.

### Risk sahipleri ve durma noktaları

| Tetikleyici | Sorumlu | Bir sonraki işlem |
|---|---|---|
| Sarı, Opus veya Batu beklenmedik biçimde kota/erişim kaybeder | Kullanıcı ve devam edecek oturum | Son push edilmiş SHA, temiz/yarım iş listesi, kalıcı manifest ve ilk komutla PY. Geçici ortamda kalan işi teslim sayma; geçersiz hücreleri seçerek yeniden üret. Aynı alanda iki oturumun yazmasını engelle. |
| Paket kaynağı ile çekim SHA’sı farklı; yanlış durumdan puan verilmiş | B3 sahibi | Ekran, referans ve etkin girdi bağını düzelt. Yanlış durumlu görüntünün puanını taşıma; doğru oyun yolundan etkilenen kanıtı yenile. |
| V15 veya H1 parametresi gecikir | İlgili sahip | Yalnız bağımlı ekranı/koşuyu açık tut. Ortak engelleri tek kısa karar kaydında topla. Dış danışman görüşü için rutin işi durdurma. |
| Denetçi kendi alanının yazarıdır veya yürütme erişimi yoktur | Kullanıcı | §6’daki çapraz atamayı uygula, hedefli yeniden koşuyu doğrulanmış bağımsız ortama ver. Dört görüşün ve gizli teknik koşunun durumunu ayrı tut. |
| P8 veya holdout sonrası ürün kaynağı değişir | Batu ve muhafız | Değişen etkin girdileri belirle. İlgili kanıtları güncelle ve yeni aday kimliğini kaydet. Açılmış holdout bağımsızlığının kaybolduğu kapsamda eski sonucu taşıma. |

## 7. Her devir için zorunlu kayıt (gerçek envanter)

Kısa SHA'lı devir belgesi; dal, tam commit, yapılmış/kalan görev, açık kapı, tekrarlanmayacak deney, komut/test/ham kanıt, sahiplik, erişim, paket durumu, geri dönüş, sonraki tek prompt ve gerçek kapasite. B2 kısa ek en çok yaklaşık 70–80 satır; tam devir yaklaşık 120 satır + bağlantılı makine okunur manifest/tablo. Gereken ayrıntı dış kanıt dosyalarına konur; satır hedefi kritik bilgiyi atma gerekçesi değildir. Gerçek kullanılan skill'lerin adı, sağlayıcısı, sürümü veya sabit commit SHA’sı, kaynak adresi, gereken izinleri, kurulum ve doğrulama komutları, gerçek araçlar/ortam; varsa zaten kurulu olanı doğrula, tekrar kurma. Var olmayan skill uydurma, sırf tahmini araç listesi hazırlama. Yeni oturum başlamadan önce yalnız gerekli eksikleri güvenilir kaynaklardan kurup doğrular. Gizli girdi/token/şifre yok. Geçici scratchpad dosyaları kalıcı teslim değildir. Erişilemeyen kanıt açık işaretlenir.

---

# 8. Tarihsel görev şablonları ve ilerideki bağımsız denetim

P0–P5-V şablonları yalnız tarihsel izlenebilirlik içindir; tekrar gönderilmez veya uygulanmaz. P7-A/P7 geliştirici kapsamı tek son mesajın içindedir; ayrıca gönderilmez. P8–P10 yalnız son aday ve bağımsız denetim koşulları gerçekleştiğinde kullanılır. Güncel yürütme: mevcut Opus ve Orchestrator görevlerinin son teslimi → kullanıcının tek kısa birleşik devir mesajı → Batu tüm kalan geliştirmeyi tamamlar (önce oynanabilirlik provası, ardından B4/B5/B6-Ara) → ayrı nihai doğrulama süreci. Yeni rutin onay veya görev mesajı döngüsü açılmaz. Yetki gerektiren mesajlar otomatik gönderilmiş sayılmaz.

## P0 — Grok Build erişim sınaması — TAMAMLANDI

`57b04f14297ac4a2966186547ca8a80b53b74eb1`, temiz checkout, Node v22.23.3, 491/511, RC=0 (kullanıcı aktardığı P0 raporu). Yeniden gönderme. P8'de gerçek final aday ve ortam doğrulanır.

## P1 — Sarı B2 devir eki — MEVCUT

B2_DEVIR_TESLIM.md ve Opus YETKI_KAYDI mevcut. Ayrı devir araştırması açma. B-1 yetki atfı PROTOKOL §5'te tarihsel olarak mevcut; yeniden görev yok.

## P2 — Opus 5.5 Medium B2 — GÖNDERİLDİ, tekrarlama

```text
Sen Opus 5.5 Medium, B2 yürütücüsüsün. Repo https://github.com/fatihkurnzz/korant-online-v51-team-b. Mevcut dalın claude/opus-55-developer-prep-5qkdws, son doğrulanan 4ac0ebf61fecfec8ba9d15465ea85a311af673a3; daha yeni geçerli checkpoint varsa ondan devam et. 57b04f1 yalnız başlangıç tabanıdır; sıfırlama yok. docs/B_KOORDINASYON/B2_DEVIR_TESLIM.md, B2_KARAR_REV02.md, B2_KARAR_KAYDI.md, kanit_fable2/DEVAM.md, YETKI_KAYDI.md ve mevcut kanıtlar bağlayıcı. H1 altyapısı/negatifler/açık prova; Sv65 tek yuva, artı tavanı; Ö1 v93, Ö2 sürümlü kit, birleşik kalibrasyon, ayrı özgün R28/R29 ve geliştirici kapıları, gerçek PostgreSQL RC=0 sıfır atlama, 1024 eski replay, paket tazeliği. Yapılmış geçerli işi tekrar etme. Açık snapshot/Ö2/holdout kararlarını tahmin etme; bağımlı kapıyı açık tut, diğer işleri sürdür. Ö3 teşhis dışında yok; REV02 eşikleri ve fikstürler değişmez. H1 döngüsel taahhüt kusuru P2-H ile hedefli ele alınır. B2 sahibi shared/, combat.js, world.js, ilgili sunucu/B2 test ve koşucuları; Sarı'nın UI, CSS, görsel, ses ve animasyonlarına dokunma. Ortak dosya taleplerini kayıtlı sözleşmeyle; O-2/O-3 mevcut, O-1 Sarı, O-4 sunucu RED. Ortak protokol sahibi Sarı, B-1 atfı bekliyor. Üretilmiş paket commit'lerini kaynak birleştirmesine taşıma. Kanıtlar kanit_fable2/; aday SHA, komut, ham manifest, etkili girdi eşitliği, açık kapı ve entegrasyon sözleşmesi. Üç karşılaştırılabilir sonuçsuz turda kör tekrar yok. Çözülemediği konuları B2_BATU_DEVIR.md (neden, deney, ham veri, SHA, sonraki komut) ile teslim et. Batu ancak açık yetkiyle devralır. B0/B1, gizli holdout ve nihai kabul kapsam dışı.
```

## P2-H — TARİHSEL, uygulandı; yeniden gönderme

```text
Mevcut B2 işini yeniden başlatma. H1 koşucu/bağımsız doğrulayıcıdaki üçlü döngüsel hash bağımlılığını incele: girdi hash'i tanim.json kabul_taahhutleri içinde, girdi tanim hash'i, koşucu kimliği ve aday SHA içeriyor. §6 iki katman önerisini uygula: değişken taahhüt kaydı aday ağacının dışında doğrulanabilir yetkili kayıt; sabit ölçüm tanımı/koşucu hash'leri korunur; önceden taahhütlü gizli paket aday SHA içermez; bağımsız koşu manifesti gerçek aday/koşucu/analiz/fikstür/etkin girdi hash'leri ve paket commitment'ini ayrı bağlar. Yetkili muhafız doğrulaması olmadan fail-closed. Gerçek gizli girdi yok. Sentetik açık pozitif uçtan uca kip testi ve geniş negatif kontroller (önceki 55 dahil), kesinti/devam; testler kabul kanıtı değil. Var olan R28/R29 commitment'ine dokunma. Snapshot ve Ö2 resmî kararları açık. Snapshot analiz sonuçlarını seçim öncesi açma; EKONOMI_65.mjs Köz geri beslemesini kaynak ve hedefli testle doğrula, 64 önerisinin varsayımını raporla. 000c82b açık koşusu yalnız altyapı provası; ham kanıtı sakla, dondurulmuş adayda tam 1024 açık koşuyu yenile. Sv65 çözülmezse B2_BATU_DEVIR.md. combat.js B3 talepleri O-x tek sahip sözleşmesiyle. Düzeltme SHA, komutlar, kapsam ve ham test kanıtı bırak; kendi H1 koduna bağımsız kabul verme. Grok/katkısız denetçi çapraz kontrol eder. Diğer B2 işlerini sürdür.
```

## P-G — TARİHSEL teknik destek; yeniden gönderme

```text
Doğrudan Grok Build, P0 tamamlandı. Yetkili repo ve güncel Opus SHA [SHA] üzerinden salt okunur H1 denetimi yap. REV03 §6'daki üç döngüsel hash bağını, dış doğrulanabilir commitment kaydını, pozitif sentetik kabul kipini, negatif testleri, etkin girdi/fail-closed/ayrıklık/resume ve gizlilik sınırlarını kontrol et. Gerçek gizli girdi veya taahhüt üretme/isteme; kod değiştirme, push etme. Her bulguya dosya/komut/kanıt ve öneri ver; Opus tek B2 dosya sahibi olarak düzeltir. Düzeltme commit’i varsa gerçek sentetik pozitif/negatif testleri temiz checkout’ta yeniden koş; yoksa kusuru ve beklenen kontrol listesini raporla, düzeltilmiş gibi gösterme. Tavsiyelerini beyan et; kendi ürettiğin kod veya uyguladığın düzeltmeye bağımsız kabul verme. Erişemediğin testi açık bildir. Genel yeniden planlama veya tam test matrisi yok.
```

## P2-B — TARİHSEL, tek son devir mesajıyla yürürlük dışı

```text
Opus'un B2_BATU_DEVIR.md [SHA/YOL] ve geçerli son dal/SHA [SHA] üzerinden yalnız [DEVREDİLEN GÖREVLER] için B2 geliştirme yetkisi veriyorum. Opus bu dosya/görev kapsamına artık yazmayacak; diğer alanların tek sahipliğini kayıtla. Tam B entegratörü değilsin, P5 ayrı. Yetki dışı kaynaklara dokunma. Özgün REV02 eşikleri, kanıtlar, gerçek test/PG/replay, H1 fail-closed ve gizli girdi yasağı korunur. Başarısız deneyleri tekrarlama. Çözümsüz kapıyı kanıtla açık bırak; son aday ve ham kanıtı yetkili entegratöre teslim et.
```

## P4 — Sarı'ya TEK TAM DEVİR (tarihsel yetki şablonu)
**Yalnız açık kullanıcı devir kararıyla. P1 yapılmadıysa B2 eki bu kayda dahil; ayrı ikinci rapor yok.**

```text
Sarı Fable, güvenli kayıt noktasında dur. Kalan B ekibi çalışmalarını Batu'ya devredeceğiz. Opus B2 devir kayıtlarına ve güncel SHA'ya atıf ver; Opus'un yetkili dalını sıfırlama veya onun adına yazma. B-1 §5 yetki atfını kaydet. B2 bölümünde geçerli checkpoint, açık kapılar ve sahiplik; gereksiz ikinci rapor yok. B3 için son temiz kaynak SHA/dal, beş grubun tamam/yarım durumu, 108 ID'nin puan/ret/doğru durum ve ilk turdaki 13 ve güncel kalan yanlış durumların UI/shared/test ayrımı, mevcut grafiklerle kalan işler ve kısmi olsa bile tek V15 ihtiyaç listesi, B4/B5/B6 kalan kapıları, paket tazeliği durumunu kaydet. Kalıcı çekim/çift üretim betiği, ekran/ref/çözünürlük/dil/durum ve SHA-256 manifestini GitHub'a yetkili kapsamda koy; büyük/özel ham kanıtların doğrulanmış özel kalıcı konumunu yaz. Geçici scratchpad kanıtı teslim sayma; eksik görüntüyü açık işaretle. B0/B1 kapalı. Gerçek kullanılan skill adı/sürümü/kaynağı/kurulum/doğrulama komutu, araç ve ortam, ilk devam komutu, erişim engeli, açık kullanıcı kararları ve geri dönüş yolu zorunlu. Gizli girdi/token koyma. Yaklaşık 120 satırlık kısa ana belge + makine okunur manifest ve SHA'lı atıf; geçmişi yeniden anlatma. GitHub'da yetkili dalına checkpoint ve devir belgesi gönder. Yeni geliştirme açma; dal/tam SHA/belge/eksik/limit ve Batu'nun tek başlangıç promptunu bildir. Tam yetki ancak kullanıcı P5'i verince geçer; o anda Sarı yazmayı bırakır.
```

## P5 — TARİHSEL, gerçekleşmiş ilk Batu devri; tekrar gönderme
**P4 kaydı ve kullanıcı açık tam devir yetkisinden sonra; B2 henüz bitmemiş olabilir.**

```text
Sana B ekibinin tam geliştirme ve tek entegrasyon yetkisini veriyorum. Sarı'nın dondurulmuş B3 SHA/dalı [SHA/DAL], B_TAM_DEVIR.md [SHA/YOL], Opus B2 son checkpoint'i veya donmuş aday [SHA/DURUM] ve varsa Batu'ya devredilmiş B2 kapsamı [KAPSAM]. Sarı artık yazmayacak. Gerçek skill ve ortam kayıtlarını doğrula, gerekli eksikleri kur. B2'yi baştan yapma. Opus aktifse onun B2 sahipliğini koru; yalnız açık kullanıcı devriyle devralınan B2 görevlerini tamamla. Opus devrettiği alana yazmaz. B3 kaynak adayını koruyarak B2 kaynak commit'lerini geçici entegrasyon/test dalında merge et (rebase ile kanıt SHA'larını değiştirme); üretilmiş paket commit'lerini kaynak birleştirmesine taşıma. Birleşik kaynaklardan paket üret, ≤511 sınırını ve etkin simülasyon girdi eşitliğini doğrula; değişen kanıtlar ve zorunlu birleşik koşular yenilensin. B2 teknik kabulü öncesinde birleşik dal yalnız TEST_ADAYI; B3 üretim entegrasyonu/kapanışı ilan etme. Etkilenen savaş, Örs, Meydan, Rehber, FX/ses ekranlarında hedefli regresyon yap.
Sarı'nın yarım B3 işlerini ve ilk turdaki 13 yanlış durumdan güncel kalanları tamamla. combat.js sahibi Opus aktifken Opus olarak kalır; B2 teslimi veya açık P2-B yetkisiyle Batu'ya geçer; sahipliği protokolde yazılı belirle, A/V taleplerini O-x üzerinden yönet. V15 ihtiyaçlarını kullanıcı/GPT'ye ver; yeni özel grafik üretme. Onaylı V15 gelince uygula, eski kullanılmayan varlığı ancak güvenle doğrulanırsa temizle; dosya bütçesi ve özgün kimliği koru. V15'e bağlı açıkları açık tut, beklerken izinli B4/B5 hazırlığı yap; resmî faz kapıları değişmez. 6→46→56, 108 doğru durum, rubrik, TR/EN ve çözünürlük/44px/0 kritik, 115 A/V ve diğer kapıları koru. B2/B3/V15 geliştirici adayını ve açık kapıları sabitle; bağımsız kabul henüz değil. P7-A ile önce oynanabilirlik provası ve B4→B5→B6-Ara geliştirici teslimini tamamla. Gerçek kesinti durumunda güvenli devir kaydı bırak; kullanıcı yetki kararı olmadan yeni entegratör yaratma. B0/B1 kapalı, gizli holdout yok.
```

## P5-V — TARİHSEL, V15 üretim teslimi mevcut; tekrar gönderme

```text
Sarı veya devirden sonra Batu tarafından dondurulan [B SHA + V15 LİSTE BAĞLANTISI] ile P35, V13 ve V14 kimliklerini doğrula. Mevcut varlıkla çözülen kayıtları ele. Her istek için tek varlık ID, gerçek ekran/durum ve referans çifti, iki halk varyantı, gerekli boyut/format/şeffaflık, atlas veya hareket gereksinimi ve bütçe belirt. Yalnız onaylı listeyi üret; aynı varlığı iki kez üretme. Gemini gerekiyorsa aşağıdaki mesajla ayrık ID’leri kullanıcı üzerinden ilet. Kaynak/kullanım hakkı, dosya/atlas eşlemesi, bayt, SHA-256 ve örnek görünüm içeren tek V15 manifestiyle yetkili özel konumda teslim et. B deposuna yazma. Entegratör, doğru gerçek sahnelerde güncel puanlama ve 511 kontrolünü yapacak; sanat teslimi ekran kabulü değildir.
```

**Gerekirse kullanıcı → Gemini, GPT 6.2’nin ayırdığı alt liste için:**

```text
V15 desteği: yalnız [VARLIK ID’LERİ], [P35 REFERANSLARI], [FORMAT/BOYUT] ve [YETKİLİ HEDEF] kapsamında üret. Elentha/Kragmir kimlikleri ile özgün tasarıma uy. Her çıktının ID, kaynak/kullanım bilgisi, ölçü, bayt ve SHA-256 kaydını GPT 6.2’nin birleşik manifestine geri ver. Yeni istek veya repo değişikliği açma.
```

## P7-A — Tek son devir kapsamındaki geliştirici işleri (ayrı mesaj yok)

```text
B2+B3+V15 birleşik geliştirici adayında önce iki halkta kısa gerçek oynanabilirlik smoke provasını kendi iş akışında yap; ayrı görev, onay, kapsamlı tekrar ya da bağımsız kabul açma. Sonucu mevcut geliştirici kanıtına kaydet; kapsamlı E2E B5'te kalır. Sonra resmî B4 performans → B5 özel Yapıt → B6-Ara geliştirme teslimi hazırlığı. REV02 bütün geliştirici kapıları, 108 ayrı ≥85 ve ≥90 hedefi, 6/46/56 kapsam grupları (ayrı kapı yok), TR/EN/çözünürlük/44px, doğru durum/0 kritik, 115 A/V, 511, paket tazeliği, gerçek PG RC=0 sıfır atlama, 1024 replay, iki halk rota/sandbox, performans ve özel erişim kanıtları. H7 fiziksel cihaz kapsam dışı. Gerekli açık kusurları tamamla; Sv65 gibi açık zorunlu geliştirici kapıyı başarılı gösterme. Bağımsız holdout HARİÇ; B2 bağımsız kapısı açıkken resmî üretim kabulü yok. B6-Ara kaynak SHA, özel oynanabilir sürüm, kanıt/ham manifest ve geri kurulum; ZIP ≤30.000.000 bayt. B geliştirici işleri tamamlanınca sabit B6-Ara SHA bildir. Sv65 veya başka zorunlu kapı çözülemezse §3 kullanıcı karar noktasına başvur; şerhli teslim ancak açık kullanıcı onayıyla, FAIL/BLOCKED korunarak mümkündür. Gizli holdout yok, kamuya yayın yok, final kabul yok.
```

## P7 — Tek son devir kapsamındaki denetime hazır aday (ayrı geliştirme emri yok)
**B6-Ara geliştirme tesliminden sonra; dört denetçiye tek temiz SHA.**

```text
B6-Ara tabanlı birleşik adayda değişen etkin girdileri belirle; etkilenen B4/B5/B6 kanıtlarını ve zorunlu birleşik kontrolleri yenile. B6-Ara kapılarını geriye dönük başarılı ilan etme; bağımsız son kabul P9-D/P10. Güncel paket ve ≤511, gerçek PG sıfır atlamalı tam regresyon, 1.024 eski replay, R28/R29/H1 geliştirici kapıları, TR/EN, 108 P35 doğru durum ve A/V, güvenlik, ekonomi, iki halkın sandbox/rota kanıtı, performans ortamı ve canlı Yapıt erişim şerhini raporla. H-7 fiziksel cihaz KAPSAM_DISI. Teknik kabulü geçmeyen fazı test adayı/hazırlık olarak açık yaz. kapanış matrisi, test komutları, ham manifest, gerçek kanıt erişimi ve açık kusurları tek temiz SHA'ya bağla. Dört denetçiye aynı aday verilecek. Henüz gizli holdout veya final kabul/yayın yok.
```

### P8 — Bütün mevcut ürün sistemlerinin eksik ve kalite kapsamı (07.12 kullanıcı kararı)

Bu çalışma P8'in içindedir, ayrı geliştirici denetimi değildir. Dört denetçi aynı sabit adayda kaynak envanteri (shared, dispatch, istemci rotaları, sunucu, içerik ve paket), onaylı tasarım/kurallar, eski açıklar ve gerçek oynanıştan ortak izlenebilir kapsam oluşturur. Her mevcut işlev için sorumlu katkısız denetçi, kapsam, beklenen/gerçek davranış, test/kanıt, PASS/FAIL/BLOCKED/KAPSAM_DISI gerekçesi kaydedilir. Statik envanter veya geçmiş PASS canlı doğrulama yerine geçmez; her özelliği her denetçiye tekrar ettirme. Çakışan ve kanıtsız kalemleri P8-T birleştirir; eksik kapsama katkısız hedefli kontrol atar. Mevcut bağımsızlık matrisi ve P9-D gizli holdout ayrımı değişmez.

| Denetim alanı | Kapsam (katkı çatışmasında çapraz atama) |
|---|---|
| Savaş/ekonomi ve eşya | Neon + Grok/GPT katkısız kısımlar: tüm yasal eşya aileleri/kademe/nadirlik/kuşanım/alternatif yapıların gerçek değeri; 698 taban taraması ve ESYA_DENGESI.md tarihsel açıkları (KO nadirlik, Elixir/Oasis, Chitin/Full Plate/Crimson/Crystal/Dread Shield, takı/erken eşsiz, Hell Breaker, Sur63–65, Ağu60–62 PvE); sonraki kanıt varsa koru, yoksa hedefli doğrula. Ganimet, Örs/Muska, maliyet/edinim, fiyat, enflasyon, XP/ödül, uzmanlık, PvP/PvE ve tüm savaş kipleri. Onaylı KO kuralları izinsiz değişmez. |
| Bütün ürün içeriği ve oyuncu deneyimi | GPT ana, Opus/Grok/Neon katkısız çapraz: giriş/öğretici→65, görev/NPC/destan/bölgeler, ustalık/başarım, koleksiyon, balıkçılık/maden, Ahır/Han, dükkân/karaborsa/çark, günlük ve çevrimiçi ödüller, premium yerel/izinli işlemler, klan/arkadaş/posta/pazar/sohbet/ortak Kristal odası, tekrar döngüleri, anlaşılabilirlik, ödül tatmini. Kaynak ve dispatch envanteriyle adı burada geçmeyen mevcut işlevleri de kapsa. |
| Görsel/işlev/işitsel deneyim | Opus ana, katkısız çapraz: bütün gerçek ekranlar, P35/108, TR/EN, iki halk, erişilebilir dokunma, ses/müzik/efekt/animasyon, geçişler, oyun hissi; gerçek dinleme mümkün değilse açıkça BLOCKED veya kanıtsız yaz. Kendi B2/O katkısını bağımsız onaylama. |
| Teknik ürün ve güvenlik | Grok ana, katkısız çapraz: tam dağıtım/paket/performans/kayıt-göç/PG/otorite/istismar, eşzamanlılık, iki halk canlı rota ve hata kurtarma; eski güvenlik ve ekonomi şerhleri, gerçek işlev davranışı. |

Kapsam sınırları: çevrimiçi oyuncu listesi kaldırılmış, gerçek sohbet ve çevrimiçi ödüller korunur; fiziksel Android/iOS/Safari, yeni multiplayer altyapısı, gerçek ödeme/ücretli işlem, A ekibi birleşimi, kamuya yayın kapsam dışı. Mevcut onaylı ürün kuralları ve kullanıcının müzik lisanslarını şimdilik dışarıda tutma kararı korunur. Önceki 108 ekran/teknik/ekonomi kabul kriterleri gevşetilmez. Tespit edilen kalite açığı yeni ürün kuralı gerektirirse öneri/karar olarak ayrılır; izinli hata düzeltmesi P9'a gider. Bütün ürün incelendi demek için envanterin hiçbir mevcut işlevi gerekçesiz dışarıda kalmamalıdır.

## P8 — Kullanıcı → dört denetçi, ayrı ve eşzamanlı

Her alıcıya aşağıdaki ortak mesajı ve hemen altındaki kendisine ait tek odak satırını gönder. Köşeli alanlar P7 tesliminden gelir. Kendi katkısı başka bir denetçiye atanan kişi, o bulguda ilk bağımsız hükmü vermez.

```text
Korant Online V51 bağımsız ürün denetimi. Temiz aday [TAM SHA], izinli depo [URL], teknik kapılar ve ham kanıt indeksi [YOL]. Bu mesajla birlikte verilen odakta V5-FABLE ve teknik B2 REV02’ye göre incele. Önce geçmiş katkı ve yeteneklerini bildir. Yalnız kapsamındaki hedefli kontrolleri yerel/izole ortamında yürüt. P8 bütün mevcut oyun sistemleri eksik/kalite envanteri ortak zorunlu kapsamdır; atanmış bileşenler için kaynak/işlev envanteri, kanıt ve açıkları kaydet. Okunan kayıt, yeniden çalıştırılan test ve erişilemeyen kontrolü ayır. Diğer raporları isteme; geliştiriciye veya GitHub’a yazma; holdout isteme. Her bulgu için benzersiz ID, önem P0–P3, aday ve dosya/kanıt, beklenen ve gözlenen davranış, tekrar komutu, önerilen düzeltme ve doğrulama ver. Sonunda uygun / şartlı uygun / ret, açık kapılar ve bağımsız hüküm veremediğin alanları bildir. Kendi yazdığın kod, kalibrasyon, varlık veya uyguladığın düzeltmeye bağımsız kabul verme. Tasarım tavsiyesi ve önceki danışmanlık hükümlerini beyan et; bunlar tek başına diskalifiye etmez. Sabit ölçüt ve ham kanıt esas; Neon H1 için tek onaylayıcı olamaz.
```

- **GPT 6.2’ye ekle:** “ürün kuralları, iki halkın kullanıcı rotası ve kapanış tutarlılığına bak. Kendi V15/P35 katkılarını Opus’a bırak.”
- **Neon’a ekle:** “Ö1, Ö2, R28/R29, H1/Sv65, PG ve replay kanıtlarını hedefli denetle. geçmişte yaptığın B3/koordinasyon alanlarını bildir; onların son kontrolü ilgisiz denetçiye gider.”
- **Opus’a ekle:** “Gerçek B3 durumu ve ekran/rubrik örnekleri, iki halk, TR/EN, dar/portrait, V15 ve özel Yapıt rotalarını incele. Kendi tüm B2/Ö1/Ö2/H1/Sv65/O-2/O-3, artımlı kalibrasyon ve ses katkılarını bağımsız hüküm kapsamı dışında işaretle.”
- **Grok Build’a ekle:** “P0 makbuzuna ve varsa P-G desteğine ek olarak bu adayın gerçek checkout ve komut çıktısını bildir. Paket tazeliği/511, manifest ve temiz geri kurulum, B4/B5, açık H1 provası ile kanıt/taahhüt bağının teknik tasarımını denetle. Gerçek gizli girdi kullanma. Yürütülemeyen testi adıyla kaydet. H1/test tavsiyelerini beyan et; kendi kod veya düzeltme katkına bağımsız kabul verme.”

## P8-T — Kullanıcı → GPT 6.2, dört rapor tesliminden sonra

```text
[Aday SHA] üzerindeki dört ayrı rapor [LİNKLER] için tek bulgu matrisi hazırla. P8 bütün ürün kapsam matrisini de birleştir, eksik kalan işlevleri katkısız hedefli kontrole ata. Yinelenenleri tek ID altında kaynaklarıyla birleştir; farklı sonuçları ham kanıtla yan yana koy. Kendi raporuna üstünlük verme. Kritik çelişkiyi katkısı olmayan denetçiye yalnız hedefli tekrar için yönlendir. Her kayıtta yetkili geliştirici/entegratör, bağımsız yeniden doğrulayıcı, beklenen kanıt ve açık karar alanı olsun. Zorunlu kapı ihlalini oy çokluğuyla kapatma. Onaylı ölçüleri değiştirmeden P9’a girecek tek listeyi ver.
```


## P9 — Yetkili entegratöre son düzeltme ve teslim hazırlığı
**Dört raporun birleşik bulgu listesi hazır olduğunda. Rutin izinli düzeltmeler ayrı onay beklemez; kullanıcı yetki/ürün/ölçüm değişikliği gerekiyorsa yalnız ilgili karar.**

```text
Dört denetim raporunun tekleştirilmiş bulgu listesi [SHA/YOL], P8 aday SHA [SHA] esas. Kusurları öncelik sırasıyla düzelt, yeni kapsam açma. Kapanış matrisinde P8 SHA → bulgu ID → düzeltme commit'i → hedefli doğrulama kanıtı → final SHA zincirini kur. Kritik etkilenen bulgular yeni adayda çapraz doğrulansın; dört tam denetimi körlemesine yeniden yapma. B2 geliştirici kapıları, B3 rubriği ve resmî B4→B5→B6 kontrolleri, gerçek PG RC=0 0 atlama, 1.024 replay, paket tazeliği ve ≤511 güncel adayda doğrulansın; yalnız bütün etkin girdileri eşit geçmiş kanıtı devral. Son aday ve koşucu, yöntem/örnekleme (NT/snapshot), fikstür, analiz ve etkin girdi hash'lerini dondur; H1 dış taahhüt kaydı ile iki katmanlı bağın döngüsüz ve pozitif sentetik testle doğrulandığını kontrol et; bağımsız holdout ayrı yetkili ortamda P9-D ile yapılacak. Gizli girdi görme. Taahhüt veya bağımsız ortam eksikse BLOCKED yaz, diğer izinli hazırlıkları sürdür, nihai kabul ilan etme. Final kaynak/özel Yapıt/Git bundle/ZIP parçaları/manifest, kurulum-gerçek skill kaydı ve kapanış matrisi aynı son SHA'dan üretilmeli. Hedef [YETKİLİ DAL], özel kalıcı teslim [HEDEF] erişim ve kapasite doğrulanmadan hazır sayma. ZIP başına ≤30.000.000 bayt; tek mantıksal final ve SHA-256 manifesti. Erişilebilir parçaları boyut/hash/yeniden kurulumla doğrula. Sadece manifest veya geçici arşiv final değildir. Bağımsız kabul geçmeden, açık zorunlu kapı varken anahtar teslim başarılı deme. Kamuya yayın ayrı kullanıcı kararı.
```

## P9-R — Kullanıcı → bulgunun bağımsız doğrulayıcısı, düzeltmeden sonra

```text
[ÖNCEKİ SHA/BULGU ID] için [DÜZELTME COMMIT’İ] ile [SON ADAY SHA] arasındaki değişikliği ve [HEDEFLİ KANIT]ı doğrula. Etkilenen davranışı yeniden ölç, önceki ve sonraki sonucu kaydet. Başarılı, açık veya erişim nedeniyle doğrulanamadı hükmünü kapanış matrisine ilet. Kaynak değiştirme; ilgisiz tam denetimi veya holdout’u tekrarlama.
```

## P9-D — Ayrı yetkili doğrulama ortamına teknik koşu (dört denetçiden ayrı iş)
**Yalnız geliştirici kapıları geçtiğinde, son düzeltmeler bitip aday ve yöntem donduğunda, kullanıcı muhafaza/ortamı yetkilendirdiğinde.**

```text
Sen bağımsız teknik doğrulama ortamısın; geliştirici bağlamını veya gizli girdileri Sarı/Batu'ya taşıma. Yetkili salt okunur final SHA [SHA], koşucu/ölçüm/analiz/fikstür hash'leri [MANIFEST], aday dışı önceden yetkilendirilmiş commitment kaydı ve özel girdi [yalnız izole ortamda çözümlenen yetkili yerel başvuru; mesaja gizli değer koyma]; gizli paket ve aday/koşucu bağını ayrı manifestte doğrula ile çalış. Mevcut R28/R29 taahhüdü ve ayrı H1 kapsamının gerçek bayt/girdi bağı, önceden dondurulmuş NT ve snapshot, gizlilik ve kullanılmamış kapsam doğrulanmadan çalışmaya hazır/kabul yazma. Gizli koşudan önce gerçek tohum kullanmadan pozitif sentetik kip ve negatif kontrol testlerini temiz ortamda yeniden üret; başarısızsa BLOCKED. R28/R29 ayrı özgün 54×200 ve H1 16×64 tam doğrulama, bütün bağlayıcı kapılar; ham hash, 18 gün/satır ve benzersiz yörünge, blok t güven aralığı, eksik/tekrarlı/veri bağı doğrulaması. Girdi/aday/koşucu hatasında fail-closed. Kabul sonucunu geliştirme için ayar girdisine dönüştürme. Kamuya yalnız güvenli sonuç/commitment/manifest; ham kanıt yetkili özel hedefte. Gizli tohum, yeniden türetilebilir bilgi ve özel veriyi Git/Drive/devir belgesine koyma. RC=0 hesap tamamlandı demektir, kapı geçişi ayrıca. Son SHA ile kanıt bağı, gerçek komut/ortam, açık kapılar ve PASS/FAIL/BLOCKED durumlarını bildir. Kaynak değişikliği yapma.
```

## P10 — Yetkili entegratöre B6-Final nihai kapanış (koşullar gerçekten sağlandığında)

```text
B6-Final: son dondurulmuş B tabanlı birleşik aday [SHA], B6-Ara SHA, dört denetim bulgu kapanış matrisi, B4/B5/B6 ve bağımsız doğrulama sonuçlarını birlikte doğrula. Açık zorunlu kapı varsa final kabul verme; ara teslim olarak açık şerhle bildir. Hepsi geçtiyse aynı SHA'dan özel oynanabilir oyun, kaynak/Git bundle, yeniden üretim/kurulum komutları, gerçek skill kaydı, ZIP parçaları (her biri ≤30.000.000 bayt) ve tek SHA-256 manifesti, performans/lisans/kapsam dışı şerhler, nihai kapanış matrisi ve geri dönüş yöntemi teslim et. Kalıcı hedefe erişimi ve tüm dosyaların hash'ini doğrula. Yetkili nihai dalı kullanıcı kararına göre güncelle; force push/kamusal oyun yayını yok. B ana hattır. Yalnız kanıtla desteklenen kabul durumunu bildir.
```

---

## PY — Kullanıcı → yetkilendirilen yedek oturum (Sarı / Opus / Batu), yalnız kapasite devri gerekirse

```text
[ÖNCEKİ SORUMLU] güvenli kaydını bıraktı ve devredilen alanda yazmayı durdurdu. Yetkin [B2 YÜRÜTÜCÜSÜ veya TEK B ENTEGRATÖRÜ]. [DAL/TAM SHA], [DEVİR KAYDI], [HAM MANİFEST], [AÇIK KAPILAR] üzerinden önce kaynağı, kalıcı kanıtı ve gerçek araç/skill sürümlerini doğrula. Kayıttaki ilk devam komutunu uygula. Bitmiş araştırmayı ve geçerli kanıtı yeniden üretme. Yetki dışı alanları değiştirme; gizli girdi isteme. Geri yüklenemeyen kanıtı veya açık kararı adıyla kaydet ve izinli diğer işlere devam et.
```

## 9. Kesin kararların uygulanması ve geçiş kuralı

§0 karar kutusu yetkili kayıt veya kullanıcı kararıyla güncellenir; ölçüm kararını sonuçtan sonra seçme. P2'nin tamamını yeniden gönderme. P7-A kısa smoke B4'ten önce; B4/B5/B6-Ara geliştirici tesliminden sonra P7 birleşik aday hazırlanır. B2 bağımsız kapısı açıkken B3/B4/B5/B6 için resmî üretim kabulü yok; B6-Ara bir geliştirici teslimi ve holdout hariç kanıt paketidir. P9-D geçince P10'da aynı temiz SHA üzerinde bağımlı kapılar B2 → B3 → B4 → B5 → B6-Final sırasıyla kapanır. Aday değiştiğinde etkin girdi eşitliği ve etkilenen kanıtlar doğrulanır. Sırf statü değişti diye aynı testi tekrar etme. Gerçek erişim engelinde güvenli checkpoint; kullanıcı yetkisi olmadan tam devir yok.

## 10. Nihai kabul ve teslim kontrol listesi

Yetkili entegratör her madde için kapsam, aday SHA, ham manifest ve hüküm kaydeder. PASS, FAIL, BLOCKED ve kapsam dışı ayrı tutulur. Testin tamamlanması ve teknik eşiğin geçilmesi iki ayrı kayıttır.

- [ ] Tek B entegratörü, gerçekleşmiş Opus/Sarı/Batu devirlerinin SHA’ları ve sahiplik doğrulandı.
- [ ] H1 nihai geliştirici adayında 1.024 açık yörünge provası (000c82b altyapı provası yerine), negatif testler, kesinti/devam ve bağımsız yeniden hesaplama geçti; üçlü hash kusuru giderildi, dış taahhüt kaydı ve pozitif sentetik kip doğrulandı. Gerçek ölçüm tanımı ve snapshot değeri önceden sabitlendi. B2’nin tüm geliştirici ve ayrı bağımsız kapılarında bağlayıcı sonuçlar mevcut.
- [ ] Sekiz uzmanlık, bütçe, XP, eşya, Köz/Örs, Normal rota ve 65/180/365 günlük defter; solo ve diğer modlar, 1.024 tarihsel replay ve sunucu otoritesi doğrulandı.
- [ ] B3’te 6/46/56 kapsam gruplarında doğru durum, iki halk ve zorunlu bağlamlar doğrulandı. Son geçerli puanlama her ID için kayıtlı. 108/108 ayrı ≥85, hedef ≥90 (95 zorunlu değil); 17 durum, 21 tarihsel karşılık, 115 A/V ve 32 kapanış kontrolü; referans ve ham görüntüler kalıcı, manifestten bulunabilir.
- [ ] V15 talepleri ve kullanılan onaylı varlıklar karşılıklı izlenebilir. Pakette kullanılmayan varlıklar otomatik silinmedi. Son yayın ve özel Yapıt sayımı ≤511.
- [ ] B6-Ara SHA ve geliştirici teslimi mevcut; etkilenen kanıtlar yenilendi. B4 gerçek dağıtım koşullarındaki ölçüleri, B5 sandbox ve iki halk rotası, canlı özel bağlantı erişimi/şerhi, H-4/N1, B6 temiz derleme ve gerçek PostgreSQL RC=0 / sıfır atlama kanıtları bağlı.
- [ ] Dört doğru denetçinin P7/P8 SHA’sına bağlı ayrı raporu ve tüm mevcut ürün işlevlerini kapsayan P8-T eksik/kalite matrisi mevcut; Opus B2/H1, Grok teknik katkısı, GPT/Gemini V15 ve Neon geçmiş katkıları için bağımsız çapraz atama kayıtlı. Kendi katkısında çapraz hüküm ve kritik düzeltmelerin final SHA’da yeniden doğrulanması kayıtlı.
- [ ] B6-Ara gizli holdout tüketmeden tamamlandı; gizli girdisiz geliştirici teslimi ve kontrollü P9-D bağımsız sonuç makbuzu ayrı. Yetkili doğrulayıcı kapsamı, girdi bağı ve nihai SHA eşleşiyor; açık zorunlu kapı yok.
- [ ] Özel oynanabilir Yapıt sürümü, temiz kaynak SHA’sı, Git bundle, lisans/ortam/skill kayıtları, yeniden üretim ve geri dönüş komutları tek manifestte. Her ZIP ≤30.000.000 bayt; hedefte boyut/hash doğrulaması ve temiz geri kurulum tamamlandı. Yetkili hedef kullanıcıdan erişilebilir. Kamuya yayın ayrı yetki gerektirir.

**Kapanış:** Kullanıcıya tek teslim bağlantısı, tam final SHA, özel Yapıt erişimi, kabul matrisi ve geri kurulum komutu verilir. Bir zorunlu madde kanıtsızsa mevcut çıktı, engeli belirtilmiş ara teslim olarak korunur.
