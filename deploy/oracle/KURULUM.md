# Korant Online — Oracle Cloud sunucu kurulumu

Bu belge, oyunun sunucusu olacak makineyi Oracle Cloud'da (bölge **Frankfurt / eu-frankfurt-1**, **Always Free**) açmayı
ve hazırlamayı anlatır. **Oyun dosyaları bu aşamada aktarılmaz**; makineye yalnız altyapı kurulur (Node.js 22, PostgreSQL 16,
nginx, güvenlik duvarı, yedek, durum komutu). Oyun dosyaları sonra `dagit.sh` ile gelir (adım 6).

> Oracle konsolunun menü adları zaman zaman değişir. Aşağıda adı geçen düğme/sekme sizde biraz farklı yazıyorsa
> aynı anlamdaki seçeneği arayın. Konsolun üstündeki arama kutusuna "Instances", "Virtual cloud networks" yazmak da işe yarar.

| Dosya | Ne işe yarar |
|---|---|
| `cloud-init.yaml` | Makine açılırken konsola yapıştırılan tek dosya. İçinde `hazirla.sh` gömülüdür. |
| `hazirla.sh` | Makinede root olarak çalışan hazırlık betiği (tekrar çalıştırılabilir). |
| `cloud-init-uret.sh` | `hazirla.sh` değişince `cloud-init.yaml`'ı yeniden üretir (elle düzenlemeyin). |
| `dagit.sh` | SONRAKİ adım: oyun dosyalarını kendi bilgisayarınızdan sunucuya aktarır. |

---

## 1. Kendi bilgisayarınızda SSH anahtarı üretin

Makineye şifreyle değil, anahtarla girilir. Anahtarı **kendi bilgisayarınızda** üretin (Windows'ta PowerShell, macOS/Linux'ta Terminal):

```bash
ssh-keygen -t ed25519 -f ~/.ssh/korant_oracle -C korant-oracle
```

- İki dosya oluşur: `~/.ssh/korant_oracle` (**özel anahtar — kimseyle paylaşmayın, hiçbir yere yüklemeyin, depoya koymayın**)
  ve `~/.ssh/korant_oracle.pub` (genel anahtar — konsola bu yapıştırılır).
- Sorulan "passphrase" için bir parola vermeniz önerilir.
- Özel anahtarı kaybederseniz makineye giremezsiniz: güvenli bir yere yedekleyin.

## 2. Ağ (VCN) oluşturun

1. Konsolda menüden **Networking → Virtual cloud networks** sayfasını açın. Sol üstte **Compartment** olarak kök bölmeyi
   (ya da kendi oluşturduğunuz bir bölmeyi) seçin.
2. **Start VCN Wizard** → **Create VCN with Internet Connectivity** (internet bağlantılı VCN) seçeneğini seçin.
3. Ad olarak `korant-vcn` verin; diğer alanları varsayılan bırakın → oluşturun. Sihirbaz bir genel (public) alt ağ,
   internet ağ geçidi ve varsayılan güvenlik listesi kurar.

### 2a. Giriş kurallarını (ingress) açın

VCN'in içinde **Security Lists** → **Default Security List for korant-vcn** → **Ingress Rules** → **Add Ingress Rules**.
(NSG kullanmayı tercih ederseniz aynı kuralları NSG'ye ekleyip örneğe bağlayın; ikisinden biri yeter.)

| Kaynak (Source CIDR) | Protokol | Hedef port | Not |
|---|---|---|---|
| `KENDİ_IP_ADRESİNİZ/32` | TCP | 22 | SSH. Varsayılan `0.0.0.0/0` kuralını kendi IP'nizle değiştirmeniz önerilir. |
| `0.0.0.0/0` | TCP | 80 | HTTP |
| `0.0.0.0/0` | TCP | 443 | HTTPS |

- Kendi IP'nizi örneğin bir "what is my ip" sayfasından öğrenebilirsiniz. Ev IP'niz değişirse SSH kesilir; o zaman bu kuralı
  güncelleyin (ya da 22'yi `0.0.0.0/0` bırakın — betik `fail2ban` kurar ve yalnız anahtarla giriş vardır).
- 8080 (uygulama) ve 5432 (PostgreSQL) **açılmaz**; ikisi yalnız makinenin içinden kullanılır.
- **Önemli:** Oracle'ın Ubuntu imajında makinenin kendi içinde de bir güvenlik duvarı (iptables) vardır ve varsayılan olarak
  yalnız 22'ye izin verir. Konsolda port açmak tek başına yetmez; `hazirla.sh` 80 ve 443'ü makinede de açar ve kalıcı yapar.

## 3. Makineyi (Compute instance) oluşturun

**Compute → Instances → Create instance**:

1. **Name:** `korant-sunucu`. **Placement / Availability domain:** herhangi biri (kapasite hatasında değiştireceksiniz).
2. **Image and shape** bölümünde:
   - **Image → Change image → Ubuntu → Canonical Ubuntu 24.04** (Minimal olmayan sürüm). A1 şekli seçildiğinde
     arm64 (**aarch64**) yapısı kullanılır; imaj adında "aarch64" ya da "Arm" geçtiğini doğrulayın.
   - **Shape → Change shape → Ampere → VM.Standard.A1.Flex**. "Always Free-eligible" etiketini görmelisiniz.
   - **OCPU: 2, Memory: 12 GB** önerilir. Always Free A1 hakkı toplam 4 OCPU / 24 GB'tır (ayda 3000 OCPU-saat,
     18000 GB-saat). 2/12 ile oyun sunucusu, PostgreSQL ve nginx rahat çalışır; hakkın yarısı ileride ikinci bir makine
     (ör. deneme sunucusu) ya da büyütme için boş kalır. Kapasite sorunu yaşarsanız 1 OCPU / 6 GB ile başlayıp sonra
     **Edit → Shape** ile büyütebilirsiniz. Tek makine isteyip kapasite bulursanız 4 / 24 de seçebilirsiniz.
3. **Networking:** **Select existing virtual cloud network** → `korant-vcn`, alt ağ olarak **public subnet**.
   **Automatically assign public IPv4 address** açık kalsın (sonra ayrılmış IP'ye çevireceğiz, adım 3b).
4. **Add SSH keys → Paste public keys:** `~/.ssh/korant_oracle.pub` dosyasının içeriğini (tek satır, `ssh-ed25519 ...`)
   yapıştırın. Asla `.pub` uzantısız dosyayı yapıştırmayın.
5. **Boot volume:** **Specify a custom boot volume size** → **50 GB** yeterli (100 GB'a kadar rahat). Always Free blok depolama
   hakkı tüm boot ve blok diskler için **toplam 200 GB**'tır; birden çok makine açacaksanız toplamı aşmayın.
6. **Advanced options → Management → Initialization script → Paste cloud-init script** seçin ve
   `deploy/oracle/cloud-init.yaml` dosyasının **tamamını** (ilk satır `#cloud-config`) yapıştırın.
   - Alan adınız varsa ve şimdiden bağlamak isterseniz bunu sonra yapacağız (adım 5); dosyayı değiştirmeyin.
7. **Create**. Durum **RUNNING** olunca makine açılmıştır; hazırlık betiği arka planda 5–15 dakika daha çalışır.

### "Out of capacity" (kapasite yok) hatası

Always Free A1 makineleri popülerdir; Frankfurt'ta sık görülür. Yapılabilecekler:

- **Availability domain**'i değiştirip (AD-1 / AD-2 / AD-3) yeniden deneyin.
- Daha küçük şekil deneyin (1 OCPU / 6 GB), açıldıktan sonra büyütün.
- Birkaç saat ya da gün içinde farklı saatlerde tekrar deneyin (gece/sabah erken saatler çoğu zaman daha iyi).
- Hesabı "Pay As You Go"ya yükseltmek kapasiteye erişimi çoğu zaman iyileştirir ve Always Free kaynaklar yine ücretsiz kalır;
  ama bundan sonra ücretli kaynak açarsanız **ücret çıkar** (adım 7). Bu kararı bilerek verin.
- Always Free kaynaklar yalnız hesabın **ana bölgesinde (home region)** açılabilir; ana bölgeniz Frankfurt değilse
  Frankfurt'ta ücretsiz makine açamazsınız.

### 3b. Ayrılmış (reserved) genel IP — önerilir

Geçici (ephemeral) IP, makine durdurulup yeniden oluşturulursa değişebilir; alan adı bağlayacaksanız sabit IP isteyin.

1. **Networking → IP management → Reserved public IPs → Reserve public IP address** ile bir IP ayırın.
2. Makinenin sayfasında **Attached VNICs → (birincil VNIC) → IPv4 Addresses** → birincil özel IP'nin menüsünden **Edit** →
   önce **No public IP** seçip kaydedin, sonra yeniden **Edit → Reserved public IP** → ayırdığınız IP'yi seçin.
3. Ayrılmış IP'nin Always Free kapsamındaki sayısını Oracle'ın güncel "Always Free Resources" sayfasından doğrulayın ve
   **hiçbir makineye bağlı olmayan ayrılmış IP bırakmayın**.

Bu belgede sunucu IP'si için `SUNUCU_IP` yazıyoruz; kendi IP'nizi yazın (IP'yi depoya ya da belgelere işlemeyin).

## 4. Bağlanın ve hazırlığın bittiğini doğrulayın

```bash
ssh -i ~/.ssh/korant_oracle ubuntu@SUNUCU_IP
```

İlk bağlanmada parmak izi sorulur: `yes`. Sonra makinede:

```bash
sudo cloud-init status --wait          # "status: done" çıkana kadar bekler
sudo tail -n 30 /var/log/korant-hazirla.log
sudo korant-durum
```

Beklenen:

- Logun son satırı: `hazırlık tamam (node: v22.x.x, alan adı: yok)`.
- `korant-durum` içinde `nginx`, `postgresql`, `fail2ban`, `korant-yedek.timer` → **active**.
- `korant` → **inactive**: bu **normaldir** — oyun dosyaları gelmeden servis bilerek başlamaz.
- `nginx :80 → HTTP 503` ve tarayıcıda `http://SUNUCU_IP` adresinde **"Sunucu şu an bakımda"** sayfası.
  Bu sayfa görünüyorsa konsol kuralları + makine güvenlik duvarı + nginx doğru demektir.

Sorun olursa:

- Log `hazırlık tamam` ile bitmiyorsa hatayı logda görürsünüz; düzelttikten sonra betiği tekrar çalıştırmak güvenlidir:
  `sudo bash /usr/local/sbin/korant-hazirla.sh` (var olan veritabanı şifresi korunur, değişmeyen dosyalara dokunulmaz).
- Initialization script'i yapıştırmayı unuttuysanız: kendi bilgisayarınızdan
  `scp -i ~/.ssh/korant_oracle deploy/oracle/hazirla.sh ubuntu@SUNUCU_IP:` ve makinede `sudo bash hazirla.sh`.
- Tarayıcıda sayfa açılmıyorsa adım 2a'daki 80 kuralını denetleyin.

Kurulanlar özetle: Node.js 22 LTS (NodeSource, apt ile 22.x'e sabit), PostgreSQL 16 (yalnız localhost; veritabanı ve rol
`korant`, rastgele şifre), nginx (80 → 127.0.0.1:8080, istek/bağlantı sınırı, bakım sayfası), certbot (sertifika alınmamış),
otomatik güvenlik güncellemeleri, fail2ban (SSH), 2 GB swap, saat dilimi Europe/Istanbul, günlük veritabanı yedeği
(04:30, `/var/backups/korant`, 7 gün), `korant-durum` komutu, `korant.service` (etkin, oyun dosyası gelene dek başlamaz).

Gizli bilgiler `/etc/korant/korant.env` dosyasındadır (yalnız `korant` kullanıcısı ve root okur). Bu dosyayı paylaşmayın.

## 5. Alan adı ve HTTPS (alan adınız varsa)

1. Alan adı sağlayıcınızın DNS panelinde bir **A kaydı** ekleyin: ör. `oyun.ornek.com` → `SUNUCU_IP`. Yayılması dakikalar
   (bazen saatler) sürebilir; `ping oyun.ornek.com` ile IP'nin doğru çıktığını görün.
2. Makinede alan adını nginx'e işleyin:
   ```bash
   sudo KORANT_ALAN_ADI=oyun.ornek.com bash /usr/local/sbin/korant-hazirla.sh
   ```
3. Sertifikayı alın (e-posta, sertifika süresi uyarıları içindir):
   ```bash
   sudo certbot --nginx -d oyun.ornek.com --redirect --agree-tos -m EPOSTA_ADRESINIZ
   sudo certbot renew --dry-run       # otomatik yenilemeyi sınar
   ```
4. `https://oyun.ornek.com` açılmalı. Certbot nginx dosyasını düzenledikten sonra `hazirla.sh` bu dosyanın **üzerine yazmaz**
   (logda uyarı verir); alan adını değiştirmek isterseniz `/etc/nginx/sites-available/korant` dosyasını elle düzenleyin.

Alan adınız yoksa şimdilik `http://SUNUCU_IP` ile HTTP kullanılır. Oyunda giriş şifreleri taşınacağı için **gerçek oyuncu
açılışından önce HTTPS şarttır**; IP adresine Let's Encrypt sertifikası alınamaz, bir alan adı gerekir.

## 6. Sonraki adım (ŞİMDİ YAPILMAYACAK): oyun dosyalarını aktarma

Hazır olunduğunda, kendi bilgisayarınızda deponun kökünden (Windows'ta WSL içinden):

```bash
KORANT_SSH_ANAHTAR=~/.ssh/korant_oracle bash deploy/oracle/dagit.sh ubuntu@SUNUCU_IP
```

Betik önce uyarı gösterip `evet` yazmanızı ister; sonra `sunucu/` ve `oyun-son/` klasörlerini (`.git`, `node_modules`,
`_tasarim`, test klasörleri hariç) `/opt/korant`'a aktarır, sunucuda `npm ci --omit=dev` çalıştırır, servisi yeniden başlatır
ve sağlık denetimi yapar (`/api/me` → 401, `/` → 200). Önceki sürüm `/var/backups/korant/onceki-surum` altında saklanır.

> Not: `sunucu/OKU.md`'ye göre güncel ürün tarayıcıda yerel kayıt kullanır ve sunucu yolu şu an etkin değildir. Sunucuyu
> oyunculara açmadan önce bu kararın güncellendiğinden emin olun.

## 7. Maliyet ve hesap uyarıları

- **Always Free sınırları** (Oracle'ın güncel "Always Free Resources" sayfasından doğrulayın): Ampere A1 toplam 4 OCPU /
  24 GB, blok depolama toplam 200 GB, aylık 10 TB giden trafik. Bu belgedeki kurulum (2 OCPU / 12 GB, 50 GB disk)
  bu sınırların içindedir.
- Kayıtta **kredi kartı doğrulaması** istenir (küçük bir provizyon alınıp iade edilebilir). Ücretsiz deneme kredisi bitince
  hesap Always Free'de kalır; Always Free dışı kaynaklar durdurulur.
- **Ücretli kaynak açmayın:** "Always Free-eligible" etiketi olmayan şekiller (ör. A1 dışında büyük VM'ler, GPU), 200 GB'ı aşan
  diskler, ek blok diskler, yük dengeleyici, veritabanı hizmetleri vb. Emin değilseniz açmadan önce etiketi kontrol edin.
- Hesabı **Pay As You Go**'ya yükselttiyseniz **Billing → Budgets** altında küçük bir bütçe (ör. 1 USD) ve e-posta uyarısı kurun.
- **Boşta kalan Always Free makineler:** Oracle, uzun süre çok düşük CPU/ağ/bellek kullanımıyla boşta kalan Always Free
  makineleri geri alabileceğini (reclaim) duyurmuştur; ölçütler ve süre değişebilir — **Oracle'ın güncel politikasına bakın**.
  Oyun dosyaları uzun süre aktarılmayacaksa bunu göz önünde bulundurun.
- Makineyi **Terminate** ederken "boot volume'u da sil" seçeneği sorulur; silmezseniz disk 200 GB hakkından yemeye devam eder.

---

### Bakım için kısa komutlar (makinede)

```bash
sudo korant-durum                         # tek ekran durum
sudo journalctl -u korant -f              # oyun sunucusu günlüğü (dosyalar aktarıldıktan sonra)
sudo korant-yedekle                       # elle yedek
sudo bash /usr/local/sbin/korant-hazirla.sh   # hazırlığı yeniden uygula (güvenli)
```

### Geliştirici notu

`hazirla.sh` değiştiyse `bash deploy/oracle/cloud-init-uret.sh` ile `cloud-init.yaml`'ı yeniden üretin; `--kontrol` ile
güncel olup olmadığı denetlenir. Betik x86_64 bir Ubuntu 24.04 konteynerinde (systemd olmadan) sınanmıştır; arm64 makinede
ve systemd ile ilk gerçek koşu Oracle'da yapılacaktır.
