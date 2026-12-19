// If anything goes wrong, show a small note (instead of a frozen screen) and keep the last errors
// so they can be read on the "For grown-ups" page. Nothing is sent anywhere.
(() => {
  const KEY = 'critter-island-errors';
  function note(msg) {
    try {
      const list = JSON.parse(localStorage.getItem(KEY) || '[]');
      list.unshift(new Date().toISOString().slice(0, 19) + ' ' + String(msg).slice(0, 300));
      localStorage.setItem(KEY, JSON.stringify(list.slice(0, 10)));
    } catch (e) { /* ignore */ }
    let box = document.getElementById('oops');
    if (!box) {
      box = document.createElement('div');
      box.id = 'oops';
      box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:999;background:#fff3f3;color:#a00;border:3px solid #f66;border-radius:14px;padding:8px 10px;font:13px/1.3 sans-serif;max-height:30vh;overflow:auto';
      box.addEventListener('click', () => box.remove());
      document.body.appendChild(box);
    }
    box.textContent = 'Oops: ' + String(msg).slice(0, 300) + '  (tap to close)';
  }
  window.addEventListener('error', e => note((e.message || 'error') + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  window.addEventListener('unhandledrejection', e => note('promise: ' + (e.reason && (e.reason.message || e.reason))));
  window.Oops = { note, list: () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } } };
})();
