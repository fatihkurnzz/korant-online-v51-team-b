# 00 — KALDIĞIM YER (oturum kapanışı, 2 Aralık 2026)

## Son çalışır kaynak
- Depo: bu ZIP'teki ağaç + `korant_v51.bundle` (bütün dallar). Uzak depo YOK (push yapılamadı; `git remote` boş).
- **Dondurulan commit: `3a070cd` (dal `main`, etiket `v51-kapanis-2026-12-02`)**; bu commit'ten sonrakiler yalnız devam/kayıt belgeleridir.
- Doğrulama durumu: bu commit üzerinde TAM regresyon koşulmadı. Koşulan hızlı denetimler (hepsi geçti): paket tazeliği,
  yayın dosya sınırı (445/511), eski kayıt uyumu (1024/1024), EN kaynak taraması (çevrilmemiş 0), Yashka kimlik testi (329/0),
  Köz katkı testleri (39/39). Son TAM tarayıcılı regresyon `f4/r_testfix` dalında (bu commit'in atası) iki kez tümü geçti;
  ondan sonra birleşenler: Köz ayarı, eşya değerleri, Yapıt derleme araçları, kalibrasyon satırları.
- Motor: ENGINE_V 91 (yayımlanmadı).

## Deneysel / birleştirilmemiş
- `f4/t_son` (son commit `143a413`, YARIM, doğrulanmadı, ana kaynağa birleştirilmedi): Avcı Seferi Sv 35/45 düşük eşya
  düğümleri, Ağu Sv 60–62 ilerleme ölçümü, Avcı Seferi ön ekran düzeni, eşya simgelerinin ikili paketlere bölünmesi (çanta açılışı).
  Yama: `yamalar/f4_t_son.patch`.
- `f3/v_dogrula` (bağımsız doğrulayıcının 31d04f8 üzerindeki yarım kayıtları; `docs/fable/bagimsiz/`).
- Birleştirilmiş bütün iş dalları (`f3/*`, `f4/*`) bundle'da duruyor.

## Yapıt
- **YAYIMLANDI (özel):** https://claude.ai/artifact/6CMZb33vvmmqNc8EQ1iRaM (458 dosya, sürüm 1796212437-c66e). Önceki durum Yapıtına dokunulmadı.
- Yayımlanan Yapıt canlı ortamda tarayıcıyla DENENMEDİ (yalnız yayım öncesi yerel benzetim, uzantı uyarlamasından önce).
- Yayım sırasında ek uyarlama gerekti: sunucu `.m4a` ve `.bin` uzantılarını sunmuyor → `tools/yapit/uzanti_uyarla.py` çıktının kopyasında
  43 `.m4a`→`.mp4`, 17 `.bin`→`.wasm` yeniden adlandırır (içerik aynı) ve iki paket betiğindeki uzantı dizgilerini değiştirir. Ana kaynak değişmedi.
  Risk: iOS/Safari'de `.mp4` adlı AAC ses ve `.wasm` adlı görsel paketlerinin yüklenmesi sınanmadı.
- Üretildiği commit: `3a070cd` (`yapit_cikti/kimlik.json`); 458 dosya, 128,8 MiB, 4 yayım çağrısı.
- Artifact'a özel uyarlamalar AYRI derleme adımındadır: `tools/yapit/` (uret.mjs, partiler.mjs, dogrula.mjs, sandbox_sun.mjs,
  ortam.js, ozellikler.mjs, belge.mjs). Ana kaynaktaki bayraklı kancalar ve gerekçeleri: `docs/fable/YAPIT_DERLEMESI.md` §2
  (yerel kip sabiti, service worker kaydının atlanması, depolama sarmalayıcısı, derleme kimliği satırı, "Bu derleme hakkında" paneli).
  Ana yayın bu kancalardan etkilenmez (`window.__KORANT_YAPIT` yoksa devre dışı).

## Tamamlanan işler (ana kaynakta)
Sunucu-otoriteli savaş ve güvenlik; Meydan v91 (uzmanlık katsayısı + ekipman kademesi + karşı-üstünlük freni + açık "Kurulum dengesi");
kök silah mekaniği (iki elle kavrama, çift el topuz, arbalet, silah sınıfı savunması); eşya dengesi (Iron Impact, Hell Breaker,
Mirage Dagger, Raptor); Köz katkı sistemi (taban + azalan getirili bonus; bonusCap 90); XP eğrisi R21 (39,2/36,7/31,3/27,7 gün);
PvE 5 tur; HUD V2.1; 108 P35 referansı; derli toplu menüler; Yashka (erkek görsel kaldırıldı, çarşı figürü, şartname);
İngilizce tamamlama + altyazı; ses/lisans denetimi; performans 2 tur + paketleme; ilerleme tabanlı testler; kullanıcı kabul paketi
(önceki sürüm, `kullanici_kabul/`); Yapıt derleme araçları; R28 istatistik incelemeleri (2 tur).

## Devam eden / yarım
1. **R29 nihai ölçümü**: 54 seviyeden 24'ü koştu (kaynak `3367b9e`, OFF=1004000000). Sv 53 satırı sonradan değişti → Sv 53 yeniden koşulmalı.
2. **`f4/t_son`** (yukarıda).
3. **Bağımsız nihai doğrulama** son kaynakta YAPILMADI.
4. **Kullanıcı kabul paketi** son kaynakla YENİLENMEDİ (ekran görüntüleri, denge verisi, Köz/eşya metinleri eski).
5. **Tam regresyon** dondurulan commit'te koşulmadı.

## Başlanmamış
Yashka'nın iki yeni görseli (dış üretim + sizin onayınız); giriş ekranı sunucu panelinin İngilizce görseli; KO eşyalarına nadirlik
ölçeği (kural kararı); Elixir Staff; gerçek telefon testi; dinleme kabulü; lisansların hukuki değerlendirmesi.

## Öncelik sırası
1) Tam regresyon (dondurulan commit) → 2) `f4/t_son`'u bitir/doğrula/birleştir → 3) R29'u tamamla ve R29 ihlallerini değerlendir
(Sv 60–65 kötü) → 4) kaynağı yeniden dondur, bağımsız doğrulayıcı → 5) kabul paketini yenile → 6) Yapıt + ZIP yeniden.

## Bir sonraki oturumda İLK işlem (tek adım)
`git bundle` ya da ZIP'ten depoyu aç, `git checkout main` (3a070cd sonrası), sonra:
`NODE_PATH=<playwright> bash test/calistir.sh tarayici` — sonucu `docs/fable/FABLE_TEST_SONUCLARI.json`'a yaz.
