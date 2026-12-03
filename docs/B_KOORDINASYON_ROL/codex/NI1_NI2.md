# B2-02 · Neon 80d2632

**RUNNING** · Codex dalı `team-b/codex-economy`. Neon `80d2632` ortak
kararı ve B1 kaynak tabanı esas. B0 ve B1 çalıştırılmadı.

- NI-2(a) koşucu adayı `0c24d83`, Dot kanıt teslimi `6f23ca0`. Etkin girdi
  karmaları ve ham kanıt `kanit/ni2a-*`. Bütçesi doğrulanan 2.592 plan, iki
  halka dağıtılan 5.184 kurulum, 112.023 kontrol. Sv55 geliştirici koşusunda
  R28/R29 ayrı 1.792 savaş ve R29 20.160 seçim savaşı. R28 tekrarı bayt
  düzeyinde aynı. Bozuk afiks tohumu ve turnuva matrisi reddedildi. Dot
  tarafından `d1a35e4` ile beş koşucu SHA-256'sı kesin kabul edilip
  donduruldu. `02835df` ikame holdout taahhüdü kayda girdi. Sonnet'in tam
  54×200 koşusu birleşik adaydan sonra. Normal
  `kabul.py --pilot 12` R28/R29 kayıt noktalarının iki tekrar kullanılabilir
  parçasını üretti. R28 15, R29 28 pilot ihlali ham pakette kayıtlı.
- NI-1 `b6bd019`. İlk sonuç ile aynı ID'ye tekrar yanıtındaki `info.done`
  bire bir eşleşir. Başka ID için `info` yok. Depo sürümü ve ödül anlık
  görüntüsü eşit kalır. HTTP 4/4, gerçek PostgreSQL paketi 8/8, SKIP 0.
  `done` kaldırılan ayrı yerel kopyada test başarısız oldu. Kanıt `354326f`.
- Sv65 Nadir +7/+5 ayrı geliştirici kohortu `992100001`. 13.824 savaşta
  mevcut katsayı 1,1631 (%95 GA 1,1557–1,1705), yerel 58/0,26/5 adayı
  1,1635 (%95 GA 1,1545–1,1726). Sv30 ve Sv50 aralıkları da özgün bandın
  içinde. 58 adayı önceki toplam yörüngelerde 1,0023 (%95 GA
  0,5212–3,6881). Bu toplam Köz kapısını karşılamıyor.
- Toplam Köz için dört ayrı ilerleme tohumu ve 256 yörünge ile yeni
  kalibrasyon: `991300001/993300001/995300001/997300001`. Baskın tohumu
  tabanı `999300001`, yörünge × gün × tekrar 32 bit bire-bir eşlemesi.
  İlk pilotun yakın ilerleme tohumlarında başlangıç/bitiş akışları
  çakışabiliyordu. İlk uygun tohumdan tamamlanan ekonomi checkpoint'leri
  doğrulandı ve kopyalandı. Pilot baskın çıktısı yeni kanıta alınmadı.
  Ne mevcut katsayı ne eşya tablosu geliştirici aday dalına değiştirilerek
  yazıldı. Eşya ve toplam Köz'ün birleşik kabulü ayrı kapı.

## RESUME

Son koşucu checkpoint'i `7b99629`. Yerel çalışma dizini
`/workspace/scratch/korant-b2-evidence/koz-ni2`. İlerleme ve yoklama
logları `ekonomi-disjoint.stdout` ve `raid-disjoint.stdout`.
Yoklama başlamışsa mevcut çıktı dizininden devam et. Motor ve koşucu
girdileri değiştirilirse geçerli ham kanıtı koru ve yeni dizin kullan.
Önce `git fetch origin`, Neon kaydı, dondurulmuş koşucu karmaları ve
Opus aday SHA'sını denetle. Şimdi uyandırılacak ayrı oturum yok.
