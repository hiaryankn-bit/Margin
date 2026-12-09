// ===== Written problems and "On your test" notes for MATH 137 (course id 'm137') =====
// Owner: the MATH 137 squad.
// Add written problems with WBANK.<cid>.push(() => ({ q, pts, ref })) and notes with
// LXA('<cid>_<nodeId>', { exam: [...] }). Loads after features/written (WBANK) and lessons/lxexam (LXA).
// Every template returns { q, pts, ref, ch }: ch is the world id and is the same on every draw (written practice
// samples it once). Every number in a reference answer is computed here from the drawn parameters.
(() => {
  // ---------- local formatting helpers ----------
  const num = n => minus(String(n));
  // " + 3" / " − 3" for a constant after the first term; '' for 0
  const cst = n => (n === 0 ? '' : n < 0 ? ` − ${-n}` : ` + ${n}`);
  // first term k·v and later terms ± k·v, hiding a coefficient of 1
  const t1 = (k, v) => (k < 0 ? '−' : '') + (Math.abs(k) === 1 && v ? '' : Math.abs(k)) + v;
  const tn = (k, v) => (k === 0 ? '' : (k < 0 ? ' − ' : ' + ') + (Math.abs(k) === 1 && v ? '' : Math.abs(k)) + v);
  const fq = (n, d) => frac2(n, d);
  // x − c with the sign folded in: x − 3, x + 2, x
  const xm = c => `x${cst(-c)}`;
  const d4 = x => sig(x, 4);
  const d6 = x => sig(x, 6);
  const tenk = k => `10<sup>−${k}</sup>`;
  const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
  const pt = (x, y) => `(${num(x)}, ${num(y)})`;
  // y = m x + b from slope mn/md through (x0, y0), with exact fractions
  const tline = (mn, md, x0, y0) => {
    if (mn === 0) return `y = ${num(y0)}`;
    const bn = y0 * md - mn * x0,
      ms = fq(mn, md),
      mt = ms === '1' ? '' : ms === '−1' ? '−' : ms.includes('/') ? `(${ms})` : ms;
    return `y = ${mt}x${bn === 0 ? '' : bn * md > 0 ? ' + ' + fq(Math.abs(bn), Math.abs(md)) : ' − ' + fq(Math.abs(bn), Math.abs(md))}`;
  };
  const B = WBANK.m137;

  // 1. Taylor's Theorem: bound the error of a Taylor polynomial on an interval
  B.push(() => {
    const v = pick(['exp', 'sin', 'sqrt', 'ln']);
    if (v === 'exp') {
      const b = pick([0.1, 0.2, 0.3, 0.5]),
        T = 1 + b + (b * b) / 2;
      return {
        q: `Let T₂ be the second-degree Taylor polynomial of f(x) = eˣ centred at a = 0. (a) Find T₂(x). (b) Use Taylor’s Theorem to find an upper bound for |eˣ − T₂(x)| that holds for every x in [0, ${b}]. (c) Use T₂ to estimate e<sup>${b}</sup>.`,
        pts: 6,
        ch: 'taylor',
        ref: `(a) T₂(x) = 1 + x + x²/2. (b) f is differentiable any number of times on ℝ, so by Taylor’s Theorem eˣ − T₂(x) = e<sup>c</sup>x³/3! for some c between 0 and x. For 0 ≤ x ≤ ${b}: 0 &lt; e<sup>c</sup> ≤ e<sup>${b}</sup> &lt; e &lt; 3 and 0 ≤ x³ ≤ ${b}³, so |eˣ − T₂(x)| ≤ 3(${b})³/6 = ${sig((b * b * b) / 2, 3)}. (c) e<sup>${b}</sup> ≈ T₂(${b}) = ${d6(T)}. (Check: e<sup>${b}</sup> = ${d6(Math.exp(b))}, actual error ${sig(Math.exp(b) - T, 3)}, inside the bound.)`
      };
    }
    if (v === 'sin') {
      const b = pick([0.2, 0.5, 1]),
        T = b - (b * b * b) / 6;
      return {
        q: `Let T₃ be the third-degree Taylor polynomial of f(x) = sin x centred at a = 0. (a) Find T₃(x). (b) Use Taylor’s Theorem with n = 3 to bound |sin x − T₃(x)| for |x| ≤ ${b}. (c) Estimate sin(${b}) and state how accurate your estimate is.`,
        pts: 6,
        ch: 'taylor',
        ref: `(a) f(0) = 0, f′(0) = 1, f″(0) = 0, f‴(0) = −1, so T₃(x) = x − x³/6. (b) By Taylor’s Theorem, sin x − T₃(x) = f⁽⁴⁾(c)x⁴/4! for some c between 0 and x, and f⁽⁴⁾(c) = sin c, so |f⁽⁴⁾(c)| ≤ 1. For |x| ≤ ${b}: |sin x − T₃(x)| ≤ (${b})⁴/24 = ${sig(b ** 4 / 24, 3)}. (Since the x⁴ coefficient is 0, T₃ = T₄ and the sharper bound (${b})⁵/120 = ${sig(b ** 5 / 120, 3)} also earns full marks.) (c) sin(${b}) ≈ ${d6(T)}, within ${sig(b ** 4 / 24, 3)}. (Check: sin(${b}) = ${d6(Math.sin(b))}.)`
      };
    }
    if (v === 'sqrt') {
      const b = pick([0.1, 0.2, 0.25, 0.5]),
        T = 1 + b / 2 - (b * b) / 8;
      return {
        q: `Let f(x) = √(1 + x). (a) Find the second-degree Taylor polynomial T₂(x) of f centred at a = 0. (b) Use Taylor’s Theorem to find an upper bound for |f(x) − T₂(x)| on 0 ≤ x ≤ ${b}. (c) Use T₂ to estimate √${1 + b}.`,
        pts: 6,
        ch: 'taylor',
        ref: `(a) f′ = ½(1 + x)<sup>−1/2</sup>, f″ = −¼(1 + x)<sup>−3/2</sup>, so f(0) = 1, f′(0) = ½, f″(0) = −¼ and T₂(x) = 1 + x/2 − x²/8. (b) f‴(x) = (3/8)(1 + x)<sup>−5/2</sup>. f is three times differentiable on (−1, ∞), so f(x) − T₂(x) = f‴(c)x³/3! for some c between 0 and x. For 0 ≤ c ≤ x ≤ ${b}, (1 + c)<sup>−5/2</sup> ≤ 1, so |f(x) − T₂(x)| ≤ (3/8)(${b})³/6 = (${b})³/16 = ${sig(b ** 3 / 16, 3)}. (c) √${1 + b} ≈ T₂(${b}) = ${d6(T)}. (Check: √${1 + b} = ${d6(Math.sqrt(1 + b))}.)`
      };
    }
    const h = pick([0.1, 0.2, 0.3]),
      x = 1 + h,
      T = h - (h * h) / 2 + (h * h * h) / 3;
    return {
      q: `Let f(x) = ln x. (a) Find the third-degree Taylor polynomial T₃(x) of f centred at a = 1. (b) Use Taylor’s Theorem to find an upper bound for |ln x − T₃(x)| on 1 ≤ x ≤ ${x}. (c) Use T₃ to estimate ln ${x}.`,
      pts: 6,
      ch: 'taylor',
      ref: `(a) f′ = 1/x, f″ = −1/x², f‴ = 2/x³, so f(1) = 0, f′(1) = 1, f″(1) = −1, f‴(1) = 2 and T₃(x) = (x − 1) − (x − 1)²/2 + (x − 1)³/3. (b) f⁽⁴⁾(x) = −6/x⁴. f is four times differentiable on (0, ∞), so ln x − T₃(x) = f⁽⁴⁾(c)(x − 1)⁴/4! for some c between 1 and x. For c ≥ 1, |f⁽⁴⁾(c)| = 6/c⁴ ≤ 6, so |ln x − T₃(x)| ≤ 6(${h})⁴/24 = (${h})⁴/4 = ${sig(h ** 4 / 4, 3)}. (c) ln ${x} ≈ T₃(${x}) = ${d6(T)}. (Check: ln ${x} = ${d6(Math.log(x))}.)`
    };
  });

  // 2. Taylor's Theorem: how many terms for a given accuracy
  B.push(() => {
    const v = pick(['exp', 'sin', 'cos']),
      b = pick([0.5, 1, 2]),
      k = R(3, 6),
      tol = 10 ** -k;
    const M = v === 'exp' ? (b <= 1 ? 3 : 9) : 1;
    const bound = n => (M * b ** (n + 1)) / fact(n + 1);
    let n = 1;
    while (bound(n) >= tol) n++;
    let T = 0;
    for (let j = 0; j <= n; j++) {
      if (v === 'exp') T += b ** j / fact(j);
      else if (v === 'sin' && j % 2) T += ((j % 4 === 1 ? 1 : -1) * b ** j) / fact(j);
      else if (v === 'cos' && j % 2 === 0) T += ((j % 4 === 0 ? 1 : -1) * b ** j) / fact(j);
    }
    const name = v === 'exp' ? 'eˣ' : v === 'sin' ? 'sin x' : 'cos x',
      at = v === 'exp' ? `e<sup>${b}</sup>` : `${v}(${b})`,
      truth = v === 'exp' ? Math.exp(b) : v === 'sin' ? Math.sin(b) : Math.cos(b);
    const Mtxt =
      v === 'exp'
        ? `every derivative of eˣ is eˣ, and for c between 0 and ${b}, e<sup>c</sup> ≤ e<sup>${b}</sup> &lt; ${M}`
        : `every derivative of ${name} is ±sin or ±cos, so |f⁽ⁿ⁺¹⁾(c)| ≤ 1`;
    return {
      q: `Let T<sub>n</sub> be the nth-degree Taylor polynomial of f(x) = ${name} centred at 0. Use Taylor’s Theorem to find a value of n that guarantees |${at} − T<sub>n</sub>(${b})| &lt; ${tenk(k)}. Justify your bound.`,
      pts: 6,
      ch: 'taylor',
      ref: `f is differentiable any number of times, so by Taylor’s Theorem ${at} − T<sub>n</sub>(${b}) = f⁽ⁿ⁺¹⁾(c)(${b})<sup>n+1</sup>/(n + 1)! for some c between 0 and ${b}. Here ${Mtxt}, so the error is at most ${M}·(${b})<sup>n+1</sup>/(n + 1)!. n = ${n - 1}: bound ${sig(bound(n - 1), 3)}, not below ${tenk(k)}. n = ${n}: bound ${sig(bound(n), 3)} &lt; ${tenk(k)}. So n = ${n} works (the smallest n this bound certifies; any larger n also works). T<sub>${n}</sub>(${b}) = ${sig(T, 8)}, true value ${sig(truth, 8)}.${v === 'exp' ? '' : ' (A student who notes that T<sub>n</sub> = T<sub>n+1</sub> for this function and uses the next remainder may justify a smaller n; accept it if argued.)'}`
    };
  });

  // 3. L'Hôpital: 1^∞, 0·∞ and ∞ − ∞
  B.push(() => {
    const a = R(2, 5),
      b = R(2, 5),
      p = R(1, 3),
      c = R(2, 6);
    const A = pick([
      {
        q: `${LIM('x', '0⁺')} (1 + ${a}x)<sup>${b}/x</sup>`,
        r: `Form 1<sup>∞</sup>. Let y = (1 + ${a}x)<sup>${b}/x</sup>, so ln y = ${b}ln(1 + ${a}x)/x, form 0/0. Both are differentiable near 0 and the denominator’s derivative is 1 ≠ 0, so by L’Hôpital lim ln y = lim ${b}·${a}/(1 + ${a}x) = ${a * b}. eˣ is continuous, so the limit is e<sup>${a * b}</sup>.`
      },
      {
        q: `${LIM('x', '∞')} (1 + ${a}/x)<sup>${b}x</sup>`,
        r: `Form 1<sup>∞</sup>. ln y = ${b}x ln(1 + ${a}/x) = ${b}ln(1 + ${a}/x)/(1/x), form 0/0. L’Hôpital: [${b}·(−${a}/x²)/(1 + ${a}/x)]/(−1/x²) = ${a * b}/(1 + ${a}/x) → ${a * b}. eˣ is continuous, so the limit is e<sup>${a * b}</sup>.`
      }
    ]);
    const Bf = pick([
      {
        q: `${LIM('x', '0⁺')} x${p > 1 ? `<sup>${p}</sup>` : ''} ln x`,
        r: `Form 0·(−∞). Rewrite as ln x / x<sup>−${p}</sup>, form −∞/∞. L’Hôpital: (1/x)/(−${p === 1 ? '' : p}x<sup>−${p + 1}</sup>) = −x${p === 1 ? '' : `<sup>${p}</sup>/${p}`} → 0. The limit is 0.`
      },
      {
        q: `${LIM('x', '∞')} x sin(${c}/x)`,
        r: `Form ∞·0. Rewrite as sin(${c}/x)/(1/x), form 0/0. L’Hôpital: [cos(${c}/x)(−${c}/x²)]/(−1/x²) = ${c}cos(${c}/x) → ${c}cos 0 = ${c}. The limit is ${c}.`
      }
    ]);
    const C = pick([
      {
        q: `${LIM('x', '0')} (1/x − ${a}/(e<sup>${a}x</sup> − 1))`,
        r: `Form ∞ − ∞. Combine: (e<sup>${a}x</sup> − 1 − ${a}x)/(x(e<sup>${a}x</sup> − 1)), form 0/0. L’Hôpital: (${a}e<sup>${a}x</sup> − ${a})/(e<sup>${a}x</sup> − 1 + ${a}xe<sup>${a}x</sup>), still 0/0. Again: ${a * a}e<sup>${a}x</sup>/(${2 * a}e<sup>${a}x</sup> + ${a * a}xe<sup>${a}x</sup>) → ${a * a}/${2 * a} = ${fq(a, 2)}. The limit is ${fq(a, 2)}.`
      },
      {
        q: `${LIM('x', '1')} (${c}x/(x − 1) − ${c}/ln x)`,
        r: `Form ∞ − ∞ (from either side). Combine: ${c}(x ln x − x + 1)/((x − 1)ln x), form 0/0. L’Hôpital: ${c}·ln x/(ln x + 1 − 1/x), still 0/0. Again: ${c}(1/x)/(1/x + 1/x²) → ${c}·1/2 = ${fq(c, 2)}. The limit is ${fq(c, 2)}.`
      }
    ]);
    return {
      q: `Evaluate each limit. Name the indeterminate form and check it before each use of L’Hôpital’s Rule. (a) ${A.q} (b) ${Bf.q} (c) ${C.q}`,
      pts: 8,
      ch: 'taylor',
      ref: `(a) ${A.r} (b) ${Bf.r} (c) ${C.r}`
    };
  });

  // 4. Related rates: ladder, cone or shadow
  B.push(() => {
    const v = pick(['ladder', 'cone', 'shadow']);
    if (v === 'ladder') {
      const [L, d, y] = pick([
          [5, 3, 4],
          [5, 4, 3],
          [10, 6, 8],
          [10, 8, 6],
          [13, 5, 12],
          [13, 12, 5],
          [15, 9, 12],
          [17, 8, 15],
          [17, 15, 8],
          [25, 7, 24]
        ]),
        s = R(1, 4);
      return {
        q: `A ${L} m ladder leans against a vertical wall. The bottom slides away from the wall at ${s} m/s. When the bottom is ${d} m from the wall, (a) how fast is the top sliding down the wall, and (b) how fast is the angle between the ladder and the ground changing?`,
        pts: 6,
        ch: 'approx',
        ref: `Let x = distance from wall to bottom, y = height of top, θ = angle with the ground. x² + y² = ${L * L}; d/dt: 2x x′ + 2y y′ = 0. At x = ${d}: y = √(${L * L} − ${d * d}) = ${y}, x′ = ${s}. (a) y′ = −x x′/y = −${d}·${s}/${y} = −${fq(d * s, y)} m/s ≈ −${d4((d * s) / y)} m/s, so the top slides down at ${fq(d * s, y)} m/s. (b) x = ${L}cos θ, so x′ = −${L}sin θ θ′ with sin θ = ${y}/${L}: θ′ = −x′/(${L}sin θ) = −${s}/${y}${fq(s, y) === s + '/' + y ? '' : ' = −' + fq(s, y)} rad/s ≈ −${d4(s / y)} rad/s (the angle decreases).`
      };
    }
    if (v === 'cone') {
      const H = pick([6, 8, 10, 12]),
        Rr = pick([2, 3, 4, 5]),
        Q = R(1, 5),
        h = R(2, H - 2);
      const n = Q * H * H,
        d = Rr * Rr * h * h,
        g = gcd(n, d),
        hn = n / g,
        hd = d / g;
      const hx = hd === 1 ? `${hn}/π` : `${hn}/(${hd}π)`;
      const rn = Rr * hn,
        rd = H * hd,
        rg = gcd(rn, rd);
      const rx = rd / rg === 1 ? `${rn / rg}/π` : `${rn / rg}/(${rd / rg}π)`;
      return {
        q: `Water flows at ${Q} m³/min into a tank shaped like an inverted cone (vertex down) with height ${H} m and top radius ${Rr} m. When the water is ${h} m deep, how fast is (a) the water level rising and (b) the radius of the water surface increasing?`,
        pts: 6,
        ch: 'approx',
        ref: `By similar triangles r/h = ${Rr}/${H}, so r = (${fq(Rr, H)})h and V = (1/3)πr²h = (${fq(Rr * Rr, 3 * H * H)})πh³. dV/dt = (${fq(Rr * Rr, H * H)})πh² dh/dt. With dV/dt = ${Q}, h = ${h}: (a) dh/dt = ${Q}·${H * H}/(${Rr * Rr}π·${h * h}) = ${hx} m/min ≈ ${d4(n / d / Math.PI)} m/min. (b) dr/dt = (${fq(Rr, H)})·dh/dt = ${rx} m/min ≈ ${d4((Rr * n) / (H * d * Math.PI))} m/min.`
      };
    }
    const P = R(4, 8),
      p = pick([1.5, 1.6, 1.8, 2]),
      s = pick([1, 1.2, 1.5, 2]),
      x = R(3, 12);
    return {
      q: `A street light is ${P} m above the ground. A person ${p} m tall walks straight away from the pole at ${s} m/s. When the person is ${x} m from the pole, (a) how fast is their shadow lengthening, and (b) how fast is the tip of the shadow moving?`,
      pts: 5,
      ch: 'approx',
      ref: `Let x = distance from pole to person, ℓ = shadow length. Similar triangles: ℓ/${p} = (x + ℓ)/${P}, so ${P}ℓ = ${p}x + ${p}ℓ and ℓ = ${p}x/${sig(P - p, 3)}. (a) dℓ/dt = (${p}/${sig(P - p, 3)})·${s} ≈ ${d4((p * s) / (P - p))} m/s. (b) The tip is at x + ℓ = ${P}x/${sig(P - p, 3)}, so it moves at (${P}/${sig(P - p, 3)})·${s} ≈ ${d4((P * s) / (P - p))} m/s. Both rates are constant, so the ${x} m is not needed.`
    };
  });

  // 5. Implicit differentiation and a tangent line
  B.push(() => {
    const v = pick(['A', 'B', 'C']);
    let x0, y0, a, eqn, mn, md, c, work, chk;
    for (;;) {
      x0 = pick([-3, -2, -1, 1, 2, 3]);
      y0 = pick([-3, -2, -1, 1, 2, 3]);
      if (v === 'A') {
        a = R(1, 3);
        c = x0 * x0 + a * x0 * y0 + y0 * y0;
        mn = -(2 * x0 + a * y0);
        md = a * x0 + 2 * y0;
        eqn = `x² + ${t1(a, 'xy')} + y² = ${num(c)}`;
        chk = `the left side is ${num(c)}`;
        work = `2x + ${a === 1 ? '' : a}(y + xy′) + 2yy′ = 0, so y′ = −(2x + ${t1(a, 'y')})/(${t1(a, 'x')} + 2y)`;
      } else if (v === 'B') {
        a = R(1, 3);
        c = x0 * x0 * y0 + a * y0 ** 3;
        mn = -2 * x0 * y0;
        md = x0 * x0 + 3 * a * y0 * y0;
        eqn = `x²y + ${t1(a, 'y³')} = ${num(c)}`;
        chk = `the left side is ${num(c)}`;
        work = `2xy + x²y′ + ${3 * a}y²y′ = 0, so y′ = −2xy/(x² + ${3 * a}y²)`;
      } else {
        a = R(2, 6);
        c = x0 ** 3 + y0 ** 3 - a * x0 * y0;
        mn = a * y0 - 3 * x0 * x0;
        md = 3 * y0 * y0 - a * x0;
        eqn = `x³ + y³ = ${a}xy${cst(c)}`;
        chk = `both sides equal ${num(x0 ** 3 + y0 ** 3)}`;
        work = `3x² + 3y²y′ = ${a}(y + xy′), so y′ = (${a}y − 3x²)/(3y² − ${a}x)`;
      }
      if (md !== 0 && mn !== 0) break;
    }
    if (md < 0) ((mn = -mn), (md = -md));
    return {
      q: `Consider the curve ${eqn}. (a) Use implicit differentiation to find dy/dx. (b) Check that ${pt(x0, y0)} lies on the curve and find the equation of the tangent line there.`,
      pts: 5,
      ch: 'deriv',
      ref: `(a) Differentiate both sides with respect to x, treating y as a function of x: ${work}. (b) At ${pt(x0, y0)} ${chk}, so the point is on the curve. Slope y′ = ${fq(mn, md)}. Tangent: y${cst(-y0)} = (${fq(mn, md)})(x${cst(-x0)}), i.e. ${tline(mn, md, x0, y0)}.`
    };
  });

  // 6. Newton's method: two iterations and how it can fail
  B.push(() => {
    const v = pick(['sq', 'cube', 'cubic']);
    let f, fp, x0, fs, iter, root, fail;
    if (v === 'sq') {
      let N;
      do N = R(5, 99);
      while (Number.isInteger(Math.sqrt(N)));
      x0 = Math.round(Math.sqrt(N));
      f = x => x * x - N;
      fp = x => 2 * x;
      fs = `f(x) = x² − ${N}`;
      iter = `x<sub>n+1</sub> = x<sub>n</sub> − (x<sub>n</sub>² − ${N})/(2x<sub>n</sub>)`;
      root = Math.sqrt(N);
      fail = `(b) With x₀ = 0, f′(0) = 0: the tangent line y = −${N} is horizontal and never meets the x-axis, so x₁ cannot be computed (division by 0).`;
      return mk(
        `to approximate √${N}`,
        `(b) What goes wrong if you start at x₀ = 0? Give one other way Newton’s method can fail in general.`
      );
    }
    if (v === 'cube') {
      let N;
      do N = R(10, 200);
      while (Number.isInteger(Math.round(Math.cbrt(N))) && Math.round(Math.cbrt(N)) ** 3 === N);
      x0 = Math.round(Math.cbrt(N));
      f = x => x ** 3 - N;
      fp = x => 3 * x * x;
      fs = `f(x) = x³ − ${N}`;
      iter = `x<sub>n+1</sub> = x<sub>n</sub> − (x<sub>n</sub>³ − ${N})/(3x<sub>n</sub>²)`;
      root = Math.cbrt(N);
      fail = `(b) With x₀ = 0, f′(0) = 0: the tangent line is horizontal (y = −${N}), so x₁ cannot be computed (division by 0).`;
      return mk(
        `to approximate ∛${N}`,
        `(b) What goes wrong if you start at x₀ = 0? Give one other way Newton’s method can fail in general.`
      );
    }
    const p = R(1, 4),
      qq = R(3, 15),
      m = R(1, 3);
    f = x => x ** 3 + p * x - qq;
    fp = x => 3 * x * x + p;
    root = 2;
    for (let i = 0; i < 60; i++) root -= f(root) / fp(root);
    x0 = Math.max(1, Math.round(root));
    fs = `f(x) = x³ + ${t1(p, 'x')} − ${qq}`;
    iter = `x<sub>n+1</sub> = x<sub>n</sub> − (x<sub>n</sub>³ + ${t1(p, 'x<sub>n</sub>')} − ${qq})/(3x<sub>n</sub>² + ${p})`;
    fail = `(b) g′(x) = 3x² − ${3 * m * m}, so g′(${m}) = 0: the tangent at x₀ = ${m} is horizontal (y = g(${m}) = ${num(m ** 3 - 3 * m ** 3 + 1)}) and never meets the x-axis, so x₁ cannot be computed.`;
    return mk(
      `to approximate the real root of the equation`,
      `(b) Newton’s method for g(x) = x³ − ${3 * m * m}x + 1 started at x₀ = ${m} fails immediately. Explain why, and give one other way Newton’s method can fail.`
    );
    function mk(goal, partB) {
      const x1 = x0 - f(x0) / fp(x0),
        x2 = x1 - f(x1) / fp(x1);
      return {
        q: `(a) Use Newton’s method with ${fs} and x₀ = ${x0} ${goal}${v === 'cubic' ? ' f(x) = 0' : ''}. Compute x₁ and x₂, showing the iteration formula. ${partB}`,
        pts: 6,
        ch: 'approx',
        ref: `(a) f′(x) = ${v === 'sq' ? '2x' : v === 'cube' ? '3x²' : `3x² + ${p}`}, so ${iter}. x₁ = ${sig(x1, 8)}, x₂ = ${sig(x2, 8)} (the root is ${sig(root, 8)}). ${fail} Other failures: if f′(xₙ) is close to 0 the next iterate is thrown far away; the iterates can cycle or diverge; or they can converge to a different root from the one wanted. Newton’s method needs f differentiable near the root and f′(xₙ) ≠ 0.`
      };
    }
  });

  // 7. Recursive sequence by the Monotone Convergence Theorem
  B.push(() => {
    if (Math.random() < 0.5) {
      const p = R(1, 3),
        q = p + R(2, 5),
        k = p + q,
        m = p * q,
        a1 = p + 1,
        a2 = k - m / a1;
      return {
        q: `Let a₁ = ${a1} and a<sub>n+1</sub> = ${k} − ${m}/a<sub>n</sub> for n ≥ 1. (a) Prove that ${p} &lt; a<sub>n</sub> &lt; ${q} for all n. (b) Prove that the sequence is increasing. (c) Prove that it converges and find its limit.`,
        pts: 8,
        ch: 'seq',
        ref: `(a) Induction. a₁ = ${a1} is between ${p} and ${q}. Let g(x) = ${k} − ${m}/x; g′(x) = ${m}/x² &gt; 0, so g is increasing on (0, ∞), and g(${p}) = ${p}, g(${q}) = ${q}. If ${p} &lt; a<sub>n</sub> &lt; ${q}, then ${p} = g(${p}) &lt; g(a<sub>n</sub>) = a<sub>n+1</sub> &lt; g(${q}) = ${q}. (b) a<sub>n+1</sub> − a<sub>n</sub> = (${k}a<sub>n</sub> − ${m} − a<sub>n</sub>²)/a<sub>n</sub> = −(a<sub>n</sub> − ${p})(a<sub>n</sub> − ${q})/a<sub>n</sub> &gt; 0 by (a) (one factor positive, one negative, a<sub>n</sub> &gt; 0). (a₂ = ${fq(a2 * a1, a1)} &gt; a₁.) (c) Increasing and bounded above by ${q}, so it converges by the Monotone Convergence Theorem, to some L with ${a1} ≤ L ≤ ${q}. Taking limits (L ≠ 0): L = ${k} − ${m}/L, so L² − ${k}L + ${m} = 0, (L − ${p})(L − ${q}) = 0. Since L ≥ ${a1} &gt; ${p}, L = ${q}.`
      };
    }
    const k = R(2, 9);
    return {
      q: `Let a₁ = 1 and a<sub>n+1</sub> = √(${k}a<sub>n</sub>) for n ≥ 1. Prove that the sequence is increasing and bounded above, then find its limit. Name the theorem you use.`,
      pts: 8,
      ch: 'seq',
      ref: `Claim 0 &lt; a<sub>n</sub> &lt; ${k} for all n, by induction: a₁ = 1 &lt; ${k}; if 0 &lt; a<sub>n</sub> &lt; ${k} then 0 &lt; a<sub>n+1</sub> = √(${k}a<sub>n</sub>) &lt; √(${k}·${k}) = ${k}. Increasing: a<sub>n+1</sub> − a<sub>n</sub> = √a<sub>n</sub>(√${k} − √a<sub>n</sub>) &gt; 0 since 0 &lt; a<sub>n</sub> &lt; ${k}. (a₂ = √${k} ≈ ${d4(Math.sqrt(k))} &gt; 1.) Increasing and bounded above, so it converges by the Monotone Convergence Theorem to some L with 1 ≤ L ≤ ${k}. Taking limits (√ is continuous): L = √(${k}L), so L² = ${k}L, L = 0 or ${k}. Since L ≥ a₁ = 1, L = ${k}.`
    };
  });

  // 8. ε–N proof for a rational sequence
  B.push(() => {
    if (Math.random() < 0.5) {
      let a, b, c;
      do {
        a = R(1, 6);
        b = R(1, 9);
        c = R(1, 9);
      } while (b === a * c);
      const K = Math.abs(b - a * c);
      return {
        q: `Prove directly from the definition of the limit that lim<sub>n→∞</sub> ${fr(`${t1(a, 'n²')} + ${b}`, `n² + ${c}`)} = ${a}.`,
        pts: 6,
        ch: 'seq',
        ref: `Rough work: |(${t1(a, 'n²')} + ${b})/(n² + ${c}) − ${a}| = |${b} − ${a * c}|/(n² + ${c}) = ${K}/(n² + ${c}) &lt; ${K}/n² ≤ ${K}/n for n ≥ 1. Proof: Let ε &gt; 0 and choose N = ${K}/ε (N depends only on ε). If n &gt; N then |a<sub>n</sub> − ${a}| = ${K}/(n² + ${c}) &lt; ${K}/n &lt; ${K}/N = ε. Hence the limit is ${a}. (N = √(${K}/ε) also works.)`
      };
    }
    const a = R(1, 6),
      b = R(1, 9),
      c = R(1, 9);
    return {
      q: `Prove directly from the definition of the limit that lim<sub>n→∞</sub> ${fr(`${t1(a, 'n')} + ${b}`, `n² + ${c}`)} = 0.`,
      pts: 6,
      ch: 'seq',
      ref: `Rough work: for n ≥ 1, |a<sub>n</sub> − 0| = (${t1(a, 'n')} + ${b})/(n² + ${c}) &lt; (${a}n + ${b}n)/n² = ${a + b}/n. Proof: Let ε &gt; 0 and choose N = ${a + b}/ε (or any N ≥ 1 with N ≥ ${a + b}/ε). If n &gt; N then |a<sub>n</sub> − 0| &lt; ${a + b}/n &lt; ${a + b}/N = ε. Hence the limit is 0.`
    };
  });

  // 9. ε–δ proofs: a linear and a quadratic limit
  B.push(() => {
    const m = pick([-7, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7]),
      b = R(-9, 9),
      a = R(-4, 5),
      L1 = m * a + b;
    const p = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]),
      r = R(-6, 6),
      c = pick([-3, -2, -1, 1, 2, 3, 4]),
      L2 = c * c + p * c + r,
      Bd = 1 + Math.abs(2 * c + p);
    return {
      q: `Use the ε–δ definition to prove: (a) lim<sub>x→${num(a)}</sub> (${t1(m, 'x')}${cst(b)}) = ${num(L1)}; (b) lim<sub>x→${num(c)}</sub> (x²${tn(p, 'x')}${cst(r)}) = ${num(L2)}.`,
      pts: 8,
      ch: 'lim',
      ref: `(a) Let ε &gt; 0 and take δ = ε/${Math.abs(m)}. If 0 &lt; |${xm(a)}| &lt; δ then |(${t1(m, 'x')}${cst(b)})${cst(-L1)}| = ${Math.abs(m)}|${xm(a)}| &lt; ${Math.abs(m)}δ = ε. (b) |x²${tn(p, 'x')}${cst(r)}${cst(-L2)}| = |${xm(c)}|·|${xm(-(c + p))}|. Restrict δ ≤ 1: if |${xm(c)}| &lt; 1 then |${xm(-(c + p))}| ≤ |${xm(c)}| + |${num(2 * c + p)}| &lt; ${Bd}. Let ε &gt; 0 and take δ = min(1, ε/${Bd}). If 0 &lt; |${xm(c)}| &lt; δ then |f(x)${cst(-L2)}| &lt; ${Bd}|${xm(c)}| &lt; ${Bd}·ε/${Bd} = ε.`
    };
  });

  // 10. IVT existence, uniqueness, and an EVT check
  B.push(() => {
    const c = R(-3, 4),
      lo = c - R(1, 3),
      hi = c + R(1, 3);
    const evt = `(c) h is not continuous at x = ${num(c)}, which lies in [${num(lo)}, ${num(hi)}], and h(x) → +∞ as x → ${num(c)}⁺, so h has no maximum there. The EVT needs continuity on the whole closed interval; that hypothesis fails, so there is no contradiction.`;
    const partC = `(c) Explain why h(x) = 1/(${xm(c)}) has no maximum value on [${num(lo)}, ${num(hi)}], and why this does not contradict the Extreme Value Theorem.`;
    if (Math.random() < 0.5) {
      const k = R(2, 30);
      let m = 1;
      while (m * Math.exp(m) <= k) m++;
      return {
        q: `(a) Show that the equation xeˣ = ${k} has a solution in (0, ${m}). Name the theorem you use and check its hypotheses. (b) Show it has exactly one real solution. ${partC}`,
        pts: 7,
        ch: 'cont',
        ref: `(a) Let g(x) = xeˣ − ${k}, continuous on [0, ${m}] (product and difference of continuous functions). g(0) = −${k} &lt; 0 and g(${m}) = ${m}e<sup>${m}</sup> − ${k} ≈ ${d4(m * Math.exp(m) - k)} &gt; 0. By the IVT there is c ∈ (0, ${m}) with g(c) = 0. (b) For x ≤ 0, xeˣ ≤ 0 &lt; ${k}, so every solution is positive. For x &gt; 0, g′(x) = (1 + x)eˣ &gt; 0, so g is strictly increasing on [0, ∞) and has at most one zero there. So exactly one real solution. ${evt}`
      };
    }
    const k = R(1, 5);
    return {
      q: `(a) Show that the equation cos x = ${t1(k, 'x')} has a solution in (0, π/2). Name the theorem you use and check its hypotheses. (b) Show the solution in (0, π/2) is unique. ${partC}`,
      pts: 7,
      ch: 'cont',
      ref: `(a) Let g(x) = cos x − ${t1(k, 'x')}, continuous on [0, π/2]. g(0) = 1 &gt; 0 and g(π/2) = −${k % 2 ? (k === 1 ? '' : k) + 'π/2' : (k === 2 ? '' : k / 2) + 'π'} ≈ ${d4((-k * Math.PI) / 2)} &lt; 0. By the IVT there is c ∈ (0, π/2) with g(c) = 0, i.e. cos c = ${t1(k, 'c')}. (b) g′(x) = −sin x − ${k} &lt; 0 on (0, π/2) (sin x &gt; 0 there), so g is strictly decreasing and has at most one zero. ${evt}`
    };
  });

  // 11. Inequalities from the Mean Value Theorem
  B.push(() => {
    const v = pick(['ln', 'atan', 'exp', 'sqrt']);
    const mvt = (f, I) =>
      `${f} is continuous on ${I.replace('(', '[').replace(')', ']')} and differentiable on ${I}, so by the MVT`;
    if (v === 'ln') {
      const n = R(2, 20);
      return {
        q: `(a) Use the Mean Value Theorem to prove that ln(1 + x) &lt; x for all x &gt; 0. (b) Deduce that ${n}·ln(1 + 1/${n}) &lt; 1.`,
        pts: 5,
        ch: 'mvt',
        ref: `(a) Fix x &gt; 0 and let f(t) = ln(1 + t). ${mvt('f', '(0, x)')} there is c ∈ (0, x) with ln(1 + x) − ln 1 = f′(c)·x = x/(1 + c). Since c &gt; 0, 1/(1 + c) &lt; 1, so ln(1 + x) &lt; x. (b) Take x = 1/${n}: ln(1 + 1/${n}) &lt; 1/${n}; multiply by ${n} &gt; 0. (Value: ${d6(n * Math.log(1 + 1 / n))}.)`
      };
    }
    if (v === 'atan') {
      const h = pick([0.1, 0.2, 0.5, 1]);
      return {
        q: `(a) Use the Mean Value Theorem to prove that |arctan a − arctan b| ≤ |a − b| for all real a and b. (b) Use the MVT on [1, ${1 + h}] to show that arctan(${1 + h}) &lt; π/4 + ${h / 2}.`,
        pts: 6,
        ch: 'mvt',
        ref: `(a) If a = b both sides are 0. Otherwise say a &lt; b. arctan is continuous on [a, b] and differentiable on (a, b), so by the MVT arctan b − arctan a = (b − a)/(1 + c²) for some c ∈ (a, b). Since 0 &lt; 1/(1 + c²) ≤ 1, |arctan a − arctan b| ≤ |a − b|. (b) MVT on [1, ${1 + h}]: arctan(${1 + h}) − π/4 = ${h}/(1 + c²) with c ∈ (1, ${1 + h}). Then c² &gt; 1, so 1/(1 + c²) &lt; 1/2 and arctan(${1 + h}) &lt; π/4 + ${h / 2}. (Values: ${d6(Math.atan(1 + h))} &lt; ${d6(Math.PI / 4 + h / 2)}.)`
      };
    }
    if (v === 'exp') {
      const n = R(2, 12);
      return {
        q: `(a) Use the Mean Value Theorem to prove that eˣ ≥ 1 + x for every real x, with equality only at x = 0. (b) Deduce that (1 + 1/${n})<sup>${n}</sup> &lt; e.`,
        pts: 6,
        ch: 'mvt',
        ref: `(a) x = 0: equality. x &gt; 0: eᵗ is continuous on [0, x] and differentiable on (0, x), so by the MVT eˣ − 1 = e<sup>c</sup>x for some c ∈ (0, x); e<sup>c</sup> &gt; 1, so eˣ − 1 &gt; x. x &lt; 0: MVT on [x, 0] gives 1 − eˣ = e<sup>c</sup>(0 − x) with c ∈ (x, 0); 0 &lt; e<sup>c</sup> &lt; 1 and −x &gt; 0, so 1 − eˣ &lt; −x, i.e. eˣ &gt; 1 + x. (b) With x = 1/${n}: 1 + 1/${n} &lt; e<sup>1/${n}</sup>. Both sides are positive, so raising to the power ${n} keeps the order: (1 + 1/${n})<sup>${n}</sup> &lt; e. (Value: ${d6((1 + 1 / n) ** n)} &lt; ${d6(Math.E)}.)`
      };
    }
    let s, d;
    do {
      s = R(3, 12);
      d = R(1, 2 * s);
    } while (Number.isInteger(Math.sqrt(s * s + d)));
    return {
      q: `Use the Mean Value Theorem on f(x) = √x to prove that ${s} + ${fq(d, 2 * (s + 1))} &lt; √${s * s + d} &lt; ${s} + ${fq(d, 2 * s)}.`,
      pts: 5,
      ch: 'mvt',
      ref: `f(x) = √x is continuous on [${s * s}, ${s * s + d}] and differentiable on (${s * s}, ${s * s + d}), so by the MVT √${s * s + d} − ${s} = ${d}/(2√c) for some c ∈ (${s * s}, ${s * s + d}). Since ${s * s} &lt; c &lt; ${s * s + d} &lt; ${(s + 1) ** 2}, ${s} &lt; √c &lt; ${s + 1}, so ${d}/(2·${s + 1}) &lt; ${d}/(2√c) &lt; ${d}/(2·${s}). Add ${s}. (Values: ${d6(s + d / (2 * (s + 1)))} &lt; ${d6(Math.sqrt(s * s + d))} &lt; ${d6(s + d / (2 * s))}.)`
    };
  });

  // 12. Full curve analysis
  B.push(() => {
    const v = pick(['rat', 'xexp', 'odd']);
    if (v === 'rat') {
      const a = R(1, 5),
        A = a * a;
      return {
        q: `Let f(x) = x²/(x² − ${A}). Find (a) the domain, intercepts and all asymptotes, (b) the critical points and intervals of increase and decrease, with local extrema, (c) the intervals of concavity and any inflection points. Then sketch the graph.`,
        pts: 8,
        ch: 'mvt',
        ref: `(a) Domain x ≠ ±${a}; only intercept (0, 0); f is even. Vertical asymptotes x = ±${a} (numerator → ${A} ≠ 0, denominator → 0; f → +∞ as x → ${a}⁺ and x → −${a}⁻, f → −∞ as x → ${a}⁻ and x → −${a}⁺). Horizontal asymptote y = 1 as x → ±∞ (divide by x²). (b) f′(x) = −${2 * A}x/(x² − ${A})². Critical point x = 0. f′ &gt; 0 on (−∞, −${a}) and (−${a}, 0): increasing; f′ &lt; 0 on (0, ${a}) and (${a}, ∞): decreasing. Local max f(0) = 0. (c) f″(x) = ${2 * A}(3x² + ${A})/(x² − ${A})³. Numerator &gt; 0, so f″ has the sign of (x² − ${A}): concave up on (−∞, −${a}) and (${a}, ∞), concave down on (−${a}, ${a}). Concavity changes only at x = ±${a}, which are not in the domain, so there are no inflection points.`
      };
    }
    if (v === 'xexp') {
      const k = R(1, 4),
        ex = k === 1 ? 'e<sup>−x</sup>' : `e<sup>−x/${k}</sup>`,
        xk = k === 1 ? 'x' : `x/${k}`;
      return {
        q: `Let f(x) = x${ex}. Find (a) all asymptotes, (b) the critical points, intervals of increase and decrease and local extrema, (c) the intervals of concavity and inflection points. Then sketch the graph.`,
        pts: 8,
        ch: 'mvt',
        ref: `(a) f is continuous on ℝ, so there are no vertical asymptotes. As x → ∞, x/e<sup>${xk}</sup> is ∞/∞; L’Hôpital gives 1/(${k === 1 ? '' : `(1/${k})`}e<sup>${xk}</sup>) → 0, so y = 0 is a horizontal asymptote on the right. As x → −∞, f(x) → −∞ (no asymptote). (b) f′(x) = ${ex}(1 − ${xk}). Critical point x = ${k}. f′ &gt; 0 on (−∞, ${k}) (increasing), f′ &lt; 0 on (${k}, ∞) (decreasing). Local (and absolute) max f(${k}) = ${k}/e ≈ ${d4(k / Math.E)}. (c) f″(x) = ${ex}(x − ${2 * k})${k === 1 ? '' : '/' + k * k}. Concave down on (−∞, ${2 * k}), concave up on (${2 * k}, ∞). Inflection point (${2 * k}, ${2 * k}/e²) ≈ (${2 * k}, ${d4((2 * k) / Math.E ** 2)}). Intercept (0, 0).`
      };
    }
    const b = R(1, 4),
      A = b * b,
      r3 = `${b === 1 ? '' : b}√3`;
    return {
      q: `Let f(x) = x/(x² + ${A}). Find (a) all asymptotes and any symmetry, (b) the critical points, intervals of increase and decrease and local extrema, (c) the intervals of concavity and inflection points. Then sketch the graph.`,
      pts: 8,
      ch: 'mvt',
      ref: `(a) Domain ℝ (x² + ${A} &gt; 0), so no vertical asymptotes. f(x) → 0 as x → ±∞, so y = 0 is a horizontal asymptote. f is odd. (b) f′(x) = (${A} − x²)/(x² + ${A})². Critical points x = ±${b}. Increasing on (−${b}, ${b}), decreasing on (−∞, −${b}) and (${b}, ∞). Local max f(${b}) = ${fq(1, 2 * b)}, local min f(−${b}) = −${fq(1, 2 * b)} (also absolute, since f → 0 at ±∞). (c) f″(x) = 2x(x² − ${3 * A})/(x² + ${A})³. Concave down on (−∞, −${r3}) and (0, ${r3}); concave up on (−${r3}, 0) and (${r3}, ∞). Inflection points at x = 0 and x = ±${r3} ≈ ±${d4(b * Math.sqrt(3))}: (0, 0) and (±${r3}, ±√3/${4 * b}) ≈ (±${d4(b * Math.sqrt(3))}, ±${d4(Math.sqrt(3) / (4 * b))}).`
    };
  });

  // 13. Sequential characterization: show a limit does not exist
  B.push(() => {
    const v = pick(['sin0', 'cos0', 'sinInf', 'floor']);
    const a = R(1, 5),
      ax = a === 1 ? '' : a;
    const thm = `By the Sequential Characterization of Limits, if the limit were L then f(xₙ) → L and f(yₙ) → L for every such sequence; two different values is a contradiction, so the limit does not exist.`;
    if (v === 'sin0')
      return {
        q: `Use the Sequential Characterization of Limits to prove that lim<sub>x→0</sub> sin(${a}/x) does not exist.`,
        pts: 5,
        ch: 'lim',
        ref: `Let xₙ = ${a}/(π/2 + 2nπ) and yₙ = ${a}/(nπ). Both are nonzero and → 0. sin(${a}/xₙ) = sin(π/2 + 2nπ) = 1 → 1, but sin(${a}/yₙ) = sin(nπ) = 0 → 0. ${thm}`
      };
    if (v === 'cos0')
      return {
        q: `Use the Sequential Characterization of Limits to prove that lim<sub>x→0</sub> cos(${a}/x) does not exist.`,
        pts: 5,
        ch: 'lim',
        ref: `Let xₙ = ${a}/(2nπ) and yₙ = ${a}/((2n + 1)π). Both are nonzero and → 0. cos(${a}/xₙ) = cos(2nπ) = 1, but cos(${a}/yₙ) = cos((2n + 1)π) = −1. ${thm}`
      };
    if (v === 'sinInf')
      return {
        q: `Use sequences to prove that lim<sub>x→∞</sub> sin(${ax}x) does not exist.`,
        pts: 5,
        ch: 'lim',
        ref: `Let xₙ = (π/2 + 2nπ)/${a} and yₙ = nπ/${a}; both → ∞. sin(${ax}xₙ) = sin(π/2 + 2nπ) = 1, but sin(${ax}yₙ) = sin(nπ) = 0. The sequential characterization also holds for limits at ∞: if the limit were L, both would tend to L. Contradiction, so the limit does not exist.`
      };
    const c = R(-4, 6);
    return {
      q: `Use the Sequential Characterization of Limits to prove that lim<sub>x→${num(c)}</sub> ⌊x⌋ does not exist, where ⌊x⌋ is the greatest integer ≤ x.`,
      pts: 5,
      ch: 'lim',
      ref: `Let xₙ = ${num(c)} + 1/(n + 1) and yₙ = ${num(c)} − 1/(n + 1). Both → ${num(c)} and neither equals ${num(c)}. Since ${num(c)} &lt; xₙ &lt; ${c + 1}, ⌊xₙ⌋ = ${num(c)}; since ${num(c - 1)} &lt; yₙ &lt; ${num(c)}, ⌊yₙ⌋ = ${num(c - 1)}. ${thm}`
    };
  });

  // 14. Squeeze Theorem for function limits
  B.push(() => {
    const v = pick(['ratio', 'floor', 'cube']);
    if (v === 'ratio') {
      const k = R(2, 7),
        c = R(1, 9);
      return {
        q: `Use the Squeeze Theorem to evaluate lim<sub>x→∞</sub> (${k}x + sin x)/(x + ${c}). Justify every inequality.`,
        pts: 4,
        ch: 'lim',
        ref: `−1 ≤ sin x ≤ 1, and x + ${c} &gt; 0 for x &gt; 0, so (${k}x − 1)/(x + ${c}) ≤ (${k}x + sin x)/(x + ${c}) ≤ (${k}x + 1)/(x + ${c}). Dividing top and bottom by x, both bounds → ${k} as x → ∞. By the Squeeze Theorem the limit is ${k}.`
      };
    }
    if (v === 'floor') {
      const k = R(1, 5);
      return {
        q: `Use the Squeeze Theorem to evaluate lim<sub>x→0</sub> x⌊${k}/x⌋, where ⌊t⌋ is the greatest integer ≤ t. Treat x &gt; 0 and x &lt; 0 separately.`,
        pts: 5,
        ch: 'lim',
        ref: `For every t, t − 1 &lt; ⌊t⌋ ≤ t, so ${k}/x − 1 &lt; ⌊${k}/x⌋ ≤ ${k}/x. If x &gt; 0, multiply by x: ${k} − x &lt; x⌊${k}/x⌋ ≤ ${k}. If x &lt; 0, the inequalities reverse: ${k} ≤ x⌊${k}/x⌋ &lt; ${k} − x. In both cases the bounds → ${k} as x → 0, so by the Squeeze Theorem (one-sided limits both ${k}) the limit is ${k}.`
      };
    }
    const a = R(2, 6),
      p = pick([2, 3, 4]);
    return {
      q: `Use the Squeeze Theorem to evaluate lim<sub>x→0</sub> x<sup>${p}</sup>(${a} + sin(1/x)). Justify every inequality.`,
      pts: 4,
      ch: 'lim',
      ref: `−1 ≤ sin(1/x) ≤ 1 for x ≠ 0, so ${a - 1} ≤ ${a} + sin(1/x) ≤ ${a + 1}, and hence |x<sup>${p}</sup>(${a} + sin(1/x))| ≤ ${a + 1}|x|<sup>${p}</sup>, i.e. −${a + 1}|x|<sup>${p}</sup> ≤ f(x) ≤ ${a + 1}|x|<sup>${p}</sup>. Both bounds → 0 as x → 0, so by the Squeeze Theorem the limit is 0. (lim sin(1/x) does not exist, so the product rule for limits cannot be used.)`
    };
  });

  // 15. Derivative from first principles
  B.push(() => {
    const v = pick(['cubic', 'quot', 'rsqrt', 'abs']);
    const a = R(1, 9),
      b = R(1, 9);
    if (v === 'cubic')
      return {
        q: `Use the limit definition of the derivative to find f′(x) for f(x) = ${t1(a, 'x³')} − ${b}x.`,
        pts: 5,
        ch: 'deriv',
        ref: `f(x + h) − f(x) = ${a === 1 ? '' : a}[(x + h)³ − x³] − ${b}h = ${a === 1 ? '' : a}(3x²h + 3xh² + h³) − ${b}h. Divide by h (h ≠ 0): ${t1(3 * a, 'x²')} + ${t1(3 * a, 'xh')} + ${t1(a, 'h²')} − ${b}. Let h → 0: f′(x) = ${t1(3 * a, 'x²')} − ${b}.`
      };
    if (v === 'quot')
      return {
        q: `Use the limit definition of the derivative to find f′(x) for f(x) = x/(x + ${a}).`,
        pts: 5,
        ch: 'deriv',
        ref: `[f(x + h) − f(x)]/h = [(x + h)(x + ${a}) − x(x + h + ${a})]/(h(x + h + ${a})(x + ${a})) = ${a}h/(h(x + h + ${a})(x + ${a})) = ${a}/((x + h + ${a})(x + ${a})) for h ≠ 0. Let h → 0: f′(x) = ${a}/(x + ${a})² (x ≠ −${a}).`
      };
    if (v === 'rsqrt')
      return {
        q: `Use the limit definition of the derivative to find f′(x) for f(x) = 1/√(x + ${a}).`,
        pts: 6,
        ch: 'deriv',
        ref: `[f(x + h) − f(x)]/h = (√(x + ${a}) − √(x + h + ${a}))/(h√(x + ${a})√(x + h + ${a})). Multiply top and bottom by √(x + ${a}) + √(x + h + ${a}): numerator becomes −h, giving −1/(√(x + ${a})√(x + h + ${a})(√(x + ${a}) + √(x + h + ${a}))) for h ≠ 0. Let h → 0 (√ is continuous): f′(x) = −1/(2(x + ${a})<sup>3/2</sup>) for x &gt; −${a}.`
      };
    return {
      q: `(a) Use the limit definition to show that f(x) = |x − ${a}| is not differentiable at x = ${a}. (b) Use the limit definition to show that g(x) = (x − ${a})|x − ${a}| is differentiable at x = ${a}, and find g′(${a}).`,
      pts: 5,
      ch: 'deriv',
      ref: `(a) [f(${a} + h) − f(${a})]/h = |h|/h, which is 1 for h &gt; 0 and −1 for h &lt; 0. The one-sided limits are 1 and −1, so the limit as h → 0 does not exist and f is not differentiable at ${a}. (b) [g(${a} + h) − g(${a})]/h = h|h|/h = |h| → 0, so g′(${a}) = 0.`
    };
  });

  // 16. Geometric series, convergence condition and the Divergence Test
  B.push(() => {
    const q = R(3, 7),
      p = pick([-1, 1]) * R(1, q - 1),
      A = R(1, 5),
      c = pick([-4, -3, -2, -1, 1, 2, 3, 4]),
      k = R(2, 5);
    const pn = p < 0 ? `(${num(p)})<sup>n</sup>` : p === 1 ? '' : `${p}<sup>n</sup>`;
    const top = pn ? `${A === 1 ? '' : A + '·'}${pn}` : `${A}`;
    const xc = `x${cst(-c)}`;
    const da = R(1, 6),
      db = R(1, 9),
      dc = R(1, 6),
      dd = R(1, 9);
    return {
      q: `(a) Find the sum of ∑<sub>n=1</sub><sup>∞</sup> ${fr(top, `${q}<sup>n+1</sup>`)}. (b) Find all x for which ∑<sub>n=0</sub><sup>∞</sup> ((${xc})/${k})<sup>n</sup> converges, and its sum for those x. (c) Show that ∑<sub>n=1</sub><sup>∞</sup> (${t1(da, 'n')} + ${db})/(${t1(dc, 'n')} + ${dd}) diverges.`,
      pts: 7,
      ch: 'series',
      ref: `(a) Geometric: first term (n = 1) ${fq(A * p, q * q)}, ratio r = ${fq(p, q)}, |r| &lt; 1, so the sum is (${fq(A * p, q * q)})/(1 − (${fq(p, q)})) = ${fq(A * p, q * (q - p))}. (b) Geometric with r = (${xc})/${k}; converges iff |r| &lt; 1, i.e. |${xc}| &lt; ${k}, i.e. ${num(c - k)} &lt; x &lt; ${num(c + k)} (diverges at both endpoints, where |r| = 1). Sum = 1/(1 − r) = ${k + c === 0 ? `−${k}/x` : `${k}/(${k + c} − x)`}. (c) aₙ → ${fq(da, dc)} ≠ 0 (divide top and bottom by n), so the series diverges by the Divergence Test.`
    };
  });

  // 17. Linear approximation with an error bound and over/under-estimate
  B.push(() => {
    if (Math.random() < 0.5) {
      const s = R(2, 5),
        a = s ** 3,
        d = R(1, 3),
        est = s + d / (3 * s * s);
      return {
        q: `(a) Find the linear approximation L(x) of f(x) = ∛x at a = ${a} and use it to estimate ∛${a + d}. (b) Is your estimate too high or too low? Justify. (c) Use Taylor’s Theorem (with n = 1) to bound the error.`,
        pts: 6,
        ch: 'approx',
        ref: `(a) f′(x) = (1/3)x<sup>−2/3</sup>, f′(${a}) = 1/${3 * s * s}. L(x) = ${s} + (x − ${a})/${3 * s * s}; ∛${a + d} ≈ L(${a + d}) = ${s} + ${fq(d, 3 * s * s)} ≈ ${d6(est)}. (b) f″(x) = −(2/9)x<sup>−5/3</sup> &lt; 0 for x &gt; 0, so f is concave down and its tangent line lies above the graph: the estimate is too high. (c) f(x) − L(x) = f″(c)(x − ${a})²/2 for some c ∈ (${a}, ${a + d}). |f″(c)| = (2/9)c<sup>−5/3</sup> ≤ (2/9)·${a}<sup>−5/3</sup> = 2/(9·${s ** 5}), so |error| ≤ (1/2)·2/(9·${s ** 5})·${d * d} = ${fq(d * d, 9 * s ** 5)} ≈ ${sig((d * d) / (9 * s ** 5), 3)}. (Check: ∛${a + d} = ${d6(Math.cbrt(a + d))}.)`
      };
    }
    const a = pick([2, 4, 5, 10]),
      d = pick([0.1, 0.2]),
      x = a + d,
      est = 1 / a - d / (a * a);
    return {
      q: `(a) Find the linear approximation L(x) of f(x) = 1/x at a = ${a} and use it to estimate 1/${x}. (b) Is your estimate too high or too low? Justify. (c) Use Taylor’s Theorem (with n = 1) to bound the error.`,
      pts: 6,
      ch: 'approx',
      ref: `(a) f′(x) = −1/x², f′(${a}) = −1/${a * a}. L(x) = 1/${a} − (x − ${a})/${a * a}; 1/${x} ≈ L(${x}) = ${d6(est)}. (b) f″(x) = 2/x³ &gt; 0 for x &gt; 0, so f is concave up and the tangent line lies below the graph: the estimate is too low. (c) f(x) − L(x) = f″(c)(x − ${a})²/2 for some c ∈ (${a}, ${x}); f″(c) = 2/c³ ≤ 2/${a ** 3}, so |error| ≤ (1/2)(2/${a ** 3})(${d})² = ${sig((d * d) / a ** 3, 3)}. (Check: 1/${x} = ${d6(1 / x)}, actual error ${sig(1 / x - est, 3)}.)`
    };
  });

  // 18. Exactly one root: IVT for existence, Rolle for uniqueness
  B.push(() => {
    if (Math.random() < 0.5) {
      const k = pick([3, 5]),
        a = R(1, 9),
        b = R(2, 30);
      let m = 1;
      while (m ** k + a * m - b <= 0) m++;
      const sup = k === 3 ? '³' : '⁵';
      return {
        q: `Prove that the equation x${sup} + ${t1(a, 'x')} = ${b} has exactly one real solution. Name each theorem you use and check its hypotheses.`,
        pts: 5,
        ch: 'mvt',
        ref: `Let f(x) = x${sup} + ${t1(a, 'x')} − ${b}, a polynomial, so continuous and differentiable everywhere. Existence (IVT on [0, ${m}]): f(0) = −${b} &lt; 0, f(${m}) = ${m ** k + a * m - b} &gt; 0, so f(c) = 0 for some c ∈ (0, ${m}). Uniqueness: if f(r) = f(s) = 0 with r &lt; s, Rolle’s Theorem on [r, s] gives d ∈ (r, s) with f′(d) = 0. But f′(x) = ${k}x${k === 3 ? '²' : '⁴'} + ${a} ≥ ${a} &gt; 0. Contradiction, so exactly one real solution.`
      };
    }
    const a = R(2, 5),
      b = R(2, 15),
      m = Math.floor((b + 1) / a) + 1,
      fm = a * m + Math.cos(m) - b;
    return {
      q: `Prove that the equation ${a}x + cos x = ${b} has exactly one real solution. Name each theorem you use and check its hypotheses.`,
      pts: 5,
      ch: 'mvt',
      ref: `Let f(x) = ${a}x + cos x − ${b}, continuous and differentiable on ℝ. Existence (IVT on [0, ${m}]): f(0) = ${num(1 - b)} &lt; 0, f(${m}) = ${a * m - b} + cos ${m} ≈ ${d4(fm)} &gt; 0 (since ${a * m - b} &gt; 1 ≥ −cos ${m}), so f has a zero in (0, ${m}). Uniqueness: two zeros r &lt; s would give, by Rolle’s Theorem, d ∈ (r, s) with f′(d) = 0, but f′(x) = ${a} − sin x ≥ ${a - 1} &gt; 0. So exactly one real solution.`
    };
  });

  // 19. Bounding a function value with the MVT
  B.push(() => {
    const lo = R(0, 3),
      hi = lo + R(2, 6),
      v = R(-5, 5),
      m = R(1, 3),
      M = m + R(1, 4),
      w = hi - lo;
    const lin = s => (v === 0 ? t1(s, lo ? `(${xm(lo)})` : 'x') : num(v) + tn(s, lo ? `(${xm(lo)})` : 'x'));
    return {
      q: `Suppose f is differentiable on ℝ, f(${lo}) = ${num(v)} and ${m} ≤ f′(x) ≤ ${M} for all x. Use the Mean Value Theorem to find the smallest and largest possible values of f(${hi}). Are these values attained?`,
      pts: 4,
      ch: 'mvt',
      ref: `f is differentiable on ℝ, hence continuous on [${lo}, ${hi}] and differentiable on (${lo}, ${hi}). By the MVT, f(${hi}) − f(${lo}) = f′(c)(${hi} − ${lo}) = ${w}f′(c) for some c ∈ (${lo}, ${hi}). Since ${m} ≤ f′(c) ≤ ${M}: ${num(v)} + ${m * w} ≤ f(${hi}) ≤ ${num(v)} + ${M * w}, i.e. ${num(v + m * w)} ≤ f(${hi}) ≤ ${num(v + M * w)}. Both are attained, by f(x) = ${lin(m)} and f(x) = ${lin(M)}.`
    };
  });

  // 20. Inverse Function Theorem
  B.push(() => {
    if (Math.random() < 0.5) {
      const k = pick([3, 5]),
        a = R(1, 6),
        b = R(-5, 5),
        c = R(-2, 2),
        y0 = c ** k + a * c + b,
        dp = k * c ** (k - 1) + a;
      const sup = k === 3 ? '³' : '⁵';
      return {
        q: `Let f(x) = x${sup} + ${t1(a, 'x')}${cst(b)}. (a) Show that f has an inverse function. (b) Find (f<sup>−1</sup>)′(${num(y0)}).`,
        pts: 5,
        ch: 'deriv',
        ref: `(a) f′(x) = ${k}x${k === 3 ? '²' : '⁴'} + ${a} &gt; 0 for all x, so f is strictly increasing, hence one-to-one, and has an inverse. (b) First solve f(x) = ${num(y0)}: x = ${num(c)} (check: f(${num(c)}) = ${num(y0)}; it is the only solution since f is one-to-one). f is differentiable and f′(${num(c)}) = ${dp} ≠ 0, so by the Inverse Function Theorem (f<sup>−1</sup>)′(${num(y0)}) = 1/f′(${num(c)}) = ${fq(1, dp)}.`
      };
    }
    const a = R(2, 5);
    return {
      q: `Let f(x) = ${a}x + sin x. (a) Show that f has an inverse function. (b) Find (f<sup>−1</sup>)′(0) and (f<sup>−1</sup>)′(${a}π).`,
      pts: 5,
      ch: 'deriv',
      ref: `(a) f′(x) = ${a} + cos x ≥ ${a - 1} &gt; 0, so f is strictly increasing, hence one-to-one. (b) f(0) = 0 and f(π) = ${a}π, so f<sup>−1</sup>(0) = 0 and f<sup>−1</sup>(${a}π) = π. f′ is never 0, so by the Inverse Function Theorem (f<sup>−1</sup>)′(0) = 1/f′(0) = 1/${a + 1} and (f<sup>−1</sup>)′(${a}π) = 1/f′(π) = ${fq(1, a - 1)}.`
    };
  });

  // 21. Limits from Taylor polynomials and big-O
  B.push(() => {
    const F = {
      exp: a => ({
        q: `(e<sup>${a}x</sup> − 1 − ${a}x)/x²`,
        r: `e<sup>${a}x</sup> = 1 + ${a}x + ${a * a}x²/2 + O(x³), so the numerator is (${fq(a * a, 2)})x² + O(x³) and the quotient is ${fq(a * a, 2)} + O(x) → ${fq(a * a, 2)}.`
      }),
      sin: a => ({
        q: `(sin(${a}x) − ${a}x)/x³`,
        r: `sin(${a}x) = ${a}x − (${a}x)³/6 + O(x⁵) = ${a}x − (${fq(a ** 3, 6)})x³ + O(x⁵), so the quotient is −${fq(a ** 3, 6)} + O(x²) → −${fq(a ** 3, 6)}.`
      }),
      cos: a => ({
        q: `(1 − cos(${a}x))/x²`,
        r: `cos(${a}x) = 1 − (${a}x)²/2 + O(x⁴) = 1 − (${fq(a * a, 2)})x² + O(x⁴), so the quotient is ${fq(a * a, 2)} + O(x²) → ${fq(a * a, 2)}.`
      }),
      ln: a => ({
        q: `(ln(1 + ${a}x) − ${a}x)/x²`,
        r: `ln(1 + u) = u − u²/2 + O(u³) with u = ${a}x: ln(1 + ${a}x) = ${a}x − (${fq(a * a, 2)})x² + O(x³), so the quotient is −${fq(a * a, 2)} + O(x) → −${fq(a * a, 2)}.`
      })
    };
    const [k1, k2] = shuffle(Object.keys(F)).slice(0, 2),
      P = F[k1](R(2, 5)),
      Q = F[k2](R(2, 5));
    return {
      q: `Use Taylor polynomials, writing the remainder in big-O notation, to evaluate (a) lim<sub>x→0</sub> ${P.q} and (b) lim<sub>x→0</sub> ${Q.q}. Do not use L’Hôpital’s Rule.`,
      pts: 6,
      ch: 'taylor',
      ref: `(a) ${P.r} (b) ${Q.r} (O(xᵏ)/xʲ = O(x<sup>k−j</sup>) → 0 when k &gt; j.)`
    };
  });

  // 22. Absolute value inequality and the reverse triangle inequality
  B.push(() => {
    const p = R(-5, 3),
      q = p + R(1, 6),
      c = q - p + R(1, 6);
    return {
      q: `(a) Solve |x${cst(-p)}| + |x${cst(-q)}| ≤ ${c}. Write the answer as an interval. (b) Prove that ||x| − |y|| ≤ |x − y| for all real x and y.`,
      pts: 6,
      ch: 'abs',
      ref: `(a) Split at x = ${num(p)} and x = ${num(q)}. x &lt; ${num(p)}: (${num(p)} − x) + (${num(q)} − x) ≤ ${c} ⇔ x ≥ ${fq(p + q - c, 2)}. ${num(p)} ≤ x ≤ ${num(q)}: (${xm(p)}) + (${num(q)} − x) = ${q - p} ≤ ${c}, always true. x &gt; ${num(q)}: 2x${cst(-(p + q))} ≤ ${c} ⇔ x ≤ ${fq(p + q + c, 2)}. Union: [${fq(p + q - c, 2)}, ${fq(p + q + c, 2)}]. (b) Triangle inequality: |x| = |(x − y) + y| ≤ |x − y| + |y|, so |x| − |y| ≤ |x − y|. Swapping x and y: |y| − |x| ≤ |y − x| = |x − y|. Since ||x| − |y|| is one of |x| − |y| or |y| − |x|, ||x| − |y|| ≤ |x − y|.`
    };
  });

  // 23. Squeeze Theorem for sequences
  B.push(() => {
    if (Math.random() < 0.6) {
      const n3 = Math.random() < 0.5,
        bs = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n3 ? 3 : 2),
        mx = Math.max(...bs),
        cnt = bs.length;
      const sum = bs.map(x => `${x}ⁿ`).join(' + ');
      return {
        q: `Use the Squeeze Theorem to find lim<sub>n→∞</sub> (${sum})<sup>1/n</sup>. Justify each inequality.`,
        pts: 5,
        ch: 'seq',
        ref: `Every term is positive and at most ${mx}ⁿ, so ${mx}ⁿ ≤ ${sum} ≤ ${cnt}·${mx}ⁿ. Taking nth roots (x<sup>1/n</sup> is increasing on [0, ∞)): ${mx} ≤ (${sum})<sup>1/n</sup> ≤ ${cnt}<sup>1/n</sup>·${mx}. Since ${cnt}<sup>1/n</sup> → 1, the right side → ${mx}. By the Squeeze Theorem the limit is ${mx}.`
      };
    }
    const k = R(2, 9);
    return {
      q: `Use the Squeeze Theorem to find lim<sub>n→∞</sub> ${k}·n!/nⁿ. Justify each inequality.`,
      pts: 5,
      ch: 'seq',
      ref: `${k}·n!/nⁿ = ${k}·(1/n)(2/n)⋯(n/n). Each factor (j/n) with 2 ≤ j ≤ n is at most 1, so 0 &lt; ${k}·n!/nⁿ ≤ ${k}·(1/n) = ${k}/n. Since ${k}/n → 0, by the Squeeze Theorem the limit is 0.`
    };
  });
})();
