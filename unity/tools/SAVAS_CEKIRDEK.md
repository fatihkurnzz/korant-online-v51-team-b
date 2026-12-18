# Savaş çekirdeği (Unity, F2)

`Assets/Scripts/Savas/**`, `Assets/Editor/Savas/**` ve `Assets/_Korant/Savas/**` altındaki 3B savaş sahnesinin çekirdeği.

- Motor: `Korant.Motor`. Bu, Jint ile çalışan `oyun-son/shared/battle.js`'dir.
- Olay sözleşmesi: `SAVAS_API.md`.
- HUD'un göstereceği değerler: `SAVAS_HUD_VERISI.md` (başka bir ajanın belgesi).

Bu belge şunları anlatır:
- mimari;
- kanca (hook) imzaları ve ne zaman çağrıldıkları;
- efekt anahtarı sözlüğü;
- gerçek varlığa yalnız veriyle geçiş;
- testler.

> Adlandırma: `GECIS_REHBERI.md` yeni kodda İngilizce tanımlayıcı ister. Ama F2 görevi tür adlarını Türkçe verdi (`KarakterTanimi`, `AnimasyonSeti`, `SavasYonetmeni`, `IEfektOynatici` …). Modülün tamamı bu yüzden Türkçe adlıdır. Karışık dil olmasın diye öyle bırakıldı.

## 1. Derlemeler

| asmdef | İçerik | Bağımlılık |
|---|---|---|
| `Korant.Motor` (yeni, `Scripts/Motor/`) | `SavasMotoru` (Jint köprüsü) | yalnız Jint dll'leri, `noEngineReferences` |
| `Korant.Savas.Saf` (`Scripts/Savas/Saf/`) | olay ayrıştırma, çizelge, görsel durum, dizilim hesabı | hiçbiri (`noEngineReferences`; .NET'te test edilir) |
| `Korant.Savas` (`Scripts/Savas/`) | MonoBehaviour'lar, model/animasyon, kancalar, yükleme | Savas.Saf, Motor, Arayuz, Arayuz.Saf, glTFast |
| `Korant.Savas.Editor` (`Editor/Savas/`) | varlık üretici, sahne kurulumu | Savas, Savas.Saf |

`Korant.Motor`'un `autoReferenced` değeri açık. Bu yüzden eski `Sahne/` prototipi (Assembly-CSharp) değişmeden derlenir.

## 2. Akış

```
SavasYonetmeni (MonoBehaviour)
 ├─ Yukle(): StreamingAssets js/liste.json + js/shared/*.js, kesit/kurulum.json (UnityWebRequest; Android'de de çalışır)
 │    BirimKatalogu (kurulumdaki parti + dalgalar) → SinifGorselHaritasi.Coz → GorunumCozumu
 │    BirimHavuzu.OnceDoldur (her görünüm için: parti + dalgalardaki en büyük eşzamanlı sayı) → ModelKurucu
 │    MotorIscisi.Baslat (Task.Run)
 ├─ MotorIscisi (arka iş parçacığı, SemaphoreSlim(1)): SavasMotoru.Baslat/Ilerle/OtoSecim
 │    → olayları ayrıştırır (SavasOlayAyristirici, katı/gevşek) + adım sonu birim görüntüsü + seçim seçenekleri
 │    → AdimPaketi → ConcurrentQueue → ana iş parçacığı (Update'te SonucAl)
 ├─ CizelgeOlusturucu (saf): olaylar → İpucu (cue) listesi (her işaret: gecikme, tür, kaynak, hedef, animasyon, efekt anahtarı)
 ├─ CizelgeOynatici (saf): hız 1/2/3x, Atla, ayırmasız kuyruk → IIpucuAlici
 └─ IpucuUygulayici: işaret → BirimGorunumu animasyonu/hareketi + IEfektOynatici + IKameraYonetmeni + ISavasArayuzu
      adım sonu: GorselDurum.Esitle (motorun birim görüntüsüyle karşılaştırır; olay üretmeyen değişiklikleri düzeltir)
```

**Oynatma motor sonucunu değiştiremez.**
- Motor yalnız seçimle ilerler. Seçimi oyuncu (`ISavasArayuzu.BeceriSecimiIste`) ya da motorun kendi `autoChoice`'u yapar.
- Görüntü yalnız motorun döndürdüğü olayları gösterir.
- Hız, atlama ve efekt süreleri yalnız tempoyu değiştirir.
- Test [7] bunu kanıtlar: rastgele hız ve atlama ile oynatılan savaşın olay JSON'u, Node'daki `oto_oyna.mjs` ile bayt bayt aynıdır.

## 3. Bir hamlenin zaman çizelgesi

`skill`/`pet` olayı için `CizelgeOlusturucu.Hamle`:

1. `HamleBasladi`: odak (`IKameraYonetmeni.Odakla`). Efekt `hazirlik:<beceriId>` (yoldaşta `yoldas:<kind>`) `SagEl` noktasında oynar.
2. `Yaklasma`: yalnız yakın dövüş tarzında ve tek hedefte olur. Birim hedefin önüne gider (`YaklasmaSuresi`).
3. `AnimasyonBasladi`: saldırı, büyü ya da hazırlık animasyonu başlar. Sonraki işaret **vuruş anına** kadar bekler. Vuruş anı şöyle hesaplanır: süre × vuruş anı (0–1).
4. `VurusAni`: efekt `vurus:<beceriId>` (`Silah` noktası). Dönen süre (mermi uçuşu) `EnUzunMermi` sınırına kadar beklenir.
5. Her fx için bir `EtkiUygulandi` işareti gelir, olay sırasıyla:
   - efekt anahtarı (§6);
   - hasar sayısı (`ISavasArayuzu.HasarSayisi`);
   - gösterilen can/mana (`CanDegisti`);
   - hedefin tepki animasyonu (vurulma/dirilme).
   - Farklı hedefler arasında `EtkiAraligi` kadar kaydırma olur.
6. Bir fx `killed` taşıyorsa hemen ardından `Olum` işareti gelir, gecikmesi 0'dır (ölüm animasyonu + `olum` efekti). Ölüm yalnız `killed` bayrağından gelir. Adım sonu eşitlemesi istisnadır (§7).
7. `Donus`: yakın dövüşte yuvaya dönüş. Ardından `HamleBitti`.

Diğer olaylar:
- `turn`: `SiraBasladi`, gerekirse `Ofke`, her `tick` için `SureliEtki`. Tick `killed` taşıyorsa `Olum`. Atlanan sıra `SiraAtlandi` olur.
- `wave`: `DalgaGirisi`. Önceki dalganın ölüleri havuza döner. Yeni birimler giriş yürüyüşüyle yuvaya gelir.
- `pot` → `IksirIcildi`. `lastStand` → `SonKarsilik`. `bdw` → `AnitOlayi` (rise/mend/round). `bannerPoint` → `SancakPuani`. `end` → `SavasBitti`. Kazanan taraf zafer animasyonunu oynar ve `IKameraYonetmeni.Zafer` çağrılır.

Süreler `SavasAyarlari.Zamanlama` (`SavasZamanlamasi`) ve birimin `AnimasyonSeti` kaydından gelir. Gerçek klip konunca süre klip uzunluğundan, vuruş anı da klipteki `"Vurus"` AnimationEvent'inden kendiliğinden alınır.

**Hız ve atlama.**
- `HizAyarla(1..3)` bütün beklemeleri ve animasyon hızlarını aynı oranda ölçekler. İşaret sırası değişmez (test [5]).
- `Atla()` o adımın kalan işaretlerini animasyonsuz uygular. Birimler son pozlarına oturur, ara hasar sayıları gelmez. Son durum `CanDegisti`/`DurumlarDegisti` ile gelir.
- `SonaAtla()` savaşın sonuna kadar her adımı atlar.
- Yarıda atlamanın görsel sonucu tam oynatmayla aynıdır (test [6]).

## 4. Kancalar (`Scripts/Savas/Kancalar/`)

`SavasYonetmeni`'nin üç `MonoBehaviour` alanı vardır: `efektKancasi`, `kameraKancasi`, `arayuzKancasi`.
- Alanlar boşsa aynı GameObject'te arabirimi uygulayan bileşen aranır.
- O da yoksa boş varsayılan kullanılır:
  - `BosEfektOynatici`: efekt yok, süre 0.
  - `BosKameraYonetmeni`: kamera kıpırdamaz.
  - `BosSavasArayuzu`: HUD yok. `BeceriSecimiIste` hemen `null` döner, yani motor oto seçer.
- Kodla atamak için: `SavasYonetmeni.KancalariAta(efekt, kamera, arayuz)` (null verilirse varsayılan).
- Sahne kurulumu kamera kancasına `SabitKamera`'yı bağlar. Bu sabit genel çekimdir ve yalnız sarsıntı yapar.

Bütün çağrılar ana iş parçacığında ve oynatma sırasıyla gelir. Kancalar savaş sırasında ayırma (allocation) yapmamalıdır (havuz kullanın).

```csharp
public interface IEfektOynatici
{
    // Dönüş: efekt süresi (1x sn). "vurus:*" için isabete kadar beklenir (≤ SavasZamanlamasi.EnUzunMermi); ötekilerde bilgi.
    float Oynat(string fxTuru, BirimGorunumu kaynakBirim, BirimGorunumu hedefBirim, BaglantiNoktasi baglamNoktasi, float siddet);
    void HizDegisti(float hiz);   // 1/2/3x
    void HepsiniDurdur();         // Atla / savaş sonu
}

public interface IKameraYonetmeni
{
    void Genel();                         // dalga girişi, hamle sonu
    void Odakla(BirimGorunumu birim);     // hamle başlangıcı
    void Sarsinti(float siddet);          // 0..1: kritik 0,5 · ölüm 0,6 · boss evresi 1
    void Zafer();                         // savaş sonu
}

public interface ISavasArayuzu
{
    void BirimEklendi(BirimGorunumu birim);         // can çubuğu: birim.CanCubuguCapasi
    void BirimKaldirildi(BirimGorunumu birim);
    void CanDegisti(BirimGorunumu birim, double can, double canMax, double mp, double mpMax); // "gösterilen" değerler (vuruş anında)
    void DurumlarDegisti(BirimGorunumu birim, IReadOnlyList<string> durumlar);
    void HasarSayisi(BirimGorunumu birim, int miktar, HasarSayisiTuru tur);
    void SiraDegisti(BirimGorunumu aktif);
    void BeceriSecimiIste(BeceriSecimIstegi istek, Action<OyuncuSecimi> geriCagri); // null → motor oto seçer
    void DalgaDegisti(int dalga, int toplam);
    void Bildir(in SavasBildirimi bildirim);        // evre, öfke, sıra atlandı, son karşılık, direnç, sakınma, anıt, sancak, yoldaş, sıra itme
    void Bitti(SavasSonucu sonuc);
}
```

- `BaglantiNoktasi`: `Ayak`, `Gogus`, `Bas`, `SagEl`, `SolEl`, `Silah`. Dünya konumu `BirimGorunumu.Nokta(n)` ile alınır.
- `BeceriSecimIstegi`, motorun kendi yasal listesini taşır: `Beceriler` (`BeceriSecenegi`: Id, Ad, Aciklama, MpBedeli, Bekleme, Kullanilabilir, HedefTuru), her beceri için `Hedefler`, `IksirCan` ve `IksirMana`.
- `OyuncuSecimi.Iksir("hp")`, motorun beklediği `"@hp"` biçimini üretir.
- Geçersiz seçimde (motorun `SavasHatasi` kodu) istek yeniden gelir ve motor durumu değişmez.
- `HasarSayisiTuru` değerleri: Hasar, Kritik, Zayiflik, SilahEtkisi, Emilen, Sureli, Sifa, Iksir, ManaYakma, Onarim.

## 5. Efekt anahtarı sözlüğü (`EfektAnahtarlari`)

| Anahtar | Ne zaman | Nokta |
|---|---|---|
| `hazirlik:<beceriId>` / `yoldas:<kind>` | hamle başı (saldıranın elinde) | SagEl |
| `vurus:<beceriId>` | vuruş anı, saldırandan hedefe (mermi/çarpma; dönen süre beklenir) | Silah |
| `dmg`, `dmg.kritik`, `dmg.zayif`, `dmg.efx:<el>` | hasar fx'i (silah efektinde `el` = unsur) | Gogus |
| `heal`, `revive`, `guard`, `det`, `strip`, `cleanse`, `mpBurn`, `tm`, `phase` | aynı adlı fx | Gogus / Ayak (revive, cleanse) / Bas (phase) |
| `st:<durum>`, `resist:<durum>`, `ward:<durum>`, `pet:<durum>` | durum uygulandı / direnildi / sakınıldı / yoldaş etkisi | Bas |
| `tick:<durum>` | tur başı süreli etki (burn, bleed, poison, regen …) | Gogus |
| `skip:<neden>` | sıra atlandı | Bas |
| `pot:hp`, `pot:mp` | iksir | Gogus |
| `olum`, `giris`, `sira`, `ofke`, `sonkarsilik`, `zafer`, `sancak` | ölüm, dalga girişi (birim başına), sıra başı, öfke, son karşılık, savaş sonu, sancak puanı | — |
| `anit:rise`, `anit:mend`, `anit:round` | Sınır Anıtı olayları | — |

Önekli anahtarlar adım başına bir kez birleştirilir ve önbelleğe alınır. Oynatma sırasında string ayırma yapılmaz. Bilinmeyen anahtar sessizce yok sayılabilir.

## 6. Veri ve gerçek varlığa geçiş

Gerçek 3B varlık gelince **kod ve sahne değişmez**, yalnız aşağıdaki varlıklar düzenlenir:

| Varlık | Alanlar |
|---|---|
| `KarakterTanimi` | `prefab` (Humanoid FBX/prefab) **ya da** `modelAdresi` (StreamingAssets'e göre `.glb`); ikisi de boşsa `yerTutucuSekli` (ilkel gövde); `yukseklik`, `olcek`, `yonDuzeltme`, `halkaYaricapi`, `renk`/`ikincilRenk`/`renkOrani` (gerçek dokulu modelde **0**), `animasyonSeti`, `animatorKontrolcusu` (boşsa temel), `saldiriTarzi` (YakinDovus/Uzaktan/Buyu), `baglantiNoktalari` (`HumanBodyBones` ya da kemik adı soneki + ofset) |
| `AnimasyonSeti` | 10 ad (bekleme, hazirlik, saldiri1, saldiri2, buyu, vurulma, olum, dirilme, zafer, giris). Her biri için: `klip` (AnimationClip; Humanoid/Generic), `gomuluKlip` (glTF Legacy klip adı), `vurusAni` (0–1; <0 → klipteki `"Vurus"` olayı → varsayılan), `sure` (≤0 → klip uzunluğu), `hiz` |
| `SinifGorselHaritasi` | anahtar → tanım (+ isteğe bağlı renk/ölçek üstüne yazma). Çözüm sırası: `sinif:<cls>:<faction>` → `sinif:<cls>` → varsayılan kahraman; `mob:<id>` → (boss) varsayılan boss → varsayılan canavar; anıt: `ozel:anit` → varsayılan özel |
| `SavasAyarlari` | temel Animator, malzemeler, halka renkleri, `Zamanlama`, `Dizilim`, kurulum/modül yolları, katı ayrıştırma |

**Animasyon önceliği** (birim başına, ad başına):
1. `klip`: `AnimatorOverrideController` ile temel kontrolcüdeki `yer_<ad>` klibinin yerine geçer.
2. `gomuluKlip`: Legacy `Animation`, çalışma anında yüklenen glb için.
3. `YerTutucuAnimasyon`: kodla tween. Atılma/dönüş, kol kaldırma, geri sekme, devrilme, kalkış, sevinç.

Klip eksik olan adda yalnız yer tutucu oynar. Klip varken yer tutucu kemiklere yazmaz.

**Anahtar listesi.** `node unity/tools/karakter_kimlikleri.mjs` komutu `Assets/_Korant/Savas/karakter_kimlikleri.json` dosyasını üretir. İçerik: 4 sınıf, 8 yol, 146 yaratık, 1 özel. `--denetle` bayrağı dosyayı yazmadan güncel mi diye bakar ve CI için 1 ile çıkar.
- `Korant > Savaş varlıklarını üret` menüsü haritayı bu dosyadan kurar.
- Var olan varlıklara ve haritadaki elle değiştirilmiş anahtarlara dokunmaz, yalnız eksikleri ekler.
- `… yeniden üret (üzerine yaz)` her şeyi ilk hâline döndürür. GUID'ler korunur.

**Örnek: kurt yaratığına gerçek model.**
1. FBX'i Humanoid ya da Generic olarak içe aktarın.
2. `Karakterler/` altına yeni bir `KarakterTanimi` açın: `prefab` = FBX, `renkOrani` = 0.
3. Yeni bir `AnimasyonSeti` açıp klipleri koyun. Vuruş karesine `Vurus` AnimationEvent'i ekleyin.
4. `SinifGorselHaritasi` içinde `mob:wolf` kaydının `tanim` alanını yeni tanıma çevirin ve `renkUstune`'yi kapatın.

## 7. Adım sonu eşitlemesi (motorun olay üretmediği değişiklikler)

Motor bazı değişiklikleri olay olarak yazmaz. `GorselDurum.Esitle` bunları adımın sonunda motorun birim görüntüsüyle düzeltir:
- `endTurn`'de durumların süresinin dolması.
- `syncHp`: `hpUp`/`hpDown` azami canı değiştirir ve canı kırpar. Arındırma azami canı geri verir, canı vermez.
- `resolveLastStandEnd`: son karşılık yapan birim tur sonunda **olaysız** ölür.
- Sancak kipinde B birimlerinin kaldırılması.

Testin izin verdiği fark kategorileri: `Durumlar`; `CanMax`; `Can` (yalnız CanMax değişen ya da hpUp/hpDown alan birimde); `Canli` 1→0 (yalnız son karşılık birimi). `Mp`, `MpMax` ve yeni birim farkı **hata** sayılır.

Görsel sonuç: son karşılıkla ölüm ve süre dolması adımın sonunda (oynatmanın bitişinde) görünür, olay anında görünmez.

## 8. Yer tutucu kararları

- **Kahramanlar ve insansı yaratıklar (91/146):** `StreamingAssets/modeller/Xbot.glb` kullanılır. Bu, Mixamo X Bot'tur (three.js örnekleri, MIT). glTFast ile çalışma anında yüklenir ve Legacy klipler alınır: idle → bekleme, walk → giris, agree → zafer. Sınıf/hizip (zırh + pelerin rengi) ve yaratık rengi ile boyanır (`renkOrani` 0,85). Savaş jestleri Xbot'ta olmadığından `YerTutucuAnimasyon`, Mixamo kemiklerini (`mixamorig:`) kodla döndürür.
- **İnsansı olmayan yaratıklar** (quad 25, worm 7, dragon 6, centaur 5, scorpion 4, spider 3, bird 2, serpent 2, insect 1) ve **anıt:** `IlkelYaratikKurucu` ilkel siluetleri kullanılır. Bunlar Unity ilkel ağlarından birleştirilmiş 2 ağdır (gövde + vurgu rengi), insansıda ayrıca kol pivotları vardır.
  - Gerekçe: Xbot'un insansı iskeleti dört ayaklı, yılan ya da örümcek okumaz. Boyanmış bir insan figürü "kurt" diye okunmaz. Siluet ise tür ayrımını ve dizilim ölçeğini doğru verir, maliyeti de yok denecek kadar azdır.
  - Saldırı tarzı silahtan gelir: `staff` → büyü, `bow` → uzaktan, gerisi yakın dövüş.
- glb yüklenemezse birim ilkel insansıya düşer ve bir uyarı yazılır. Savaş durmaz.

## 9. Birimler, dizilim, havuz, performans

- `BirimGorunumu` şunları taşır: model kökü, animasyon sürücüsü, bağlantı noktaları, seçim halkası (MaterialPropertyBlock), `CanCubuguCapasi`. `GetComponent` sonuçları önbellektedir. `Update` ayırma yapmaz.
- `Dizilim` / `DizilimHesabi` (saf):
  - A tarafı -X'te, B tarafı +X'te durur. Kamera -Z'den bakar.
  - Oyuncu 1–5, düşman 1–6. Ön sırada en çok 3 birim olur, gerisi arka sıraya kayık dizilir.
  - Boss merkezde ve geride durur. Anıt arkada ve ortadadır.
  - Dalga girişi `GirisMesafesi` geriden yürüyüşle olur.
- `BirimHavuzu`: bütün görünümler yüklemede üretilir.
  - Savaşta `Instantiate`/`Destroy` yoktur.
  - Beklenmeyen taşmada eşzamanlı ilkel yedek kurulur ve `TasmaSayisi` artar.
  - Ölü dalga birimleri yeni dalgadan önce havuza döner.
- Malzemeler yüklemede bir kez boyanır, savaşta malzeme üretilmez.
- Motor adımı iş parçacığı havuzunda çalışır. Testte ortalama ≈ 8 ms/adım (masaüstü .NET 8); mobil IL2CPP'de ölçülmedi.

## 10. Sahne ve ilk açılış

1. Projeyi Unity 6000.0.47f1 ile açın. glTFast ve URP paketleri `manifest.json`'da zaten var. `.meta` dosyaları ilk açılışta oluşur.
2. `Korant > Savaş varlıklarını üret`: `Assets/_Korant/Savas/{Veri,Karakterler,Animasyon,Malzemeler}`.
3. `Korant > Savaş sahnesini kur`: `Assets/_Korant/Savas/Sahneler/SavasDemo.unity`. Sahnede şunlar var:
   - arena ve ışıklar;
   - sabit yan kamera;
   - `SavasYonetmeni` (demo kipi, oto seçim, bitince 4 sn sonra yeni tohumla tekrar);
   - eski prototipin `KesitBaslatici`'sının bu sahneye `KesitYonetici` kurmasını önleyen devre dışı `KesitKilidi`.
4. Play. Build Settings'e **eklenmez**. Eski `Assets/Scenes/Kesit.unity` ve `Sahne/` dokunulmadan kalır.

## 11. Testler

```
dotnet run --project unity/tools/SavasTest -c Release      # depo kökünden; Node (22 ile denendi) ve .NET 8 SDK gerekir
```

Gerçek Node akışlarıyla çalışır: `akislar.mjs` kapsam senaryoları, `oto_oyna.mjs` (normal/zor/düello), `ornek_kayit.json`.
- 103 savaş, ≈2000 adım, 143 530 denetim, ≈5 sn. Çıktının son satırı `SONUÇ: GEÇTİ` olur, hata varsa çıkış kodu 1'dir.
- Denetimler:
  - [1] JSON ayrıştırıcı, System.Text.Json ile ağaç eşitliği.
  - [2] Her olay türü ve fx alan alan ayrıştırılır, kapsam sayılır.
  - [3] Bilinmeyen tür ya da bozuk olay katı kipte istisna verir; gevşek kipte uyarı + `Bilinmeyen` işareti üretir.
  - [3b] guard/det yapay akışla sınanır.
  - [4] İşaret değişmezleri:
    - hiçbir olay ya da fx atlanmaz;
    - `killed` → hemen `Olum`;
    - ölü birim hamle yapmaz;
    - dalga sırası, birim sayısı, kazanan ve ölüm sayısı özetle tutarlıdır;
    - eşitleme farkları izinli kategoride kalır.
  - [5] 1x/2x/3x ve oynarken hız değişimi işaret sırasını değiştirmez.
  - [6] Yarıda atlama, tam oynatmayla aynı sonucu verir.
  - [7] Gerçek Jint ile `MotorIscisi` çalışır, olay JSON'u Node ile bayt bayt aynıdır; geçersiz seçim durumu bozmaz; paket ana iş parçacığında alınır.
- Mutasyon denemesi elle yapıldı, test deposunda yok. Bilinmeyen türü sessiz geçmek, fx düşürmek ve hızda işaret atlamak denendi; üçünü de testler yakaladı.

**Doğrulanmayanlar.** Bunları açıkça belirtiyorum:
- Unity'de hiç açılmadı, Play edilmedi. Runtime ve editör derlemeleri Unity 2021.3 modül dll'leri, eski bir UnityEditor dll'i ve elle yazılmış glTFast taslağı ile derlendi (0 hata). Unity 6 / URP 17 / glTFast 6.8 ile gerçek derleme yapılmadı.
- Görsel sonuç (Xbot ölçek ve yön, kemik dönüşleri, ilkel siluetler, kamera kadrajı) ve 60 fps hedefi ölçülmedi.
- `guard`/`det` fx'leri güncel içerikte üretilmiyor, yalnız yapay akışla sınandı. `st.by` gerçek akışta üretilemedi.
- IL2CPP/Android derlemesi denenmedi. `link.xml` Korant.Motor'u koruyor. Korant.Savas'ta yansıma yok, yalnız editörde `KesitYonetici` aranıyor.

## T13 · İki elli silah için prefab bağlantıları

`CiftElTutus` yalnızca iki elli ekipmanın görselinde kullanılır. Hangi eşyanın kuşanıldığını oyun motoru belirler. Bileşen envanteri, saldırı süresini, hasarı ve oyuncu haklarını değiştirmez. Mevcut deneme modeli ile tek elli silah ve kalkan ek bir bileşen gerektirmez.

1. İki kolun üst kol, önkol ve el eklemlerini Humanoid olarak eşleştir veya RightArm, RightForeArm, RightHand ve sol karşılıklarını kullan. Pozitif ve tekdüze ölçekle çalış.
2. Silahın kökünü sağ el kemiğinin doğrudan altına koy. Kökün merkezi sağ avuçta, kılıç için balçağın hemen altında olsun. +Y uca doğru uzanır. Modelin ekseni farklıysa kök altındaki ağı döndür. Kök üzerinde `CiftElTutus` ekle ve türünü seç.
3. Kök altında ikinci kavrama merkezi olan `destek` işaretini yerel eksi Y üzerinde ayarla. `solAvuc` sol el kemiğinin doğrudan altında kalır. Parmaklar kapalıyken iki kavramanın yönleri silahın yönüyle eşleşmelidir. Sol kolu silaha bağlayan ikinci bir ebeveyn oluşturma.
4. `efekt` için silah altında uç veya ağız üzerinde ayrı bir işaret kullan. Bu işaret `BaglantiNoktasi.Silah` için kullanılır. Sağ ve sol el efektleri kendi noktalarında kalır.
5. Alternatif iki elli silahları kurulumdan önce prefabda bulundur. Kuşanma değiştiğinde yalnız seçilen silahın kökünü etkinleştir. Tek elli donanımda iki elli köklerin tümünü kapat. Birden fazla iki elli silah açıksa hiçbiri kolları yönetmez. Beden ölçümüne bu köklerin altındaki ağlar katılmaz.

Kragmir kadın savaşçıda balta başına yakın kavrama kısa bileklikli sağ eldedir. Sapın altını uzun, sivri önkol zırhlı sol el tutar. Önden bakıldığında balta başı görüntünün solunda kalır. Hazır duruşta sap gövdenin önünden çapraz geçer. İki elde de başparmağın sapı karşılamasını, örgülerin omuzluklardan ve balta ağzından ayrılmasını gerçek modelde denetle. Kaldırma sırasında el değiştirme. T13, örnek hareketlerde kavramaların karakterin orta düzlemini geçmediğini sınar. Parmak teması ve zırh açıklığı gerçek modelde ayrıca doğrulanır.

Bekleme, giriş ve hazırlıkta iki el gövde önünde kalır. Özgün vuruş klibi sağ eli sürer. Klip eksikse hareket, savaşın vuruş anından örneklenir. Omuz ve dirsek yalnız döndürülür. Hedefe erişilemezse çözüm uygulanmaz. Etkin bileşenin `Temas` değeri çözülen kare sonunda iki destek merkezi arasındaki mesafe 1 mm altındaysa doğrudur. Parmak ve zırh kesişimlerini ayrıca incele.

`dotnet run -c Release --project unity/tools/SavasTest` üç örnek boyda matematik denetimini de yürütür. Kullanılan uzunluklar deneme ölçüleridir. Gerçek prefabda bekleme, adım, iki saldırı, atlama, kuşanma değişimi ve havuzdan yeniden almayı ön, profil ve yüksek arka üç çeyrek kamerada kontrol et. Ayak hizası, omuz, yüz, silah ucu, eldiven ve destek temasını Unity ve Android üzerinde doğrula.
