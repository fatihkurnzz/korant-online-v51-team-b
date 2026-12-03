# B2-01 (Opus) · Başarısız / reddedilen adaylar (üretime alınmadı)

| Kimlik | Değişiklik | Ölçüm (geliştirici tohumu) | Sonuç | Gerekçe |
|---|---|---|---|---|
| B2-A1 | Son karşılık çifte nakavtında aşırı hasar yerine "son raunt öncesi can oranı" | `yama_olcum.mjs kiyas=once`, `r28_actual.mjs` Sv26/50, N=25, OFF 314000000 (5.600 savaş/seviye) | RED | İlk hamle %44,7→%49,0 (Sv26), %45,4→%47,9 (Sv50) iyileşti; uzmanlık skorları ±5–6 puan kaydı, Sv50 sert ihlal 1→3, tercih dışı 12→17. Bütün düello katsayılarının yeniden kalibrasyonunu gerektirir; tek zorunlu ihlal için orantısız. |
| B2-A0 | Göreli aşırı hasar (aşırı hasar / kurbanın azami canı) | `kiyas=rel`, Sv26/50, N=25 | RED | Etkisiz: %44,7→%45,0, %45,4→%45,7. |
| B2-A2 | MEYDAN_KURULUM.K Sv12–59 (KUR=1, N=40, OFF 321000000) | OLCUM=1 Sv20–57 (8 seviye), N=50, OFF 331000000 | ASKIDA (üretime yok) | Sabit zar düzeneğinde sert 28→23, uzmanlık 14→10; fakat K5: kalibrasyon temeli (sabit yan stat zarı) geçersiz. Tablo dalda commit'li değil; ham çıktılar yerel. |
| B2-A3 | MEYDAN_UZMAN yalnız nadir satırları (yR, X rare) örneklenen zarla yeniden (SPEC=1 START=1, N=100, OFF 322000000, kanca SUBRND=1); standart satırlar korunmuş | R28 örneklem dışı (OFF 318000000, tuz `dogrula`, N=50, 54 seviye) | RED | Nadir sert ihlal 2'ye indi ama standart katmanda yeni sert ihlaller (Sv13–15 Sur–Otacı ~%78–80, Sv28 Sur–Ağu %95): K8 sızıntısı; orijinal tablo aynı tohumlarda bu satırlarda 0 ihlal. |
