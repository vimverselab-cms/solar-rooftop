/* diagram.js: small wiring diagrams for system cards and the system page. */
'use strict';
window.Diagram = (function () {
  const label = (x, y, t) => '<text x="' + x + '" y="' + y + '" text-anchor="middle">' + t + '</text>';
  const PV = '<g class="pv"><path d="M22 34h52l12 40H10z"/><path d="M39.5 34 35 74M56.5 34 61 74M16 54h64" class="g"/></g>';
  const box = '<rect x="132" y="36" width="38" height="38" rx="7"/><path d="M142 58c4-9 8-9 11 0" transform="translate(0 -3)" class="a"/><path d="M151 55c3 9 7 9 11 0" transform="translate(-1 0)" class="a"/>';
  const LOAD = {
    home: '<path d="M214 54l22-18 22 18v20h-44z"/><path d="M231 74V60h10v14"/>',
    shop: '<path d="M212 48l5-12h38l5 12zM216 48v26h40V48M224 74V58h11v16M241 58h10v7h-10z"/>',
    pump: '<path d="M236 34c8 11 14 17 14 25a14 14 0 0 1-28 0c0-8 6-14 14-25z"/><path d="M229 61a7 7 0 0 0 7 7" class="a"/>'
  };
  const GRID = '<path d="M306 74l9-40 9 40M308 64l13-10M309 54l12 10M302 44h26"/>';
  const BATT = '<rect x="129" y="100" width="42" height="22" rx="4"/><path d="M171 107h4v8h-4M137 106v10M145 106v10M153 106v10"/>';
  function system(s) {
    const pump = s.load === 'pump', loadName = pump ? 'Pump' : s.load === 'shop' ? 'Your site' : 'Your home', grid = s.type !== 'offgrid', text = 'Diagram: panels feed ' + (pump ? 'a pump controller, then the pump' : 'an inverter, then ' + loadName.toLowerCase()) + (s.battery ? ', with a battery' : '') + (grid ? ' and a grid connection' : ' and no grid connection');
    return '<svg class="dia" viewBox="0 0 340 146" role="img" aria-label="' + UI.esc(text) + '"><circle class="sun" cx="86" cy="22" r="10"/>' + PV + '<path class="w" d="M86 55h46M170 55h42' + (grid ? 'M258 55h46' : '') + (s.battery ? 'M150 74v26' : '') + '"/>' + box + LOAD[s.load] + (grid ? GRID : '') + (s.battery ? BATT : '') +
      label(48, 94, 'Panels') + (s.battery ? '' : label(151, 94, pump ? 'Controller' : 'Inverter')) + label(236, 94, loadName) + (grid ? label(314, 94, 'Grid') : '') + (s.battery ? label(151, 140, 'Battery') + label(151, 28, 'Inverter') : '') + '</svg>';
  }
  return { system };
})();
