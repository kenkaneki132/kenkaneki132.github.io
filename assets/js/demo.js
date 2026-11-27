/* Shared demo chrome: theme toggle button + card glow + toast helper. */
(() => {
  const btn = document.getElementById('dTheme');
  if (btn) btn.addEventListener('click', () => window.SMTheme.toggle());
  document.addEventListener('keydown', e => {
    const a = document.activeElement;
    const typing = a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable);
    if (!typing && e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey && !e.altKey) window.SMTheme.toggle();
  });
  window.dToast = (msg, ms = 2200) => {
    let host = document.querySelector('.toast-host');
    if (!host) { host = document.createElement('div'); host.className = 'toast-host'; host.setAttribute('aria-live', 'polite'); document.body.appendChild(host); }
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; host.appendChild(t);
    setTimeout(() => t.remove(), ms);
  };
  window.dEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
})();
