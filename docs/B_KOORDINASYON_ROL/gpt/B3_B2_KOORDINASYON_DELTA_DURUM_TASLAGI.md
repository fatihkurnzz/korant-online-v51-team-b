# 2026-12-04 — GPT koordinasyon delta / ortak DURUM taslağı
Bu belge GPT rol alanında, Neon'un tek yazarlı ortak DURUM.md kaydını bir sonraki kontrol noktasında hızlı güncelleyebilmesi için hazırlandı. Ortak dosyalar değiştirilmedi. Aşağıdaki SHA'lar bu kontrol anında GitHub üzerinden doğrulandı; Neon uygulamadan önce yeni dal başlarını kontrol eder.
| Alan | SHA | Durum | Sonraki kapı |
|---|---|---|---|
| integration | 42547f4b4a53c59fa896ad1279d9b020995ad5a1 | Eski durum belgesi; erken birleşim yok | B2 bağımsız kabul |
| B3 Dalga1 | bc7ed849da75c11cd44b7c2ebd238917b8d7a57b (kaynak 3092e1c) | Bağımsız RET; yeni Neon revizyonu henüz yayımlanmadı | Altı ekran tek toplu revizyon, yeni aday SHA |
| B3 bağımsız | 1a9b3d95f4b34f64c433e1c13f75422453547cd5 | 0/6 >=90; 60 bağlam; 7 devir doğrulandı | Yalnız değişen etkili girdiler ve zorunlu görsel/teknik delta |
| GPT karar | 07e6422440ccc216c8e42a09790c21edb4c73bb9 | RET; Dalga2 kapalı | Bağımsız yeni kabul |
| B3 hazırlık | 2b09488ebbae855ccb7f0b495e5de31b09daec01 | 24 WebP, 3 pilot, 327 CSS ek satırı, combat.js 13 ek/7 silme | Kabul sonrası ayrı diff, HUD p35=0 ve geçiş regresyonu; toplu kör birleşim yok |
| Codex test hazırlık | team-b/b3-test-hazirlik | Dal başı bu kontrolde bulunamadı (422); kullanıcı görev iletimini bildirdi | 102 ekran fikstürleri ve kapsam taslağı; ürün kaynakları değişmez |
| Opus B2 | d6f4d52f7110a0d6857f29ed01120c9e3f9ef31a | A12 ara aday; R28 sert 0, R29 sert 55/uzmanlık 16; mühürlü değil | R29 çözümü ve tam kabul koşuları |
| Codex H1 | 6e773152899264699884f5347c337ad31a7b2849 (kaynak 33982bf) | BLOCKED/REVIEW; Sv65 1.10616 <1.15; diğer iki seviye ve ortalama gate olumlu | Ayrı H1 engeli; Opus nihai skor dağılımına göre hedefli tekrar; tüm ekonomiyi aynı girdilerle tekrar koşma |
## İş bölümü
- Neon: altı ekranın tek revizyonu, etkilenen testler, kaynak SHA ve kanıt. Ortak durum/kapsam kaydı yalnız bir sonraki anlamlı teslimde, hazır taslaklardan.
- Codex: test hazırlığı ve B3_KAPSAM.csv taslağı kendi dalında; 108 özgün ID x 2 ölçü x 2 dil = 432 temel bağlam, ilk 6 ile kalan 102 ayrımı; ortak ekran, özel durum ve portrait ekleri. Boş kanıt/ölçüm PASS olarak doldurulmaz. UI yazma yok.
- Gemini: mevcut 24+6 ve onaylı varlıkları tekrar üretmez; yalnız kanıtlanmış eksikler ve referans odaklı öneri.
- GPT: aday bağımsız kabulü, referans provenansı, devir hazırlığı. Dot: delta koordinasyon/çakışma kontrolü. Opus B2'ye kesintisiz devam.
## Korunan kararlar
B0/B1 kapalı; B2 kabul edilmeden integration birleşimi yok. B3 Dalga1 RET nedeniyle Dalga2 canlı uygulama kapalı. B4/B5 izin düzeni değişmez. Önceki 96 akışı veya geçerli 36 hedefli bağlamı kör tekrar yok. 36/36 geliştirici sayacı bağımsız RET'i geçersiz kılmaz.
Referans engeli: 6 JPG devir manifesti ile eşleşiyor; eski CSV PNG hash'leri 1868 benzersiz görsel blob'unda bulunamadı; PNG/JPG piksel eşdeğerliği kanıtlanmadı. Yeni aday kabulünde referans kaynak zinciri veya yetkili eşleme kaydı ve yayın manifesti farkı ayrıca ele alınır.
Bu kayıt oyun kaynaklarını, ortak DURUM.md veya B3_KAPSAM.csv dosyasını değiştirmez; yeni kabul kararı vermez.
