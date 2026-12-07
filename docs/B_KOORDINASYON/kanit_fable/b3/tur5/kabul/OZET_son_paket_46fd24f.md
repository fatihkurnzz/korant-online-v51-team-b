# B3 Tur 5b — bağımsız hedefli doğrulama (paketlenmiş oyun `oyun-son/`, kapı 8781)

- Depo /home/user/korant-online-v51-team-b, dal `team-b/batu-devam`, HEAD 46fd24f8f2c8a0a0cf8cadcc15e7c18204d17649 (başta ve sonda aynı).
- Paket kaynak karması (`tools/paket/durum.json`): becb955fecb6ed9690e0126a1f0ad6e7a646d9d9ee1ff25599b4cce324fbf696
- Regresyon `t5b_regresyon/tam.log` → `RC=0` (02:06:00). Çekimler 02:06:02'de başladı (önce değil).
- Depoda dosya değişmedi (git status temiz), git yazma yok, paket üretilmedi. 8765/8795'e dokunulmadı; 8781 kapatıldı.

## 1. Tam TR çekimi (OLCE ile) — `cek/`
sancak 880/667, ocak 880/667: her biri 55 ekran (220 jpg). İki koşuda `ERR 0 []`, "savaş sonucu true".
Dokunma (`dokunma/OZET.md`): sancak 880: 3, sancak 667: 4, ocak 880: 3, ocak 667: 4 tekil ihlal — **hepsi Karakter_Ustalik**
(kxSlot 38×37/34×33, kx-plus 42×22/41×22, kxPick 50×39 yalnız 880, kxF 36×44 yalnız 667). T5 `dokunma/OZET.md` ile içerik birebir aynı (diff boş). Yeni ihlal yok.

## 2. Kristal_Nobeti
- Ana çekim: sancak dk 11 ("12. DAKİKA", bant yok), ocak dk 20 ("1. DAKİKA", bant yok). 4 görüntü açıldı: satır/plaka kesik yok.
- **Gerçek bant** (benzetimsiz): `kos2.sh` dk mod 20 = 12'de (02:32) `YALNIZ=Kristal_Nobeti` iki halk → `cek_bant/` (ERR 0). Çekim dk 33 → "NÖBET SÜRÜYOR · 14. DAKİKA", Dalga 50/55, **"LAV YÜREK GELDİ · Ateş direnci önemli" bandı VAR** (4 kombinasyon).
  667 (iki halk): sol liste son satırı "Parti hedefi: dalgaların %10'u" TAM; "Sıradaki nöbet (Sv. 46–59)" plakası (Kayıt 1:45 sonra açılır / 05:40) TAM; Mavi/Yeşil Sandık satırları TAM. Bant afişin sağ alt köşesinde, sahne görselinin üstünde; başlık "Kristal Nöbeti" ve alıntı yazısıyla çakışmıyor.
  Görseller: `cek_bant/Kristal_Nobeti_{sancak,ocak}_667x375.jpg`, 880 montaj `kirp/kristal_gercek_880.jpg`.
- **Benzetim** (son5/l_nb.js, kendi kopyam `araclar/b3_cek_nb.js` — b3_cek.js + Kristal'de load() yaması; OLCE=son5/kes.js) `run_bant`, `run_bant_kayitli` × 4 kombinasyon → `cek_nb/` (ERR 0). kes.js: KESİK 0, BANT AFIŞ DIŞINDA 0, ÇAKIŞMA 0, minFont 11 (bant 667: 382,117–627,138 afiş 34,67–633,145). Görsel olarak açıldı (ocak/sancak 667 run_bant, ocak 667 kayıtlı, ocak 880): tümü tam. Yakın kırpım `kirp/kristal_bant_667_yakin.png`.
- **T5 reddi (ocak 667 bantlıyken plaka/%10 satırı yarım) KAPANDI.**

## 3. Bagimsiz_Canta — Seçili Eşya stat alanı
4 kombinasyon açıldı + 3× kırpım `kirp/canta_stat_4.png`. 880: Can / Savunma / Hız +6 tam; 667: Can / Savunma tam, Hız satırı tamamen gizli (gövde son tam satırda kesiliyor), ▾ ipucu altta. **Yarım satır yok.** T5 farkı yalnız y 212–222 bandı (eski yarım "Hız" satırı) — %0,04/%0,12.

## 4. Gerileme — T5 `cek/` ile piksel farkı (`araclar/fark.py`, |Δ|>32 oranı; `fark/fark.json`, >%1 montajlar `fark/<ad>.jpg` = eski|yeni|maske)
220 çiftin 37'si >%1. Kristal (4) ve Çanta dışındakiler açıldı:
| Ekran | Fark % | Neden |
|---|---|---|
| Baskent_Ana_Ekran_HUD (4) | 5–13 | gerçek saat (03:39→05:07 Poyraz) ışık/hava, animasyonlu sahne, rasgele sohbet satırı; yerleşim aynı |
| Klan_Obasi_HUD (4) | 2–11 | aynı (saat, animasyon, sohbet) |
| Yemin_Pazari_HUD (4) | 17–20 | aynı (gündüz ışığı, sohbet) |
| Duyurular (4) | 6–7 | saat: "Hoş geldin" 1 sa önce → T5'te "DÜN · 2", şimdi "BUGÜN · 1" + "DÜN · 1" grupları; 667'de son kart metni tam |
| Meydan_Dovus (4) | 3–4 | rasgele rakipler (DemirKaya/… → GökTekin/…) |
| Oyuncu_Pazari (4) | 3–4 | rasgele ilanlar/seçili eşya; 4 tam satır, yarım yok |
| Sohbet (4) | 2–3.5 | rasgele bot mesajları/saatleri |
| Savas_Ici_Minimum_HUD (3) | 14–23 | savaş kare/animasyon zamanı, birim konumları; HUD aynı |
| Savas_Sonucu_Zafer sancak (2) | 12–13 | rasgele ganimet (Örs Tozu → Keten Kemer), kart genişliği içerikle |
| Kristal_Nobeti (4) | 5–14 | gerçek saate bağlı faz/dakika |
**Gerçek gerileme görülmedi.** %0,3–1 arası (Diyar_Haritasi, Karaborsa, Maden, Ortak_Yukleme, Han…) açılmadı (eşik altı).

## Komutlar (kök depo; NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global; B=…/b3, K=$B/t5b_kabul)
```
kos.sh:  python3 -m http.server 8781 -d oyun-son ; PORT=8781 OLCE="$(cat docs/B_KOORDINASYON/kanit_fable/b3/devir/araclar/olce.js)" node tools/p35/b3_cek.js {sancak|ocak} $K/cek 880x406,667x375
cp $K/cek/olcum_*.json $K/dokunma/ && python3 $B/araclar_t3/dokunma_ozet.py $K/dokunma
kos2.sh: (dk mod 20 = 12) YALNIZ=Kristal_Nobeti PORT=8781 node tools/p35/b3_cek.js {sancak|ocak} $K/cek_bant 880x406,667x375
YALNIZ=Kristal_Nobeti NB=$B/son5/l_nb.js NB_DURUM=run_bant,run_bant_kayitli OLCE="$(cat $B/son5/kes.js)" PORT=8781 node $K/araclar/b3_cek_nb.js {sancak|ocak} $K/cek_nb 880x406,667x375
python3 $K/araclar/fark.py $B/t5_kabul/cek $K/cek $K/fark
```
Kayıtlar: `kos.log`, `kos2.log`, `cek_*.log`, `cek_bant_*.log`, `cek_nb_*.log`, `http.log`.
