// ===== Extra question generators and bank items for MATH 137 (course id 'm137') =====
// Owner: the MATH 137 squad.
// Loads after every course file and before questions/examfmt, so topics extended here still get the course's
// real test format applied. Use xAdd(cid, nodeId, weight, ...generators) and xNode(cid, worldId, node, after)
// from questions/examx.js to extend topics; never edit other files.
// Every name here starts with m7 / M7 so nothing clashes with the shared global scope.

const m7S = '<sub>n</sub>';
const m7an = `a${m7S}`;
const m7xp = p => (p === 0 ? '1' : p === 1 ? 'x' : `x<sup>${p}</sup>`);
// n/d · x^p without its sign (n, d > 0)
function m7mono(n, d, p, v = 'x') {
  const g = gcd(n, d) || 1;
  n /= g;
  d /= g;
  if (p === 0) return d === 1 ? `${n}` : `${n}/${d}`;
  const pw = p === 1 ? v : `${v}<sup>${p}</sup>`;
  const top = (n === 1 ? '' : n) + pw;
  return d === 1 ? top : `${top}/${d}`;
}
// signed sum of [n, d, p] terms
function m7sum(terms, v = 'x') {
  let s = '';
  for (const [n, d, p] of terms) {
    if (n === 0) continue;
    const t = m7mono(Math.abs(n), Math.abs(d), p, v);
    const neg = n < 0 !== d < 0;
    s += s ? (neg ? ` − ${t}` : ` + ${t}`) : neg ? `−${t}` : t;
  }
  return s || '0';
}
const m7u = a => (a === 0 ? 'x' : lin(a));
const m7lin = (m, b, v = 'x') =>
  poly(
    [
      [m, 1],
      [b, 0]
    ],
    v
  );
const m7cut = (a, k) => shuffle(a.filter(Boolean)).slice(0, k);

// ======================================================================
// Big-O
// ======================================================================
function m7bigOPoly() {
  const atInf = Math.random() < 0.35;
  const ps = shuffle([1, 2, 3, 4, 5, 6])
    .slice(0, 2)
    .sort((a, b) => b - a);
  const f = poly(ps.map(p => [pick([1, 2, 3, 4, 5, -1, -2, -3]), p]));
  const q = R(1, 6),
    lo = Math.min(...ps),
    hi = Math.max(...ps);
  const truth = atInf ? hi <= q : lo >= q;
  return tf(
    `${f} = O(${m7xp(q)}) as x → ${atInf ? '∞' : '0'}`,
    truth,
    atInf
      ? `As x → ∞ the highest power ${m7xp(hi)} dominates, so the sum is O(xⁿ) exactly when ${hi} ≤ n. Here n = ${q}.`
      : `As x → 0 the lowest power ${m7xp(lo)} dominates (higher powers are smaller near 0), so the sum is O(xⁿ) exactly when ${lo} ≥ n. Here n = ${q}.`,
    'Near 0 the smallest power matters most; near ∞ the largest one does.'
  );
}
function m7bigOSeries() {
  const k = R(2, 5);
  const T = [
    () => ({
      f: `e<sup>${k}x</sup>`,
      ok: [
        [1, 1, 0],
        [k, 1, 1],
        [k * k, 2, 2]
      ],
      o: 3,
      bad: [
        [
          [1, 1, 0],
          [k, 1, 1],
          [k * k, 1, 2]
        ],
        [
          [1, 1, 0],
          [k, 1, 1],
          [k, 2, 2]
        ],
        [
          [1, 1, 0],
          [k, 1, 1],
          [-k * k, 2, 2]
        ]
      ],
      why: `eᵘ = 1 + u + u²/2 + O(u³) with u = ${k}x.`
    }),
    () => ({
      f: `sin(${k}x)`,
      ok: [
        [k, 1, 1],
        [-(k ** 3), 6, 3]
      ],
      o: 5,
      bad: [
        [
          [k, 1, 1],
          [-(k ** 3), 1, 3]
        ],
        [
          [k, 1, 1],
          [-k, 6, 3]
        ],
        [
          [k, 1, 1],
          [k ** 3, 6, 3]
        ]
      ],
      why: `sin u = u − u³/6 + O(u⁵) with u = ${k}x, and (${k}x)³ = ${k ** 3}x³.`
    }),
    () => ({
      f: `cos(${k}x)`,
      ok: [
        [1, 1, 0],
        [-k * k, 2, 2]
      ],
      o: 4,
      bad: [
        [
          [1, 1, 0],
          [-k * k, 1, 2]
        ],
        [
          [1, 1, 0],
          [-k, 2, 2]
        ],
        [
          [1, 1, 0],
          [k * k, 2, 2]
        ]
      ],
      why: `cos u = 1 − u²/2 + O(u⁴) with u = ${k}x.`
    }),
    () => ({
      f: `ln(1 + ${k}x)`,
      ok: [
        [k, 1, 1],
        [-k * k, 2, 2]
      ],
      o: 3,
      bad: [
        [
          [k, 1, 1],
          [-k * k, 1, 2]
        ],
        [
          [k, 1, 1],
          [k * k, 2, 2]
        ],
        [
          [k, 1, 1],
          [-k, 2, 2]
        ]
      ],
      why: `ln(1 + u) = u − u²/2 + O(u³) with u = ${k}x.`
    }),
    () => ({
      f: `1/(1 − ${k}x)`,
      ok: [
        [1, 1, 0],
        [k, 1, 1],
        [k * k, 1, 2]
      ],
      o: 3,
      bad: [
        [
          [1, 1, 0],
          [k, 1, 1],
          [k * k, 2, 2]
        ],
        [
          [1, 1, 0],
          [-k, 1, 1],
          [k * k, 1, 2]
        ],
        [
          [1, 1, 0],
          [k, 1, 1],
          [k, 1, 2]
        ]
      ],
      why: `1/(1 − u) = 1 + u + u² + O(u³) with u = ${k}x.`
    })
  ];
  const t = pick(T)();
  const eq = (terms, o) => `${t.f} = ${m7sum(terms)} + O(${m7xp(o)})`;
  return mc(
    'Which statement is correct as x → 0?',
    eq(t.ok, t.o),
    [...t.bad.map(b => eq(b, t.o)), eq(t.ok, t.o + 1)],
    [
      t.why,
      `So ${eq(t.ok, t.o)}. The next term is a non-zero multiple of ${m7xp(t.o)}, so the error is not O(${m7xp(t.o + 1)}).`
    ],
    'Substitute into the known series and keep track of the powers of the constant and the factorials.'
  );
}
function m7bigOLim() {
  const a = R(2, 5);
  let b = R(1, 5);
  if (b === a) b = a + 1;
  const C = [
    [
      `(e<sup>${a}x</sup> − 1 − ${a}x)/x<sup>2</sup>`,
      (a * a) / 2,
      [a * a, a / 2, -(a * a) / 2],
      `e<sup>${a}x</sup> = 1 + ${a}x + ${m7mono(a * a, 2, 2)} + O(x³), so the top is ${m7mono(a * a, 2, 2)} + O(x³).`
    ],
    [
      `(sin(${a}x) − ${a}x)/x<sup>3</sup>`,
      -(a ** 3) / 6,
      [a ** 3 / 6, -(a ** 3), -a / 6],
      `sin(${a}x) = ${a}x − ${m7mono(a ** 3, 6, 3)} + O(x⁵), so the top is −${m7mono(a ** 3, 6, 3)} + O(x⁵).`
    ],
    [
      `(1 − cos(${a}x))/x<sup>2</sup>`,
      (a * a) / 2,
      [a * a, -(a * a) / 2, a / 2],
      `cos(${a}x) = 1 − ${m7mono(a * a, 2, 2)} + O(x⁴), so the top is ${m7mono(a * a, 2, 2)} + O(x⁴).`
    ],
    [
      `(ln(1 + ${a}x) − ${a}x)/x<sup>2</sup>`,
      -(a * a) / 2,
      [(a * a) / 2, -(a * a), -a / 2],
      `ln(1 + ${a}x) = ${a}x − ${m7mono(a * a, 2, 2)} + O(x³), so the top is −${m7mono(a * a, 2, 2)} + O(x³).`
    ],
    [
      `(e<sup>${a}x</sup> − 1)/${b === 1 ? 'sin x' : `sin(${b}x)`}`,
      a / b,
      [b / a, a, a * b],
      `Top = ${a}x + O(x²) and bottom = ${b}x + O(x³), so the ratio is (${a} + O(x))/(${b} + O(x²)).`
    ],
    [
      `(1 − cos(${a}x))/(x ${b === 1 ? 'sin x' : `sin(${b}x)`})`,
      (a * a) / (2 * b),
      [(a * a) / b, a / (2 * b), (a * a) / 2],
      `Top = ${m7mono(a * a, 2, 2)} + O(x⁴) and bottom = x(${b}x + O(x³)) = ${b}x² + O(x⁴).`
    ]
  ];
  const [e, v, w, st] = pick(C);
  return nqf(`Use big-O (Taylor) expansions to find lim<sub>x→0</sub> ${e}.`, v, {
    wrong: [...w, 0],
    steps: [st, `Divide through by the lowest power: the limit is ${FF(v)}.`],
    hint: 'Expand the top (and bottom) to the first non-zero term, then compare powers.'
  });
}
function m7bigOOrder() {
  const a = R(2, 5),
    p = R(0, 3);
  const G = [
    [`sin(${a}x)`, 1, `${a}x`],
    [`1 − cos(${a}x)`, 2, m7mono(a * a, 2, 2)],
    [`e<sup>${a}x</sup> − 1`, 1, `${a}x`],
    [`e<sup>${a}x</sup> − 1 − ${a}x`, 2, m7mono(a * a, 2, 2)],
    [`sin(${a}x) − ${a}x`, 3, `−${m7mono(a ** 3, 6, 3)}`],
    [`ln(1 + ${a}x)`, 1, `${a}x`],
    [`ln(1 + ${a}x) − ${a}x`, 2, `−${m7mono(a * a, 2, 2)}`]
  ];
  const [g, o, lead] = pick(G);
  const f = p === 0 ? g : `${m7xp(p)}(${g})`;
  const n = p + o;
  return nq(`What is the largest integer n such that ${f} = O(xⁿ) as x → 0?`, n, {
    int: true,
    wrong: [n + 1, n - 1, o, n + 2],
    nonneg: true,
    steps: [
      `${g} = ${lead} + (higher powers), so it behaves like ${m7xp(o)} near 0.`,
      p
        ? `Multiplying by ${m7xp(p)} gives a non-zero multiple of ${m7xp(n)} plus higher powers.`
        : 'Its first non-zero term decides the order.',
      `So it is O(${m7xp(n)}) but not O(${m7xp(n + 1)}): n = ${n}.`
    ],
    hint: 'Find the first non-zero term of the expansion.'
  });
}

// ======================================================================
// Divergence Test
// ======================================================================
// a random term aₙ with its limit: kind 'num' (L ≠ 0), 'zero', 'inf' or 'dne'
function m7term() {
  const k = R(2, 6);
  switch (R(0, 14)) {
    case 0:
    case 1:
    case 2: {
      const d = R(1, 3),
        e = R(1, 3),
        p = R(1, 6),
        q = R(1, 6),
        r = R(1, 9),
        s = R(1, 9);
      const a = `(${poly(
        [
          [p, d],
          [r, 0]
        ],
        'n'
      )})/(${poly(
        [
          [q, e],
          [s, 0]
        ],
        'n'
      )})`;
      const why = `Divide the top and bottom by n${e > 1 ? `<sup>${e}</sup>` : ''}`;
      if (d === e) return { a, kind: 'num', L: FF(p / q), why: `${why}: the limit is ${FF(p / q)}.` };
      if (d < e)
        return { a, kind: 'zero', why: `${why}: the top tends to 0 and the bottom to ${q}, so the limit is 0.` };
      return { a, kind: 'inf', why: `The top has the higher power of n, so a${m7S} → ∞.` };
    }
    case 3:
      return {
        a: `(1 + ${k}/n)<sup>n</sup>`,
        kind: 'num',
        L: `e<sup>${k}</sup>`,
        why: `(1 + x/n)ⁿ → eˣ, so the limit is e<sup>${k}</sup>.`
      };
    case 4:
      return {
        a: `n sin(${k}/n)`,
        kind: 'num',
        L: `${k}`,
        why: `n sin(${k}/n) = ${k}·sin(${k}/n)/(${k}/n) → ${k}·1 = ${k}.`
      };
    case 5:
      return { a: `cos(${k}/n)`, kind: 'num', L: '1', why: `${k}/n → 0, so cos(${k}/n) → cos 0 = 1.` };
    case 6:
      return { a: `sin(${k}/n)`, kind: 'zero', why: `${k}/n → 0, so sin(${k}/n) → sin 0 = 0.` };
    case 7:
      return Math.random() < 0.5
        ? { a: `${k}ⁿ/n!`, kind: 'zero', why: `n! eventually outgrows ${k}ⁿ, so the terms → 0.` }
        : { a: `n!/${k}ⁿ`, kind: 'inf', why: `n! eventually outgrows ${k}ⁿ, so the terms → ∞.` };
    case 8: {
      const p = R(1, 3);
      return {
        a: `ln(n)/n${p > 1 ? `<sup>${p}</sup>` : ''}`,
        kind: 'zero',
        why: 'ln n grows more slowly than any positive power of n, so the terms → 0.'
      };
    }
    case 9:
      return { a: `arctan(${k}n)`, kind: 'num', L: 'π/2', why: `${k}n → ∞, so arctan(${k}n) → π/2.` };
    case 10: {
      const p = R(1, 5),
        q = R(1, 5),
        r = R(1, 9);
      return {
        a: `(−1)<sup>n</sup>·${p === 1 ? '' : p}n/(${q === 1 ? '' : q}n + ${r})`,
        kind: 'dne',
        why: `Even terms → ${FF(p / q)} and odd terms → −${FF(p / q)}, so the terms have no limit.`
      };
    }
    case 11: {
      const r = R(1, 9);
      return { a: `(−1)<sup>n</sup>/(n + ${r})`, kind: 'zero', why: `|a${m7S}| = 1/(n + ${r}) → 0, so a${m7S} → 0.` };
    }
    case 12: {
      const p = R(2, 9);
      let q = R(2, 9);
      if (q === p) q = p + 1;
      return p > q
        ? { a: `(${p}/${q})ⁿ`, kind: 'inf', why: `The ratio ${p}/${q} &gt; 1, so the terms → ∞.` }
        : { a: `(${p}/${q})ⁿ`, kind: 'zero', why: `The ratio ${p}/${q} is between 0 and 1, so the terms → 0.` };
    }
    case 13:
      return {
        a: `√(n<sup>2</sup> + ${k}n) − n`,
        kind: 'num',
        L: FF(k / 2),
        why: `Multiply by the conjugate: ${k}n/(√(n² + ${k}n) + n) → ${k}/2 = ${FF(k / 2)}.`
      };
    default:
      return { a: `e<sup>${k}/n</sup>`, kind: 'num', L: '1', why: `${k}/n → 0, so e<sup>${k}/n</sup> → e⁰ = 1.` };
  }
}
const m7SER = a => `Σ<sub>n=1</sub><sup>∞</sup> ${a}`;
function m7divTest() {
  const t = m7term();
  const S = `Σ a${m7S}`,
    lim = `lim a${m7S}`;
  const zero = `The test is inconclusive, since ${lim} = 0.`;
  let right, wrong;
  if (t.kind === 'zero') {
    right = zero;
    wrong = [
      `${S} converges, since ${lim} = 0.`,
      `${S} diverges, since ${lim} = 0.`,
      `${S} diverges, since ${lim} = 1 ≠ 0.`
    ];
  } else {
    right =
      t.kind === 'num'
        ? `${S} diverges, since ${lim} = ${t.L} ≠ 0.`
        : t.kind === 'inf'
          ? `${S} diverges, since a${m7S} → ∞.`
          : `${S} diverges, since ${lim} does not exist.`;
    wrong = [
      zero,
      `${S} converges, since ${lim} = 0.`,
      t.kind === 'num' ? `${S} converges to ${t.L}.` : `The test is inconclusive, since ${lim} ≠ 0.`,
      `${S} converges, since a${m7S} is bounded.`
    ];
  }
  return mc(
    `Let a${m7S} = ${t.a}. What does the Divergence Test say about ${m7SER(`a${m7S}`)}?`,
    right,
    m7cut(wrong, 4),
    [
      t.why,
      t.kind === 'zero'
        ? 'The terms tend to 0, and then the Divergence Test says nothing either way.'
        : 'The terms do not tend to 0, so the series diverges.'
    ],
    'Find lim aₙ. Only a non-zero (or non-existent) limit lets the test conclude anything.'
  );
}
function m7divPick() {
  const wantDiv = Math.random() < 0.6;
  const good = t => (wantDiv ? t.kind !== 'zero' : t.kind === 'zero');
  let r,
    g = 0;
  do r = m7term();
  while (!good(r) && g++ < 50);
  const others = [],
    seen = new Set([r.a]);
  for (let i = 0; i < 80 && others.length < 3; i++) {
    const t = m7term();
    if (!good(t) && !seen.has(t.a)) {
      seen.add(t.a);
      others.push(t);
    }
  }
  return mc(
    wantDiv
      ? 'For which series does the Divergence Test prove divergence?'
      : 'For which series is the Divergence Test inconclusive?',
    m7SER(r.a),
    others.map(t => m7SER(t.a)),
    [r.why, ...others.map(t => t.why)],
    'Compute the limit of each term. The test only concludes when the limit is not 0.'
  );
}
function m7divTF() {
  const t = m7term();
  return tf(
    `${m7SER(t.a)} diverges by the Divergence Test.`,
    t.kind !== 'zero',
    t.why +
      (t.kind === 'zero'
        ? ' The terms tend to 0, so the test cannot show divergence.'
        : ' The terms do not tend to 0.'),
    'Find the limit of the terms first.'
  );
}
function m7divUse() {
  const c = R(2, 9),
    p = R(-9, 9) || 4,
    q = R(1, 9);
  return nqf(`${m7SER(`a${m7S}`)} converges. Find lim<sub>n→∞</sub> (${c}a${m7S} ${pm(p)})/(a${m7S} + ${q}).`, p / q, {
    wrong: [(c + p) / (1 + q), c, p, 0],
    steps: [
      `A convergent series has terms tending to 0 (the contrapositive of the Divergence Test), so a${m7S} → 0.`,
      `Limit laws: (${c}·0 ${pm(p)})/(0 + ${q}) = ${FF(p / q)}.`
    ],
    hint: 'If Σ aₙ converges, what must aₙ do?'
  });
}

// ======================================================================
// EVT & IVT traps
// ======================================================================
const M7EVT_OPT = [
  'Yes: f is continuous on a closed, bounded interval.',
  'No guarantee: f is not continuous on the whole interval.',
  'No guarantee: the interval is not closed and bounded.',
  'No guarantee: f is not differentiable at the endpoints.'
];
function m7evtApply() {
  const a = R(-4, 1),
    b = a + R(2, 5);
  const P = poly([
    [1, 3],
    [R(-5, 5), 2],
    [R(-6, 6), 1],
    [R(-9, 9), 0]
  ]);
  let f, I, ans, why;
  switch (R(0, 5)) {
    case 0:
      [f, I, ans, why] = [
        P,
        `[${a}, ${b}]`,
        0,
        'Polynomials are continuous everywhere and the interval is closed and bounded, so the EVT applies.'
      ];
      break;
    case 1:
      [f, I, ans, why] = [
        P,
        pick([`(${a}, ${b})`, `[${a}, ${b})`, `(${a}, ${b}]`]),
        2,
        'f is continuous, but the EVT needs a closed interval; on an interval that is not closed a max or min may not be attained.'
      ];
      break;
    case 2: {
      const c = R(a + 1, b - 1),
        k = R(1, 9);
      [f, I, ans, why] = [
        `${k}/(${m7u(c)})`,
        `[${a}, ${b}]`,
        1,
        `f is not defined (not continuous) at x = ${c}, which lies inside [${a}, ${b}].`
      ];
      break;
    }
    case 3: {
      const c = pick([a - R(1, 3), b + R(1, 3)]),
        k = R(1, 9);
      [f, I, ans, why] = [
        `${k}/(${m7u(c)})`,
        `[${a}, ${b}]`,
        0,
        `The only problem point x = ${c} is outside [${a}, ${b}], so f is continuous on the closed interval.`
      ];
      break;
    }
    case 4: {
      const k = R(1, 9);
      [f, I, ans, why] = [
        `1/(x<sup>2</sup> + ${k})`,
        pick(['(−∞, ∞)', `[${a}, ∞)`]),
        2,
        'The interval is not bounded, so the EVT does not apply (even though this f happens to have a maximum).'
      ];
      break;
    }
    default: {
      const ok = Math.random() < 0.5;
      [f, I, ans, why] = ok
        ? ['tan x', '[0, 1]', 0, 'tan x is continuous on [0, 1] since π/2 ≈ 1.57 is outside it.']
        : ['tan x', '[0, 2]', 1, 'tan x is undefined at π/2 ≈ 1.57, which lies in [0, 2].'];
    }
  }
  return mc(
    `Let f(x) = ${f} on I = ${I}. Does the Extreme Value Theorem guarantee that f attains an absolute maximum and minimum on I?`,
    M7EVT_OPT[ans],
    M7EVT_OPT.filter((_, i) => i !== ans),
    [why],
    'EVT: continuous on a closed, bounded interval [a, b].'
  );
}
function m7ivtCount() {
  const n = R(5, 7);
  const v = [];
  for (let i = 0; i <= n; i++) v.push((Math.random() < 0.5 ? -1 : 1) * R(1, 9));
  let s = 0;
  for (let i = 0; i < n; i++) if (v[i] * v[i + 1] < 0) s++;
  const neg = v.filter(x => x < 0).length;
  return nq(
    `f is continuous on [0, ${n}] and ${v.map((x, i) => `f(${i}) = ${minus(x)}`).join(', ')}. What is the least number of roots f must have in (0, ${n})?`,
    s,
    {
      int: true,
      nonneg: true,
      wrong: [s + 1, s - 1, neg, n - s],
      steps: [
        'Each sign change between consecutive points gives a root in between (IVT), and these intervals do not overlap.',
        `Sign changes: ${s}. A continuous function can have exactly that many roots, so ${s} is the least.`
      ],
      hint: 'Count the sign changes between neighbouring values.'
    }
  );
}
function m7ivtWhere() {
  for (let g = 0; g < 60; g++) {
    const b = R(-6, 3),
      c = R(-9, 9);
    const f = x => x ** 3 + b * x + c;
    const iv = [];
    let zero = false;
    for (let k = -3; k < 3; k++) {
      if (f(k) === 0) zero = true;
      iv.push([k, f(k) * f(k + 1) < 0]);
    }
    if (f(3) === 0 || zero) continue;
    const yes = iv.filter(x => x[1]),
      no = iv.filter(x => !x[1]);
    if (yes.length !== 1 || no.length < 3) continue;
    const s = poly([
        [1, 3],
        [b, 1],
        [c, 0]
      ]),
      k = yes[0][0];
    return mc(
      `Let f(x) = ${s}. On which interval does the Intermediate Value Theorem guarantee a root of f?`,
      `[${k}, ${k + 1}]`,
      shuffle(no).map(x => `[${x[0]}, ${x[0] + 1}]`),
      [
        `Values: ${[-3, -2, -1, 0, 1, 2, 3].map(x => `f(${x}) = ${minus(f(x))}`).join(', ')}.`,
        `Only on [${k}, ${k + 1}] does f change sign, and f is continuous, so the IVT gives a root there.`
      ],
      'Look for a sign change at the endpoints.'
    );
  }
  return m7ivtCount();
}
function m7ivtValue() {
  const a = R(-3, 2),
    b = a + R(1, 4),
    p = R(-9, 3),
    q = p + R(4, 12);
  const [fa, fb] = Math.random() < 0.5 ? [p, q] : [q, p];
  const right = R(p + 1, q - 1);
  return mc(
    `f is continuous on [${a}, ${b}], f(${a}) = ${minus(fa)} and f(${b}) = ${minus(fb)}. Which value must f take somewhere in [${a}, ${b}]?`,
    minus(right),
    m7cut([p - R(1, 4), q + R(1, 4), q + R(5, 9), p - R(5, 9)].map(minus), 3),
    [
      `By the IVT, f takes every value between ${minus(p)} and ${minus(q)}. Only ${minus(right)} is guaranteed; values outside that range may or may not be taken.`
    ],
    'IVT: every value between f(a) and f(b).'
  );
}
function m7ivtTrap() {
  const a = R(-5, 0),
    b = a + R(2, 6),
    c = R(a + 1, b - 1),
    k = R(1, 9);
  if (Math.random() < 0.5)
    return tf(
      minus(`f(x) = ${k}/(${m7u(c)}) has f(${a}) &lt; 0 &lt; f(${b}), so by the IVT f has a root in (${a}, ${b}).`),
      false,
      `f is not continuous at x = ${minus(c)}, so the IVT does not apply. In fact ${k}/(${m7u(c)}) is never 0.`,
      'Check the continuity hypothesis.'
    );
  const p = R(1, 5);
  const f = x => x ** 3 + p * x - c;
  const lo = Math.min(f(a), f(b)) < 0 && Math.max(f(a), f(b)) > 0;
  return tf(
    `f(x) = ${poly([
      [1, 3],
      [p, 1],
      [-c, 0]
    ])} has f(${minus(a)}) = ${minus(f(a))} and f(${minus(b)}) = ${minus(f(b))}, so by the IVT f has a root in (${minus(a)}, ${minus(b)}).`,
    lo,
    lo
      ? 'f is a polynomial, so continuous on the closed interval, and its endpoint values have opposite signs: the IVT gives a root.'
      : 'The endpoint values do not have opposite signs, so the IVT gives nothing here.',
    'IVT needs continuity on [a, b] and a sign change.'
  );
}

// ======================================================================
// Discontinuity types
// ======================================================================
const M7DT = [
  'removable discontinuity',
  'jump discontinuity',
  'infinite discontinuity',
  'oscillating discontinuity',
  'no discontinuity: f is continuous there'
];
const m7dtQ = (prompt, ans, why) =>
  mc(
    prompt,
    M7DT[ans],
    m7cut(
      M7DT.filter((_, i) => i !== ans),
      3
    ),
    why,
    'Compare the left limit, the right limit and f(a).'
  );
function m7discPiece() {
  const a = R(-3, 4),
    m1 = R(-4, 4),
    b1 = R(-6, 6),
    quad = Math.random() < 0.4;
  const Lv = quad ? a * a + b1 : m1 * a + b1;
  const left = quad
    ? poly([
        [1, 2],
        [b1, 0]
      ])
    : m7lin(m1, b1);
  const m2 = R(-4, 4) || 2,
    type = R(0, 2); // 0 removable, 1 jump, 2 continuous
  const Rv = type === 1 ? Lv + (Math.random() < 0.5 ? -1 : 1) * R(1, 5) : Lv;
  const b2 = Rv - m2 * a;
  const v = type === 0 ? Lv + (Math.random() < 0.5 ? -1 : 1) * R(1, 4) : type === 2 ? Lv : pick([Lv, Rv, Lv + Rv + 1]);
  const prompt = `f(x) = ${left} for x &lt; ${a}, f(${a}) = ${minus(v)}, and f(x) = ${m7lin(m2, b2)} for x &gt; ${a}.`;
  const st = [`Left limit: ${minus(Lv)}. Right limit: ${minus(Rv)}. f(${a}) = ${minus(v)}.`];
  if (type === 1 && Math.random() < 0.4)
    return nq(
      `${prompt} How big is the jump at x = ${a}, i.e. |lim<sub>x→${minus(a)}⁺</sub> f(x) − lim<sub>x→${minus(a)}⁻</sub> f(x)|?`,
      Math.abs(Rv - Lv),
      {
        int: true,
        pos: true,
        wrong: [Math.abs(v - Lv) || Rv + Lv, Math.abs(Rv - Lv) + 1, Math.abs(Rv + Lv)],
        steps: st,
        hint: 'Plug x = a into each piece.'
      }
    );
  if (type === 0 && Math.random() < 0.4)
    return nq(`${prompt} What value should f(${a}) have to make f continuous at x = ${a}?`, Lv, {
      int: true,
      wrong: [v, Lv + 1, Lv - 1, m2 * a],
      steps: [...st, `Redefine f(${a}) = ${minus(Lv)}, the common limit.`],
      hint: 'Continuity needs f(a) = the limit.'
    });
  const why =
    type === 0
      ? 'The one-sided limits agree, so the limit exists, but it is not f(a): removable.'
      : type === 1
        ? 'The one-sided limits are different finite numbers: a jump.'
        : 'Both one-sided limits equal f(a): continuous.';
  return m7dtQ(`${prompt} What happens at x = ${a}?`, [0, 1, 4][type], [...st, why]);
}
function m7discRat() {
  let a, b, c;
  do {
    a = R(-5, 5);
    b = R(-5, 5);
    c = R(-5, 5);
  } while (a === b || a === c || b === c);
  const num = poly([
      [1, 2],
      [-(a + b), 1],
      [a * b, 0]
    ]),
    den = poly([
      [1, 2],
      [-(a + c), 1],
      [a * c, 0]
    ]);
  const prompt = `f(x) = (${num})/(${den}).`;
  const fact = `f(x) = (${m7u(a)})(${m7u(b)})/((${m7u(a)})(${m7u(c)})).`;
  const lv = (a - b) / (a - c);
  const r = R(0, 2);
  if (r === 0)
    return nqf(`${prompt} f has a removable discontinuity at x = ${a}. What is lim<sub>x→${minus(a)}</sub> f(x)?`, lv, {
      wrong: [(a - c) / (a - b), 0, (a + b) / (a + c), -lv],
      steps: [
        fact,
        `Cancel (${m7u(a)}) for x ≠ ${a}: f(x) = (${m7u(b)})/(${m7u(c)}) → (${a} − ${par(b)})/(${a} − ${par(c)}) = ${FF(lv)}.`
      ],
      hint: 'Factor and cancel.'
    });
  return r === 1
    ? m7dtQ(`${prompt} What kind of discontinuity does f have at x = ${a}?`, 0, [
        fact,
        `The factor (${m7u(a)}) cancels, so the limit at ${a} exists (${FF(lv)}), but f(${a}) is undefined: removable.`
      ])
    : m7dtQ(`${prompt} What kind of discontinuity does f have at x = ${c}?`, 2, [
        fact,
        `At x = ${c} the denominator → 0 while the top → ${minus((c - a) * (c - b))} ≠ 0: vertical asymptote.`
      ]);
}
function m7discSpecial() {
  const a = R(-4, 4),
    k = R(2, 9),
    c = R(-5, 5);
  const u = `${m7u(a)}`;
  const C = [
    () =>
      m7dtQ(`f(x) = ${pick(['sin', 'cos'])}(${k}/(${u})) for x ≠ ${a}, and f(${a}) = 0. What happens at x = ${a}?`, 3, [
        `As x → ${a}, ${k}/(${u}) → ±∞, so f keeps swinging between −1 and 1: no one-sided limit exists.`
      ]),
    () =>
      m7dtQ(`f(x) = (${u})sin(1/(${u})) for x ≠ ${a}, and f(${a}) = 0. What happens at x = ${a}?`, 4, [
        `Squeeze: |f(x)| ≤ |${u}| → 0, so the limit is 0 = f(${a}).`
      ]),
    () =>
      m7dtQ(`f(x) = (${u})sin(1/(${u})) for x ≠ ${a}, and f(${a}) = ${k}. What happens at x = ${a}?`, 0, [
        `Squeeze: |f(x)| ≤ |${u}| → 0, so the limit is 0, but f(${a}) = ${k}: removable.`
      ]),
    () =>
      m7dtQ(`f(x) = ${k}|${u}|/(${u}) ${pm(c)} for x ≠ ${a}, and f(${a}) = ${minus(c)}. What happens at x = ${a}?`, 1, [
        `From the right f = ${k + c}, from the left f = ${minus(c - k)}: different one-sided limits.`
      ]),
    () =>
      m7dtQ(
        `f(x) = ${k}/(${u})<sup>2</sup> ${pm(c)} for x ≠ ${a}, and f(${a}) = ${minus(c)}. What happens at x = ${a}?`,
        2,
        [`f → +∞ from both sides: vertical asymptote.`]
      )
  ];
  return pick(C)();
}

// ======================================================================
// MVT consequences
// ======================================================================
function m7mvtBound() {
  const a = R(-3, 3),
    b = a + R(1, 5),
    p = R(-9, 9),
    m = R(-4, 2),
    M = m + R(1, 6);
  const big = Math.random() < 0.5;
  const v = p + (big ? M : m) * (b - a);
  return nq(
    `f is differentiable on ℝ, f(${a}) = ${minus(p)}, and ${minus(m)} ≤ f′(x) ≤ ${M} for all x. What is the ${big ? 'largest' : 'smallest'} possible value of f(${b})?`,
    v,
    {
      int: true,
      wrong: [p + (big ? m : M) * (b - a), p + (big ? M : m), (big ? M : m) * (b - a), v + (big ? 1 : -1)],
      steps: [
        `MVT on [${a}, ${b}]: f(${b}) − f(${a}) = f′(c)(${b} − ${par(a)}) = ${b - a}f′(c) for some c.`,
        `So f(${b}) = ${minus(p)} + ${b - a}f′(c), and f′(c) is at most ${M}, at least ${minus(m)}.`,
        `${big ? 'Largest' : 'Smallest'}: ${minus(p)} + ${b - a}·${par(big ? M : m)} = ${minus(v)}. (f(x) = ${minus(p)} + ${big ? M : m}(x − ${par(a)}) attains it.)`
      ],
      hint: 'Write f(b) − f(a) = f′(c)(b − a).'
    }
  );
}
function m7mvtLip() {
  const c = R(1, 5),
    k = R(2, 6);
  const [f, d] = pick([
    [`${K(c)}sin(${k}x)`, `${c * k}cos(${k}x)`],
    [`${K(c)}cos(${k}x)`, `−${c * k}sin(${k}x)`],
    [`${K(c)}arctan(${k}x)`, `${c * k}/(1 + ${k * k}x<sup>2</sup>)`]
  ]);
  return nq(
    `f(x) = ${f}. What is the smallest constant K for which the MVT argument gives |f(x) − f(y)| ≤ K|x − y| for all x, y?`,
    c * k,
    {
      int: true,
      pos: true,
      wrong: [c, k, c * k * k, c + k],
      steps: [
        `MVT: f(x) − f(y) = f′(t)(x − y) for some t between them.`,
        `f′(x) = ${d}, and the largest value of |f′| is ${c * k} (reached at x = 0).`,
        `So K = ${c * k}.`
      ],
      hint: 'K is the largest value of |f′|.'
    }
  );
}
function m7mvtSqrt() {
  const a = R(2, 9),
    h = R(1, 2 * a - 1),
    n = a * a + h;
  const v = a + h / (2 * a);
  return nqf(
    `Apply the MVT to f(x) = √x on [${a * a}, ${n}]: √${n} − ${a} = ${h}/(2√c) for some c in (${a * a}, ${n}). Using c &gt; ${a * a}, what upper bound for √${n} does this give?`,
    v,
    {
      wrong: [a + h / (4 * a), a + h / (2 * a * a), a + h / (2 * n), a],
      steps: [
        `c &gt; ${a * a} ⇒ √c &gt; ${a} ⇒ ${h}/(2√c) &lt; ${h}/${2 * a}.`,
        `So √${n} &lt; ${a} + ${FF(h / (2 * a))} = ${FF(v)}.`
      ],
      hint: 'A bigger √c makes the fraction smaller.'
    }
  );
}
function m7mvtSame() {
  if (Math.random() < 0.5) {
    const a = R(-3, 3),
      b = a + R(1, 6),
      p = R(-9, 9),
      q = R(-9, 9),
      r = R(-9, 9);
    return nq(
      `f′(x) = g′(x) for all x ∈ ℝ, f(${a}) = ${minus(p)}, g(${a}) = ${minus(q)} and g(${b}) = ${minus(r)}. Find f(${b}).`,
      r + p - q,
      {
        int: true,
        wrong: [r, r - p + q, p, p + r],
        steps: [
          `(f − g)′ = 0, so f − g is constant (MVT): f − g = ${minus(p)} − ${par(q)} = ${minus(p - q)}.`,
          `f(${b}) = g(${b}) + ${par(p - q)} = ${minus(r + p - q)}.`
        ],
        hint: 'f′ = g′ means f = g + C.'
      }
    );
  }
  const p = R(-9, 9),
    s = R(-5, 5) || 3,
    t = R(2, 6);
  return nq(`f″(x) = 0 for all x, f(0) = ${minus(p)} and f′(0) = ${minus(s)}. Find f(${t}).`, p + s * t, {
    int: true,
    wrong: [p + s, p * t + s, s * t, p],
    steps: [
      `f″ = 0 ⇒ f′ is constant = ${minus(s)} (MVT consequence).`,
      `Then (f(x) − ${par(s)}x)′ = 0, so f(x) = ${minus(s)}x + ${par(p)}.`,
      `f(${t}) = ${minus(p + s * t)}.`
    ],
    hint: 'Apply "zero derivative ⇒ constant" twice.'
  });
}
function m7mvtRoots() {
  const m = pick([1, 2, 3]),
    k = R(1, 9),
    c = R(-9, 9) || 5;
  const deg = 2 * m + 1;
  return mc(
    `How many real roots does f(x) = ${poly([
      [1, deg],
      [k, 1],
      [c, 0]
    ])} have?`,
    'Exactly one',
    [`Exactly ${deg === 3 ? 5 : 3}`, 'None', `Exactly ${deg}`, 'At least two'],
    [
      `Existence: f(x) → −∞ as x → −∞ and → ∞ as x → ∞, and f is continuous, so the IVT gives a root.`,
      `Uniqueness: f′(x) = ${deg}x<sup>${deg - 1}</sup> + ${k} &gt; 0. Two roots would give f′(c) = 0 by Rolle's Theorem, which is impossible.`
    ],
    "IVT for existence, Rolle's Theorem for uniqueness."
  );
}

// ======================================================================
// Trig & inverse trig derivatives (symbolic chain rule)
// ======================================================================
const m7wrap = s => (/ [+−] /.test(s) && !/^√\(/.test(s) ? `(${s})` : s);
function m7inner() {
  const k = R(2, 5),
    n = R(2, 4),
    b = R(1, 9);
  return pick([
    { s: `${k}x`, s2: `${k * k}x<sup>2</sup>`, dn: `${k}`, dd: '', d: `${k}`, f: x => k * x, fp: () => k },
    {
      s: `x<sup>${n}</sup>`,
      s2: `x<sup>${2 * n}</sup>`,
      dn: `${n}${m7xp(n - 1)}`,
      dd: '',
      d: `${n}${m7xp(n - 1)}`,
      f: x => x ** n,
      fp: x => n * x ** (n - 1)
    },
    {
      s: `e<sup>${k}x</sup>`,
      s2: `e<sup>${2 * k}x</sup>`,
      dn: `${k}e<sup>${k}x</sup>`,
      dd: '',
      d: `${k}e<sup>${k}x</sup>`,
      f: x => Math.exp(k * x),
      fp: x => k * Math.exp(k * x)
    },
    { s: 'ln x', s2: '(ln x)<sup>2</sup>', dn: '', dd: 'x', d: '1/x', f: Math.log, fp: x => 1 / x },
    { s: '√x', s2: 'x', dn: '', dd: '2√x', d: '1/(2√x)', f: Math.sqrt, fp: x => 1 / (2 * Math.sqrt(x)) },
    {
      s: `${k}x + ${b}`,
      s2: `(${k}x + ${b})<sup>2</sup>`,
      dn: `${k}`,
      dd: '',
      d: `${k}`,
      f: x => k * x + b,
      fp: () => k
    }
  ]);
}
const M7OUT = [
  { n: 'sin', sg: 1, num: u => `cos(${u.s})`, den: () => '', f: Math.sin, fp: Math.cos },
  { n: 'cos', sg: -1, num: u => `sin(${u.s})`, den: () => '', f: Math.cos, fp: x => -Math.sin(x) },
  {
    n: 'tan',
    sg: 1,
    num: u => `sec<sup>2</sup>(${u.s})`,
    den: () => '',
    f: Math.tan,
    fp: x => 1 / Math.cos(x) ** 2,
    alt: { sg: 1, num: u => `sec(${u.s}) tan(${u.s})`, den: () => '' }
  },
  {
    n: 'sec',
    sg: 1,
    num: u => `sec(${u.s}) tan(${u.s})`,
    den: () => '',
    f: x => 1 / Math.cos(x),
    fp: x => Math.sin(x) / Math.cos(x) ** 2,
    alt: { sg: 1, num: u => `sec<sup>2</sup>(${u.s})`, den: () => '' }
  },
  {
    n: 'csc',
    sg: -1,
    num: u => `csc(${u.s}) cot(${u.s})`,
    den: () => '',
    f: x => 1 / Math.sin(x),
    fp: x => -Math.cos(x) / Math.sin(x) ** 2,
    alt: { sg: -1, num: u => `csc<sup>2</sup>(${u.s})`, den: () => '' }
  },
  {
    n: 'cot',
    sg: -1,
    num: u => `csc<sup>2</sup>(${u.s})`,
    den: () => '',
    f: x => 1 / Math.tan(x),
    fp: x => -1 / Math.sin(x) ** 2,
    alt: { sg: -1, num: u => `csc(${u.s}) cot(${u.s})`, den: () => '' }
  },
  {
    n: 'arcsin',
    sg: 1,
    num: () => '',
    den: u => `√(1 − ${u.s2})`,
    f: Math.asin,
    fp: x => 1 / Math.sqrt(1 - x * x),
    alt: { sg: 1, num: () => '', den: u => `1 + ${u.s2}` },
    nosq: u => `√(1 − ${m7wrap(u.s)})`
  },
  {
    n: 'arccos',
    sg: -1,
    num: () => '',
    den: u => `√(1 − ${u.s2})`,
    f: Math.acos,
    fp: x => -1 / Math.sqrt(1 - x * x),
    alt: { sg: -1, num: () => '', den: u => `1 + ${u.s2}` },
    nosq: u => `√(1 − ${m7wrap(u.s)})`
  },
  {
    n: 'arctan',
    sg: 1,
    num: () => '',
    den: u => `1 + ${u.s2}`,
    f: Math.atan,
    fp: x => 1 / (1 + x * x),
    alt: { sg: 1, num: () => '', den: u => `√(1 − ${u.s2})` },
    nosq: u => `1 + ${u.s}`
  }
];
// sign, numerator factors, denominator factors → text
function m7expr(sg, nums, dens) {
  nums = nums.filter(Boolean).map(s => (/ /.test(s) && !/^(sec|csc|cos|sin)/.test(s) ? `(${s})` : s));
  dens = dens.filter(Boolean);
  let num = '';
  for (const t of nums) num += !num ? t : /^\d+$/.test(num) ? t : ` ${t}`;
  num = num || '1';
  let den = '';
  if (dens.length) {
    const fs = dens.map(d => (dens.length > 1 ? m7wrap(d) : d));
    den = fs.join('');
    if (dens.length > 1 || /^\d/.test(den) || (/ /.test(den) && !/^√\(.*\)$/.test(den))) den = `(${den})`;
  }
  return (sg < 0 ? '−' : '') + num + (den ? `/${den}` : '');
}
function m7trigPart() {
  const o = pick(M7OUT),
    u = m7inner();
  return { o, u, F: `${o.n}(${u.s})`, ans: m7expr(o.sg, [u.dn, o.num(u)], [u.dd, o.den(u)]) };
}
function m7trigChain() {
  const { o, u, F, ans } = m7trigPart();
  const w = [
    m7expr(o.sg, [o.num(u)], [o.den(u)]),
    m7expr(-o.sg, [u.dn, o.num(u)], [u.dd, o.den(u)]),
    o.alt ? m7expr(o.alt.sg, [u.dn, o.alt.num(u)], [u.dd, o.alt.den(u)]) : null,
    o.nosq ? m7expr(o.sg, [u.dn], [u.dd, o.nosq(u)]) : null,
    m7expr(o.sg, [u.s, o.num(u)], [o.den(u)])
  ].filter(x => x && x !== ans);
  const outD = m7expr(o.sg, [o.num({ s: 'u', s2: 'u<sup>2</sup>' })], [o.den({ s: 'u', s2: 'u<sup>2</sup>' })]);
  return mc(
    `Find f′(x) for f(x) = ${F}.`,
    ans,
    shuffle(uniq(w)),
    [`Chain rule with u = ${u.s}: d/du ${o.n}(u) = ${outD}, and u′ = ${u.d}.`, `f′(x) = ${ans}.`],
    'Differentiate the outer function at u, then multiply by u′.'
  );
}
const M7PY = [
  [5, 3],
  [5, 4],
  [13, 5],
  [13, 12],
  [10, 6],
  [10, 8],
  [25, 7],
  [25, 24],
  [17, 8],
  [17, 15]
];
function m7trigNum() {
  const r = R(0, 3);
  if (r === 0) {
    const k = R(1, 5),
      m = pick([1, 2, 3, -1, -2]);
    return nqf(`f(x) = arctan(${K(k)}x). Find f′(${m}).`, k / (1 + k * k * m * m), {
      wrong: [1 / (1 + k * k * m * m), k / (1 + k * m * m), k / (1 + k * m) ** 2, 1 / (1 + m * m)],
      steps: [
        `f′(x) = ${k}/(1 + ${k * k}x²).`,
        `f′(${m}) = ${k}/(1 + ${k * k * m * m}) = ${FF(k / (1 + k * k * m * m))}.`
      ],
      hint: '(arctan u)′ = u′/(1 + u²).'
    });
  }
  if (r === 1) {
    const [a, b] = pick(M7PY),
      s = Math.sqrt(a * a - b * b),
      neg = Math.random() < 0.4;
    const n = neg ? 'arccos' : 'arcsin';
    return nqf(`f(x) = ${n}(x/${a}). Find f′(${b}).`, (neg ? -1 : 1) / s, {
      wrong: [(neg ? 1 : -1) / s, (neg ? -1 : 1) / (a * s), (neg ? -1 : 1) / (a - b), ((neg ? -1 : 1) * a) / s],
      steps: [
        `f′(x) = ${neg ? '−' : ''}(1/${a})·1/√(1 − x²/${a * a}) = ${neg ? '−' : ''}1/√(${a * a} − x²).`,
        `At x = ${b}: ${neg ? '−' : ''}1/√(${a * a} − ${b * b}) = ${neg ? '−' : ''}1/${s}.`
      ],
      hint: '(arcsin u)′ = u′/√(1 − u²).'
    });
  }
  if (r === 2) {
    const k = R(1, 6),
      cot = Math.random() < 0.4,
      at0 = !cot && Math.random() < 0.4;
    const pt = at0 ? '0' : `π/${4 * k}`;
    const v = at0 ? k : cot ? -2 * k : 2 * k;
    return nq(`f(x) = ${cot ? 'cot' : 'tan'}(${K(k)}x). Find f′(${pt}).`, v, {
      int: true,
      wrong: [-v, at0 ? 1 : v / 2, at0 ? 2 * k : k, v + (v > 0 ? 1 : -1)],
      steps: [
        `f′(x) = ${cot ? `−${k}csc²(${k}x)` : `${k}sec²(${k}x)`}.`,
        at0
          ? `sec²(0) = 1, so f′(0) = ${k}.`
          : `At x = ${pt}, ${k}x = π/4 and ${cot ? 'csc' : 'sec'}²(π/4) = 2, so f′ = ${minus(v)}.`
      ],
      hint: '(tan)′ = sec², (cot)′ = −csc².'
    });
  }
  const a = pick([2, 3, 5, 7, 10]),
    k = R(2, 6);
  return mc(
    `f(x) = ${a}<sup>${k}x</sup>. What is f′(0)?`,
    `${k} ln ${a}`,
    // compared by value: "4 ln 2" and "2 ln 4" are the same number, so only one of them may be listed
    [
      [`${k}`, k],
      [`ln ${a}`, Math.log(a)],
      [`${a} ln ${k}`, a * Math.log(k)],
      [`${k}·${a}`, k * a],
      ['0', 0]
    ]
      .filter((c, i, all) => {
        const same = v => Math.abs(v - c[1]) < 1e-9;
        return !same(k * Math.log(a)) && !all.slice(0, i).some(d => same(d[1]));
      })
      .slice(0, 4)
      .map(c => c[0]),
    [
      `${a}<sup>${k}x</sup> = e<sup>${k}x ln ${a}</sup>, so f′(x) = ${k} ln ${a} · ${a}<sup>${k}x</sup>.`,
      `At 0: ${k} ln ${a}.`
    ],
    '(aᵘ)′ = aᵘ ln a · u′.'
  );
}
function m7trigZero() {
  const k = R(2, 9);
  return pick([
    () =>
      nq(`For x &gt; 0, find d/dx [arctan(${k}x) + arctan(1/(${k}x))].`, 0, {
        int: true,
        wrong: [1, k, 2 * k, -1],
        steps: [
          `${k}/(1 + ${k * k}x²) + (−1/(${k}x²))/(1 + 1/(${k * k}x²)) = ${k}/(1 + ${k * k}x²) − ${k}/(${k * k}x² + 1) = 0.`,
          'Indeed the sum is the constant π/2.'
        ],
        hint: 'Simplify the second term carefully.'
      }),
    () =>
      nq(`Find d/dx [arcsin(x/${k}) + arccos(x/${k})] for |x| &lt; ${k}.`, 0, {
        int: true,
        wrong: [1, 2, k, -1],
        steps: ['The two derivatives are equal and opposite, so the sum is 0 (arcsin + arccos = π/2).'],
        hint: '(arccos)′ = −(arcsin)′.'
      })
  ])();
}

// ======================================================================
// ε–δ
// ======================================================================
function m7dLin() {
  const a = R(-4, 5),
    m = pick([2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5]),
    b = R(-6, 6);
  const am = Math.abs(m),
    Lv = m * a + b,
    f = m7lin(m, b);
  const head = minus(
    `To prove lim<sub>x→${minus(a)}</sub> (${f}) = ${minus(Lv)} from the definition, note |(${f}) − ${par(Lv)}| = ${am}|${m7u(a)}|.`
  );
  const r = R(0, 2);
  if (r === 0)
    return mc(
      `${head} Which choice of δ works for every ε &gt; 0?`,
      `δ = ε/${am}`,
      m7cut(
        [
          `δ = ${am}ε`,
          am > 2 ? `δ = 2ε/${am}` : null,
          am > 2 ? `δ = ε/${am - 1}` : 'δ = ε',
          `δ = ε/(${am}x)`,
          'δ = ε + 1'
        ],
        4
      ),
      [
        `If 0 &lt; |${m7u(a)}| &lt; ε/${am}, then ${am}|${m7u(a)}| &lt; ε.`,
        'Any bigger δ fails for x near the edge of the interval, and δ may not depend on x.'
      ],
      'Make the bound |f(x) − L| < ε follow from |x − a| < δ.'
    );
  if (r === 1) {
    const e = pick([10, 20, 50, 100, 4, 5]);
    return nqf(`${head} For ε = 1/${e}, what is the largest δ that works?`, 1 / (am * e), {
      wrong: [am / e, 1 / e, 1 / ((am + 1) * e), 2 / (am * e)],
      steps: [`Need ${am}|${m7u(a)}| &lt; 1/${e}, i.e. |${m7u(a)}| &lt; 1/${am * e}.`, `Largest δ = 1/${am * e}.`],
      hint: 'Divide ε by the slope.'
    });
  }
  const e = pick([10, 20, 50, 100]),
    j = pick([am * e, am * e + R(1, 9), am * e - R(1, Math.min(9, am * e - 1)), 2 * am * e, e]);
  return tf(
    `${head} For ε = 1/${e}, the choice δ = 1/${j} works.`,
    j >= am * e,
    `It works exactly when ${am}δ ≤ 1/${e}, i.e. δ ≤ 1/${am * e}. Here δ = 1/${j}, which is ${j >= am * e ? 'small enough' : 'too big'}.`,
    'Compare δ with ε/|slope|.'
  );
}
function m7dQuad() {
  let a, c;
  do {
    a = R(1, 5);
    c = R(-4, 4);
  } while (2 * a + c === 0);
  const K0 = Math.abs(2 * a + c),
    Kb = K0 + 1,
    s = a + c;
  const f = poly([
      [1, 2],
      [c, 1]
    ]),
    Lv = a * a + c * a;
  const fac = s === 0 ? '|x|' : `|x ${pm(s)}|`;
  const head = `To prove lim<sub>x→${minus(a)}</sub> (${f}) = ${minus(Lv)}, write |(${f}) − ${par(Lv)}| = |${m7u(a)}|${fac}.`;
  if (Math.random() < 0.4)
    return mc(
      `${head} If we first require |${m7u(a)}| &lt; 1, which bound on ${fac} is then guaranteed?`,
      `${fac} &lt; ${Kb}`,
      m7cut(
        [
          `${fac} &lt; ${K0}`,
          `${fac} &lt; 1`,
          K0 > 1 ? `${fac} &lt; ${K0 - 1}` : null,
          `${fac} &gt; ${Kb}`,
          `${fac} = ${Kb}`
        ],
        3
      ),
      [
        `${fac} = |(${m7u(a)}) ${pm(2 * a + c)}| ≤ |${m7u(a)}| + ${K0} &lt; 1 + ${K0} = ${Kb} (triangle inequality).`,
        `Smaller bounds fail: x just inside the interval on the far side gives values above ${K0}.`
      ],
      'Write the other factor as (x − a) + constant.'
    );
  return mc(
    `${head} Which choice of δ works for every ε &gt; 0?`,
    `δ = min{1, ε/${Kb}}`,
    m7cut([`δ = ε/${Kb}`, `δ = min{1, ε/${K0}}`, K0 >= 1 ? 'δ = min{1, ε}' : null, `δ = min{1, ε/${fac}}`], 3),
    [
      `δ ≤ 1 gives ${fac} &lt; ${Kb}; δ ≤ ε/${Kb} then gives |f(x) − ${par(Lv)}| &lt; (ε/${Kb})·${Kb} = ε.`,
      `Without the 1 nothing bounds ${fac}; ε/${K0} is slightly too big near the edge; and δ may not depend on x.`
    ],
    'Restrict δ ≤ 1 first to bound the other factor.'
  );
}
function m7dRecip() {
  const a = R(2, 6);
  const h = a % 2 ? `${a}/2` : `${a / 2}`,
    a2 = a * a;
  const half = a2 % 2 ? `${a2}ε/2` : `${a2 / 2}ε`;
  return mc(
    `To prove lim<sub>x→${minus(a)}</sub> 1/x = 1/${a}, note |1/x − 1/${a}| = |x − ${a}|/(${a}|x|). Which δ works for every ε &gt; 0?`,
    `δ = min{${h}, ${half}}`,
    [`δ = ${half}`, `δ = min{${h}, ${a2}ε}`, `δ = min{${a}, ${half}}`, `δ = min{${h}, ε/(${a}x)}`],
    [
      `|x − ${a}| &lt; ${h} gives x &gt; ${h}, so |1/x − 1/${a}| &lt; |x − ${a}|/(${a}·${h}) = 2|x − ${a}|/${a2}.`,
      `Then |x − ${a}| &lt; ${half} makes this &lt; ε. Without the first restriction x can get close to 0; with ${a2}ε the bound is too weak; δ may not depend on x.`
    ],
    'Keep x away from 0 first, then bound.'
  );
}
const m7dNeg = () =>
  mc(
    `Which statement means lim<sub>x→a</sub> f(x) ≠ L?`,
    'There is ε &gt; 0 such that for every δ &gt; 0 some x with 0 &lt; |x − a| &lt; δ has |f(x) − L| ≥ ε.',
    [
      'For every ε &gt; 0 there is δ &gt; 0 such that 0 &lt; |x − a| &lt; δ implies |f(x) − L| ≥ ε.',
      'There is ε &gt; 0 and δ &gt; 0 such that every x with 0 &lt; |x − a| &lt; δ has |f(x) − L| ≥ ε.',
      'For every δ &gt; 0 there is ε &gt; 0 such that |f(x) − L| ≥ ε for all x.'
    ],
    ['Negate ∀ε ∃δ ∀x (P ⇒ Q): ∃ε ∀δ ∃x (P and not Q).'],
    'Flip each quantifier and negate the final implication.'
  );

// ======================================================================
// Newton's Method
// ======================================================================
function m7newtStep() {
  const r = R(0, 2);
  let f, fp, s, x0;
  if (r === 0) {
    const k = pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20]);
    x0 = R(1, 5);
    f = x => x * x - k;
    fp = x => 2 * x;
    s = `x<sup>2</sup> − ${k}`;
  } else if (r === 1) {
    const k = pick([2, 3, 4, 5, 6, 7, 9, 10, 12, 15, 20, 30]);
    x0 = R(1, 3);
    f = x => x ** 3 - k;
    fp = x => 3 * x * x;
    s = `x<sup>3</sup> − ${k}`;
  } else {
    let p, q;
    do {
      p = R(-3, 5);
      q = R(-6, 6);
      x0 = pick([-1, 0, 1, 2]);
    } while (3 * x0 * x0 + p === 0 || x0 ** 3 + p * x0 + q === 0);
    f = x => x ** 3 + p * x + q;
    fp = x => 3 * x * x + p;
    s = poly([
      [1, 3],
      [p, 1],
      [q, 0]
    ]);
  }
  if (f(x0) === 0) x0 += 1;
  const x1 = x0 - f(x0) / fp(x0);
  if (Math.random() < 0.3 && r < 2) {
    const x2 = x1 - f(x1) / fp(x1);
    return nqf(`Apply Newton's Method twice to f(x) = ${s}, starting from x₁ = ${x0}. What is x₃?`, x2, {
      wrong: [x1, x2 + (x2 - x1), x1 + f(x1) / fp(x1), x0 + f(x0) / fp(x0)],
      steps: [`x₂ = ${x0} − f(${x0})/f′(${x0}) = ${FF(x1)}.`, `x₃ = x₂ − f(x₂)/f′(x₂) = ${FF(x2)}.`],
      hint: 'Do one step at a time.'
    });
  }
  return nqf(`Apply one step of Newton's Method to f(x) = ${s}, starting from x₁ = ${x0}. What is x₂?`, x1, {
    wrong: [x0 + f(x0) / fp(x0), x0 - fp(x0) / f(x0), x0 - f(x0), f(x0) / fp(x0)],
    steps: [
      `f(${x0}) = ${minus(f(x0))}, f′(${x0}) = ${minus(fp(x0))}.`,
      `x₂ = ${x0} − (${minus(f(x0))})/(${minus(fp(x0))}) = ${FF(x1)}.`
    ],
    hint: 'xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ).'
  });
}
function m7newtData() {
  const x0 = R(-4, 6),
    fv = R(-9, 9) || 4,
    d = pick([1, 2, 3, 4, 5, -1, -2, -3, -4]);
  const v = x0 - fv / d;
  return nqf(
    `f(${x0}) = ${minus(fv)} and f′(${x0}) = ${minus(d)}. One step of Newton's Method from x₁ = ${x0} gives x₂ = ?`,
    v,
    {
      wrong: [x0 + fv / d, x0 - d / fv, -fv / d, x0 - fv * d],
      steps: [
        `x₂ is where the tangent line y = ${minus(fv)} + ${par(d)}(x − ${par(x0)}) meets y = 0.`,
        `x₂ = ${x0} − (${minus(fv)})/(${minus(d)}) = ${FF(v)}.`
      ],
      hint: 'x₂ = x₁ − f(x₁)/f′(x₁).'
    }
  );
}
function m7newtFormula() {
  const X = `x${m7S}`,
    m = R(2, 5),
    c = R(2, 20),
    k = R(2, 6);
  const C = [
    [
      `x<sup>${m}</sup> = ${c}`,
      `x<sup>${m}</sup> − ${c}`,
      `${m}x<sup>${m - 1}</sup>`,
      `${X}<sup>${m}</sup> − ${c}`,
      `(${m}${X}${m - 1 > 1 ? `<sup>${m - 1}</sup>` : ''})`
    ],
    [`e<sup>x</sup> = ${c}`, `e<sup>x</sup> − ${c}`, 'e<sup>x</sup>', `e<sup>${X}</sup> − ${c}`, `e<sup>${X}</sup>`],
    [`ln x = ${k}`, `ln x − ${k}`, '1/x', `ln ${X} − ${k}`, `(1/${X})`],
    [`cos x = ${k}x`, `cos x − ${k}x`, `−sin x − ${k}`, `cos ${X} − ${k}${X}`, `(−sin ${X} − ${k})`]
  ];
  const [eq, f, fp, fn, fpn] = pick(C);
  const nx = `x<sub>n+1</sub> = `;
  const right = `${nx}${X} − (${fn})/${fpn}`;
  return mc(
    `Newton's Method is used to solve ${eq} with f(x) = ${f}. Which recursion is correct?`,
    right,
    [`${nx}${X} + (${fn})/${fpn}`, `${nx}${X} − ${fpn}/(${fn})`, `${nx}(${fn})/${fpn}`, `${nx}${X} − (${fn})·${fpn}`],
    [`f′(x) = ${fp}.`, `xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ) gives ${right}.`],
    'Write the equation as f(x) = 0 first.'
  );
}
function m7newtFail() {
  const a = R(1, 4),
    c = R(-9, 9);
  const s = poly([
    [1, 3],
    [-3 * a * a, 1],
    [c, 0]
  ]);
  const bad = pick([a, -a]);
  const w = shuffle(uniq([0, a + 1, -a - 1, 2 * a, -2 * a, a + 2]).filter(x => Math.abs(x) !== a)).slice(0, 3);
  return mc(
    `For f(x) = ${s}, which starting value x₁ makes Newton's Method fail at the very first step?`,
    `x₁ = ${minus(bad)}`,
    w.map(x => `x₁ = ${minus(x)}`),
    [
      `f′(x) = 3x² − ${3 * a * a} = 0 at x = ±${a}.`,
      `At x₁ = ${minus(bad)} the tangent line is horizontal, so x₂ = x₁ − f/f′ is undefined.`
    ],
    'Newton divides by f′(x₁).'
  );
}

// ======================================================================
// Linear approximation error
// ======================================================================
function m7linSide() {
  const C = [
    () => {
      const r = R(2, 10),
        d = pick([1, 2, 3, -1, -2]);
      return ['√x', r * r, r * r + d, -1, 'f″(x) = −1/(4x<sup>3/2</sup>) &lt; 0'];
    },
    () => {
      const r = R(2, 5),
        d = pick([1, 2, -1, -2]);
      return ['∛x', r ** 3, r ** 3 + d, -1, 'f″(x) = −2/(9x<sup>5/3</sup>) &lt; 0 for x &gt; 0'];
    },
    () => {
      const a = R(2, 9);
      return ['1/x', a, a + pick([0.1, 0.2, -0.1, 0.5]), 1, 'f″(x) = 2/x<sup>3</sup> &gt; 0 for x &gt; 0'];
    },
    () => ['ln x', 1, pick([1.1, 1.2, 0.9, 0.8, 1.05]), -1, 'f″(x) = −1/x<sup>2</sup> &lt; 0'],
    () => {
      const k = R(1, 4);
      return [
        `e<sup>${k === 1 ? '' : k}x</sup>`,
        0,
        pick([0.1, 0.2, -0.1, 0.05]),
        1,
        `f″(x) = ${k * k === 1 ? '' : k * k}e<sup>${k === 1 ? '' : k}x</sup> &gt; 0`
      ];
    },
    () => {
      const a = R(1, 5);
      return ['x<sup>3</sup>', a, a + pick([0.1, 0.2, -0.1]), 1, 'f″(x) = 6x &gt; 0 for x &gt; 0'];
    },
    () => ['cos x', 0, pick([0.1, 0.2, -0.1, -0.2]), -1, 'f″(x) = −cos x &lt; 0 near 0'],
    () => {
      const r = R(2, 6);
      return ['1/√x', r * r, r * r + pick([1, -1, 2]), 1, 'f″(x) = 3/(4x<sup>5/2</sup>) &gt; 0'];
    }
  ];
  const [f, a, x, s, why] = pick(C)();
  const O = ['an overestimate', 'an underestimate', 'exactly right', 'impossible to classify without a calculator'];
  const ans = s > 0 ? 1 : 0;
  return mc(
    `The linear approximation of f(x) = ${f} at a = ${a} is used to estimate f(${x}). The estimate is…`,
    O[ans],
    O.filter((_, i) => i !== ans),
    [
      `${why} between ${a} and ${x}.`,
      s > 0
        ? 'Concave up: the tangent line lies below the graph, so it underestimates.'
        : 'Concave down: the tangent line lies above the graph, so it overestimates.'
    ],
    'Check the sign of f″ between a and x.'
  );
}
function m7linBound() {
  const r = R(0, 3);
  let f, a, x, M, Ms, f2, B;
  if (r === 0) {
    const n = R(2, 4),
      h = pick([0.5, 1, 2, 3]);
    [f, a, x, f2] = ['∛x', n ** 3, n ** 3 + h, '|f″(x)| = 2/(9x<sup>5/3</sup>)'];
    M = 2 / (9 * n ** 5);
    Ms = `2/(9·${n}<sup>5</sup>)`;
  } else if (r === 1) {
    const n = R(2, 9),
      h = pick([0.1, 0.2, 0.5]);
    [f, a, x, f2] = ['1/x', n, n + h, '|f″(x)| = 2/x<sup>3</sup>'];
    M = 2 / n ** 3;
    Ms = `2/${n}<sup>3</sup>`;
  } else if (r === 2) {
    const h = pick([0.1, 0.2, 0.3, 0.5]);
    [f, a, x, f2, M, Ms] = ['ln x', 1, 1 + h, '|f″(x)| = 1/x<sup>2</sup>', 1, '1'];
  } else {
    const h = pick([0.1, 0.2, 0.3, 0.5]);
    [f, a, x, f2, M, Ms] = ['e<sup>x</sup>', 0, h, `|f″(x)| = eˣ ≤ e<sup>${h}</sup> &lt; 2`, 2, '2'];
  }
  const h = x - a;
  B = (M / 2) * h * h;
  return nq(
    `Use the linear approximation of f(x) = ${f} at a = ${a} to estimate f(${round(x, 2)}). On [${a}, ${round(x, 2)}], ${f2}. Take M = ${Ms}. What error bound does |error| ≤ (M/2)(x − a)² give?`,
    B,
    {
      fmt: v => sig(v, 3),
      tol: 0.01,
      pos: true,
      wrong: [M * h * h, (M / 2) * h, M * h, B * 4],
      steps: [
        `The largest value of |f″| on the interval: M = ${Ms}${r === 3 ? '' : ` (at x = ${a})`}.`,
        `|error| ≤ (M/2)(${round(h, 2)})² = ${sig(B, 3)}.`
      ],
      hint: 'Find M first, then use (M/2)(x − a)².'
    }
  );
}
function m7linWhere() {
  const a = R(1, 20),
    b = a + pick([1, 2, 3, -1, -2]);
  const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
  return mc(
    `The linear approximation of f at a = ${a} is used to estimate f(${b}). To bound the error with (M/2)(x − a)², M must bound |f″(x)| for every x in…`,
    `[${lo}, ${hi}]`,
    [`[0, ${hi}]`, `x = ${a} only`, `x = ${b} only`, `[${hi}, ${hi + 5}]`],
    [
      `Taylor's Theorem puts the unknown point c between a = ${a} and x = ${b}, so M must work on all of [${lo}, ${hi}].`
    ],
    'Where can the unknown c be?'
  );
}

// ======================================================================
// Sequential characterization
// ======================================================================
function m7scSign() {
  const a = R(-5, 5),
    c = pick([1, 2, 3, 4, 5, -1, -2, -3]),
    d = R(-5, 5);
  const f = `${K(c)}|${m7u(a)}|/(${m7u(a)}) ${pm(d)}`.replace(' + 0', '');
  const xn = `${a} + 1/n`,
    yn = `${a} − 1/n`;
  if (Math.random() < 0.5) {
    const right = Math.random() < 0.5;
    const v = right ? c + d : d - c;
    return nq(`f(x) = ${f}. With x${m7S} = ${right ? xn : yn}, what is lim<sub>n→∞</sub> f(x${m7S})?`, v, {
      int: true,
      wrong: [right ? d - c : c + d, d, c, -v],
      steps: [
        `x${m7S} ${right ? '&gt;' : '&lt;'} ${a}, so |x${m7S} − ${par(a)}|/(x${m7S} − ${par(a)}) = ${right ? 1 : -1}.`,
        `f(x${m7S}) = ${minus(v)} for every n.`
      ],
      hint: 'Which side of a is xₙ on?'
    });
  }
  return mc(
    `f(x) = ${f}. Using x${m7S} = ${xn} and y${m7S} = ${yn}, what can you conclude about lim<sub>x→${minus(a)}</sub> f(x)?`,
    `It does not exist: f(x${m7S}) → ${minus(c + d)} but f(y${m7S}) → ${minus(d - c)}.`,
    [
      `It equals ${minus(d)}, the average of ${minus(c + d)} and ${minus(d - c)}.`,
      `It equals ${minus(c + d)}, since one sequence is enough.`,
      `Nothing: x${m7S} and y${m7S} do not tend to ${a}.`
    ],
    [
      'Both sequences tend to ' +
        a +
        ' and never equal it, but f gives different limits along them, so the limit does not exist (Sequential Characterization).'
    ],
    'Two sequences with different limits of f(xₙ) rule the limit out.'
  );
}
function m7scCompute() {
  const k = R(2, 9);
  const C = [
    [`n sin(${k}/n)`, k, `sin(t)/t → 1`, `n sin(${k}/n) = ${k}·sin(x${m7S})/x${m7S}`],
    [
      `n(e<sup>${k}/n</sup> − 1)`,
      k,
      `(eᵗ − 1)/t → 1`,
      `n(e<sup>${k}/n</sup> − 1) = ${k}(e<sup>x${m7S}</sup> − 1)/x${m7S}`
    ],
    [`n ln(1 + ${k}/n)`, k, `ln(1 + t)/t → 1`, `n ln(1 + ${k}/n) = ${k}·ln(1 + x${m7S})/x${m7S}`],
    [`n tan(${k}/n)`, k, `tan(t)/t → 1`, `n tan(${k}/n) = ${k}·tan(x${m7S})/x${m7S}`],
    [
      `n<sup>2</sup>(1 − cos(${k}/n))`,
      (k * k) / 2,
      `(1 − cos t)/t² → 1/2`,
      `n²(1 − cos(${k}/n)) = ${k * k}(1 − cos x${m7S})/x${m7S}<sup>2</sup>`
    ]
  ];
  const [s, v, fl, re] = pick(C);
  return nqf(`Use the sequential characterization of limits to find lim<sub>n→∞</sub> ${s}.`, v, {
    wrong: [1, 0, k * k, v === k ? k / 2 : k, 1 / k],
    steps: [
      `Let x${m7S} = ${k}/n → 0 with x${m7S} ≠ 0. As t → 0, ${fl}, so the same holds along x${m7S}.`,
      `${re} → ${FF(v)}.`
    ],
    hint: 'Write it as a function limit along xₙ = k/n.'
  });
}
function m7scOsc() {
  const k = R(1, 9),
    cos = Math.random() < 0.5;
  const S = cos
    ? [
        [`${k}/(2nπ)`, 1],
        [`${k}/(2nπ + π)`, -1],
        [`${k}/(2nπ + π/2)`, 0]
      ]
    : [
        [`${k}/(nπ)`, 0],
        [`${k}/(2nπ + π/2)`, 1],
        [`${k}/(2nπ − π/2)`, -1]
      ];
  const [x, v] = pick(S);
  return mc(
    `f(x) = ${cos ? 'cos' : 'sin'}(${k}/x). For x${m7S} = ${x} (which → 0), what is lim<sub>n→∞</sub> f(x${m7S})?`,
    minus(v),
    ['−1', '0', '1', 'It does not exist'].filter(t => t !== minus(v)),
    [
      `${k}/x${m7S} = ${x.replace(`${k}/`, '')}, and ${cos ? 'cos' : 'sin'} of that is ${minus(v)} for every n.`,
      'Different sequences give different values, which is why lim<sub>x→0</sub> f(x) does not exist.'
    ],
    'Compute k/xₙ first.'
  );
}
function m7scFloor() {
  const a = R(-5, 6),
    ceil = Math.random() < 0.4,
    right = Math.random() < 0.5;
  const v = ceil ? (right ? a + 1 : a) : right ? a : a - 1;
  const nm = ceil ? '⌈x⌉' : '⌊x⌋';
  return nq(`f(x) = ${nm}. With x${m7S} = ${a} ${right ? '+' : '−'} 1/(2n), what is lim<sub>n→∞</sub> f(x${m7S})?`, v, {
    int: true,
    wrong: [ceil ? (right ? a : a - 1) : right ? a + 1 : a, v + 2, v - 2],
    steps: [
      `x${m7S} lies strictly between ${right ? `${a} and ${a + 1}` : `${a - 1} and ${a}`}, so f(x${m7S}) = ${minus(v)} for every n.`,
      `Approaching ${a} from the other side gives a different value, so lim<sub>x→${minus(a)}</sub> ${nm} does not exist.`
    ],
    hint: 'Which two integers is xₙ between?'
  });
}

// ======================================================================
// Proof drills (MATH 137): one complete proof per question, in four parts
// ======================================================================
// lines: [text, justification]; bad: [wrong line, why it is wrong, index of the line it replaces]
const M7PF = {};
const m7pf = (k, thm, lines, bad) =>
  (M7PF[k] = M7PF[k] || []).push({
    thm,
    lines: lines.map(([t, why]) => ({ t, why })),
    bad: bad.map(([t, err, at]) => ({ t, err, at }))
  });
const M7WHY = [
  'Assumption',
  'Algebra',
  'Archimedean Property',
  'Choice of N',
  'Choice of ε',
  'Choice of δ',
  'Since n &gt; N',
  'Since 0 &lt; |x − a| &lt; δ',
  'Restriction δ ≤ 1',
  'Restriction on δ',
  'Triangle inequality',
  '|y| &lt; r ⇔ −r &lt; y &lt; r',
  'Definition of the limit',
  'Bound on the other factor',
  'Mean Value Theorem',
  'MVT hypotheses check',
  "Rolle's Theorem",
  'Intermediate Value Theorem',
  'Extreme Value Theorem',
  'Bound |cos c| ≤ 1',
  "Taylor's Theorem",
  'Definition of T<sub>n,a</sub>',
  'Differentiation rules',
  'Exponential is increasing',
  'Squeeze Theorem',
  'Monotone Convergence Theorem',
  "L'Hôpital's Rule",
  'Differentiable ⇒ continuous',
  'Hypothesis f′ = 0',
  'Cases'
];
function m7proofQ(P) {
  const L = P.lines,
    n = L.length,
    ol = a => `<ol class="pf">${a.map(l => `<li>${l}</li>`).join('')}</ol>`;
  const parts = [];
  const k = 1 + Math.floor(Math.random() * (n - 2));
  const nat = P.bad.filter(b => b.at === k);
  const b1 = nat.length ? pick(nat) : pick(P.bad);
  const later = L.slice(k + 2)
    .filter(l => !/^(Algebra|Triangle inequality|Bound on the other factor|Differentiation rules)$/.test(l.why))
    .map(l => l.t);
  parts.push(
    mc(
      `<div class="pf-l">Proof so far</div>${ol(L.slice(0, k).map(l => l.t))}Which line comes next?`,
      L[k].t,
      [b1.t, ...(later.length ? [pick(later)] : []), ...shuffle(P.bad.filter(b => b !== b1)).map(b => b.t)],
      [`Next is line ${k + 1}: ${L[k].t} (${L[k].why}).`, `Not “${b1.t}”: ${b1.err}`],
      'What does the last line give you, and what does the goal still need?'
    )
  );
  const js = L.map((_, i) => i).filter(i => !/^(Assumption|Conclusion)$/.test(L[i].why));
  const j = pick(js);
  parts.push(
    mc(
      `${ol(L.map(l => l.t))}What justifies line ${j + 1}?`,
      L[j].why,
      shuffle(M7WHY.filter(r => !L.some(l => l.why === r))).slice(0, 3),
      [`Line ${j + 1} follows from: ${L[j].why}.`],
      'Name the definition, theorem or step the line uses.'
    )
  );
  const b2 = pick(P.bad),
    f = b2.at;
  parts.push(
    mc(
      `${ol(L.map((l, i) => (i === f ? b2.t : l.t)))}One line is wrong. Which one?`,
      `Line ${f + 1}`,
      shuffle(L.map((_, i) => i).filter(i => i !== f))
        .slice(0, 3)
        .map(i => `Line ${i + 1}`),
      [`Line ${f + 1} is wrong. It should be: ${L[f].t}`],
      'Check each line against only the lines above it.'
    )
  );
  parts.push(
    mc(
      `Line ${f + 1} said: “${b2.t}”. Why is it wrong?`,
      b2.err,
      shuffle(P.bad.filter(b => b !== b2).map(b => b.err))
        .slice(0, 2)
        .concat(['Nothing is wrong with it; another line is the problem.']),
      [b2.err]
    )
  );
  return multi(`<b>${P.thm}</b>`, parts);
}

// ---- ε–N ----
m7pf(
  'epsN',
  'Prove from the definition: lim<sub>n→∞</sub> (2n + 1)/(n + 3) = 2.',
  [
    ['Let ε &gt; 0.', 'Assumption'],
    ['For every n ≥ 1, |(2n + 1)/(n + 3) − 2| = |−5/(n + 3)| = 5/(n + 3).', 'Algebra'],
    ['Choose N ∈ ℕ with N &gt; 5/ε, which exists.', 'Archimedean Property'],
    ['Let n &gt; N. Then 5/(n + 3) &lt; 5/n &lt; 5/N.', 'Since n &gt; N'],
    ['5/N &lt; ε, because N &gt; 5/ε.', 'Choice of N'],
    ['So |(2n + 1)/(n + 3) − 2| &lt; ε for all n &gt; N, hence the limit is 2.', 'Definition of the limit']
  ],
  [
    [
      'For every n ≥ 1, |(2n + 1)/(n + 3) − 2| = 1/(n + 3).',
      'The algebra is wrong: 2n + 1 − 2(n + 3) = −5, so the difference is 5/(n + 3).',
      1
    ],
    ['Choose N = n − 1.', 'N may depend only on ε; it must be fixed before n is chosen.', 2],
    [
      'Let n &gt; N. Then 5/(n + 3) &gt; 5/n.',
      'A bigger denominator gives a smaller fraction, and an upper bound is what is needed.',
      3
    ],
    ['Since the terms tend to 2, |(2n + 1)/(n + 3) − 2| &lt; ε for large n.', 'That assumes what is being proved.', 4]
  ]
);
m7pf(
  'epsN',
  'Prove: if a<sub>n</sub> → L and b<sub>n</sub> → M, then a<sub>n</sub> + b<sub>n</sub> → L + M.',
  [
    ['Let ε &gt; 0.', 'Assumption'],
    ['There is N₁ with |a<sub>n</sub> − L| &lt; ε/2 for all n &gt; N₁.', 'Definition of the limit'],
    ['There is N₂ with |b<sub>n</sub> − M| &lt; ε/2 for all n &gt; N₂.', 'Definition of the limit'],
    ['Let N = max{N₁, N₂} and let n &gt; N.', 'Choice of N'],
    ['|(a<sub>n</sub> + b<sub>n</sub>) − (L + M)| ≤ |a<sub>n</sub> − L| + |b<sub>n</sub> − M|.', 'Triangle inequality'],
    ['This is &lt; ε/2 + ε/2 = ε, since n &gt; N₁ and n &gt; N₂.', 'Since n &gt; N'],
    ['So a<sub>n</sub> + b<sub>n</sub> → L + M.', 'Definition of the limit']
  ],
  [
    [
      'There is N₁ with |a<sub>n</sub> − L| &lt; ε/2 for every n ≥ 1.',
      'Convergence only controls the terms after some N₁, not every term.',
      1
    ],
    [
      'Let N = min{N₁, N₂} and let n &gt; N.',
      'With the minimum, n &gt; N need not exceed both N₁ and N₂, so only one bound is guaranteed.',
      3
    ],
    [
      '|(a<sub>n</sub> + b<sub>n</sub>) − (L + M)| = |a<sub>n</sub> − L| + |b<sub>n</sub> − M|.',
      'That should be ≤ (triangle inequality): the two differences can have opposite signs.',
      4
    ],
    ['This is &lt; (ε/2)(ε/2) &lt; ε.', 'The bounds add, they do not multiply, and (ε/2)² &lt; ε fails for ε ≥ 4.', 5]
  ]
);
m7pf(
  'epsN',
  'Prove: if a<sub>n</sub> → L and L &gt; 0, then a<sub>n</sub> &gt; 0 for all sufficiently large n.',
  [
    ['Assume a<sub>n</sub> → L with L &gt; 0.', 'Assumption'],
    ['Take ε = L/2, which is positive.', 'Choice of ε'],
    ['There is N such that |a<sub>n</sub> − L| &lt; L/2 for all n &gt; N.', 'Definition of the limit'],
    ['For n &gt; N, −L/2 &lt; a<sub>n</sub> − L &lt; L/2.', '|y| &lt; r ⇔ −r &lt; y &lt; r'],
    ['So a<sub>n</sub> &gt; L − L/2 = L/2 &gt; 0 for all n &gt; N.', 'Algebra']
  ],
  [
    [
      'Take ε = 2L; then L − ε &gt; 0.',
      'L − 2L = −L &lt; 0, and with ε = 2L the bound only gives aₙ &gt; −L, which does not force aₙ &gt; 0.',
      1
    ],
    [
      'There is N such that |a<sub>n</sub> − L| &lt; L/2 for every n ≥ 1.',
      'The definition gives the bound only for n &gt; N, not for every n.',
      2
    ],
    ['For n &gt; N, a<sub>n</sub> − L &lt; −L/2.', '|y| &lt; r means −r &lt; y &lt; r; it does not put y below −r.', 3],
    ['So a<sub>n</sub> &gt; L + L/2 for all n &gt; N.', 'The left inequality gives aₙ &gt; L − L/2, not L + L/2.', 4]
  ]
);
// ---- ε–δ ----
m7pf(
  'epsd',
  'Prove from the definition: lim<sub>x→2</sub> (3x − 1) = 5.',
  [
    ['Let ε &gt; 0.', 'Assumption'],
    ['Choose δ = ε/3, which is positive.', 'Choice of δ'],
    ['Suppose 0 &lt; |x − 2| &lt; δ.', 'Assumption'],
    ['|(3x − 1) − 5| = |3x − 6| = 3|x − 2|.', 'Algebra'],
    ['3|x − 2| &lt; 3δ = ε.', 'Since 0 &lt; |x − a| &lt; δ'],
    ['So 0 &lt; |x − 2| &lt; δ implies |(3x − 1) − 5| &lt; ε, and the limit is 5.', 'Definition of the limit']
  ],
  [
    [
      'Choose δ = 3ε, so 3δ ≤ ε.',
      '3δ = 9ε, which is bigger than ε, so 3|x − 2| can be close to 9ε: δ = 3ε is too big.',
      1
    ],
    ['Choose δ = ε/(3x).', 'δ cannot depend on x; it may depend only on ε (and the point 2).', 1],
    ['Suppose |(3x − 1) − 5| &lt; ε.', 'That assumes the conclusion; the hypothesis is 0 &lt; |x − 2| &lt; δ.', 2],
    ['|(3x − 1) − 5| = |3x − 6| = 3|x + 2|.', '3x − 6 = 3(x − 2), not 3(x + 2).', 3]
  ]
);
m7pf(
  'epsd',
  'Prove from the definition: lim<sub>x→3</sub> x<sup>2</sup> = 9.',
  [
    ['Let ε &gt; 0.', 'Assumption'],
    ['Choose δ = min{1, ε/7}.', 'Choice of δ'],
    ['Suppose 0 &lt; |x − 3| &lt; δ. Since δ ≤ 1, 2 &lt; x &lt; 4.', 'Restriction δ ≤ 1'],
    ['Then 5 &lt; x + 3 &lt; 7, so |x + 3| &lt; 7.', 'Algebra'],
    ['|x<sup>2</sup> − 9| = |x − 3||x + 3| &lt; 7|x − 3|.', 'Bound on the other factor'],
    ['7|x − 3| &lt; 7·(ε/7) = ε, since δ ≤ ε/7.', 'Since 0 &lt; |x − a| &lt; δ'],
    ['So |x<sup>2</sup> − 9| &lt; ε, and lim<sub>x→3</sub> x<sup>2</sup> = 9.', 'Definition of the limit']
  ],
  [
    ['Choose δ = ε/(x + 3).', 'δ cannot depend on x.', 1],
    [
      'Suppose 0 &lt; |x − 3| &lt; δ. Since δ ≤ ε/7, 2 &lt; x &lt; 4.',
      'δ ≤ ε/7 does not keep x near 3 when ε is large; the bound 2 &lt; x &lt; 4 comes from δ ≤ 1.',
      2
    ],
    [
      'Then 5 &lt; x + 3 &lt; 7, so |x + 3| &lt; 4.',
      'x + 3 can be up to 7 here (x = 3.9 gives 6.9), so 4 is not a bound.',
      3
    ],
    ['|x<sup>2</sup> − 9| = |x − 3|<sup>2</sup> &lt; 7|x − 3|.', 'x² − 9 factors as (x − 3)(x + 3), not (x − 3)².', 4]
  ]
);
m7pf(
  'epsd',
  'Prove from the definition: lim<sub>x→4</sub> √x = 2.',
  [
    ['Let ε &gt; 0.', 'Assumption'],
    ['Choose δ = min{4, 2ε}.', 'Choice of δ'],
    ['Suppose 0 &lt; |x − 4| &lt; δ. Since δ ≤ 4, x &gt; 0, so √x is defined.', 'Restriction on δ'],
    ['|√x − 2| = |x − 4|/(√x + 2).', 'Algebra'],
    ['√x + 2 ≥ 2, so |√x − 2| ≤ |x − 4|/2.', 'Bound on the other factor'],
    ['|x − 4|/2 &lt; δ/2 ≤ ε.', 'Since 0 &lt; |x − a| &lt; δ'],
    ['So |√x − 2| &lt; ε, and lim<sub>x→4</sub> √x = 2.', 'Definition of the limit']
  ],
  [
    ['Choose δ = 2ε√x.', 'δ cannot depend on x.', 1],
    [
      '|√x − 2| = |x − 4|/(√x − 2).',
      'Multiplying by the conjugate puts √x + 2 below, not √x − 2 (which is 0 at x = 4).',
      3
    ],
    [
      '√x + 2 ≤ 2, so |√x − 2| ≥ |x − 4|/2.',
      '√x ≥ 0 gives √x + 2 ≥ 2: the inequality is reversed, and a lower bound is useless here.',
      4
    ],
    [
      '|x − 4|/2 &lt; 2δ ≤ ε.',
      '|x − 4|/2 &lt; 2δ is true but too weak: 2δ ≤ ε needs δ ≤ ε/2, and we only know δ ≤ 2ε.',
      5
    ]
  ]
);
// ---- MVT ----
m7pf(
  'mvtb',
  'Prove: |sin a − sin b| ≤ |a − b| for all real a and b.',
  [
    ['If a = b both sides are 0, so assume a &lt; b (swap the names if needed).', 'Cases'],
    ['sin is continuous on [a, b] and differentiable on (a, b).', 'MVT hypotheses check'],
    ['So sin b − sin a = cos(c)(b − a) for some c in (a, b).', 'Mean Value Theorem'],
    ['Taking absolute values, |sin b − sin a| = |cos c||b − a|.', 'Algebra'],
    ['|cos c| ≤ 1, so |sin b − sin a| ≤ |b − a|.', 'Bound |cos c| ≤ 1']
  ],
  [
    [
      'sin is continuous on [a, b], so sin b − sin a = cos(c) for some c in (a, b).',
      'The MVT gives f(b) − f(a) = f′(c)(b − a): the factor (b − a) is missing.',
      2
    ],
    ['So sin b − sin a = cos(a)(b − a).', 'The MVT gives some unknown c in (a, b), not c = a.', 2],
    [
      'Taking absolute values, |sin b − sin a| = |cos c| + |b − a|.',
      'The absolute value of a product is the product of absolute values, not a sum.',
      3
    ],
    ['|cos c| ≤ 1, so |sin b − sin a| = |b − a|.', 'Equality would need |cos c| = 1; we only know |cos c| ≤ 1.', 4]
  ]
);
m7pf(
  'mvtb',
  'Prove: if f′(x) = 0 for every x in an interval I, then f is constant on I.',
  [
    ['Assume f′(x) = 0 for all x in I.', 'Assumption'],
    ['Let x &lt; y be any two points of I.', 'Assumption'],
    [
      'f is differentiable on I, so it is continuous on [x, y] and differentiable on (x, y).',
      'Differentiable ⇒ continuous'
    ],
    ['So f(y) − f(x) = f′(c)(y − x) for some c in (x, y).', 'Mean Value Theorem'],
    ['f′(c) = 0, so f(y) = f(x).', 'Hypothesis f′ = 0'],
    ['Since x and y were arbitrary, f is constant on I.', 'Conclusion']
  ],
  [
    ['Let x = 0 and y = 1.', 'Two specific points only show f(0) = f(1); the points must be arbitrary.', 1],
    [
      'f is continuous on [x, y], so by the IVT f(x) = f(y).',
      'The IVT gives intermediate values, not equal endpoint values.',
      2
    ],
    ['So f(y) − f(x) = f′(x)(y − x).', 'The MVT gives some unknown c between x and y, not c = x.', 3],
    ["By Rolle's Theorem, f(y) = f(x).", "Rolle's Theorem needs f(x) = f(y) as a hypothesis; it cannot conclude it.", 4]
  ]
);
m7pf(
  'mvtb',
  'Prove: ln(1 + x) &lt; x for every x &gt; 0.',
  [
    ['Let x &gt; 0 and f(t) = ln(1 + t) on [0, x].', 'Assumption'],
    ['f is continuous on [0, x] and differentiable on (0, x), with f′(t) = 1/(1 + t).', 'MVT hypotheses check'],
    ['So ln(1 + x) − ln 1 = x/(1 + c) for some c in (0, x).', 'Mean Value Theorem'],
    ['Since c &gt; 0, 1 + c &gt; 1, so 1/(1 + c) &lt; 1.', 'Algebra'],
    ['As x &gt; 0 and ln 1 = 0, ln(1 + x) = x/(1 + c) &lt; x.', 'Conclusion']
  ],
  [
    [
      'f is continuous on (0, x) only, with f′(t) = 1/(1 + t).',
      'The MVT needs continuity on the closed interval [0, x], which does hold here.',
      1
    ],
    ['So ln(1 + x) − ln 1 = 1/(1 + c) for some c in (0, x).', 'The factor (x − 0) is missing from the MVT.', 2],
    ['Since c &gt; 0, 1/(1 + c) &gt; 1.', '1 + c &gt; 1 makes 1/(1 + c) less than 1, not more.', 3],
    ['As x &gt; 0, ln(1 + x) = x/(1 + x) &lt; x.', 'The MVT point c is some unknown number in (0, x), not x itself.', 4]
  ]
);
// ---- Taylor's Theorem ----
m7pf(
  'rem',
  'Prove: |sin x − x| ≤ |x|<sup>3</sup>/6 for every real x.',
  [
    ['Let f(x) = sin x and a = 0.', 'Assumption'],
    ['f(0) = 0, f′(0) = 1, f″(0) = 0, so T<sub>2,0</sub>(x) = x.', 'Definition of T<sub>n,a</sub>'],
    ['sin x − x = f‴(c)x<sup>3</sup>/3! for some c between 0 and x.', "Taylor's Theorem"],
    ['f‴(c) = −cos c.', 'Differentiation rules'],
    ['|−cos c| ≤ 1, so |sin x − x| ≤ |x|<sup>3</sup>/6.', 'Bound |cos c| ≤ 1']
  ],
  [
    ['f(0) = 0, f′(0) = 1, f″(0) = 0, so T<sub>2,0</sub>(x) = 1 + x.', 'The constant term is f(0) = 0, not 1.', 1],
    ['sin x − x = f‴(0)x<sup>3</sup>/3!.', 'The remainder uses f‴ at an unknown c between 0 and x, not at 0.', 2],
    [
      'sin x − x = f‴(c)x<sup>3</sup>/2! for some c between 0 and x.',
      'The remainder for T₂ has (n + 1)! = 3! = 6 in the denominator.',
      2
    ],
    ['f‴(c) = cos c.', 'sin → cos → −sin → −cos: the third derivative is −cos.', 3]
  ]
);
m7pf(
  'rem',
  'Prove: for 0 &lt; x ≤ 1, |e<sup>x</sup> − (1 + x + x<sup>2</sup>/2)| &lt; x<sup>3</sup>/2.',
  [
    ['Let f(x) = e<sup>x</sup> and a = 0; every derivative of f is e<sup>x</sup>.', 'Differentiation rules'],
    ['T<sub>2,0</sub>(x) = 1 + x + x<sup>2</sup>/2.', 'Definition of T<sub>n,a</sub>'],
    ['e<sup>x</sup> − T<sub>2,0</sub>(x) = e<sup>c</sup>x<sup>3</sup>/3! for some c in (0, x).', "Taylor's Theorem"],
    ['Since c &lt; x ≤ 1, e<sup>c</sup> &lt; e<sup>1</sup> &lt; 3.', 'Exponential is increasing'],
    ['So |e<sup>x</sup> − T<sub>2,0</sub>(x)| &lt; 3x<sup>3</sup>/6 = x<sup>3</sup>/2.', 'Algebra']
  ],
  [
    ['T<sub>2,0</sub>(x) = 1 + x + x<sup>2</sup>.', 'The x² coefficient is f″(0)/2! = 1/2.', 1],
    [
      'e<sup>x</sup> − T<sub>2,0</sub>(x) = e<sup>c</sup>x<sup>2</sup>/2! for some c in (0, x).',
      'The remainder of T₂ uses the third derivative and x³/3!.',
      2
    ],
    [
      'Since c &lt; x ≤ 1, e<sup>c</sup> &lt; 1.',
      'c &gt; 0 makes e<sup>c</sup> &gt; 1; the useful bound is e<sup>c</sup> &lt; e &lt; 3.',
      3
    ],
    ['So |e<sup>x</sup> − T<sub>2,0</sub>(x)| &lt; 3x<sup>3</sup>/2.', '3x³/3! = 3x³/6 = x³/2; the 3! was dropped.', 4]
  ]
);
m7pf(
  'rem',
  'Prove: cos x ≥ 1 − x<sup>2</sup>/2 for every real x.',
  [
    ['Let f(x) = cos x and a = 0, so T<sub>1,0</sub>(x) = 1.', 'Definition of T<sub>n,a</sub>'],
    ['cos x − 1 = f″(c)x<sup>2</sup>/2! for some c between 0 and x.', "Taylor's Theorem"],
    ['f″(c) = −cos c, so cos x = 1 − (cos c)x<sup>2</sup>/2.', 'Differentiation rules'],
    ['cos c ≤ 1 and x<sup>2</sup> ≥ 0, so (cos c)x<sup>2</sup>/2 ≤ x<sup>2</sup>/2.', 'Bound |cos c| ≤ 1'],
    ['Therefore cos x ≥ 1 − x<sup>2</sup>/2.', 'Algebra']
  ],
  [
    ['cos x − 1 = f″(0)x<sup>2</sup>/2!.', 'The remainder is evaluated at an unknown c between 0 and x, not at 0.', 1],
    ['f″(c) = cos c, so cos x = 1 + (cos c)x<sup>2</sup>/2.', 'The second derivative of cos is −cos.', 2],
    [
      'cos c ≥ −1, so (cos c)x<sup>2</sup>/2 ≤ x<sup>2</sup>/2.',
      'cos c ≥ −1 bounds the term from below; this step needs cos c ≤ 1.',
      3
    ],
    [
      'Therefore cos x ≤ 1 − x<sup>2</sup>/2.',
      'Subtracting something ≤ x²/2 from 1 gives at least 1 − x²/2: the inequality is reversed.',
      4
    ]
  ]
);

// ======================================================================
// Wiring
// ======================================================================
xAdd('m137', 'bigO', 0.75, m7bigOPoly, m7bigOSeries, m7bigOLim, m7bigOOrder);
xAdd('m137', 'series', 0.75, m7divTest, m7divTest, m7divPick, m7divTF, m7divUse);
xAdd('m137', 'evt', 0.7, m7evtApply, m7ivtCount, m7ivtWhere, m7ivtValue, m7ivtTrap);
xAdd('m137', 'disc', 0.75, m7discPiece, m7discRat, m7discSpecial);
xAdd('m137', 'mvtb', 0.65, m7mvtBound, m7mvtLip, m7mvtSqrt, m7mvtSame, m7mvtRoots);
xAdd('m137', 'trig', 0.75, m7trigChain, m7trigChain, m7trigNum, m7trigZero);
xAdd('m137', 'epsd', 0.65, m7dLin, m7dQuad, m7dRecip, m7dNeg);
xAdd('m137', 'newton', 0.5, m7newtStep, m7newtData, m7newtFormula, m7newtFail);
xAdd('m137', 'linerr', 0.5, m7linSide, m7linBound, m7linWhere);
xAdd('m137', 'seqchar', 0.5, m7scSign, m7scCompute, m7scOsc, m7scFloor);
for (const k of Object.keys(M7PF)) xAdd('m137', k, 0.25, () => m7proofQ(pick(M7PF[k])));
