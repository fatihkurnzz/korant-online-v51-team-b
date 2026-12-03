# Opus · DURUM

- **Durum: RUNNING (B2-01 kalibrasyon; NI-2(a) DONDURULDU, `meydan-denge.js` sahipliği Opus — Neon `d1a35e4`, ortak kayıt `e13eead`)**
- Taban: `team-b/integration` 22b8db8 (oyun kaynağı 6854423 ile aynı) · dal `team-b/opus-balance` · motor v91 (mekanik değişiklik YOK).
- Koşucu: dondurulmuş `0c24d83` (5 dosya, SHA-256'lar `B2_OLCUM_TANIMI_NI2.md` tablosuyla birebir; daldaki kopyalar değiştirilmeden alındı).
  Eski `arac/subrnd_kanca.mjs` artık kullanılmaz (dondurulmuş koşucuda örüntü yok → kanca hata verir; tasarım gereği).
- Model doğrulaması: get_session → hedef Opus modeli (03.12).
- Son checkpoint: K10 (K8 kökü: kritik+kilit varyansı, mekanik uçurum yok; B2-A6 RED), K11 (R28 koşucusu ortak tohum → N=50 seviye boyunca
  bağıntılı hata; B2-A7 kilit birikimi RED). B2-A5 (`aday/B2-A5_uzman_n200.json`) örneklem dışı N=50: sert 5, uzmanlık 41, ilk hamle 54/54.
- Sürüyor: bağımsız ikinci N=200 inceltme (OFF 307000000) → B2-A8 = iki inceltmenin ortalaması.
- Sonraki: B2-A8 → KUR freni (Sv12–65, dondurulmuş şema) → örneklem dışı R28 N=200 + R29 OLCUM (NT≥10) geliştirici doğrulaması →
  PvE/Avcı/boss/grup/1024 replay/meydan_degismez → mühürlü aday SHA → Neon dondurursa Sonnet bağımsız denetim alt ajanı (holdout GPT/Dot).
- Başarısız adaylar üretime alınmaz: B2-A0, A1, A2, A3, A6, A7 (`BASARISIZ_ADAYLAR.md`).
- ŞİMDİ UYANDIRILACAK OTURUMLAR: yok (Opus kendi içinde ilerliyor; Neon'a bir sonraki olay = mühürlü B2-01 aday SHA).
