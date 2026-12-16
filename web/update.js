// Netlify serves the same URL across releases. Never interrupt an active set.
(() => {
  'use strict';
  const current = document.currentScript?.dataset.release;
  if (!current || !window.fetch) return;

  const lang = (navigator.language || 'en').split('-')[0];
  const translations = {
    nb: ['Ny Treasy-versjon klar', 'Oppdater', 'Senere', 'Har du lagret det du skriver? Appen lastes på nytt.'],
    es: ['Nueva versión de Treasy', 'Actualizar', 'Después', '¿Guardaste tus cambios? La aplicación se recargará.'],
    en: ['Treasy update available', 'Update', 'Later', 'Have you saved your edits? The app will reload.'],
  };
  const [message, reload, later, confirmReload] =
    translations[lang === 'no' || lang === 'nn' ? 'nb' : lang] || translations.en;

  let notice;
  let checking = false;
  let lastCheck = 0;
  let snoozeUntil = 0;

  function offerUpdate() {
    if (notice || Date.now() < snoozeUntil) return;
    notice = document.createElement('aside');
    notice.setAttribute('role', 'status');
    notice.style.cssText = 'position:fixed;top:calc(8px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:2147483647;box-sizing:border-box;width:min(96%,440px);display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;padding:8px;background:#101a30;color:white;border:1px solid #395071;border-radius:14px;font:600 14px system-ui';
    notice.textContent = message;
    function button(label, background, action) {
      const el = document.createElement('button');
      el.type = 'button';
      el.textContent = label;
      el.style.cssText = 'border:0;border-radius:10px;padding:0 12px;min-height:44px;cursor:pointer;font:inherit;color:white;background:' + background;
      el.onclick = action;
      notice.appendChild(el);
    }
    button(reload, '#155bba', () => {
      if (navigator.onLine && window.confirm(confirmReload)) window.location.reload();
    });
    button(later, '#34435e', () => {
      snoozeUntil = Date.now() + 30 * 60_000;
      notice.remove();
      notice = null;
    });
    document.body.appendChild(notice);
  }

  async function check() {
    const now = Date.now();
    if (document.hidden || !navigator.onLine || checking || notice ||
        now < snoozeUntil || now - lastCheck < 15_000) return;
    checking = true;
    lastCheck = now;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch('/treasy-release.json', {
        cache: 'no-store', credentials: 'omit', signal: controller.signal,
      });
      if (!response.ok) return;
      const { release } = await response.json();
      if (typeof release === 'string' && /^[a-f0-9]{64}$/.test(release) && release !== current) {
        offerUpdate();
      }
    } catch {
      // Offline, timeout or SPA fallback during deployment. Retry on the next check.
    } finally {
      clearTimeout(timeout);
      checking = false;
    }
  }

  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', check);
  window.addEventListener('online', check);
  setInterval(check, 120_000);
})();
