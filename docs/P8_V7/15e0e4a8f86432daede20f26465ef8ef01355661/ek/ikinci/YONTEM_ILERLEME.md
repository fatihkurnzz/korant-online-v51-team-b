# İkinci tur · İş 1: gerçek kurallarla baştan sona ilerleme — önceden kayıt

Bu belge ilk koşudan **önce** yazıldı ve rapor dalına gönderildi. Koşudan sonra kurallar değişirse değişiklik ayrı bir başlıkla, gerekçesi ve tarihiyle eklenir. Bu belge geriye dönük olarak düzeltilmez.

Bu bir geliştirici ölçümüdür. Bağımsız kabul değildir. Gizli girdi, yeni resmî tohum ya da taahhüt kullanılmaz.

## Sürümler
- Web kuralları: `team-b/batu-devam` `15e0e4a8f86432daede20f26465ef8ef01355661` (`oyun-son/shared`).
- Unity (salt okunur, bir kez alındı): `unity/v51-astra-27d44a44` `aa8a7e1ae132c960d58057ffe639e10649e9e48c`.
  - Bu dalın `oyun-son/shared` ağacı ve `StreamingAssets/js/shared` kopyası 15e0e4a8 ile bayt bayt aynı.
  - `js_esitle --denetle` sonucu: 81 dosya güncel.

## Katmanlar (karıştırılmaz)
- **Motor simülasyonu (M):** Node'da `MemoryStore` + `account.charOp` + `world.dispatch`. Bu, yerel istemcinin (`js/api.js` LOCAL) kullandığı yoldur. Ortam bayrakları istemciyle aynıdır: `kor:true, localRunes:true, bots:true, dev:false, acct:'local'`.
- **Gerçek UI (U):** Playwright, mevcut yerel sunucu, 880×406 dokunmatik. Yalnız seçilmiş geçişler için koşulur.
- **Android (A):** Bu ortamda yok. Hiçbir sonuç Android kanıtı sayılmaz.

## Yasak olanlar (koşucu bunları yapamaz)
- Kayıt alanı düzenleme (`s.load` ile değiştirilmiş döküm dahil).
- `dev.*` komutları.
- Güç, para ya da ödül ekleme.
- Sonucu zorlama: savaş seçimleri yalnız oyunun kendi Otomatik kararıyla (`autoChoice`) verilir.
- Kilit açma.
- Kaybedince eski kayda dönme.
- Ücretli satın alma. Yalnız oyunda ücretsiz kazanılan yakut harcanabilir (aşağıdaki kurala göre).

## Saat (test saati, açıkça işaretli)
- Başlangıç: 2026-12-01 08:00 TSİ.
- Günde dört oturum: 08:00, 12:00, 18:00 ve 22:00.
- Her komut test saatini 3 sn ilerletir. Oturumlar arasında saat bir sonraki oturuma atlar.
- Bu atlama "bekleme taklidi"dir: enerji, maden ve günlük sıfırlamalar oyunun kendi `tick` kuralıyla işler. Oyun günü sayısı her kilometre taşında yazılır.
- Gerçek zamanlı bekleme yapılmaz.

## Rastgelelik
- Her koşu için tek sabit akış: `env.rand = rng(T)` ve ayrı `nonce` akışı.
  - `T = 20261218 + 1000·halk + 100·sınıf` (halk: ocak 0, sancak 1; sınıf: warrior 0, rogue 1, priest 2, mage 3).
- Akış koşu boyunca bir kez kurulur ve hiç yeniden başlatılmaz. Kayıptan sonra tohum değiştirilmez.

## Oyuncu politikası
1. **Öğretici:** atlanmaz, adımlar sırayla yapılır.
   - Orman savaşları: `battle.start {stage:'1-1', tut:1}`.
   - Tüccardan sınıf silahı: `npc.buy`. Ardından `item.equip`.
   - Bran: `tut.next`. Dev Solucan: `battle.start {mode:'worm'}`.
   - Kurtarma, yetenek, görev (`daily.gift`) ve sohbet adımları sırayla.
2. **Savaş:** arayüzle aynı biçimde oynanır.
   - Her hamle `battle.act {id,i,c}`. Seçim `autoChoice` (Otomatik) ile yapılır.
   - Bitiş `battle.finish {id, actions}`.
3. **Gelişim** (her savaştan sonra):
   - Stat dağılımı: savaşçı str, str, vit; büyücü mp, mp, int; okçu dex, dex, vit; şifacı int, vit, str.
   - Uzmanlık 10. seviyede seçilir: savaşçı `sur`, büyücü `alaz`, okçu `agu`, şifacı `otaci` (sınıfın ilk yolu).
   - Yetenek puanı yol ağaçlarına verilir.
   - Kuşanma: çantada gereksinimi karşılayan ve puanı daha yüksek eşya takılır.
   - Kuşanılmamış eşyalar Örs'te bir yükseltme denemesinden sonra satılır.
   - İksir: can ve mana 2'nin altına düşerse ve akçe yeterse birer alınır.
4. **Sefer:** sıra Olağan, `1-1`'den `4-25`'e.
   - Enerji yettikçe en ileri açık aşama denenir.
   - Kayıptan sonra aynı aşama yeniden denenmez. Önce gelişim yapılır, sonra en iyi XP/enerji tekrar aşaması oynanır.
   - En ileri aşama yeniden denenmeden önce en az bir seviye kazanılmış ya da kuşanma değişmiş olmalıdır.
5. **Günlükler:** `daily.gift`, tamamlanan günlük, haftalık ve aylık ödüller, ana görev ödülleri (`mq.claim`), maden toplama ve takvim.
6. **Meydan:** 12. seviyeden sonra ana görevlerin istediği kadar dövüş yapılır (`arena.list` ve `battle.start {mode:'arena'}`).
7. **Destan:** bölüm açıldığında oynanır.
   - Bulmaca cevapları istemcinin oyuncuya gösterdiği soru ve seçeneklerden gelir. Kaynak `DESTAN[i].puzzle`; bulmacada yanlış seçimin bedeli yok.
   - Cevabın nasıl türetildiği kayda yazılır.
   - "Sonsöz" üründe ayrı bir yapı değildir. VIII. bölümün kapanış (outro) sahnesi ve öteki halkın kilitli anısıdır; buna eşlenir.
8. **Yakut:** yalnız oyunda kazanılan yakut, enerji tükenmiş ve o gün en ileri aşama denenemiyorsa günlük dükkân "Enerji Erzağı"na harcanır.
9. **Çetin ve Yaman:** Olağan 4-25 bittikten sonra erişilebilen kademe aşamaları aynı kurallarla denenir.

## Durma koşulları
- Hedef tamam: 4-25 kazanıldı, `m56` alındı, Destan VIII bitti.
- 240 oyun günü doldu.
- Ard arda 10 oyun gününde hiçbir yeni aşama, seviye ya da bölüm yok. Bu durumda engel sınıflanır.

## Engel sınıfları
- oyun kusuru
- kaynak/seviye gereği
- yanlış strateji (bu politika)
- test kısıtı

## Kanıt
- Komut günlüğü yalnız eklenerek yazılır.
- Her kilometre taşında web dışa aktarım biçiminde anlık kayıt (`{v: SAVE_V, dump}`) ve SHA-256 alınır.
- Kritik geçişler ve kusurlar için küçük örnek yazılır. İçerdikleri:
  - son sağlam kayıt;
  - yasal komut dizisi;
  - beklenen durum;
  - çift `battle.finish` (ikincisi `no-battle`, cüzdan değişmez);
  - yeniden açılış sonucu.
- Örnekler tamamen sentetiktir: oyuncu adları "Deneme" türündendir, hesap bilgisi yoktur.

## Sıra
1. Kragmir (ocak) savaşçı.
2. Elentha (sancak) büyücü.
3. Ardından diğer sınıflar (okçu, şifacı), yalnız riskli çıkan geçişlerde.
