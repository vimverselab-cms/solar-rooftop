/* calc.js: every solar calculation and the survey date rule. Pure functions, so results can be checked by hand.
   Calc.estimate() returns { ok, value, breakdown, notes } or { ok: false, field, message }. */
'use strict';
window.Calc = (function () {
  const T = CONFIG.tariff, C = CONFIG.calculator;
  const fmt = (n, dp) => Number(n).toLocaleString('en-IN', { maximumFractionDigits: dp || 0 });
  const taka = (n) => CONFIG.currency + fmt(Math.round(n));
  /* Accepts "5,000", "৳5000" and Bangla digits. Returns null for blank and NaN for text. */
  function parse(v) {
    const s = String(v == null ? '' : v).replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[,\s৳]/g, '');
    if (s === '') return null;
    return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  }
  const unitsPerKw = () => T.sunHoursPerDay * 30 * (1 - T.systemLoss);
  const units = (kw) => kw * unitsPerKw();
  const panels = (kw) => Math.ceil(kw * 1000 / C.panelWatt - 1e-9);
  const roof = (id) => CONFIG.roofTypes.find((r) => r.id === id) || CONFIG.roofTypes[0];
  const sqftPerKw = (id) => C.sqftPerKw * roof(id).sqft;
  const area = (kw, id) => Math.round(kw * sqftPerKw(id));
  const step = (kw, how) => how(kw / C.stepKw + (how === Math.floor ? 1e-9 : 0)) * C.stepKw;

  function check(raw, field, min, max, needed) {
    const n = parse(raw), bill = field === 'bill', what = bill ? 'monthly bill' : 'roof area', show = (x) => bill ? taka(x) : fmt(x) + ' sq ft';
    if (n === null) return needed ? { field, empty: true, message: 'Enter your ' + what + ' to see an estimate.' } : null;
    if (Number.isNaN(n)) return { field, message: 'Use numbers only for the ' + what + '.' };
    if (n < 0) return { field, message: 'The ' + what + ' cannot be below zero.' };
    if (n < min) return { field, message: bill ? 'A bill under ' + show(min) + ' is too small for a useful estimate. Ask us about a small off-grid system.' : 'We need at least ' + show(min) + ' of open roof to suggest a system.' };
    if (n > max) return { field, message: 'That is above ' + show(max) + '. Please check the number, or book a survey for a large site.' };
    return { ok: true, n };
  }

  /* Money and units for a known size. usedUnits is null when no bill was given. */
  function figures(kw, usedUnits, backup, roofId) {
    const made = units(kw), useful = usedUnits === null ? made : Math.min(made, usedUnits), saving = useful * T.perUnit, cost = kw * (backup ? C.costPerKw.backup : C.costPerKw.grid);
    return { kw, panels: panels(kw), area: area(kw, roofId), units: Math.round(made), offset: usedUnits === null ? null : Math.min(100, Math.round(made / usedUnits * 100)), saving: Math.round(saving), cost, payback: Math.round(cost / (saving * 12) * 10) / 10, co2: Math.round(made * 12 * C.co2PerUnit / 100) / 10, batteryKwh: backup ? Math.max(1, Math.round(kw * C.batteryKwhPerKw)) : 0 };
  }

  function estimate(input) {
    const o = input || {}, byRoof = o.mode === 'roof', backup = !!o.backup, r = roof(o.roof), per = sqftPerKw(r.id);
    const b = check(o.bill, 'bill', C.minBill, C.maxBill, !byRoof), a = check(o.area, 'area', C.minArea, C.maxArea, byRoof);
    const bad = [byRoof ? a : b, byRoof ? b : a].find((x) => x && !x.ok); if (bad) return Object.assign({ ok: false }, bad);
    const used = b ? b.n / T.perUnit : null, fits = a ? step(a.n / per, Math.floor) : Infinity, notes = [];
    if (fits < C.minKw) return { ok: false, field: 'area', message: 'A ' + r.label.toLowerCase() + ' roof needs about ' + fmt(C.minKw * per) + ' sq ft for the smallest system.' };
    let kw;
    if (byRoof) kw = fits;
    else {
      kw = Math.max(C.minKw, step(used * C.targetOffset / unitsPerKw(), Math.round));
      if (kw > fits) { kw = fits; notes.push('Your roof area limits the size to ' + kw + ' kW.'); }
    }
    const v = figures(kw, used, backup, r.id);
    if (used === null) notes.push('Payback assumes you use every unit. Add your bill for a closer figure.');
    else if (v.units > used) notes.push('This makes more than you use in a month. Only the units you use are counted as a saving.');
    if (kw > C.bigKw) notes.push('A system this large needs its own electrical design.');
    if (backup) notes.push('Allows for a battery of about ' + v.batteryKwh + ' kWh. Battery replacement is not in the payback.');
    const breakdown = [];
    if (used !== null) breakdown.push(taka(b.n) + ' ÷ ' + taka2(T.perUnit) + ' per unit = ' + fmt(used) + ' units used a month');
    breakdown.push(byRoof ? fmt(a.n) + ' sq ft ÷ ' + fmt(per) + ' sq ft per kW = ' + kw + ' kW, rounded down' : 'Sized to cover about ' + Math.round(C.targetOffset * 100) + '% of that = ' + kw + ' kW, in steps of ' + C.stepKw);
    breakdown.push(kw + ' kW × ' + T.sunHoursPerDay + ' sun hours × 30 days × ' + Math.round((1 - T.systemLoss) * 100) + '% = ' + fmt(v.units) + ' units a month');
    breakdown.push(taka(v.cost) + ' sample cost ÷ (' + taka(v.saving) + ' × 12) = ' + v.payback + ' years');
    return { ok: true, value: v, breakdown, notes };
  }
  const taka2 = (n) => CONFIG.currency + fmt(n, 2);

  /* One listed system against one bill. */
  function forSystem(s, rawBill) {
    const b = check(rawBill, 'bill', C.minBill, C.maxBill, true); if (!b.ok) return Object.assign({ ok: false }, b);
    const used = b.n / T.perUnit, made = units(s.kw), saving = Math.min(made, used) * T.perUnit;
    return { ok: true, value: { units: Math.round(made), offset: Math.min(100, Math.round(made / used * 100)), saving: Math.round(saving), payback: [s.priceFrom, s.priceTo].map((p) => Math.round(p / (saving * 12) * 10) / 10) } };
  }

  /* ---------- survey dates, always in Dhaka time (UTC+6) ---------- */
  const today = (now) => new Date((now || new Date()).getTime() + 6 * 3600e3).toISOString().slice(0, 10);
  const plus = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const dates = (now) => ({ min: plus(today(now), CONFIG.survey.leadDays), max: plus(today(now), CONFIG.survey.maxDays) });
  function dateProblem(iso, now) {
    if (!iso) return '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || Number.isNaN(Date.parse(iso + 'T00:00:00Z'))) return 'Choose a valid date';
    const d = dates(now);
    if (iso < d.min) return 'Choose a date at least ' + CONFIG.survey.leadDays + ' days from today';
    if (iso > d.max) return 'Choose a date within the next ' + CONFIG.survey.maxDays + ' days';
    return new Date(iso + 'T00:00:00Z').getUTCDay() === CONFIG.survey.closedDay ? 'We do not visit on ' + CONFIG.survey.closedName + '. Choose another day' : '';
  }

  /* ---------- the last calculation, kept for this browser tab only ---------- */
  function clean(o) {
    if (!o || typeof o !== 'object') return null;
    const s = (v) => typeof v === 'string' ? v.slice(0, 12) : '';
    return { mode: o.mode === 'roof' ? 'roof' : 'bill', bill: s(o.bill), area: s(o.area), roof: roof(o.roof).id, backup: o.backup === true };
  }
  const load = () => { try { return clean(JSON.parse(sessionStorage.getItem(CONFIG.storageKeys.calc))); } catch (e) { return null; } };
  const save = (o) => { try { sessionStorage.setItem(CONFIG.storageKeys.calc, JSON.stringify(clean(o))); } catch (e) { /* storage blocked */ } };
  return { parse, fmt, units, panels, area, roof, estimate, forSystem, today, dates, dateProblem, load, save };
})();
