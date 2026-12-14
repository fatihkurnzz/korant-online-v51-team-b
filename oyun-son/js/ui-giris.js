// R002. Hesap doğrulaması api.js içinde kalır. Yerel oyunda bu ekran açılmaz.
import { authCall } from './api.js';
import { formYukle } from './astra.js';
import { v16Yukle } from './p35-v16.js';

export function showLogin(note = '') {
  formYukle();
  v16Yukle('ortak');
  return new Promise(resolve => {
    const el = document.createElement('div');
    el.id = 'giris';
    el.className = 'arrival-account';
    el.innerHTML = `<div class="arrival-hall" aria-hidden="true"><i></i><i></i></div>
      <div class="arrival-scroll">
        <h1>Hesap girişi ve kayıt</h1>
        <form autocomplete="on" aria-labelledby="arrival-title">
          <h2 id="arrival-title"></h2>
          <div class="arrival-tabs">
            <button type="button" data-m="login">Giriş yap</button>
            <button type="button" data-m="register">Hesap aç</button>
          </div>
          <label><span>Kullanıcı adı</span><input name="user" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20" required></label>
          <label><span>Şifre</span><input name="pass" type="password" maxlength="72" required></label>
          <label hidden><span>Şifre (tekrar)</span><input name="pass2" type="password" autocomplete="new-password" maxlength="72"></label>
          <p class="arrival-guidance" hidden>Kullanıcı adı 3–20 karakter (küçük harf, rakam, _ ya da .). Şifre en az 8 karakter, bir harf ve bir rakam içermeli.</p>
          <p class="arrival-error" role="alert"></p>
          <button class="gr-go" type="submit"></button>
          <p>Karakterlerin, eşyaların ve ilerlemen sunucuda hesabına kayıtlıdır; başka cihazda aynı kullanıcı adı ve şifreyle devam edersin.</p>
        </form>
      </div>`;
    const form = el.querySelector('form');
    const { user, pass, pass2 } = form.elements;
    const error = form.querySelector('.arrival-error'), submit = form.querySelector('[type=submit]');
    const tabs = [...form.querySelectorAll('[data-m]')];
    let mode = 'login', busy = false;
    function pending(value) {
      busy = value;
      form.setAttribute('aria-busy', String(value));
      for (const button of [...tabs, submit]) button.disabled = value;
      for (const input of [user, pass, pass2]) input.readOnly = value;
      submit.textContent = value ? 'Bekle…' : mode === 'login' ? 'Giriş yap' : 'Hesabı aç';
    }
    function choose(next) {
      const create = next === 'register';
      mode = next;
      form.querySelector('h2').textContent = create ? 'Yeni hesap kaydı' : 'Hesap girişi';
      for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.m === mode));
      pass.value = pass2.value = '';
      pass.autocomplete = create ? 'new-password' : 'current-password';
      pass2.disabled = !create;
      pass2.required = create;
      pass2.parentElement.hidden = form.querySelector('.arrival-guidance').hidden = !create;
      error.textContent = '';
      pending(false);
    }
    for (const tab of tabs) tab.onclick = () => {
      if (!busy && tab.dataset.m !== mode) choose(tab.dataset.m);
    };
    form.onsubmit = async e => {
      e.preventDefault();
      if (busy) return;
      if (mode === 'register' && pass.value !== pass2.value) {
        error.textContent = 'Şifreler aynı değil.';
        pass2.focus();
        pass2.select();
        return;
      }
      error.textContent = '';
      pending(true);
      try {
        await authCall(mode, user.value.trim(), pass.value);
        el.remove();
        resolve();
      } catch (err) {
        pending(false);
        pass.value = pass2.value = '';
        error.textContent = err.message || 'Bağlantı hatası.';
        pass.focus();
      }
    };
    choose(mode);
    error.textContent = note;
    (document.getElementById('game') || document.body).appendChild(el);
    if (!matchMedia('(pointer:coarse)').matches) user.focus();
  });
}
