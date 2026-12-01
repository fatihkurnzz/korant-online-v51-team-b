// Açılış müziği tanımı (2. tur, docs/fable/PERFORMANS.md). sfx.js (2. aşama) ile main.js (1. aşama) AYNI tanımı kullanır: müzik,
// oyunun geri kalanı inmeden, ilk dokunuşta (sunucu seçimi / "Oyuna gir") başlar — 1. turdan önceki zamanlamayla aynı. ui-ses.js
// yüklenince yükleme ekranı için yine 'mus.intro' ister; döngü zaten çaldığından yeniden başlamaz.
// V51 F-013 (kullanıcı kararı 29.11: müzik kalitesi düşürülür): Opus 32 kbps (.ogg); Opus çalamayan tarayıcıda 64 kbps MP3 yedeği
export const MUZ = (() => { try { return typeof Audio === 'function' && new Audio().canPlayType('audio/ogg; codecs=opus') ? '.ogg' : '.mp3'; } catch { return '.mp3'; } })();
// V51 ses denetimi (30.11): Opus'u "maybe" diyen ama çözemeyen tarayıcıda akış sessiz kalmasın: öğe hata verirse aynı parçanın MP3'üne geçer (audio.js mediaPlay urls)
export const muzYedek = u => (u.endsWith('.ogg') ? [u, u.slice(0, -4) + '.mp3'] : [u]);
export const INTRO_URL = 'audio/intro' + MUZ; // yükleme ekranı müziği
// yükleme ekranı; ana ekrana geçince çapraz solar. V51 (Fable): aynı özgün kayıt master'dan yeniden kodlandı (Opus 56k / MP3 96k, −1,5 dB tepe payı); g 0,7→0,83 algılanan düzeyi korur
export const INTRO_DONGU = { b: 'music', g: 0.83, rv: 0, fade: 1, url: INTRO_URL, urls: muzYedek(INTRO_URL) };
