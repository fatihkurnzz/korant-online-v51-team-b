# REV04 — Yemin Pazarı 6 / Klan Obası 8 etkileşim noktası (kaynak ACT → yeni nokta)

Sahneler aynı (`sahneler/yemin_pazari.webp`, `sahneler/klan_obasi_<halk>.webp`); hiçbir ACT silinmedi. Kod: `oyun-son/js/ui-hub.js`
(`CARSI2`, `KLAN`, `KLAN_ALT`, `altSecim`, `ESKI_NOKTA`). Teslimdeki pin JSON'u EK7 haritalarını gösteriyor ama mevcut sahnelere
oturuyor; etiketler mevcut, denetlenmiş konumlarında bırakıldı (yeni mekanik ima eden pin adları kullanılmadı).

## Yemin Pazarı (iki halkta aynı)
| Eski nokta (ACT) | Yeni nokta | Alt seçim | Koşul | Dönüş |
|---|---|---|---|---|
| portal (portalMenu) | Işınlanma Kapısı | — | — | pencere kapat |
| merchant (tuccar) | Tüccar Halvor | — (doğrudan; öğretici ilk alım adımı) | — | pencere kapat |
| karaborsa (karaborsa) | Karaborsa | — | — | pencere kapat |
| yashka (yashka) | Şaman Yashka | — | — | diyalog kapat |
| c_silah (tcWeapons) | Tezgâhlar (`tezgahMenu`) | Silah ve Kalkan | — | ✕ → harita |
| c_zirh (tcArmors) | Tezgâhlar | Zırh | — | ✕ → harita |
| c_taki (tcJewels) | Tezgâhlar | Takı | — | ✕ → harita |
| c_sarf (tcMats) | Tezgâhlar | Sarf ve Malzeme | — | ✕ → harita |
| pazar (pazar) | Pazar ve İskele (`pazarMenu`) | Pazar | `market` kilidi: seçenek pasif, seviye notu | ✕ → harita |
| pier (balik) | Pazar ve İskele | Balık Tut | — (Pazar kilitliyken de açık) | ✕ → harita |
| child (npcChild) | sabit nokta değil | — | yalnız öğretici görevinin `child/worm/rescue` adımlarında geçici görev kişisi | — |

Sabit nokta: 6. Alt seçim düğmeleri en az 44 px yüksek.

## Klan Obası (iki halkta aynı yerleşim)
| Eski nokta (ACT) | Yeni nokta | Alt seçim |
|---|---|---|
| gate (gateMenu) | Kapı | (Sefer / Destan / CZ-PK — eskisi gibi) |
| portal (portalMenu) | Işınlanma Kapısı | — |
| k_hq (klanTab hq) | Karargâh ve Salon (`klanMenu`) | Karargâh |
| k_salon (klanTab genel) | Karargâh ve Salon | Klan Salonu |
| k_gorev (klanTab gorev) | Görev Panosu | — |
| k_dukkan (klanTab dukkan) | Klan Dükkânı | — |
| k_sancak (klanTab sancak) | Sancak Direği | — |
| k_av (klanTab av) | Oba Avı ve Hisar (`klanMenu`) | Oba Avı |
| k_hisar (klanTab hisar) | Oba Avı ve Hisar | Hisar |
| k_hazine (klanTab hazine) | Klan Hazinesi | — |

Sabit nokta: 8. Klan penceresinin sekmeleri (hq, genel, uyeler, hazine, gorev, dukkan, sancak, av, hisar) değişmedi.
Eski kimliklerle gelen çağrılar (`c_zirh`, `c_taki`, `c_sarf`, `pier`, `k_salon`, `k_hisar`) `ESKI_NOKTA` ile aynı işleve gider.

## Doğrulama durumu
- Görüldü (paketli derleme, Elentha, 880×406): Yemin Pazarı'nda 6 etiket; Tezgâhlar menüsü → Zırh penceresi; JS hatası 0.
- Henüz görülmedi: Klan Obası menüleri (klan üyeliği gerekir), Kragmir, 667×375, EN, Pazar kilitli durumu, öğretici Bran adımı.
