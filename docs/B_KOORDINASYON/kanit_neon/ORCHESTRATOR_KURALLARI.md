# Bağlayıcı Orchestrator Çalışma Kuralları — Korant Online V51

Bu kurallar 08.12.2026 tarihli kullanıcı devir talimatı ile tüm çalışma boyunca ve oturum kesintilerinden sonraki devam oturumlarında geçerli olmak üzere yürürlüğe alınmıştır:

1. **Alt Ajan Eşzamanlılık Sınırı:** Aynı anda en fazla **2 alt ajan** çalıştırılabilir.
2. **Paralel Alt Ajan Yetki Sınırı:** Paralel çalışan alt ajanlar yalnızca **salt okunur araştırma, kaynak taraması ve log analizi** yapabilir.
3. **Seri Yürütme Zorunluluğu:** Kod yazma, dosya değiştirme, `paketle.mjs`, `git commit`/`push`, PostgreSQL ve Chromium/Playwright koşuları **kesinlikle seri, aynı anda tek işlem** olarak yürütülmelidir.
4. **B4 İzole Ölçüm Kuralı:** B4 performans ölçümleri **boş VM'de, sıfır arka plan işçisi ve sıfır paralel alt ajanla** gerçekleştirilmelidir (`uptime` / `loadavg` her koşuda kaydedilir).
5. **K3 Katkı ve Kabul Kısıtı:** K3 gereği bütün alt ajanların çalışmaları Neon katkısı sayılır ve `KATKI_MATRISI.json` / `KATKI_MATRISI.md` içine kaydedilir. Hiçbir alt ajan (veya Neon) kendi katkısına bağımsız B3 veya P8 kabulü veremez (`independent_acceptance: false`).
6. **Süreklilik:** Bu kurallar tüm çalışma boyunca, oturum kesintilerinden sonraki devam oturumlarında, `/home/antigravity/env-setup.sh`, `korant-v51-devir` skill'i, `GOREV_TAKIP.json` ve `KALDIGIM_YER.md` içinde kalıcı olarak korunur.
