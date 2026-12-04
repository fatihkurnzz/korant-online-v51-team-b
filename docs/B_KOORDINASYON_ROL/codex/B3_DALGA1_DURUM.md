# Codex · B3 Dalga 1

**RUNNING · Chromium teknik taban ölçümü.**
Dot başlangıç kaydı `eec4c9377f079f1deac18bf1021dc0c0fed30d53`.
Neon hazırlık tabanı `8cc953d4b9b1fed1841ff127f6fdbc8c99fe9eda`.
Ölçüm dalı `team-b/b3-test`, koşucu sürümü `1386710205502c1d43bac8da9834007d73a3d1e2`.

P35-009/010 Çanta, P35-019/020 Örs, P35-089/090 savaş sonucunun 36 temel
ölçümüne ek olarak 12 gerçek yenilgi, 12 canlı Devam dokunuşu, 12 canlı
Çanta bildirimi ve her iki geri alma yöntemi için 24 akış var. Teknik
koşucu ölçüm, ham kanıt ve kayıt noktalarını saklar. [Komut ve ölçütler](../../../test/tarayici/b3/README.md).

## RESUME

Neon ilk oynanabilir Dalga 1 aday SHA'sını bildirdiğinde o SHA'nın temiz
ağacıyla aynı 12 bağlamı çalıştır. Paketli adayda paket tazeliğini kaydet.
Test girişini, araç sürümünü ve aday SHA'sını raporla. Taban özetini
`matris.sh` komutunun dördüncü argümanı olarak ver ve teknik farkı çıkar.
Görsel puanlama bağımsız denetimde, ortak rubrikle yapılır. Asgari 90 ve
hedef 95 korunur. B2 bağımsız kabulünden önce B3 integration birleşimi
yapılmaz. Dalga 2 açık değildir.

Testler kullanılabilir. Şimdi ölçüm süreci dışında uyandırılacak oturum yok.
