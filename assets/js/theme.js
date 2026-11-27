/* Shared theme bootstrap — load synchronously in <head> on every page to avoid a flash. */
(function () {
  var d = document.documentElement, t = null, a = null;
  try { t = localStorage.getItem('sm-theme'); a = localStorage.getItem('sm-accent'); } catch (e) {}
  if (t !== 'light' && t !== 'dark') {
    t = window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  d.setAttribute('data-theme', t);
  d.setAttribute('data-accent', a || 'teal');

  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function emit() { window.dispatchEvent(new CustomEvent('themechange')); }

  window.SMTheme = {
    accents: ['teal', 'violet', 'amber', 'rose', 'blue'],
    get: function () { return d.getAttribute('data-theme'); },
    set: function (v) { if (v !== 'light' && v !== 'dark') return; d.setAttribute('data-theme', v); save('sm-theme', v); emit(); },
    toggle: function () { this.set(this.get() === 'dark' ? 'light' : 'dark'); },
    accent: function (v) {
      if (v && this.accents.indexOf(v) > -1) { d.setAttribute('data-accent', v); save('sm-accent', v); emit(); }
      return d.getAttribute('data-accent');
    },
    css: function (name) { return getComputedStyle(d).getPropertyValue(name).trim(); }
  };
})();
