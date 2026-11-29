# Master kayıtlar (çalışma zamanında yüklenmez)
- `audio/intro_ozgun_master_128k.mp3` — açılış müziğinin özgün kaydı (teslim: FABLE_ORIJINAL_ACILIS.mp3,
  SHA-256 9fabfbc0…e63a5d). Beste, melodi ve kayıt DEĞİŞTİRİLMEZ. `oyun-son/audio/intro.ogg|.mp3` bu dosyadan üretilir:
  `ffmpeg -i intro_ozgun_master_128k.mp3 -map_metadata -1 -af volume=-1.5dB -c:a libopus -b:a 56k intro.ogg`
  `ffmpeg -i intro_ozgun_master_128k.mp3 -map_metadata -1 -af volume=-1.5dB -c:a libmp3lame -b:a 96k intro.mp3`
  Ölçüm: master −12,3 LUFS / −0,2 dBFS tepe; önceki 32 kbps Opus kopyası çözülünce +1,3 dBFS tepe (kırpma) veriyordu.
  Yeni kopyalar −13,8 LUFS / −1,2 dBFS; `sfx.js` kazancı 0,70 → 0,83 ile algılanan düzey aynı.
- 18 müziğin FLAC/OGG/M4A masterları teslim girdilerindedir (KORANT_V51_M01_ELENTHA_FLAC_MASTER.zip ve müzik paketleri);
  depoya kopyalanmadı (boyut). Çalışma zamanı kopyaları `oyun-son/_tasarim/araclar/v51-ses-hazirla.py` ile üretilir.
