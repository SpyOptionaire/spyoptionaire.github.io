/* SpyOptionaire site-wide: menu, feedback box, visit counts.
   Visit counts store the page, the time, the referring site's name (or the ?s= tag of a bio link), a random ID kept in this browser,
   first visit yes/no, new session yes/no and phone/tablet/desktop. No cookies, no name, no email, no IP. */
(function () {
  var CFG = window.SITE_CFG || {};
  var ON_SITE = /(^|\.)spyoptionaire\.github\.io$/.test(location.hostname);

  /* ---------- menu (phones) ---------- */
  var b = document.querySelector('.menu-btn'), s = document.getElementById('side');
  if (b && s) {
    var set = function (o) { s.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); b.textContent = o ? 'Close' : 'Menu'; };
    b.addEventListener('click', function () { set(!s.classList.contains('open')); });
    s.addEventListener('click', function (e) { if (e.target.tagName === 'A') set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  function rest(table, row) {
    if (!CFG.url || !CFG.key) return Promise.reject(new Error('not set up'));
    return fetch(CFG.url.replace(/\/$/, '') + '/rest/v1/' + table, {
      method: 'POST', keepalive: true,
      headers: { apikey: CFG.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row)
    }).then(function (r) { if (!r.ok) return r.text().then(function (t) { throw new Error(t || r.status); }); });
  }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- visit count ---------- */
  (function () {
    if (!ON_SITE || store('so_nocount') === '1' || navigator.webdriver) return;
    var vid = store('so_vid'), first = false, now = Date.now();
    if (!vid) { vid = 'v' + now.toString(36) + Math.random().toString(36).slice(2, 10); store('so_vid', vid); first = true; }
    var last = +(store('so_last') || 0); store('so_last', String(now));
    var ref = null;
    try { if (document.referrer) { var h = new URL(document.referrer).hostname.replace(/^www\./, ''); if (h && h !== location.hostname) ref = h.slice(0, 200); } } catch (e) {}
    var q = new URLSearchParams(location.search), tag = (q.get('s') || '').toLowerCase();
    /* bio-link tags (?s=ig etc.): apps like Instagram and TikTok often send no referrer, so the tag wins over it */
    var TAGS = { ig: 'instagram', tt: 'tiktok', yt: 'youtube', x: 'x', st: 'stocktwits', th: 'threads', ss: 'substack', rd: 'reddit', dc: 'discord', wp: 'whop' };
    if (TAGS[tag]) ref = TAGS[tag];
    else if (!ref && q.get('utm_source')) ref = q.get('utm_source').slice(0, 200);
    if (q.has('s')) { try { q.delete('s'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch (e) {} }
    var w = Math.min(screen.width || 9999, window.innerWidth || 9999);
    rest('site_visits', { path: (location.pathname || '/').slice(0, 300), ref: ref, vid: vid, first_visit: first, new_session: first || now - last > 30 * 60 * 1000,
      device: w < 700 ? 'phone' : (w < 1100 && 'ontouchstart' in window ? 'tablet' : 'desktop') }).catch(function () {});
  })();

  /* ---------- feedback box ---------- */
  var dlg = document.getElementById('fbdlg');
  if (!dlg) return;
  var form = dlg.querySelector('form'), msg = dlg.querySelector('.fbmsg');
  function open() { msg.textContent = ''; msg.className = 'fbmsg'; form.hidden = false; if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); setTimeout(function () { form.elements.message.focus(); }, 30); }
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  Array.prototype.forEach.call(document.querySelectorAll('.fb-open'), function (x) { x.addEventListener('click', function (e) { e.preventDefault(); open(); }); });
  dlg.querySelector('.fbclose').addEventListener('click', close);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var m = form.elements.message.value.trim();
    if (form.elements.website.value) { close(); return; }   // bots fill the hidden field
    if (!m) { msg.textContent = 'Type your feedback first.'; msg.className = 'fbmsg err'; return; }
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    rest('site_feedback', { kind: form.elements.kind.value, message: m.slice(0, 4000), email: form.elements.email.value.trim().slice(0, 200) || null, page: location.pathname.slice(0, 300) })
      .then(function () { form.reset(); form.hidden = true; msg.textContent = 'Thank you, got it. DaddyDersch reads every one.'; msg.className = 'fbmsg ok'; setTimeout(close, 2500); })
      .catch(function () { msg.textContent = 'That did not go through. You can post it in the Discord instead.'; msg.className = 'fbmsg err'; })
      .then(function () { btn.disabled = false; });
  });
})();
