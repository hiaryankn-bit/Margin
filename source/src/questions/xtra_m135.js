// ===== Extra question generators and bank items for MATH 135 (course id 'm135') =====
// Owner: the MATH 135 squad.
// Loads after every course file and before questions/examfmt, so topics extended here still get the course's
// real test format applied. Use xAdd(cid, nodeId, weight, ...generators) and xNode(cid, worldId, node, after)
// from questions/examx.js to extend topics; never edit other files.
// Every name defined here starts with xm5 so nothing clashes in the shared global scope.

// ---------- small helpers ----------
// Write negative numbers with a real minus sign everywhere in a generated question (prompt, options, steps).
// "3√2i" reads as 3√(2i): put a space before i after a root
const xm5sqi = h => String(h).replace(/(√\d+)i\b/g, '$1 i');
const xm5neg = q => {
  for (const p of q.multi || [q]) {
    p.prompt = xm5sqi(negFix(p.prompt));
    p.steps = (p.steps || []).map(x => xm5sqi(negFix(x)));
    for (const o of p.options || []) o.html = xm5sqi(negFix(o.html));
  }
  return q;
};
const xm5add = (nid, w, ...gs) => xAdd('m135', nid, w, ...gs.map(g => () => xm5neg(g())));
const xm5primes = [5, 7, 11, 13];
const xm5isPrime = n => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};
const xm5sup = (b, e) => `${b}<sup>${e}</sup>`;
// k·x with the coefficient 1 hidden
const xm5t = (k, v) => (k === 1 ? v : k === -1 ? '−' + v : minus(k) + v);
// a·v + b, signs tidy
const xm5lin = (a, v, b) => (b === 0 ? xm5t(a, v) : `${xm5t(a, v)} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`);
// x² + bx + c
const xm5quad = (v, b, c) =>
  `${v}²${b === 0 ? '' : ` ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}${v}`}${c === 0 ? '' : ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}`}`;
const xm5H = 'Check the fine print: is the modulus prime? Is the gcd 1? Does p ∤ a?';

// ======================================================================
// Trap Detector (Ch 8 fine print), randomized true/false
// ======================================================================
function xm5TrapFlt() {
  const m = pick([5, 7, 11, 13, 17, 9, 15, 21, 25, 8, 10, 12, 14]);
  const prime = xm5isPrime(m);
  let a;
  if (prime) a = Math.random() < 0.25 ? m * R(1, 4) : R(2, 4 * m);
  else
    do {
      a = R(2, 3 * m);
    } while (powmod(a, m - 1, m) === 1);
  const ok = prime && a % m !== 0;
  return tf(
    `By Fermat's Little Theorem, ${xm5sup(a, m - 1)} ≡ 1 (mod ${m}).`,
    ok,
    ok
      ? `${m} is prime and ${m} ∤ ${a}, so FℓT gives ${xm5sup(a, m - 1)} ≡ 1 (mod ${m}).`
      : prime
        ? `${m} | ${a}, so FℓT does not apply. In fact ${xm5sup(a, m - 1)} ≡ 0 (mod ${m}).`
        : `${m} is not prime, so FℓT does not apply. In fact ${xm5sup(a, m - 1)} ≡ ${powmod(a, m - 1, m)} (mod ${m}).`,
    xm5H
  );
}
function xm5TrapInv() {
  const m = R(6, 30),
    a = R(2, m - 1),
    g = gcd(a, m),
    t = g === 1;
  return tf(
    `${C(a)} has a multiplicative inverse in ${Z(m)}.`,
    t,
    t
      ? `gcd(${a}, ${m}) = 1, so the inverse exists: ${INV(a)} = ${C(inv(a, m))}, since ${a}·${inv(a, m)} = ${a * inv(a, m)} ≡ 1 (mod ${m}).`
      : `gcd(${a}, ${m}) = ${g} ≠ 1, so by INV ℤ<sub>m</sub> there is no inverse.`,
    xm5H
  );
}
function xm5TrapCount() {
  const m = pick([8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24]),
    a = R(2, m - 1),
    c = R(1, m - 1),
    d = gcd(a, m),
    n = c % d === 0 ? d : 0;
  const claim = Math.random() < 0.5 ? n : pick([1, d, 0, m / d].filter(x => x !== n));
  const t = claim === n;
  const sols = [];
  for (let x = 0; x < m; x++) if ((a * x - c) % m === 0) sols.push(x);
  return tf(
    `In ${Z(m)}, the equation ${C(a)}${C('x')} = ${C(c)} has exactly ${claim} solution${claim === 1 ? '' : 's'}.`,
    t,
    `gcd(${a}, ${m}) = ${d}. ${
      n
        ? `${d} | ${c}, so by MAT there are exactly ${d}: ${sols.map(C).join(', ')}.`
        : `${d} ∤ ${c}, so by MAT there are no solutions.`
    }`,
    'MAT: [a][x] = [c] in ℤₘ has solutions iff d = gcd(a, m) divides c, and then exactly d of them.'
  );
}
function xm5TrapExp() {
  const p = pick(xm5primes),
    E = R(p + 2, 70);
  const e = Math.random() < 0.5 ? E % (p - 1) || p - 1 : E % p || p;
  if (e === E) return xm5TrapExp();
  let bad = -1;
  for (let x = 2; x < p && bad < 0; x++) if (powmod(x, E, p) !== powmod(x, e, p)) bad = x;
  const t = bad < 0;
  return tf(
    `${xm5sup('x', E)} ≡ ${xm5sup('x', e)} (mod ${p}) for every integer x.`,
    t,
    t
      ? `By FℓT's corollary, x<sup>${p}</sup> ≡ x (mod ${p}), so an exponent can drop by ${p - 1} at a time. ${E} ≡ ${e} (mod ${p - 1}), so the two powers agree for every x.`
      : `Exponents reduce mod p − 1 = ${p - 1}, not mod p. ${E} ≢ ${e} (mod ${p - 1}). Counterexample x = ${bad}: ${xm5sup(bad, E)} ≡ ${powmod(bad, E, p)} but ${xm5sup(bad, e)} ≡ ${powmod(bad, e, p)} (mod ${p}).`,
    'Exponents reduce modulo p − 1, never modulo p.'
  );
}
function xm5TrapCrt() {
  const pairs = [
    [3, 4],
    [3, 5],
    [4, 5],
    [5, 6],
    [4, 7],
    [5, 7],
    [7, 8],
    [5, 9],
    [7, 9],
    [8, 9],
    [6, 9],
    [4, 6],
    [6, 10],
    [8, 12],
    [9, 12],
    [10, 15]
  ];
  const [m1, m2] = pick(pairs),
    a1 = R(0, m1 - 1),
    a2 = R(0, m2 - 1),
    g = gcd(m1, m2);
  const sys = `n ≡ ${a1} (mod ${m1}), n ≡ ${a2} (mod ${m2})`;
  if (g > 1)
    return tf(
      `The Chinese Remainder Theorem applies to the system ${sys}.`,
      false,
      `CRT needs gcd(m₁, m₂) = 1, but gcd(${m1}, ${m2}) = ${g}. (Such a system may have no solutions at all.)`,
      xm5H
    );
  const M = Math.random() < 0.5 ? m1 * m2 : m1 + m2;
  return tf(
    `The system ${sys} has a unique solution modulo ${M}${M === m1 * m2 ? ` = ${m1}·${m2}` : ` = ${m1} + ${m2}`}.`,
    M === m1 * m2,
    M === m1 * m2
      ? `gcd(${m1}, ${m2}) = 1, so by CRT the solution is unique modulo ${m1}·${m2} = ${M}.`
      : `CRT gives uniqueness modulo m₁m₂ = ${m1 * m2}, not m₁ + m₂ = ${M}.`,
    xm5H
  );
}
function xm5TrapCancel() {
  const m = R(6, 30),
    a = R(2, m - 1),
    d = gcd(a, m),
    t = d === 1;
  const form = R(0, 1);
  const s = form
    ? `For all integers x and y: if ${a}x ≡ ${a}y (mod ${m}), then x ≡ y (mod ${m}).`
    : `In ${Z(m)}, if ${C(a)}${C('x')} = ${C(0)}, then ${C('x')} = ${C(0)}.`;
  return tf(
    s,
    t,
    t
      ? `gcd(${a}, ${m}) = 1, so ${C(a)} has an inverse and you may cancel it (CD with a coprime factor).`
      : `gcd(${a}, ${m}) = ${d} ≠ 1, so you cannot cancel ${a}. Counterexample: ${form ? `x = ${m / d}, y = 0: ${a}·${m / d} = ${(a * m) / d} ≡ 0 (mod ${m}), but ${m / d} ≢ 0` : `${C(a)}${C(m / d)} = ${C((a * m) / d)} = ${C(0)}, but ${C(m / d)} ≠ ${C(0)}`}.`,
    xm5H
  );
}
function xm5TrapClaimInv() {
  let m, a;
  do {
    m = R(7, 31);
    a = R(2, m - 2);
  } while (gcd(a, m) !== 1);
  const i = inv(a, m),
    b = pick([i, i, m - i, mod(i + 1, m), mod(i - 1, m)]),
    t = b === i;
  return tf(
    `In ${Z(m)}, ${INV(a)} = ${C(b)}.`,
    t,
    `${a}·${b} = ${a * b} ≡ ${mod(a * b, m)} (mod ${m}).${t ? '' : ` The inverse is ${C(i)}: ${a}·${i} = ${a * i} ≡ 1.`}`,
    'Multiply: the product must be ≡ 1.'
  );
}
function xm5TrapFltInv() {
  const p = pick([7, 11, 13, 17]),
    a = R(2, p - 1),
    k = pick([p - 2, p - 2, p - 1, p]);
  const t = powmod(a, k + 1, p) === 1;
  return tf(
    `In ${Z(p)}, ${INV(a)} = ${C(xm5sup(a, k))}.`,
    t,
    t
      ? `${a}·${xm5sup(a, k)} = ${xm5sup(a, k + 1)}. ${p} is prime and ${p} ∤ ${a}, so by FℓT ${xm5sup(a, p - 1)} ≡ 1 (mod ${p})${
          k + 1 === p - 1
            ? ''
            : `, and ${xm5sup(a, k + 1)} = ${xm5sup(a, p - 1)}·${xm5sup(a, k + 2 - p)} ≡ ${xm5sup(a, k + 2 - p)} = ${a ** (k + 2 - p)} ≡ 1 (mod ${p})`
        }. So the product is ≡ 1.`
      : `${a}·${xm5sup(a, k)} = ${xm5sup(a, k + 1)} ≡ ${powmod(a, k + 1, p)} (mod ${p}), not 1. FℓT gives ${INV(a)} = ${C(xm5sup(a, p - 2))}.`,
    xm5H
  );
}
function xm5TrapClass() {
  const m = R(4, 15),
    x = R(-40, 40),
    y = Math.random() < 0.5 ? mod(x, m) : R(0, m - 1),
    t = mod(x - y, m) === 0;
  return tf(
    `${C(minus(x))} = ${C(y)} in ${Z(m)}.`,
    t,
    `${minus(x)} − ${y} = ${minus(x - y)}, which ${t ? 'is' : 'is not'} a multiple of ${m}.`,
    'Two classes are equal exactly when m divides the difference.'
  );
}
xm5add(
  'trap',
  0.4,
  xm5TrapFlt,
  xm5TrapInv,
  xm5TrapCount,
  xm5TrapExp,
  xm5TrapCrt,
  xm5TrapCancel,
  xm5TrapClaimInv,
  xm5TrapFltInv,
  xm5TrapClass
);

// ======================================================================
// Polar Form
// ======================================================================
// angles are k·π/12
const xm5ang = k => {
  k = mod(k, 24);
  if (!k) return '0';
  const g = gcd(k, 12),
    n = k / g,
    d = 12 / g;
  return `${n === 1 ? '' : n}π${d === 1 ? '' : '/' + d}`;
};
const xm5angP = k => {
  k = mod(k, 24);
  if (k > 12) k -= 24;
  return k < 0 ? '−' + xm5ang(-k) : xm5ang(k);
};
const xm5cis = (r, a) => {
  if (a[0] === '−') a = `(${a})`;
  return String(r) === '1' ? `cos ${a} + i sin ${a}` : `${r}(cos ${a} + i sin ${a})`;
};
// a nice modulus for angle k (exact components)
function xm5nice(k) {
  if (k % 6 === 0) {
    const r = R(1, 9);
    return [String(r), r];
  }
  if (k % 3 === 0) {
    const t = R(1, 3);
    return pick([
      [String(2 * t), 2 * t],
      [t === 1 ? '√2' : `${t}√2`, t * Math.SQRT2]
    ]);
  }
  const t = R(1, 4);
  return [String(2 * t), 2 * t];
}
const xm5val = (r, k) => [nz(r * Math.cos((k * Math.PI) / 12)), nz(r * Math.sin((k * Math.PI) / 12))];
function xm5PolToStd() {
  const k = pick([0, 2, 3, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22]),
    [rs, r] = xm5nice(k),
    [re, im] = xm5val(r, k);
  return mc(
    `Write z = ${xm5cis(rs, xm5ang(k))} in standard form.`,
    cstr(re, im),
    [cstr(im, re), cstr(re, -im), cstr(-re, im), cstr(-re, -im), cstr(-im, -re), cstr(im, -re), cstr(r, 0)],
    [
      `Real part: ${rs}·cos ${xm5ang(k)} = ${cstr(re, 0)}. Imaginary part: ${rs}·sin ${xm5ang(k)} = ${cstr(im, 0)}.`,
      `So z = ${cstr(re, im)}.`
    ],
    'Real part r cos θ, imaginary part r sin θ.'
  );
}
function xm5StdToPolP() {
  const k = pick([2, 3, 4, 8, 9, 10, 14, 15, 16, 20, 21, 22]),
    [rs, r] = xm5nice(k),
    [re, im] = xm5val(r, k);
  const r2 = Math.round(r * r);
  return mc(
    `Write z = ${cstr(re, im)} in polar form r(cos θ + i sin θ) with r &gt; 0 and −π &lt; θ ≤ π.`,
    xm5cis(rs, xm5angP(k)),
    [xm5cis(rs, xm5angP(-k)), xm5cis(rs, xm5angP(12 - k)), xm5cis(rs, xm5angP(k + 12)), xm5cis(String(r2), xm5angP(k))],
    [
      `r = |z| = √(a² + b²) = ${rs}.`,
      `The signs of the real and imaginary parts put z in quadrant ${Math.floor(mod(k, 24) / 6) + 1}, so θ = ${xm5angP(k)} (in (−π, π]).`
    ],
    'Find r, use the signs of a and b to pick the quadrant, then write θ in the requested range.'
  );
}
function xm5PolProd() {
  const quo = Math.random() < 0.4;
  const r2 = R(1, 4),
    r1 = quo ? r2 * R(1, 4) : R(1, 5),
    k1 = R(1, 23),
    k2 = R(1, 23);
  const z = xm5cis(r1, xm5ang(k1)),
    w = xm5cis(r2, xm5ang(k2));
  const rr = quo ? r1 / r2 : r1 * r2,
    kk = quo ? k1 - k2 : k1 + k2;
  const ans = xm5cis(rr, xm5ang(kk));
  return mc(
    `Let z = ${z} and w = ${w}. Write <b>${quo ? 'z/w' : 'zw'}</b> in polar form with θ ∈ [0, 2π).`,
    ans,
    [
      xm5cis(quo ? r1 - r2 || r1 * r2 : r1 + r2, xm5ang(kk)),
      xm5cis(rr, xm5ang(quo ? k1 + k2 : k1 - k2)),
      xm5cis(rr, xm5ang(kk + 12)),
      xm5cis(quo ? r1 * r2 : r1 + r2, xm5ang(quo ? k1 + k2 : k1 - k2)),
      xm5cis(rr + 1, xm5ang(kk))
    ],
    [
      quo
        ? `Divide the moduli and subtract the arguments: ${r1}/${r2} = ${rr}, ${xm5ang(k1)} − ${xm5ang(k2)} ≡ ${xm5ang(kk)} (mod 2π).`
        : `Multiply the moduli and add the arguments: ${r1}·${r2} = ${rr}, ${xm5ang(k1)} + ${xm5ang(k2)} ≡ ${xm5ang(kk)} (mod 2π).`,
      `So ${quo ? 'z/w' : 'zw'} = ${ans}.`
    ],
    quo ? 'Polar division: divide moduli, subtract arguments.' : 'Polar multiplication: multiply moduli, add arguments.'
  );
}
function xm5PolConj() {
  const r = R(2, 6),
    k = pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23]);
  const what = pick(['conj', 'recip', 'neg']);
  const res = {
    conj: xm5cis(r, xm5ang(-k)),
    recip: xm5cis(frs(1, r), xm5ang(-k)),
    neg: xm5cis(r, xm5ang(k + 12))
  };
  const lab = { conj: 'z̄', recip: '1/z', neg: '−z' }[what];
  return mc(
    `Let z = ${xm5cis(r, xm5ang(k))}. Write <b>${lab}</b> in polar form with θ ∈ [0, 2π).`,
    res[what],
    [
      ...Object.keys(res)
        .filter(x => x !== what)
        .map(x => res[x]),
      xm5cis(what === 'recip' ? frs(1, r) : r, xm5ang(k)),
      xm5cis(what === 'recip' ? -r : r, xm5ang(12 - k)),
      xm5cis(r, xm5ang(12 - k))
    ],
    [
      {
        conj: `Conjugating reflects z in the real axis: same modulus, argument −θ ≡ ${xm5ang(-k)}.`,
        recip: `1/z = (1/r)(cos(−θ) + i sin(−θ)): modulus 1/${r}, argument −θ ≡ ${xm5ang(-k)}.`,
        neg: `−z = (cos π + i sin π)·z: same modulus, argument θ + π ≡ ${xm5ang(k + 12)}.`
      }[what]
    ],
    'Conjugate: negate the angle. Reciprocal: invert r and negate the angle. Negative: add π.'
  );
}
function xm5PolFix() {
  const r = R(2, 7),
    k = pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]);
  const neg = Math.random() < 0.5;
  const given = neg ? `−${r}(cos ${xm5ang(k)} + i sin ${xm5ang(k)})` : `${r}(cos ${xm5ang(k)} − i sin ${xm5ang(k)})`;
  const ansK = neg ? k + 12 : -k;
  return mc(
    `w = ${given} is <b>not</b> in polar form. Which is its polar form with r &gt; 0 and θ ∈ [0, 2π)?`,
    xm5cis(r, xm5ang(ansK)),
    [xm5cis(r, xm5ang(k)), xm5cis(r, xm5ang(neg ? -k : k + 12)), xm5cis(r, xm5ang(12 - k)), xm5cis(r, xm5ang(k + 6))],
    [
      neg
        ? `r must be positive. −1 = cos π + i sin π, so w = ${r}(cos(${xm5ang(k)} + π) + i sin(${xm5ang(k)} + π)) = ${xm5cis(r, xm5ang(ansK))}.`
        : `cos θ − i sin θ = cos(−θ) + i sin(−θ), so w = ${xm5cis(r, xm5ang(ansK))}.`
    ],
    'Polar form needs r > 0 and a plus sign between cos θ and i sin θ.'
  );
}
function xm5PolArgTF() {
  // z = a + bi with a < 0 or in other quadrants; the tan⁻¹(b/a) trap
  const [x, y] = pick([
    [1, 1],
    [Math.sqrt(3), 1],
    [1, Math.sqrt(3)]
  ]);
  const sx = pick([1, -1]),
    sy = pick([1, -1]),
    s = pick([1, 2, 3]);
  const re = s * sx * x,
    im = s * sy * y;
  const kTrue = Math.round((Math.atan2(im, re) * 12) / Math.PI),
    kTrap = Math.round((Math.atan(im / re) * 12) / Math.PI);
  const claimK = Math.random() < 0.5 ? kTrue : kTrap;
  const t = mod(claimK - kTrue, 24) === 0;
  return tf(
    `θ = ${xm5angP(claimK)} is an argument of z = ${cstr(re, im)}.`,
    t,
    `z is in quadrant ${Math.floor(mod(kTrue, 24) / 6) + 1}, so its principal argument is ${xm5angP(kTrue)}.${t ? '' : ` tan⁻¹(b/a) = ${xm5angP(kTrap)} ignores the quadrant: it points at −z.`}`,
    'tan⁻¹(b/a) only lands in quadrants 1 and 4. Check the signs of a and b.'
  );
}
xm5add('cpolar', 0.5, xm5PolToStd, xm5StdToPolP, xm5PolProd, xm5PolConj, xm5PolFix, xm5PolArgTF);

// ======================================================================
// Pick the Method
// ======================================================================
const xm5MW = ['Counterexample', 'Induction on n', 'Check n = 1, 2, 3 and conclude', 'Prove the converse'];
function xm5MethParity() {
  const c = pick([2, 4, 6, 8, 10]),
    d = R(1, 9),
    par1 = d % 2 ? 'odd' : 'even',
    other = d % 2 ? 'even' : 'odd';
  const E = xm5quad('n', c, d);
  const S = `For n ∈ ℤ: if ${E} is even, then n is ${par1}.`;
  const why = `${E} ≡ n + ${d} (mod 2) since n² ≡ n and ${c}n ≡ 0. So if n is ${other}, ${E} is odd: that is the contrapositive, and it is a one-line computation.`;
  const ask = R(0, 2);
  if (ask === 0)
    return mc(
      `Best way to prove: <b>${S}</b>`,
      'Contrapositive',
      shuffle(xm5MW.slice()),
      [why],
      'The hypothesis is about an expression; the conclusion is about n. Which is easier to start from?'
    );
  if (ask === 1)
    return mc(
      `<b>${S}</b><br>In a proof by contrapositive, what do you assume?`,
      `n is ${other}`,
      [`n is ${par1}`, `${E} is even`, `${E} is odd`],
      [`Contrapositive of "A ⇒ B" is "¬B ⇒ ¬A": assume n is ${other}, prove ${E} is odd.`],
      'Negate the conclusion.'
    );
  return mc(
    `<b>${S}</b><br>In a proof by contradiction, what do you assume?`,
    `${E} is even and n is ${other}`,
    [`${E} is odd and n is ${other}`, `n is ${other}`, `${E} is even and n is ${par1}`],
    [`To contradict "A ⇒ B", assume A ∧ ¬B: ${E} is even AND n is ${other}.`],
    'The negation of an implication is "hypothesis and not conclusion".'
  );
}
function xm5MethExists() {
  let r1, r2;
  do {
    r1 = R(-6, 6);
    r2 = R(-6, 6);
  } while (r1 === r2);
  const b = -(r1 + r2),
    c = r1 * r2;
  return mc(
    `Best way to prove: <b>There is an integer x with ${xm5quad('x', b, c)} = 0.</b>`,
    'Give one explicit x and check it',
    ['Let x be arbitrary and show it works', 'Induction on x', 'Contrapositive'],
    [
      `An ∃ statement needs one witness. x = ${r1}: ${par(r1)}² ${pm(b * r1)} ${pm(c)} = ${r1 * r1 + b * r1 + c}. ✓ (x = ${r2} works too.)`
    ],
    'What does ∃ need?'
  );
}
function xm5MethForall() {
  if (Math.random() < 0.5) {
    const c = pick([3, 5, 7, 11, 13, 17, 19, 23, 41]);
    return mc(
      `How do you deal with: <b>For every n ∈ ℕ, n² + n + ${c} is prime.</b>`,
      'Disprove it with a counterexample',
      ['Prove it by induction', 'Prove it by contradiction', 'Check n = 1, 2, 3 and conclude it is true'],
      [
        `It is false. n = ${c - 1}: ${c - 1}² + ${c - 1} + ${c} = ${c * c} = ${c}², not prime. One counterexample kills a ∀.`
      ],
      'Try n = c − 1.'
    );
  }
  const k = pick([1, 3, 5, 7]),
    c = R(1, 9),
    t = c % 2 === 1;
  const E = xm5quad('n', k, c);
  return mc(
    `How do you deal with: <b>For every integer n, ${E} is odd.</b>`,
    t ? 'Prove it by cases: n even, n odd' : 'Disprove it with a counterexample',
    t
      ? ['Disprove it with a counterexample', 'Check n = 1, 2, 3 and conclude', 'Prove the converse']
      : ['Prove it by cases: n even, n odd', 'Check n = 1, 2, 3 and conclude', 'Prove it by induction on n'],
    [
      `n² + ${xm5t(k, 'n')} = n(n + ${k}), and n, n + ${k} have opposite parity, so it is always even. Adding ${c} gives an ${t ? 'odd' : 'even'} number.`,
      t
        ? 'So the statement is true: cases on parity make this rigorous.'
        : `So it is false: n = 0 gives ${c}, which is even.`
    ],
    'Test a couple of values first to see whether it is even true.'
  );
}
function xm5MethInd() {
  const v = R(0, 1);
  if (v === 0) {
    const b = R(3, 12);
    return mc(
      `Best way to prove: <b>For every n ≥ 1, ${b - 1} | (${xm5sup(b, 'n')} − 1).</b>`,
      'Induction on n',
      ['Counterexample', 'Check n = 1, 2, 3 and conclude', 'Prove the converse'],
      [
        `A ∀n ∈ ℕ statement with a natural k → k + 1 step: ${xm5sup(b, 'k+1')} − 1 = ${b}(${xm5sup(b, 'k')} − 1) + ${b - 1}. (A congruence argument, ${b} ≡ 1 (mod ${b - 1}), also works.)`
      ],
      'Indexed by n, and each case builds on the previous one.'
    );
  }
  const a = R(2, 9);
  return mc(
    `Best way to prove: <b>For every n ≥ 1, ${a} + ${2 * a} + ⋯ + ${a}n = ${a}n(n + 1)/2.</b>`,
    'Induction on n',
    ['Counterexample', 'Check n = 1, 2, 3 and conclude', 'Contradiction on n = 0'],
    [`A summation formula over n ∈ ℕ: add the (k + 1)st term ${a}(k + 1) to both sides in the inductive step.`],
    'Sums indexed by n are the classic induction setting.'
  );
}
function xm5MethContra() {
  const v = R(0, 2);
  const S = [
    `√${pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15])} is irrational.`,
    `There is no largest multiple of ${R(2, 15)}.`,
    `log<sub>2</sub> ${pick([3, 5, 7, 11])} is irrational.`
  ][v];
  return mc(
    `Best way to prove: <b>${S}</b>`,
    'Contradiction',
    ['Induction', 'Counterexample', 'Direct calculation with a calculator'],
    [
      '"No such thing" or "irrational" statements are negative: assume the opposite (a largest one, or a fraction a/b) and derive something impossible.'
    ],
    'The statement says something does NOT exist.'
  );
}
function xm5MethIff() {
  const p = pick([2, 3, 5, 7, 11, 13]);
  return mc(
    `Best way to prove: <b>For every integer n, ${p} | n² if and only if ${p} | n.</b>`,
    'Prove both directions: (⇒) and (⇐)',
    ['Prove only the (⇒) direction', 'Check one example of each direction', 'Counterexample'],
    [
      `"If and only if" is two implications. (⇐): n = ${p}k gives n² = ${p}(${p}k²). (⇒): ${p} is prime, so PAD applies.`
    ],
    'How many implications does "iff" contain?'
  );
}
function xm5MethUnique() {
  const a = R(2, 9),
    b = R(-9, 9),
    c = R(-9, 9);
  return mc(
    `Best way to prove: <b>The equation ${xm5lin(a, 'x', b)} = ${c} has exactly one real solution.</b>`,
    'Show a solution exists, then assume x₁ and x₂ both work and show x₁ = x₂',
    ['Show one solution exists; that is enough', 'Assume no solution exists and stop', 'Check x = 0, 1, 2'],
    [
      `"Exactly one" = existence (x = ${frs(c - b, a)} works) + uniqueness (${a}x₁ ${pm(b)} = ${a}x₂ ${pm(b)} ⇒ x₁ = x₂).`
    ],
    'Exactly one = at least one AND at most one.'
  );
}
xm5add(
  'method',
  0.4,
  xm5MethParity,
  xm5MethExists,
  xm5MethForall,
  xm5MethInd,
  xm5MethContra,
  xm5MethIff,
  xm5MethUnique
);

// ======================================================================
// Spot the Bad Line
// ======================================================================
function xm5ErrReuse() {
  const [d, a, b] = pick([
    ['d', 'a', 'b'],
    ['m', 'x', 'y'],
    ['k', 'b', 'c'],
    ['a', 'b', 'c']
  ]);
  const x = R(2, 9);
  let y;
  do {
    y = pick([-1, 1]) * R(2, 9);
  } while (x + y === 0);
  const v = d === 'k' ? 'j' : 'k';
  return errq(
    `Claim: if ${d} | ${a} and ${d} | ${b}, then ${d} | (${x}${a} ${y < 0 ? '−' : '+'} ${Math.abs(y)}${b}).`,
    [
      `Since ${d} | ${a}, ${a} = ${v}${d} for some ${v} ∈ ℤ.`,
      `Since ${d} | ${b}, ${b} = ${v}${d}.`,
      `So ${x}${a} ${y < 0 ? '−' : '+'} ${Math.abs(y)}${b} = ${xm5t(x + y, v)}${d}.`,
      `${xm5t(x + y, v)} ∈ ℤ, so ${d} | (${x}${a} ${y < 0 ? '−' : '+'} ${Math.abs(y)}${b}).`
    ],
    1,
    `It reuses ${v}: ${b} = ℓ${d} for some (possibly different) integer ℓ. Reusing ${v} secretly assumes ${a} = ${b}.`
  );
}
function xm5ErrDiv0() {
  const a = R(2, 12);
  if (Math.random() < 0.5)
    return errq(
      `Claim: the only real solution of x² = ${a}x is x = ${a}.`,
      [
        `Start from x² = ${a}x.`,
        `Divide both sides by x: x = ${a}.`,
        `Check: ${a}² = ${a * a} = ${a}·${a}, so x = ${a} works.`,
        `So x = ${a} is the only solution.`
      ],
      1,
      `x could be 0, and you cannot divide by 0. In fact x = 0 is also a solution: x² − ${a}x = x(x − ${a}).`
    );
  let b;
  do {
    b = R(-6, 9);
  } while (b === a || b === 0);
  return errq(
    `Claim: the only real solution of x(x ${pm(-b)}) = ${a}(x ${pm(-b)}) is x = ${a}.`,
    [
      `Start from x(x ${pm(-b)}) = ${a}(x ${pm(-b)}).`,
      `Divide both sides by x ${pm(-b)}: x = ${a}.`,
      `Check: x = ${a} makes both sides ${a}(${a} ${pm(-b)}) = ${a * (a - b)}.`,
      `So x = ${a} is the only solution.`
    ],
    1,
    `x ${pm(-b)} is 0 when x = ${b}, and then the division is illegal. x = ${b} is a second solution.`
  );
}
function xm5ErrIndAlg() {
  const b = R(3, 13),
    ds = [];
  for (let d = 2; d <= b - 1; d++) if ((b - 1) % d === 0) ds.push(d);
  const d = pick(ds);
  return errq(
    `Claim: ${d} | (${xm5sup(b, 'n')} − 1) for every n ≥ 1.`,
    [
      `Base case: ${b} − 1 = ${b - 1} = ${d}·${(b - 1) / d}.`,
      `Assume ${d} | (${xm5sup(b, 'k')} − 1) for some k ≥ 1.`,
      `Then ${xm5sup(b, 'k+1')} − 1 = ${b}(${xm5sup(b, 'k')} − 1).`,
      `${d} divides ${xm5sup(b, 'k')} − 1, so it divides ${xm5sup(b, 'k+1')} − 1, and the claim holds by POMI.`
    ],
    2,
    `${b}(${xm5sup(b, 'k')} − 1) = ${xm5sup(b, 'k+1')} − ${b}, not ${xm5sup(b, 'k+1')} − 1. The correct identity is ${xm5sup(b, 'k+1')} − 1 = ${b}(${xm5sup(b, 'k')} − 1) + ${b - 1}. (The claim is true; this step is not.)`
  );
}
function xm5ErrLct() {
  let a, m, c, d;
  do {
    m = pick([8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 26, 28]);
    a = R(2, m - 1);
    d = gcd(a, m);
  } while (d === 1);
  c = d * R(1, m / d - 1);
  return errq(
    `Solve ${a}x ≡ ${c} (mod ${m}).`,
    [
      `gcd(${a}, ${m}) = ${d}, and ${d} | ${c}, so by LCT solutions exist.`,
      `Divide ${a} and ${c} by ${d}, keeping the modulus: ${a / d}x ≡ ${c / d} (mod ${m}).`,
      `Solve that congruence for x.`,
      `So there is exactly one solution modulo ${m}.`
    ],
    1,
    `Dividing through by d = ${d} must divide the modulus too: ${a / d}x ≡ ${c / d} (mod ${m / d}). From ${m} | (${a}x − ${c}) you only get ${m / d} | (${a / d}x − ${c / d}). By LCT there are ${d} solutions mod ${m}.`
  );
}
function xm5ErrFltMod() {
  let p, a, E;
  do {
    p = pick(xm5primes);
    a = R(2, p - 1);
    E = R(p + 3, 90);
  } while (E % p === E % (p - 1) || powmod(a, E, p) === powmod(a, E % p, p));
  const q = Math.floor(E / p),
    r = E % p;
  return errq(
    `Find the remainder of ${xm5sup(a, E)} divided by ${p}.`,
    [
      `${p} is prime and ${p} ∤ ${a}.`,
      `By FℓT, ${xm5sup(a, p - 1)} ≡ 1 (mod ${p}).`,
      `${E} = ${q}·${p} + ${r}, so ${xm5sup(a, E)} ≡ ${xm5sup(a, r)} (mod ${p}).`,
      `So the remainder is ${powmod(a, r, p)}.`
    ],
    2,
    `FℓT lets you reduce the exponent mod p − 1 = ${p - 1}, not mod ${p}: ${E} = ${Math.floor(E / (p - 1))}·${p - 1} + ${E % (p - 1)}, so ${xm5sup(a, E)} ≡ ${xm5sup(a, E % (p - 1))} ≡ ${powmod(a, E, p)} (mod ${p}).`
  );
}
function xm5ErrExamples() {
  const k = pick([1, 3, 5, 7, 9]),
    c = pick([0, 2, 4, 6, 8, 10]);
  const E = xm5quad('n', k, c),
    f = n => n * n + k * n + c;
  return errq(
    `Claim: ${E} is even for every integer n.`,
    [
      `For n = 1: ${f(1)}, which is even.`,
      `For n = 2: ${f(2)}, which is even.`,
      `For n = 3: ${f(3)}, which is even.`,
      `It holds in every case checked, so it is true for every integer n.`
    ],
    3,
    `The claim is true, but examples never prove a ∀ statement. A proof: n² + ${xm5t(k, 'n')} = n(n + ${k}), and one of n, n + ${k} is even.`
  );
}
function xm5ErrIneq() {
  const a = R(2, 9),
    c = R(1, 20);
  return errq(
    `Claim: for real x and y, if x &lt; y then ${c} − ${a}x &lt; ${c} − ${a}y.`,
    [
      `Assume x &lt; y.`,
      `Multiply both sides by −${a}: −${a}x &lt; −${a}y.`,
      `Add ${c} to both sides: ${c} − ${a}x &lt; ${c} − ${a}y.`,
      `This is what we wanted, so the claim holds.`
    ],
    1,
    `Multiplying an inequality by a negative number flips it: −${a}x &gt; −${a}y. (The claim is false: x = 0, y = 1.)`
  );
}
function xm5ErrConverse() {
  const p = pick([2, 3, 5, 7, 11]);
  return errq(
    `Claim: for n ∈ ℤ, if ${p} | n², then ${p} | n.`,
    [`Assume ${p} | n.`, `Then n = ${p}m for some m ∈ ℤ.`, `So n² = ${p}(${p}m²).`, `Hence ${p} | n², as required.`],
    0,
    `Line 1 assumes the conclusion, so the proof shows the converse. Start from ${p} | n·n and use PAD (${p} is prime).`
  );
}
xm5add(
  'err',
  0.35,
  xm5ErrReuse,
  xm5ErrDiv0,
  xm5ErrIndAlg,
  xm5ErrLct,
  xm5ErrFltMod,
  xm5ErrExamples,
  xm5ErrIneq,
  xm5ErrConverse
);

// ======================================================================
// Induction Logic
// ======================================================================
function xm5IndStep() {
  const b = R(3, 12);
  const k = xm5sup(b, 'k');
  return mc(
    `Claim: ${b - 1} | (${xm5sup(b, 'n')} − 1) for every n ≥ 1. In the inductive step, which identity lets you use the hypothesis ${b - 1} | (${k} − 1)?`,
    `${xm5sup(b, 'k+1')} − 1 = ${b}(${k} − 1) + ${b - 1}`,
    [
      `${xm5sup(b, 'k+1')} − 1 = ${b}(${k} − 1)`,
      `${xm5sup(b, 'k+1')} − 1 = (${k} − 1) + ${b}`,
      `${xm5sup(b, 'k+1')} − 1 = ${b}(${k} − 1) − ${b - 1}`,
      `${xm5sup(b, 'k+1')} − 1 = ${k}(${b} − 1)`
    ],
    [
      `${b}(${k} − 1) + ${b - 1} = ${xm5sup(b, 'k+1')} − ${b} + ${b - 1} = ${xm5sup(b, 'k+1')} − 1. ✓`,
      `${b - 1} divides both terms, so by DIC it divides ${xm5sup(b, 'k+1')} − 1.`
    ],
    'Expand each option and compare with b^(k+1) − 1.'
  );
}
function xm5IndHyp() {
  const v = R(0, 2),
    w = x => (x.length > 1 ? `(${x})` : x);
  let P, N;
  if (v === 0) {
    const b = R(3, 12);
    P = x => `${b - 1} | (${xm5sup(b, x)} − 1)`;
    N = 1;
  } else if (v === 1) {
    const c = R(3, 9);
    N = 1;
    for (let n = 1; n < 60; n++) if (2 ** n <= c * n) N = n + 1;
    P = x => `${xm5sup(2, x)} &gt; ${c}${w(x)}`;
  } else {
    const a = R(2, 9);
    N = 1;
    P = x => `Σ<sub>i=1</sub><sup>${x}</sup> ${a}(2i − 1) = ${a}${w(x)}²`;
  }
  return mc(
    `Claim: ${P('n')} for every integer n ≥ ${N}. For a proof by (simple) induction, the inductive hypothesis is:`,
    `Assume ${P('k')} for some integer k ≥ ${N}.`,
    [
      `Assume ${P('k')} for every integer k ≥ ${N}.`,
      `Assume ${P('k+1')} for some integer k ≥ ${N}.`,
      `Assume ${P('n')} for every integer n ≥ ${N}.`
    ],
    ['The hypothesis is for one arbitrary k ("for some k"). "For every k" assumes the statement you are proving.'],
    'Arbitrary but fixed k.'
  );
}
function xm5IndBase() {
  const j = R(2, 4),
    p = R(1, 4),
    q = pick([-3, -2, -1, 1, 2, 3]);
  const given = Array.from({ length: j }, (_, i) => `x<sub>${i + 1}</sub> = ${R(1, 9)}`).join(', ');
  return mc(
    `${given}, and x<sub>n</sub> = ${xm5t(p, `x<sub>n−1</sub>`)} ${q < 0 ? '−' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}x<sub>n−${j}</sub> for n ≥ ${j + 1}. To prove a formula for x<sub>n</sub> by strong induction, how many base cases must you check?`,
    String(j),
    ['1', '2', '3', '4', '5'].filter(s => s !== String(j)),
    [
      `x<sub>n</sub> looks back ${j} terms, so the step from k to k + 1 needs ${j} earlier cases: check n = 1, …, ${j}.`
    ],
    'How far back does the recurrence reach?'
  );
}
function xm5IndTerm() {
  const a = R(2, 9);
  let b;
  do {
    b = pick([-1, 1]) * R(1, 9);
  } while (a + b === 0);
  const f = `${a}i ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
  const opt = (x, y) => xm5lin(x, 'k', y);
  return mc(
    `Inductive step for a formula for Σ<sub>i=1</sub><sup>n</sup> (${f}): Σ<sub>i=1</sub><sup>k+1</sup> (${f}) = Σ<sub>i=1</sub><sup>k</sup> (${f}) + <b>?</b>`,
    opt(a, a + b),
    [opt(a, b), opt(a, a), opt(a + b, a), opt(a, a + b + 1), `${a}(k + 1)`].filter(s => s !== opt(a, a + b)),
    [`The new term is f(k + 1) = ${a}(k + 1) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${opt(a, a + b)}.`],
    'Substitute i = k + 1 into the summand.'
  );
}
function xm5IndMinN() {
  const c = R(2, 12);
  let N = 1;
  for (let n = 1; n < 80; n++) if (2 ** n <= c * n) N = n + 1;
  const fails = N - 1;
  return nq(
    `What is the smallest positive integer N such that 2<sup>n</sup> &gt; ${c}n for <b>every</b> n ≥ N? (This N is where an induction proof would put its base case.)`,
    N,
    {
      int: true,
      pos: true,
      wrong: [N - 1, N + 1, N + 2, c],
      steps: [
        fails >= 1 ? `n = ${fails}: 2<sup>${fails}</sup> = ${2 ** fails} ≤ ${c * fails}, so it fails there.` : '',
        `n = ${N}: 2<sup>${N}</sup> = ${2 ** N} &gt; ${c * N}. From there each step doubles the left side but adds only ${c} to the right, so it keeps holding.`
      ].filter(Boolean),
      hint: 'Tabulate 2ⁿ and cn for small n.'
    }
  );
}
function xm5IndShow() {
  const a = R(2, 9);
  const S = x => `Σ<sub>i=1</sub><sup>${x}</sup> ${a}(2i − 1)`;
  return mc(
    `Claim: ${S('n')} = ${a}n² for all n ≥ 1. After assuming ${S('k')} = ${a}k², what must the inductive step show?`,
    `${S('k+1')} = ${a}(k + 1)²`,
    [`${S('k+1')} = ${a}k² + ${a}(k + 1)`, `${S('k')} = ${a}(k + 1)²`, `${S('k+1')} = ${a}k² + 1`],
    [`P(k + 1) is the claim with n = k + 1. Then add the term ${a}(2k + 1): ${a}k² + ${a}(2k + 1) = ${a}(k + 1)².`],
    'Write P(k + 1) by replacing n with k + 1 everywhere.'
  );
}
xm5add('ind', 0.3, xm5IndStep, xm5IndHyp, xm5IndBase, xm5IndTerm, xm5IndMinN, xm5IndShow);

// ======================================================================
// Subsets & Proofs
// ======================================================================
const xm5ap = (a, b) => `{${xm5lin(a, 'k', b)} : k ∈ ℤ}`;
function xm5SetAP() {
  const c = R(2, 6),
    a = Math.random() < 0.6 ? c * R(1, 3) : R(2, 12),
    e = R(0, c - 1),
    b = Math.random() < 0.6 ? e + c * R(-1, 2) : R(-5, 9);
  let bad = null;
  for (let k = 0; k <= c && bad === null; k++) if (mod(a * k + b - e, c) !== 0) bad = k;
  const t = bad === null;
  return tf(
    `${xm5ap(a, b)} ⊆ ${xm5ap(c, e)}`,
    t,
    t
      ? `Let x = ${xm5lin(a, 'k', b)}. Then x = ${c}(${xm5lin(a / c, 'k', (b - e) / c)})${e ? ' ' + pm(e) : ''}, so x is in the second set.`
      : `k = ${bad} gives ${a * bad + b}, and ${a * bad + b} − ${e} = ${a * bad + b - e} is not a multiple of ${c}, so ${a * bad + b} is not in the second set.`,
    'Write an arbitrary element of the left set and try to put it in the form of the right set.'
  );
}
function xm5SetDiv() {
  const a = R(4, 30),
    ds = [2, 3, 4, 5, 6, 7].filter(d => a % d === 0 && d !== a);
  let b;
  if (ds.length && Math.random() < 0.5) b = pick(ds);
  else
    do {
      b = R(2, 12);
    } while (b === a);
  const t = a % b === 0;
  return tf(
    `{x ∈ ℤ : ${a} | x} ⊆ {x ∈ ℤ : ${b} | x}`,
    t,
    t ? `${b} | ${a}, so if ${a} | x then ${b} | x by TD.` : `x = ${a} is in the first set, but ${b} ∤ ${a}.`,
    'Every multiple of the first number must be a multiple of the second.'
  );
}
function xm5SetPow() {
  const S = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])
    .slice(0, R(3, 4))
    .sort((a, b) => a - b);
  const u = pick(S),
    v = pick(S.filter(x => x !== u)),
    out = pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => !S.includes(x)));
  const st = pick([
    [
      `{${Math.min(u, v)}, ${Math.max(u, v)}} ∈ 𝒫(S)`,
      true,
      `{${Math.min(u, v)}, ${Math.max(u, v)}} ⊆ S, so it is an element of 𝒫(S).`
    ],
    [`{${u}, ${out}} ∈ 𝒫(S)`, false, `${out} ∉ S, so {${u}, ${out}} is not a subset of S.`],
    [
      `${u} ∈ 𝒫(S)`,
      false,
      `Elements of 𝒫(S) are subsets of S. ${u} is an element of S; {${u}} is the element of 𝒫(S).`
    ],
    [`{{${u}}} ⊆ 𝒫(S)`, true, `Its only element, {${u}}, is a subset of S, so it is in 𝒫(S).`],
    [`∅ ∈ 𝒫(S)`, true, `∅ ⊆ S, so ∅ ∈ 𝒫(S).`],
    [`S ∈ 𝒫(S)`, true, `S ⊆ S, so S ∈ 𝒫(S).`],
    [`|𝒫(S)| = ${2 * S.length}`, false, `|𝒫(S)| = 2<sup>${S.length}</sup> = ${2 ** S.length}.`],
    [`|𝒫(S)| = ${2 ** S.length}`, true, `|𝒫(S)| = 2<sup>|S|</sup> = 2<sup>${S.length}</sup>.`]
  ]);
  return tf(`Let S = {${S.join(', ')}}. ${st[0]}`, st[1], st[2], '𝒫(S) is the set of all subsets of S.');
}
function xm5SetCart() {
  const S = shuffle([1, 2, 3, 4, 5, 6]).slice(0, R(2, 3)).sort(),
    T = shuffle(['a', 'b', 'c', 'd']).slice(0, R(2, 3)).sort();
  const x = pick([pick(S), pick(T)]),
    y = pick([pick(S), pick(T)]);
  const t = S.includes(x) && T.includes(y);
  return tf(
    `Let S = {${S.join(', ')}} and T = {${T.join(', ')}}. (${x}, ${y}) ∈ S × T`,
    t,
    t
      ? `${x} ∈ S and ${y} ∈ T.`
      : `S × T needs first coordinate in S and second in T: ${!S.includes(x) ? `${x} ∉ S` : `${y} ∉ T`}.`,
    'Order matters in an ordered pair.'
  );
}
function xm5SetSize() {
  const a = R(4, 15),
    b = R(4, 15),
    i = R(0, Math.min(a, b) - 1);
  return nq(`|A| = ${a}, |B| = ${b} and |A ∩ B| = ${i}. What is |A ∪ B|?`, a + b - i, {
    int: true,
    pos: true,
    wrong: [a + b, a + b - 2 * i, a + b + i],
    steps: [`Inclusion–exclusion: |A ∪ B| = |A| + |B| − |A ∩ B| = ${a} + ${b} − ${i} = ${a + b - i}.`],
    hint: 'Elements in both sets are counted twice in |A| + |B|.'
  });
}
const xm5SetIds = [
  ['A − (B ∪ C) = (A − B) ∩ (A − C)', true, 'Not in B or C means not in B and not in C.'],
  [
    'A − (B ∩ C) = (A − B) ∩ (A − C)',
    false,
    'It should be ∪: A = {1}, B = {1}, C = ∅ gives {1} on the left and ∅ on the right.'
  ],
  ['A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)', true, 'Distributive law.'],
  ['A ∪ (B ∩ C) = (A ∪ B) ∩ C', false, 'A = {1}, B = C = ∅: the left side is {1}, the right side is ∅.'],
  ['If A ⊆ B, then A ∩ B = A', true, 'Every element of A is already in B.'],
  ['If A ⊆ B, then A ∪ B = A', false, 'A = ∅, B = {1}: A ∪ B = {1} ≠ ∅.'],
  ['If A ∩ B = A ∩ C, then B = C', false, 'A = ∅ makes both sides ∅ for any B and C.'],
  ['If A ⊆ B and B ⊆ C, then A ⊆ C', true, 'Subset is transitive: x ∈ A ⇒ x ∈ B ⇒ x ∈ C.'],
  ['A × (B ∪ C) = (A × B) ∪ (A × C)', true, '(x, y) with x ∈ A and y in B or C.'],
  ['(A − B) ∪ (B − A) = A ∪ B', false, 'Elements of A ∩ B are missing on the left: A = B = {1}.']
];
const xm5SetId = () => {
  const [q, t, e] = pick(xm5SetIds);
  return tf(`For all sets A, B, C: ${q}`, t, e, 'Try small sets, including ∅, to hunt for a counterexample.');
};
xm5add('setlogic', 0.3, xm5SetAP, xm5SetDiv, xm5SetPow, xm5SetCart, xm5SetSize, xm5SetId);

// ======================================================================
// Proof Lab drills: GCD theory, congruences, complex numbers
// ======================================================================
// Same shape as questions/proofs.js ({thm, lines: [{t, why}], bad: [{t, err}]}) and built with its proofQ.
// Each proof also lists alt: wrong-but-plausible justifications. They replace proofQ's generic distractors in the
// "what justifies line j?" part, so no distractor can also be a valid reason for any line of that proof.
const xm5pf = (thm, lines, bad, alt) => ({
  thm,
  lines: lines.map(([t, why]) => ({ t, why })),
  bad: bad.map(([t, err]) => ({ t, err })),
  alt
});
function xm5proofQ(P) {
  const q = proofQ(P),
    b = q.multi[1],
    alt = shuffle(P.alt.slice());
  let i = 0;
  for (const o of b.options) if (o.key !== b.answer) o.html = alt[i++];
  return q;
}

// ---- GCD theory ----
const xm5PfGcdWR = xm5pf(
  'Prove: if a = qb + r with a, b, q, r ∈ ℤ and a, b not both 0, then gcd(a, b) = gcd(b, r).',
  [
    ['Assume a = qb + r, where a, b, q, r are integers.', 'Assumption'],
    [
      'Let d be any common divisor of a and b. Since r = a·1 + b·(−q), d | r. So every common divisor of a and b is a common divisor of b and r.',
      'DIC'
    ],
    ['Conversely, let e be any common divisor of b and r. Since a = b·q + r·1, e | a.', 'DIC'],
    [
      'So {a, b} and {b, r} have exactly the same common divisors, hence the same greatest one: gcd(a, b) = gcd(b, r).',
      'Conclusion'
    ]
  ],
  [
    [
      'Let d be a common divisor of a and b. Since r &lt; b, d | r.',
      'Size has nothing to do with divisibility. The reason d | r is that r = a − qb is an integer combination of a and b (DIC).'
    ],
    [
      'Let d be a common divisor of a and b. Since a = qb + r and d | a, d | q and d | r.',
      'd | (qb + r) does not split into d | q and d | r: 2 | (3·1 + 1) but 2 ∤ 3 and 2 ∤ 1.'
    ],
    [
      'So gcd(a, b) = gcd(q, r).',
      'The remainder pairs with the divisor b, not the quotient q: 12 = 3·4 + 0, gcd(12, 4) = 4 but gcd(3, 0) = 3.'
    ],
    [
      'Conversely, every common divisor of b and r divides q.',
      'Nothing forces that: 14 = 3·4 + 2, and 2 divides 4 and 2 but not 3. What the proof needs is that it divides a = qb + r.'
    ]
  ],
  ['PAD', 'FℓT', 'Inductive hypothesis', 'BBD', 'CRT', 'Division Algorithm uniqueness']
);
const xm5PfCopProd = xm5pf(
  'Prove: if gcd(a, b) = 1, a | c and b | c, then ab | c.',
  [
    ['Assume gcd(a, b) = 1, a | c and b | c; write c = ka and c = ℓb with k, ℓ ∈ ℤ.', 'Assumption'],
    ['There are integers x, y with ax + by = 1.', "Bézout's Lemma"],
    ['Multiplying by c: c = c·ax + c·by.', 'Algebra'],
    ['Replace c by ℓb in the first term and by ka in the second: c = ℓb·ax + ka·by = ab(ℓx + ky).', 'Substitution'],
    ['ℓx + ky is an integer, so ab | c.', 'Definition of divisibility']
  ],
  [
    [
      'Since a | c and b | c, ab | c by DIC.',
      'DIC is about integer combinations, not products of divisors. Without gcd(a, b) = 1 it fails: 2 | 2 and 2 | 2 but 4 ∤ 2.'
    ],
    [
      'Write c = ka and c = kb for some integer k.',
      'Reusing k forces a = b (when c ≠ 0); the two multipliers need different names.'
    ],
    ['Multiplying by c: c = ax + bcy.', 'Only the second term got multiplied by c; it should be c = cax + cby.'],
    ['ab(ℓx + ky) = c, so c | ab.', 'The divisibility is backwards: c = ab·(integer) means ab | c.']
  ],
  ['PAD', 'CRT', 'FℓT', 'TD', 'Inductive hypothesis', 'LCT']
);
const xm5PfDivGcd = xm5pf(
  'Prove: if gcd(a, b) = d with a, b not both 0, then gcd(a/d, b/d) = 1.',
  [
    ['Assume gcd(a, b) = d &gt; 0. Since d | a and d | b, a/d and b/d are integers.', 'Definition of gcd'],
    ['There are integers x, y with ax + by = d.', "Bézout's Lemma"],
    ['Dividing by d ≠ 0: (a/d)x + (b/d)y = 1.', 'Algebra'],
    ['So gcd(a/d, b/d) = 1.', 'CCT']
  ],
  [
    [
      'Dividing by d: (a/d)x + (b/d)y = 1, so gcd(a/d, b/d) = 1 by Bézout’s Lemma.',
      'Bézout goes the other way (from a gcd to a combination). Getting gcd = 1 from a combination equal to 1 is CCT.'
    ],
    [
      'There are unique integers x, y with ax + by = d.',
      'Bézout gives existence only; there are infinitely many such pairs.'
    ],
    [
      'Since d | a and d | b, a/d and b/d are both prime.',
      'Nothing makes them prime: gcd(16, 36) = 4 gives 4 and 9, and neither is prime.'
    ],
    ['Dividing by d: (a/d)x + (b/d)y = d.', 'The right side d also gets divided: d/d = 1.']
  ],
  ['PAD', 'FℓT', 'TD', 'Inductive hypothesis', 'Division Algorithm', 'CRT']
);
function xm5PfCCTRand() {
  let a, b, c, d;
  do {
    a = R(1, 7);
    b = R(1, 7);
    c = R(1, 7);
    d = R(1, 7);
  } while (a * d - b * c !== 1 || (a === c && b === d) || (a === 1 && c === 1));
  const f = xm5lin(a, 'n', b),
    g = xm5lin(c, 'n', d);
  return xm5pf(
    `Prove: gcd(${f}, ${g}) = 1 for every integer n.`,
    [
      ['Let n be an arbitrary integer.', 'Assumption'],
      [`Take x = −${c} and y = ${a}, which are integers.`, 'Choice of witnesses'],
      [
        `Then (${f})x + (${g})y = −${xm5t(a * c, 'n')} − ${b * c} + ${xm5t(a * c, 'n')} + ${a * d} = ${a * d} − ${b * c} = 1.`,
        'Algebra'
      ],
      [`So gcd(${f}, ${g}) = 1.`, 'CCT'],
      ['Since n was arbitrary, this holds for every integer n.', 'Conclusion']
    ],
    [
      [
        `Since (${f})x + (${g})y = 1, gcd(${f}, ${g}) = 1 by Bézout's Lemma.`,
        'Bézout goes from a gcd to a combination. From a combination equal to 1 to gcd = 1 is CCT.'
      ],
      [
        `Since gcd(${a}, ${c}) = 1, gcd(${f}, ${g}) = 1.`,
        'Coprime leading coefficients are not enough: gcd(n + 1, n + 3) = 2 whenever n is odd.'
      ],
      [
        `Testing n = 0, 1, 2 gives gcd 1 each time, so the gcd is always 1.`,
        'Examples cannot prove a statement about every integer n.'
      ],
      [
        `Then (${f})x + (${g})y = ${a * d} + ${b * c} = ${a * d + b * c}.`,
        `Sign error: x = −${c} makes the ${b}·${c} term negative, so the total is ${a * d} − ${b * c} = 1.`
      ]
    ],
    ['PAD', 'FℓT', 'TD', 'Inductive hypothesis', 'BBD', 'CRT']
  );
}

// ---- Congruences ----
// m | b^(2n+1) + c^(n+2): pick (m, b, c) with c ≡ b² (mod m) and m | b + c²
const xm5Cong7 = [];
for (const m of [7, 11, 13, 17, 19])
  for (let b = 2; b < m; b++) {
    const c = (b * b) % m;
    if (c >= 2 && c !== b && b * b > m && (b + c * c) % m === 0) xm5Cong7.push([m, b, c]);
  }
function xm5PfCongRand() {
  const [m, b, c] = pick(xm5Cong7),
    B = b * b,
    s = b + c * c;
  const E1 = xm5sup(b, '2n+1'),
    E2 = xm5sup(c, 'n+2'),
    cn = xm5sup(c, 'n'),
    Bn = xm5sup(B, 'n');
  return xm5pf(
    `Prove: ${m} | ${E1} + ${E2} for every integer n ≥ 0.`,
    [
      [`Let n ≥ 0 be an integer. Then ${E1} = ${b}·${Bn} and ${E2} = ${c * c}·${cn}.`, 'Exponent rules'],
      [`${B} ≡ ${c} (mod ${m}), so ${Bn} ≡ ${cn} (mod ${m}).`, 'PC (powers)'],
      [`So ${E1} + ${E2} ≡ ${b}·${cn} + ${c * c}·${cn} (mod ${m}).`, 'PC (sums and products)'],
      [`${b}·${cn} + ${c * c}·${cn} = ${s}·${cn} = ${m}·${s / m}·${cn}.`, 'Algebra'],
      [`That is ≡ 0 (mod ${m}), so ${m} | ${E1} + ${E2}.`, 'Conclusion']
    ],
    [
      [
        `${B} ≡ ${c} (mod ${m}), so ${Bn} ≡ ${c} (mod ${m}).`,
        `Raising both sides to the n-th power gives ${cn} on the right, not ${c}.`
      ],
      [`${E1} = ${xm5sup(B, 'n+1')}.`, `${xm5sup(B, 'n+1')} = ${xm5sup(b, '2n+2')}, one factor of ${b} too many.`],
      [
        `By FℓT, ${E1} ≡ 1 (mod ${m}).`,
        `FℓT only gives ${xm5sup(b, m - 1)} ≡ 1 (mod ${m}); the odd exponent 2n + 1 is never a multiple of ${m - 1}.`
      ],
      [
        `Checking n = 0 and n = 1 gives multiples of ${m}, so it holds for all n ≥ 0.`,
        'Examples cannot prove a ∀ statement.'
      ]
    ],
    ['FℓT', 'CRT', "Bézout's Lemma", 'Inductive hypothesis', 'LCT', 'CCT']
  );
}
const xm5PfCongDiv = xm5pf(
  'Prove: if a ≡ b (mod m) and d | m (with d ≥ 1), then a ≡ b (mod d).',
  [
    ['Assume a ≡ b (mod m) and d | m.', 'Assumption'],
    ['Then m | (a − b).', 'Definition of congruence'],
    ['Since d | m and m | (a − b), d | (a − b).', 'TD'],
    ['Therefore a ≡ b (mod d).', 'Definition of congruence']
  ],
  [
    ['Then a − b = m.', 'm | (a − b) means a − b = km for some integer k, not a − b = m.'],
    ['Since m | (a − b) and d | m, (a − b) | d.', 'The divisibility runs the wrong way: TD gives d | (a − b).'],
    ['Since d | m, m | d, so d | (a − b).', 'Divisibility is not symmetric: 2 | 6 but 6 ∤ 2.']
  ],
  ['BBD', 'FℓT', 'CRT', 'PAD', "Bézout's Lemma", 'CCT']
);
const xm5PfLctExist = xm5pf(
  'Prove: if gcd(a, m) = 1, then ax ≡ c (mod m) has an integer solution x.',
  [
    ['Assume gcd(a, m) = 1.', 'Assumption'],
    ['There are integers s, t with as + mt = 1.', "Bézout's Lemma"],
    ['Multiplying by c: a(sc) + m(tc) = c.', 'Algebra'],
    ['So a(sc) − c = m(−tc), and −tc ∈ ℤ, so m | a(sc) − c.', 'Definition of divisibility'],
    ['Therefore a(sc) ≡ c (mod m): x = sc is a solution.', 'Definition of congruence']
  ],
  [
    [
      'Divide both sides by a: x ≡ c/a (mod m).',
      'Division is not defined for congruences, and c/a need not be an integer.'
    ],
    [
      'By FℓT, a<sup>m−1</sup> ≡ 1 (mod m), so x = a<sup>m−2</sup>c works.',
      'FℓT needs m to be prime, and m is any modulus here.'
    ],
    ['Since gcd(a, m) = 1, a ≡ 1 (mod m).', 'Coprime does not mean congruent to 1: gcd(3, 10) = 1 but 3 ≢ 1 (mod 10).'],
    [
      'So a(sc) − c = m(tc), so m | a(sc) − c.',
      'Sign error: a(sc) − c = −m(tc). (The conclusion survives, but the line is false.)'
    ]
  ],
  ['FℓT', 'CRT', 'PAD', 'Inductive hypothesis', 'TD', 'BBD']
);
function xm5PfLctNone() {
  let a, m, c, d;
  do {
    m = R(6, 30);
    a = R(2, m - 1);
    d = gcd(a, m);
  } while (d === 1);
  do {
    c = R(1, m - 1);
  } while (c % d === 0);
  return xm5pf(
    `Prove: ${a}x ≡ ${c} (mod ${m}) has no integer solution.`,
    [
      [`Suppose, for a contradiction, that an integer x satisfies ${a}x ≡ ${c} (mod ${m}).`, 'Assumption'],
      [`Then ${m} | (${a}x − ${c}), so ${a}x − ${c} = ${m}k for some integer k.`, 'Definition of congruence'],
      [`Rearranging, ${c} = ${a}x − ${m}k.`, 'Algebra'],
      [`${d} | ${a} and ${d} | ${m}, so ${d} | (${a}x − ${m}k) = ${c}.`, 'DIC'],
      [`But ${d} ∤ ${c}: a contradiction. So there is no solution.`, 'Conclusion']
    ],
    [
      [
        `gcd(${a}, ${m}) = ${d} ≠ 1, so ${a} has no inverse mod ${m}, so there is no solution.`,
        `No inverse does not mean no solution: ${a}x ≡ ${a} (mod ${m}) has the solution x = 1.`
      ],
      [
        `Then ${a}x − ${c} = ${m}k, so x = (${c} + ${m}k)/${a} is an integer.`,
        `Nothing says ${a} divides ${c} + ${m}k; dividing proves nothing.`
      ],
      [`${d} | ${a} and ${d} | ${m}, so ${d} | (${a}x + ${m}k) = ${c}.`, `${c} = ${a}x − ${m}k, not ${a}x + ${m}k.`],
      [`Then ${m} | (${a}x + ${c}).`, `${a}x ≡ ${c} (mod ${m}) means ${m} | (${a}x − ${c}).`]
    ],
    ['FℓT', 'CRT', "Bézout's Lemma", 'PAD', 'Inductive hypothesis', 'CCT']
  );
}

// ---- Complex numbers ----
const xm5CxAlt = ['Triangle Inequality (TIQ)', 'FTA', 'CJRT', 'CNRT', 'Rational Roots Theorem', 'Division Algorithm'];
const xm5PfModProd = xm5pf(
  'Prove: |zw| = |z||w| for all z, w ∈ ℂ.',
  [
    ['Let z, w ∈ ℂ.', 'Assumption'],
    ['|zw|² = (zw)·(the conjugate of zw).', 'PM: u·ū = |u|²'],
    ['The conjugate of zw is z̄·w̄, so |zw|² = zw·z̄w̄.', 'PCJ (conjugates of sums, products, powers)'],
    ['zw·z̄w̄ = (z·z̄)(w·w̄).', 'Associativity and commutativity'],
    ['(z·z̄)(w·w̄) = |z|²|w|², so |zw|² = |z|²|w|².', 'PM: u·ū = |u|²'],
    ['|zw|, |z| and |w| are all ≥ 0, so taking square roots, |zw| = |z||w|.', 'Conclusion']
  ],
  [
    ['|zw|² = (zw)².', '|u|² = u·ū, not u²; u² is usually not even real (u = i gives −1).'],
    ['The conjugate of zw is z̄·w, so |zw|² = zw·z̄w.', 'Both factors must be conjugated: the conjugate of zw is z̄·w̄.'],
    [
      '|zw| ≤ |z| + |w| by the Triangle Inequality, so |zw| = |z||w|.',
      'TIQ is about sums, and an inequality cannot give an equality.'
    ],
    ['(z·z̄)(w·w̄) = |z|² + |w|².', 'A product of moduli squared is |z|²|w|², not a sum.']
  ],
  xm5CxAlt
);
const xm5PfUnitySum = xm5pf(
  'Prove: if ωⁿ = 1 and ω ≠ 1 (n ≥ 2), then 1 + ω + ω² + ⋯ + ωⁿ⁻¹ = 0.',
  [
    ['Let S = 1 + ω + ω² + ⋯ + ωⁿ⁻¹.', 'Definition (naming the sum)'],
    ['Then ωS = ω + ω² + ⋯ + ωⁿ.', 'Distributive law'],
    ['Subtracting, ωS − S = ωⁿ − 1, since every other term cancels.', 'Algebra (telescoping)'],
    ['ωⁿ = 1, so (ω − 1)S = 0.', 'Hypothesis ωⁿ = 1'],
    ['ω − 1 ≠ 0, so we can divide by it: S = 0.', 'Hypothesis ω ≠ 1']
  ],
  [
    ['Since ωⁿ = 1, ω = 1.', 'ω can be any n-th root of unity: i⁴ = 1 but i ≠ 1. (And ω ≠ 1 is given.)'],
    ['Then ωS = ω + ω² + ⋯ + ωⁿ⁻¹.', 'Multiplying by ω raises every exponent by one, so the last term is ωⁿ.'],
    ['(ω − 1)S = 0, so ω − 1 = 0, so ω = 1.', 'ω ≠ 1 is given, so the factor that must be 0 is S.'],
    [
      'Every ωᵏ has modulus 1, so |S| = n.',
      'The Triangle Inequality only gives |S| ≤ n; the terms point in different directions.'
    ]
  ],
  [
    'Triangle Inequality (TIQ)',
    'FTA',
    'CJRT',
    "De Moivre's Theorem (DMT)",
    'Rational Roots Theorem',
    'PM: |zw| = |z||w|'
  ]
);
const xm5PfUnitMod = xm5pf(
  'Prove: if zⁿ = 1 for some n ≥ 1, then |z| = 1.',
  [
    ['Assume zⁿ = 1.', 'Assumption'],
    ['Taking moduli of both sides, |zⁿ| = |1| = 1.', 'Equal numbers have equal moduli'],
    ['|zⁿ| = |z|ⁿ, so |z|ⁿ = 1.', 'PM: |zw| = |z||w|'],
    ['|z| is a real number ≥ 0, and the only real r ≥ 0 with rⁿ = 1 is r = 1.', 'Properties of real numbers'],
    ['Therefore |z| = 1: every n-th root of unity lies on the unit circle.', 'Conclusion']
  ],
  [
    ['|zⁿ| = n|z|, so n|z| = 1.', 'The modulus of a power is the power of the modulus: |zⁿ| = |z|ⁿ.'],
    ['Since zⁿ = 1, z = 1.', 'There are n different n-th roots of unity; i⁴ = 1 with i ≠ 1.'],
    ['|z|ⁿ = 1, so |z| = 1 or |z| = −1.', 'A modulus is never negative, so −1 is impossible.'],
    ['Taking moduli of both sides, |zⁿ| = n.', '|1| = 1, not n.']
  ],
  [
    'Triangle Inequality (TIQ)',
    'FTA',
    'CJRT',
    'Rational Roots Theorem',
    'Definition of conjugate',
    'Division Algorithm'
  ]
);
const xm5PfRealQuad = xm5pf(
  'Prove: for every z ∈ ℂ, (x − z)(x − z̄) is a polynomial with real coefficients.',
  [
    ['Write z = a + bi with a, b ∈ ℝ.', 'Standard form'],
    ['(x − z)(x − z̄) = x² − (z + z̄)x + z·z̄.', 'Algebra'],
    [
      'z + z̄ = (a + bi) + (a − bi) = 2a, and z·z̄ = (a + bi)(a − bi) = a² − b²i² = a² + b².',
      'Definition of conjugate and i² = −1'
    ],
    ['So (x − z)(x − z̄) = x² − 2ax + (a² + b²), and −2a and a² + b² are real.', 'Conclusion']
  ],
  [
    ['z + z̄ = 2bi.', 'The imaginary parts cancel and the real parts double: z + z̄ = 2a.'],
    ['z·z̄ = a² − b².', 'i² = −1 turns −b²i² into +b².'],
    ['(x − z)(x − z̄) = x² − z·z̄.', 'The middle term −(z + z̄)x is missing; this is not a difference of squares.'],
    ['Write z = a + bi with a, b ∈ ℂ.', 'a and b must be real for standard form.']
  ],
  ['Triangle Inequality (TIQ)', 'FTA', 'CJRT', "De Moivre's Theorem (DMT)", 'Rational Roots Theorem', 'CNRT']
);
const xm5PfDoubleAngle = xm5pf(
  "Prove, using De Moivre's Theorem: cos 2θ = cos²θ − sin²θ for every real θ.",
  [
    ['(cos θ + i sin θ)² = cos 2θ + i sin 2θ.', "De Moivre's Theorem (DMT)"],
    ['Expanding directly, (cos θ + i sin θ)² = cos²θ + 2i sin θ cos θ + i² sin²θ.', 'Algebra'],
    ['= (cos²θ − sin²θ) + i(2 sin θ cos θ).', 'i² = −1'],
    ['So cos 2θ + i sin 2θ = (cos²θ − sin²θ) + i(2 sin θ cos θ).', 'Both equal (cos θ + i sin θ)²'],
    ['Equating real parts: cos 2θ = cos²θ − sin²θ.', 'Equality of complex numbers']
  ],
  [
    ['(cos θ + i sin θ)² = cos(θ²) + i sin(θ²).', 'DMT multiplies the angle by 2; it does not square it.'],
    ['Expanding directly, (cos θ + i sin θ)² = cos²θ + i² sin²θ.', 'The middle term 2i sin θ cos θ is missing.'],
    ['Equating real parts: cos 2θ = 2 sin θ cos θ.', 'That is the imaginary part. The real part gives cos²θ − sin²θ.'],
    [
      'Expanding directly, (cos θ + i sin θ)² = (cos²θ + sin²θ) + i(2 sin θ cos θ).',
      'i² = −1 makes the sin²θ term negative.'
    ]
  ],
  ['Triangle Inequality (TIQ)', 'FTA', 'CJRT', 'CNRT', 'Rational Roots Theorem', 'PM: |zw| = |z||w|']
);

// Wire into topics. Topics that proofs.js already drills (gcdprops, cong, cstd, cpoly) get 0.2 so proofs do not
// crowd out computation there; the others get 0.25.
const xm5P = P => () => xm5proofQ(typeof P === 'function' ? P() : P);
const xm5Proofs = {
  gcdprops: [xm5PfGcdWR, xm5PfCopProd, xm5PfDivGcd, xm5PfCCTRand],
  cong: [xm5PfCongRand, xm5PfCongDiv],
  lct: [xm5PfLctExist, xm5PfLctNone],
  cstd: [xm5PfModProd],
  dm: [xm5PfDoubleAngle],
  roots: [xm5PfUnitySum, xm5PfUnitMod],
  cpoly: [xm5PfRealQuad]
};
for (const [nid, ps] of Object.entries(xm5Proofs))
  xAdd('m135', nid, ['gcdprops', 'cong', 'cstd', 'cpoly'].includes(nid) ? 0.2 : 0.25, ...ps.map(xm5P));
xAdd('m135', 'prooflab', 0.3, ...Object.values(xm5Proofs).flat().map(xm5P));
