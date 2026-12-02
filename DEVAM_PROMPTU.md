# Devam promptu (yeni oturuma yapıştır, ZIP'i ekle)

Ekteki ZIP, Korant Online V51'in 2 Aralık 2026 oturum kapanışı teslimidir. Önce kökteki 00_KALDIGIM_YER.md, 01_EKSIKLER_VE_HATALAR.md,
02_TEST_VE_SIMULASYON_DURUMU.md, 03_GOREV_TAKIP.json ve gorev_belgeleri/ altındaki dört görev belgesini oku; oradaki bütün görevler,
kararlar ve kabul ölçütleri geçerlidir. Depoyu `korant_v51.bundle`'dan aç (main; dondurulan oyun kaynağı 3a070cd,
etiket v51-kapanis-2026-12-02). Yanıtları Türkçe ve kısa ver; sormadan ilerle.

Sırayla yap:
1. Dondurulan commit'te tam regresyonu (tarayıcılı) koş, sonucu kaydet.
2. `f4/t_son` dalını (yarım) bitir, doğrula, birleştir.
3. R29 ölçümünü tamamla (kalan seviyeler OFF=1004000000; Sv 53 yeniden) ve Sv 60–65 sapmalarının kök nedenini incele;
   R28/R29 özgün ölçütlerinden feragat etme, gereksiz kalibrasyon yapma. Yeni kabul tohumu: 1006000000 ve üstü.
4. R28'de kalan 3 hücreyi (Sv 31 ×2, Sv 32) karara bağla: değişiklik yapılırsa özgün protokolle yeni tohumda yeniden koş.
5. Kaynağı dondur; bağımsız doğrulayıcıya (oyun kodunu değiştiremez) nihai doğrulamayı yaptır.
6. Kullanıcı kabul paketini yenile (`node tools/kabul/uret.mjs --taze-cekim`), rapor/hata/test kayıtlarını güncelle.
7. Yeni oynanabilir Yapıt (özel, eskilerin üzerine yazmadan) ve tek birleşik ZIP ver.
Açık P0/P1 ya da karşılanmamış zorunlu ölçüt varken tam kabul verme; yapılmamış testi başarılı gösterme; oyunu yayımlama.
Benden beklenen kararlar 01 dosyasının "Kullanıcı onayı gereken konular" bölümünde.
