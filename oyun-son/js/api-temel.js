// api.js'in açılış ekranının (ui-acilis.js) da gerektirdiği en küçük parçası: kip (LOCAL) ve oturum jetonu var mı.
// Ayrı modül olmasının nedeni açılış performansı (docs/fable/PERFORMANS.md): sunucu seçimi ekranı oyunun geri kalanını
// (api.js → shared/world.js …) beklemeden çizilebilsin. api.js bu iki değeri buradan alır ve aynen dışa aktarır (tek örnek).
export const LOCAL = window.DD_LOCAL === true || new URLSearchParams(location.search).get('local') === '1';
export const K_TOKEN = 'dd_token_v1';
const tokenVar = () => { try { return !!localStorage.getItem(K_TOKEN); } catch { return false; } };
export const hasToken = () => LOCAL || tokenVar();
