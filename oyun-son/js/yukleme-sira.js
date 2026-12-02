// İndirme sırası (2. tur, docs/fable/PERFORMANS.md). Yavaş bağlantıda bant genişliği paylaşılır: ekranda o an gereken (kritik) baytlar
// önce, sonraki ekranınkiler ve ses kümesi gibi "sonra gerekecek"ler ardından iner. Bu modül 1. aşamadadır (main.js); 2. aşamadaki
// modüller (ui-ses.js …) de aynı örneği kullanır.
let coz = null;
/** Karakter ekranının kritik görselleri indi (ya da beklemeye gerek kalmadı). */
export const kritik = new Promise(r => { coz = r; });
export const kritikTamam = () => coz?.();
/** Tarayıcı boştayken (ya da en geç `azami` ms sonra; azami = 0: zorlamadan, yalnız gerçekten boşken) çalıştırır. */
export const bosta = (fn, azami = 2000) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(() => fn(), azami ? { timeout: azami } : undefined) : setTimeout(fn, 200));
/** Kritik iş bitince (ardından boşta) çalıştırır. */
export const kritiktenSonra = fn => kritik.then(() => bosta(fn));
let coz2 = null;
/** Sıradaki ekranın (başkent) gerekleri indi ya da başkent açıldı: "sonra gerekecek"ler (ses kümesi, Kül ve Demir kabuğu, diğer ekran
 *  görselleri) bundan sonra iner — başkente giden yolda bant genişliği paylaşmasınlar. */
export const sonraki = new Promise(r => { coz2 = r; });
export const sonrakiTamam = () => coz2?.();
export const sonrakindenSonra = fn => sonraki.then(() => bosta(fn, 0)); // ana iş parçacığı gerçekten boşken (görünen ekranın işiyle yarışmasın)
