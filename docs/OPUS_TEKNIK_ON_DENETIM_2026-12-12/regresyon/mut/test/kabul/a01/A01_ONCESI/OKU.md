A01 öncesi iki dosya (P35/R5 kabul testlerinin "eski kök" girdisi).
Yeni Git geçmişinde `e5f6506~1` yok; sahte geçmiş üretilmedi. Dosyalar teslimdeki
`V51_A01_V49_ENTEGRASYON.patch` yamasının güncel kaynağa TERS uygulanmasıyla elde edildi ve
yamadaki taban blob kimlikleriyle doğrulandı:
  shared/anagorev.js  git blob 6887366944d7bee64f53f357fcfbf4b45173492b  (yama: index 6887366..1093255)
  js/npc-soz.js       git blob d206c604757b988ebe54ef0f359a17b98739831a  (yama: index d206c60..d550e29)
calistir.sh bu iki dosyayı güncel ağacın geçici kopyasına koyarak eski kökü kurar; testler eski kökten
yalnız bu iki modülü okur.
