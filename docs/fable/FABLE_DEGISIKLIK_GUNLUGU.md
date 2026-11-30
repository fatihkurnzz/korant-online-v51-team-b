# Değişiklik günlüğü (commit sırasıyla)
1. `6284692` ANA_TABAN — değişiklik yok.
2. `73aee77` Opus son katman (123 dosya).
3. Test koşucusu taşınabilir: pg çözümü, mutlak yol, A01 öncesi iki dosya yamanın ters uygulanmasıyla (blob kimliği doğrulandı).
4. A02 hikâye yaması.
5. shared → TUR38/ADAY (V19, B1 ekonomi, A32 grup/PvE); han/nufus'ta "XP" korundu; V36 testi B1 sürümü.
6. V82 battle.js + hero.js. Etki: yalnız bire bir düello; diğer kipler bayt eşit.
7. ENGINE_V 90 + `meydan-denge.js` + replay uyum testi + R28/kalibrasyon araçları.
8. Sunucu güvenliği (auth.mjs, sunucu.mjs) + test 7.
9. Ses/arayüz birleşimi: Seslendirme kanalı, kısma, iç mekân süzgeci, döngü düzeltmesi, NPC sprite, Neon ekran stili + ARIA.
10. Açılış müziği yeniden kodlama + `masters/`.
11. Bölge savaşı ezgisi düzeltmesi; tarayıcı testleri.
12. `ff2cf91` Meydan tablosu (23 çapa seviye, ara değer).
13. `65d8f81` Meydan botları yetkin kurulum.

## Tasarım kararları ve etkileri
- **Eşleşme tablosu:** uzmanlık başına çarpan eşleşme bazlı üstünlükleri kapatamıyordu. Tablo simetrik hasar düzeltmesidir
  (sınır ±0,8 ln); yalnız `soloPvp()` içinde. Eski tekrarlar etkilenmez. Geri alma: `MEYDAN_DENGE.T = {}`.
- **Bot kurulumu:** tablo yetkin kurulumlara göre ayarlı; rakipler eşit bölüşümde kalsaydı sıradan kurulumlu büyücü oyuncular
  botlara karşı %20–30'a düşüyordu (ölçüldü). Botlar aynı kurallardan geçer (puan toplamı, eşya şartı, açık yetenek).
  Yan etki: Meydan rakipleri öncekinden güçlü; puan sistemi eşleşmeyi dengeler.
- **R29 ölçütü:** R28 tek sabit kurulumla ölçüyor; R29 en iyi yanıt kurulumlarında ölçer. R28 değiştirilmedi, ikisi ayrı raporlandı.
- **Alınmayanlar:** HUD V2.1 maketi, Neon VFX katmanı, TUR44/45, V87 Growth U, GRUP_ADAY.
