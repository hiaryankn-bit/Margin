// Units tool tests: conversions, dimension checks, and unfinished conversions like "1 m in".
// Run from source/: node tests/units_test.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console, Math, JSON, esc: s => String(s), document: { addEventListener() {} }, window: { addEventListener() {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/features/sci.js'), 'utf8') + ';this.uConvert=uConvert;', ctx);
let fails = 0, total = 0;
const ok = (c, m) => { total++; if (!c) { fails++; console.log('FAIL', m); } };
const val = q => { const h = ctx.uConvert(q).html.replace(/<[^>]+>/g, ''); return h; };
const err = q => { try { ctx.uConvert(q); return null; } catch (e) { return e.message; } };
// conversions that must keep working
for (const [q, want] of [
  ['1 m in ft', '3.28084 ft'], ['5 in in cm', '12.7 cm'], ['3 ft in in', '36 in'], ['1 in to cm', '2.54 cm'],
  ['60 mph in m/s', '26.8224 m/s'], ['72 km/h -> m/s', '20 m/s'], ['72 km/h → m/s', '20 m/s'], ['25 °C in K', '298.15 K'],
  ['5 in', '0.127 m'], ['2.5 in', '0.0635 m'], ['1 m * 1 in', '0.0254 m²']
]) { let got; try { got = val(q); } catch (e) { got = 'ERR ' + e.message; } ok(got.includes(want), `${q}: got "${got}", want "${want}"`); }
// an unfinished conversion is an error, not a product with inches
for (const q of ['1 m in', '72 km/h in', '(2 m) in', '25 °C in', '1 m to', '72 km/h ->', '72 km/h →', '1 m->']) {
  const e = err(q);
  ok(e && /^Nothing after/.test(e), `${q}: want an "add the unit" error, got ${e ? '"' + e + '"' : 'a result: ' + val(q)}`);
}
ok(/1 m \* 1 in/.test(err('1 m in') || ''), '1 m in: the error shows how to multiply by inches');
ok(!/inches/.test(err('1 m to') || 'inches'), '1 m to: no inches hint');
ok(/Dimensions don’t match/.test(err('1 m in s') || ''), '1 m in s: dimension mismatch');
console.log('units checked', total, 'errors', fails); if (fails) process.exit(1);
