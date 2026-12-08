// Independent answer checks: every check in tests/answers/*.js recomputes the right answer from the question
// itself (its prompt, or data attached to it) and compares it with the option the generator marked correct.
// Checks run in their own sandbox, so they can't call generator code by accident. See tests/answers/README.md.
//   node tests/answers_test.js                run every check (N=500 questions per topic)
//   node tests/answers_test.js m135_inv ...   run only these topics
// Env: N (questions per topic, default 500), MIN_COVER (fail if fewer topics than this are covered, default 0).
const fs = require('fs'),
  vm = require('vm'),
  path = require('path');
const root = path.join(__dirname, '..');
const M = JSON.parse(fs.readFileSync(root + '/modules.json', 'utf8'));
const N = +process.env.N || 500;
const MIN_COVER = +process.env.MIN_COVER || 0;
const only = process.argv.slice(2);

// ---------- the app's generators, loaded exactly like test.js ----------
const files = ['core/core0', 'core/core1', 'questions/q8', ...M.generatorTests].map(f => root + '/src/' + f + '.js');
const gen = { console, Math, JSON };
vm.createContext(gen);
vm.runInContext(files.map(f => fs.readFileSync(f, 'utf8')).join('\n') + '\n;this.COURSES=COURSES;', gen);
const COURSES = gen.COURSES;
const NODES = {};
for (const c of COURSES) for (const w of c.worlds) for (const n of w.nodes) NODES[c.id + '_' + n.id] = n;

// ---------- helpers for check files (their own sandbox: no generator code in scope) ----------
const ENT = { '&gt;': '>', '&lt;': '<', '&amp;': '&', '&nbsp;': ' ', '&quot;': '"', '&#39;': "'", '&minus;': '−' };
// Plain text of some HTML. <sup>x</sup> becomes ^x (so 10<sup>5</sup> → 10^5 and [a]<sup>−1</sup> → [a]^−1);
// <sub> text is kept inline (ℤ<sub>47</sub> → ℤ47); entities are decoded; runs of spaces collapse.
const strip = html =>
  String(html == null ? '' : html)
    .replace(/<sup[^>]*>(.*?)<\/sup>/g, '^$1')
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z#0-9]+;/g, e => (e in ENT ? ENT[e] : e))
    .replace(/\s+/g, ' ')
    .trim();
// Every number in some text, in order. Handles the unicode minus (−), decimals and a×10^b.
// A minus sign counts only when it isn't glued to a letter or digit before it (so 5−3 gives 5 and 3).
const NUM_RE = /(?<![\w.])[−-]?(?:\d+\.?\d*|\.\d+)(?:\s*[×x]\s*10\^\(?[−-]?\d+\)?)?/g;
const toNum = s => {
  s = s.replace(/−/g, '-').replace(/\s/g, '');
  const m = s.match(/^(-?[\d.]+)[×x]10\^\(?(-?\d+)\)?$/);
  return m ? +m[1] * Math.pow(10, +m[2]) : +s;
};
const nums = text => (strip(text).match(NUM_RE) || []).map(toNum);
const isNota = q => !q.sel && String(q.answer) === 'nota';
// Every option as { key, text, value (first number in it, or NaN), correct }
const options = q => {
  const right = String(q.answer).split(',');
  return (q.options || []).map(o => {
    const text = strip(o.html),
      v = nums(text);
    return { key: o.key, text, value: v.length ? v[0] : NaN, correct: right.includes(String(o.key)) };
  });
};
// Plain text of the option marked correct (an array of texts for "choose all" questions)
const correctText = q => {
  const c = options(q).filter(o => o.correct);
  return q.sel ? c.map(o => o.text) : c.length ? c[0].text : null;
};
// The number the generator marked correct: q.num.value when present, else the first number in the marked option
const correctNum = q => {
  if (q.num && typeof q.num.value === 'number') return q.num.value;
  const t = correctText(q);
  if (t == null || Array.isArray(t)) return NaN;
  const v = nums(t);
  return v.length ? v[0] : NaN;
};
const approx = (a, b, rel = 0.02) =>
  Number.isFinite(a) &&
  Number.isFinite(b) &&
  (Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b)) || Math.abs(a - b) < 1e-9);
// Half of one unit in the last digit shown, e.g. "13.2 m" → 0.05, "100 m" → 0.5, "1670" → 5, "2.18×10^5" → 500
const halfUnit = text => {
  const m = strip(text).match(/(?<![\w.])[−-]?(\d+\.?\d*|\.\d+)(?:\s*[×x]\s*10\^\(?([−-]?\d+)\)?)?/);
  if (!m) return NaN;
  const e = m[2] ? +m[2].replace('−', '-') : 0,
    L = m[1].length,
    // a whole number's trailing zeros count as significant up to 3 figures (the app shows 3): 100 → ±0.5, 1670 → ±5
    d = m[1].includes('.')
      ? m[1].split('.')[1].length
      : -(L - Math.max(L - m[1].match(/0*$/)[0].length, Math.min(L, 3)));
  return 0.5 * Math.pow(10, e - d);
};
// Does an option show `expected`? With rel: within that relative tolerance. Without: the option is `expected` rounded
// to the digits it shows (so 13.2 shows 13.17, but 13.1 doesn't).
const shows = (o, expected, rel) =>
  rel != null
    ? approx(o.value, expected, rel)
    : Number.isFinite(o.value) && Math.abs(o.value - expected) <= halfUnit(o.text) * 1.02 + 1e-12 * Math.abs(expected);
// For a multiple-choice question whose answer is a number: the marked option must show `expected`, no other option may
// also show it, and when "None of the above" is marked, no listed option may show it. rel is optional (see shows).
const checkNum = (q, expected, rel, unit = '') => {
  if (!Number.isFinite(expected)) return `expected value is ${expected}`;
  const os = options(q).filter(o => o.key !== 'nota'),
    hits = os.filter(o => shows(o, expected, rel)),
    e = +expected.toPrecision(4);
  if (isNota(q))
    return hits.length ? `"None of the above" is marked but option "${hits[0].text}" is ${e}${unit}` : true;
  const mk = os.find(o => o.correct);
  if (!mk) return `no numeric option is marked (answer ${q.answer})`;
  if (!shows(mk, expected, rel)) return `marked ${mk.text}, expected ${e}${unit}`;
  if (hits.length > 1) return `more than one option shows ${e}${unit}: ${hits.map(o => o.text).join(' | ')}`;
  return true;
};
const gcd = (a, b) => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};
// Extended Euclid: [g, x, y] with a·x + b·y = g = gcd(a, b)
const egcd = (a, b) => {
  let [r0, r1, x0, x1, y0, y1] = [a, b, 1, 0, 0, 1];
  while (r1) {
    const t = Math.floor(r0 / r1);
    [r0, r1] = [r1, r0 - t * r1];
    [x0, x1] = [x1, x0 - t * x1];
    [y0, y1] = [y1, y0 - t * y1];
  }
  return r0 < 0 ? [-r0, -x0, -y0] : [r0, x0, y0];
};
const mod = (a, m) => ((a % m) + m) % m;
// Inverse of a modulo m by brute force (0..m−1), or null when there isn't one
const modinv = (a, m) => {
  for (let x = 0; x < m; x++) if (mod(a * x, m) === 1 % m) return x;
  return null;
};
// b^e mod m, exact for big numbers (BigInt inside)
const powmod = (b, e, m) => {
  let r = 1n,
    B = BigInt(mod(b, m)),
    E = BigInt(e);
  const Mn = BigInt(m);
  while (E > 0n) {
    if (E & 1n) r = (r * B) % Mn;
    B = (B * B) % Mn;
    E >>= 1n;
  }
  return Number(r);
};
const isPrime = n => {
  if (n < 2 || n % 1) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};

const CHECKS = {};
const where = {};
let curFile = '';
const check = (key, fn) => {
  if (CHECKS[key]) throw new Error(`check '${key}' registered twice (${where[key]} and ${curFile})`);
  CHECKS[key] = fn;
  where[key] = curFile;
};
const helpers = {
  strip,
  nums,
  isNota,
  options,
  correctText,
  correctNum,
  approx,
  halfUnit,
  shows,
  checkNum,
  gcd,
  egcd,
  mod,
  modinv,
  powmod,
  isPrime,
  check
};
const box = { console, Math, JSON, Number, String, Array, Object, BigInt, ...helpers };
vm.createContext(box);
const dir = path.join(__dirname, 'answers');
for (const f of fs
  .readdirSync(dir)
  .filter(f => f.endsWith('.js'))
  .sort()) {
  curFile = 'answers/' + f;
  vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), box, { filename: path.join(dir, f) });
}

// ---------- run ----------
let failed = 0,
  covered = [];
const unknown = Object.keys(CHECKS).filter(k => !NODES[k]);
for (const k of unknown) {
  console.log(`FAIL ${k}: no such topic (registered in ${where[k]})`);
  failed++;
}
const keys = Object.keys(CHECKS).filter(k => NODES[k] && (!only.length || only.includes(k)));
const pad = (s, n) => String(s).padEnd(n);
for (const k of keys) {
  const fn = CHECKS[k],
    node = NODES[k];
  let pass = 0,
    fail = 0,
    skip = 0;
  const firsts = [],
    t0 = Date.now();
  let i = 0;
  for (; i < N; i++) {
    if (Date.now() - t0 > 20000) {
      console.log(`SLOW ${k}: stopped after ${i} questions`);
      break;
    }
    let q;
    try {
      q = node.gen();
    } catch (e) {
      fail++;
      if (firsts.length < 3) firsts.push({ prompt: '(generator threw)', marked: '', reason: e.message });
      continue;
    }
    const parts = q.multi
      ? q.multi.map((p, j) => Object.assign(p, { partOf: p.partOf || [j + 1, q.multi.length] }))
      : [q];
    for (const p of parts) {
      let r;
      try {
        r = fn(p);
      } catch (e) {
        r = 'check threw: ' + e.message;
      }
      if (r === true) pass++;
      else if (r == null) skip++;
      else {
        fail++;
        if (firsts.length < 3)
          firsts.push({
            prompt: strip(p.prompt),
            marked: correctText(p) ?? p.answer,
            reason: r === false ? 'check returned false' : String(r)
          });
      }
    }
  }
  if (pass + fail) covered.push(k);
  failed += fail;
  console.log(
    `${fail ? 'FAIL' : pass ? 'ok  ' : 'NONE'} ${pad(k, 16)} ${pad(pass + ' passed', 12)} ${pad(fail + ' failed', 10)} ${skip} not checked (${i} questions)`
  );
  for (const f of firsts) {
    console.log(`     prompt: ${f.prompt.slice(0, 300)}`);
    console.log(`     marked: ${Array.isArray(f.marked) ? f.marked.join(' | ') : f.marked}`);
    console.log(`     reason: ${f.reason}`);
  }
}
const all = Object.keys(NODES);
const unc = all.filter(k => !covered.includes(k));
console.log(`independent checks cover ${covered.length} of ${all.length} topics`);
if (!only.length) console.log('uncovered: ' + (unc.length ? unc.join(' ') : 'none'));
if (covered.length < MIN_COVER && !only.length) {
  console.log(`FAIL coverage ${covered.length} is below MIN_COVER=${MIN_COVER}`);
  failed++;
}
console.log(failed ? `answers FAILED (${failed} problems)` : 'answers ok');
process.exit(failed ? 1 : 0);
