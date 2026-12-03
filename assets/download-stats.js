(function () {
  'use strict';

  // Configure after deploying the worker. Keep placeholder-safe: no counting, no broken links.
  var COUNTER_API = 'https://elyasyy-download-counter.elyasyy23.workers.dev'; // deployed Worker endpoint
  var APPS = ['tavakkol', 'rakaatcounter', 'hesabyar', 'hayat'];

  function configured(url) { return url && url.indexOf('REPLACE_') !== 0; }
  function fold(s) { return String(s || '').toLowerCase(); }
  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'fa'; }

  function fmt(n) {
    var num = Number(n);
    if (!isFinite(num) || num < 0) return '—';
    try { return new Intl.NumberFormat(lang() === 'fa' ? 'fa-IR' : 'en-US').format(Math.round(num)); }
    catch (e) { return String(Math.round(num)); }
  }

  function token() {
    var k = 'elyasyy_dl_token';
    try {
      var t = localStorage.getItem(k);
      if (t && t.length >= 12) return t;
      t = (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).slice(0, 64);
      localStorage.setItem(k, t);
      return t;
    } catch (e) { return ''; }
  }

  function markLinks() {
    var links = document.querySelectorAll('a[data-app][href$=".apk"], a[data-app][data-apk]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var app = fold(a.getAttribute('data-app'));
      if (APPS.indexOf(app) === -1) continue;
      if (a.getAttribute('data-dl-wired') === '1') continue;
      a.setAttribute('data-dl-wired', '1');
      a.addEventListener('click', function (e) {
        var link = e.currentTarget;
        var appId = fold(link.getAttribute('data-app'));
        // Prefer current href so apk-links.js cache-busting (?v=tag) is preserved.
        var original = link.href || link.getAttribute('data-apk') || '';
        if (!configured(COUNTER_API)) return; // normal download
        if (link.getAttribute('data-counting') === '1') return;
        e.preventDefault();
        link.setAttribute('data-counting', '1');
        var tkn = token();
        var target = COUNTER_API.replace(/\/$/, '') + '/d/' + encodeURIComponent(appId) +
          '?to=' + encodeURIComponent(original) +
          (tkn ? '&tkn=' + encodeURIComponent(tkn) : '');
        setTimeout(function () { link.removeAttribute('data-counting'); }, 4000);
        window.location.href = target;
      }, { passive: false });
    }
  }

  function renderCounts(data) {
    var apps = (data && data.apps) || {};
    var total = 0;
    for (var i = 0; i < APPS.length; i++) {
      var id = APPS[i];
      var c = apps[id];
      var starts = c && typeof c === 'object' ? Number(c.starts) : Number(c);
      if (!isFinite(starts) || starts < 0) starts = 0;
      total += starts;
      var els = document.querySelectorAll('[data-download-count="' + id + '"]');
      for (var j = 0; j < els.length; j++) els[j].textContent = fmt(starts);
    }
    var totalEls = document.querySelectorAll('[data-download-total]');
    for (var k = 0; k < totalEls.length; k++) totalEls[k].textContent = fmt(data && typeof data.total === 'number' ? data.total : total);
  }

  function renderUnavailable() {
    var els = document.querySelectorAll('[data-download-count],[data-download-total]');
    for (var i = 0; i < els.length; i++) if (!els[i].textContent) els[i].textContent = '—';
  }

  async function loadCounts() {
    if (!configured(COUNTER_API)) { renderUnavailable(); return; }
    var settled = false;
    var timer = setTimeout(function () { if (!settled) renderUnavailable(); }, 8000);
    try {
      var res = await fetch(COUNTER_API.replace(/\/$/, '') + '/counts', { headers: { 'Accept': 'application/json' }, cache: 'no-store' });
      if (!res.ok) throw new Error('bad status');
      var data = await res.json();
      renderCounts(data);
    } catch (e) {
      renderUnavailable();
    } finally {
      settled = true;
      clearTimeout(timer);
    }
  }

  function init() {
    markLinks();
    loadCounts();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) loadCounts(); });
    document.addEventListener('tavakkol:lang', function () { loadCounts(); });
    document.addEventListener('elyasyy:lang', function () { loadCounts(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.ELYASYY_DOWNLOAD_STATS = { loadCounts: loadCounts, APPS: APPS };
})();
