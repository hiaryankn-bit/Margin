// ================= More variety for topics that repeated too often =================
// Every question here is written fresh and generated from parameters, so a topic rarely repeats.

// ---------- MATH 135: negating quantified statements ----------
const NX_SETS = ['ℕ', 'ℤ', 'ℚ', 'ℝ'];
const NX_PRED = [
  { p: k => `x &lt; y + ${k}`, n: k => `x ≥ y + ${k}` },
  { p: k => `x + y = ${k}`, n: k => `x + y ≠ ${k}` },
  { p: k => `xy &gt; ${k}`, n: k => `xy ≤ ${k}` },
  { p: k => `y² = x + ${k}`, n: k => `y² ≠ x + ${k}` },
  { p: k => `x ≤ ${k}y`, n: k => `x &gt; ${k}y` },
  { p: k => `|x − y| ≥ ${k}`, n: k => `|x − y| &lt; ${k}` }
];
const NX_FLIP = q => (q === '∀' ? '∃' : '∀');
function gNegQX() {
  const P = pick(NX_PRED),
    k = R(2, 9),
    A = pick(NX_SETS),
    B = pick(NX_SETS);
  const q1 = pick(['∀', '∃']),
    q2 = pick(['∀', '∃']);
  const st = (a, b, pr) => `${a}x ∈ ${A}, ${b}y ∈ ${B}, ${pr}`;
  const right = st(NX_FLIP(q1), NX_FLIP(q2), P.n(k));
  const wrong = [
    st(NX_FLIP(q1), NX_FLIP(q2), P.p(k)),
    st(q1, q2, P.n(k)),
    st(NX_FLIP(q1), q2, P.n(k)),
    `${NX_FLIP(q1)}x ∉ ${A}, ${NX_FLIP(q2)}y ∉ ${B}, ${P.p(k)}`
  ];
  if (q1 !== q2) wrong.push(`${NX_FLIP(q2)}y ∈ ${B}, ${NX_FLIP(q1)}x ∈ ${A}, ${P.n(k)}`);
  return mc(
    `Which statement is the negation of<div class="mx">${st(q1, q2, P.p(k))}</div>`,
    right,
    shuffle(wrong),
    [
      'To negate, move “not” from left to right: each ∀ becomes ∃, each ∃ becomes ∀, and the inner condition is negated.',
      `The order of the quantifiers stays the same, and so do the sets: “x ∈ ${A}” is part of the quantifier, not part of the claim.`,
      `So the negation is <b>${right}</b>.`
    ],
    'Flip every quantifier, keep their order and sets, then negate the condition at the end.'
  );
}
const NX_UN = [
  ['x is even', 'x is odd'],
  ['x is prime', 'x is not prime'],
  ['x² &gt; K', 'x² ≤ K'],
  ['x ≥ K', 'x &lt; K'],
  ['K ∣ x', 'K ∤ x'],
  ['x ≡ 1 (mod K)', 'x ≢ 1 (mod K)']
];
function gNegImpX() {
  const k = R(2, 9);
  const [a, b] = shuffle(NX_UN).slice(0, 2);
  const f = s => s.replace(/K/g, k);
  const S = pick(['ℕ', 'ℤ']);
  const P = f(a[0]),
    nP = f(a[1]),
    Q = f(b[0]),
    nQ = f(b[1]);
  const right = `∃x ∈ ${S}, ${P} and ${nQ}`;
  return mc(
    `Which statement is the negation of<div class="mx">∀x ∈ ${S}, if ${P}, then ${Q}</div>`,
    right,
    [
      `∃x ∈ ${S}, if ${P}, then ${nQ}`,
      `∀x ∈ ${S}, if ${nP}, then ${nQ}`,
      `∃x ∈ ${S}, ${nP} and ${Q}`,
      `∀x ∈ ${S}, ${P} and ${nQ}`,
      `∃x ∈ ${S}, ${nP} or ${nQ}`
    ],
    [
      '“For all x, if P then Q” fails exactly when some x makes P true and Q false.',
      'The negation of an implication is never another implication: ¬(P ⇒ Q) ≡ P ∧ ¬Q.',
      `So the negation is <b>${right}</b>.`
    ],
    'An implication is false only when the hypothesis is true and the conclusion is false.'
  );
}

// ---------- MATH 135: truth of quantified statements ----------
const isSq = k => k > 0 && Number.isInteger(Math.sqrt(k));
function gQuantX() {
  const v = R(0, 7);
  if (v === 0) {
    const S = pick(NX_SETS),
      k = pick([-9, -4, -1, 2, 3, 5, 7, 4, 9, 16, 25, 12]);
    const t = k > 0 && (S === 'ℝ' || isSq(k));
    return tf(
      `∃x ∈ ${S}, x² = ${minus(k)}`,
      t,
      k < 0
        ? `Squares are never negative, so no x works.`
        : t
          ? `x = ${S === 'ℝ' && !isSq(k) ? `√${k}` : Math.sqrt(k)} is in ${S} and works.`
          : `The only solutions are ±√${k}, which are irrational, so none lies in ${S}.`
    );
  }
  if (v === 1) {
    const S = pick(['ℕ', 'ℤ', 'ℝ']),
      k = R(-5, 9);
    const t = S !== 'ℕ';
    return tf(
      `∀x ∈ ${S}, ∃y ∈ ${S}, x + y = ${minus(k)}`,
      t,
      t
        ? `Given x, take y = ${minus(k)} − x, which is in ${S}. Here y may depend on x.`
        : `Take x = ${Math.max(k, 1)}. Then y = ${minus(k)} − x ≤ 0, which is not in ℕ = {1, 2, 3, …}.`
    );
  }
  if (v === 2) {
    const S = pick(NX_SETS),
      k = R(2, 7);
    const t = S === 'ℚ' || S === 'ℝ';
    return tf(
      `∀x ∈ ${S}, ∃y ∈ ${S}, ${k}y = x`,
      t,
      t ? `Given x, y = x/${k} is in ${S}.` : `Take x = 1: then y = 1/${k}, which is not in ${S}.`
    );
  }
  if (v === 3) {
    const S = pick(['ℕ', 'ℤ', 'ℝ']),
      add = Math.random() < 0.5;
    const t = add ? S !== 'ℕ' : true;
    return tf(
      `∃y ∈ ${S}, ∀x ∈ ${S}, ${add ? 'x + y = x' : 'xy = x'}`,
      t,
      add
        ? t
          ? 'y = 0 works for every x, and 0 is in the set.'
          : 'Only y = 0 works, and 0 is not in ℕ = {1, 2, 3, …}.'
        : 'y = 1 works for every x. One y has to work for all x, and it does.'
    );
  }
  if (v === 4) {
    const S = pick(NX_SETS);
    const t = S === 'ℕ' || S === 'ℤ';
    return tf(
      `∀x ∈ ${S}, x² ≥ x`,
      t,
      t
        ? 'For an integer x, either x ≤ 0 (then x² ≥ 0 ≥ x) or x ≥ 1 (then x² = x·x ≥ x).'
        : 'Counterexample: x = 1/2 gives x² = 1/4 &lt; 1/2.'
    );
  }
  if (v === 5) {
    const k = R(2, 9),
      m = R(10, 99) * pick([1, -1]);
    const t = m % k === 0;
    return tf(
      `∃x ∈ ℤ, ${k}x = ${minus(m)}`,
      t,
      t
        ? `x = ${minus(m / k)} works, because ${k} ∣ ${minus(m)}.`
        : `${k} ∤ ${minus(m)}, so ${minus(m)}/${k} is not an integer.`
    );
  }
  if (v === 6) {
    const md = R(3, 8),
      r = R(1, md - 1);
    const sq = [...new Set(Array.from({ length: md }, (_, i) => (i * i) % md))].sort((a, b) => a - b);
    const t = sq.includes(r);
    return tf(
      `∃n ∈ ℕ, n² ≡ ${r} (mod ${md})`,
      t,
      `Squares mod ${md} only depend on n mod ${md}. Checking n ≡ 0, …, ${md - 1} gives n² ≡ ${sq.join(', ')}. ${t ? `${r} is on the list.` : `${r} never appears.`}`
    );
  }
  const S = pick(['ℕ', 'ℤ', 'ℝ']),
    a = Math.random() < 0.5;
  const t = a ? S !== 'ℕ' : S === 'ℕ';
  return tf(
    a ? `∀x ∈ ${S}, ∃y ∈ ${S}, y &lt; x` : `∃x ∈ ${S}, ∀y ∈ ${S}, x ≤ y`,
    t,
    a
      ? t
        ? 'Given x, y = x − 1 is smaller and in the set.'
        : 'x = 1 fails: no natural number is less than 1.'
      : t
        ? 'x = 1 is at most every natural number.'
        : `${S} has no smallest element: for any x, y = x − 1 is smaller.`
  );
}

// ---------- MATH 135: RSA concepts with small numbers ----------
const RSA_P = [3, 5, 7, 11, 13, 17, 19, 23];
function rsaPQ() {
  const [p, q] = shuffle(RSA_P).slice(0, 2);
  return { p, q, n: p * q, f: (p - 1) * (q - 1) };
}
function gRsaX() {
  const v = R(0, 4),
    { p, q, n, f } = rsaPQ();
  if (v === 0) {
    const ok = [],
      bad = [];
    for (let e = 2; e < f; e++) (gcd(e, f) === 1 ? ok : bad).push(e);
    const e = pick(ok);
    return mc(
      `In RSA with p = ${p} and q = ${q}, which of these could be the public exponent e?`,
      String(e),
      shuffle(bad).slice(0, 4).map(String),
      [
        `φ(n) = (p − 1)(q − 1) = ${p - 1} × ${q - 1} = ${f}.`,
        `e must satisfy 1 &lt; e &lt; φ(n) and gcd(e, ${f}) = 1, so that e has an inverse d mod ${f}.`,
        `gcd(${e}, ${f}) = 1, and each other option shares a factor with ${f}.`
      ],
      'e needs an inverse modulo φ(n).'
    );
  }
  if (v === 1) {
    let e;
    do e = R(3, f - 1);
    while (gcd(e, f) !== 1);
    const d = inv(e, f);
    const ok = [`(e, n) = (${e}, ${n})`];
    return mc(
      `Alice picks p = ${p}, q = ${q}, e = ${e}, and computes d = ${d}. What does she publish?`,
      ok[0],
      [`(d, n) = (${d}, ${n})`, `(e, φ(n)) = (${e}, ${f})`, `(p, q) = (${p}, ${q})`, `(e, d) = (${e}, ${d})`],
      [
        'The public key is (e, n). Anyone can use it to encrypt.',
        `d, p, q and φ(n) = ${f} stay secret: knowing any of them lets someone find d and decrypt.`
      ],
      'Which numbers does someone need to encrypt, but can’t be used to decrypt?'
    );
  }
  if (v === 2) {
    const big = n + R(0, 40);
    const small = shuffle(Array.from({ length: n - 2 }, (_, i) => i + 2)).slice(0, 4);
    return mc(
      `Bob’s public key is (e, n) with n = ${n}. Which of these <b>can’t</b> be sent as a message M?`,
      String(big),
      small.map(String),
      [
        `Messages must satisfy 0 ≤ M &lt; n = ${n}: decryption returns M mod n, so a larger M can’t be recovered.`,
        `${big} ≥ ${n}, so it would come back as ${big % n}.`
      ],
      'Decryption gives back a remainder mod n.'
    );
  }
  if (v === 3) {
    return nq(`An attacker learns n = ${n} and φ(n) = ${f}. Since n − φ(n) + 1 = p + q, what is p + q?`, p + q, {
      int: true,
      wrong: [n - f, n + f, n - f - 1],
      steps: [
        'φ(n) = (p − 1)(q − 1) = pq − p − q + 1 = n − (p + q) + 1.',
        `So p + q = n − φ(n) + 1 = ${n} − ${f} + 1 = ${p + q}.`,
        'With p + q and pq both known, p and q are the roots of t² − (p + q)t + n = 0. That’s why φ(n) must stay secret.'
      ],
      hint: 'Expand (p − 1)(q − 1).'
    });
  }
  let e;
  do e = R(3, f - 1);
  while (gcd(e, f) !== 1);
  const d = inv(e, f);
  return nq(
    `In RSA with p = ${p}, q = ${q} and e = ${e}, what is the private exponent d (with 0 &lt; d &lt; φ(n))?`,
    d,
    {
      int: true,
      wrong: [inv(e, n) || d + 2, f - d, d + 1, d - 1].filter(x => x > 0),
      steps: [
        `φ(n) = ${p - 1} × ${q - 1} = ${f}.`,
        `d is the inverse of e mod φ(n): ${e}d ≡ 1 (mod ${f}).`,
        `Check: ${e} × ${d} = ${e * d} = ${Math.floor((e * d) / f)} × ${f} + 1.`
      ],
      hint: 'Solve ed ≡ 1 (mod φ(n)) with the Extended Euclidean Algorithm.'
    }
  );
}

// ---------- MATH 137: absolute values and the triangle inequality ----------
const xm = (a, v = 'x') => (a === 0 ? v : a > 0 ? `${v} − ${a}` : `${v} + ${-a}`);
function gTriX() {
  const v = R(0, 4);
  if (v === 0) {
    const a = R(-9, 9),
      r = R(1, 6);
    return mc(
      `Which set equals {x ∈ ℝ : |x ${a < 0 ? '+' : '−'} ${Math.abs(a)}| &lt; ${r}}?`,
      `(${minus(a - r)}, ${minus(a + r)})`,
      [
        `(${minus(-a - r)}, ${minus(-a + r)})`,
        `[${minus(a - r)}, ${minus(a + r)}]`,
        `(${minus(a - r)}, ${minus(a + r)}]`,
        `(${minus(r - a)}, ${minus(r + a)})`
      ],
      [
        `|x − a| &lt; r ⇔ a − r &lt; x &lt; a + r. Here a = ${minus(a)} and r = ${r}.`,
        'The inequality is strict, so the endpoints are not included.'
      ],
      '|x − a| is the distance from x to a.'
    );
  }
  if (v === 1) {
    const k = R(2, 5),
      b = R(-9, 9),
      r = R(1, 9);
    const lo = (b - r) / k,
      hi = (b + r) / k;
    const fm = x => minus(Number.isInteger(x) ? String(x) : frac2(b - (x === lo ? r : -r), k));
    return mc(
      `Solve |${k}x ${b < 0 ? '+' : '−'} ${Math.abs(b)}| ≤ ${r}.`,
      `${fm(lo)} ≤ x ≤ ${fm(hi)}`,
      [
        `${minus(String(b - r))} ≤ x ≤ ${minus(String(b + r))}`,
        `${fm(lo)} &lt; x &lt; ${fm(hi)}`,
        `x ≤ ${fm(lo)} or x ≥ ${fm(hi)}`,
        `${frac2(-b - r, k)} ≤ x ≤ ${frac2(-b + r, k)}`
      ],
      [
        `−${r} ≤ ${xm(b, k + 'x')} ≤ ${r}.`,
        `${b >= 0 ? `Add ${b}` : `Subtract ${-b}`}: ${minus(b - r)} ≤ ${k}x ≤ ${minus(b + r)}. Divide by ${k}.`
      ],
      'Unpack |u| ≤ r as −r ≤ u ≤ r.'
    );
  }
  if (v === 2) {
    const a = R(-6, 6),
      b = R(-6, 6),
      s = R(1, 3);
    const M = s + Math.abs(a + b);
    const opts = [M, Math.abs(a + b), Math.abs(a + b) + 2 * s, s + Math.abs(a) + Math.abs(b), Math.abs(M - 2 * s)];
    return mc(
      `Suppose |x ${a < 0 ? '+' : '−'} ${Math.abs(a)}| &lt; ${s}. What is the <b>smallest</b> M with |x ${b < 0 ? '−' : '+'} ${Math.abs(b)}| &lt; M for every such x?`,
      String(M),
      [...new Set(opts.slice(1).map(String))].filter(x => x !== String(M)),
      [
        `|${xm(-b)}| = |(${xm(a)}) + (${minus(a + b)})| ≤ |${xm(a)}| + ${Math.abs(a + b)} &lt; ${s} + ${Math.abs(a + b)} = ${M}.`,
        `It can’t be smaller: x can get as close as we like to ${minus(a + (a + b >= 0 ? s : -s))}, where |${xm(-b)}| approaches ${M}.`,
        'This is the bounding step in an ε–δ proof.'
      ],
      'Add and subtract the centre, then use the triangle inequality.'
    );
  }
  if (v === 3) {
    const a = R(-5, 5),
      b = a + R(-4, 4),
      r = R(1, 3),
      s = Math.max(1, Math.abs(a - b) + r + R(-1, 1));
    const t = Math.abs(a - b) + r <= s;
    return tf(
      `For all x ∈ ℝ, if |${xm(a)}| &lt; ${r}, then |${xm(b)}| &lt; ${s}.`,
      t,
      t
        ? `|${xm(b)}| ≤ |${xm(a)}| + |${minus(a)} − (${minus(b)})| &lt; ${r} + ${Math.abs(a - b)} ≤ ${s}.`
        : `x close to ${minus(a + (a >= b ? r : -r))} satisfies the hypothesis, but |${xm(b)}| is then close to ${Math.abs(a - b) + r} ≥ ${s}.`
    );
  }
  const k = R(2, 9),
    c = R(-9, 9),
    a = R(-5, 5);
  return mc(
    `To prove lim<sub>x→${minus(a)}</sub> (${k}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}) = ${minus(k * a + c)} from the definition, which δ works for every ε &gt; 0?`,
    `δ = ε/${k}`,
    [`δ = ${k}ε`, 'δ = ε', `δ = ${k}/ε`, `δ = ε − ${k}`],
    [
      `|(${k}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}) − (${minus(k * a + c)})| = ${k}|${xm(a)}|.`,
      `If |${xm(a)}| &lt; ε/${k}, this is &lt; ${k} × ε/${k} = ε.`,
      `δ = ε − ${k} is negative for small ε, and ${k}ε, ε and ${k}/ε are too big when ε is small.`
    ],
    'Rewrite |f(x) − L| in terms of |x − a|.'
  );
}
const frac2 = (n, d) => {
  const g = gcd(n, d) || 1;
  let a = n / g,
    b = d / g;
  if (b < 0) ((a = -a), (b = -b));
  return minus(b === 1 ? String(a) : `${a}/${b}`);
};

// ---------- PHYS 121: units, conversions, significant figures ----------
const UCONV = [
  ['g/cm³', 'kg/m³', 1000, '1 m = 100 cm, so 1 cm³ = 10<sup>−6</sup> m³, and 1 g = 10<sup>−3</sup> kg'],
  ['cm³', 'm³', 1e-6, '1 cm = 10<sup>−2</sup> m, so 1 cm³ = (10<sup>−2</sup>)³ m³'],
  ['mm²', 'm²', 1e-6, '1 mm = 10<sup>−3</sup> m, so 1 mm² = (10<sup>−3</sup>)² m²'],
  ['L', 'm³', 1e-3, '1 L = 1000 cm³ = 10<sup>−3</sup> m³'],
  ['m/s', 'km/h', 3.6, '1 m/s = 3600 m/h = 3.6 km/h'],
  ['rev/min', 'rad/s', (2 * Math.PI) / 60, '1 rev = 2π rad and 1 min = 60 s'],
  ['μs', 's', 1e-6, 'μ means 10<sup>−6</sup>'],
  ['kN/cm²', 'Pa', 1e7, '1 kN = 10³ N and 1 cm² = 10<sup>−4</sup> m², so 1 kN/cm² = 10⁷ N/m²']
];
const UDIM = [
  ['F = kx', 'k', 'kg/s²', ['kg·m/s²', 'kg/s', 'N·m']],
  ['F = bv (linear drag)', 'b', 'kg/s', ['kg·m/s', 'kg/m', 'N·s²/m']],
  ['F = cv² (quadratic drag)', 'c', 'kg/m', ['kg/s', 'kg·m/s²', 'kg·s/m']],
  ['τ = Iα', 'I', 'kg·m²', ['kg·m/s²', 'kg·m²/s²', 'N·m']],
  ['F = Gm₁m₂/r²', 'G', 'm³/(kg·s²)', ['N·m/kg', 'kg·m/s²', 'm²/(kg·s)']],
  ['p = mv', 'p', 'kg·m/s', ['kg·m/s²', 'N/s', 'kg·m²/s']],
  ['P = Fv', 'P', 'kg·m²/s³', ['kg·m/s²', 'kg·m²/s²', 'N/s']],
  ['L = Iω', 'L', 'kg·m²/s', ['kg·m²/s²', 'kg·m/s', 'N·m']]
];
function gUnitsX() {
  const v = R(0, 3);
  if (v === 0) {
    const [a, b, f, why] = pick(UCONV);
    const x = R(12, 980) / 10;
    return nq(`Convert ${x} ${a} to ${b}.`, x * f, {
      s: 3,
      unit: b,
      wrong: [x / f, x * f * 10, (x * f) / 10, x * f * 100],
      steps: [`${why}.`, `${x} ${a} × ${sig(f, 3)} = ${sig(x * f, 3)} ${b}.`],
      hint: 'Multiply by conversion factors equal to 1, so the old units cancel.'
    });
  }
  if (v === 1) {
    const [eq, sym, u, w] = pick(UDIM);
    return mc(
      `In ${eq}, what are the SI units of ${sym}?`,
      u,
      w,
      ['Write every other quantity in base units (N = kg·m/s²), then solve for the unknown’s units.', `${sym}: ${u}.`],
      'Both sides of an equation must have the same units.'
    );
  }
  if (v === 2) {
    const sa = R(2, 4),
      sb = R(2, 4);
    const a = Number((R(11, 99) / 10).toPrecision(sa)),
      b = Number((R(101, 999) / 100).toPrecision(sb));
    const as = a.toPrecision(sa),
      bs = b.toPrecision(sb);
    const div = Math.random() < 0.5;
    const val = div ? a / b : a * b,
      s = Math.min(sa, sb);
    const opts = [
      sig(val, s),
      sig(val, Math.max(sa, sb) + 1),
      sig(val, Math.max(1, s - 1)),
      sig(val, Math.max(sa, sb))
    ];
    return mc(
      `${as} ${div ? '÷' : '×'} ${bs} should be reported as…`,
      opts[0],
      [...new Set(opts.slice(1))].filter(x => x !== opts[0]),
      [
        `${as} has ${sa} significant figures and ${bs} has ${sb}.`,
        `In ${div ? 'division' : 'multiplication'} the answer keeps the smaller number, ${s}: ${opts[0]}.`
      ],
      'Multiplying or dividing: keep the fewest significant figures.'
    );
  }
  const ax = R(1, 9) * pick([1, -1]),
    ay = R(1, 9) * pick([1, -1]);
  let th = (Math.atan2(ay, ax) * 180) / Math.PI;
  if (th < 0) th += 360;
  const ref = (Math.atan(Math.abs(ay / ax)) * 180) / Math.PI;
  return nq(
    `A vector has components (${minus(ax)}, ${minus(ay)}). What angle does it make, counterclockwise, with the +x axis?`,
    th,
    {
      s: 3,
      unit: '°',
      wrong: [ref, 180 - ref, 360 - th, th + 90].filter(x => Math.abs(x - th) > 1),
      steps: [
        `tan⁻¹(|${ay}|/|${ax}|) = ${sig(ref, 3)}° is only the angle to the nearest x axis.`,
        `The vector is in quadrant ${ax > 0 ? (ay > 0 ? 'I' : 'IV') : ay > 0 ? 'II' : 'III'}, so the angle from +x is ${sig(th, 3)}°.`
      ],
      hint: 'Sketch it first: the calculator’s tan⁻¹ only gives −90° to 90°.'
    }
  );
}

// ---------- PHYS 121L: linearising models from the experiments ----------
const LINM = [
  {
    m: 'T = 2π√(L/g) (pendulum)',
    plot: 'T² against L',
    slope: '4π²/g',
    wrong: ['T against L', 'T against L²', 'log T against L']
  },
  {
    m: 'T = 2π√(m/k) (mass on a spring)',
    plot: 'T² against m',
    slope: '4π²/k',
    wrong: ['T against m', 'T against √k', 'T² against 1/m']
  },
  {
    m: 'y = ½gt² (dropped from rest)',
    plot: 'y against t²',
    slope: 'g/2',
    wrong: ['y against t', '√y against t²', 'y² against t']
  },
  {
    m: 'v² = 2gh (dropped from rest)',
    plot: 'v² against h',
    slope: '2g',
    wrong: ['v against h', 'v against h²', 'v² against √h']
  },
  {
    m: 'y = Ax<sup>n</sup>, with n unknown',
    plot: 'ln y against ln x',
    slope: 'n',
    wrong: ['y against xⁿ', 'ln y against x', 'y against ln x']
  }
];
function gLinX() {
  const v = R(0, 2);
  if (v === 0) {
    const M = pick(LINM);
    return mc(
      `The model is ${M.m}. What should you plot to get a straight line?`,
      M.plot,
      M.wrong,
      [
        `Rearrange so one side is a variable times a constant: the plot ${M.plot} is a line through the origin${M.slope === 'n' ? ' (with intercept ln A)' : ''}, with slope ${M.slope}.`
      ],
      'Make the model look like y = mx + b.'
    );
  }
  if (v === 1) {
    const g = R(965, 990) / 100;
    const kind = pick(['pend', 'fall', 'v2']);
    const slope = kind === 'pend' ? (4 * Math.PI ** 2) / g : kind === 'fall' ? g / 2 : 2 * g;
    const sl = Number(slope.toPrecision(4));
    const gv = kind === 'pend' ? (4 * Math.PI ** 2) / sl : kind === 'fall' ? 2 * sl : sl / 2;
    const plot =
      kind === 'pend'
        ? 'T² (s²) against L (m)'
        : kind === 'fall'
          ? 'y (m) against t² (s²)'
          : 'v² (m²/s²) against h (m)';
    const unit = kind === 'pend' ? 's²/m' : kind === 'fall' ? 'm/s²' : 'm/s²';
    return nq(`A best-fit line of ${plot} has slope ${sl} ${unit}. What value of g does it give?`, gv, {
      s: 3,
      unit: 'm/s²',
      wrong: [sl, kind === 'pend' ? sl / (4 * Math.PI ** 2) : sl / 2, kind === 'fall' ? sl : sl * 2, gv / 2].filter(
        x => Math.abs(x - gv) > 0.05
      ),
      steps: [
        kind === 'pend'
          ? 'T² = (4π²/g) L, so slope = 4π²/g and g = 4π²/slope.'
          : kind === 'fall'
            ? 'y = (g/2) t², so slope = g/2 and g = 2 × slope.'
            : 'v² = 2g h, so slope = 2g and g = slope/2.',
        `g = ${sig(gv, 3)} m/s².`
      ],
      hint: 'Write the model in the form of the plot, then match the slope.'
    });
  }
  const g = R(960, 995) / 100,
    sl = Number(((4 * Math.PI ** 2) / g).toPrecision(4)),
    dsl = Number(((sl * R(5, 30)) / 1000).toPrecision(2));
  const gv = (4 * Math.PI ** 2) / sl,
    dg = (gv * dsl) / sl;
  return nq(
    `A pendulum fit of T² against L gives slope ${sl} ± ${dsl} s²/m. With g = 4π²/slope, what is the uncertainty in g?`,
    dg,
    {
      s: 2,
      unit: 'm/s²',
      wrong: [dsl, 4 * Math.PI ** 2 * dsl, dg * 2, dg / 2],
      steps: [
        'For g = c/m, the relative uncertainties are equal: δg/g = δm/m.',
        `g = ${sig(gv, 4)} m/s², δg = ${sig(gv, 4)} × ${dsl}/${sl} = ${sig(dg, 2)} m/s².`
      ],
      hint: 'Dividing by a quantity: relative uncertainties carry over.'
    }
  );
}

xAdd('m135', 'neg', 0.6, gNegQX, gNegImpX);
xAdd('m135', 'quant', 0.6, gQuantX);
xAdd('m135', 'rsac', 0.6, gRsaX);
xAdd('m137', 'tri', 0.6, gTriX);
xAdd('phys', 'units', 0.6, gUnitsX);
xAdd('phlab', 'expts', 0.55, gLinX);
