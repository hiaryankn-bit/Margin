// Independent answer checks for MATH 137. Owner: the MATH 137 squad. Format: see README.md.
// Register checks with check('m137_<nodeId>', q => true | 'reason' | null). Recompute answers from the prompt; never call generator code.
//
// Everything here is numeric or symbolic work done from the prompt text: a small expression parser (fractions,
// powers, roots, |x|, trig, ln, e^x), central differences, one-sided limits, dense sampling and truncated power series.

// ---------------------------------------------------------------- expression parser
const SUPM = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '-',
  '⁺': '+',
  ˣ: 'x',
  ⁿ: 'n'
};
const FNS = ['arcsin', 'arccos', 'arctan', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'ln', 'exp', 'sqrt', 'abs'];
// prompt/option HTML → plain expression text (fractions become ((a)/(b)), superscripts become ^(…))
const toExpr = html => {
  let s = String(html == null ? '' : html);
  for (let i = 0; i < 8; i++)
    s = s.replace(
      /<span class="fr"><span>((?:(?!<span)[^])*?)<\/span><span>((?:(?!<span)[^])*?)<\/span><\/span>/g,
      '(($1)/($2))'
    );
  s = s.replace(/a<sub>n<\/sub>/g, 'A').replace(/aₙ/g, 'A');
  for (let i = 0; i < 4; i++) s = s.replace(/<sup[^>]*>((?:(?!<sup)[^])*?)<\/sup>/g, '^($1)');
  s = s.replace(/<[^>]+>/g, '');
  s = s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ');
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ˣⁿ]+/g, m => '^(' + [...m].map(c => SUPM[c]).join('') + ')');
  return s
    .replace(/−/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/½/g, '(1/2)')
    .replace(/π/g, 'pi')
    .replace(/∞/g, 'inf');
};
const powS = (a, b) => {
  if (a >= 0 || Number.isInteger(b)) return Math.pow(a, b);
  for (const q of [3, 5, 7, 9]) {
    const p = b * q;
    if (Math.abs(p - Math.round(p)) < 1e-9) return (Math.round(p) % 2 ? -1 : 1) * Math.pow(-a, b);
  }
  return NaN;
};
// parse to an AST
const parse = src => {
  const toks = [];
  const re = /\s*(?:(\d+\.?\d*|\.\d+)|([A-Za-z]+)|(.))/y;
  let m;
  src = String(src);
  while (re.lastIndex < src.length && (m = re.exec(src))) {
    if (m[1] !== undefined) toks.push({ t: 'n', v: parseFloat(m[1]) });
    else if (m[2]) {
      let w = m[2];
      while (w) {
        const f = FNS.concat(['pi', 'inf']).find(n => w.startsWith(n));
        if (f) {
          toks.push({ t: FNS.includes(f) ? 'f' : 'n', v: f === 'pi' ? Math.PI : f === 'inf' ? Infinity : f });
          w = w.slice(f.length);
        } else {
          toks.push({ t: 'v', v: w[0] });
          w = w.slice(1);
        }
      }
    } else if (m[3].trim()) toks.push({ t: 's', v: m[3] });
  }
  let i = 0,
    absDepth = 0;
  const peek = () => toks[i],
    isS = v => toks[i] && toks[i].t === 's' && toks[i].v === v;
  const startsAtom = () => {
    const k = toks[i];
    if (!k) return false;
    if (k.t === 'n' || k.t === 'v' || k.t === 'f') return true;
    if (k.t === 's') return k.v === '(' || k.v === '√' || k.v === '∛' || (k.v === '|' && absDepth === 0);
    return false;
  };
  const expr = () => {
    let a = term();
    while (isS('+') || isS('-')) {
      const op = toks[i++].v;
      a = { o: op, a, b: term() };
    }
    return a;
  };
  const term = () => {
    let a = unary();
    for (;;) {
      if (isS('*') || isS('/')) {
        const op = toks[i++].v;
        a = { o: op, a, b: unary() };
      } else if (startsAtom()) a = { o: '*', a, b: unary() };
      else return a;
    }
  };
  const unary = () => {
    if (isS('-')) {
      i++;
      return { o: 'neg', a: unary() };
    }
    if (isS('+')) {
      i++;
      return unary();
    }
    return power();
  };
  const power = () => {
    const a = atom();
    if (isS('^')) {
      i++;
      return { o: '^', a, b: exponent() };
    }
    return a;
  };
  const exponent = () => {
    if (isS('-')) {
      i++;
      return { o: 'neg', a: exponent() };
    }
    return power();
  };
  const atom = () => {
    const k = toks[i++];
    if (!k) throw new Error('unexpected end');
    if (k.t === 'n') return { o: 'num', v: k.v };
    if (k.t === 'v') return { o: 'var', v: k.v };
    if (k.t === 'f') {
      let e = null;
      if (isS('^')) {
        i++;
        e = exponent();
      }
      let arg;
      if (isS('(')) arg = atom();
      else arg = power();
      const r = { o: 'fn', f: k.v, a: arg };
      return e ? { o: '^', a: r, b: e } : r;
    }
    if (k.v === '(') {
      const a = expr();
      if (!isS(')')) throw new Error('expected )');
      i++;
      return a;
    }
    if (k.v === '|') {
      absDepth++;
      const a = expr();
      absDepth--;
      if (!isS('|')) throw new Error('expected |');
      i++;
      return { o: 'fn', f: 'abs', a };
    }
    if (k.v === '√' || k.v === '∛') return { o: 'fn', f: k.v === '√' ? 'sqrt' : 'cbrt', a: atom() };
    throw new Error('bad token ' + k.v);
  };
  const r = expr();
  if (i < toks.length) throw new Error('trailing ' + toks[i].v);
  return r;
};
const FN1 = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  sec: x => 1 / Math.cos(x),
  csc: x => 1 / Math.sin(x),
  cot: x => 1 / Math.tan(x),
  ln: Math.log,
  exp: Math.exp,
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
  arcsin: Math.asin,
  arccos: Math.acos,
  arctan: Math.atan
};
const ev = (n, env) => {
  switch (n.o) {
    case 'num':
      return n.v;
    case 'var':
      if (n.v in env) return env[n.v];
      if (n.v === 'e') return Math.E;
      throw new Error('unknown variable ' + n.v);
    case '+':
      return ev(n.a, env) + ev(n.b, env);
    case '-':
      return ev(n.a, env) - ev(n.b, env);
    case '*':
      return ev(n.a, env) * ev(n.b, env);
    case '/':
      return ev(n.a, env) / ev(n.b, env);
    case 'neg':
      return -ev(n.a, env);
    case '^':
      return powS(ev(n.a, env), ev(n.b, env));
    case 'fn':
      return FN1[n.f](ev(n.a, env));
  }
  throw new Error('bad node');
};
// html → function of an environment object ({x: 1.5}); null when it can't be parsed
const mkf = html => {
  try {
    const ast = parse(toExpr(html));
    return Object.assign(env => ev(ast, env || {}), { ast });
  } catch (e) {
    return null;
  }
};
// html → plain number (fractions, roots, e, ln, …); NaN when it is not a number
const evalNum = html => {
  const f = mkf(html);
  if (!f) return NaN;
  try {
    return f({});
  } catch (e) {
    return NaN;
  }
};

// ---------------------------------------------------------------- truncated power series (for Taylor checks)
const K = 12;
const sZero = () => new Array(K).fill(0);
const sConst = c => {
  const s = sZero();
  s[0] = c;
  return s;
};
const sMul = (a, b) => {
  const r = sZero();
  for (let i = 0; i < K; i++) if (a[i]) for (let j = 0; i + j < K; j++) r[i + j] += a[i] * b[j];
  return r;
};
const sDiv = (a, b) => {
  const r = sZero();
  for (let n = 0; n < K; n++) {
    let t = a[n];
    for (let k = 1; k <= n; k++) t -= b[k] * r[n - k];
    r[n] = t / b[0];
  }
  return r;
};
const sExp = a => {
  const r = sZero();
  r[0] = Math.exp(a[0]);
  for (let n = 1; n < K; n++) {
    let t = 0;
    for (let k = 1; k <= n; k++) t += k * a[k] * r[n - k];
    r[n] = t / n;
  }
  return r;
};
const sLn = a => {
  const r = sZero();
  r[0] = Math.log(a[0]);
  for (let n = 1; n < K; n++) {
    let t = n * a[n];
    for (let k = 1; k < n; k++) t -= k * r[k] * a[n - k];
    r[n] = t / (n * a[0]);
  }
  return r;
};
const sSinCos = a => {
  const s = sZero(),
    c = sZero();
  s[0] = Math.sin(a[0]);
  c[0] = Math.cos(a[0]);
  for (let n = 1; n < K; n++) {
    let ts = 0,
      tc = 0;
    for (let k = 1; k <= n; k++) {
      ts += k * a[k] * c[n - k];
      tc -= k * a[k] * s[n - k];
    }
    s[n] = ts / n;
    c[n] = tc / n;
  }
  return [s, c];
};
const sEv = (n, env) => {
  switch (n.o) {
    case 'num':
      return sConst(n.v);
    case 'var':
      if (n.v in env) return env[n.v];
      if (n.v === 'e') return sConst(Math.E);
      throw new Error('unknown variable ' + n.v);
    case '+': {
      const a = sEv(n.a, env),
        b = sEv(n.b, env);
      return a.map((v, i) => v + b[i]);
    }
    case '-': {
      const a = sEv(n.a, env),
        b = sEv(n.b, env);
      return a.map((v, i) => v - b[i]);
    }
    case '*':
      return sMul(sEv(n.a, env), sEv(n.b, env));
    case '/':
      return sDiv(sEv(n.a, env), sEv(n.b, env));
    case 'neg':
      return sEv(n.a, env).map(v => -v);
    case '^': {
      const a = sEv(n.a, env),
        b = sEv(n.b, env);
      if (b.slice(1).every(v => v === 0) && Number.isInteger(b[0]) && b[0] >= 0) {
        let r = sConst(1);
        for (let i = 0; i < b[0]; i++) r = sMul(r, a);
        return r;
      }
      return sExp(sMul(b, sLn(a)));
    }
    case 'fn': {
      const a = sEv(n.a, env);
      if (n.f === 'exp') return sExp(a);
      if (n.f === 'ln') return sLn(a);
      if (n.f === 'sin') return sSinCos(a)[0];
      if (n.f === 'cos') return sSinCos(a)[1];
      if (n.f === 'tan') {
        const sc = sSinCos(a);
        return sDiv(sc[0], sc[1]);
      }
      if (n.f === 'sec') return sDiv(sConst(1), sSinCos(a)[1]);
      if (n.f === 'csc') return sDiv(sConst(1), sSinCos(a)[0]);
      if (n.f === 'cot') {
        const sc = sSinCos(a);
        return sDiv(sc[1], sc[0]);
      }
      if (n.f === 'sqrt') return sExp(sLn(a).map(v => v / 2));
      throw new Error('series: ' + n.f);
    }
  }
  throw new Error('bad node');
};
// Maclaurin coefficients [c0, c1, …] of an expression in x (null when it can't be done)
const maclaurin = html => {
  const f = mkf(html);
  if (!f) return null;
  try {
    const x = sZero();
    x[1] = 1;
    return sEv(f.ast, { x });
  } catch (e) {
    return null;
  }
};

// ---------------------------------------------------------------- shared helpers
// numeric value of an option's text: a number, ±Infinity, or 'dne'; NaN when it isn't one of those
const optVal = o => {
  const t = o.text;
  if (/∞/.test(t) && !/[a-df-z]\s*=/.test(t)) return /[−-]\s*∞/.test(t) ? -Infinity : Infinity;
  if (/does not exist|diverge|^dne$/i.test(t)) return 'dne';
  const h = o.html != null ? o.html : t;
  return evalNum(h);
};
const NA = o => o.key === 'nota' || /^None of the above/.test(o.text);
const isNotaQ = q => options(q).some(o => o.correct && NA(o));
const optsOf = q =>
  (q.options || []).map(o =>
    Object.assign(
      { html: o.html },
      options(q).find(p => p.key === o.key)
    )
  );
const sameVal = (o, e) => {
  const v = optVal(o);
  if (e === 'dne' || v === 'dne') return e === v;
  if (!Number.isFinite(e) || !Number.isFinite(v)) return e === v;
  if (/^[−-]?(\d+\.\d*|\.\d+)(\s*×\s*10\^[−-]?\d+)?$/.test(o.text)) return shows(o, e);
  return Math.abs(v - e) <= 1e-6 * Math.max(1, Math.abs(e));
};
// the marked option must equal `e`; no other option may; "None of the above" marked means no option equals `e`
const verdict = (q, e, unit = '') => {
  if (e == null || (typeof e === 'number' && Number.isNaN(e))) return null;
  const os = optsOf(q).filter(o => !NA(o)),
    hits = os.filter(o => sameVal(o, e)),
    shown = typeof e === 'number' ? +e.toPrecision(5) : e;
  if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" is ${shown}${unit}` : true;
  const mk = os.find(o => o.correct);
  if (!mk) return `no option marked (answer ${q.answer})`;
  if (!sameVal(mk, e)) return `marked ${mk.text}, expected ${shown}${unit}`;
  if (hits.length > 1) return `more than one option equals ${shown}: ${hits.map(o => o.text).join(' | ')}`;
  return true;
};
const richardson = (f, a, h = 2e-3) => {
  const A = d => (f(a + d) + f(a - d)) / 2;
  return (4 * A(h / 2) - A(h)) / 3;
};
const deriv = (f, a, h = 1e-3) => {
  if (f.ast) {
    try {
      const x = sZero();
      x[0] = a;
      x[1] = 1;
      const r = sEv(f.ast, { x })[1];
      if (Number.isFinite(r)) return r;
    } catch (e) {}
  }
  const D = d => (f(a + d) - f(a - d)) / (2 * d);
  return (4 * D(h / 2) - D(h)) / 3;
};
const deriv2 = (f, a, h = 1e-2) => {
  if (f.ast) {
    try {
      const x = sZero();
      x[0] = a;
      x[1] = 1;
      const r = 2 * sEv(f.ast, { x })[2];
      if (Number.isFinite(r)) return r;
    } catch (e) {}
  }
  const D = d => (f(a + d) - 2 * f(a) + f(a - d)) / (d * d);
  return (4 * D(h / 2) - D(h)) / 3;
};
const close = (a, b, r = 1e-6) => Math.abs(a - b) <= r * Math.max(1, Math.abs(a), Math.abs(b));
const lastNum = s => (nums(s).length ? nums(s)[nums(s).length - 1] : NaN);

// limit "lim_{v→target} body": returns the expected value (number, ±Infinity, 'dne') or null
const limitOf = html => {
  const m = String(html).match(/lim<sub>([a-z])→(.*?)<\/sub>\s*([^]*)$/);
  if (!m) return null;
  const v = m[1],
    tg = m[2];
  let body = m[3].replace(/\s*\)?$/, s => s);
  const f = mkf(body);
  if (!f) return null;
  const F = x => f({ [v]: x });
  let mm;
  if ((mm = tg.match(/^(.*?)<sup>([+−-])<\/sup>$/))) {
    const a = evalNum(mm[1]),
      s = mm[2] === '+' ? 1 : -1;
    if (!Number.isFinite(a)) return null;
    const v1 = F(a + s * 1e-6),
      v2 = F(a + s * 1e-9);
    if (Math.abs(v2) === Infinity) return v2;
    if (Math.abs(v2) > 1e4 && Math.abs(v2) > 10 * Math.abs(v1)) return v2 > 0 ? Infinity : -Infinity;
    if (!Number.isFinite(v2) || Math.abs(v2 - v1) > 1e-3 * Math.max(1, Math.abs(v2))) return null;
    return v2;
  }
  if (/^[−-]?∞$/.test(tg)) {
    const sg = tg[0] === '−' || tg[0] === '-' ? -1 : 1;
    const bodyT = toExpr(body);
    const varExp = new RegExp('\\)\\^\\([^)]*' + v + '').test(bodyT);
    const cancel = /√.*-\s*[a-z]\)?\s*$/.test(bodyT) || (/-\s*[a-z]\*?\s*$/.test(bodyT) && /sqrt|√/.test(bodyT));
    let val;
    if (varExp) {
      let a = F(sg * 1e6),
        b = F(sg * 2e6);
      if (Number.isFinite(a) && Number.isFinite(b)) val = (2 * b - a) / 1;
      else val = F(sg * 300);
      if (Number.isFinite(a) && Number.isFinite(b)) val = 2 * b - a;
    } else if (cancel) {
      const a = F(sg * 1e6),
        b = F(sg * 2e6);
      val = 2 * b - a;
    } else {
      for (const X of [1e50, 1e40, 1e30, 1e20, 1e10, 1e3]) {
        val = F(sg * X);
        if (Number.isFinite(val)) break;
      }
    }
    if (Number.isNaN(val)) return null;
    if (!varExp && !cancel && Math.abs(val) < 1e-3 && val !== 0) {
      // slowly vanishing (ln x / x^(1/6)): compare with a smaller x
      const v2 = F(sg * 1e10);
      if (Number.isFinite(v2) && Math.abs(val) < 0.2 * Math.abs(v2)) val = 0;
    }
    if (Math.abs(val) > 1e8) return val > 0 ? Infinity : -Infinity;
    return val;
  }
  const a = evalNum(tg);
  if (!Number.isFinite(a)) return null;
  const val = richardson(F, a);
  return Number.isFinite(val) ? val : null;
};

// the quantified statement that defines a limit, built from the limit itself
const defStmt = (v, tg, L) => {
  const norm = s => s.replace(/ ∈ ℝ/g, '').replace(/\s+/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<');
  let dom, dv;
  if (tg === 'a') {
    dv = 'δ';
    dom = `0<|x−a|<δ`;
  } else if (tg === '∞') {
    dv = 'N';
    dom = 'x>N';
  } else if (tg === '−∞') {
    dv = 'N';
    dom = 'x<N';
  } else return null;
  let cv, cond;
  if (L === 'L') {
    cv = 'ε';
    cond = '|f(x)−L|<ε';
  } else if (L === '∞') {
    cv = 'M';
    cond = 'f(x)>M';
  } else if (L === '−∞') {
    cv = 'M';
    cond = 'f(x)<M';
  } else return null;
  return norm(`For every ${cv} there is ${dv} such that if ${dom}, then ${cond}.`);
};
const normS = s =>
  String(s)
    .replace(/ ∈ ℝ/g, '')
    .replace(/([εδ]) > 0/g, '$1')
    .replace(/\s+/g, '');
// "Which of the following is equivalent to lim x→T f(x) = L?"
const checkDefn = q => {
  const t = strip(q.prompt);
  const m =
    t.match(/equivalent to lim(?:[a-z]→(a|∞|−∞))?\s*f\(x\) = (L|∞|−∞)\?/) ||
    t.match(/equivalent to limx→(a|∞|−∞) f\(x\) = (L|∞|−∞)\?/);
  if (!m) return undefined;
  const want = defStmt('x', m[1], m[2]);
  if (!want) return null;
  const os = options(q).filter(o => !NA(o));
  const hits = os.filter(o => normS(o.text) === want);
  if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" is the definition` : true;
  const mk = os.find(o => o.correct);
  if (!mk || normS(mk.text) !== want) return `marked "${mk && mk.text}", the definition is: ${want}`;
  return hits.length > 1 ? 'two options are the definition' : true;
};

// generic "Evaluate lim …" check
const checkLimit = q => {
  const e = limitOf(q.prompt);
  if (e === null) return null;
  return verdict(q, e);
};

// ---------------------------------------------------------------- sets of reals (abs, geo): option text → predicate
const setPred = text => {
  const t = text.replace(/\s+/g, ' ').replace(/^x ∈ /, '');
  const piece = p => {
    p = p.trim();
    let m;
    const n = '−?\\d+(?:/\\d+)?(?:\\.\\d+)?';
    const V = s => evalNum(s.replace(/−/g, '-'));
    if ((m = p.match(new RegExp(`^([\\(\\[])\\s*(−∞|${n})\\s*,\\s*(∞|${n})\\s*([\\)\\]])$`)))) {
      const lo = m[2] === '−∞' ? -Infinity : V(m[2]),
        hi = m[3] === '∞' ? Infinity : V(m[3]);
      return x => (m[1] === '(' ? x > lo : x >= lo) && (m[4] === ')' ? x < hi : x <= hi);
    }
    if ((m = p.match(new RegExp(`^(${n}) (<|≤) x (<|≤) (${n})$`)))) {
      const lo = V(m[1]),
        hi = V(m[4]);
      return x => (m[2] === '<' ? x > lo : x >= lo) && (m[3] === '<' ? x < hi : x <= hi);
    }
    if ((m = p.match(new RegExp(`^x (<|≤|>|≥) (${n})$`)))) {
      const c = V(m[2]);
      return { '<': x => x < c, '≤': x => x <= c, '>': x => x > c, '≥': x => x >= c }[m[1]];
    }
    return null;
  };
  const ps = t.split(/ or | ∪ /).map(piece);
  if (ps.some(p => !p)) return null;
  return x => ps.some(p => p(x));
};
const GRID = [];
for (let i = -1800; i <= 1800; i++) GRID.push(i / 60);
const samePred = (p, r) => GRID.every(x => p(x) === r(x));
const checkSets = (q, truth) => {
  const os = options(q).filter(o => !NA(o));
  const preds = os.map(o => setPred(o.text));
  const hits = os.filter((o, i) => preds[i] && samePred(preds[i], truth));
  if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" is the right set` : true;
  const mk = os.find(o => o.correct);
  const mp = mk && setPred(mk.text);
  if (!mp) return null;
  if (!samePred(mp, truth)) return `marked "${mk.text}" is not the solution set`;
  return hits.length > 1 ? `two options are the solution set: ${hits.map(o => o.text).join(' | ')}` : true;
};

// ---------------------------------------------------------------- abs
check('m137_abs', q => {
  const t = strip(q.prompt);
  let m;
  if ((m = t.match(/^Solve (.+?) (<|≤|>|≥) (.+?)\.$/))) {
    const L = mkf(m[1].replace(/\^/g, '^')),
      R = mkf(m[3]);
    if (!L || !R) return null;
    const op = { '<': (a, b) => a < b, '≤': (a, b) => a <= b, '>': (a, b) => a > b, '≥': (a, b) => a >= b }[m[2]];
    return checkSets(q, x => op(L({ x }), R({ x })));
  }
  if (
    (m = t.match(/Suppose \|(.+?)\| ≤ (\d+) and \|(.+?)\| ≤ (\d+)\. What is the largest possible value of \|(.+?)\|\?/))
  ) {
    const gx = mkf(m[1]),
      gy = mkf(m[3]),
      T = mkf(m[5]);
    if (!gx || !gy || !T) return null;
    // x = a ± p where |gx| = p at the ends; find the centres by solving gx(x) = 0 (linear)
    const cx = -gx({ x: 0 }) / (gx({ x: 1 }) - gx({ x: 0 })),
      cy = -gy({ y: 0 }) / (gy({ y: 1 }) - gy({ y: 0 }));
    let best = -Infinity;
    for (const x of [cx - +m[2], cx + +m[2]])
      for (const y of [cy - +m[4], cy + +m[4]]) best = Math.max(best, Math.abs(T({ x, y })));
    return verdict(q, best);
  }
  return null;
});

// ---------------------------------------------------------------- rec
check('m137_rec', q => {
  const h = q.prompt;
  const t = strip(h);
  let m;
  const a1m = t.match(/a(?:₁|1) = (−?[\d.]+)/);
  if (!a1m) return null;
  const a1 = +a1m[1].replace('−', '-');
  let body;
  if ((m = h.match(/(?:aₙ₊₁|a<sub>n\+1<\/sub>) = ([^]*?)(?: for n ≥ 1)?\.\s+(?:Find|Assuming|It converges|Given)/)))
    body = m[1];
  else if ((m = h.match(/(?:aₙ₊₁|a<sub>n\+1<\/sub>) = ([^]*?)\.\s+It converges to/))) body = m[1];
  else return null;
  const f = mkf(body);
  if (!f) return null;
  const F = a => f({ A: a });
  if (/Find a₄/.test(t)) {
    let a = a1;
    for (let i = 0; i < 3; i++) a = F(a);
    return verdict(q, a);
  }
  if (/limit|converges to/.test(t)) {
    let a = a1;
    for (let i = 0; i < 400; i++) a = F(a);
    if (!Number.isFinite(a) || Math.abs(F(a) - a) > 1e-9) {
      // not convergent by iteration: solve F(L) = L (assumed to converge) when the root is unique
      const roots = [];
      let prev = F(-1000) + 1000;
      for (let x = -999; x <= 1000; x += 0.5) {
        const g = F(x) - x;
        if (Number.isFinite(g) && Number.isFinite(prev) && prev * g <= 0) {
          let lo = x - 0.5,
            hi = x;
          for (let i = 0; i < 60; i++) {
            const mid = (lo + hi) / 2;
            (F(lo) - lo) * (F(mid) - mid) <= 0 ? (hi = mid) : (lo = mid);
          }
          roots.push(lo);
        }
        prev = g;
      }
      if (roots.length !== 1) return null;
      a = roots[0];
    }
    return verdict(q, a);
  }
  return null;
});

// ---------------------------------------------------------------- limits (several topics share the numeric limit check)
const seqLimit = html => {
  const mm = String(html).match(/lim<sub>n→∞<\/sub>\s*([^]*)$/);
  if (!mm) return null;
  const f = mkf(mm[1]);
  if (!f) return null;
  const F = n => f({ n });
  const bt = toExpr(mm[1]);
  const slowPow = /\^\(n\)/.test(bt) || /\)\^\(1\/n\)/.test(bt);
  const N = slowPow ? 300 : /√/.test(bt) ? 1e6 : 1e50;
  if (/\(-1\)\^\(n\)/.test(bt)) {
    const a = F(1e6),
      b = F(1e6 + 1);
    return Math.abs(a - b) > 1e-3 ? 'dne' : a;
  }
  let v;
  if (/\)\^\(n\)/.test(bt)) v = 2 * F(2e6) - F(1e6);
  else if (/√/.test(bt)) v = 2 * F(2e6) - F(1e6);
  else v = F(N);
  if (!Number.isFinite(v)) return null;
  if (Math.abs(v) > 1e8) return v > 0 ? Infinity : -Infinity;
  return v;
};
check('m137_seqlim', q => {
  const e = seqLimit(q.prompt);
  return e === null ? null : verdict(q, e);
});
check('m137_limalg', checkLimit);
check('m137_limtrig', checkLimit);
check('m137_lhop', q => {
  const t = strip(q.prompt);
  if (/not an indeterminate form/.test(t)) {
    const n = o => o.text.replace(/\s+/g, '');
    const IND = ['0/0', '∞/∞', '0·∞', '∞−∞', '0^0', '1^∞', '∞^0'],
      DET = ['∞+∞', '∞·∞', '∞^∞', '0^∞', '∞×∞', '1/0^+', '1/0^−', '0/∞', '∞/0^+'];
    const os = options(q).filter(o => !NA(o));
    const mk = os.find(o => o.correct);
    if (isNotaQ(q)) {
      const bad = os.find(o => DET.includes(n(o)));
      return bad
        ? `"None of the above" is marked but "${bad.text}" is not indeterminate`
        : os.every(o => IND.includes(n(o)))
          ? true
          : null;
    }
    if (!mk) return null;
    if (IND.includes(n(mk))) return `"${mk.text}" is an indeterminate form`;
    if (!DET.includes(n(mk))) return null;
    const other = os.find(o => !o.correct && DET.includes(n(o)));
    return other ? `"${other.text}" is also not indeterminate` : true;
  }
  return checkLimit(q);
});
check('m137_onesided', q => {
  const d = checkDefn(q);
  if (d !== undefined) return d;
  return checkLimit(q);
});
check('m137_liminf', q => {
  const d = checkDefn(q);
  if (d !== undefined) return d;
  const t = strip(q.prompt);
  let m;
  if ((m = q.prompt.match(/lim<sub>x→∞<\/sub> and lim<sub>x→−∞<\/sub> of f\(x\) = ([^]*?)\.?$/))) {
    const f = mkf(m[1]);
    if (!f) return null;
    const a = f({ x: 1e50 }),
      b = f({ x: -1e50 });
    const os = optsOf(q).filter(o => !NA(o));
    const pair = o => {
      const mm = o.text.match(/^(.+?) and (.+)$/);
      return mm ? [evalNum(mm[1]), evalNum(mm[2])] : null;
    };
    const ok = o => {
      const p = pair(o);
      return p && close(p[0], a, 1e-5) && close(p[1], b, 1e-5);
    };
    const hits = os.filter(ok);
    if (isNotaQ(q))
      return hits.length ? `"None of the above" is marked but "${hits[0].text}" is right (${a} and ${b})` : true;
    const mk = os.find(o => o.correct);
    if (!ok(mk)) return `marked "${mk.text}", expected ${a} and ${b}`;
    return hits.length > 1 ? 'two options are right' : true;
  }
  if ((m = t.match(/horizontal and vertical asymptotes of f\(x\) = (\d+)\/\(eˣ − (\d+)\)/))) {
    const c = +m[1],
      d = +m[2];
    const parse = o => {
      const mm = o.text.match(/^HA: (.*?); VA: (.*)$/);
      if (!mm) return null;
      const ha = [...mm[1].matchAll(/y = (−?[\d/]+)/g)].map(z => evalNum(z[1])),
        va = [...mm[2].matchAll(/x = (.+?)(?: and |$)/g)].map(z => evalNum(z[1].replace(/ln (\d+)/, 'ln($1)')));
      return { ha, va };
    };
    const wantHA = [0, -c / d].sort((a, b) => a - b),
      wantVA = [Math.log(d)];
    const ok = o => {
      const p = parse(o);
      if (!p) return false;
      const h = p.ha.slice().sort((a, b) => a - b);
      return (
        h.length === 2 &&
        close(h[0], wantHA[0]) &&
        close(h[1], wantHA[1]) &&
        p.va.length === 1 &&
        close(p.va[0], wantVA[0])
      );
    };
    const os = optsOf(q).filter(o => !NA(o)),
      hits = os.filter(ok);
    if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" is right` : true;
    const mk = os.find(o => o.correct);
    return ok(mk)
      ? hits.length > 1
        ? 'two options are right'
        : true
      : `marked "${mk.text}", expected HA ${wantHA} VA ln ${d}`;
  }
  if ((m = t.match(/Which function satisfies limx→∞ f\(x\) = ∞ and limx→∞ f\(x\)\/x² = (\d+)\?/))) {
    const L = +m[1];
    const ok = o => {
      const f = mkf(o.html.replace(/^f\(x\) = /, ''));
      if (!f) return false;
      const a = f({ x: 1e6 }),
        b = f({ x: 1e7 });
      return a > 1e9 && b > a && close(a / 1e12, L, 1e-4) && close(b / 1e14, L, 1e-4);
    };
    const os = optsOf(q).filter(o => !NA(o)),
      hits = os.filter(ok);
    if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" works` : true;
    const mk = os.find(o => o.correct);
    return ok(mk) ? (hits.length > 1 ? 'two options work' : true) : `marked "${mk.text}" does not satisfy both limits`;
  }
  if (/^lim/.test(t) || /Find lim/.test(t)) return checkLimit(q);
  return null;
});

// ---------------------------------------------------------------- geo
check('m137_geo', q => {
  const h = q.prompt,
    t = strip(h);
  let m;
  if ((m = h.match(/Σ<sub>n=(\d+)<\/sub><sup>∞<\/sup>\s*([^]*)$/)) && !/converge/.test(t)) {
    const f = mkf(m[2]);
    if (!f) return null;
    let s = 0,
      last = 0;
    for (let n = +m[1]; n < +m[1] + 4000; n++) {
      last = f({ n });
      s += last;
    }
    if (!Number.isFinite(s) || Math.abs(last) > 1e-9) return verdict(q, 'dne');
    return verdict(q, s);
  }
  if ((m = h.match(/Σ<sub>n=0<\/sub><sup>∞<\/sup>\s*(.+?)<sup>n<\/sup>\/(\d+)<sup>n<\/sup> converge/))) {
    const b = mkf(m[1]),
      d = +m[2];
    if (!b) return null;
    return checkSets(q, x => Math.abs(b({ x })) / d < 1);
  }
  if ((m = t.match(/ratio r = (−?\d+(?:\/\d+)?) has sum (−?\d+)\. What is its first term/))) {
    const r = evalNum(m[1]);
    return verdict(q, +m[2].replace('−', '-') * (1 - r));
  }
  if ((m = t.match(/finite sum (−?\d+) \+ .*… \+ −?\d+\((−?\d+)\)\^(\d+)/))) {
    const a = +m[1].replace('−', '-'),
      r = +m[2].replace('−', '-'),
      k = +m[3];
    let s = 0;
    for (let i = 0; i <= k; i++) s += a * Math.pow(r, i);
    return verdict(q, s);
  }
  if (
    (m = t.match(/repeating decimal 0\.((\d+?))\1+… as a fraction/)) ||
    (m = t.match(/repeating decimal 0\.(\d+)… as a fraction/))
  ) {
    const digits = m[1].length > 2 && /^(\d+?)\1+$/.test(m[1]) ? m[1].match(/^(\d+?)\1+$/)[1] : m[1];
    const p = digits.length,
      num = +digits,
      den = Math.pow(10, p) - 1,
      g = gcd(num, den);
    const mk = options(q).find(o => o.correct);
    const parts = mk && mk.text.match(/^(\d+)\/(\d+)$/);
    if (!parts) return null;
    if (+parts[1] * den !== num * +parts[2]) return `marked ${mk.text}, value is ${num / g}/${den / g}`;
    if (+parts[1] !== num / g) return `marked ${mk.text} is not in lowest terms (${num / g}/${den / g})`;
    return true;
  }
  return null;
});

// ---------------------------------------------------------------- continuity, IVT, bisection
check('m137_contk', q => {
  const h = q.prompt;
  let m;
  if (/sys">/.test(h)) {
    const lines = [...h.matchAll(/f\(x\) = (.*?) if x (&lt;|≥|&gt;|≤) (−?[\d.]+)/g)];
    if (lines.length !== 2 || lines[0][3] !== lines[1][3]) return null;
    const p = +lines[0][3].replace('−', '-');
    const fs = lines.map(l => mkf(l[1]));
    if (fs.some(f => !f)) return null;
    const d = k => fs[0]({ x: p, k }) - fs[1]({ x: p, k });
    const d0 = d(0),
      d1 = d(1);
    if (d1 === d0) return null;
    return verdict(q, -d0 / (d1 - d0));
  }
  if ((m = h.match(/f\(x\) = ([^]*?) for x ≠ (−?\d+), and f\((−?\d+)\) = k/))) {
    const f = mkf(m[1]);
    if (!f) return null;
    return verdict(
      q,
      richardson(x => f({ x }), +m[2].replace('−', '-'))
    );
  }
  return null;
});
check('m137_ivt', q => {
  const m = q.prompt.match(/f\(x\) = ([^]*?)\. By the IVT/);
  if (!m) return null;
  const f = mkf(m[1]);
  if (!f) return null;
  const sc = o => {
    const mm = o.text.match(/^\[(−?\d+), (−?\d+)\]$/);
    if (!mm) return null;
    return f({ x: +mm[1].replace('−', '-') }) * f({ x: +mm[2].replace('−', '-') }) < 0;
  };
  const os = options(q).filter(o => !NA(o)),
    hits = os.filter(o => sc(o));
  if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but ${hits[0].text} has a sign change` : true;
  const mk = os.find(o => o.correct);
  if (!sc(mk)) return `marked ${mk.text}, but f does not change sign between its endpoints`;
  return hits.length > 1 ? `more than one interval has a sign change: ${hits.map(o => o.text).join(' | ')}` : true;
});
check('m137_bisect', q => {
  const h = q.prompt,
    t = strip(h);
  let m;
  if (
    (m = h.match(
      /Bisection for a root of ([^]*?) on \[(−?[\d.]+), (−?[\d.]+)\]\. What is the interval after <b>(\w+)<\/b> steps/
    ))
  ) {
    const f = mkf(m[1]);
    if (!f) return null;
    const steps = { one: 1, two: 2, three: 3, four: 4 }[m[4]];
    if (!steps) return null;
    let a = +m[2].replace('−', '-'),
      b = +m[3].replace('−', '-');
    for (let i = 0; i < steps; i++) {
      const c = (a + b) / 2,
        fc = f({ x: c });
      if (fc === 0) return null;
      if (f({ x: a }) * fc < 0) b = c;
      else a = c;
    }
    const same = o => {
      const z = o.text.match(/^\[(.+), (.+)\]$/);
      return z && close(evalNum(z[1]), a, 1e-9) && close(evalNum(z[2]), b, 1e-9);
    };
    if (isNotaQ(q)) {
      const hit = options(q).find(o => !NA(o) && same(o));
      return hit ? `"None of the above" is marked but ${hit.text} is the interval` : true;
    }
    const mk = options(q).find(o => o.correct);
    const mm = mk && mk.text.match(/^\[(.+), (.+)\]$/);
    if (!mm) return null;
    if (!close(evalNum(mm[1]), a, 1e-9) || !close(evalNum(mm[2]), b, 1e-9))
      return `marked ${mk.text}, expected [${a}, ${b}]`;
    const others = options(q).filter(o => !o.correct && o.text === mk.text);
    return others.length ? 'duplicate option' : true;
  }
  if (/^True or false\?\s*Bisection always converges to a root, given a valid starting interval\./.test(t))
    return options(q).find(o => o.correct).text === 'True'
      ? true
      : 'bisection on a continuous f with a sign change always converges';
  if (/^True or false\?\s*Bisection converges faster than Newton's Method near a simple root\./.test(t))
    return options(q).find(o => o.correct).text === 'False'
      ? true
      : 'Newton converges faster (quadratically) than bisection near a simple root';
  if (/^What does the bisection method need to start\?/.test(t)) {
    const good = o => /continuous/.test(o.text) && /opposite signs/.test(o.text);
    const os = options(q);
    const mk = os.find(o => o.correct);
    return isNotaQ(q)
      ? os.some(good)
        ? 'the right condition is listed but nota is marked'
        : true
      : good(mk) && os.filter(good).length === 1
        ? true
        : 'marked condition is not "continuous with f(a), f(b) of opposite signs"';
  }
  if ((m = t.match(/interval of length (\d+)\. How long is the interval after (\d+) steps/))) {
    const e = +m[1] / Math.pow(2, +m[2]);
    const os = options(q).filter(o => !NA(o));
    const val = o => {
      const mm = o.text.match(/= ([\d.]+)$/);
      return mm ? +mm[1] : NaN;
    };
    const hits = os.filter(o => close(val(o), e, 1e-3));
    if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" is ${e}` : true;
    const mk = os.find(o => o.correct);
    return close(val(mk), e, 1e-3) ? true : `marked ${mk.text}, expected ${e}`;
  }
  if ((m = t.match(/interval of length (\d+), how many bisection steps guarantee an interval shorter than ([\d.]+)/))) {
    let k = 0;
    while (+m[1] / Math.pow(2, k) >= +m[2]) k++;
    return verdict(q, k);
  }
  return null;
});

// ---------------------------------------------------------------- derivatives
const fnOfX = html => {
  const f = mkf(html);
  return f ? Object.assign(x => f({ x }), { ast: f.ast }) : null;
};
check('m137_defn', q => {
  const h = q.prompt,
    t = strip(h);
  let m;
  if ((m = h.match(/^Evaluate lim<sub>h→0<\/sub>/))) return checkLimit(q);
  if ((m = h.match(/Using the definition, f\(x\) = ([^]*?) for which f′\((−?\d+)\) =/))) {
    const f = fnOfX(m[1]);
    return f ? verdict(q, deriv(f, +m[2].replace('−', '-'))) : null;
  }
  if ((m = h.match(/^lim<sub>h→0<\/sub> ([^]*?) is f′\(a\) for which f and a\?/))) {
    const g = mkf(m[1]);
    if (!g) return null;
    const ok = o => {
      const mm = o.text.match(/^f\(x\) = (.+), a = (−?\d+)$/);
      if (!mm) return false;
      const f = fnOfX(o.html.replace(/^f\(x\) = /, '').replace(/, a = .*$/, ''));
      if (!f) return false;
      const a = +mm[2].replace('−', '-');
      return [0.1, 0.3, -0.2].every(hh => close((f(a + hh) - f(a)) / hh, g({ h: hh }), 1e-7));
    };
    const os = optsOf(q).filter(o => !NA(o)),
      hits = os.filter(ok);
    if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" matches` : true;
    const mk = os.find(o => o.correct);
    return ok(mk) ? (hits.length > 1 ? 'two options match' : true) : `marked "${mk.text}" does not give that limit`;
  }
  if ((m = h.match(/Where is f\(x\) = ([^]*?) NOT differentiable\?/))) {
    const f = fnOfX(m[1]);
    if (!f) return null;
    const bad = p => Math.abs((f(p + 1e-7) - f(p)) / 1e-7 - (f(p) - f(p - 1e-7)) / 1e-7) > 1e-3;
    const os = options(q).filter(o => !NA(o));
    const val = o => (/nowhere/.test(o.text) ? 'none' : evalNum(o.text.replace(/^x = /, '')));
    const pts = os.filter(o => val(o) !== 'none').filter(o => bad(val(o)));
    const mk = os.find(o => o.correct);
    if (!mk) return pts.length ? `"None of the above" is marked but ${pts[0].text} is not differentiable` : true;
    if (val(mk) === 'none') return pts.length ? `marked "nowhere" but not differentiable at ${pts[0].text}` : true;
    return bad(val(mk))
      ? pts.length > 1
        ? 'two options are kinks'
        : true
      : `marked ${mk.text} but f is differentiable there`;
  }
  if ((m = t.match(/^True or false\?\s*(.*)$/))) {
    const st = m[1];
    let truth = null;
    if (/^f\(x\) = (.+) is differentiable at 0\.$/.test(st)) {
      const f = fnOfX(
        h
          .replace(/^[^]*?<\/div>/, '')
          .replace(/ is differentiable at 0\.$/, '')
          .replace(/^f\(x\) = /, '')
      );
      if (!f) return null;
      const r = (f(1e-6) - f(0)) / 1e-6,
        l = (f(0) - f(-1e-6)) / 1e-6,
        r2 = (f(1e-9) - f(0)) / 1e-9;
      truth = Number.isFinite(r) && Number.isFinite(l) && Math.abs(r - l) < 1e-3 && Math.abs(r2 - r) < 1e-3;
    } else if (/^If f is continuous at a, then f is differentiable at a\.$/.test(st)) truth = false;
    else if (/^If f is differentiable at a, then f is continuous at a\.$/.test(st)) truth = true;
    if (truth === null) return null;
    const mk = options(q).find(o => o.correct);
    return (mk.text === 'True') === truth ? true : `marked ${mk.text}, but the statement is ${truth}`;
  }
  return null;
});
const chainRule = q => {
  const h = q.prompt;
  let m;
  if ((m = h.match(/x = (e<sup>[^]*?<\/sup>)\. If df\/dx = ([^]*?), what is df\/dt\?/))) {
    const xt = mkf(m[1]),
      dfdx = mkf(m[2]);
    if (!xt || !dfdx) return null;
    const want = t => deriv(s => xt({ t: s }), t) * dfdx({ x: xt({ t }) });
    const ok = o => {
      const g = mkf(o.html);
      if (!g) return false;
      try {
        return [0.2, 0.5, -0.3].every(t => close(g({ t }), want(t), 1e-6));
      } catch (e) {
        return false;
      }
    };
    const os = optsOf(q).filter(o => !NA(o)),
      hits = os.filter(ok);
    if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" is right` : true;
    const mk = os.find(o => o.correct);
    return ok(mk) ? (hits.length > 1 ? 'two options are right' : true) : `marked "${mk.text}" is not df/dt`;
  }
  return null;
};
check('m137_rules', q => {
  const h = q.prompt;
  let m;
  if ((m = h.match(/^f\(x\) = ([^]*?)\. Find f′\((−?\d+)\)\.$/))) {
    const f = fnOfX(m[1]);
    return f ? verdict(q, deriv(f, +m[2].replace('−', '-'))) : null;
  }
  return chainRule(q);
});
check('m137_trig', q => {
  const h = q.prompt;
  let m;
  if (!(m = h.match(/^d\/dx \[([^]*?)\](?: at x = (−?\d+))? = \?/))) return trigExtra(q);
  const f = mkf(m[1].replace(/ ?\(a &gt; 0\)/, ''));
  if (!f) return null;
  const env = x => ({ x, a: 2 });
  const want = x => deriv(y => f(env(y)), x, 1e-3);
  const pts = m[2] ? [+m[2].replace('−', '-')] : /\|x\|/.test(m[1]) ? [0.6, -0.6, 1.7] : [0.3, 0.7, 0.45];
  const ok = o => {
    if (/only for/.test(o.text)) return false;
    const g = mkf(o.html);
    if (!g) return false;
    try {
      return pts.every(x => close(g(env(x)), want(x), 1e-5));
    } catch (e) {
      return false;
    }
  };
  const os = optsOf(q).filter(o => !NA(o)),
    hits = os.filter(ok);
  if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" is right` : true;
  const mk = os.find(o => o.correct);
  return ok(mk)
    ? hits.length > 1
      ? 'two options are right: ' + hits.map(o => o.text).join(' | ')
      : true
    : `marked "${mk.text}" is not the derivative`;
});
check('m137_ift', q => {
  const m = q.prompt.match(/^f\(x\) = ([^]*?) is invertible\. Let g = f⁻¹\. Find g′\((−?\d+)\)/);
  if (!m) return null;
  const f = fnOfX(m[1]),
    y = +m[2].replace('−', '-');
  if (!f) return null;
  let lo = -100,
    hi = 100;
  if (f(lo) > f(hi)) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    f(mid) < y ? (lo = mid) : (hi = mid);
  }
  return verdict(q, 1 / deriv(f, lo));
});
check('m137_implicit', q => {
  const m = q.prompt.match(/Find dy\/dx at \((−?\d+), (−?\d+)\) on the curve <b>([^]*?) = (−?\d+)<\/b>/);
  if (!m) return null;
  const F = mkf(m[3]);
  if (!F) return null;
  const a = +m[1].replace('−', '-'),
    b = +m[2].replace('−', '-'),
    c = +m[4].replace('−', '-');
  if (Math.abs(F({ x: a, y: b }) - c) > 1e-9) return `the point (${a}, ${b}) is not on the curve`;
  const Fx = deriv(x => F({ x, y: b }), a),
    Fy = deriv(y => F({ x: a, y }), b);
  if (Math.abs(Fy) < 1e-9) return null;
  return verdict(q, -Fx / Fy);
});

// ---------------------------------------------------------------- approximation
check('m137_lin', q => {
  const m = q.prompt.match(/estimate <b>([^]*?)<\/b>/);
  if (!m) return null;
  const s = m[1],
    f = mkf(s);
  if (!f) return null;
  let g, x0, a;
  let mm;
  if ((mm = s.match(/^√(\d+\.?\d*)$/))) {
    x0 = +mm[1];
    a = Math.pow(Math.round(Math.sqrt(x0)), 2);
    g = Math.sqrt;
  } else if ((mm = s.match(/^∛(\d+\.?\d*)$/))) {
    x0 = +mm[1];
    a = Math.pow(Math.round(Math.cbrt(x0)), 3);
    g = Math.cbrt;
  } else if ((mm = s.match(/^ln\((\d+\.?\d*)\)$/))) {
    x0 = +mm[1];
    a = 1;
    g = Math.log;
  } else if ((mm = s.match(/^e<sup>(−?-?\d+\.?\d*)<\/sup>$/))) {
    x0 = +mm[1].replace('−', '-');
    a = 0;
    g = Math.exp;
  } else if ((mm = s.match(/^\((\d+\.?\d*)\)<sup>(\d+)<\/sup>$/))) {
    x0 = +mm[1];
    a = Math.round(x0);
    const p = +mm[2];
    g = x => Math.pow(x, p);
  } else return null;
  const L = g(a) + deriv(g, a, 1e-3 * Math.max(1, Math.abs(a))) * (x0 - a);
  return checkNum(q, L);
});
check('m137_linerr', q => {
  const h = q.prompt,
    t = strip(h);
  let m;
  const unitOf = o => o;
  const bound = (M, x, a) => (M / 2) * (x - a) * (x - a);
  if (
    (m = t.match(
      /^Estimating √(\d+\.?\d*) with L\(x\) at a = (\d+)\. On \[.*?\], \|f″\(x\)\| = (.+?) ≤ (.+?)\. What error bound/
    ))
  ) {
    const x = +m[1],
      a = +m[2];
    const fpp = mkf(m[3].replace(/x\^3\/2/, 'x^(3/2)'));
    const M = evalNum(m[4].replace(/·/g, '*'));
    if (!Number.isFinite(M)) return null;
    if (fpp) {
      for (let i = 0; i <= 200; i++) {
        const xx = a + ((x - a) * i) / 200;
        if (fpp({ x: xx }) > M * (1 + 1e-9)) return `the stated bound M is smaller than |f″| at ${xx}`;
      }
    }
    return checkNum(q, bound(M, x, a));
  }
  if ((m = t.match(/^Use the linear approximation of f\(x\) = √x at a = (\d+) to estimate √(\d+\.?\d*)\. Using/))) {
    const a = +m[1],
      x = +m[2];
    let M = 0;
    for (let i = 0; i <= 400; i++) {
      const xx = a + ((x - a) * i) / 400;
      M = Math.max(M, Math.abs(deriv2(Math.sqrt, xx, 1e-2 * Math.max(1, xx) * 0.1)));
    }
    return checkNum(q, bound(M, x, a), 0.01);
  }
  if ((m = h.match(/^L\(x\) for ([^]*?) at a = (−?\d+), used to estimate ([^]*?), gives…/))) {
    const f = fnOfX(m[1].replace(/<\/?b>/g, ''));
    const est = mkf(m[3]);
    if (!f || !est) return null;
    const a = +m[2].replace('−', '-'),
      v = est({});
    // the estimate point x0 is the argument: √26 → 26, e^0.1 → 0.1; recover it by inverting f
    let x0;
    if (/√/.test(m[3])) x0 = v * v;
    else if (/^e/.test(m[3])) x0 = Math.log(v);
    else return null;
    const L = f(a) + deriv(f, a) * (x0 - a),
      tv = f(x0);
    const want = Math.abs(L - tv) < 1e-12 ? 'the exact value' : L > tv ? 'an overestimate' : 'an underestimate';
    const mk = options(q).find(o => o.correct);
    if (isNotaQ(q))
      return options(q).some(o => o.text === want) ? `"None of the above" is marked but "${want}" is listed` : true;
    return mk.text === want ? true : `marked "${mk.text}", L ${L} vs f ${tv}: ${want}`;
  }
  if (
    (m = h.match(
      /^The linear approximation of f\(x\) = ([^]*?) at a = (−?[\d.]+) is used to estimate f\((−?[\d.]+)\)\. The estimate is…/
    ))
  ) {
    const f = fnOfX(m[1]);
    if (!f) return null;
    const a = +m[2].replace('−', '-'),
      x0 = +m[3].replace('−', '-');
    const L = f(a) + deriv(f, a) * (x0 - a),
      tv = f(x0);
    const want = Math.abs(L - tv) < 1e-12 ? 'exactly right' : L > tv ? 'an overestimate' : 'an underestimate';
    const os = options(q);
    if (isNotaQ(q))
      return os.some(o => o.text === want) ? `"None of the above" is marked but "${want}" is listed` : true;
    const mk = os.find(o => o.correct);
    return mk.text === want ? true : `marked "${mk.text}", but L = ${L} and f = ${tv}: ${want}`;
  }
  if (
    (m = h.match(
      /^The linear approximation of f at a = (−?[\d.]+) is used to estimate f\((−?[\d.]+)\)\. To bound the error/
    ))
  ) {
    const p1 = +m[1].replace('−', '-'),
      p2 = +m[2].replace('−', '-');
    const lo = Math.min(p1, p2),
      hi = Math.max(p1, p2);
    const ok = o => {
      const z = o.text.match(/^\[(−?[\d.]+), (−?[\d.]+)\]$/);
      return !!z && +z[1].replace('−', '-') === lo && +z[2].replace('−', '-') === hi;
    };
    const os = options(q).filter(o => !NA(o)),
      hits = os.filter(ok);
    if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but ${hits[0].text} is the interval` : true;
    const mk = os.find(o => o.correct);
    return ok(mk) ? true : `marked ${mk.text}, the interval between a and x is [${lo}, ${hi}]`;
  }
  if (
    (m = h.match(
      /^Use the linear approximation of f\(x\) = ([^]*?) at a = (−?[\d.]+) to estimate f\((−?[\d.]+)\)\. On \[.*?\], \|f″\(x\)\| = ([^]*?)\. What error bound/
    ))
  ) {
    const a = +m[2].replace('−', '-'),
      x0 = +m[3].replace('−', '-');
    let gtxt = m[4],
      cap = null,
      z;
    if ((z = gtxt.match(/^([^]*?) ≤ [^]*? < (\d+)$/))) {
      gtxt = z[1];
      cap = +z[2];
    }
    const g = mkf(gtxt.replace(/x<sup>(\d)\/(\d)<\/sup>/g, 'x<sup>$1/$2</sup>'));
    const f = fnOfX(m[1]);
    if (!g || !f) return null;
    // the stated |f″| must really be |f″|
    for (const xx of [a, (a + x0) / 2, x0])
      if (!close(Math.abs(deriv2(f, xx)), g({ x: xx }), 1e-5))
        return `stated |f″| = ${gtxt} is not |f″| of ${m[1]} at x = ${xx}`;
    let M = 0;
    for (let i = 0; i <= 400; i++) M = Math.max(M, g({ x: a + ((x0 - a) * i) / 400 }));
    if (cap != null) M = cap;
    return checkNum(q, bound(M, x0, a), 0.01);
  }
  if (/The error \|f\(x\) − Lₐ\(x\)\| is bounded by/.test(t)) {
    const os = options(q);
    const good = o => /M\/2\)?\s*\(x − a\)(\^2|²)|M\(x − a\)(\^2|²)\/2/.test(o.text);
    if (isNotaQ(q)) return os.some(good) ? 'the correct bound is listed but nota is marked' : true;
    return good(os.find(o => o.correct)) ? true : 'marked bound is not (M/2)(x − a)²';
  }
  return null;
});
check('m137_newton', q => {
  const h = q.prompt,
    t = strip(h);
  let m;
  const step = (f, x) => x - f(x) / deriv(f, x, 1e-4);
  if (
    (m = h.match(/^Newton's Method on f\(x\) = ([^]*?) with x₁ = (−?[\d.]+)\. Find x([₂₃₄])\./)) ||
    (m = h.match(
      /^Apply (?:one step of|Newton's Method twice to|Newton's Method) (?:Newton's Method )?(?:to )?f\(x\) = ([^]*?), starting from x₁ = (−?[\d.]+)\. What is x([₂₃₄])\?/
    ))
  ) {
    const f = fnOfX(m[1]);
    if (!f) return null;
    let x = +m[2].replace('−', '-');
    const n = '₂₃₄'.indexOf(m[3]) + 1;
    for (let i = 0; i < n; i++) x = step(f, x);
    return verdict(q, x);
  }
  if (
    (m = t.match(
      /^f\((−?\d+)\) = (−?\d+) and f′\(\1\) = (−?\d+)\. One step of Newton's Method from x₁ = \1 gives x₂ = \?/
    ))
  ) {
    const a = +m[1].replace('−', '-'),
      v = +m[2].replace('−', '-'),
      d = +m[3].replace('−', '-');
    return verdict(q, a - v / d);
  }
  if (
    (m = h.match(/^For f\(x\) = ([^]*?), which starting value x₁ makes Newton's Method fail at the very first step\?/))
  ) {
    const f = fnOfX(m[1]);
    if (!f) return null;
    const ok = o => {
      const z = evalNum(o.text.replace(/^x₁ = /, ''));
      return Number.isFinite(z) && Math.abs(deriv(f, z)) < 1e-9;
    };
    const os = optsOf(q).filter(o => !NA(o)),
      hits = os.filter(ok);
    if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but ${hits[0].text} has f′ = 0` : true;
    const mk = os.find(o => o.correct);
    return ok(mk) ? (hits.length > 1 ? 'two options have f′ = 0' : true) : `marked ${mk.text}, but f′ there is not 0`;
  }
  if ((m = h.match(/with f\(x\) = ([^]*?)\. Which recursion is correct\?/))) {
    const f = fnOfX(m[1]);
    if (!f) return null;
    const rhs = o => mkf(o.html.replace(/x<sub>n<\/sub>/g, 'A').replace(/^x<sub>n\+1<\/sub> = /, ''));
    const pts = [0.7, 1.3, 2.1];
    const ok = o => {
      const g = rhs(o);
      if (!g) return false;
      try {
        return pts.every(A => close(g({ A }), step(f, A), 1e-6));
      } catch (e) {
        return false;
      }
    };
    const os = optsOf(q).filter(o => !NA(o)),
      hits = os.filter(ok);
    if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" is right` : true;
    const mk = os.find(o => o.correct);
    return ok(mk) ? (hits.length > 1 ? 'two recursions are right' : true) : `marked "${mk.text}" is not x − f/f′`;
  }
  return null;
});
check('m137_related', q => {
  const t = strip(q.prompt);
  let m;
  if (/df\/dx/.test(t)) return chainRule(q);
  if ((m = t.match(/radius grows at ([\d.]+) cm\/s\. How fast is its area growing when r = ([\d.]+) cm/)))
    return checkNum(q, 2 * Math.PI * +m[2] * +m[1]);
  if ((m = t.match(/at ([\d.]+) cm³\/s\. How fast is the radius increasing when r = ([\d.]+) cm/)))
    return checkNum(q, +m[1] / (4 * Math.PI * +m[2] * +m[2]));
  if (
    (m = t.match(
      /at ([\d.]+) m³\/min into an inverted cone \(top radius ([\d.]+) m, height ([\d.]+) m\)\. How fast is the water level rising when it is ([\d.]+) m deep/
    ))
  ) {
    const k = +m[2] / +m[3];
    return checkNum(q, +m[1] / (Math.PI * k * k * +m[4] * +m[4]));
  }
  if (
    (m = t.match(
      /A ([\d.]+) m ladder leans on a wall\. The bottom slides away at ([\d.]+) m\/s\. How fast is the top sliding down when the bottom is ([\d.]+) m from the wall/
    ))
  ) {
    const L = +m[1],
      x = +m[3],
      y = Math.sqrt(L * L - x * x);
    return verdict(q, (x * +m[2]) / y);
  }
  return null;
});

// ---------------------------------------------------------------- critical points, extrema, MVT
const sgnChanges = (g, lo = -30, hi = 30) => {
  const out = [];
  const N = 1500,
    xs = [],
    vs = [];
  for (let i = 0; i <= N; i++) {
    xs.push(lo + ((hi - lo) * i) / N);
    vs.push(g(xs[i]));
  }
  for (let i = 1; i <= N; i++) {
    if (vs[i] === 0) {
      if (i < N) out.push({ x: xs[i], from: Math.sign(vs[i - 1]), to: Math.sign(vs[i + 1]) });
    } else if (vs[i - 1] !== 0 && vs[i - 1] * vs[i] < 0) {
      let a = xs[i - 1],
        b = xs[i];
      for (let k = 0; k < 60; k++) {
        const c = (a + b) / 2;
        g(a) * g(c) <= 0 ? (b = c) : (a = c);
      }
      out.push({ x: (a + b) / 2, from: Math.sign(vs[i - 1]), to: Math.sign(vs[i]) });
    }
  }
  return out;
};
check('m137_crit', q => {
  const h = q.prompt;
  let m;
  if (/Second Derivative Test can classify/.test(h)) {
    const ok = o => {
      const f = mkf(o.html.replace(/^f\(x\) = /, ''));
      if (!f) return false;
      const F = x => f({ x });
      const sl = h => (F(h) - F(-h)) / (2 * h),
        sd = h => (F(h) - 2 * F(0) + F(-h)) / (h * h);
      const one = h => (F(h) - F(0)) / h;
      // f′(0) = 0 (and finite from both sides), f″(0) finite and not 0
      return (
        Math.abs(sl(1e-4)) < 1e-3 &&
        Math.abs(one(1e-4)) < 1e-3 &&
        Math.abs(one(1e-6)) < 1e-3 &&
        Math.abs(sd(1e-3) - sd(1e-4)) < 0.01 * Math.abs(sd(1e-3)) &&
        Math.abs(sd(1e-3)) > 0.05
      );
    };
    const os = optsOf(q).filter(o => !NA(o)),
      hits = os.filter(ok);
    if (isNotaQ(q)) return hits.length ? 'nota marked but an option qualifies' : true;
    const mk = os.find(o => o.correct);
    return ok(mk) ? (hits.length > 1 ? 'two options qualify' : true) : `marked "${mk.text}" does not qualify`;
  }
  if (!(m = h.match(/<div class="stem">f\(x\) = ([^]*?)<\/div>\s*<div class="part">Part ([abc])\)<\/div>([^]*)$/)))
    return null;
  const f = fnOfX(m[1]);
  if (!f) return null;
  const d1 = x => deriv(f, x, 1e-3),
    d2 = x => deriv2(f, x, 1e-2);
  let want;
  if (m[2] === 'a') want = sgnChanges(d1).map(r => r.x);
  else if (m[2] === 'b') {
    if (/local <b>maximum<\/b>|local maximum/.test(m[3]))
      want = sgnChanges(d1)
        .filter(r => r.from > 0 && r.to < 0)
        .map(r => r.x);
    else if (/local <b>minimum<\/b>|local minimum/.test(m[3]))
      want = sgnChanges(d1)
        .filter(r => r.from < 0 && r.to > 0)
        .map(r => r.x);
    else return null;
  } else {
    if (!/inflection/.test(m[3])) return null;
    want = sgnChanges(d2).map(r => r.x);
  }
  const set = o =>
    /nowhere/.test(o.text)
      ? []
      : /x =/.test(o.text)
        ? [...o.text.matchAll(/x = (−?[\d/.]+)/g)].map(z => evalNum(z[1].replace('−', '-')))
        : [evalNum(o.text)];
  const eq = (a, b) =>
    a.length === b.length &&
    a
      .slice()
      .sort((x, y) => x - y)
      .every((v, i) => close(v, b.slice().sort((x, y) => x - y)[i], 1e-4));
  const os = options(q).filter(o => !NA(o));
  const hits = os.filter(o => eq(set(o), want));
  if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" is right` : true;
  const mk = os.find(o => o.correct);
  if (!eq(set(mk), want)) return `marked "${mk.text}", expected ${want.map(v => +v.toFixed(4)).join(', ') || 'none'}`;
  return hits.length > 1 ? `"${hits.find(o => !o.correct).text}" is also right` : true;
});
check('m137_absext', q => {
  const m = q.prompt.match(
    /absolute (minimum|maximum)(?: <b>value<\/b>| value) of f\(x\) = ([^]*?) on \[(−?\d+), (−?\d+)\]/
  );
  if (!m) return null;
  const f = fnOfX(m[2]);
  if (!f) return null;
  const a = +m[3].replace('−', '-'),
    b = +m[4].replace('−', '-');
  const sg = m[1] === 'minimum' ? 1 : -1;
  const N = 20000;
  let bi = 0,
    bv = Infinity;
  for (let i = 0; i <= N; i++) {
    const v = sg * f(a + ((b - a) * i) / N);
    if (v < bv) {
      bv = v;
      bi = i;
    }
  }
  let lo = a + ((b - a) * Math.max(bi - 1, 0)) / N,
    hi = a + ((b - a) * Math.min(bi + 1, N)) / N;
  for (let k = 0; k < 80; k++) {
    const m1 = lo + (hi - lo) / 3,
      m2 = hi - (hi - lo) / 3;
    sg * f(m1) < sg * f(m2) ? (hi = m2) : (lo = m1);
  }
  const best = sg * Math.min(sg * f(a), sg * f(b), sg * f((lo + hi) / 2), bv);
  return verdict(q, best);
});
check('m137_mvtc', q => {
  const h = q.prompt;
  let m, f, a, b;
  if (
    (m = h.match(/^Find c in \((−?\d+), (−?\d+)\) with f′\(c\) = [^]*? for f\(x\) = ([^]*?)\.$/)) ||
    (m = h.match(/^Find the c guaranteed by the MVT for f\(x\) = ([^]*?) on \[(−?\d+), (−?\d+)\]\.$/))
  ) {
    if (/^Find c in/.test(h)) [a, b, f] = [m[1], m[2], m[3]];
    else [f, a, b] = [m[1], m[2], m[3]];
  } else return null;
  const F = fnOfX(f);
  if (!F) return null;
  a = +String(a).replace('−', '-');
  b = +String(b).replace('−', '-');
  const slope = (F(b) - F(a)) / (b - a);
  const roots = sgnChanges(x => deriv(F, x, 1e-3) - slope, a + 1e-9, b - 1e-9).map(r => r.x);
  if (!roots.length) return null;
  const os = optsOf(q).filter(o => !NA(o));
  const isRoot = o => roots.some(r => sameVal(o, r));
  const hits = os.filter(isRoot);
  if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" is a valid c` : true;
  const mk = os.find(o => o.correct);
  if (!isRoot(mk)) return `marked ${mk.text}, valid c: ${roots.map(r => +r.toFixed(4)).join(', ')}`;
  const wrongHits = hits.filter(o => !o.correct);
  return wrongHits.length ? `option ${wrongHits[0].text} is also a valid c` : true;
});

// ---------------------------------------------------------------- Taylor polynomials
check('m137_taylor', q => {
  const h = q.prompt;
  let m;
  if (
    (m = h.match(/^What is the coefficient of x<sup>(\d+)<\/sup> in T<sub>(\d+),0<\/sub>\(x\) for f\(x\) = ([^]*?)\?$/))
  ) {
    const c = maclaurin(m[3]);
    return c ? verdict(q, c[+m[1]]) : null;
  }
  if ((m = h.match(/^Find T<sub>(\d+),0<\/sub>\(x\) for f\(x\) = ([^]*?)\.$/))) {
    const deg = +m[1],
      c = maclaurin(m[2]);
    if (!c) return null;
    const ok = o => {
      const s = maclaurin(o.html);
      if (!s) return false;
      for (let i = 0; i < K; i++) {
        const w = i <= deg ? c[i] : 0;
        if (Math.abs(s[i] - w) > 1e-9 * Math.max(1, Math.abs(w))) return false;
      }
      return true;
    };
    const os = optsOf(q).filter(o => !NA(o)),
      hits = os.filter(ok);
    if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" is T${deg}` : true;
    const mk = os.find(o => o.correct);
    return ok(mk)
      ? hits.length > 1
        ? 'two options are right'
        : true
      : `marked "${mk.text}" is not the degree-${deg} Taylor polynomial`;
  }
  return null;
});

// ---------------------------------------------------------------- derivatives of trig / inverse trig / composites
// sample points where f and its derivative are finite (derived from f itself), spread over the domain
const goodPoints = f => {
  const pts = [];
  for (let x = -4; x <= 4; x += 0.03125) {
    const h = 1e-4;
    const a = f(x - h),
      b = f(x),
      c = f(x + h);
    if (
      [a, b, c, f(x - 0.02), f(x + 0.02)].every(Number.isFinite) &&
      Math.abs(b) < 1e6 &&
      Math.abs(a - c) / (2 * h) < 200 &&
      Math.abs(x) > 0.01
    ) {
      const d1 = (c - a) / (2 * h),
        d2 = (f(x + h / 10) - f(x - h / 10)) / (h / 5);
      if (Math.abs(d1 - d2) < 1e-4 * Math.max(1, Math.abs(d1))) pts.push(x);
    }
  }
  if (pts.length < 3) return [];
  const step = Math.max(1, Math.floor(pts.length / 4));
  return [
    pts[0],
    pts[step],
    pts[2 * step],
    pts[Math.min(pts.length - 1, 3 * step)],
    pts[pts.length - 1],
    pts[Math.max(0, pts.length - 4)]
  ].filter((v, i, a) => a.indexOf(v) === i);
};
const trigExtra = q => {
  const h = q.prompt;
  let m;
  if ((m = h.match(/^f\(x\) = ([^]*?)\. (?:Find f′\(|What is f′\()(.+?)\)\??\.?$/))) {
    const f = fnOfX(m[1]),
      a = evalNum(m[2]);
    if (!f || !Number.isFinite(a)) return null;
    return verdict(q, deriv(f, a, 1e-3));
  }
  let body = null;
  if ((m = h.match(/^Find f′\(x\) for f\(x\) = ([^]*?)\.$/))) body = m[1];
  else if ((m = h.match(/d\/dx \[([^]*)\]/))) body = m[1];
  if (body == null) return null;
  const f = fnOfX(body);
  if (!f) return null;
  const pts = goodPoints(f);
  if (!pts.length) return null;
  const want = pts.map(x => deriv(f, x, 1e-3));
  const ok = o => {
    const g = mkf(o.html);
    if (!g) return false;
    try {
      return pts.every((x, i) => close(g({ x }), want[i], 1e-6));
    } catch (e) {
      return false;
    }
  };
  const os = optsOf(q).filter(o => !NA(o)),
    hits = os.filter(ok);
  if (isNotaQ(q)) return hits.length ? `"None of the above" is marked but "${hits[0].text}" is right` : true;
  const mk = os.find(o => o.correct);
  if (!mk || !mkf(mk.html)) return null;
  return ok(mk)
    ? hits.length > 1
      ? 'two options are right: ' + hits.map(o => o.text).join(' | ')
      : true
    : `marked "${mk.text}" is not the derivative`;
};
