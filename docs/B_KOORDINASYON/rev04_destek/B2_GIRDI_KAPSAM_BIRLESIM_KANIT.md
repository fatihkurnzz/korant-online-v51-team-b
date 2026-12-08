# REV04 etkin girdi birleşim desteği — 08.12.2026

Koordinasyon ön incelemesindeki 7 eksik listeye otomatik fark analiziyle 3 koşucu daha eklendi: toplam 10 dosya. Eski ürün DOSYALAR 32; Opus 35; birleşik 45. Opus'un listesinde yinelenen sabit dosya bulunmadı. Önceki olası tekrar notu bu sonuçla netleşir.

Kaynak Opus `1ce335953a18a866d6a0c9e3b6e2cb760217316f`, `tools/kabul/b2_girdi_esitligi.py` blob `99291ffad4771aaf210f34da5e55203eb7967d17`; yerel kopya git hash-object birebir. SHA-256 9289bcfcf80c61a212f357b2e239ed71b4038c9a0910d045879851c3e7657c43.

- [Birleşim yaması](b2_girdi_kapsam_birlesim.patch), SHA-256 5e0fe8cf3c09d9a621dea14a91930d08b9f41f9b4241ac716b91998f3538c10f, blob ae84fca58454b790ffda314568be6a962bf11d54.
- [Sentetik kontrol](b2_girdi_kapsam_test.py), SHA-256 e57af94890b1679004014323fba07afe6747815706af1e2d13a77c9a812d8457, blob 24f215b16ca395810d5f340bd3c2e7eff1884fea.
- İki blob GitHub'dan geri okunarak yerel test edilmiş dosyalarla eşitliği doğrulandı.
- Geçici ağaçta git apply --check, git apply, cmp geçti. Birleşik doğrulayıcı blob c249557d5f5b8385c9d7e44e72cce8aa147f7b37.
- Sentetik ağaçta Python main() CLI argümanlarıyla, aynı süreçte 34/34 kontrol geçti: kapsam/benzersizlik/üretim/hash/eşitlik 4; on ek dosyanın her biri için değişiklik ve eksiklik reddi 20; eski/yanlış şema, null/bozuk hash, eksik/yinelenen anahtar, boş/eksik dizin, symlink, geri yüklenen eşit ağaç 10. İlk ayrı süreçli test denemeleri araç süre sınırında kesildi; nihai 34 kontrol aynı süreçte tamamlandı. Yeni savaş/ekonomi koşusu 0, bağımsız kabul yok.

Eklenen 10 dosyanın 8'i ürün SHA 40a059d üzerinde mevcut; iki REV04 yeni dosya GPT f318e7e üzerinde mevcut. Önceki test dosyasının güncel GPT sürümü birleşimde korunmalı. Gerçek son adayda transitif bağımlılıklar yeniden incelenmelidir. Bu yama geçici teknik destek, ürün dalına uygulanmadı; Opus'un tamamlanmış son SHA'sı değişirse doğrudan uygulamak yerine üç yönlü karşılaştırma gerekir. Nihai adayda tüm geçerli testler ve etkin girdi manifesti gerçek dosyalarla koşulur.

Örnek (yetkili Neon, birleşik kaynakta doğrulanmış yama kopyasıyla): git apply --check <yama>; git apply <yama>; python3 <test_betiği> tools/kabul/b2_girdi_esitligi.py. Gerçek ürün kapsamı bulunmadan sentetik PASS yeterli değildir.

Kullanıcı Opus'un 14:56 UTC durum mesajını iletti: aynı tohumlu nedensel kontrol koşusu ve nihai teslim hazırlığı; yeni T2 planlanmıyor. Bu yalnız kullanıcı tarafından iletilen geliştirici bildirimi, bağımsız doğrulama değil. Mevcut iki hedefli/iki tam koşu sınırı ve tek aday tek ölçüm aynen; kontrol koşusu yeni kabul ölçümü veya ilave hak sayılamaz. T1 R29 FAIL kalır; Opus gerçek son raporunu verince değerlendirilir. Yeni ölçüt veya kalibrasyon kararı yok.
