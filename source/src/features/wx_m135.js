// ===== Written problems and "On your test" notes for MATH 135 (course id 'm135') =====
// Owner: the MATH 135 squad.
// Add written problems with WBANK.<cid>.push(() => ({ q, pts, ref })) and notes with
// LXA('<cid>_<nodeId>', { exam: [...] }). Loads after features/written (WBANK) and lessons/lxexam (LXA).
// Every template returns { q, pts, ref, ch }: ch is the world id the problem belongs to. Every number in a ref is
// computed here, never typed in. Helpers live inside this block so nothing leaks into the shared global scope.
// Chapters for the 11 original MATH 135 templates in written.js, so Written practice can filter them by chapter.
['proofs', 'ind', 'cong', 'crt', 'gcd', 'proofs', 'sets', 'cx', 'flt', 'cong', 'rsa'].forEach((ch, i) => {
  const f = WBANK.m135[i];
  if (f) WBANK.m135[i] = () => ({ ch, ...f() });
});
{
  const sup = x => `<sup>${x}</sup>`;
  const sb = x => `<sub>${x}</sub>`;
  const neg = x => minus(x);
  // Polynomial from coefficients, highest degree first, e.g. [1, -3, 0, 2] → x³ − 3x + 2
  const poly = (cs, v = 'x') => {
    const n = cs.length - 1;
    let s = '';
    cs.forEach((c, i) => {
      const k = n - i;
      if (!c) return;
      const a = Math.abs(c),
        body = (a === 1 && k > 0 ? '' : a) + (k > 0 ? v : '') + (k > 1 ? sup(k) : '');
      s += s ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? '−' : '') + body;
    });
    return s || '0';
  };
  const pmul = (p, q) => {
    const r = Array(p.length + q.length - 1).fill(0);
    p.forEach((a, i) => q.forEach((b, j) => (r[i + j] += a * b)));
    return r;
  };
  // a + bi with integer parts
  const cxs = (a, b) => {
    if (!b) return neg(a);
    const im = (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i';
    if (!a) return (b < 0 ? '−' : '') + im;
    return `${neg(a)} ${b < 0 ? '−' : '+'} ${im}`;
  };
  // √n simplified: √50 → 5√2
  const sqrtS = n => {
    let o = 1;
    for (let f = 2; f * f <= n; f++) while (n % (f * f) === 0) ((n /= f * f), (o *= f));
    return n === 1 ? String(o) : `${o === 1 ? '' : o}√${n}`;
  };
  const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
  const isP = n => n > 1 && primes.filter(p => p * p <= n).every(p => n % p);
  const divisors = n => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0);
  // Euclidean Algorithm lines: a = qb + r
  const euclid = (a, b) => {
    const L = [];
    while (b) {
      L.push(`${a} = ${Math.floor(a / b)}(${b}) + ${a % b}`);
      [a, b] = [b, a % b];
    }
    return L;
  };
  const W = WBANK.m135;
  // [u][v] = [uv] = [uv mod m], skipping steps that repeat
  const clsMul = (u, v, m) => {
    const p = u * v,
      q = mod(p, m);
    return `[${u}][${v}]` + (p === q ? ` = [${q}]` : ` = [${p}] = [${q}]`);
  };
  // Solve c·t ≡ r (mod m) for t, gcd(c, m) = 1, as text
  const solveLin = (c, r, m, t) => {
    c = mod(c, m);
    r = mod(r, m);
    if (c === 1) return 'No inverse is needed here';
    const u = inv(c, m);
    return `[${c}]${sup('−1')} = [${u}] in ℤ${sb(m)} (${c}·${u} = ${c * u} ≡ 1), so ${t} ≡ ${u}·${r} ≡ ${mod(u * r, m)} (mod ${m})`;
  };

  // ---------- Chapter 6: GCDs ----------
  // GCD With Remainders, proved, then used
  W.push(() => {
    let a, b;
    do {
      a = R(150, 600);
      b = R(40, a - 20);
    } while (gcd(a, b) < 2);
    const L = euclid(a, b);
    return {
      q: `Let a, b, q and r be integers with b ≠ 0 and a = qb + r. Prove that gcd(a, b) = gcd(b, r). Then use this fact to compute gcd(${a}, ${b}), showing each step.`,
      pts: 6,
      ch: 'gcd',
      ref: `Let d = gcd(a, b). Then d ∣ a and d ∣ b, so d ∣ a − qb = r by Divisibility of Integer Combinations (DIC); d is a common divisor of b and r. If c is any common divisor of b and r, then c ∣ qb + r = a by DIC, so c is a common divisor of a and b, hence c ≤ d. So d is the greatest common divisor of b and r: gcd(b, r) = d. (Same argument works with the roles swapped; b ≠ 0 so both gcds are defined.) Euclidean Algorithm: ${L.join('; ')}. By GCD With Remainders (GCD WR) at each line, gcd(${a}, ${b}) = ${gcd(a, b)} (the last non-zero remainder).`
    };
  });
  // Coprimeness and Divisibility
  W.push(() => {
    const m = pick([8, 9, 10, 12, 14, 15, 18, 20, 21, 22, 25, 26, 28]);
    let k;
    do k = R(3, 40);
    while (gcd(k, m) !== 1);
    const [, x, y] = egcd(m, k);
    return {
      q: `(a) Prove that for all integers a, b and c, if gcd(a, b) = 1 and a ∣ bc, then a ∣ c.<br>(b) Hence prove that for every integer n, if ${m} ∣ ${k}n, then ${m} ∣ n.`,
      pts: 6,
      ch: 'gcd',
      ref: `(a) Since gcd(a, b) = 1, by Bézout's Lemma (BL) there are integers x, y with ax + by = 1. Multiply by c: acx + bcy = c. Now a ∣ a and a ∣ bc, so by DIC a ∣ (ac)x + (bc)y = c. (b) The Euclidean Algorithm gives ${m}(${neg(x)}) + ${k}(${neg(y)}) = 1, so gcd(${m}, ${k}) = 1 (GCD CT, since 1 is a positive common divisor). If ${m} ∣ ${k}n, part (a) (Coprimeness and Divisibility, CAD) with a = ${m}, b = ${k}, c = n gives ${m} ∣ n.`
    };
  });
  // GCD Characterization Theorem: gcd(ak + b, ck + d) = 1 when ad − bc = 1
  W.push(() => {
    let a, c;
    do {
      a = R(2, 9);
      c = R(2, 9);
    } while (a === c || gcd(a, c) !== 1);
    // a·D − B·c = 1, then shift so B, D are positive
    const [, x, y] = egcd(a, c);
    let D = x,
      B = -y;
    while (B <= 0 || D <= 0) {
      B += a;
      D += c;
    }
    if (R(0, 1)) {
      B += a;
      D += c;
    }
    return {
      q: `Prove that gcd(${a}k + ${B}, ${c}k + ${D}) = 1 for every integer k. State the theorem you use and check its hypotheses.`,
      pts: 5,
      ch: 'gcd',
      ref: `${a}(${c}k + ${D}) − ${c}(${a}k + ${B}) = ${a * D} − ${c * B} = ${a * D - c * B}. So 1 is an integer combination of ${a}k + ${B} and ${c}k + ${D}. Also 1 > 0 and 1 divides both numbers. By the GCD Characterization Theorem (GCD CT) (if d > 0 is a common divisor of x and y and d = xs + yt for some integers s, t, then d = gcd(x, y)), gcd(${a}k + ${B}, ${c}k + ${D}) = 1 for every k ∈ ℤ.`
    };
  });
  // Division by the GCD
  W.push(() => {
    let a, b, g;
    do {
      g = R(2, 12);
      a = g * R(3, 25);
      b = g * R(3, 25);
    } while (a === b || gcd(a, b) !== g);
    const [, x, y] = egcd(a, b);
    return {
      q: `(a) Let a and b be integers, not both zero, with gcd(a, b) = d. Prove that gcd(a/d, b/d) = 1.<br>(b) Illustrate (a) with a = ${a} and b = ${b}: find d, integers x and y with ${a}x + ${b}y = d, and an integer combination of a/d and b/d that equals 1.`,
      pts: 6,
      ch: 'gcd',
      ref: `(a) d ∣ a and d ∣ b, so a/d and b/d are integers (definition of divisibility). By Bézout's Lemma (BL) there are integers x, y with ax + by = d. Since d > 0, divide by d: (a/d)x + (b/d)y = 1. 1 is a positive common divisor of a/d and b/d and is an integer combination of them, so by the GCD Characterization Theorem (GCD CT) gcd(a/d, b/d) = 1 (Division by the GCD, DB GCD). (b) d = ${g}; EEA: ${a}(${neg(x)}) + ${b}(${neg(y)}) = ${g}; dividing by ${g}: ${a / g}(${neg(x)}) + ${b / g}(${neg(y)}) = 1, so gcd(${a / g}, ${b / g}) = 1.`
    };
  });
  // gcd(n, n + k)
  W.push(() => {
    const k = pick([4, 6, 8, 9, 10, 12, 14, 15, 18, 20]),
      D = divisors(k);
    return {
      q: `(a) Prove that gcd(n, n + 1) = 1 for every integer n.<br>(b) Prove that for every integer n, gcd(n, n + ${k}) divides ${k}. Then find every value that gcd(n, n + ${k}) can take as n ranges over ℤ, with an n that gives each one.`,
      pts: 6,
      ch: 'gcd',
      ref: `(a) (n + 1)(1) + n(−1) = 1, and 1 is a positive common divisor of n and n + 1, so gcd(n, n + 1) = 1 by the GCD Characterization Theorem (GCD CT). (b) Let d = gcd(n, n + ${k}). Then d ∣ n and d ∣ n + ${k}, so d ∣ (n + ${k}) − n = ${k} by DIC. So d is a positive divisor of ${k}: d ∈ {${D.join(', ')}}. Each value occurs: for a positive divisor e of ${k}, take n = e. Then e ∣ e and e ∣ e + ${k} (DIC), and no common divisor of e and e + ${k} exceeds e, so gcd(e, e + ${k}) = e. For example ${D.map(e => `gcd(${e}, ${e + k}) = ${e}`).join(', ')}.`
    };
  });

  // ---------- Chapter 8: congruences ----------
  // m ∣ a^(2n+1) + b^(n+t): a² ≡ b (mod m) and a + b^t ≡ 0 (mod m)
  const CONGP = [];
  for (const m of [5, 7, 11, 13, 17, 19])
    for (let a = 2; a <= 9; a++)
      for (let b = 2; b <= 9; b++)
        for (let t = 0; t <= 3; t++)
          if (a % m && b !== a * a && mod(a * a - b, m) === 0 && mod(a + b ** t, m) === 0) CONGP.push([m, a, b, t]);
  W.push(() => {
    const [m, a, b, t] = pick(CONGP),
      bt = b ** t,
      ex = t ? `n + ${t}` : 'n';
    return {
      q: `Use congruences to prove that ${m} ∣ ${a}${sup('2n+1')} + ${b}${sup(ex)} for every integer n ≥ 0.`,
      pts: 5,
      ch: 'cong',
      ref: `${a}² = ${a * a} ≡ ${b} (mod ${m}). So ${a}${sup('2n+1')} = ${a}·(${a}²)${sup('n')} ≡ ${a}·${b}${sup('n')} (mod ${m}) by Congruence Power (CP) and Congruence Add and Multiply (CAM). Also ${b}${sup(ex)} = ${bt}·${b}${sup('n')}. Adding (CAM): ${a}${sup('2n+1')} + ${b}${sup(ex)} ≡ (${a} + ${bt})·${b}${sup('n')} = ${a + bt}·${b}${sup('n')} ≡ 0 (mod ${m}), since ${a + bt} = ${m}·${(a + bt) / m}. A number ≡ 0 (mod ${m}) is divisible by ${m} (definition of congruence), so ${m} ∣ ${a}${sup('2n+1')} + ${b}${sup(ex)}.`
    };
  });
  // Linear congruence, with and without solutions
  W.push(() => {
    let d, a1, m1;
    do {
      d = pick([2, 3, 4, 5, 6]);
      m1 = R(5, 12);
      a1 = R(2, m1 - 1);
    } while (gcd(a1, m1) !== 1 || d * m1 > 72);
    const m = d * m1,
      a = d * a1,
      c1 = R(1, m1 - 1),
      c = d * c1,
      c2 = c + R(1, d - 1),
      u = inv(a1, m1),
      x0 = mod(u * c1, m1);
    const all = Array.from({ length: d }, (_, j) => x0 + j * m1);
    return {
      q: `(a) Solve ${a}x ≡ ${c} (mod ${m}). Give all solutions modulo ${m} and justify each step.<br>(b) Does ${a}x ≡ ${c2} (mod ${m}) have any solutions? Justify.`,
      pts: 6,
      ch: 'cong',
      ref: `(a) gcd(${a}, ${m}) = ${d} and ${d} ∣ ${c}, so by the Linear Congruence Theorem (LCT) there are solutions, exactly ${d} of them modulo ${m}. ${a}x ≡ ${c} (mod ${m}) ⇔ ${m} ∣ ${a}x − ${c} = ${d}(${a1}x − ${c1}) ⇔ ${m1} ∣ ${a1}x − ${c1} ⇔ ${a1}x ≡ ${c1} (mod ${m1}). Since ${a1}·${u} = ${a1 * u} ≡ 1 (mod ${m1}), multiplying by ${u} (CAM) gives x ≡ ${u}·${c1} ≡ ${x0} (mod ${m1}). So x ≡ ${all.join(', ')} (mod ${m}). (b) No: gcd(${a}, ${m}) = ${d} does not divide ${c2}, so by the LCT there are no solutions. (Directly: if ${a}x − ${c2} = ${m}k, then ${d} ∣ ${a}x − ${m}k = ${c2} by DIC, which is false.)`
    };
  });

  // ---------- ℤm ----------
  // [a] has an inverse in ℤm iff gcd(a, m) = 1 (one direction), plus an EEA computation
  W.push(() => {
    const M = pick([26, 28, 33, 35, 39, 40, 45, 49, 51, 55, 56, 63]);
    let A, B;
    do A = R(5, M - 2);
    while (gcd(A, M) !== 1);
    do B = R(2, M - 2);
    while (gcd(B, M) === 1);
    const [, x, y] = egcd(A, M),
      u = inv(A, M),
      fwd = R(0, 1),
      g = gcd(B, M);
    const prf = fwd
      ? `Suppose [a] has an inverse [b], so [a][b] = [ab] = [1], i.e. ab ≡ 1 (mod m). Then m ∣ ab − 1, so ab − 1 = mk for some k ∈ ℤ, and a·b + m·(−k) = 1. 1 is a positive common divisor of a and m and an integer combination of them, so gcd(a, m) = 1 by the GCD Characterization Theorem (GCD CT).`
      : `Suppose gcd(a, m) = 1. By Bézout's Lemma (BL) there are integers x, y with ax + my = 1. Then ax − 1 = m(−y), so m ∣ ax − 1, i.e. ax ≡ 1 (mod m). Hence [a][x] = [ax] = [1] in ℤ${sb('m')}, so [x] is a multiplicative inverse of [a].`;
    return {
      q: `Let m ≥ 2 and a be integers.<br>(a) Prove that ${fwd ? 'if [a] has a multiplicative inverse in ℤ' + sb('m') + ', then gcd(a, m) = 1' : 'if gcd(a, m) = 1, then [a] has a multiplicative inverse in ℤ' + sb('m')}.<br>(b) Find [${A}]${sup('−1')} in ℤ${sb(M)} as [x] with 0 ≤ x &lt; ${M}, using the Extended Euclidean Algorithm.${fwd ? `<br>(c) Use (a) to explain why [${B}] has no multiplicative inverse in ℤ${sb(M)}.` : ''}`,
      pts: fwd ? 7 : 6,
      ch: 'zm',
      ref: `(a) ${prf} (b) EEA: ${A}(${neg(x)}) + ${M}(${neg(y)}) = 1, so ${A}·(${neg(x)}) ≡ 1 (mod ${M}) and [${A}]${sup('−1')} = [${u}] (check: ${A}·${u} = ${A * u} = ${Math.floor((A * u) / M)}·${M} + 1).${fwd ? ` (c) gcd(${B}, ${M}) = ${g} ≠ 1, so by the contrapositive of (a), [${B}] has no inverse in ℤ${sb(M)}.` : ''}`
    };
  });
  // 2×2 linear system in ℤm
  W.push(() => {
    const m = pick([7, 11, 13, 17]);
    let a, b, c, d, D;
    do {
      a = R(1, m - 1);
      b = R(1, m - 1);
      c = R(1, m - 1);
      d = R(1, m - 1);
      D = mod(a * d - b * c, m);
    } while (!D);
    const x = R(0, m - 1),
      y = R(0, m - 1),
      e = mod(a * x + b * y, m),
      f = mod(c * x + d * y, m),
      Di = inv(D, m);
    return {
      q: `Solve the system in ℤ${sb(m)}, giving every solution. Justify each step.<br>[${a}][x] + [${b}][y] = [${e}]<br>[${c}][x] + [${d}][y] = [${f}]`,
      pts: 6,
      ch: 'zm',
      ref: `Multiply the first equation by [${d}] and the second by [${b}] and subtract: [${a}·${d} − ${b}·${c}][x] = [${d}·${e} − ${b}·${f}], i.e. [${D}][x] = [${mod(d * e - b * f, m)}]. Multiply the second by [${a}] and the first by [${c}], and subtract the first from the second: [${D}][y] = [${mod(a * f - c * e, m)}]. ${m} is prime and ${m} ∤ ${D}, so gcd(${D}, ${m}) = 1 and [${D}]${sup('−1')} = [${Di}] (${D}·${Di} = ${D * Di} ≡ 1 (mod ${m})). Multiplying by [${Di}] (CAM): [x] = ${clsMul(Di, mod(d * e - b * f, m), m)} and [y] = ${clsMul(Di, mod(a * f - c * e, m), m)}. So any solution must be this one, and it is a solution: checking, ${a}·${x} + ${b}·${y} = ${a * x + b * y} ≡ ${e}, ${c}·${x} + ${d}·${y} = ${c * x + d * y} ≡ ${f} (mod ${m}). The unique solution is ([x], [y]) = ([${x}], [${y}]).`
    };
  });

  // ---------- Fermat's Little Theorem ----------
  const FLTE = [5, 7, 9, 11, 13, 17, 19, 21, 25].map(E => [
    E,
    primes.filter(p => p > 2 && p <= E && (E - 1) % (p - 1) === 0)
  ]);
  W.push(() => {
    const [E, P] = pick(FLTE),
      [p, q] = shuffle(P)
        .slice(0, 2)
        .sort((s, t) => s - t);
    const k1 = (E - 1) / (p - 1),
      k2 = (E - 1) / (q - 1);
    return {
      q: `Prove that ${p * q} ∣ n${sup(E)} − n for every integer n.`,
      pts: 6,
      ch: 'flt',
      ref: `${p * q} = ${p}·${q}. Claim: ${p} ∣ n${sup(E)} − n. If ${p} ∣ n, then n ≡ 0, so n${sup(E)} ≡ 0 ≡ n (mod ${p}) by Congruence Power (CP). If ${p} ∤ n, Fermat's Little Theorem (FℓT) gives n${sup(p - 1)} ≡ 1 (mod ${p}); since ${E} − 1 = ${k1}·${p - 1}, n${sup(E)} = n·(n${sup(p - 1)})${sup(k1)} ≡ n·1${sup(k1)} = n (mod ${p}) (CP and CAM). Either way ${p} ∣ n${sup(E)} − n. In the same way, with ${E} − 1 = ${k2}·${q - 1} and FℓT mod ${q}, ${q} ∣ n${sup(E)} − n. Write n${sup(E)} − n = ${p}s. Then ${q} ∣ ${p}s with gcd(${q}, ${p}) = 1 (distinct primes), so ${q} ∣ s by Coprimeness and Divisibility (CAD), and ${p * q} ∣ n${sup(E)} − n.`
    };
  });
  // x^E ≡ c (mod p) reduced with FℓT
  W.push(() => {
    const p = pick([7, 11, 13]),
      r = pick([2, 3]),
      k = R(Math.ceil((100 - r) / (p - 1)), Math.floor((999 - r) / (p - 1))),
      E = k * (p - 1) + r,
      c = powmod(R(1, p - 1), r, p);
    const tab = Array.from({ length: p - 1 }, (_, i) => i + 1),
      sol = tab.filter(x => powmod(x, r, p) === c);
    return {
      q: `Find all integers x with x${sup(E)} ≡ ${c} (mod ${p}). Justify each step and give your answer as congruence classes modulo ${p}.`,
      pts: 6,
      ch: 'flt',
      ref: `If ${p} ∣ x then x${sup(E)} ≡ 0 ≢ ${c} (mod ${p}), so ${p} ∤ x. ${p} is prime, so by Fermat's Little Theorem (FℓT) x${sup(p - 1)} ≡ 1 (mod ${p}). ${E} = ${k}·${p - 1} + ${r}, so x${sup(E)} = (x${sup(p - 1)})${sup(k)}·x${sup(r)} ≡ x${sup(r)} (mod ${p}) (CP, CAM). The congruence is equivalent to x${sup(r)} ≡ ${c} (mod ${p}). Checking x = 1, …, ${p - 1}: x${sup(r)} mod ${p} = ${tab.map(x => powmod(x, r, p)).join(', ')}. So x ≡ ${sol.join(', ')} (mod ${p}).`
    };
  });

  // ---------- Chinese Remainder Theorem ----------
  // Splitting the modulus: x² ≡ c (mod pq)
  W.push(() => {
    const [p, q] = pick([
        [3, 5],
        [3, 7],
        [3, 11],
        [5, 7],
        [3, 13],
        [5, 11],
        [7, 11],
        [5, 13],
        [7, 13]
      ]),
      n = p * q;
    let y;
    do y = R(2, n - 2);
    while (gcd(y, n) !== 1);
    const c = (y * y) % n,
      sp = Array.from({ length: p }, (_, i) => i).filter(x => (x * x - c) % p === 0),
      sq2 = Array.from({ length: q }, (_, i) => i).filter(x => (x * x - c) % q === 0),
      all = Array.from({ length: n }, (_, i) => i).filter(x => (x * x - c) % n === 0);
    const crt = (u, v) => all.find(x => x % p === u && x % q === v);
    return {
      q: `Solve x² ≡ ${c} (mod ${n}). Give all solutions modulo ${n} and justify each step.`,
      pts: 7,
      ch: 'crt',
      ref: `${n} = ${p}·${q} with gcd(${p}, ${q}) = 1, so by the Splitting the Modulus Theorem (SMT), x² ≡ ${c} (mod ${n}) ⇔ x² ≡ ${c} (mod ${p}) and x² ≡ ${c} (mod ${q}). Mod ${p}: ${c} ≡ ${c % p}; checking every residue, x ≡ ${sp.join(' or ')} (mod ${p}). Mod ${q}: ${c} ≡ ${c % q}; x ≡ ${sq2.join(' or ')} (mod ${q}). By the Chinese Remainder Theorem (CRT) each pair gives exactly one class mod ${n}: ${sp
        .flatMap(u => sq2.map(v => `(${u}, ${v}) → ${crt(u, v)}`))
        .join(', ')}. So x ≡ ${all.join(', ')} (mod ${n}).`
    };
  });
  // Three congruences, one needing an inverse first
  W.push(() => {
    const [m1, m2, m3] = shuffle(
      pick([
        [3, 4, 5],
        [3, 5, 7],
        [4, 5, 7],
        [3, 7, 8],
        [4, 5, 9],
        [5, 7, 9],
        [4, 7, 9]
      ])
    );
    const M = m1 * m2 * m3;
    let a;
    do a = R(2, m2 + 6);
    while (gcd(a, m2) !== 1 || a % m2 === 1);
    const X = R(1, M - 1),
      r1 = X % m1,
      r3 = X % m3,
      b = (a * X) % m2,
      u = inv(a, m2),
      r2 = X % m2;
    const v = inv(m1, m2),
      k0 = mod(v * (r2 - r1), m2),
      Y = r1 + m1 * k0,
      L = m1 * m2,
      w3 = inv(L, m3),
      j0 = mod(w3 * (r3 - Y), m3);
    if (mod(Y + L * j0, M) !== X) throw new Error('CRT working does not match');
    return {
      q: `Find the smallest positive integer x such that x ≡ ${r1} (mod ${m1}), ${a}x ≡ ${b} (mod ${m2}) and x ≡ ${r3} (mod ${m3}). Justify each step.`,
      pts: 7,
      ch: 'crt',
      ref: `gcd(${a}, ${m2}) = 1 and ${a}·${u} = ${a * u} ≡ 1 (mod ${m2}), so multiplying by ${u} (CAM) ${a}x ≡ ${b} (mod ${m2}) ⇔ x ≡ ${u}·${b} ≡ ${r2} (mod ${m2}). The moduli ${m1}, ${m2}, ${m3} are pairwise coprime, so by the Chinese Remainder Theorem (CRT) there is a unique solution modulo ${M}. From x ≡ ${r1} (mod ${m1}), x = ${r1} + ${m1}k for some k ∈ ℤ. Substituting into x ≡ ${r2} (mod ${m2}): ${m1}k ≡ ${r2} − ${r1} (mod ${m2}), i.e. ${m1 % m2 === 1 ? '' : m1 % m2}k ≡ ${mod(r2 - r1, m2)} (mod ${m2}). ${solveLin(m1, r2 - r1, m2, 'k')}, k = ${k0} + ${m2}j, and x = ${r1} + ${m1}(${k0} + ${m2}j) = ${Y} + ${L}j. Substituting into x ≡ ${r3} (mod ${m3}): ${L}j ≡ ${r3} − ${Y} (mod ${m3}), i.e. ${L % m3 === 1 ? '' : L % m3}j ≡ ${mod(r3 - Y, m3)} (mod ${m3}). ${solveLin(L, r3 - Y, m3, 'j')}, j = ${j0} + ${m3}t, and x = ${Y} + ${L}(${j0} + ${m3}t) = ${X} + ${M}t. So x ≡ ${X} (mod ${M}). Check: ${X} mod ${m1} = ${r1}, ${a}·${X} = ${a * X} ≡ ${b} (mod ${m2}), ${X} mod ${m3} = ${r3}. Smallest positive x = ${X}.`
    };
  });

  // ---------- Complex numbers ----------
  // |zw| = |z||w| or conj(zw) = conj(z) conj(w), proved then checked
  W.push(() => {
    const nz = () => pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    const a = nz(),
      b = nz(),
      c = nz(),
      d = nz(),
      re = a * c - b * d,
      im = a * d + b * c,
      z = cxs(a, b),
      w = cxs(c, d);
    if (R(0, 1))
      return {
        q: `(a) Prove that for all z, w ∈ ℂ, the conjugate of zw equals z̄·w̄.<br>(b) Check (a) for z = ${z} and w = ${w} by computing both sides.`,
        pts: 5,
        ch: 'cx',
        ref: `(a) Write z = a + bi, w = c + di with a, b, c, d ∈ ℝ. zw = (ac − bd) + (ad + bc)i, so its conjugate is (ac − bd) − (ad + bc)i. z̄·w̄ = (a − bi)(c − di) = ac − adi − bci + bdi² = (ac − bd) − (ad + bc)i. The two are equal. (b) zw = ${cxs(re, im)}, so its conjugate is ${cxs(re, -im)}; z̄·w̄ = (${cxs(a, -b)})(${cxs(c, -d)}) = ${cxs(re, -im)}. They agree.`
      };
    const N = (a * a + b * b) * (c * c + d * d);
    return {
      q: `(a) Prove that for all z, w ∈ ℂ, |zw| = |z||w|.<br>(b) Check (a) for z = ${z} and w = ${w} by computing both sides.`,
      pts: 5,
      ch: 'cx',
      ref: `(a) Write z = a + bi, w = c + di. Then zw = (ac − bd) + (ad + bc)i and |zw|² = (ac − bd)² + (ad + bc)² = a²c² + b²d² + a²d² + b²c² (the ±2abcd terms cancel) = (a² + b²)(c² + d²) = |z|²|w|². Moduli are non-negative real numbers, so taking square roots gives |zw| = |z||w|. (Or: |zw|² = zw·(conjugate of zw) = z z̄·w w̄ = |z|²|w|², using the conjugate of a product.) (b) zw = ${cxs(re, im)}, |zw| = √(${re * re} + ${im * im}) = ${sqrtS(N)}; |z||w| = ${sqrtS(a * a + b * b)}·${sqrtS(c * c + d * d)} = ${sqrtS(N)}. They agree.`
    };
  });
  // Conjugate Roots Theorem, proved, then the quadratic factor
  W.push(() => {
    const s = pick([-3, -2, -1, 1, 2, 3]),
      t = pick([1, 2, 3, 4]),
      N = s * s + t * t;
    return {
      q: `(a) Let p(x) = a${sb('n')}x${sup('n')} + ⋯ + a${sb('1')}x + a${sb('0')} have real coefficients. Prove that if z ∈ ℂ is a root of p(x), then so is z̄.<br>(b) Suppose such a p(x) has ${cxs(s, t)} as a root. Prove that ${poly([1, -2 * s, N])} is a factor of p(x).`,
      pts: 6,
      ch: 'cx',
      ref: `(a) p(z) = a${sb('n')}z${sup('n')} + ⋯ + a${sb('0')} = 0. Take conjugates: by the properties of conjugates (the conjugate of a sum is the sum of conjugates, of a product the product, so of z${sup('k')} it is z̄${sup('k')}), and since each a${sb('k')} is real (ā${sb('k')} = a${sb('k')}), 0 = conj(0) = a${sb('n')}z̄${sup('n')} + ⋯ + a${sb('0')} = p(z̄). (This is the Conjugate Roots Theorem, CJRT.) (b) Let z = ${cxs(s, t)}. By (a), z̄ = ${cxs(s, -t)} is also a root, and z ≠ z̄ since the imaginary part is ${t} ≠ 0. By the Factor Theorem p(x) = (x − z)q(x). Then 0 = p(z̄) = (z̄ − z)q(z̄) and z̄ − z ≠ 0, so q(z̄) = 0 and q(x) = (x − z̄)h(x). So p(x) = (x − z)(x − z̄)h(x), and (x − z)(x − z̄) = x² − (z + z̄)x + z z̄ = ${poly([1, -2 * s, N])}, since z + z̄ = 2Re(z) = ${neg(2 * s)} and z z̄ = |z|² = ${N}. (h has real coefficients: dividing the real p(x) by the real monic quadratic gives a real quotient, and the quotient is unique.)`
    };
  });
  // Complex n-th roots in standard form
  const COS = {
    0: [1, 1, 1],
    2: [1, 2, 3],
    3: [1, 2, 2],
    4: [1, 2, 1],
    6: [0, 1, 1],
    8: [-1, 2, 1],
    9: [-1, 2, 2],
    10: [-1, 2, 3],
    12: [-1, 1, 1]
  };
  const nice = j => mod(j, 24) % 2 === 0 || mod(j, 24) % 3 === 0;
  const cosv = j => {
    j = mod(j, 24);
    return COS[j > 12 ? 24 - j : j];
  };
  const sinv = j => cosv(6 - j);
  // ρ·(num/den)·√s as text, plus whether it needed a denominator
  const realS = (rho, [n, d, s]) => {
    let N = rho * n,
      Dd = d;
    const g = gcd(N, Dd) || 1;
    N /= g;
    Dd /= g;
    if (!N) return { t: '0', den: 1 };
    const a = Math.abs(N),
      body = (a === 1 && s > 1 ? '' : a) + (s > 1 ? `√${s}` : '') + (Dd > 1 ? `/${Dd}` : '');
    return { t: (N < 0 ? '−' : '') + body, den: Dd, neg: N < 0, body };
  };
  const stdForm = (rho, j) => {
    const x = realS(rho, cosv(j)),
      y = realS(rho, sinv(j));
    if (y.t === '0') return x.t;
    const ib = y.body === '1' ? 'i' : y.den > 1 ? `(${y.body})i` : y.body.includes('√') ? `${y.body} i` : `${y.body}i`;
    if (x.t === '0') return (y.neg ? '−' : '') + ib;
    return `${x.t} ${y.neg ? '−' : '+'} ${ib}`;
  };
  const ang = T => {
    const f = frac(T, 12);
    if (!f.n) return '0';
    return `${f.n === 1 ? '' : f.n}π${f.d === 1 ? '' : '/' + f.d}`;
  };
  const ROOTS = [];
  for (const n of [2, 3, 4, 6])
    for (const rho of n >= 4 ? [1, 2] : [1, 2, 3])
      for (let T = 1; T < 24; T++) {
        if (T % n || !nice(T) || (n === 2 && T === 12)) continue;
        const js = Array.from({ length: n }, (_, k) => (T + 24 * k) / n);
        if (!js.every(nice)) continue;
        const R0 = rho ** n,
          wc = realS(R0, cosv(T)),
          ws = realS(R0, sinv(T));
        if (wc.den > 1 || ws.den > 1) continue;
        ROOTS.push([n, rho, T, js]);
      }
  W.push(() => {
    const [n, rho, T, js] = pick(ROOTS),
      w = stdForm(rho ** n, T),
      pw = ['', '', '²', '³', '⁴', '', '⁶'][n];
    return {
      q: `Find all z ∈ ℂ with z${pw} = ${w}. Write each answer in standard form a + bi, with exact values.`,
      pts: 6,
      ch: 'cx',
      ref: `In polar form ${w} = ${rho ** n}(cos(${ang(T)}) + i sin(${ang(T)})). By the Complex n-th Roots Theorem (CNRT) the ${n} solutions have |z${sb('k')}| = ${rho ** n}${sup(`1/${n}`)} = ${rho} and are z${sb('k')} = ${rho === 1 ? '' : rho}(cos((${ang(T)} + 2kπ)/${n}) + i sin((${ang(T)} + 2kπ)/${n})), k = 0, …, ${n - 1}: arguments ${js.map(ang).join(', ')}. In standard form: ${js.map((j, k) => `z${sb(k)} = ${stdForm(rho, j)}`).join('; ')}.`
    };
  });
  // Factor a real polynomial over ℝ and ℂ, given one complex root
  W.push(() => {
    const s = pick([-3, -2, -1, 0, 1, 2, 3]),
      t = pick([1, 2, 3]) * pick([1, -1]),
      N = s * s + t * t,
      Q = [1, -2 * s, N];
    let rs;
    if (R(0, 1)) rs = [R(-5, 5)];
    else {
      do rs = [R(-4, 4), R(-4, 4)];
      while (rs[0] === rs[1]);
      rs.sort((u, v) => u - v);
    }
    const lin = rs.map(r => [1, -r]),
      other = lin.reduce(pmul, [1]),
      P = pmul(Q, other);
    const linS = rs.map(r => `(${poly([1, -r])})`).join(''),
      z = cxs(s, t),
      zb = cxs(s, -t);
    return {
      q: `Given that ${z} is a root of p(x) = ${poly(P)}, write p(x) as a product of irreducible polynomials over ℝ, and as a product of linear factors over ℂ. Justify.`,
      pts: 6,
      ch: 'cx',
      ref: `p(x) has real coefficients, so by the Conjugate Roots Theorem (CJRT) ${zb} is also a root. By the Factor Theorem (x − (${z}))(x − (${zb})) = ${poly(Q)} divides p(x) (z + z̄ = ${neg(2 * s)}, z z̄ = |z|² = ${N}). Long division: p(x) = (${poly(Q)})(${poly(other)}). Over ℝ: p(x) = (${poly(Q)})${linS}; the quadratic is irreducible over ℝ since its discriminant is ${neg(4 * s * s - 4 * N)} &lt; 0. Over ℂ: p(x) = (x − (${z}))(x − (${zb}))${linS}.`
    };
  });

  // ---------- Induction ----------
  // Two-term recurrence, closed form by strong induction
  W.push(() => {
    let r1, r2, c1, c2;
    do {
      [r1, r2] = shuffle([1, 2, 3, 4, 5]).slice(0, 2);
      c1 = pick([1, 2, 3, -1, -2]);
      c2 = pick([1, 2, 3, -1, -2]);
    } while (c1 < 0 && c2 < 0);
    const P = r1 + r2,
      Q = r1 * r2,
      f = n => c1 * r1 ** n + c2 * r2 ** n;
    const term = (c, r, e, first) => {
      const sign = c < 0 ? (first ? '−' : ' − ') : first ? '' : ' + ',
        a = Math.abs(c);
      if (r === 1) return sign + a;
      return sign + (a === 1 ? '' : a + '·') + r + sup(e);
    };
    const F = e => term(c1, r1, e, true) + term(c2, r2, e, false);
    // c·r^(k−1) followed by tail, dropping 1·, 1^(k−1) and doubled signs
    const mt = (c, r, tail, first) => {
      const sign = c < 0 ? (first ? '−' : ' − ') : first ? '' : ' + ',
        parts = [];
      if (Math.abs(c) !== 1) parts.push(Math.abs(c));
      if (r !== 1) parts.push(r + sup('k−1'));
      return sign + (parts.length ? parts.join('·') + tail : tail.replace(/^·/, ''));
    };
    return {
      q: `A sequence is defined by a${sb(1)} = ${neg(f(1))}, a${sb(2)} = ${neg(f(2))} and a${sb('n')} = ${P}a${sb('n−1')} − ${Q}a${sb('n−2')} for n ≥ 3. Prove that a${sb('n')} = ${F('n')} for every n ∈ ℕ.`,
      pts: 6,
      ch: 'ind',
      ref: `Strong induction (POSI). Base cases: n = 1: ${F(1)} = ${neg(f(1))} = a${sb(1)}; n = 2: ${F(2)} = ${neg(f(2))} = a${sb(2)}. Inductive step: let k ≥ 2 and assume a${sb('i')} = ${F('i')} for all 1 ≤ i ≤ k. Since k + 1 ≥ 3, a${sb('k+1')} = ${P}a${sb('k')} − ${Q}a${sb('k−1')}, and both k and k − 1 are in the range 1 … k, so a${sb('k+1')} = ${P}(${F('k')}) − ${Q}(${F('k−1')}) = ${mt(c1, r1, `(${P}·${r1} − ${Q})`, true)}${mt(c2, r2, `(${P}·${r2} − ${Q})`, false)} = ${mt(c1, r1, `·${r1 * r1}`, true)}${mt(c2, r2, `·${r2 * r2}`, false)} = ${F('k+1')}, because ${P}·${r1} − ${Q} = ${r1 * r1} = ${r1}² and ${P}·${r2} − ${Q} = ${r2 * r2} = ${r2}². By POSI the formula holds for every n ∈ ℕ.`
    };
  });
  // Strong induction: postage-stamp sums, or every n ≥ 2 is a product of primes
  W.push(() => {
    if (!R(0, 2))
      return {
        q: 'Use strong induction to prove that every integer n ≥ 2 can be written as a product of one or more primes.',
        pts: 5,
        ch: 'ind',
        ref: 'POSI. Base case: n = 2 is prime, so it is a product of one prime. Inductive step: let k ≥ 2 and assume every integer i with 2 ≤ i ≤ k is a product of primes. Consider k + 1. If k + 1 is prime, we are done. Otherwise k + 1 is composite, so k + 1 = ab for integers a, b with 1 &lt; a, b &lt; k + 1 (definition of composite), i.e. 2 ≤ a, b ≤ k. By the inductive hypothesis a and b are each products of primes, so k + 1 = ab is too. By POSI every n ≥ 2 is a product of primes.'
      };
    const [p, q] = pick([
        [3, 5],
        [3, 7],
        [4, 5],
        [3, 8],
        [4, 7],
        [5, 6]
      ]),
      N0 = p * q - p - q + 1;
    const rep = n => {
      for (let b = 0; b * q <= n; b++) if ((n - b * q) % p === 0) return [(n - b * q) / p, b];
      return null;
    };
    const base = Array.from({ length: p }, (_, i) => N0 + i).map(n => {
      const [x, y] = rep(n);
      return `${n} = ${p}(${x}) + ${q}(${y})`;
    });
    const tries = Array.from(
      { length: Math.floor((N0 - 1) / q) + 1 },
      (_, b) => `${N0 - 1} − ${q}(${b}) = ${N0 - 1 - q * b}`
    );
    return {
      q: `(a) Use strong induction to prove that every integer n ≥ ${N0} can be written as n = ${p}a + ${q}b with a and b non-negative integers.<br>(b) Show that ${N0 - 1} cannot be written this way.`,
      pts: 6,
      ch: 'ind',
      ref: `(a) POSI with ${p} base cases: ${base.join('; ')}. Inductive step: let k ≥ ${N0 + p - 1} and assume every integer i with ${N0} ≤ i ≤ k can be written as ${p}a + ${q}b with a, b ≥ 0. Then ${N0} ≤ k + 1 − ${p} ≤ k, so k + 1 − ${p} = ${p}a + ${q}b for some a, b ≥ 0, and k + 1 = ${p}(a + 1) + ${q}b with a + 1, b ≥ 0. By POSI the statement holds for every n ≥ ${N0}. (b) b must satisfy ${q}b ≤ ${N0 - 1}, so b ∈ {0, …, ${Math.floor((N0 - 1) / q)}}: ${tries.join(', ')}; none is divisible by ${p}, so no a ≥ 0 works.`
    };
  });
  // First-order recurrence, closed form by ordinary induction
  W.push(() => {
    const c = pick([2, 3, 4, 5]),
      K = pick([1, 2, 3]),
      e = pick([1, 2, 3, 4]),
      a1 = K * c - e,
      dd = (c - 1) * e,
      F = x => `${K === 1 ? '' : K + '·'}${c}${sup(x)} − ${e}`;
    return {
      q: `Let a${sb(1)} = ${neg(a1)} and a${sb('n+1')} = ${c}a${sb('n')} + ${dd} for n ≥ 1. Prove by induction that a${sb('n')} = ${F('n')} for every n ∈ ℕ.`,
      pts: 5,
      ch: 'ind',
      ref: `POMI. Base case n = 1: ${F(1)} = ${K * c} − ${e} = ${neg(a1)} = a${sb(1)}. Inductive step: assume a${sb('k')} = ${F('k')} for some k ∈ ℕ. Then a${sb('k+1')} = ${c}a${sb('k')} + ${dd} = ${c}(${F('k')}) + ${dd} = ${K === 1 ? '' : K + '·'}${c}${sup('k+1')} − ${c * e} + ${dd} = ${F('k+1')}. By POMI the formula holds for every n ∈ ℕ.`
    };
  });

  // ---------- Proof methods ----------
  // Contradiction
  W.push(() => {
    if (R(0, 1)) {
      const [p, q] = shuffle([2, 3, 5, 7]).slice(0, 2);
      return {
        q: `Prove by contradiction that log${sb(p)} ${q} is irrational.`,
        pts: 5,
        ch: 'proofs',
        ref: `Suppose log${sb(p)} ${q} is rational: log${sb(p)} ${q} = m/n with m, n ∈ ℤ, n > 0. Since ${q} > 1, log${sb(p)} ${q} > 0, so m ≥ 1. Then ${p}${sup('m/n')} = ${q}, so ${p}${sup('m')} = ${q}${sup('n')}. The left side is divisible by the prime ${p} (m ≥ 1). The right side is a product of n copies of the prime ${q}; if ${p} ∣ ${q}${sup('n')}, then by Primes and Divisibility (PAD, Euclid's Lemma) ${p} ∣ ${q}, impossible since ${q} is prime and ${p} ≠ 1, ${q}. (Equivalently, this contradicts the Unique Factorization Theorem, UFT.) So log${sb(p)} ${q} is irrational.`
      };
    }
    let g, a, b, c;
    do {
      g = R(2, 9);
      a = g * R(2, 12);
      b = g * R(2, 12);
      c = R(5, 99);
    } while (gcd(a, b) !== g || c % g === 0);
    return {
      q: `Without quoting the Linear Diophantine Equation Theorem, prove by contradiction that there are no integers x and y with ${a}x + ${b}y = ${c}.`,
      pts: 4,
      ch: 'proofs',
      ref: `Suppose x, y ∈ ℤ with ${a}x + ${b}y = ${c}. ${g} ∣ ${a} (${a} = ${g}·${a / g}) and ${g} ∣ ${b} (${b} = ${g}·${b / g}), so by Divisibility of Integer Combinations ${g} ∣ ${a}x + ${b}y = ${c}. But ${c} = ${g}·${Math.floor(c / g)} + ${c % g} with 0 &lt; ${c % g} &lt; ${g}, so by the Division Algorithm ${g} ∤ ${c}. Contradiction, so no such integers exist.`
    };
  });
  // Contrapositive with parity
  W.push(() => {
    const K = pick([2, 3]),
      c = pick([1, 3, 5]),
      a = pick([0, 2, 4, 6]),
      b = R(1, 9),
      H = R(0, 1); // hypothesis: P(n) has parity H (1 = odd)
    const concl = mod(H - b, 2), // P(n) ≡ n + b (mod 2)
      e = 1 - concl; // contrapositive: n has parity e
    const P = [c, ...Array(K - 2).fill(0), a, b];
    // expand c(2k + e)^K + a(2k + e) + b as a polynomial in k
    const bin = (n, r) => (r === 0 || r === n ? 1 : bin(n - 1, r - 1) + bin(n - 1, r));
    const Pk = Array(K + 1).fill(0);
    for (let j = 0; j <= K; j++) Pk[K - j] += c * bin(K, j) * 2 ** j * e ** (K - j);
    Pk[K - 1] += 2 * a;
    Pk[K] += a * e + b;
    const rem = mod(Pk[K], 2),
      half = Pk.map((x, i) => (i === K ? (x - rem) / 2 : x / 2));
    const par = x => (x ? 'odd' : 'even');
    return {
      q: `Let n be an integer. Prove that if ${poly(P, 'n')} is ${par(H)}, then n is ${par(concl)}. (Hint: consider the contrapositive.)`,
      pts: 4,
      ch: 'logic',
      ref: `Contrapositive: if n is ${par(e)}, then ${poly(P, 'n')} is ${par(1 - H)}; it is logically equivalent to the original statement. Suppose n is ${par(e)}: n = 2k${e ? ' + 1' : ''} for some k ∈ ℤ. Then ${poly(P, 'n')} = ${c === 1 ? '' : c}(2k${e ? ' + 1' : ''})${sup(K)} + ${a ? `${a}(2k${e ? ' + 1' : ''}) + ` : ''}${b} = ${poly(Pk, 'k')} = 2(${poly(half, 'k')})${rem ? ' + 1' : ''}, and ${poly(half, 'k')} is an integer, so the expression is ${par(rem)}. Hence the contrapositive, and so the original statement, is true.`
    };
  });
  // Prove or disprove
  W.push(() => {
    const v = R(0, 2);
    if (v === 0) {
      const m = pick([6, 7, 9, 10, 11, 12, 13, 14, 15, 17, 21, 22]);
      if (isP(m))
        return {
          q: `Prove or disprove: for all integers b and c, if ${m} ∣ bc, then ${m} ∣ b or ${m} ∣ c.`,
          pts: 4,
          ch: 'proofs',
          ref: `True. ${m} is prime. Let b, c ∈ ℤ with ${m} ∣ bc and suppose ${m} ∤ b. The only positive divisors of ${m} are 1 and ${m}, so gcd(${m}, b) = 1, and by Coprimeness and Divisibility (CAD) ${m} ∣ c. (This is Primes and Divisibility, PAD.)`
        };
      const s = Array.from({ length: m }, (_, i) => i).find(d => d > 1 && m % d === 0),
        t = m / s;
      return {
        q: `Prove or disprove: for all integers b and c, if ${m} ∣ bc, then ${m} ∣ b or ${m} ∣ c.`,
        pts: 4,
        ch: 'proofs',
        ref: `False. Counterexample: b = ${s}, c = ${t}. Then bc = ${m}, so ${m} ∣ bc, but ${m} ∤ ${s} and ${m} ∤ ${t} since 0 &lt; ${s}, ${t} &lt; ${m}. (The statement holds only when the divisor is prime: Primes and Divisibility, PAD.)`
      };
    }
    if (v === 1) {
      const m = pick([7, 8, 11, 12, 13, 15, 21, 24, 35]),
        bad = Array.from({ length: m }, (_, i) => i).find(a => (a * a) % m === 1 % m && a !== 1 && a !== m - 1);
      if (bad === undefined)
        return {
          q: `Prove or disprove: for every integer a, if a² ≡ 1 (mod ${m}), then a ≡ 1 (mod ${m}) or a ≡ −1 (mod ${m}).`,
          pts: 5,
          ch: 'proofs',
          ref: `True. ${m} is prime. If a² ≡ 1 (mod ${m}), then ${m} ∣ a² − 1 = (a − 1)(a + 1). By Primes and Divisibility (PAD, Euclid's Lemma) ${m} ∣ a − 1 or ${m} ∣ a + 1, i.e. a ≡ 1 or a ≡ −1 (mod ${m}).`
        };
      return {
        q: `Prove or disprove: for every integer a, if a² ≡ 1 (mod ${m}), then a ≡ 1 (mod ${m}) or a ≡ −1 (mod ${m}).`,
        pts: 5,
        ch: 'proofs',
        ref: `False. Counterexample: a = ${bad}. a² = ${bad * bad} = ${Math.floor((bad * bad) / m)}·${m} + 1 ≡ 1 (mod ${m}), but ${bad} ≢ 1 and ${bad} ≢ −1 ≡ ${m - 1} (mod ${m}) (Congruent Iff Same Remainder, CISR: the remainders differ). PAD doesn't apply because ${m} is not prime.`
      };
    }
    const a = pick([6, 10, 12, 14, 15, 21]);
    return {
      q: `Prove or disprove: for all integers b and c, if gcd(${a}, b) = 1 and gcd(${a}, c) = 1, then gcd(${a}, bc) = 1.`,
      pts: 5,
      ch: 'proofs',
      ref: `True. By Bézout's Lemma (BL) there are integers x, y, s, t with ${a}x + by = 1 and ${a}s + ct = 1. Multiply: 1 = (${a}x + by)(${a}s + ct) = ${a}(${a}xs + xct + bys) + bc(yt). So 1 is an integer combination of ${a} and bc, and 1 is a positive common divisor of them; by the GCD Characterization Theorem (GCD CT) gcd(${a}, bc) = 1.`
    };
  });
}
