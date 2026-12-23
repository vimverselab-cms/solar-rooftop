/* ui.js: shared behaviour for every page (theme toggle, overlays, toasts, forms, WhatsApp handoff).
   Business settings live in config.js. You should not need to edit this file to rebrand the theme. */
'use strict';
window.UI = (function () {
  const $ = (s, root) => (root || document).querySelector(s);
  const $$ = (s, root) => Array.from((root || document).querySelectorAll(s));
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Bangladeshi grouping: 1,25,000 */
  const money = (n) => CONFIG.currency + Math.round(Number(n) || 0).toLocaleString('en-IN');
  const param = (name) => new URLSearchParams(location.search).get(name) || '';
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(+n) ? +n : lo));

  /* ---------- storage: every read and write is guarded ---------- */
  const store = {
    get(key, fallback) { try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; } },
    del(key) { try { localStorage.removeItem(key); } catch (e) { /* storage blocked */ } }
  };

  /* ---------- dates (local calendar days, never UTC) ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const fromIso = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const niceDate = (s) => { const d = typeof s === 'string' ? fromIso(s) : s; return d ? d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : ''; };
  const ref = () => {
    const d = new Date(), abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let tail = ''; for (let i = 0; i < 4; i++) tail += abc[Math.floor(Math.random() * abc.length)];
    return CONFIG.refPrefix + '-' + pad(d.getFullYear() % 100) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + tail;
  };

  const icons = () => { if (window.lucide) window.lucide.createIcons(); };
  const icon = (name) => '<i data-lucide="' + name + '" aria-hidden="true"></i>';
  /* A photo that falls back to a local drawing when the CDN is unreachable. */
  const pic = (id, w, h) => /^\d+$/.test(String(id))
    ? 'https://images.pexels.com/photos/' + id + '/pexels-photo-' + id + '.jpeg?auto=compress&cs=tinysrgb&w=' + w + '&h=' + h + '&fit=crop'
    : /^photo-/.test(id) ? 'https://images.unsplash.com/' + id + '?w=' + w + '&h=' + h + '&q=80&auto=format&fit=crop' : id;
  const img = (id, alt, w, h, cls) => '<img src="' + esc(pic(id, w, h)) + '" alt="' + esc(alt) + '" width="' + w + '" height="' + h + '" loading="lazy" decoding="async"' + (cls ? ' class="' + cls + '"' : '') + ' data-photo>';
  const FALLBACK = '/assets/img/fallback.svg';
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && !t.dataset.failed) { t.dataset.failed = '1'; t.removeAttribute('srcset'); t.src = FALLBACK; }
  }, true);

  /* ---------- toasts ---------- */
  function toast(text, name) {
    let box = $('#toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.append(box); }
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = icon(name || 'check') + '<span>' + esc(text) + '</span>';
    box.append(t); icons();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 3200);
  }

  /* ---------- overlays: one scrim, focus trap, Esc closes the top one ---------- */
  const stack = [];
  const focusables = (el) => $$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])', el).filter((x) => x.offsetParent !== null);
  function open(id) {
    const el = document.getElementById(id); if (!el || stack.some((s) => s.el === el)) return;
    stack.push({ el, back: document.activeElement });
    el.hidden = false; el.setAttribute('aria-hidden', 'false'); void el.offsetWidth; el.classList.add('open');
    document.documentElement.classList.add('locked'); $('#scrim').classList.add('open');
    $$('[data-open="' + id + '"]').forEach((b) => b.setAttribute('aria-expanded', 'true'));
    const first = focusables(el)[0]; if (first) first.focus({ preventScroll: true });
  }
  function close() {
    const top = stack.pop(); if (!top) return;
    top.el.classList.remove('open'); top.el.setAttribute('aria-hidden', 'true');
    $$('[data-open="' + top.el.id + '"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    setTimeout(() => { if (!stack.some((s) => s.el === top.el)) top.el.hidden = true; }, reduced() ? 0 : 320);
    if (!stack.length) { document.documentElement.classList.remove('locked'); $('#scrim').classList.remove('open'); }
    if (top.back && top.back.isConnected) top.back.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', (e) => {
    if (!stack.length) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables(stack[stack.length - 1].el); if (!f.length) return;
    const a = document.activeElement;
    if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  /* ---------- theme ---------- */
  function setTheme(dark, save) {
    const h = document.documentElement;
    h.classList.toggle('dark', dark); h.style.colorScheme = dark ? 'dark' : 'light';
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = getComputedStyle(h).getPropertyValue('--bg').trim();
    $$('[data-theme-toggle]').forEach((b) => { b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme'); b.setAttribute('aria-pressed', String(dark)); });
    if (save) store.set(CONFIG.storageKeys.theme, dark ? 'dark' : 'light');
  }

  /* ---------- WhatsApp ---------- */
  const waLink = (text) => 'https://wa.me/' + CONFIG.whatsappNumber + (text ? '?text=' + encodeURIComponent(text) : '');
  const LIMIT = 1800;
  /* build(n) returns the message with the first n list items. Items are dropped until the encoded text fits. */
  function fit(build, count) {
    let text = '';
    for (let n = count || 0; n >= 0; n--) { text = build(n); if (encodeURIComponent(text).length <= LIMIT) return text; }
    let chars = Array.from(text);
    while (encodeURIComponent(chars.join('') + '…').length > LIMIT) chars = chars.slice(0, -10);
    return chars.join('') + '…';
  }
  const lines = (...l) => l.filter((x) => x !== null && x !== undefined && x !== false).join('\n').replace(/\n{3,}/g, '\n\n');
  const fields = (...f) => { const kept = f.filter((x) => x[1] !== '' && x[1] != null).map((x) => x[0] + (/[A-Za-z]$/.test(x[0]) ? ': ' : ' ') + x[1]); return kept.length ? kept.join(' · ') : null; };
  function send(text, record) {
    const link = waLink(text), key = CONFIG.storageKeys.history;
    store.set(key, [Object.assign({ at: new Date().toISOString() }, record)].concat(store.get(key, []) || []).slice(0, 20));
    const w = window.open(link, '_blank'); if (w) w.opener = null;
    return link;
  }
  function success(el, o) {
    el.innerHTML = '<div class="success" tabindex="-1"><svg class="tick" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="M19 33l9 9 18-20"/></svg>' +
      '<h2>' + esc(o.title) + '</h2><p>' + esc(o.text) + '</p><p class="ref"><span>Reference</span> <strong>' + esc(o.ref) + '</strong> <button type="button" class="btn btn-ghost btn-sm" data-copy="' + esc(o.ref) + '">' + icon('copy') + ' Copy</button></p>' +
      (o.extra || '') + '<div class="btn-row"><a class="btn btn-primary" target="_blank" rel="noopener" href="' + esc(o.link) + '">' + icon('message-circle') + ' Open WhatsApp again</a>' + (o.actions || '') + '</div></div>';
    icons(); const s = $('.success', el); s.focus({ preventScroll: true }); s.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast('Copied'); }
    catch (e) {
      const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (x) { ok = false; }
      a.remove(); toast(ok ? 'Copied' : 'Copy did not work. Select the text instead.', ok ? 'check' : 'circle-alert');
    }
  }

  /* ---------- forms ---------- */
  const phoneOk = (v) => /^01[3-9]\d{8}$/.test(String(v || '').replace(/[\s-]/g, '').replace(/^\+?88/, ''));
  const cleanPhone = (v) => String(v || '').replace(/[\s-]/g, '').replace(/^\+?88/, '');
  /* errors: [[fieldId, message]]. Shows one box, marks the fields and returns true when there are none. */
  function report(box, errors) {
    $$('[aria-invalid="true"]').forEach((x) => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); });
    if (!errors.length) { box.hidden = true; box.innerHTML = ''; return true; }
    box.innerHTML = '<strong>Please check ' + (errors.length === 1 ? 'one thing' : errors.length + ' things') + '</strong><ul>' + errors.map((e) => '<li><a href="#' + esc(e[0]) + '" data-focus="' + esc(e[0]) + '">' + esc(e[1]) + '</a></li>').join('') + '</ul>';
    box.hidden = false; box.setAttribute('role', 'alert');
    errors.forEach((e) => { const f = document.getElementById(e[0]); if (f) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', box.id); } });
    box.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
    return false;
  }
  const values = (form) => { const o = {}; Array.from(form.elements).forEach((f) => { if (!f.name) return; if (f.type === 'checkbox') o[f.name] = f.checked; else if (f.type === 'radio') { if (f.checked) o[f.name] = f.value; } else o[f.name] = f.value.trim(); }); return o; };
  const fill = (form, data) => Object.entries(data || {}).forEach(([k, v]) => { const f = form.elements[k]; if (!f) return; if (f.type === 'checkbox') f.checked = !!v; else if (typeof v === 'string') f.value = v; });
  const DISTRICTS = 'Bagerhat,Bandarban,Barguna,Barishal,Bhola,Bogura,Brahmanbaria,Chandpur,Chapainawabganj,Chattogram,Chuadanga,Cox\'s Bazar,Cumilla,Dhaka,Dinajpur,Faridpur,Feni,Gaibandha,Gazipur,Gopalganj,Habiganj,Jamalpur,Jashore,Jhalokathi,Jhenaidah,Joypurhat,Khagrachhari,Khulna,Kishoreganj,Kurigram,Kushtia,Lakshmipur,Lalmonirhat,Madaripur,Magura,Manikganj,Meherpur,Moulvibazar,Munshiganj,Mymensingh,Naogaon,Narail,Narayanganj,Narsingdi,Natore,Netrokona,Nilphamari,Noakhali,Pabna,Panchagarh,Patuakhali,Pirojpur,Rajbari,Rajshahi,Rangamati,Rangpur,Satkhira,Shariatpur,Sherpur,Sirajganj,Sunamganj,Sylhet,Tangail,Thakurgaon'.split(',');

  /* ---------- calendar file ---------- */
  function ics(o) {
    const f = (d) => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
    const t = (s) => String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Theme//Booking//EN', 'BEGIN:VEVENT', 'UID:' + o.id + '@theme', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART;TZID=Asia/Dhaka:' + f(o.start), 'DTEND;TZID=Asia/Dhaka:' + f(o.end), 'SUMMARY:' + t(o.title), 'DESCRIPTION:' + t(o.text || ''), 'LOCATION:' + t(o.place || ''), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = o.id + '.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  function count(el) {
    const to = Number(el.dataset.count), dp = Number(el.dataset.dp || 0), show = (v) => { el.textContent = v.toLocaleString('en-IN', { minimumFractionDigits: dp, maximumFractionDigits: dp }) + (el.dataset.suffix || ''); };
    if (reduced()) return show(to);
    const t0 = performance.now(); (function step(t) { const p = clamp((t - t0) / 1200, 0, 1); show(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
  }
  /* Reveal only hides content that is still below the fold, and only when it can bring it back. */
  function reveal() {
    if (!('IntersectionObserver' in window)) { $$('[data-count]').forEach(count); return; }
    const io = new IntersectionObserver((list) => list.forEach((x) => { if (!x.isIntersecting) return; io.unobserve(x.target); if (x.target.dataset.count) count(x.target); else x.target.classList.remove('wait'); }), { rootMargin: '0px 0px -8% 0px' });
    $$('[data-count]').forEach((el) => io.observe(el));
    if (!reduced()) $$('[data-reveal]').forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); io.observe(el); } });
  }
  function tabs(root) {
    const list = $$('[role="tab"]', root), show = (id, focus) => {
      const tab = list.find((t) => t.dataset.tab === id) || list[0];
      list.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; const p = document.getElementById('tab-' + t.dataset.tab); if (p) p.hidden = !on; });
      if (focus) tab.focus(); return tab.dataset.tab;
    };
    list.forEach((t, i) => {
      t.setAttribute('aria-controls', 'tab-' + t.dataset.tab);
      t.addEventListener('click', () => { show(t.dataset.tab); if (root.dataset.tabs === 'hash') history.replaceState(null, '', '#' + t.dataset.tab); });
      t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); list[(i + d + list.length) % list.length].click(); list[(i + d + list.length) % list.length].focus(); } });
    });
    const go = () => { const h = location.hash.slice(1); show(root.dataset.tabs === 'hash' ? h : ''); };
    go(); if (root.dataset.tabs === 'hash') addEventListener('hashchange', () => { go(); scrollTo(0, 0); });
  }

  function start() {
    const c = CONFIG.contact;
    const text = { brand: CONFIG.brandName, tagline: CONFIG.tagline, address: c.address, hours: c.hours, phone: c.phone, email: c.email, year: new Date().getFullYear() };
    $$('[data-cfg]').forEach((el) => { const v = text[el.dataset.cfg]; if (v !== undefined) el.textContent = v; });
    $$('[data-wa]').forEach((a) => { a.href = waLink(a.dataset.wa || CONFIG.whatsappHello); a.target = '_blank'; a.rel = 'noopener'; });
    $$('[data-tel]').forEach((a) => { a.href = 'tel:' + c.phone; });
    $$('[data-mail]').forEach((a) => { a.href = 'mailto:' + c.email; });
    setTheme(document.documentElement.classList.contains('dark'), false);
    $$('[data-tabs]').forEach(tabs);
    const page = document.body.dataset.page; $$('[data-nav="' + page + '"]').forEach((a) => a.setAttribute('aria-current', 'page'));
    const head = $('.site-head'), top = $('.to-top');
    const onScroll = () => { if (head) head.classList.toggle('stuck', scrollY > 12); if (top) top.classList.toggle('show', scrollY > 900); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    if ($('.action-bar')) document.body.classList.add('has-bar');
    const tip = $('.wa-tip'), seen = CONFIG.storageKeys.tip;
    if (tip && !store.get(seen, false)) setTimeout(() => { tip.classList.add('show'); store.set(seen, true); setTimeout(() => tip.classList.remove('show'), 6000); }, 4000);
    icons(); reveal();
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open],[data-close],[data-theme-toggle],[data-copy],[data-focus],.to-top,#scrim'); if (!t) return;
    if (t.id === 'scrim' || t.matches('[data-close]')) { while (stack.length && t.matches('a')) close(); close(); }
    else if (t.dataset.open) { e.preventDefault(); open(t.dataset.open); }
    else if (t.matches('[data-theme-toggle]')) setTheme(!document.documentElement.classList.contains('dark'), true);
    else if (t.dataset.copy !== undefined) copy(t.dataset.copy);
    else if (t.dataset.focus) { e.preventDefault(); const f = document.getElementById(t.dataset.focus); if (f) f.focus(); }
    else if (t.matches('.to-top')) scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
  });
  document.addEventListener('DOMContentLoaded', start);

  return { $, $$, esc, reduced, money, param, clamp, store, pad, iso, fromIso, addDays, niceDate, ref, icons, icon, pic, img, toast, open, close, waLink, fit, lines, fields, send, success, copy, phoneOk, cleanPhone, report, values, fill, DISTRICTS, ics };
})();
