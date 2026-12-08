// Independent answer checks for MATH 135. Owner: the MATH 135 squad. Format: see README.md.
// Each check recomputes the answer from the question's own text; never call generator code.
// Everything lives inside one function so helper names can't clash with the other course files.
(() => {
  // ---------- local helpers ----------
  const FR = /<span class="fr"><span>(\d+)<\/span><span>(\d+)<\/span><\/span>/g;
  const txt = h => strip(String(h == null ? '' : h).replace(FR, '$1/$2'));
  const info = q =>
    (q.options || []).map(o => ({
      key: String(o.key),
      text: txt(o.html),
      marked: !q.sel && String(o.key) === String(q.answer)
    }));
  const isNotaQ = q => !q.sel && String(q.answer) === 'nota';
  // f(optionText) -> true | false | null (can't judge). The marked option must satisfy f and no other option may.
  const uniq = (q, f, ctx = '') => {
    const os = info(q).filter(o => o.key !== 'nota');
    const res = os.map(o => ({ o, ok: f(o.text, o) }));
    if (res.some(r => r.ok === null)) return null;
    const good = res.filter(r => r.ok);
    if (isNotaQ(q)) return good.length ? `"None of the above" is marked but "${good[0].o.text}" is right ${ctx}` : true;
    const m = res.find(r => r.o.marked);
    if (!m) return `no option is marked (answer ${q.answer})`;
    if (!m.ok) return `marked "${m.o.text}" is wrong ${ctx}`;
    const other = good.find(r => !r.o.marked);
    return other ? `"${other.o.text}" is also right ${ctx}` : true;
  };
  // integer answer: first number of the option equals n
  const uniqInt = (q, n, ctx = '') => uniq(q, t => nums(t)[0] === n, `(answer ${n}) ${ctx}`);
  const tf = (q, truth) => {
    const a = String(q.answer);
    return (
      a === (truth ? 'T' : 'F') ||
      `marked ${a === 'T' ? 'True' : 'False'}, but the statement is ${truth ? 'True' : 'False'}`
    );
  };
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const unminus = s => s.replace(/−/g, '-');
  // tiny arithmetic evaluator: digits, + - * / ( ) only
  const arith = s => {
    s = unminus(s).replace(/[·×]/g, '*').replace(/\s+/g, '');
    if (!/^[\d+\-*/().]+$/.test(s)) return NaN;
    return Function('"use strict";return (' + s + ')')();
  };
  // polynomial in one variable with integer coefficients, evaluated exactly mod m (m optional)
  const polyTerms = (s, v) => {
    s = unminus(s)
      .replace(/²/g, '^2')
      .replace(/³/g, '^3')
      .replace(/[\s·*]/g, '');
    const ts = s.match(/[+-]?[^+-]+/g);
    const out = [];
    for (const t of ts || []) {
      const m = t.match(new RegExp('^([+-]?)(\\d*)(' + v + ')?(?:\\^(\\d+))?$'));
      if (!m) return null;
      const sign = m[1] === '-' ? -1 : 1;
      if (m[3]) out.push([sign * (m[2] === '' ? 1 : +m[2]), m[4] ? +m[4] : 1]);
      else if (m[2] !== '' && !m[4]) out.push([sign * +m[2], 0]);
      else return null;
    }
    return out;
  };
  const evalTerms = (ts, x, m) => {
    let r = 0n;
    const M = BigInt(m);
    for (const [c, e] of ts) r += BigInt(c) * BigInt(powmod(x, e, m));
    return Number(((r % M) + M) % M);
  };
  // complex numbers as [re, im]; text like "−64√3 + 64i", "√3/2 + i/2", "(√3/2)i"
  const parseC = text => {
    let s = unminus(strip(text)).replace(/[\s()]/g, '');
    const ts = s.match(/[+-]?[^+-]+/g);
    if (!ts || !ts.length) return null;
    let re = 0,
      im = 0;
    for (const t of ts) {
      const imag = t.includes('i');
      const b = t.replace('i', '');
      const m = b.match(/^([+-]?)(\d+)?(?:√(\d+))?(?:\/(\d+))?$/);
      if (!m || (m[2] === undefined && m[3] === undefined && m[4] === undefined && !imag)) return null;
      let v =
        ((m[2] === undefined ? 1 : +m[2]) * (m[3] === undefined ? 1 : Math.sqrt(+m[3]))) /
        (m[4] === undefined ? 1 : +m[4]);
      if (m[1] === '-') v = -v;
      if (imag) im += v;
      else re += v;
    }
    return [re, im];
  };
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cpow = (a, n) => {
    let r = [1, 0];
    for (let i = 0; i < n; i++) r = cmul(r, a);
    return r;
  };
  const ceq = (a, b, eps = 1e-6) =>
    a &&
    b &&
    Math.abs(a[0] - b[0]) <= eps * Math.max(1, Math.abs(b[0])) &&
    Math.abs(a[1] - b[1]) <= eps * Math.max(1, Math.abs(b[1]));
  // set of residues described by an option like "x ≡ 0, 4, 8 (mod 20)" or "No solution(s)"; returns predicate-set over 0..L-1
  const solSet = (text, L) => {
    if (/^No (integer )?solutions?\.?$/i.test(text)) return new Set();
    const m = unminus(text).match(/^[a-zA-Z]\s*≡\s*([\d,\s-]+?)\s*\(mod\s*(\d+)\)/);
    if (!m) return null;
    const k = +m[2],
      rs = m[1].split(',').map(s => mod(+s, k));
    const out = new Set();
    for (let x = 0; x < L; x++) if (rs.includes(x % k)) out.add(x);
    return out;
  };
  const sameSet = (a, b) => a && b && a.size === b.size && [...a].every(x => b.has(x));

  // Statements whose truth value is a fixed fact (no numbers to recompute). Decided here from the mathematics.
  const FIXED = {
    'For a given a and b > 0, the quotient q and remainder r in the Division Algorithm are unique.': 1,
    'Writing −17 = (−3)(5) − 2 is a valid Division Algorithm statement.': 0,
    'If a = qb + r with 0 ≤ r < b and r = 0, then b | a.': 1,
    'In the Division Algorithm a = qb + r with b > 0, the remainder r can be negative.': 0,
    'If ax + by = 6 for some integers x, y, then gcd(a, b) = 6.': 0,
    'If d = gcd(a, b) ≠ 0, then gcd(a/d, b/d) = 1.': 1,
    'gcd(a, 0) = |a| for any non-zero integer a.': 1,
    'If d | a and d | b, then d = gcd(a, b).': 0,
    'gcd(a, b) = gcd(b, a − 7b)': 1,
    'gcd(a, b) = gcd(a + b, b)': 1,
    'If gcd(a, b) = 1 and gcd(a, c) = 1, then gcd(a, bc) = 1.': 1,
    'If a | bc and gcd(a, b) = 1, then a | c.': 1,
    'If gcd(a, b) = d, then there are integers x, y with ax + by = d.': 1,
    'If ax + by = d for some integers x, y, then gcd(a, b) = d.': 0,
    'If ax + by = 1 for some integers x, y, then gcd(a, b) = 1.': 1,
    'If p is prime and p ∤ a, then gcd(p, a) = 1.': 1,
    'a ≡ b (mod m) iff a and b have the same remainder when divided by m.': 1,
    'An integer is divisible by 11 iff the alternating sum of its digits is divisible by 11.': 1,
    'An integer is divisible by 9 iff the sum of its digits is divisible by 9.': 1,
    'If ac ≡ bc (mod m), then a ≡ b (mod m).': 0,
    'If a ≡ b (mod m) and d is a positive divisor of m, then a ≡ b (mod d).': 1,
    'If a ≡ b (mod m), then 2ᵃ ≡ 2ᵇ (mod m).': 0,
    'If a ≡ b (mod m), then a² ≡ b² (mod m).': 1,
    'If a | (b + c) and a | b, then a | c.': 1,
    'If a | c and b | c, then ab | c.': 0,
    'If a | b and a | c, then a | (bx + cy) for all integers x, y.': 1,
    'If a | bc, then a | b or a | c.': 0,
    'If a | b and b | c, then a | c.': 1,
    'If a | b and b | a, then a = b.': 0,
    'If a | (b + c), then a | b or a | c.': 0,
    'If p is prime and p | ab, then p | a or p | b.': 1,
    'If a | b and b ≠ 0, then |a| ≤ |b|.': 1,
    'For all z, w ∈ ℂ: the conjugate of zw is z̄·w̄': 1,
    'For all z, w ∈ ℂ: z + z̄ = 2Re(z)': 1,
    'For all z, w ∈ ℂ: z·z̄ = |z|²': 1,
    'For all z, w ∈ ℂ: |zw| = |z|·|w|': 1,
    'If z is a root of a polynomial with complex coefficients, then z̄ is also a root.': 0,
    'x² + 1 is irreducible over ℂ.': 0,
    'A degree n ≥ 1 complex polynomial has exactly n complex roots, counted with multiplicity.': 1,
    'Every real polynomial of odd degree has at least one real root.': 1,
    'A − B = A ∩ B̄': 1,
    'For all sets A, B, C: A − (B ∪ C) = (A − B) ∩ (A − C)': 1,
    'For all sets A, B, C: If A ⊆ B, then A ∪ B = A': 0,
    'A × B = B × A for all sets A, B': 0,
    '(A ∪ B)̄ = Ā ∪ B̄': 0,
    '{1} ∈ {1, 2}': 0,
    '{1} ∈ {{1}, 2}': 1,
    '∅ ⊆ A for every set A': 1,
    '∅ ∈ A for every set A': 0,
    'A ⊆ A ∪ B': 1,
    'For all sets A, B, C: A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)': 1,
    'For all sets A, B, C: (A − B) ∪ (B − A) = A ∪ B': 0,
    'For all sets A, B, C: If A ∩ B = A ∩ C, then B = C': 0,
    'For all sets A, B, C: A − (B ∩ C) = (A − B) ∩ (A − C)': 0,
    'For all sets A, B, C: A ∪ (B ∩ C) = (A ∪ B) ∩ C': 0,
    'For all sets A, B, C: A × (B ∪ C) = (A × B) ∪ (A × C)': 1,
    'For all sets A, B, C: If A ⊆ B, then A ∩ B = A': 1,
    'For all sets A, B, C: If A ⊆ B and B ⊆ C, then A ⊆ C': 1
  };
  // a True/False question whose statement is in FIXED; null when it is not
  const tfOrNull = q => {
    const t = txt(q.prompt).replace(/^True or false\?/, '');
    return Object.prototype.hasOwnProperty.call(FIXED, t) ? tf(q, !!FIXED[t]) : null;
  };
  const checkTF = (key, fn) =>
    check(key, q => {
      const r = fn(q);
      return r === null ? tfOrNull(q) : r;
    });

  // ---------- Division algorithm ----------
  checkTF('m135_divalg', q => {
    const t = strip(q.prompt);
    let m;
    if ((m = t.match(/find q, r with (−?\d+) = (\d+)q \+ r and 0 ≤ r < (\d+)/))) {
      const a = +unminus(m[1]),
        b = +m[2];
      if (+m[3] !== b) return 'bound on r differs from divisor';
      return uniq(q, o => {
        const v = nums(o);
        if (v.length !== 2) return null;
        return a === b * v[0] + v[1] && v[1] >= 0 && v[1] < b;
      });
    }
    if (
      (m = t.match(
        /When n is divided by (\d+), the remainder is (\d+)\. What is the remainder when (\d*)n( [+−-] \d+)? is divided by (\d+)\?/
      ))
    ) {
      if (+m[1] !== +m[5]) return null;
      const k = m[3] === '' ? 1 : +m[3],
        add = m[4] ? arith(m[4].replace(/\s/g, '')) : 0;
      return uniqInt(q, mod(k * +m[2] + add, +m[1]));
    }
    if ((m = t.match(/What is the (quotient|remainder) when (−?\d+) is divided by (\d+)\?/))) {
      const a = +unminus(m[2]),
        b = +m[3],
        r = mod(a, b);
      return uniqInt(q, m[1] === 'remainder' ? r : (a - r) / b);
    }
    return null;
  });

  // ---------- gcd ----------
  checkTF('m135_gcd', q => {
    const t = strip(q.prompt);
    let m;
    if ((m = t.match(/^Find gcd\((\d+), (\d+)\)\.?$/))) return uniqInt(q, gcd(+m[1], +m[2]));
    if ((m = t.match(/What is gcd\(([^,]+), ([^)]+)\)\?$/)) && /^[\d\s+\-−*·×()]+$/.test(m[1] + m[2])) {
      const a = arith(m[1]),
        b = arith(m[2]);
      if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
      return uniqInt(q, gcd(a, b));
    }
    if ((m = t.match(/(?:Find|What is) lcm\((\d+), (\d+)\)/))) return uniqInt(q, lcm(+m[1], +m[2]));
    if (
      (m = t.match(
        /^True or false\?If (\d+)x \+ (\d+)y = (\d+) has an integer solution, then gcd\((\d+), (\d+)\) = (\d+)\.$/
      ))
    ) {
      const [a, b, c] = [+m[1], +m[2], +m[3]];
      if (+m[4] !== a || +m[5] !== b) return null;
      // the claim "gcd = d" for the given d: true only if it really is the gcd
      return tf(q, gcd(a, b) === +m[6] && c % gcd(a, b) === 0);
    }
    return null;
  });

  // ---------- Extended Euclidean algorithm ----------
  check('m135_eea', q => {
    const t = strip(q.prompt);
    let m;
    if (
      (m = t.match(
        /One solution of (\d+)x \+ (\d+)y = 1 is x = (−?\d+), y = (−?\d+)\. What is \[(\d+)\]\^−1 in ℤ(\d+)\?/
      ))
    ) {
      const [a, b, x, y] = [+m[1], +m[2], +unminus(m[3]), +unminus(m[4])];
      if (a * x + b * y !== 1) return 'the given solution does not satisfy the equation';
      if (+m[5] !== a || +m[6] !== b) return null;
      const inv = modinv(a, b);
      return uniq(q, o => mod(nums(o)[0], b) === inv, `(inverse is [${inv}])`);
    }
    if ((m = t.match(/gcd\((\d+), (\d+)\) = (\d+)\. Which pair satisfies (\d+)x \+ (\d+)y = (\d+)\?/))) {
      const [a, b, g] = [+m[1], +m[2], +m[3]];
      if (gcd(a, b) !== g) return `gcd(${a}, ${b}) is ${gcd(a, b)}, not ${g}`;
      return uniq(q, o => {
        const v = nums(o);
        return v.length === 2 ? a * v[0] + b * v[1] === +m[6] : null;
      });
    }
    if (
      (m = t.match(/\(x, y\) = \((−?\d+), (−?\d+)\) solves (\d+)x \+ (\d+)y = (\d+)\. Which is another solution\?/))
    ) {
      const [x0, y0, a, b, c] = [+unminus(m[1]), +unminus(m[2]), +m[3], +m[4], +m[5]];
      if (a * x0 + b * y0 !== c) return 'the given pair does not solve the equation';
      return uniq(q, o => {
        const v = nums(o);
        return v.length === 2 ? a * v[0] + b * v[1] === c && !(v[0] === x0 && v[1] === y0) : null;
      });
    }
    if ((m = t.match(/Since (\d+)\((−?\d+)\) \+ (\d+)\((−?\d+)\) = (\d+), gcd\((\d+), (\d+)\) = (\d+)/))) {
      const [a, x, b, y, d] = [+m[1], +unminus(m[2]), +m[3], +unminus(m[4]), +m[5]];
      return tf(q, a * x + b * y === d && d === 1 && +m[8] === gcd(a, b));
    }
    if ((m = t.match(/If (\d+)x \+ (\d+)y = (\d+) has an integer solution, then gcd\((\d+), (\d+)\) = (\d+)/))) {
      const g = gcd(+m[1], +m[2]);
      return tf(q, +m[6] === g && +m[3] % g === 0);
    }
    return null;
  });

  // ---------- Linear Diophantine equations ----------
  check('m135_lde', q => {
    const t = strip(q.prompt);
    let m;
    const fam = (o, a, b, c) => {
      // option "x = X0 + A n, y = Y0 + B n" is exactly the full solution set of ax + by = c
      const r = unminus(o).match(/x = (-?\d+) ([+-]) (\d+)n, y = (-?\d+) ([+-]) (\d+)n/);
      if (!r) return null;
      const X0 = +r[1],
        Y0 = +r[4],
        A = r[2] === '-' ? -r[3] : +r[3],
        B = r[5] === '-' ? -r[6] : +r[6];
      const g = gcd(a, b);
      return (
        a * X0 + b * Y0 === c &&
        a * A + b * B === 0 &&
        Math.abs(A) === Math.abs(b) / g &&
        Math.abs(B) === Math.abs(a) / g
      );
    };
    if ((m = t.match(/Find all integer solutions to (\d+)x \+ (\d+)y = (−?\d+)\./))) {
      const [a, b, c] = [+m[1], +m[2], +unminus(m[3])],
        g = gcd(a, b);
      return uniq(q, o => (/^No integer solutions/.test(o) ? c % g !== 0 : fam(o, a, b, c)));
    }
    if (
      (m = t.match(/\((−?\d+), (−?\d+)\) is one solution of (\d+)x \+ (\d+)y = (−?\d+)\. What is the general solution/))
    ) {
      const [x0, y0, a, b, c] = [+unminus(m[1]), +unminus(m[2]), +m[3], +m[4], +unminus(m[5])];
      if (a * x0 + b * y0 !== c) return 'given pair does not solve the equation';
      return uniq(q, o => fam(o, a, b, c));
    }
    if ((m = t.match(/Stamps cost (\d+)¢ and (\d+)¢\. In how many ways can you pay exactly (\d+)¢/))) {
      let n = 0;
      for (let i = 0; i * +m[1] <= +m[3]; i++) if ((+m[3] - i * +m[1]) % +m[2] === 0) n++;
      return uniqInt(q, n);
    }
    if ((m = t.match(/True or false\?(\d+)x \+ (\d+)y = (−?\d+) has an integer solution\./)))
      return tf(q, +unminus(m[3]) % gcd(+m[1], +m[2]) === 0);
    if (
      (m = t.match(/solutions of (\d+)x \+ (\d+)y = (−?\d+), find the one with the smallest positive x\. What is y\?/))
    ) {
      const [a, b, c] = [+m[1], +m[2], +unminus(m[3])];
      for (let x = 1; x < 100000; x++) if ((c - a * x) % b === 0) return uniqInt(q, (c - a * x) / b);
      return 'no solution with positive x';
    }
    return null;
  });

  // ---------- Congruences ----------
  checkTF('m135_cong', q => {
    const t = strip(q.prompt);
    let m;
    if ((m = t.match(/remainder when (\d+)\^(\d+) is divided by (\d+)\?/)))
      return uniqInt(q, powmod(+m[1], +m[2], +m[3]));
    if ((m = t.match(/last digit of (\d+)\^(\d+)\?/))) return uniqInt(q, powmod(+m[1], +m[2], 10));
    return null;
  });

  // ---------- Linear congruences ----------
  check('m135_lct', q => {
    const t = strip(q.prompt);
    let m;
    const lin = (a, b, n) => {
      const s = [];
      for (let x = 0; x < n; x++) if (mod(a * x - b, n) === 0) s.push(x);
      return s;
    };
    if ((m = t.match(/True or false\?x = (\d+) is a solution of (\d+)x ≡ (\d+) \(mod (\d+)\)/)))
      return tf(q, mod(+m[2] * +m[1] - +m[3], +m[4]) === 0);
    if ((m = t.match(/How many solutions does (\d+)x ≡ (\d+) \(mod (\d+)\) have/)))
      return uniqInt(q, lin(+m[1], +m[2], +m[3]).length);
    if (
      (m = t.match(
        /(?:Solve|Solve the linear congruence) (\d+)x ≡ (\d+) \(mod (\d+)\)(?:, with 0 ≤ x < \d+)?(?:\. Give every solution mod \d+)?\.$/
      ))
    ) {
      const [a, b, n] = [+m[1], +m[2], +m[3]],
        sols = lin(a, b, n);
      if (/with 0 ≤ x/.test(t)) {
        if (sols.length !== 1) return `${sols.length} solutions, but the question wants one`;
        return uniq(q, o => nums(o)[0] === sols[0], `(x = ${sols[0]})`);
      }
      const truth = new Set(sols);
      return uniq(q, o => {
        const L = (() => {
          const k = o.match(/\(mod (\d+)\)/);
          return k ? lcm(n, +k[1]) : n;
        })();
        const full = new Set();
        for (let x = 0; x < L; x++) if (truth.has(x % n)) full.add(x);
        const s = solSet(o, L);
        return s === null ? null : sameSet(s, full);
      });
    }
    return null;
  });

  // ---------- Warm-up: arithmetic in Z_m ----------
  check('m135_warm', q => {
    const t = strip(q.prompt);
    let m;
    const ev = (e, n) => {
      let s = unminus(e)
        .replace(/\]\s*\[/g, ']*[')
        .replace(/\[(-?\d+)\]/g, '($1)')
        .replace(/\s+/g, '');
      if (!/^[\d+\-*()]+$/.test(s)) return null;
      return mod(Function('return ' + s)(), n);
    };
    if ((m = t.match(/^In ℤ(\d+), compute (.+?)\.\s*Give the representative/))) {
      const v = ev(m[2], +m[1]);
      if (v === null) return null;
      return uniq(q, o => mod(nums(o)[0], +m[1]) === v, `(answer [${v}])`);
    }
    if ((m = t.match(/additive inverse of \[(−?\d+)\] in ℤ(\d+)\?/))) {
      const v = mod(-+unminus(m[1]), +m[2]);
      return uniq(q, o => mod(nums(o)[0], +m[2]) === v, `(answer [${v}])`);
    }
    if ((m = t.match(/Which of these is equal to \[(−?\d+)\] in ℤ(\d+)\?/)))
      return uniq(q, o => mod(nums(o)[0], +m[2]) === mod(+unminus(m[1]), +m[2]));
    return null;
  });

  // ---------- Systems in Z_p ----------
  check('m135_sys', q => {
    const t = strip(q.prompt);
    const eqs = [];
    const re = /\[(-?\d+)\]\s*\[?x\]?\s*\+\s*\[(-?\d+)\]\s*\[?y\]?\s*=\s*\[(-?\d+)\]/g;
    const u = unminus(t);
    let m, e;
    while ((e = re.exec(u))) eqs.push(e.slice(1).map(Number));
    if (!eqs.length) return null;
    const n = +(t.match(/[Ii]n ℤ(\d+)/) || [])[1];
    if (!n) return null;
    const ok = (x, y) => eqs.every(([a, b, c]) => mod(a * x + b * y - c, n) === 0);
    const sols = [];
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (ok(x, y)) sols.push([x, y]);
    if ((m = t.match(/is \(x, y\) = \(\[(\d+)\], \[(\d+)\]\) a solution/))) return tf(q, ok(+m[1], +m[2]));
    if (/How many solutions/.test(t)) {
      const c = sols.length;
      const want = c === 0 ? 'No solutions' : c === 1 ? 'Exactly one solution' : `Exactly ${c} solutions`;
      return uniq(q, o => o === want, `(${c} solutions)`);
    }
    if (/^Solve in ℤ/.test(t)) {
      if (sols.length !== 1) return `system has ${sols.length} solutions`;
      return uniq(q, o => {
        const v = nums(o);
        return v.length === 2 ? v[0] === sols[0][0] && v[1] === sols[0][1] : null;
      });
    }
    return null;
  });

  // ---------- Fermat's Little Theorem ----------
  check('m135_flt', q => {
    const t = strip(q.prompt);
    let m;
    if ((m = t.match(/find \[(\d+)\]\^−1 in ℤ(\d+)/))) {
      const inv = modinv(+m[1], +m[2]);
      return uniq(q, o => nums(o)[0] === inv, `(inverse [${inv}])`);
    }
    if ((m = t.match(/remainder when (.+) is divided by (\d+)\?/))) {
      const p = +m[2];
      let tot = 0;
      const ts = unminus(m[1])
        .replace(/\s+/g, '')
        .match(/[+-]?[^+-]+/g);
      for (const x of ts) {
        const r = x.match(/^([+-]?)(\d+)(?:\^(\d+))?$/);
        if (!r) return null;
        tot += (r[1] === '-' ? -1 : 1) * powmod(+r[2], r[3] === undefined ? 1 : +r[3], p);
      }
      return uniq(q, o => nums(o)[0] === mod(tot, p), `(answer ${mod(tot, p)})`);
    }
    return null;
  });

  // ---------- Polynomial congruences mod p ----------
  check('m135_poly', q => {
    const t = strip(q.prompt);
    const m = unminus(t).match(/^Solve (.+) ≡ (-?\d+) \(mod (\d+)\)\.?$/);
    if (!m) return null;
    const ts = polyTerms(m[1], 'x'),
      p = +m[3];
    if (!ts) return null;
    const sols = new Set();
    for (let x = 0; x < p; x++) if (mod(evalTerms(ts, x, p) - +m[2], p) === 0) sols.add(x);
    // note: option keys are lists like "0,1,3", so compare by the marked key, not by q.answer.split(',')
    return uniq(
      q,
      o => {
        const s = solSet(o, p);
        return s === null ? null : sameSet(s, sols);
      },
      `(solutions ${[...sols].join(', ') || 'none'})`
    );
  });

  // ---------- Chinese Remainder Theorem ----------
  // brute force: all n in [0, L) with n ≡ r_i (mod m_i)
  const crtSet = (rs, ms) => {
    const L = ms.reduce(lcm, 1),
      out = [];
    for (let n = 0; n < L; n++) if (ms.every((k, i) => mod(n - rs[i], k) === 0)) out.push(n);
    return { L, out };
  };
  // options "n ≡ 32 (mod 117)" / "x ≡ 70 (mod 90)" / "No solution"
  const crtOpt = (o, L, set) => {
    if (/^No solution/i.test(o)) return set.length === 0;
    const r = o.match(/≡\s*(\d+)\s*\(mod (\d+)\)/);
    if (!r) return null;
    return +r[2] === L && set.length === 1 && set[0] === +r[1];
  };
  const crtClauses = t => {
    const rs = [],
      ms = [];
    const re = /[nx] ≡ (−?\d+) \(mod (\d+)\)/g;
    let e;
    while ((e = re.exec(t))) {
      rs.push(+unminus(e[1]));
      ms.push(+e[2]);
    }
    return { rs, ms };
  };
  const smallestPos = (rs, ms) => {
    const L = ms.reduce(lcm, 1);
    for (let n = 1; n <= L; n++) if (ms.every((k, i) => mod(n - rs[i], k) === 0)) return n;
    return null;
  };
  check('m135_crt2', q => {
    const t = strip(q.prompt);
    let m;
    if ((m = t.match(/^True or false\?The system n ≡ (\d+) \(mod (\d+)\), n ≡ (\d+) \(mod (\d+)\) has a solution\./))) {
      const { out } = crtSet([+m[1], +m[3]], [+m[2], +m[4]]);
      return tf(q, out.length > 0);
    }
    if (
      (m = t.match(
        /remainder (\d+) when divided by (\d+) and remainder (\d+) when divided by (\d+)\. What is the smallest positive/
      ))
    ) {
      const n = smallestPos([+m[1], +m[3]], [+m[2], +m[4]]);
      return uniqInt(q, n);
    }
    if (
      (m = t.match(
        /\(mod (\d+)\) and n ≡ b \(mod (\d+)\) \(fixed a, b\)\. How many solutions are there with 0 ≤ n < (\d+)\?/
      ))
    ) {
      const L = lcm(+m[1], +m[2]);
      if (+m[3] % L !== 0) return null;
      return uniqInt(q, +m[3] / L);
    }
    if (/^Solve the simultaneous congruences/.test(t)) {
      const { rs, ms } = crtClauses(t);
      if (ms.length !== 2) return null;
      const { L, out } = crtSet(rs, ms);
      return uniq(q, o => crtOpt(o, L, out), `(solution ${out})`);
    }
    return null;
  });
  check('m135_crt3', q => {
    const t = strip(q.prompt);
    let m;
    if ((m = t.match(/counted in groups of (\d+), (\d+) and (\d+), there are (\d+), (\d+) and (\d+) left over/))) {
      return uniqInt(q, smallestPos([+m[4], +m[5], +m[6]], [+m[1], +m[2], +m[3]]));
    }
    if (/^Solve:/.test(t)) {
      const { rs, ms } = crtClauses(t);
      if (ms.length !== 3) return null;
      const { L, out } = crtSet(rs, ms);
      return uniq(q, o => crtOpt(o, L, out), `(solution ${out})`);
    }
    if (
      (m = t.match(
        /True or false\?(\d+), (\d+) and (\d+) are pairwise coprime, so CRT gives a unique solution mod (\d+)\./
      ))
    ) {
      const [a, b, c] = [+m[1], +m[2], +m[3]];
      return tf(q, gcd(a, b) === 1 && gcd(a, c) === 1 && gcd(b, c) === 1 && a * b * c === +m[4]);
    }
    if (
      (m = t.match(
        /With pairwise coprime moduli (\d+), (\d+) and (\d+), a system of three congruences has a unique solution mod (\d+)\./
      ))
    )
      return tf(
        q,
        +m[1] * +m[2] * +m[3] === +m[4] && gcd(+m[1], +m[2]) === 1 && gcd(+m[1], +m[3]) === 1 && gcd(+m[2], +m[3]) === 1
      );
    return null;
  });
  check('m135_crtd', q => {
    const t = strip(q.prompt);
    let m;
    if (
      (m = t.match(
        /smallest positive integer n that leaves remainder (\d+) when divided by (\d+), (\d+) when divided by (\d+), (\d+) when divided by (\d+)/
      ))
    )
      return uniqInt(q, smallestPos([+m[1], +m[3], +m[5]], [+m[2], +m[4], +m[6]]));
    if (
      (m = t.match(
        /leaves remainder (\d+) when divided by (\d+), and remainder (\d+) when divided by (\d+)\. What is the smallest positive/
      ))
    )
      return uniqInt(q, smallestPos([+m[1], +m[3]], [+m[2], +m[4]]));
    if (/^Solve:/.test(t)) {
      const eq = [];
      const re = /(\d+)x ([+−-]) (\d+) ≡ (\d+) \(mod (\d+)\)/g;
      let e;
      while ((e = re.exec(t))) eq.push({ a: +e[1], b: e[2] === '+' ? +e[3] : -e[3], c: +e[4], k: +e[5] });
      if (eq.length < 2) return null;
      const L = eq.reduce((l, z) => lcm(l, z.k), 1),
        out = [];
      for (let x = 0; x < L; x++) if (eq.every(z => mod(z.a * x + z.b - z.c, z.k) === 0)) out.push(x);
      return uniq(q, o => crtOpt(o, L, out), `(solution ${out})`);
    }
    return null;
  });

  // ---------- Splitting the modulus ----------
  check('m135_split', q => {
    const t = unminus(strip(q.prompt));
    let m;
    if (
      (m = t.match(
        /^True or false\?If n ≡ (\d+) \(mod (\d+)\) and n ≡ (\d+) \(mod (\d+)\), then n ≡ (\d+) \(mod (\d+)\)\./
      ))
    ) {
      const L = lcm(+m[2], +m[4]);
      let ok = true;
      for (let n = 0; n < L * +m[6]; n++)
        if (mod(n - +m[1], +m[2]) === 0 && mod(n - +m[3], +m[4]) === 0 && mod(n - +m[5], +m[6]) !== 0) ok = false;
      return tf(q, ok);
    }
    // a congruence "LHS ≡ RHS (mod M)" as a predicate on x (RHS may be a polynomial too)
    const cong = s => {
      const r = s.match(/^(.+?) ≡ (.+?) \(mod (\d+)\)$/);
      if (!r) return null;
      const l = polyTerms(r[1], 'x'),
        rr = polyTerms(r[2], 'x');
      if (!l || !rr) return null;
      const k = +r[3];
      return x => mod(evalTerms(l, x, k) - evalTerms(rr, x, k), k) === 0;
    };
    if (
      (m = t.match(
        /^(?:Find all solutions of|How many solutions does) (.+ ≡ .+) \(mod (\d+)\)(?: have, with 0 ≤ x < \d+)?[?.]$/
      ))
    ) {
      const f = cong(m[1] + ' (mod ' + m[2] + ')');
      if (!f) return null;
      const n = +m[2],
        sols = new Set();
      for (let x = 0; x < n; x++) if (f(x)) sols.add(x);
      if (/How many/.test(t)) return uniqInt(q, sols.size);
      return uniq(q, o => {
        const s = solSet(o, n);
        return s === null ? null : sameSet(s, sols);
      });
    }
    if ((m = t.match(/^Which pair of congruences is equivalent to (.+ ≡ .+) \(mod (\d+)\)\?$/))) {
      const f = cong(m[1] + ' (mod ' + m[2] + ')'),
        n = +m[2];
      if (!f) return null;
      const orig = new Set();
      for (let x = 0; x < n; x++) if (f(x)) orig.add(x);
      const res = uniq(q, o => {
        const parts = o.split(/ (and|or) /);
        if (parts.length !== 3) return null;
        const a = cong(parts[0]),
          b = cong(parts[2]);
        if (!a || !b) return null;
        const s = new Set();
        for (let x = 0; x < n; x++) if (parts[1] === 'and' ? a(x) && b(x) : a(x) || b(x)) s.add(x);
        return sameSet(s, orig);
      });
      return res;
    }
    if ((m = t.match(/^True or false\?x² ≡ 1 \(mod (\d+)\) has exactly two solutions, x ≡ ±1\./))) {
      const n = +m[1];
      let c = 0;
      for (let x = 0; x < n; x++) if ((x * x) % n === 1) c++;
      return tf(q, c === 2);
    }
    return null;
  });

  // ---------- RSA ----------
  check('m135_rsa', q => {
    const t = strip(q.prompt);
    let m;
    const phiOf = (p, qq) => (p - 1) * (qq - 1);
    if (
      (m = t.match(/RSA modulus is n = (\d+), and you learn that \(p − 1\)\(q − 1\) = (\d+)\. Find the primes p < q/))
    ) {
      const n = +m[1];
      return uniq(q, o => {
        const v = nums(o);
        return v.length === 2
          ? v[0] * v[1] === n && isPrime(v[0]) && isPrime(v[1]) && v[0] < v[1] && phiOf(v[0], v[1]) === +m[2]
          : null;
      });
    }
    if ((m = t.match(/RSA with p = (\d+) and q = (\d+)\. Which of these is a valid choice of e\?/))) {
      const phi = phiOf(+m[1], +m[2]);
      return uniq(q, o => {
        const e = nums(o)[0];
        return e > 1 && e < phi && gcd(e, phi) === 1;
      });
    }
    if ((m = t.match(/RSA with p = (\d+), q = (\d+)\. What is the smallest e > 1 that can be used\?/))) {
      const phi = phiOf(+m[1], +m[2]);
      let e = 2;
      while (gcd(e, phi) !== 1) e++;
      return uniqInt(q, e);
    }
    if ((m = t.match(/^RSA with p = (\d+), q = (\d+), e = (\d+)\.\s*Part ([a-z])\)(.*)$/))) {
      const [p, qq, e] = [+m[1], +m[2], +m[3]],
        n = p * qq,
        phi = phiOf(p, qq);
      const rest = m[5];
      if (/\(p − 1\)\(q − 1\)\?$/.test(rest) || /Compute n = pq and φ/.test(rest)) {
        if (/What is \(p − 1\)\(q − 1\)/.test(rest)) return uniqInt(q, phi);
        if (/What is n\b/.test(rest)) return uniqInt(q, n);
      }
      if (/Find the private key d/.test(rest)) {
        let d = null;
        for (let x = 1; x < phi; x++) if ((e * x) % phi === 1) d = x;
        return d === null ? 'e has no inverse' : uniqInt(q, d);
      }
      let r;
      if ((r = rest.match(/Encrypt M = (\d+)/))) return uniqInt(q, powmod(+r[1], e, n));
      return null;
    }
    if ((m = t.match(/public key \(e, n\) = \((\d+), (\d+)\) and private key d = (\d+)\. Decrypt C = (\d+)/)))
      return uniqInt(q, powmod(+m[4], +m[3], +m[2]));
    return null;
  });
  check('m135_rsac', q => {
    const t = strip(q.prompt);
    let m;
    if (
      (m = t.match(/Alice picks p = (\d+), q = (\d+), e = (\d+), and computes d = (\d+)\. What does she publish\?/))
    ) {
      const n = +m[1] * +m[2];
      return uniq(q, o => {
        const v = nums(o);
        return /^\(e, n\)/.test(o) && v.length >= 2 && v[0] === +m[3] && v[1] === n;
      });
    }
    if ((m = t.match(/public key is \(e, n\) with n = (\d+)\. Which of these can’t be sent as a message M\?/)))
      return uniq(q, o => nums(o)[0] >= +m[1]);
    if ((m = t.match(/In RSA with p = (\d+) and q = (\d+), which of these could be the public exponent e\?/))) {
      const phi = (+m[1] - 1) * (+m[2] - 1);
      return uniq(q, o => {
        const e = nums(o)[0];
        return e > 1 && e < phi && gcd(e, phi) === 1;
      });
    }
    if ((m = t.match(/In RSA with p = (\d+), q = (\d+) and e = (\d+), what is the private exponent d/))) {
      const phi = (+m[1] - 1) * (+m[2] - 1);
      return uniq(q, o => {
        const d = nums(o)[0];
        return (d * +m[3]) % phi === 1 && d > 0 && d < phi;
      });
    }
    if ((m = t.match(/learns n = (\d+) and φ\(n\) = (\d+)\. Since n − φ\(n\) \+ 1 = p \+ q, what is p \+ q\?/)))
      return uniqInt(q, +m[1] - +m[2] + 1);
    return null;
  });

  // ---------- Complex numbers ----------
  // modulus option: "√10", "3", "3√2"
  checkTF('m135_cstd', q => {
    const t = txt(q.prompt);
    let m;
    if ((m = t.match(/^Find \|(.+)\|\.$/))) {
      const z = parseC(m[1]);
      if (!z) return null;
      const want = Math.hypot(z[0], z[1]);
      return uniq(q, o => {
        const c = parseC(o);
        return c ? Math.abs(c[0] - want) < 1e-9 && c[1] === 0 : null;
      });
    }
    if ((m = t.match(/^Write \((.+?)\) \/ \((.+?)\) in standard form\.$/))) {
      const a = parseC(m[1]),
        b = parseC(m[2]);
      if (!a || !b) return null;
      const d = b[0] * b[0] + b[1] * b[1];
      const w = [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
      return uniq(q, o => ceq(parseC(o), w, 1e-9));
    }
    if ((m = t.match(/^Compute \(([^()]+)\)\(([^()]+)\)\.?$/))) {
      const a = parseC(m[1]),
        b = parseC(m[2]);
      if (!a || !b) return null;
      const w = cmul(a, b);
      return uniq(q, o => ceq(parseC(o), w, 1e-9));
    }
    return null;
  });
  const parseAng = a => {
    if (a === '0') return 0;
    const m = a.match(/^(−?)(\d*)π(?:\/(\d+))?$/);
    return m ? ((m[1] ? -1 : 1) * (m[2] === '' ? 1 : +m[2]) * Math.PI) / (m[3] ? +m[3] : 1) : null;
  };
  // "r(cos a + i sin a)", "−r(...)", "cos a + i sin a", "r(cos a − i sin a)"
  const parsePolar = s => {
    const m =
      s.match(/^(−?)([^()]*?)\(cos (\S+) ([+−]) i sin (\S+)\)$/) || s.match(/^()()cos (\S+) ([+−]) i sin (\S+)$/);
    if (!m) return null;
    const rc = m[2] === '' ? [1, 0] : parseC(m[2]);
    const a = parseAng(m[3]),
      b = parseAng(m[5]);
    if (!rc || a === null || b === null || a !== b) return null;
    const r = (m[1] ? -1 : 1) * rc[0],
      th = m[4] === '+' ? a : -a;
    return { r, th, plus: m[4] === '+', z: [r * Math.cos(th), r * Math.sin(th)] };
  };
  const inRange = (th, rng) =>
    rng === 'sym' ? th > -Math.PI + 1e-9 && th <= Math.PI + 1e-9 : th >= -1e-9 && th < 2 * Math.PI - 1e-9;
  checkTF('m135_cpolar', q => {
    const t = txt(q.prompt);
    let m, z, rng;
    if ((m = t.match(/^Write (.+) in polar form with θ ∈ \[0, 2π\)\.?$/))) ((z = parseC(m[1])), (rng = '02'));
    else if ((m = t.match(/^Write z = (.+) in polar form r\(cos θ \+ i sin θ\) with r > 0 and −π < θ ≤ π\.$/)))
      ((z = parseC(m[1])), (rng = 'sym'));
    else if (
      (m = t.match(/^w = (.+) is not in polar form\. Which is its polar form with r > 0 and θ ∈ \[0, 2π\)\?$/))
    ) {
      const p = parsePolar(m[1]);
      ((z = p && p.z), (rng = '02'));
    } else if (
      (m = t.match(/^Let z = (.+?)(?: and w = (.+?))?\. Write (zw|z\/w|−z|z̄|1\/z) in polar form with θ ∈ \[0, 2π\)\.$/))
    ) {
      const a = parsePolar(m[1]),
        b = m[2] ? parsePolar(m[2]) : null;
      if (!a || (m[2] && !b)) return null;
      rng = '02';
      const op = m[3];
      if (op === 'zw') z = cmul(a.z, b.z);
      else if (op === 'z/w') z = cmul(a.z, [b.z[0] / (b.r * b.r), -b.z[1] / (b.r * b.r)]);
      else if (op === '−z') z = [-a.z[0], -a.z[1]];
      else if (op === 'z̄') z = [a.z[0], -a.z[1]];
      else z = [a.z[0] / (a.r * a.r), -a.z[1] / (a.r * a.r)];
    } else if ((m = t.match(/^Write z = (.+) in standard form\.$/))) {
      const p = parsePolar(m[1]);
      if (!p) return null;
      return uniq(q, o => ceq(parseC(o), p.z, 1e-9));
    } else if ((m = t.match(/^True or false\?θ = (.+) is an argument of z = (.+)\.$/))) {
      const th = parseAng(m[1]),
        zz = parseC(m[2]);
      if (th === null || !zz) return null;
      const r = Math.hypot(zz[0], zz[1]);
      return tf(q, ceq([r * Math.cos(th), r * Math.sin(th)], zz, 1e-9));
    }
    if (!z || !rng) return null;
    const r0 = Math.hypot(z[0], z[1]);
    return uniq(q, o => {
      const p = parsePolar(o);
      if (!p) return null;
      return p.plus && p.r > 0 && inRange(p.th, rng) && Math.abs(p.r - r0) < 1e-9 && ceq(p.z, z, 1e-9);
    });
  });
  check('m135_dm', q => {
    const t = txt(q.prompt);
    const m = t.match(/compute \((.+)\)\^(\d+) in standard form/);
    if (!m) return null;
    const z = parseC(m[1]);
    if (!z) return null;
    const w = cpow(z, +m[2]); // repeated multiplication, not De Moivre
    return uniq(q, o => ceq(parseC(o), w, 1e-7));
  });
  const parseCd = o => {
    const m = o.match(/^\((.+)\)\/√(\d+)$/);
    const c = m ? parseC(m[1]) : parseC(o);
    return m && c ? [c[0] / Math.sqrt(+m[2]), c[1] / Math.sqrt(+m[2])] : c;
  };
  check('m135_roots', q => {
    const t = txt(q.prompt);
    let m;
    if ((m = t.match(/^Which of these is a solution of z\^(\d+) = (.+)\?$/))) {
      const w = parseC(m[2]),
        n = +m[1];
      if (!w) return null;
      return uniq(q, o => {
        const c = parseCd(o);
        return c ? ceq(cpow(c, n), w, 1e-9) : null;
      });
    }
    if ((m = t.match(/^How many distinct complex solutions does z\^(\d+) = (.+) have\?$/))) {
      const w = parseC(m[2]);
      if (!w) return null;
      return uniqInt(q, w[0] === 0 && w[1] === 0 ? 1 : +m[1]);
    }
    return null;
  });
  checkTF('m135_cpoly', q => {
    const t = txt(q.prompt);
    let m;
    // "Solve z² + c = 0", "Solve z² − z + c = 0", "Solve z² + 6z + c = 0": the middle term may be absent or have no 1.
    m = t.match(/^Solve z²(?: ([+−-]) (\d*)z)? ([+−-]) (\d+) = 0\.$/);
    if (m) {
      const b = m[1] === undefined ? 0 : (m[1] === '+' ? 1 : -1) * (m[2] === '' ? 1 : +m[2]),
        c = m[3] === '+' ? +m[4] : -m[4];
      const d = b * b - 4 * c;
      const roots =
        d >= 0
          ? [
              [(-b + Math.sqrt(d)) / 2, 0],
              [(-b - Math.sqrt(d)) / 2, 0]
            ]
          : [
              [-b / 2, Math.sqrt(-d) / 2],
              [-b / 2, -Math.sqrt(-d) / 2]
            ];
      return uniq(q, o => {
        const p = o.match(/^z = (.+) or z = (.+)$/);
        if (!p) return null;
        const a1 = parseC(p[1]),
          a2 = parseC(p[2]);
        if (!a1 || !a2) return null;
        const hit = r => roots.some(x => ceq(x, r, 1e-9));
        return hit(a1) && hit(a2) && !ceq(a1, a2);
      });
    }
    if ((m = t.match(/^A polynomial with real coefficients has root (.+)\. Which must also be a root\?$/))) {
      const z = parseC(m[1]);
      return uniq(q, o => ceq(parseC(o), [z[0], -z[1]], 1e-9));
    }
    if ((m = t.match(/^f\(x\) = (.+) has root (.+)\. What is the real root\?$/))) {
      const ts = polyTerms(m[1], 'x');
      if (!ts) return null;
      return uniq(q, o => {
        const x = nums(o)[0];
        return ts.reduce((s, [c, e]) => s + c * Math.pow(x, e), 0) === 0;
      });
    }
    return null;
  });

  // ---------- Sets ----------
  check('m135_setops', q => {
    const t = txt(q.prompt);
    let m;
    const setOf = (name, txt) => {
      const r = txt.match(new RegExp('(?:^|[ ,])' + name + ' = \\{([^}]*)\\}'));
      return r ? r[1].split(',').map(s => +s.trim()) : null;
    };
    const U = (() => {
      const r = t.match(/U = \{1, (?:2, )?…, (\d+)\}/);
      if (!r) return null;
      return Array.from({ length: +r[1] }, (_, i) => i + 1);
    })();
    const S = setOf('S', t),
      T = setOf('T', t);
    const fmt = a => (a.length ? '{' + a.join(', ') + '}' : '∅');
    if ((m = t.match(/What is \|𝒫\(S\)\|\?/))) return S ? uniqInt(q, Math.pow(2, new Set(S).size)) : null;
    if ((m = t.match(/What is \|S × T\|\?/))) return S && T ? uniqInt(q, new Set(S).size * new Set(T).size) : null;
    if (!S) return null;
    const ops = {
      'S − T': () => S.filter(x => !T.includes(x)),
      'T − S': () => T.filter(x => !S.includes(x)),
      'S ∪ T': () => [...new Set([...S, ...T])].sort((a, b) => a - b),
      'S ∩ T': () => S.filter(x => T.includes(x)),
      'S̄': () => U.filter(x => !S.includes(x)),
      'T̄': () => U.filter(x => !T.includes(x))
    };
    const r = t.match(/Find (.+?)(?: \(complement in U\))?\.$/);
    if (!r || !ops[r[1]]) return null;
    if ((r[1].includes('T') && !T) || (r[1].includes('̄') && !U)) return null;
    const want = fmt(ops[r[1]]());
    return uniq(q, o => o === want, `(answer ${want})`);
  });

  // ---------- Logic: truth values ----------
  // parser: ¬ > ∧ > ∨ > ⇒ (right) > ⇔
  const parseLogic = s => {
    const toks = s.match(/[ABC]|[¬∧∨⇒⇔()]/g);
    if (!toks || toks.join('') !== s.replace(/\s+/g, '')) return null;
    let i = 0;
    const iff = () => {
      let l = imp();
      while (toks[i] === '⇔') {
        i++;
        const r = imp(),
          a = l;
        l = v => a(v) === r(v);
      }
      return l;
    };
    const imp = () => {
      const l = or();
      if (toks[i] === '⇒') {
        i++;
        const r = imp();
        return v => !l(v) || r(v);
      }
      return l;
    };
    const or = () => {
      let l = and();
      while (toks[i] === '∨') {
        i++;
        const r = and(),
          a = l;
        l = v => a(v) || r(v);
      }
      return l;
    };
    const and = () => {
      let l = not();
      while (toks[i] === '∧') {
        i++;
        const r = not(),
          a = l;
        l = v => a(v) && r(v);
      }
      return l;
    };
    const not = () => {
      if (toks[i] === '¬') {
        i++;
        const x = not();
        return v => !x(v);
      }
      if (toks[i] === '(') {
        i++;
        const x = iff();
        if (toks[i++] !== ')') throw new Error('paren');
        return x;
      }
      const c = toks[i++];
      if (!/[ABC]/.test(c)) throw new Error('atom');
      return v => v[c];
    };
    try {
      const f = iff();
      return i === toks.length ? f : null;
    } catch (e) {
      return null;
    }
  };
  check('m135_truth', q => {
    const t = txt(q.prompt);
    let m;
    if ((m = t.match(/^A is ([TF]), B is ([TF]), C is ([TF])\. What is the truth value of(.+)$/))) {
      const f = parseLogic(m[4]);
      if (!f) return null;
      return tf(q, f({ A: m[1] === 'T', B: m[2] === 'T', C: m[3] === 'T' }));
    }
    if ((m = t.match(/^True or false\?(.+) ≡ (.+)$/))) {
      const f = parseLogic(m[1]),
        g = parseLogic(m[2]);
      if (!f || !g) return null;
      let same = true;
      for (let k = 0; k < 8; k++) {
        const v = { A: !!(k & 1), B: !!(k & 2), C: !!(k & 4) };
        if (f(v) !== g(v)) same = false;
      }
      return tf(q, same);
    }
    return null;
  });

  // ---------- Recursion and sums ----------
  check('m135_rec', q => {
    const t = txt(q.prompt);
    let m;
    const sub = { '₁': 1, '₂': 2 };
    if (
      (m = t.match(
        /^x₁ = (−?\d+), x₂ = (−?\d+), and xn = (?:(−?\d*)\s*)?xn−1 ([+−-]) (\d*)\s*xn−2 for n ≥ 3\. Find x(\d+)\./
      ))
    ) {
      const c1 = m[3] === undefined || m[3] === '' ? 1 : m[3] === '−' || m[3] === '-' ? -1 : +unminus(m[3]);
      const c2 = (m[4] === '-' || m[4] === '−' ? -1 : 1) * (m[5] === '' ? 1 : +m[5]);
      const x = [0, +unminus(m[1]), +unminus(m[2])];
      for (let n = 3; n <= +m[6]; n++) x[n] = c1 * x[n - 1] + c2 * x[n - 2];
      return uniqInt(q, x[+m[6]]);
    }
    if ((m = t.match(/^Evaluate Σi=(\d+)\^(\d+) \((.+)\)$/))) {
      const ts = polyTerms(m[3], 'i');
      if (!ts) return null;
      let s = 0;
      for (let i = +m[1]; i <= +m[2]; i++) s += ts.reduce((a, [c, e]) => a + c * Math.pow(i, e), 0);
      return uniqInt(q, s);
    }
    return null;
  });

  // ---------- Unique factorization ----------
  const fac = s => {
    const f = {};
    if (s.trim() === '1') return f;
    for (const p of unminus(s).replace(/\s/g, '').split('·')) {
      const r = p.match(/^(\d+)(?:\^(\d+))?$/);
      if (!r) return null;
      f[r[1]] = r[2] ? +r[2] : 1;
    }
    return f;
  };
  const facStr = f =>
    Object.keys(f)
      .sort((a, b) => a - b)
      .map(p => p + ':' + f[p])
      .join(',');
  check('m135_ufc', q => {
    const t = txt(q.prompt);
    let m;
    if ((m = t.match(/^How many positive divisors does n = (.+) have\?$/))) {
      const f = fac(m[1]);
      if (!f) return null;
      return uniqInt(
        q,
        Object.values(f).reduce((a, e) => a * (e + 1), 1)
      );
    }
    if ((m = t.match(/^a = (.+), b = (.+)\. Find (gcd|lcm)\(a, b\)\.$/))) {
      const a = fac(m[1]),
        b = fac(m[2]);
      if (!a || !b) return null;
      const r = {};
      for (const p of new Set([...Object.keys(a), ...Object.keys(b)])) {
        const e = m[3] === 'gcd' ? Math.min(a[p] || 0, b[p] || 0) : Math.max(a[p] || 0, b[p] || 0);
        if (e) r[p] = e;
      }
      const want = facStr(r);
      return uniq(
        q,
        o => {
          const f = fac(o);
          return f ? facStr(f) === want : null;
        },
        `(answer ${want})`
      );
    }
    return null;
  });

  // ---------- Matrix-style / Z_m solving ----------
  check('m135_mat', q => {
    const t = txt(q.prompt);
    let m;
    if ((m = t.match(/^Solve \[(\d+)\]\[x\] = \[(\d+)\] in ℤ(\d+)\.$/))) {
      const n = +m[3],
        s = [];
      for (let x = 0; x < n; x++) if (mod(+m[1] * x - +m[2], n) === 0) s.push(x);
      return uniq(
        q,
        o => {
          if (/^No solution/.test(o)) return s.length === 0;
          const v = nums(o);
          return v.length === s.length && v.every((x, i) => x === s[i]);
        },
        `(solutions ${s})`
      );
    }
    if ((m = t.match(/^True or false\?\[(\d+)\] has an inverse in ℤ(\d+)\.$/)))
      return tf(q, modinv(+m[1], +m[2]) !== null);
    if ((m = t.match(/^How many classes \[x\] in ℤ(\d+) satisfy \[(\d+)\]\[x\] = \[(\d+)\]\?$/))) {
      let c = 0;
      for (let x = 0; x < +m[1]; x++) if (mod(+m[2] * x - +m[3], +m[1]) === 0) c++;
      return uniqInt(q, c);
    }
    if ((m = t.match(/^How many classes in ℤ(\d+) have a multiplicative inverse\?$/))) {
      let c = 0;
      for (let x = 0; x < +m[1]; x++) if (modinv(x, +m[1]) !== null) c++;
      return uniqInt(q, c);
    }
    return null;
  });

  // ---------- Sets and logic: finite and arithmetic-progression statements ----------
  const elems = s =>
    s
      .split(',')
      .map(x => x.trim())
      .filter(x => x !== '');
  // "{ak + b : k ∈ ℤ}" as [a, b]
  const prog = s => {
    const m = unminus(s).match(/^\{(\d*)k(?: ([+-]) (\d+))? : k ∈ ℤ\}$/);
    return m ? [m[1] === '' ? 1 : +m[1], m[2] ? (m[2] === '-' ? -m[3] : +m[3]) : 0] : null;
  };
  checkTF('m135_setlogic', q => {
    const t = txt(q.prompt).replace(/^True or false\?/, '');
    let m;
    if ((m = t.match(/^\{x ∈ ℤ : (\d+) \| x\} ⊆ \{x ∈ ℤ : (\d+) \| x\}$/))) return tf(q, +m[1] % +m[2] === 0);
    if ((m = t.match(/^(\{[^:}]*: k ∈ ℤ\}) ⊆ (\{[^:}]*: k ∈ ℤ\})$/))) {
      const A = prog(m[1]),
        B = prog(m[2]);
      if (!A || !B) return null;
      let ok = true;
      for (let k = -60; k <= 60; k++) if (mod(A[0] * k + A[1] - B[1], B[0]) !== 0) ok = false;
      return tf(q, ok);
    }
    if ((m = t.match(/^([−-]?\d+) ∈ (\{[^:}]*: k ∈ ℤ\})$/))) {
      const B = prog(m[2]);
      return B ? tf(q, mod(+unminus(m[1]) - B[1], B[0]) === 0) : null;
    }
    if ((m = t.match(/^\|A\| = (\d+), \|B\| = (\d+) and \|A ∩ B\| = (\d+)\. What is \|A ∪ B\|\?$/))) return null;
    if ((m = t.match(/^Let S = \{([^}]*)\} and T = \{([^}]*)\}\. \((\w+), (\w+)\) ∈ S × T$/)))
      return tf(q, elems(m[1]).includes(m[3]) && elems(m[2]).includes(m[4]));
    if ((m = t.match(/^Let S = \{([^}]*)\}\. \|𝒫\(S\)\| = (\d+)$/)))
      return tf(q, Math.pow(2, elems(m[1]).length) === +m[2]);
    if ((m = t.match(/^Let S = \{([^}]*)\}\. (.+) ∈ 𝒫\(S\)$/))) {
      const S = elems(m[1]);
      if (m[2] === 'S') return tf(q, true);
      if (m[2] === '∅') return tf(q, true);
      const b = m[2].match(/^\{([^{}]*)\}$/);
      if (!b) return tf(q, false); // a bare number is an element of S, not a subset of S
      return tf(
        q,
        elems(b[1]).every(x => S.includes(x))
      );
    }
    if ((m = t.match(/^Let S = \{([^}]*)\}\. \{\{(\w+)\}\} ⊆ 𝒫\(S\)$/))) return tf(q, elems(m[1]).includes(m[2]));
    return null;
  });

  // ---------- Quantifier-free facts about divisibility and gcd ----------
  checkTF('m135_div', q => {
    const t = txt(q.prompt).replace(/^True or false\?/, '');
    const m = unminus(t).match(/^(-?\d+) \| (-?\d+)$/);
    if (m) return tf(q, +m[1] === 0 ? +m[2] === 0 : +m[2] % +m[1] === 0);
    return null;
  });

  // ---------- Common mistakes (numeric true/false) ----------
  check('m135_trap', q => {
    const t = unminus(txt(q.prompt).replace(/^True or false\?/, ''));
    let m;
    const cnt = (a, b, n) => {
      let c = 0;
      for (let x = 0; x < n; x++) if (mod(a * x - b, n) === 0) c++;
      return c;
    };
    if ((m = t.match(/^In ℤ(\d+), \[(-?\d+)\]\[x\] = \[(-?\d+)\] has (?:exactly )?(\d+) solutions?\.$/)))
      return tf(q, cnt(+m[2], +m[3], +m[1]) === +m[4]);
    if ((m = t.match(/^In ℤ(\d+), the equation \[(\d+)\]\[x\] = \[(\d+)\] has exactly (\d+) solutions?\.$/)))
      return tf(q, cnt(+m[2], +m[3], +m[1]) === +m[4]);
    if ((m = t.match(/^In ℤ(\d+), \[(\d+)\]\^-1 = \[(\d+)(?:\^(\d+))?\]\.$/))) {
      const n = +m[1],
        c = m[4] ? powmod(+m[3], +m[4], n) : +m[3];
      return tf(q, modinv(+m[2], n) === mod(c, n));
    }
    if ((m = t.match(/^In ℤ(\d+), \[a\]\^-1 = \[a\^(\d+)\] for every non-zero \[a\]\.$/))) {
      const n = +m[1];
      let ok = true;
      for (let a = 1; a < n; a++) if (modinv(a, n) !== powmod(a, +m[2], n)) ok = false;
      return tf(q, ok);
    }
    if (
      (m = t.match(/^CRT applies directly to n ≡ (\d+) \(mod (\d+)\), n ≡ (\d+) \(mod (\d+)\)\.$/)) ||
      (m = t.match(
        /^The Chinese Remainder Theorem applies to the system n ≡ (\d+) \(mod (\d+)\), n ≡ (\d+) \(mod (\d+)\)\.$/
      ))
    )
      return tf(q, gcd(+m[2], +m[4]) === 1);
    if ((m = t.match(/^To compute (\d+)\^(\d+) mod (\d+), reduce the exponent mod \3\.$/))) return tf(q, false); // the exponent reduces mod p−1
    if ((m = t.match(/^\[(\d+)\] \+ \[(\d+)\] = \[(\d+)\] in ℤ(\d+)\.$/)))
      return tf(q, mod(+m[1] + +m[2] - +m[3], +m[4]) === 0);
    if ((m = t.match(/^\[(-?\d+)\] = \[(-?\d+)\] in ℤ(\d+)\.$/))) return tf(q, mod(+m[1] - +m[2], +m[3]) === 0);
    if ((m = t.match(/^By (?:Fermat's Little Theorem|FℓT), (\d+)\^(\d+) ≡ (\d+) \(mod (\d+)\)\.$/))) {
      const [a, e, c, p] = [+m[1], +m[2], +m[3], +m[4]];
      return tf(q, isPrime(p) && a % p !== 0 && e % (p - 1) === 0 && mod(c, p) === 1);
    }
    if ((m = t.match(/^x\^(\d+) ≡ x(?:\^(\d+))? \(mod (\d+)\) for every integer x\.$/))) {
      const p = +m[3];
      let ok = true;
      for (let x = 0; x < p; x++) if (powmod(x, +m[1], p) !== powmod(x, m[2] ? +m[2] : 1, p)) ok = false;
      return tf(q, ok);
    }
    if ((m = t.match(/^For all integers x and y: if (\d+)x ≡ (\d+)y \(mod (\d+)\), then x ≡ y \(mod \3\)\.$/))) {
      if (m[1] !== m[2]) return null;
      return tf(q, gcd(+m[1], +m[3]) === 1);
    }
    if ((m = t.match(/^In ℤ(\d+), if \[(\d+)\]\[x\] = \[(\d+)\], then \[x\] = \[(\d+)\]\.$/))) {
      const n = +m[1];
      let ok = true;
      for (let x = 0; x < n; x++) if (mod(+m[2] * x - +m[3], n) === 0 && mod(x - +m[4], n) !== 0) ok = false;
      return tf(q, ok);
    }
    if ((m = t.match(/^\[(\d+)\] has a multiplicative inverse in ℤ(\d+)\.$/)))
      return tf(q, modinv(+m[1], +m[2]) !== null);
    if ((m = t.match(/^Every non-zero element of ℤ(\d+) has a multiplicative inverse\.$/))) {
      let ok = true;
      for (let x = 1; x < +m[1]; x++) if (modinv(x, +m[1]) === null) ok = false;
      return tf(q, ok);
    }
    if (
      (m = t.match(
        /^The system n ≡ (\d+) \(mod (\d+)\), n ≡ (\d+) \(mod (\d+)\) has exactly one solution modulo (\d+)\.$/
      ))
    ) {
      // unique solution class exists only for coprime moduli, and then it is a class modulo the lcm
      return tf(q, gcd(+m[2], +m[4]) === 1 && +m[5] === +m[2] * +m[4]);
    }
    if ((m = t.match(/^The solution to n ≡ (\d+) \(mod (\d+)\), n ≡ (\d+) \(mod (\d+)\) is unique mod (\d+)\.$/)))
      return tf(q, +m[5] === lcm(+m[2], +m[4]) && gcd(+m[2], +m[4]) === 1);
    if (
      (m = t.match(
        /^n ≡ (\d+) \(mod (\d+)\) is equivalent to the pair n ≡ (\d+) \(mod (\d+)\), n ≡ (\d+) \(mod (\d+)\)\.$/
      ))
    ) {
      let ok = true;
      for (let n = 0; n < +m[2] * +m[4] * +m[6]; n++)
        if ((mod(n - +m[1], +m[2]) === 0) !== (mod(n - +m[3], +m[4]) === 0 && mod(n - +m[5], +m[6]) === 0)) ok = false;
      return tf(q, ok);
    }
    if (/^ℤm has exactly m elements\.$/.test(t)) return tf(q, true);
    if (/^When \[a\]\^-1 exists in ℤm, it's unique\.$/.test(t)) return tf(q, true);
    if (/^If p is prime, then a\^p ≡ a \(mod p\) for every integer a\.$/.test(t)) return tf(q, true);
    if (/^If p is prime, then a\^p-1 ≡ 1 \(mod p\) for every integer a\.$/.test(t)) return tf(q, false); // fails when p | a
    return null;
  });

  // ---------- Negations and implications (symbolic text rules) ----------
  const REL = { '≤': '>', '≥': '<', '<': '≥', '>': '≤', '=': '≠', '≠': '=', '≡': '≢', '≢': '≡' };
  const negAtom = b => {
    b = b.trim();
    if (/ \| /.test(b)) return b.replace(' | ', ' ∤ ');
    if (/ ∤ /.test(b)) return b.replace(' ∤ ', ' | ');
    const flip = [
      [/ is not (\w+)$/, ' is $1'],
      [/ is even$/, ' is odd'],
      [/ is odd$/, ' is even'],
      [/ is rational$/, ' is irrational'],
      [/ is irrational$/, ' is rational'],
      [/ is (prime|composite|a square)$/, ' is not $1']
    ];
    for (const [re, to] of flip) if (re.test(b)) return b.replace(re, to);
    const rels = b.match(/[≤≥<>=≠≡≢]/g);
    if (rels && rels.length === 1) return b.replace(rels[0], REL[rels[0]]);
    return null;
  };
  const negProp = b => {
    for (const [w, v] of [
      [' and ', ' or '],
      [' or ', ' and ']
    ]) {
      if (b.includes(w)) {
        const ps = b.split(w).map(negAtom);
        return ps.includes(null) ? null : ps.join(v);
      }
    }
    return negAtom(b);
  };
  const flipQ = s => s.replace(/[∀∃]/g, c => (c === '∀' ? '∃' : '∀'));
  const negStatement = s => {
    s = s.replace(/\.$/, '');
    const li = Math.max(s.lastIndexOf('∀'), s.lastIndexOf('∃'));
    let pre = '',
      body = s;
    if (li >= 0) {
      const c = s.indexOf(', ', li);
      if (c < 0) return null;
      pre = s.slice(0, c + 2);
      body = s.slice(c + 2);
    }
    const im = body.match(/^[Ii]f (.+?), then (.+)$/);
    let nb;
    if (im) {
      const nc = negProp(im[2]);
      nb = nc === null ? null : im[1] + ' and ' + nc;
    } else nb = negProp(body);
    return nb === null ? null : flipQ(pre) + nb;
  };
  check('m135_neg', q => {
    const t = txt(q.prompt);
    const m = t.match(/^(?:Negate(?: the limit definition| "[^"]*")?: |Which statement is the negation of)(.+)$/);
    if (!m) return null;
    const want = negStatement(m[1].trim());
    if (want === null) return null;
    return uniq(q, o => o.replace(/\.$/, '') === want, `(negation: ${want})`);
  });
  check('m135_impl', q => {
    const t = txt(q.prompt);
    const m = t.match(
      /(?:sentence S|Statement): If (.+?), then (.+?)\. (?:What is the (hypothesis|conclusion) of S\?|Which is the (contrapositive|negation|converse)(?: of S(?: \([^)]*\))?)?\?)$/
    );
    if (!m) return null;
    const [H, C] = [m[1], m[2]];
    const norm = s => s.replace(/,? and /g, ' and ').replace(/\.$/, '');
    if (m[3] === 'hypothesis') return uniq(q, o => o === H);
    if (m[3] === 'conclusion') return uniq(q, o => (o === C || o === 'then ' + C ? o === C : false));
    const nC = negProp(C),
      nH = negProp(H);
    let want;
    if (m[4] === 'contrapositive') want = nC === null || nH === null ? null : `If ${nC}, then ${nH}.`;
    else if (m[4] === 'negation') want = nC === null ? null : `${H} and ${nC}.`;
    else want = `If ${C}, then ${H}.`;
    if (want === null) return null;
    return uniq(q, o => norm(o) === norm(want), `(expected: ${want})`);
  });

  // Modular inverses (zm world, topic 'inv'). Three numeric forms are checked; proof-structure parts are skipped.
  check('m135_inv', q => {
    const t = strip(q.prompt);
    let m;
    // "Find [a]^−1 in ℤm."  → the marked class x must satisfy a·x ≡ 1 (mod m), and no other option may too
    if ((m = t.match(/Find \[(\d+)\]\^[−-]1 in ℤ(\d+)/))) {
      const a = +m[1],
        n = +m[2],
        inv = modinv(a, n);
      if (inv === null) return `[${a}] has no inverse in ℤ${n}, so the question has no answer`;
      const x = mod(correctNum(q), n);
      if (x !== inv) return `marked [${x}], but ${a}·${x} ≡ ${mod(a * x, n)} (mod ${n}); the inverse is [${inv}]`;
      const also = options(q).filter(o => !o.correct && mod(o.value, n) === inv);
      return also.length ? `option ${also[0].text} is also the inverse` : true;
    }
    // "Use Fermat's Little Theorem to find [a]⁻¹ in ℤp, as a number from 0 to p−1."  → a^(p−2) mod p
    if ((m = t.match(/find \[(\d+)\]⁻¹ in ℤ(\d+), as a number from 0 to (\d+)/))) {
      const a = +m[1],
        p = +m[2];
      if (!isPrime(p)) return `ℤ${p}: Fermat's Little Theorem needs a prime modulus`;
      if (+m[3] !== p - 1) return `range says 0 to ${m[3]}, expected 0 to ${p - 1}`;
      const want = powmod(a, p - 2, p);
      return correctNum(q) === want || `marked ${correctNum(q)}, but ${a}^${p - 2} mod ${p} = ${want}`;
    }
    // "Does [a] have a multiplicative inverse in ℤm?"  → yes exactly when gcd(a, m) = 1
    if ((m = t.match(/Does \[(\d+)\] have a multiplicative inverse in ℤ(\d+)\?/))) {
      const g = gcd(+m[1], +m[2]),
        want = g === 1 ? 'Yes' : 'No';
      return correctText(q) === want || `marked ${correctText(q)}, but gcd(${m[1]}, ${m[2]}) = ${g}`;
    }
    return null; // another form of this topic: not checked here
  });
})();
