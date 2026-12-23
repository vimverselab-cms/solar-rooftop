/* app.js: landing page. Calculator, hero preview, system filters, projects and areas. */
'use strict';
(function () {
  const { $, $$, esc, money, icon } = UI, C = CONFIG.calculator, F = Calc.fmt;
  /* ---------- calculator state ---------- */
  const el = { bill: $('#c-bill'), area: $('#c-area'), roof: $('#c-roof'), backup: $('#c-backup'), range: $('#c-range'), hero: $('#h-bill') };
  el.roof.innerHTML = CONFIG.roofTypes.map((r) => '<option value="' + r.id + '">' + esc(r.label) + '</option>').join('');
  const fromLink = UI.param('bill'), saved = Calc.load(), state = saved || { mode: 'bill', bill: '', area: '', roof: CONFIG.roofTypes[0].id, backup: false };
  if (fromLink) { state.mode = 'bill'; state.bill = fromLink.slice(0, 12); } else if (!saved) state.bill = String(C.defaultBill);
  if (UI.param('backup') === '1') state.backup = true;

  /* Numbers roll to the new value. Screen readers get one short sentence instead (see #c-live). */
  const shown = new WeakMap();
  function roll(node, to, dp, pre) {
    const from = shown.has(node) ? shown.get(node).to : 0, put = (v) => { node.textContent = (pre || '') + v.toLocaleString('en-IN', { minimumFractionDigits: dp || 0, maximumFractionDigits: dp || 0 }); };
    const run = { to }; shown.set(node, run);
    if (UI.reduced() || from === to) return put(to);
    const t0 = performance.now(); (function tick(t) { if (shown.get(node) !== run) return; const p = UI.clamp((t - t0) / 500, 0, 1); put(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); })(t0);
  }
  let timer;
  const say = (t) => { clearTimeout(timer); timer = setTimeout(() => { $('#c-live').textContent = t; }, 700); };

  function drawRoof(count) {
    const max = 48, n = Math.min(count, max), box = $('#c-roofview');
    while (box.children.length > n) box.lastChild.remove();
    while (box.children.length < n) box.append(document.createElement('i'));
    $('#c-more').textContent = count > max ? 'Showing ' + max + ' of ' + F(count) + ' panels' : F(count) + (count === 1 ? ' panel' : ' panels') + ' of ' + C.panelWatt + ' W';
  }
  function render() {
    const r = Calc.estimate(state), v = r.value, roofMode = state.mode === 'roof';
    $$('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)));
    $('#bill-tag').hidden = !roofMode; $('#area-tag').hidden = roofMode; $('#c-fields').classList.toggle('flip', roofMode);
    ['bill', 'area'].forEach((k) => { const bad = !r.ok && !r.empty && r.field === k; if (bad) { el[k].setAttribute('aria-invalid', 'true'); el[k].setAttribute('aria-describedby', 'c-error'); } else { el[k].removeAttribute('aria-invalid'); el[k].removeAttribute('aria-describedby'); } });
    const err = $('#c-error'); err.hidden = r.ok || !!r.empty; err.textContent = r.ok ? '' : r.message;
    $('#c-out').classList.toggle('off', !r.ok); $('#c-figs').hidden = !r.ok; $('#c-wait').hidden = r.ok;
    if (!r.ok) {
      $('#c-wait').textContent = r.message; $('#c-kw').textContent = '–'; $('#c-arc').style.setProperty('--p', 0); $('#c-off').textContent = '–'; $('#c-offnote').textContent = 'of your monthly bill'; drawRoof(0); $('#c-more').textContent = 'Your panels will appear here';
      $('#h-chip').innerHTML = icon('info') + '<span>' + esc(r.message) + '</span>'; $('#h-badge').hidden = true; $('#c-steps').innerHTML = ''; $('#c-notes').innerHTML = ''; say(r.message);
    } else {
      roll($('#c-kw'), v.kw, v.kw % 1 ? 1 : 0); drawRoof(v.panels);
      const off = v.offset === null ? 0 : v.offset; $('#c-arc').style.setProperty('--p', off);
      $('#c-off').textContent = v.offset === null ? '–' : off + '%'; $('#c-offnote').textContent = v.offset === null ? 'add your bill to see the share' : 'of your monthly bill';
      roll($('#c-units'), v.units); roll($('#c-saving'), v.saving, 0, CONFIG.currency); roll($('#c-need'), v.area); roll($('#c-pay'), v.payback, 1); roll($('#c-co2'), v.co2, 1);
      $('#c-steps').innerHTML = r.breakdown.map((x) => '<li>' + esc(x) + '</li>').join(''); $('#c-notes').innerHTML = r.notes.map((x) => '<li>' + icon('info') + '<span>' + esc(x) + '</span></li>').join('');
      $('#h-chip').innerHTML = icon('sun') + '<span>Suggested size <strong>' + v.kw + ' kW</strong>, about ' + F(v.panels) + ' panels</span>'; $('#h-badge').hidden = false; roll($('#h-units'), v.units);
      say('Estimate: ' + v.kw + ' kilowatts, ' + v.panels + ' panels, about ' + v.units + ' units a month' + (v.offset === null ? '' : ', ' + v.offset + ' percent of your bill') + ', payback around ' + v.payback + ' years.');
    }
    Calc.save(state); UI.icons();
  }
  function sync(skip) {
    if (skip !== el.bill) el.bill.value = state.bill; if (skip !== el.hero) el.hero.value = state.bill; el.area.value = skip === el.area ? el.area.value : state.area;
    el.roof.value = state.roof; el.backup.checked = state.backup; const n = Calc.parse(state.bill); if (skip !== el.range) el.range.value = Number.isFinite(n) && n !== null ? n : 0;
  }
  [el.bill, el.hero, el.range].forEach((x) => x.addEventListener('input', () => { state.bill = x.value; if (x === el.hero) state.mode = 'bill'; sync(x); render(); }));
  el.area.addEventListener('input', () => { state.area = el.area.value; render(); });
  el.roof.addEventListener('change', () => { state.roof = el.roof.value; render(); });
  el.backup.addEventListener('change', () => { state.backup = el.backup.checked; render(); });
  $('#hero-form').addEventListener('submit', (e) => { e.preventDefault(); $('#calculator').scrollIntoView({ behavior: UI.reduced() ? 'auto' : 'smooth' }); $('#c-bill').focus({ preventScroll: true }); });
  const as = (id, t) => { $(id).textContent = t; };
  as('#a-rate', CONFIG.currency + CONFIG.tariff.perUnit); as('#a-sun', CONFIG.tariff.sunHoursPerDay); as('#a-loss', Math.round(CONFIG.tariff.systemLoss * 100) + '%'); as('#a-cost', money(C.costPerKw.grid)); as('#a-costb', money(C.costPerKw.backup)); as('#a-date', CONFIG.tariff.updated);
  sync(); render();

  /* ---------- systems ---------- */
  const f = { segment: '', type: '', backup: '' }, valid = { segment: Object.keys(SEGMENTS), type: Object.keys(TYPES), backup: ['yes', 'no'] };
  Object.keys(f).forEach((k) => { if (valid[k].includes(UI.param(k))) f[k] = UI.param(k); });
  function card(s) {
    return '<article class="sys"><div class="sys-dia">' + Diagram.system(s) + '</div><div class="sys-body"><p class="sys-kw"><b>' + s.kw + '</b> kW <span class="tag">' + TYPES[s.type] + '</span></p><h3><a href="/system?id=' + s.id + '">' + esc(s.name) + '</a></h3><p class="muted">' + esc(s.summary) + '</p>' +
      '<dl><div><dt>Panels</dt><dd>' + Calc.panels(s.kw) + '</dd></div><div><dt>Inverter</dt><dd>' + esc(s.inverter) + '</dd></div><div><dt>Battery</dt><dd>' + esc(s.battery || 'None') + '</dd></div></dl>' +
      '<details><summary>What is included</summary><ul>' + s.includes.map((x) => '<li>' + icon('check') + '<span>' + esc(x) + '</span></li>').join('') + '</ul></details><p class="sys-price"><strong>' + money(s.priceFrom) + '</strong> to ' + money(s.priceTo) + '</p></div></article>';
  }
  function list(save) {
    const l = SYSTEMS.filter((s) => (!f.segment || s.segment === f.segment) && (!f.type || s.type === f.type) && (!f.backup || (f.backup === 'yes') === s.backup)), any = Object.values(f).some(Boolean);
    $('#sys-count').textContent = l.length === 1 ? '1 sample system' : l.length + ' sample systems';
    $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(f[b.dataset.filter] === b.dataset.value))); $('.filters [data-reset]').hidden = !any;
    $('#sys-list').innerHTML = l.length ? l.map(card).join('') + '<aside class="sys-ask"><h3>Between two sizes?</h3><p>Your roof decides more than a web page can. We measure it, check the shade and tell you which one fits.</p><a class="btn btn-primary" href="/survey">Book a free survey</a></aside>'
      : '<div class="empty">' + icon('cloud-sun') + '<h3>No sample system has that mix</h3><p>We may still be able to design one. Clear the filters, or tell us what you need in a survey request.</p><div class="btn-row"><button type="button" class="btn btn-primary" data-reset>Clear filters</button><a class="btn btn-ghost" href="/survey">Book a survey</a></div></div>';
    if (save) { const p = new URLSearchParams(); Object.entries(f).forEach(([k, v]) => v && p.set(k, v)); history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash); }
    UI.icons();
  }
  document.addEventListener('click', (e) => {
    const m = e.target.closest('[data-mode]'), b = e.target.closest('[data-filter]'), r = e.target.closest('[data-reset]'), z = e.target.closest('[data-size]');
    if (m) { state.mode = m.dataset.mode; render(); }
    if (z) { state.bill = z.dataset.size; state.mode = 'bill'; sync(); render(); }
    if (b) { const k = b.dataset.filter; f[k] = f[k] === b.dataset.value ? '' : b.dataset.value; list(true); }
    if (r) { Object.keys(f).forEach((k) => { f[k] = ''; }); list(true); $('[data-filter]').focus(); }
  });
  list(false);

  $('#projects-list').innerHTML = PROJECTS.map((p) => '<figure class="proj">' + UI.img(p.image, p.alt, 960, 640) + '<figcaption><p class="proj-kw"><b>' + p.kw + '</b> kW</p><div><h3>' + esc(p.title) + '</h3><p class="muted">' + esc(p.location) + '. ' + esc(p.note) + '</p></div><p class="proj-save"><strong>' + money(p.monthlySaving) + '</strong><span>estimated a month</span></p></figcaption></figure>').join('');
  $('#areas-list').innerHTML = AREAS.map((a) => '<li>' + esc(a) + '</li>').join('');
  UI.icons();
})();
