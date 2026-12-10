# XP A/B (Çevrimdışı Sandık ofc.claim var/yok) — ön kayıt (koşudan önce yazıldı, 2026-12-10T08:19:02Z)

- Aday kaynak: team-b/batu-devam ca04312 (izole kopya; oyun kodu değiştirilmedi).
- Araç: tools/kabul/kesif/kesif_pay_olc.mjs kopyası; tek fark: NO_OFC=1 iken ofc.claim çağrısı atlanır (diff girdi_sha256 yanında).
- Kapsam: rota {aktif, k4x4} × 8 uzmanlık × 4 kademe × takas 0 × 5 tohum × kol {ofc=0 (sandık var, mevcut resmî politika), ofc=1 (sandık yok)} = 640 koşu.
  POLICY_CAP=70, DAYS=70, STOP_AT_65=1 (H1/K-07 tanımı).
- Tohumlar: 981000001, 982000001, 983000001, 984000001, 985000001 — açık geliştirici tohumları; depoda kayıtlı tohumlarla (96x000001, 97x000001) çakışmaz.
  Gizli holdout istenmedi/kullanılmadı. Bu ölçüm bağımsız kabul DEĞİL; ön denetim doğrulamasıdır.
- Birincil çıktı: kademe başına ortalama first65 farkı Δ = ort(ofc yok) − ort(ofc var) ve ofc yok kolunun 40/36/32/28 ±1 bandına göre durumu.
- Karar kuralı (bilgi amaçlı): ofc yok kolunda kademe ortalaması [hedef−1, hedef+1] dışındaysa "sandık kaldırımı XP bandını kırar" denir.
- Neon iddiası (CAP100, kademe 0/1, +1,50 gün) karşılaştırma için kaydedildi; CAP70 ve kademe 2–3 bu koşuyla doğrudan ölçülür.
