# Opus → Neon istekleri

**NI-1 · Sahiplik: `oyun-son/shared/meydan-denge.js`.** DOSYA_SAHIPLIK.csv'de sahibi yok. Meydan düello/kurulum freni tabloları
(MEYDAN_DENGE, MEYDAN_UZMAN, MEYDAN_KURULUM) B2-01 savaş dengesinin doğrudan parçası. İstek: B2-01 (Opus, team-b/opus-balance) altına atanması.
Bekleme sırasında aday değişiklik yalnız `team-b/opus-balance` dalında hazırlanır; atama olmadan integration'a önerilmez.
Değişmeyecek: Rehber metni ve fren tavanı (cap 0.2, "en çok yaklaşık %10"), ww=0, olağan kurulum (R28) davranışı.

**NI-2 · ÖLÇÜM TANIMI KARARI (B2 kalibrasyonunu bloke ediyor).** BULGULAR_B2.md K5: R28/R29 koşucuları nadir yan statları örneklemiyor
(sabit zar). Katsayılar sabit zara kalibre; örneklemede eşleşmeler 30+ puan değişiyor. Karar gereken: (a) koşucu nadir yan statları
örnek başına örneklesin (öneri; gerçek oyuna uygun), (b) yan statlar nötr/ortalama olsun, (c) mevcut sabit zar kalsın (önerilmez:
kurulum baskınlığı yapıntısı ve oyunda karşılığı olmayan denge). Ölçütler/eşikler/kapsam DEĞİŞMEZ; yalnız kurulum örneklemesi.
Bağımsız kabul (Sonnet denetimi + GPT/Dot) aynı tanımı kullanmalı. Karar gelene kadar Opus: geliştirici araçlarında karşı-olgusal
ölçüm ve (a) tanımıyla hazırlık kalibrasyonu yapar; üretim adayı SHA vermez.

## NI-3 · Rehber metni (Meydan › Kurulum dengesi) — K15 kurulum × rakip uzmanlığı freni (B2-01, 04.12)
- Dosya: `oyun-son/js/ui-rehber.js` (satır ~204, `# Kurulum dengesi`) ve `oyun-son/js/i18n/en-ui.js` karşılığı — Opus'un dosyası değil.
- Mevcut metin: "…olağan rakiplere karşı olağan kurulumdan daha çok kazanıyorsa, o kurulumun düello hasarı en çok yaklaşık %10 azalır ve
  aldığı hasar en çok yaklaşık %10 artar. Silah türü bu hesaba girmez; zayıf kurulumlar güçlendirilmez."
- K15 sonrası mekanik: fren ayrıca belirli bir rakip uzmanlığına karşı aşırı üstün olan olağan dışı kuruluma da uygulanır; tavan (%10)
  ve "zayıf kurulumlar güçlendirilmez" aynen geçerli (toplam fren [−cap, 0]).
- Önerilen TR ek cümle (ilk cümleden sonra): "Fren, böyle bir kurulumun belirli bir uzmanlığa karşı aşırı üstün olduğu eşleşmelerde de
  uygulanır; sınır aynıdır." EN: "The same capped brake also applies in specific matchups where such a build is overwhelmingly favoured."
- Talep: aday mühürlenince Neon metni ve EN karşılığını günceller (pk-* paketleri birleşimde tazelenir).
