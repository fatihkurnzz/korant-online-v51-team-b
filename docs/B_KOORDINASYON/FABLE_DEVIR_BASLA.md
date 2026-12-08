> **Drive'sız P35 erişimi hazır:** [Özgün 108 ekran arşivi ve geri kurma komutu](varlik_devir/p35_orijinal/OKU.md). 14/14 Git blob kaynakla eşleşti. Harita da bu dalda. V13/V14/V15 entegre kaynakları kullan, yalnız gerçekten eksik kaynak ZIP istenirse kullanıcı arşivinden al.

# FABLE — GÜNCEL DEVİR BAŞLANGICI (08.12.2026)

Batu'ya ulaşılamıyor. Kullanıcı aynı tek entegratör sorumluluğunu Fable'a devretti. Bu dalı sürdür; geçmiş çalışmayı sıfırdan başlatma. Mevcut HEAD ve uzak başı kontrol et. Batu'nun ürün teslimi 8f104d4; son şerhli devir 7b80f3e; güncel talimat eki 186d488 ve bu dosyanın commit'i. Oyun kaynaklarına bu koordinasyon aşamasında dokunulmadı.

## Bağlayıcı kayıtlar

- [B6_ARA_DEVIR_SERHLI.md §13](B6_ARA_DEVIR_SERHLI.md#13-güncel-kullanici-talimati--fable-devir-alacak-08122026) — güncel görev ve şerhler; eski metin tarihsel.
- `origin/team-b/integration` üzerindeki `docs/B_KOORDINASYON/REV04_TEKNIK_GECIS.md` §11–16 ve merkezi `B2_KARAR_REV04_KABUL.md`; en az 499c8be (son koordinasyon güncellemelerini de kontrol et). GitHub fetch/git show ile oku; Drive gerekmez.
- B0/B1 kapalı. Yeni pilot, tekrar tasarım, yeni S1 geliştirmesi veya keyfi XP/H1/Köz kalibrasyonu yok. Geçerli ham kanıt korunur; bağımsız kabul ve muhafız gizli tohum kuralları değişmez.

## Öncelikli iş

1. B3: Tur16 104/108, üç zorunlu ret; Kristal Nöbeti E/K ve Yetenek Ağacı E/K, ayrıca ganimetli Kragmir zafer düğme taşması. 85 ve üzeri, teknik ret olmayan ekranları yeniden tasarlama. Tur17 yerel çalışma depoda yok; var sayma. Sadece gerçek eksik ve zorunlu doğrulamalar.
2. **Drive bağımlılığı kaldırıldı:** Onaylı harita, bu dalda `docs/B_KOORDINASYON/varlik_devir/VAHRAN_DIYAR_HARITASI_ONAYLI.webp` olarak hazırdır. 2336×1752 RGBA, WebP kalite 90, 1.003.114 bayt; SHA-256 `f215dfe22cd2f104635e043b18654deb23564d9472277879c641ad54b0c9759b`, Git blob `0163a55d38a0a23f6d4d87380c68a15bb1d3b5b8`. Özgün PNG'nin SHA-256'sı yukarıdaki kayıtta, kaynak arşivi Drive'dadır; üretim uygulaması için Drive erişimi gerekmez. Dosyayı hash doğrulayıp mevcut `oyun-son/sahneler/diyar_haritasi.webp` yerine entegre et; tasarım değişmez. Bu dosya dokümantasyon varlığıdır, şu anda oyun paketinde değildir.
3. Şerhli erken özel Yapıt: 516/511 BLOCKED. Yalnız gerçekten paket içine gömülmüş ve bağımsız yayın gerekmeyen kaynak dosyaları doğrulayarak yayın listesinden çıkar; referans/import, paket tazeliği ve ≤511 kontrolü. ZIP başına ≤30.000.000 bayt, güncel özel erişilebilir Yapıt, SHA, şerhler. Erken teslim nihai PASS değildir.
4. Mevcut sıralamayla birleşik iş: +120 enerji mevcut değere eklenir (tavana kırpılmaz); §13 ürün kararları; lisans belgelemesi kapalı, eski iki müziğin güvenli ikamesi ve MIT bildirimi açık. Performans mevcut profilde üçer ayrı medyan soğuk ≤30 sn, sıcak ≤10 sn, PASS sonrası optimizasyon uzatılmaz. B4/B5/B6 kapıları ve bağımsız kabul aynen.
5. Opus'un gerçek tamamlanmış R28/R29 adayını bekle ve güncel SHA/kanıtını doğrula; GPT teknik teslimi f318e7e, Opus son bildirilen T1 b2d0876. Yeni paralel entegratör yok; yalnız yetkili dal. Ara onay isteme.

## Erişim ve kayıp kanıt sınırı

Harita ve yürürlükteki talimatlar GitHub içinde. Batu'nun 07.12 tarihli makbuzunda doğrulanmış dört özgün P35/V13/V14/V15 ZIP'i Batu ortamında açılmıştı; yeni Fable ortamında erişilebilir oldukları henüz teyit edilmemiştir. Makbuz `BATU_DEVIR_MAKBUZU.md` bölüm Son birleşik devir, gerçek hash'ler ve dosya adlarını verir. Depodaki küçültülmüş `kanit_fable/b3/devir/cift2` özgün referans yerine geçmez. Özgün referans yoksa geçerli eski kanıtı kullan, kaynak olmayan bağımsız karşılaştırmayı PASS sayma; yalnız gerçekten engellenen doğrulamayı işaretle, diğer işleri sürdür. Kaybolmuş scratchpad verisini var sayma, aynı işi gereksiz tekrar etme. Yeni talimat için Drive erişimi şart değildir.
