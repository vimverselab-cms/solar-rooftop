/* survey.js: the rooftop survey form, its live summary and the WhatsApp message. */
'use strict';
(function () {
  const { $, esc } = UI, form = $('#survey-form'), K = CONFIG.storageKeys, F = Calc.fmt, KEEP = ['name', 'phone', 'district', 'place']; let done = false;
  const opt = (v, t) => '<option value="' + esc(v) + '">' + esc(t) + '</option>';
  $('#district').insertAdjacentHTML('beforeend', UI.DISTRICTS.map((d) => opt(d, d)).join(''));
  $('#roof').insertAdjacentHTML('beforeend', CONFIG.roofTypes.map((r) => opt(r.id, r.label)).join(''));
  $('#system').insertAdjacentHTML('beforeend', SYSTEMS.map((s) => opt(s.id, s.name + ', ' + s.kw + ' kW')).join(''));
  const range = Calc.dates(); $('#visit').min = range.min; $('#visit').max = range.max;
  /* Saved contact details, then the last calculation, then the system in the link. */
  const mine = UI.store.get(K.survey, null), safe = {};
  if (mine && typeof mine === 'object') { KEEP.forEach((k) => { if (typeof mine[k] === 'string') safe[k] = mine[k].slice(0, 80); }); if (safe.name) safe.keep = true; }
  UI.fill(form, safe);
  const last = Calc.load();
  if (last && Calc.estimate(last).ok) { UI.fill(form, { bill: last.bill, area: last.area, roof: last.roof }); if (last.backup) $('#backup').value = 'Yes, for a few circuits'; $('#carried').hidden = false; }
  const picked = SYSTEMS.find((s) => s.id === UI.param('system')); if (picked) { $('#system').value = picked.id; if (picked.battery) $('#backup').value = 'Yes, for a few circuits'; }

  const guess = (v) => Calc.estimate({ mode: Calc.parse(v.bill) === null ? 'roof' : 'bill', bill: v.bill, area: v.area, roof: v.roof, backup: /^Yes/.test(v.backup) });
  function summary() {
    if (done) return; const v = UI.values(form), r = guess(v), x = r.value, s = SYSTEMS.find((y) => y.id === v.system);
    const rows = [['Place', [v.place, v.district].filter(Boolean).join(', ')], ['Roof', v.roof ? Calc.roof(v.roof).label : ''], ['Open area', v.area ? v.area + ' sq ft' : ''], ['Height', v.height], ['Monthly bill', v.bill ? CONFIG.currency + v.bill : ''], ['Backup', v.backup], ['Start', v.timeline], ['System asked about', s ? s.name : ''], ['Visit', v.visit ? UI.niceDate(v.visit) + (v.window ? ', ' + v.window.toLowerCase() : '') : '']].filter((y) => y[1]);
    $('#sum').innerHTML = rows.length ? rows.map((y) => '<div><dt>' + y[0] + '</dt><dd>' + esc(y[1]) + '</dd></div>').join('') : '<div><dd class="muted">Your answers appear here as you type.</dd></div>';
    $('#sum-est').innerHTML = r.ok ? '<p class="sum-kw"><b>' + x.kw + '</b> kW suggested</p><p>About ' + F(x.panels) + ' panels and ' + F(x.units) + ' units a month. Payback around ' + x.payback + ' years.</p>' : '<p>' + (r.empty ? 'Add your bill or open roof area to see a suggested size.' : esc(r.message)) + '</p>';
    const away = v.district && !CONFIG.survey.districts.includes(v.district); $('#away').hidden = !away;
  }
  form.addEventListener('input', summary); form.addEventListener('change', summary); summary();

  form.addEventListener('submit', (e) => {
    e.preventDefault(); if (done) return; const v = UI.values(form), err = [], bill = Calc.parse(v.bill), area = Calc.parse(v.area), r = guess(v), day = Calc.dateProblem(v.visit);
    if (!v.district) err.push(['district', 'Choose your district']);
    if (v.place.length < 2) err.push(['place', 'Enter your area or thana']);
    if (!v.roof) err.push(['roof', 'Choose a roof type']);
    if (bill === null && area === null) err.push(['bill', 'Enter your monthly bill or your open roof area']);
    else if (!r.ok) err.push([r.field, r.message]);
    if (!v.backup) err.push(['backup', 'Tell us if you need backup']);
    if (day) err.push(['visit', day]); else if (document.getElementById('visit').validity.badInput) err.push(['visit', 'Choose a valid date']);
    if (v.name.length < 2) err.push(['name', 'Enter your name']);
    if (!UI.phoneOk(v.phone)) err.push(['phone', 'Enter an 11 digit mobile number that starts with 01']);
    if (!v.consent) err.push(['consent', 'Allow us to contact you about this survey']);
    if (!UI.report($('#errors'), err)) return;
    if (v.keep) UI.store.set(K.survey, Object.fromEntries(KEEP.map((k) => [k, v[k]]))); else UI.store.del(K.survey);
    const x = r.value, id = UI.ref(), L = UI.fields, s = SYSTEMS.find((y) => y.id === v.system);
    const text = UI.fit(() => UI.lines('☀️ ROOFTOP SURVEY REQUEST — Ref: ' + id,
      L(['👤 Name', v.name], ['📞', UI.cleanPhone(v.phone)], ['📍 District/Area', v.district + ', ' + v.place]),
      L(['🏠 Roof', Calc.roof(v.roof).label], ['Shadow-free area', area === null ? '' : F(area) + ' sq ft'], ['Height', v.height]),
      L(['🔌 Suggested system', x.kw + ' kW' + (bill === null ? '' : ' (bill ' + UI.money(bill) + '/month)')], ['Asked about', s ? s.name : '']),
      L(['🔋 Backup needed', v.backup], ['🗓️ Preferred visit', v.visit ? UI.niceDate(v.visit) + (v.window ? ', ' + v.window : '') : v.window], ['Start', v.timeline]),
      '🧮 Estimate shown: ' + F(x.units) + ' units/month · payback ~' + x.payback + ' yrs', L(['📝 Note', v.note])));
    done = true; const link = UI.send(text, { ref: id, kw: x.kw });
    UI.success($('#survey-view'), { title: 'Your survey request is ready to send', text: 'Press send in WhatsApp. The visit is booked only when we reply with a day and time.', ref: id, link: link, extra: v.keep ? '<p class="hint" style="margin-top:12px">Your name, number and area are saved in this browser for next time.</p>' : '', actions: '<a class="btn btn-ghost" href="/">Back to home</a>' });
  });
  $('#forget').addEventListener('click', () => { UI.store.del(K.survey); KEEP.forEach((k) => { form.elements[k].value = ''; }); form.elements.keep.checked = false; summary(); UI.toast('Saved details cleared'); });
})();
