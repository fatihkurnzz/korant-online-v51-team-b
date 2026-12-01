// İndirme sırası (2. tur, docs/fable/PERFORMANS.md). Yavaş bağlantıda bant genişliği paylaşılır: ekranda o an gereken (kritik) baytlar
// önce, sonraki ekranınkiler ve ses kümesi gibi "sonra gerekecek"ler ardından iner. Bu modül 1. aşamadadır (main.js); 2. aşamadaki
// modüller (ui-ses.js …) de aynı örneği kullanır.
let coz = null;
/** Karakter ekranının kritik görselleri indi (ya da beklemeye gerek kalmadı). */
export const kritik = new Promise(r => { coz = r; });
export const kritikTamam = () => coz?.();
/** Tarayıcı boştayken (ya da en geç `azami` ms sonra) çalıştırır. */
export const bosta = (fn, azami = 2000) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(() => fn(), { timeout: azami }) : setTimeout(fn, 200));
/** Kritik iş bitince (ardından boşta) çalıştırır. */
export const kritiktenSonra = fn => kritik.then(() => bosta(fn));
