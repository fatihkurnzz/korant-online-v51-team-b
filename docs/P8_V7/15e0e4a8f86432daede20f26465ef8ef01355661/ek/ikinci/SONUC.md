# İkinci tur · SONUÇ

Web adayı `15e0e4a8f86432daede20f26465ef8ef01355661` değiştirilmedi. Rapor başlangıcı `4484e75e008915a28f224349214a66e17607cedc`.
Unity `unity/v51-astra-27d44a44` salt okunur alım `aa8a7e1ae132c960d58057ffe639e10649e9e48c` (ikinci tur başı). Ürün dalı, Yapıt, paylaşım,
yayın, ödeme ve sunucu kurulumu yok. Gizli girdi, yeni tohum/taahhüt, P9-D yok. Bütün sonuçlar **geliştirici kanıtıdır; bağımsız kabul değildir.**

## Teslimler ve doğrulanmış sürümler
| İş | Dizin | Yöntem kaydı (ölçümden önce) | Sonuç commit'i |
|---|---|---|---|
| 1 İlerleme (gerçek kurallar) | `is1/` (`ILERLEME.md`, `ORNEKLER.md`) | `YONTEM_ILERLEME.md` c799cb44, `YONTEM_ILERLEME_EK1.md` 7e86aafd | f93e814b, b5ee47f1 |
| 2 A2-06…09 | `a2/` (`SONUC_A2.md`, `A2-07_ONERI.md`) | `YONTEM_A2.md` b1686834 | be12bb96, ecc65ad3 |
| 3 B4 deneyi | `b4/` (`SONUC_B4.md`) | `YONTEM_B4.md` efadc255, `YONTEM_B4_EK1.md` fe9c692b | 9f52b00a |
Üçüncü tur (`../ucuncu/`) iş 3, bu turun S12 durmasını aynı ilerlemenin devamında çözdü (aşağıda).

## En kritik bulgular
1. **Oyun kusuru bulunmadı (ilerleme, motor katmanı).** Dört v3 koşusunda `KUSUR_ADAYI` 0; tüm retler bilinen kural kodları.
   Elentha büyücü (51 gün), Kragmir suikastçı (48), Elentha rahip (36) oyun sonuna (Yaman 100/100) vardı. Öğretici, ilk silah, kuşanma,
   Bran, ilk sefer, Olağan 1-1…4-25, Adsız zinciri (m56) ve Destan I–VIII her koşuda ayrı ayrı tamamlandı.
2. **Kragmir savaşçı Yaman 1-15'te durdu (gün 50)** — sınıf: kaynak/seviye + koşucu stratejisi, oyun kusuru değil. Üçüncü tur iş 3
   (`../ucuncu/3_ileri_oyun/`): aynı kayıttan, geri sarma/kayıt düzenleme olmadan, yalnız yasal Ahır yoldaşı + Han içkisi + haftalık ödülle
   Yaman 100/100 (3 oyun günü, 63 savaş, 2 kayıp). Yaman x-15/x-20 kaptan sıçraması bir **denge gözlemidir** (R28/R29 sahası).
3. **Gözlem — enerji tavanı fiilen bağlayıcı değil:** seviye atlama `+120` enerjiyi `max 120` sınırına bakmadan ekliyor (`modes.js:98`);
   gün sonu enerjisi 2.649–3.179. Pratik sınır günlük 100 sefer. Tasarım kararı olabilir; değiştirilmedi.
4. **A2-08:** düşük profilde K-01/K-02 katkısı tam 0; artışın tamamı GK3-03 (Hız) kolundan; ilk baraj ve raid_mail Köz yalnız A0'da.
   **A2-07:** hak 2 Keşifsiz satırında Gümüş 30,94 bant dışında (−1,06) kalıyor; öneri bunu kapatmaz. Geriye dönük kabul yok.
   **A2-09:** Parçala her profilde taş kazandırır, akçe çoğunlukla düşer; seviye farkı 0. Eşik/hüküm yok.
5. **B4:** E2b soğuk başkenti 139,8 → 79,9 sn indirir (dönen), sonraki menü +1,4…+4,5 sn; başkent+menü −55…−64 sn. Önceden kayıtlı ölçütü
   E1'e göre karşılar (yük uyarısıyla). **30 sn hedefi karşılanmadı**; karakter, başkent, ertelenen bütçeleri aşılıyor. Çevrimdışı açılış
   ürün ve deneyde aynı biçimde açılmıyor (önceden var olan `sw.js DD_BUILD=null` davranışı). Ürüne alınmadı.

## Yeniden üretme (özet; ayrıntı her dizindeki belgede)
```
node ek/ikinci/is1/arac/ilerleme.mjs oyun-son <halk> <sınıf> <çıktı> 240          # web 15e0e4a8 kökünde
node ek/ikinci/is1/arac/ornek_uret.mjs oyun-son --dogrula ek/ikinci/is1/ornek/S03_destan_I.json
# Unity (geçici kopya, aa8a7e1a): git apply is1/unity/UC-05_ornek_tekrar.patch
dotnet run --project unity/tools/MotorTest -c Release -- --ornek <is1/ornek>          # 12 örnek, Node↔Jint fark 0
bash ek/ikinci/a2/kol/kos.sh ; python3 -I ek/ikinci/a2/kol/ozet.py <out> <hedef>
NODE_PATH=/opt/korant-tools/node_modules sh ek/ikinci/b4/yama/uygula.sh <temiz worktree 15e0e4a8>
```

## Test kaydı yolları (tamamen sentetik; web dışa aktarım biçimi `{v, dump}`, SHA-256 örnek dosyalarında)
- `is1/ornek/kayit/*.json` — S01–S12 başlangıç kayıtları (DenemeKragA, DenemeElenD; `local#1` yerel hesap anahtarı).
- `is1/ornek/Sxx_*.json` — komut dizisi, beklenen durum SHA-256, ödül tekilliği ve yeniden açma sonucu.
- `../ucuncu/3_ileri_oyun/kayit/devam1_son_yaman39.json`, `devam2_son_yaman100.json` — S12 devamı.

## Yamalar
- `is1/unity/UC-05_ornek_tekrar.patch` (Unity, MotorTest `--ornek`; aa8a7e1a geçici kopyada uygulandı; Unity projesine yazılmadı).
- `b4/yama/b4_e2b.patch` + `bol2.mjs` + `uygula.sh` (web, yalnız deney; ürüne alınmaz).
- `a2/kol/kol.py` (geçici kol kopyaları; ürün kodu değil).

## Açık engeller
- Gerçek arayüz (Chromium) ve Android katmanında bu turun ilerlemesi koşulmadı; H-7 kapsam dışı. Sonsöz istemci sahnesi; Play Mode'da Astra.
- Tam ilerleme koşusunun ikinci kez bayt eşitliği bu turda doğrulanmadı (12 örnek ve üçüncü turdaki devam2 belirlenimci).
- B4: 30 sn soğuk başkent hedefi açık; önerilen sonraki adımlar `b4/SONUC_B4.md` (ölçülmedi).
- A2-07 Gümüş sapması ve A2-08/09 yorumları karar sahibine; eşik/kural önerilmedi.
- Bağımsız kabul, gizli holdout ve P9-D bu çalışmanın dışında.
