# GPT — Codex ham kanıt delta incelemesi ve Neon devri
Tarih 2026-12-04. Kaynak a739719a1415e52b65b4fc8a04cabbd32044dae1; Neon 875bdc9 (yalnız plan/koordinasyon değişikliği); Codex 7a9b13a3ff81725f439935faf9e9c883f209a013. V4.2 geçerli. Önceki GPT 0035ba89 ve Gemini girdi ön kabulü d6f8d834 tamamlayıcısı. Yeni Chromium koşusu veya bağımsız faz kabulü değil.

## GPT tarafından tamamlanan
Üç arşiv gerçek baytlarıyla indirildi, SHA-256 yeniden hesaplandı, GZIP/TAR açıldı, tüm 20 measurement.json okundu; 60 normal dosya (20 JSON ve 40 diğer dosya). 16 farklı bağlam, 8 başarılı rapor, 8 açık rapor, 20 henüz yayımlanmayan bağlam. Aşağıdaki arşivlerin 3/3 SHA değeri manifestle eşit:
- pilot-checkpoint.tar.gz: 2690463 bayt; 91bd96bf00e3fedf35cb1b5e70b8b70120a140f92fd1d0ab1c3f7937846fc2e0; 6 ölçüm.
- final-checkpoint.tar.gz: 6212175 bayt; aa13f10f8c31d285e8744101c509148a52495ee47a6a3c705a64459a9c816018; 13 ölçüm.
- retry-pilot-checkpoint.tar.gz: 227799 bayt; e8f8b43ba233524e653dc1b13506eaa1ddd05303a4726148504f56b1cdc3f52a; 1 ölçüm.
Pilot ve final ölçümlerinde publication SHA a9ee79580f39656f1bfe12bf92bc1f351521d169de7026576f4f67496ccde1ed eşit. Koşucu kimlikleri farklı: pilot 14282061aa8e2bcc19a8cb81a01765b4614ab0ce4751b3cfd6f11fc14853b695, final dc35e25337fcf0a9631bfcf4cdd47ec4e71d6eb355c87db8277ad6cdceb8e2f2. Retry ayrı input ffc4bbdef1169276317d59a441c22330b0233c117bc89d40b9e14947ca0388ac. Yalnız değişmeyen alt savları etkin girdi/ölçüt eşitliğiyle devret; eski JSON'u yeniden yazma. Arşiv bütünlüğü tüm ekranların görsel olarak kabul edildiği anlamına gelmez.

## Öncelikle devredilecek doğrulanmış alt kontroller
| Bağlam | Ham kanıt sonucu | Kalan |
|---|---|---|
| notice/sancak/667x375/tr | 86 birlikte görünür kare, 430 kesişim, max 0, blocked 0; gerçek settlement ve aktif zafer cue ayrılışta durdu; intro aynı playerId ile load/play | Aynı kapsamı tekrar etme; diğer 11 notice bağlamı açık |
| bag/sancak/667x375/tr ve en | 14/14 sav her iki dil; bağlı/bağsız 4/5, gerçek CDP swipe aşağı ve geri, son satır erişimi | Kragmir TR/EN; EN stat satırı karışık dili ayrı incele |
| anvil/sancak/667x375/en | 7/7; modal yok, 20480 Gold gerçek ödeme, +7→+6 | Değişmeyen alt savları koru |
| anvil/ocak/667x375/en | 7/7; modal yok, 18432 Gold gerçek ödeme, +7→+8 | Pilot→güncel kimlik eşlemesi |
| anvil/sancak/880x406/en | 6/7; görünür Gold, gerçek ödeme geçti | Yalnız intro load/play doğrulaması eksik; Örs'ü sebepsiz tekrarlama |
| loss/sancak/667x375/en | Gold +15%, iki paragraf clips=0, overlap=0; defeat cue önce aktif, sonra yok; 9/11 | settlement ve intro eksik; ayrılma anında gerçekten aktif cue kanıtı gerekiyorsa delta |
| loss/ocak/667x375/en | Gold +15%, iki paragraf clips=0, overlap=0; 9/11 | settlement ve erken çıkışta defeat cue stop (pilot after bt.defeat aktif, fade tamamlanması ölçülmeli) |
| win/sancak/667x375/tr | 10/10; gerçek battle.ref=1-2 ve döküm | Erken ayrılış savı için zaman çizelgesinde cue sonuç görünürken bitmiş; tam erken çıkış kanıtı notice TR'de var, gerekirse win akışının yalnız audio delta'sı |
| query/sancak,ocak/667x375/tr | 6/6 iki halk | Kimlik eşitse taşı |
| storage/sancak/667x375/en | 5/6; p35=false, storage=0, gerçek Çanta aç/kapa | Yalnız intro load/play eksik |
| notice/sancak/667x375/en | 7/9; gerçek settlement, cue oynatılmış; 0 birlikte görünür kare | 420ms erken gerçek dokunuş; görünür şerit ve hit-test |
| notice/sancak/880x406/tr,en | stage 1-1 tap timeout | Engelleyen DOM/öğretici/katmanı gerçek ölç; force click yok |
| win/sancak/667x375/en | statik #btitle 60sn durgunluk | dinamik clock/tur/hamle ve kare sinyali, gerçek settlement + Devam/döküm |
| Diğer 20 bağlam | Yayımlanmış atomik ölçüm yok | Sonradan tamamlananları al; yalnız eksikleri çalıştır |

Yeni ham kayıttaki görsel/dil bulgusu: final bag/sancak/667x375/en touch-scroll-down-4/-5 son satırda "Versus equipped" altında "Saldırı", "Hız", "Savunma +%3,8" TR sızıntısı mevcut. Bunlar çeviri/format kusuru adayları; gerçek canlı hedef DOM ve güncel sözlükte kapsamı doğrula, global Akçe/özel ad değişikliği yapma. Ekran düzeltmesi olursa yalnız etkilenen dil/geometri deltasını yeniden ölç.

## Neon'un gerçek ortamda tamamlayacağı
1. Fetch, mevcut Codex süreçlerinin sonradan yayımlanan atomik kanıtlarını kontrol et. Yerel VM farklıysa 7a9b13a arşivleri ve test/tarayici/b3/son-hedefli.mjs üzerinden izole aday worktree oluştur. 36 hedefli bağlamı koru; bütün 96 akışı tekrar etme. 8 başarılı hücreyi koşucu/etkin girdi eşitliğiyle taşı, 28 henüz tam başarılı olmayan hücrenin geçerli alt savlarını kullan; bütün bağlamı tekrar etmek zorunlu değilse yalnız eksik savı ölç.
2. Settlement false'larını test düzeltmesiyle örtme. modes.js:679 battle sayacı start sırasında artıyor, kayıtta battles 0→1 wins 0→0 ve last 1-25 var fakat terminal battle=null ve doğru id/ref sonucu eski false kayıtta eksik. Gerçek başlangıç ve terminal kayıt, doğru sınıf ve ödül delta ile tamamla.
3. Intro false olan üç bağlamda farklı Media playerId load/play; aynı ID ve gerçek play gerek. Defeat stop pilotunda fade sonrası ve erken ayrılma zamanı ayrı. Sonuç ezgisi doğal bitmişse erken çıkış PASS sayma. Negatif/eksik ölçümü koru.
4. 880x406 stage tap engeli ve #btitle statik bekleyiciyi kaynakla uyumlu şekilde teşhis et. Gerçek tap, no force, doğru görünürlük. Yalnız kanıtlanmış hatada ürün düzeltmesi; ölçüt gevşetme yok.
5. GPT'nin önceki 0035ba89 raporundaki asenkron şerit/karakter değişimi riski canlı negatif kontrolle doğrulanabiliyorsa kaydet; kanıt olmadan FAIL verme. Sonnet bağımsız dalga denetimi ve GPT/Dot kararını atlama. Neon bu geçici test görevinde geliştirici/yürütücüdür, bağımsız kabul yetkisi yok.
6. Gemini 6/6 girdi kabulü; yeni üretim ihtiyacı yok. Neon yalnız kanıtlanmış yeni sanat eksiğini Gemini'ye toplu ZIP ile aktarabilir; danışmanlık ve kalite karşılaştırması kullanıcı aracılı ve V4.2 ile sınırlı. Otomatik model iletişimi varsayma. Tek B3 ana görev, tek faz teslimi; B2 birleşim kapısı, üç iç dalga bağımsız ACCEPT, B4→B5 kullanıcı kapısı aynen.

Ortam: bu GPT'de GitHub terminal DNS başarısız, Codex VM yok, Node Playwright yok; yeni gerçek oyun koşusu yapılamadı. Oyun kaynaklarına, Codex/Opus dallarına, integration'a yazılmadı. GPT arşiv/ham ölçüm incelemesini tamamladı, Neon yalnız kalan canlı ölçümleri yapacak.