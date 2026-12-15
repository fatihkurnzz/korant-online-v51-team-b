// V51 F-001: yerel kayıt okunamadığında açılış kurtarma kartı. Bu kart karar verilmeden hiçbir akış eski kaydı ezmez
// (api.js yazım kilidi). Seçenekler: Yeniden dene (sayfayı yeniler) · Son yedekten yükle (varsa) · Kaydı dışa aktar
// (dosya + panoya kopya) · Yeni başla (iki adımlı onay; bozuk veri ayrı anahtarda kalır).
// Ayrıca: kota dolduğu için kayıt yazılamazsa bir kez görünür uyarı verir (dd-kayit-yazilamadi).
import { kayitSorunu, kayitHam, kayitKarar, K_WORLD } from './api.js';

const NEDEN = { bozuk: 'Kayıt dosyası bozulmuş görünüyor (yarım ya da hatalı veri).', surum: 'Kayıt, bu sürümün açamadığı eski bir biçimde.', yeni: 'Kayıt bu oyundan daha yeni bir sürümle yazılmış.' };
const indir = (ad, metin) => { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([metin], { type: 'application/json' })); a.download = ad; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); return true; } catch { return false; } };

// Kayıt açılamadığında atlaslar henüz yüklenmemiş olabilir.
const saveMark = recovery => `<svg class="notice-mark" aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
  <path d="M20 1 36 8v11q0 12-16 20Q4 31 4 19V8Z" fill="#291d17"/>
  <path d="M20 5 32 10v9q0 10-12 16Q8 29 8 19v-9Z" fill="${recovery ? '#1c3046' : '#68271e'}" stroke="#996d3e"/>
  ${recovery ? '<path d="M14 16a7 7 0 1 1-.4 7M13 12v5h5M20 15v5l3 2"/>' : '<path d="M20 12v9m0 5v.3" stroke-width="3"/>'}
</svg>`;

/** Kayıt sorunu varsa kartı gösterir; oyuncu 'Yeni başla'yı onaylayınca çözülür (diğer seçenekler sayfayı yeniler). */
export function kayitKarti() {
  const S = kayitSorunu(); if (!S) return Promise.resolve(false);
  return new Promise(resolve => {
    const el = document.createElement('div'); el.id = 'kayit-kurtar'; el.className = 'arrival-recovery'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'kk-bas');
    let onay = 0, not = '';
    const ciz = () => {
      const guvende = S.anahtar !== K_WORLD;
      el.innerHTML = `<div class="kk-kutu notice-card">
        <div class="notice-head">${saveMark(true)}<h2 id="kk-bas">Kayıt kurtarma</h2><span>Kayıt okunamadı</span></div>
        <p>${NEDEN[S.neden] || NEDEN.bozuk}</p>
        <div class="notice-line"><span>Eski kayıt</span><b>${guvende ? 'Bu cihazda ayrı bir kopyası var' : 'Asıl yerinde duruyor'}</b></div>
        <div class="notice-line"><span>Son yedek</span><b>${S.yedek ? 'Yüklenebilir' : 'Bulunamadı'}</b></div>
        ${not ? `<p class="kk-not" role="status">${not}</p>` : ''}
        <div class="kk-btn${onay ? ' kk-confirm' : ''}">
          <button type="button" class="btn" data-k="tekrar">Yeniden dene</button>
          ${S.yedek ? '<button type="button" class="btn" data-k="yedek">Son yedekten yükle</button>' : ''}
          <button type="button" class="btn" data-k="aktar">Kaydı dışa aktar</button>
          <button type="button" class="btn red tehlike" data-k="yeni">${onay ? (guvende ? 'Eminim, yeni başla' : 'Yedeksiz, yine de yeni başla') : 'Yeni başla'}</button>
        </div>
        <p class="notice-note">${guvende ? 'Yeni başla seçeneği boş bir kayıt açar. Önce mevcut kaydı dışa aktarabilirsin.' : 'Yedek için yer kalmadı. Yeni bir oyuna başlamadan önce kaydını dışa aktar.'}</p>
      </div>`;
      el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => sec(b.dataset.k)));
      el.querySelector('[data-k="tekrar"]')?.focus({ preventScroll: true });
      if (onay || not) el.querySelector('.kk-not')?.scrollIntoView({ block: 'nearest' });
    };
    const sec = async k => {
      if (k === 'tekrar') return location.reload();
      if (k === 'yedek') { if (!kayitKarar('yedek')) { not = 'Yedek yüklenemedi.'; ciz(); } return; }
      if (k === 'aktar') {
        const ham = kayitHam(S.anahtar) || ''; const ad = `korant-kayit-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
        // Yapıt derlemesi (Claude Artifact): sayfanın başlattığı indirme ortamca reddedilir ve hata vermez → "indirildi" demek yalan olur;
        // yalnız panoya kopya denenir, sonucu dürüstçe yazılır (metin yapıt betiğinde). Ana yayında window.__KORANT_YAPIT tanımsız.
        const Y = window.__KORANT_YAPIT;
        if (Y?.kayitAktar) { Y.kayitAktar(ham).then(m => { not = m; ciz(); }); return; }
        const d = indir(ad, ham);
        let copied = false;
        try {
          if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(ham); copied = true; }
        } catch {}
        if (!el.isConnected) return;
        not = d ? (copied ? 'İndirme istendi. Kayıt panoya da kopyalandı.' : 'İndirme istendi. Panoya kopyalanamadı.')
          : (copied ? 'İndirme açılamadı; kayıt panoya kopyalandı.' : 'İndirme ve panoya kopyalama başarısız oldu.');
        return ciz();
      }
      if (k === 'yeni') { if (!onay) { onay = 1; not = 'Yeni başlarsan bu cihazda boş bir kayıtla devam edilir.'; return ciz(); }
        if (kayitKarar('yeni', S.anahtar === K_WORLD)) { el.remove(); resolve(true); } }
    };
    (document.getElementById('game') || document.body).appendChild(el); ciz();
  });
}
let uyarildi = false;
window.addEventListener('dd-kayit-yazilamadi', () => {
  if (uyarildi) return; uyarildi = true;
  // Yalnız son başarılı kaydı indir. Bellekteki son hamlenin kaydedildiğini varsayma.
  const dlg = document.createElement('dialog');
  dlg.id = 'save-warning';
  dlg.setAttribute('aria-labelledby', 'save-title');
  const canDownload = !!kayitHam(K_WORLD);
  dlg.innerHTML = `<div class="notice-card">
    <div class="notice-head">${saveMark(false)}<h2 id="save-title">Kayıt yazılamadı</h2><span>Depolama dolu</span></div>
    <p>Son değişikliklerin kaydedilmemiş olabilir. Oyunu açık tut ve cihazında yer aç.</p>
    <div class="notice-line"><span>Kayıt yeri</span><b>Bu cihaz</b></div>
    <div class="notice-line"><span>Son kayıt</span><b>${canDownload ? 'İndirilebilir' : 'Bulunamadı'}</b></div>
    <div class="notice-actions">
     ${canDownload ? '<button type="button" data-download>Son kaydı indir</button>' : ''}
     <button type="button" data-close>Anladım</button>
    </div>
    <p class="notice-note" role="status">Tarayıcının site verilerini silersen yerel kaydını kaybedebilirsin.</p>
  </div>`;
  dlg.querySelector('[data-close]').onclick = () => dlg.close();
  const download = dlg.querySelector('[data-download]');
  if (download) download.onclick = () => {
    const data = kayitHam(K_WORLD);
    dlg.querySelector('[role=status]').textContent = data && indir('korant-kayit.json', data)
      ? 'Son başarılı kaydın indirilmesi istendi. Kaydedilemeyen değişiklikler dosyada bulunmaz.'
      : 'İndirme başlatılamadı. Oyunu kapatmadan cihazda yer aç.';
  };
  dlg.onclose = () => dlg.remove();
  document.body.appendChild(dlg);
  dlg.showModal();
});
