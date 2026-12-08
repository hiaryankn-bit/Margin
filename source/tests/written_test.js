// Written problems for final simulations: every template in WBANK (features/written.js plus features/wx_*.js) must
// give a usable problem 50 times in a row, and no course may lose templates. Also reports, for every built-in course,
// how many topics have an "On your test" note (lessons plus features/wn_*.js; informational).
// Env: MIN_M135, MIN_M137, MIN_PHYS (minimum template counts), REQUIRE_REF=1 (every problem must have a reference answer),
// REQUIRE_NOTES=1 (every built-in topic must have an "On your test" note).
const fs = require('fs'),
  vm = require('vm'),
  path = require('path');
const root = path.join(__dirname, '..');
const M = JSON.parse(fs.readFileSync(root + '/modules.json', 'utf8'));
const MIN = {
  m135: +(process.env.MIN_M135 || 11),
  m137: +(process.env.MIN_M137 || 10),
  phys: +(process.env.MIN_PHYS || 8)
};
const REQUIRE_REF = process.env.REQUIRE_REF === '1';
const REQUIRE_NOTES = process.env.REQUIRE_NOTES === '1';

// Generators and lessons, in app order, then written.js and the wx_* files. Browser objects are stubbed: written.js
// only touches them inside functions, apart from registering one document listener.
const wx = M.modules.filter(f => /^features\/wx_/.test(f)),
  wn = M.modules.filter(f => /^features\/wn_/.test(f));
const files = [
  'core/core0',
  'core/core1',
  'questions/q8',
  ...M.generatorTests,
  ...M.modules.filter(f => /^lessons\//.test(f)),
  'features/written',
  ...wx,
  ...wn
];
const stub = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : stub),
  set: () => true,
  apply: () => stub,
  construct: () => stub
});
const ctx = { console, Math, JSON, document: stub, window: stub, localStorage: stub, navigator: stub, location: stub };
vm.createContext(ctx);
for (const f of files)
  vm.runInContext(fs.readFileSync(root + '/src/' + f + '.js', 'utf8'), ctx, { filename: 'src/' + f + '.js' });
vm.runInContext('this.WBANK = WBANK; this.LX = LX; this.COURSES = COURSES;', ctx);

let errs = 0;
const bad = (cid, i, m, w) => {
  if (errs++ < 40) console.log(`FAIL ${cid} template ${i + 1}: ${m}${w ? ' | ' + String(w.q).slice(0, 120) : ''}`);
};
const BAD = /undefined|NaN|Infinity|\[object/;
for (const cid of Object.keys(ctx.WBANK)) {
  const T = ctx.WBANK[cid];
  let noRef = 0;
  T.forEach((tpl, i) => {
    if (typeof tpl !== 'function') return bad(cid, i, 'not a function');
    let missing = false;
    for (let k = 0; k < 50; k++) {
      let w;
      try {
        w = tpl();
      } catch (e) {
        return bad(cid, i, 'threw ' + e.message);
      }
      if (!w || typeof w.q !== 'string' || !w.q.trim()) return bad(cid, i, 'no question text', w);
      if (typeof w.pts !== 'number' || !(w.pts > 0)) return bad(cid, i, 'pts is ' + w.pts, w);
      if (BAD.test(w.q)) return bad(cid, i, 'bad token in question', w);
      if (w.ref == null) missing = true;
      else if (typeof w.ref !== 'string' || !w.ref.trim()) return bad(cid, i, 'empty ref', w);
      else if (BAD.test(w.ref)) return bad(cid, i, 'bad token in ref: ' + w.ref.slice(0, 120), w);
    }
    if (missing) {
      noRef++;
      if (REQUIRE_REF) bad(cid, i, 'no reference answer (ref)');
    }
  });
  const min = MIN[cid] || 0;
  console.log(`${cid}: ${T.length} templates (minimum ${min}), ${noRef} without a reference answer`);
  if (T.length < min) {
    console.log(`FAIL ${cid} has ${T.length} templates, fewer than ${min}`);
    errs++;
  }
}
for (const cid of Object.keys(MIN))
  if (!ctx.WBANK[cid]) {
    console.log(`FAIL WBANK.${cid} is missing`);
    errs++;
  }

// Topics with an "On your test" note, for every built-in course (informational unless REQUIRE_NOTES=1)
for (const cid of ['m135', 'm137', 'chem', 'phys', 'chlab', 'phlab']) {
  const C = ctx.COURSES.find(c => c.id === cid);
  if (!C) {
    console.log(`FAIL course ${cid} is missing`);
    errs++;
    continue;
  }
  const keys = C.worlds.flatMap(w => w.nodes.map(n => cid + '_' + n.id));
  const withLesson = keys.filter(k => ctx.LX[k]),
    withExam = keys.filter(k => ctx.LX[k] && ctx.LX[k].exam && ctx.LX[k].exam.length),
    without = keys.filter(k => !withExam.includes(k));
  console.log(
    `${cid}: ${withExam.length} of ${keys.length} topics have an "On your test" note (${withLesson.length} have a lesson)` +
      (without.length ? `; without: ${without.join(' ')}` : '')
  );
  if (REQUIRE_NOTES && without.length) {
    console.log(`FAIL ${cid}: ${without.length} topics have no "On your test" note`);
    errs++;
  }
}
console.log(errs ? `written FAILED (${errs} problems)` : 'written ok');
process.exit(errs ? 1 : 0);
