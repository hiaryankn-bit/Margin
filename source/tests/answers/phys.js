// Independent answer checks for PHYS 121 and PHYS 121L. Owner: the PHYS 121 squad. Format: see README.md.
// Each check recomputes the answer from the question's own text; never call generator code.
// The same numeric forms turn up under several topic ids (the extra templates are shared), so one function handles
// them all and is registered for every PHYS 121 topic; a form it doesn't know returns null.

(() => {
  const D2R = Math.PI / 180;
  const num = s => +String(s).replace('−', '-');
  const gOf = t => {
    const m = t.match(/g = ([\d.]+)/);
    return m ? +m[1] : 9.81;
  };

  // ----- units: a small parser so any "Convert X a to b" can be checked -----
  const ATOM = { m: 1, s: 1, g: 1e-3, L: 1e-3, N: 1, Pa: 1, J: 1, W: 1, h: 3600, min: 60, rev: 2 * Math.PI, rad: 1 };
  const PRE = { k: 1e3, c: 1e-2, m: 1e-3, 'μ': 1e-6, 'µ': 1e-6, n: 1e-9, M: 1e6 };
  const SUP = { '²': 2, '³': 3, '^2': 2, '^3': 3 };
  const atomFactor = a => {
    if (a in ATOM) return ATOM[a];
    if (a[0] in PRE && a.slice(1) in ATOM) return PRE[a[0]] * ATOM[a.slice(1)];
    return NaN;
  };
  const unitFactor = u => {
    let f = 1,
      first = true;
    for (const part of u.split('/')) {
      const m = part.match(/^([^\d²³^]+)(\^?[23²³])?$/);
      if (!m) return NaN;
      const p = m[2] ? SUP[m[2].replace('^', '') in SUP ? m[2].replace('^', '') : m[2]] || +m[2].replace('^', '') : 1;
      const v = Math.pow(atomFactor(m[1]), p);
      f *= first ? v : 1 / v;
      first = false;
    }
    return f;
  };

  // ----- significant figures -----
  const sfOf = s => {
    s = s.replace(/^[−-]/, '');
    const digits = s.replace('.', '').replace(/^0+/, '');
    return s.includes('.') ? digits.length : digits.replace(/0+$/, '').length;
  };
  const decOf = s => (s.includes('.') ? s.split('.')[1].length : 0);

  // ----- lab helpers -----
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const sd = a => {
    const m = mean(a);
    return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1));
  };

  // For uncertainties quoted to a fixed number of significant figures n: the marked option must be the expected value
  // rounded to n figures, and no other option may equal it.
  const checkSF = (q, expected, n, unit = '') => {
    if (!Number.isFinite(expected) || expected <= 0) return `expected value is ${expected}`;
    // Recompute one-figure rounding from decimal digits, including exact halfway cases.
    const [mantissa, exponent] = expected.toExponential(12).split('e');
    const want = n === 1 ? Number(Math.floor(+mantissa + 0.5) + 'e' + exponent) : +expected.toPrecision(n),
      e = +expected.toPrecision(4),
      os = options(q).filter(o => o.key !== 'nota'),
      eq = o => Math.abs(o.value - want) <= 1e-9 * Math.abs(want),
      hits = os.filter(eq);
    if (isNota(q))
      return hits.length ? `"None of the above" is marked but option "${hits[0].text}" is ${e}${unit}` : true;
    const mk = os.find(o => o.correct);
    if (!mk) return `no numeric option is marked (answer ${q.answer})`;
    if (!eq(mk)) return `marked ${mk.text}, expected ${e}${unit} (to ${n} s.f.: ${want})`;
    return hits.length > 1 ? `more than one option shows ${want}${unit}: ${hits.map(o => o.text).join(' | ')}` : true;
  };
  // Text answers (fractions, sig-fig strings): the marked option's text must equal `want`; no other may
  const checkText = (q, want) => {
    const os = options(q).filter(o => o.key !== 'nota'),
      hits = os.filter(o => o.text === want);
    if (isNota(q)) return hits.length ? `nota marked but "${want}" is listed` : true;
    const mk = os.find(o => o.correct);
    if (!mk) return 'no option marked';
    if (mk.text !== want) return `marked "${mk.text}", expected "${want}"`;
    return hits.length > 1 ? `"${want}" is listed twice` : true;
  };
  const frac = (a, b) => {
    const d = gcd(a, b);
    return `${a / d}/${b / d}`;
  };
  const BETA = { hoop: [1, 1], disk: [1, 2], ball: [2, 5], sphere: [2, 5] };

  const physAt = (q, g) => {
    const t = strip(q.prompt);
    let m;

    // ===== kinematics / projectiles / relative motion =====
    if (
      (m = t.match(
        /launched from level ground at ([\d.]+) m\/s, ([\d.]+)° above the horizontal\. What is its (horizontal range|maximum height|time of flight)\?/
      ))
    ) {
      const v = +m[1],
        th = +m[2] * D2R;
      if (m[3] === 'horizontal range') return checkNum(q, (v * v * Math.sin(2 * th)) / g, null, ' m');
      if (m[3] === 'maximum height') return checkNum(q, (v * Math.sin(th)) ** 2 / (2 * g), null, ' m');
      return checkNum(q, (2 * v * Math.sin(th)) / g, null, ' s');
    }
    if (
      (m = t.match(
        /boat moves at ([\d.]+) m\/s relative to the water and heads straight across a ([\d.]+) m wide river flowing at ([\d.]+) m\/s\. How far downstream/
      ))
    ) {
      return checkNum(q, (+m[2] / +m[1]) * +m[3], null, ' m');
    }
    if (
      (m = t.match(
        /boat moves at ([\d.]+) m\/s relative to the water\. The river flows at ([\d.]+) m\/s\. At what angle upstream/
      ))
    ) {
      if (+m[2] >= +m[1]) return null;
      return checkNum(q, Math.asin(+m[2] / +m[1]) / D2R, null, '°');
    }
    // Two balls, same speed, angles a and b: judge every listed statement
    if ((m = t.match(/one at ([\d.]+)° and one at ([\d.]+)° above the horizontal/))) {
      const lo = Math.min(+m[1], +m[2]),
        hi = Math.max(+m[1], +m[2]),
        R = a => Math.sin(2 * a * D2R);
      const truth = s => {
        if (/^They land at the same distance, but the steeper one stays in the air longer/.test(s))
          return Math.abs(R(lo) - R(hi)) < 1e-9;
        if (/^The steeper one lands farther away/.test(s)) return R(hi) > R(lo) + 1e-9;
        if (/^The shallower one lands farther away/.test(s)) return R(lo) > R(hi) + 1e-9;
        if (/^The shallower one reaches a greater height/.test(s)) return false;
        if (/^The steeper one hits the ground faster/.test(s)) return false;
        if (/^They land at the same time/.test(s)) return false;
        return undefined;
      };
      const os = options(q).filter(o => o.key !== 'nota');
      const tv = os.map(o => truth(o.text));
      if (tv.includes(undefined)) return null;
      const trues = os.filter((o, i) => tv[i]);
      if (isNota(q)) return trues.length ? `"None of the above" marked but "${trues[0].text}" is true` : true;
      const mk = os.find(o => o.correct);
      if (!mk) return 'no option marked';
      if (!truth(mk.text)) return `marked "${mk.text}" is false`;
      return trues.length > 1 ? `two true options: ${trues.map(o => o.text).join(' | ')}` : true;
    }
    // Relative velocity along a line
    if (
      (m = t.match(
        /Car A moves (east|west) at ([\d.]+) m\/s and car B moves (east|west) at ([\d.]+) m\/s\. The velocity of A relative to B/
      ))
    ) {
      const vA = (m[1] === 'east' ? 1 : -1) * +m[2],
        vB = (m[3] === 'east' ? 1 : -1) * +m[4],
        r = vA - vB;
      const want = r === 0 ? '0' : `${Math.abs(r)} m/s ${r > 0 ? 'east' : 'west'}`;
      const os = options(q);
      const ok = o => o.text === want || (r === 0 && /^0/.test(o.text));
      const hits = os.filter(o => o.key !== 'nota' && ok(o));
      if (isNota(q)) return hits.length ? `nota marked but "${hits[0].text}" is right` : true;
      const mk = os.find(o => o.correct);
      if (!mk || !ok(mk)) return `marked ${mk && mk.text}, expected ${want}`;
      return hits.length > 1 ? 'two options give the right answer' : true;
    }
    // Aircraft with a wind: heading north at airspeed, wind blows toward θ north of east
    if (
      (m = t.match(
        /heads due north with an airspeed of ([\d.]+) m\/s\. A ([\d.]+) m\/s wind blows toward ([\d.]+)° north of east/
      ))
    ) {
      const x = +m[2] * Math.cos(+m[3] * D2R),
        y = +m[1] + +m[2] * Math.sin(+m[3] * D2R),
        M = Math.hypot(x, y),
        A = Math.atan2(x, y) / D2R; // east of north
      const parse = o => {
        const k = o.text.match(/^([\d.]+) m\/s at ([\d.]+)° (east|west) of north/);
        return k ? { M: +k[1], A: (k[3] === 'east' ? 1 : -1) * +k[2] } : null;
      };
      const good = o => {
        const p = parse(o);
        return p && Math.abs(p.M - M) <= 0.51 && Math.abs(p.A - A) <= 0.51;
      };
      const os = options(q).filter(o => o.key !== 'nota');
      const hits = os.filter(good);
      const e = `${M.toFixed(1)} m/s at ${A.toFixed(1)}° east of north`;
      if (isNota(q)) return hits.length ? `nota marked but "${hits[0].text}" is right (${e})` : true;
      const mk = os.find(o => o.correct);
      if (!mk || !good(mk)) return `marked ${mk && mk.text}, expected ${e}`;
      return hits.length > 1 ? 'two options give the right answer' : true;
    }
    // Centripetal / circular motion
    if (
      (m = t.match(
        /curve of radius ([\d.]+) m at ([\d.]+) m\/s, then a curve of radius ([\d.]+) m at the same speed\. What is its centripetal acceleration on the second curve/
      ))
    )
      return checkNum(q, (+m[2] * +m[2]) / +m[3], null, ' m/s²');
    if ((m = t.match(/circle of radius ([\d.]+) m, taking ([\d.]+) s per lap\. What is its speed/)))
      return checkNum(q, (2 * Math.PI * +m[1]) / +m[2], null, ' m/s');
    if (
      (m = t.match(
        /A point ([\d.]+) m from the axis of a wheel turning at a steady ([\d.]+) rev\/min\. What is its centripetal acceleration/
      ))
    ) {
      const w = (+m[2] * 2 * Math.PI) / 60;
      return checkNum(q, w * w * +m[1], null, ' m/s²');
    }
    // Banked curves and conical pendulum
    if (
      (m = t.match(
        /curve of radius ([\d.]+) m is banked at ([\d.]+)°\. At what speed can a car go around it with no friction/
      ))
    )
      return checkNum(q, Math.sqrt(+m[1] * g * Math.tan(+m[2] * D2R)), null, ' m/s');
    if (
      (m = t.match(
        /string of length ([\d.]+) m moves in a horizontal circle with the string making ([\d.]+)° with the vertical/
      ))
    ) {
      const L = +m[1],
        th = +m[2] * D2R;
      return checkNum(q, Math.sqrt(g * L * Math.sin(th) * Math.tan(th)), null, ' m/s');
    }
    // Vectors
    if (
      (m = t.match(
        /Vectors A \(magnitude ([\d.]+)\) and B \(magnitude ([\d.]+)\) can be added in any direction\. Which magnitude is impossible/
      ))
    ) {
      const lo = Math.abs(+m[1] - +m[2]),
        hi = +m[1] + +m[2];
      const os = options(q).filter(o => o.key !== 'nota');
      const imp = os.filter(o => o.value < lo - 1e-9 || o.value > hi + 1e-9);
      if (isNota(q)) return imp.length ? `nota marked but ${imp[0].text} is impossible` : true;
      const mk = os.find(o => o.correct);
      if (!mk || !imp.includes(mk)) return `marked ${mk && mk.text} is possible (range ${lo}..${hi})`;
      return imp.length > 1 ? 'two impossible options' : true;
    }
    if ((m = t.match(/components are \(([−-]?[\d.]+), ([−-]?[\d.]+)\)\. It points into quadrant/))) {
      const x = num(m[1]),
        y = num(m[2]);
      const want = x > 0 ? (y > 0 ? 'I' : 'IV') : y > 0 ? 'II' : 'III';
      return correctText(q) === want || `marked ${correctText(q)}, expected ${want}`;
    }
    if (
      (m = t.match(
        /components (?:are )?\(([−-]?[\d.]+), ([−-]?[\d.]+)\)\. What angle does it make, counterclockwise, with the \+x axis/
      ))
    ) {
      let a = Math.atan2(num(m[2]), num(m[1])) / D2R;
      if (a < 0) a += 360;
      return checkNum(q, a, null, '°');
    }
    // Graph: displacement is the area under a straight v–t line
    if (
      (m = t.match(
        /straight line from \(0, ([−-]?[\d.]+) m\/s\) (?:down |up )?to \(([\d.]+) s, ([−-]?[\d.]+) m\/s\)\. The displacement/
      ))
    ) {
      return checkNum(q, ((num(m[1]) + num(m[3])) / 2) * +m[2], null, ' m');
    }

    // ===== forces =====
    if (
      (m = t.match(
        /A ([\d.]+) kg block sits on top of a ([\d.]+) kg block on a frictionless floor\. The coefficient of static friction between the blocks is ([\d.]+)\. What is the largest horizontal force on the bottom block/
      ))
    )
      return checkNum(q, +m[3] * g * (+m[1] + +m[2]), null, ' N');
    // Atwood with a disk pulley: a = (m2 − m1)g / (m1 + m2 + M/2)
    if (
      (m = t.match(
        /Two blocks, ([\d.]+) kg and ([\d.]+) kg, hang from a light rope over a pulley that is a uniform disk of mass ([\d.]+) kg\. The rope does not slip\. What is the magnitude of the blocks' acceleration/
      ))
    ) {
      const a = (Math.abs(+m[1] - +m[2]) * g) / (+m[1] + +m[2] + +m[3] / 2);
      return checkNum(q, a, null, ' m/s²');
    }
    // Block hanging from a disk pulley on a fixed axle
    if (
      (m = t.match(
        /uniform solid disk pulley \(mass ([\d.]+) kg\) that turns freely on a fixed axle\. A ([\d.]+) kg block hangs from the string\. What is the (acceleration of the block|tension in the string)/
      ))
    ) {
      const M = +m[1],
        b = +m[2],
        a = (b * g) / (b + M / 2);
      return m[3].startsWith('accel') ? checkNum(q, a, null, ' m/s²') : checkNum(q, b * (g - a), null, ' N');
    }
    if (
      (m = t.match(
        /constant ([\d.]+) N force is applied tangentially to the rim of a uniform disk \(mass ([\d.]+) kg, radius ([\d.]+) m\) that turns freely on a fixed axle\. What is its angular acceleration/
      ))
    )
      return checkNum(q, (+m[1] * +m[3]) / (0.5 * +m[2] * +m[3] * +m[3]), null, ' rad/s²');
    if (
      (m = t.match(
        /moment of inertia of a uniform thin rod \(mass ([\d.]+) kg, length ([\d.]+) m\) about an axis perpendicular to the rod through (its center|one end|a point L\/4 from its center)/
      ))
    ) {
      const M = +m[1],
        L = +m[2];
      const I =
        m[3] === 'its center'
          ? (M * L * L) / 12
          : m[3] === 'one end'
            ? (M * L * L) / 3
            : (M * L * L) / 12 + M * (L / 4) ** 2;
      return checkNum(q, I, null, ' kg·m²');
    }

    // ===== work and energy =====
    if (
      (m = t.match(
        /A ([\d.]+) kg car's engine delivers a constant ([\d.]+) kW to the wheels\. Ignoring friction and air drag, what is its acceleration when it is moving at ([\d.]+) m\/s/
      )) ||
      (m = t.match(
        /An? ([\d.]+) kg car's engine delivers a constant ([\d.]+) kW to the wheels\. Ignoring friction and air drag, what is its acceleration when it is moving at ([\d.]+) m\/s/
      ))
    )
      return checkNum(q, (+m[2] * 1000) / (+m[1] * +m[3]) / 1, null, ' m/s²');
    if (
      (m = t.match(
        /An? ([\d.]+) kg box slides ([\d.]+) m down a ([\d.]+)° incline with μk = ([\d.]+)\. What work does friction do on the box/
      ))
    )
      return checkNum(q, -(+m[4] * +m[1] * g * Math.cos(+m[3] * D2R) * +m[2]), null, ' J');
    if (
      (m = t.match(
        /A ([\d.]+) kg coin is dropped from rest \(no air resistance\)\. What power does gravity deliver to it ([\d.]+) s after release/
      ))
    )
      return checkNum(q, +m[1] * g * g * +m[2], null, ' W');
    if (
      (m = t.match(
        /A ([\d.]+) kg cart starts from rest at height ([\d.]+) m on a frictionless track\. At ground level it crosses a ([\d.]+) m rough patch \(μk = ([\d.]+)\) and then hits a spring \(k = ([\d.]+) N\/m\)\. How far does the spring compress/
      ))
    ) {
      const [mm, h, s, mu, k] = m.slice(1).map(Number),
        E = mm * g * (h - mu * s);
      if (E < 0) return null;
      return checkNum(q, Math.sqrt((2 * E) / k), null, ' m');
    }
    if (
      (m = t.match(
        /A ([\d.]+) kg block is pushed against a spring \(k = ([\d.]+) N\/m\), compressing it ([\d.]+) m, and released on a rough floor \(μk = ([\d.]+)\)\. The friction acts the whole time\. How far does the block travel from the release point before it stops/
      ))
    ) {
      const [mm, k, d, mu] = m.slice(1).map(Number);
      return checkNum(q, (0.5 * k * d * d) / (mu * mm * g), null, ' m');
    }

    // ===== momentum =====
    if (
      (m = t.match(
        /A ([\d.]+) kg cart moving at ([\d.]+) m\/s hits a ([\d.]+) kg cart at rest, and they stick together\. What is their speed afterward/
      ))
    )
      return checkNum(q, (+m[1] * +m[2]) / (+m[1] + +m[3]), null, ' m/s');
    if (
      (m = t.match(
        /A ([\d.]+) kg cart moving at ([\d.]+) m\/s hits a ([\d.]+) kg cart at rest, and they stick together\. What fraction of the original kinetic energy is lost/
      ))
    )
      return checkNum(q, +m[3] / (+m[1] + +m[3]), 0.006);
    if (
      (m = t.match(
        /A ([\d.]+) kg ball moving at \+([\d.]+) m\/s collides elastically head-on with a ([\d.]+) kg ball at rest\. What is the velocity of the ([\d.]+) kg ball afterward/
      ))
    ) {
      const [m1, v, m2, ask] = m.slice(1).map(Number);
      const v1 = ((m1 - m2) / (m1 + m2)) * v,
        v2 = ((2 * m1) / (m1 + m2)) * v;
      return checkNum(q, ask === m1 ? v1 : v2, 0.006, ' m/s');
    }
    if (
      (m = t.match(
        /A ([\d.]+) kg ball moving horizontally at ([\d.]+) m\/s is caught and brought to rest\. What is the magnitude of the impulse/
      ))
    )
      return checkNum(q, +m[1] * +m[2], null, ' N·s');
    if (
      (m = t.match(
        /A ([\d.]+) kg ball moving horizontally at ([\d.]+) m\/s hits a wall and bounces straight back at ([\d.]+) m\/s\. What is the magnitude of the impulse/
      ))
    )
      return checkNum(q, +m[1] * (+m[2] + +m[3]), null, ' N·s');

    // ===== rolling =====
    if (
      (m = t.match(
        /A (?:uniform solid )?(ball|disk|thin hoop|hoop)(?: \(I = [^)]*\))? rolls without slipping down a ([\d.]+)° incline\. What is the acceleration of its center of mass/
      ))
    ) {
      const [a, b] = BETA[m[1].replace('thin ', '')],
        beta = a / b;
      return checkNum(q, (g * Math.sin(+m[2] * D2R)) / (1 + beta), null, ' m/s²');
    }
    if (
      (m = t.match(
        /A (?:uniform solid )?(ball|disk|thin hoop|hoop)(?: \(I = [^)]*\))? starts from rest and rolls without slipping down a ramp, dropping a height of ([\d.]+) m\. What is its speed at the bottom/
      ))
    ) {
      const [a, b] = BETA[m[1].replace('thin ', '')];
      return checkNum(q, Math.sqrt((2 * g * +m[2]) / (1 + a / b)), null, ' m/s');
    }
    if (
      (m = t.match(
        /A (?:uniform solid )?(ball|disk|thin hoop|hoop) rolls without slipping\. What fraction of its total kinetic energy is rotational/
      ))
    ) {
      const [a, b] = BETA[m[1].replace('thin ', '')]; // β = a/b, fraction = β/(1+β) = a/(a+b)
      return checkText(q, frac(a, a + b));
    }

    // ===== angular momentum =====
    if (
      (m = t.match(
        /\(I₁ = ([\d.]+) kg·m²\) spinning at ([\d.]+) rad\/s is dropped onto a second disk \(I₂ = ([\d.]+) kg·m²\) at rest on the same frictionless axle\. They stick\. What is the final angular speed/
      ))
    )
      return checkNum(q, (+m[1] * +m[2]) / (+m[1] + +m[3]), null, ' rad/s');
    if (
      (m = t.match(
        /\(I₁ = ([\d.]+) kg·m²\) spinning at ([\d.]+) rad\/s is dropped onto a second disk \(I₂ = ([\d.]+) kg·m²\) at rest on the same frictionless axle\. They stick\. What fraction of the original kinetic energy is lost/
      ))
    )
      return checkNum(q, +m[3] / (+m[1] + +m[3]), 0.006);
    if (
      (m = t.match(
        /uniform disk-shaped platform \(M = ([\d.]+) kg, R = ([\d.]+) m\) turns freely at ([\d.]+) rad\/s with a ([\d.]+) kg student standing at the rim\. The student walks to a point ([\d.]+) m from the center\. What is the new angular speed/
      ))
    ) {
      const [M, R, w, ms, r] = m.slice(1).map(Number),
        Ip = 0.5 * M * R * R;
      return checkNum(q, ((Ip + ms * R * R) * w) / (Ip + ms * r * r), null, ' rad/s');
    }
    if (
      (m = t.match(
        /A ([\d.]+) kg child runs at ([\d.]+) m\/s along a line tangent to the rim of a stationary merry-go-round \(uniform disk, M = ([\d.]+) kg, R = ([\d.]+) m\) and jumps on at the rim\. What is the angular speed afterward/
      ))
    ) {
      const [mc, v, M, R] = m.slice(1).map(Number);
      return checkNum(q, (mc * v * R) / (0.5 * M * R * R + mc * R * R), null, ' rad/s');
    }

    // ===== equilibrium =====
    if (
      (m = t.match(
        /ladder leans against a frictionless wall, making ([\d.]+)° with the floor\. What is the minimum coefficient of static friction/
      ))
    )
      return checkNum(q, 1 / (2 * Math.tan(+m[1] * D2R)), null);
    if (
      (m = t.match(
        /uniform horizontal beam \(mass ([\d.]+) kg\) is hinged to a wall at one end\. A cable from the other end runs up to the wall at ([\d.]+)° above the beam\. An? ([\d.]+) kg sign hangs from the far end\. What is the tension/
      ))
    )
      return checkNum(q, ((+m[1] / 2 + +m[3]) * g) / Math.sin(+m[2] * D2R), null, ' N');
    if (
      (m = t.match(
        /uniform seesaw pivots at its center\. A ([\d.]+) kg child sits ([\d.]+) m from the pivot\. How far from the pivot, on the other side, must a ([\d.]+) kg child sit/
      ))
    )
      return checkNum(q, (+m[1] * +m[2]) / +m[3], null, ' m');
    if (
      (m = t.match(
        /uniform beam \(length ([\d.]+) m, mass ([\d.]+) kg\) rests on supports at its two ends\. An? ([\d.]+) kg load sits ([\d.]+) m from the left end\. What force does the (left|right) support exert/
      ))
    ) {
      const [L, M, w, x] = m.slice(1, 5).map(Number),
        right = (((M * L) / 2 + w * x) * g) / L,
        total = (M + w) * g;
      return checkNum(q, m[5] === 'right' ? right : total - right, null, ' N');
    }

    // ===== more mechanics (numeric extras) =====
    const N = x => +String(x).replace('−', '-');
    const PH = Math.PI / 180;
    if (
      (m = t.match(/A hoist lifts a ([\d.]+) kg load straight up at a steady speed through ([\d.]+) m in ([\d.]+) s/))
    )
      return checkNum(q, (+m[1] * g * +m[2]) / +m[3], null, ' W');
    if ((m = t.match(/A motor shaft turns at ([\d.]+) rpm while delivering a steady torque of ([\d.]+) N·m/)))
      return checkNum(q, +m[2] * ((+m[1] * 2 * Math.PI) / 60), null, ' W');
    if (
      (m = t.match(
        /A ([\d.]+) kg block on a ([\d.]+)° incline \(μk = ([\d.]+)\) is connected by a light string over a uniform disk pulley \(mass ([\d.]+) kg, no slipping\) at the top to a ([\d.]+) kg block hanging vertically/
      ))
    ) {
      const [m1, th, mu, M, m2] = m.slice(1).map(Number);
      const F = m2 * g - m1 * g * Math.sin(th * PH) - mu * m1 * g * Math.cos(th * PH);
      return checkNum(q, F / (m1 + m2 + M / 2), null, ' m/s²');
    }
    if (
      (m = t.match(
        /A ([\d.]+) kg mass hangs from a string wrapped around a uniform solid cylinder of mass ([\d.]+) kg that spins freely on a fixed horizontal axle\. The mass is released from rest\. What is its speed after falling ([\d.]+) m/
      ))
    ) {
      const a = (+m[1] * g) / (+m[1] + +m[2] / 2);
      return checkNum(q, Math.sqrt(2 * a * +m[3]), null, ' m/s');
    }
    if (
      (m = t.match(
        /Masses ([\d.]+) kg and ([\d.]+) kg hang from a light string over a uniform disk pulley of mass ([\d.]+) kg that turns without friction and without the string slipping\. What is the tension in the string on the ([\d.]+) kg side/
      ))
    ) {
      const [a1, a2, M, side] = m.slice(1).map(Number),
        lo = Math.min(a1, a2),
        hi = Math.max(a1, a2),
        a = ((hi - lo) * g) / (lo + hi + M / 2);
      return checkNum(q, side === hi ? hi * (g - a) : lo * (g + a), null, ' N');
    }
    if (
      (m = t.match(
        /Two vectors have magnitudes ([\d.]+) N and ([\d.]+) N\. Their directions are not specified\. Which one of these (can not|could) be the magnitude of their vector sum/
      ))
    ) {
      const lo = Math.abs(m[1] - m[2]),
        hi = +m[1] + +m[2],
        inR = o => o.value >= lo - 1e-9 && o.value <= hi + 1e-9,
        want = m[3] === 'could' ? inR : o => !inR(o);
      const os = options(q).filter(o => o.key !== 'nota'),
        good = os.filter(want);
      if (isNota(q)) return good.length ? `nota marked but ${good[0].text} qualifies` : true;
      const mk = os.find(o => o.correct);
      if (!mk || !want(mk)) return `marked ${mk && mk.text} fails (range ${lo}..${hi})`;
      return good.length > 1 ? `${good.length} options qualify: ${good.map(o => o.text).join(' | ')}` : true;
    }
    if (
      (m = t.match(
        /biceps pulls vertically up at a point ([\d.]+) cm from the elbow\. The forearm is horizontal and holds a ([\d.]+) kg object in the hand, ([\d.]+) cm from the elbow\. The forearm itself \(([\d.]+) kg\) has its center of mass ([\d.]+) cm from the elbow/
      ))
    ) {
      const [db, mo, dobj, ma, dcm] = m.slice(1).map(Number);
      return checkNum(q, ((mo * dobj + ma * dcm) * g) / db, null, ' N');
    }
    if (
      (m = t.match(
        /A ([\d.]+) N picture hangs from a wire draped over a nail so that each half of the wire makes ([\d.]+)° with the horizontal/
      ))
    )
      return checkNum(q, +m[1] / (2 * Math.sin(+m[2] * PH)), null, ' N');
    if (
      (m = t.match(
        /Two small masses, ([\d.]+) kg at x = ([\d.]+) m and ([\d.]+) kg at x = ([\d.]+) m, are fixed on a very light rod/
      ))
    )
      return checkNum(q, (m[1] * m[2] + m[3] * m[4]) / (+m[1] + +m[3]), null, ' m');
    if (
      (m = t.match(
        /A uniform ([\d.]+) kg plank of length ([\d.]+) m rests on a single support ([\d.]+) m from one end.*A ([\d.]+) kg person stands on the short side/
      ))
    ) {
      const [M, L, d, mp] = m.slice(1).map(Number); // plank's CM sits (L/2 − d) beyond the support on the long side
      return checkNum(q, (M * (L / 2 - d)) / mp, null, ' m');
    }
    if (
      (m = t.match(
        /A = \(([−\d.-]+), ([−\d.-]+)\) and B = \(([−\d.-]+), ([−\d.-]+)\)(?:, both in metres)?\.? (?:What is the angle between A and B|What is the scalar product A · B)/
      ))
    ) {
      const [ax, ay, bx, by] = m.slice(1).map(N),
        dot = ax * bx + ay * by;
      if (/angle between/.test(t)) {
        const c = dot / (Math.hypot(ax, ay) * Math.hypot(bx, by));
        return checkNum(q, Math.acos(c) / PH, null, '°');
      }
      return checkNum(q, dot, null, ' m²');
    }
    if (
      (m = t.match(
        /A = \(([−\d.-]+), ([−\d.-]+)\)(?: m)?\. What is the (x|y)-component of the unit vector pointing along A/
      ))
    ) {
      const ax = N(m[1]),
        ay = N(m[2]);
      return checkNum(q, (m[3] === 'x' ? ax : ay) / Math.hypot(ax, ay), null);
    }
    if (
      (m = t.match(
        /A = \(([−\d.-]+), ([−\d.-]+)\) and B = \(([−\d.-]+), ([−\d.-]+)\)\. What is the (x|y)-component of ([\d.]+)A ([−+-]) ([\d.]+)B/
      ))
    ) {
      const [ax, ay, bx, by] = m.slice(1, 5).map(N),
        k1 = +m[6],
        k2 = (m[7] === '+' ? 1 : -1) * +m[8],
        v = m[5] === 'x' ? k1 * ax + k2 * bx : k1 * ay + k2 * by;
      return checkNum(q, v, null);
    }
    if (
      (m = t.match(
        /Vectors A = \(([−\d.-]+), ([−\d.-]+)\) m and B add to give C = \(([−\d.-]+), ([−\d.-]+)\) m\. What is the (x|y)-component of B/
      ))
    ) {
      const [ax, ay, cx, cy] = m.slice(1, 5).map(N);
      return checkNum(q, m[5] === 'x' ? cx - ax : cy - ay, null, ' m');
    }
    if (
      (m = t.match(
        /Vector P has magnitude ([\d.]+) N at ([\d.]+)° counter-clockwise from \+x\. Vector Q has magnitude ([\d.]+) N at ([\d.]+)° counter-clockwise from \+x\. What is the (magnitude|direction) of P \+ Q/
      ))
    ) {
      const x = m[1] * Math.cos(m[2] * PH) + m[3] * Math.cos(m[4] * PH),
        y = m[1] * Math.sin(m[2] * PH) + m[3] * Math.sin(m[4] * PH);
      if (m[5] === 'magnitude') return checkNum(q, Math.hypot(x, y), null, ' N');
      let a = Math.atan2(y, x) / PH;
      if (a < 0) a += 360;
      return checkNum(q, a, null, '°');
    }
    if (
      (m = t.match(
        /A runner goes ([\d.]+) (km|m) east, then ([\d.]+) \2 north, then ([\d.]+) \2 west\. How far is the runner from the start/
      ))
    )
      return checkNum(q, Math.hypot(m[1] - m[4], m[3]), null, ' ' + m[2]);
    if (
      (m = t.match(
        /A ([\d.]+) kg ball is thrown straight up from a point ([\d.]+) m above the ground at ([\d.]+) m\/s\. Using energy conservation.*how high above the ground/
      ))
    )
      return checkNum(q, +m[2] + (m[3] * m[3]) / (2 * g), null, ' m');
    if (
      (m = t.match(
        /roller-coaster car \(negligible friction\) passes a crest ([\d.]+) m above the ground at ([\d.]+) m\/s\. What is its speed at a point ([\d.]+) m above the ground/
      ))
    )
      return checkNum(q, Math.sqrt(m[2] * m[2] + 2 * g * (m[1] - m[3])), null, ' m/s');
    if (
      (m = t.match(
        /A spring with constant ([\d.]+) N\/m is stretched slowly from ([\d.]+) m beyond its natural length to ([\d.]+) m beyond it/
      ))
    )
      return checkNum(q, 0.5 * m[1] * (m[3] * m[3] - m[2] * m[2]), null, ' J');
    if (
      (m = t.match(
        /A ([\d.]+) kg ball on a light string of length ([\d.]+) m moves in a vertical circle\. What is the minimum kinetic energy it must have at the bottom/
      ))
    )
      return checkNum(q, 2.5 * m[1] * g * m[2], null, ' J');
    if (
      (m = t.match(
        /A ([\d.]+) kg car slows from ([\d.]+) m\/s to ([\d.]+) m\/s while travelling ([\d.]+) m\. What is the magnitude of the average net force/
      ))
    )
      return checkNum(q, (m[1] * (m[2] * m[2] - m[3] * m[3])) / (2 * m[4]), null, ' N');
    if (
      (m = t.match(
        /comet passes closest to a star at ([\d.]+) million km with speed ([\d.]+) km\/s.*farthest point, ([\d.]+) million km away/
      ))
    )
      return checkNum(q, (m[1] * m[2]) / m[3], null, ' km/s');
    if (
      (m = t.match(
        /A ([\d.]+) kg block is dropped from rest from ([\d.]+) m above the top of a vertical spring \(k = ([\d.]+) N\/m\)/
      ))
    ) {
      const [mm, h, k] = m.slice(1).map(Number),
        w = mm * g; // ½kx² = w(h + x)
      return checkNum(q, (w + Math.sqrt(w * w + 2 * k * w * h)) / k, null, ' m');
    }
    if (
      (m = t.match(
        /A force along the x-axis varies with position as F\(x\) = \(([\d.]+) \+ ([\d.]+)x\) N.*from x = ([\d.]+) to x = ([\d.]+) m/
      ))
    )
      return checkNum(q, m[1] * (m[4] - m[3]) + 0.5 * m[2] * (m[4] * m[4] - m[3] * m[3]), null, ' J');
    if (
      (m = t.match(
        /A force on a ([\d.]+) kg object \(initially at rest, no friction\) rises linearly from 0 to ([\d.]+) N as x goes from 0 to ([\d.]+) m, stays at [\d.]+ N from [\d.]+ m to ([\d.]+) m, then falls linearly to 0 at ([\d.]+) m/
      ))
    ) {
      const [mm, F, a, b, c] = m.slice(1).map(Number);
      return checkNum(q, Math.sqrt((2 * (0.5 * F * a + F * (b - a) + 0.5 * F * (c - b))) / mm), null, ' m/s');
    }
    if (
      (m = t.match(
        /A ([\d.]+) kg block slides from rest down a frictionless curved ramp of height ([\d.]+) m onto a horizontal floor\. The floor is rough \(μk = ([\d.]+)\) for ([\d.]+) m, then smooth, ending at a spring \(k = ([\d.]+) N\/m\)/
      ))
    ) {
      const [mm, H, mu, s, k] = m.slice(1).map(Number);
      return checkNum(q, Math.sqrt((2 * mm * g * (H - mu * s)) / k), null, ' m');
    }
    if (
      (m = t.match(
        /A ([\d.]+) kg block sits on a table \(μk = ([\d.]+)\) and is tied by a light string over a frictionless pulley to a ([\d.]+) kg block hanging over the edge\. The system is released from rest\. What is the speed of the blocks after the hanging block has dropped ([\d.]+) m/
      ))
    ) {
      const [m1, mu, m2, d] = m.slice(1).map(Number),
        a = ((m2 - mu * m1) * g) / (m1 + m2);
      return checkNum(q, Math.sqrt(2 * a * d), null, ' m/s');
    }
    if (
      (m = t.match(
        /A ([\d.]+) kg cart moving at ([\d.]+) m\/s on a frictionless track hits a ([\d.]+) kg cart at rest that carries a spring \(k = ([\d.]+) N\/m\)/
      ))
    ) {
      const [m1, v, m2, k] = m.slice(1).map(Number),
        dK = 0.5 * m1 * v * v * (m2 / (m1 + m2));
      return checkNum(q, Math.sqrt((2 * dK) / k), null, ' m');
    }
    if (
      (m = t.match(
        /A (?:[\d.]+ kg )?ball is dropped from ([\d.]+) m onto a hard floor\. Each bounce reaches ([\d.]+)% of the previous bounce's height\. How high does it rise after bounce number (\d+)/
      ))
    )
      return checkNum(q, m[1] * Math.pow(m[2] / 100, +m[3]), null, ' m');
    if (
      (m = t.match(
        /A ([\d.]+) kg block slides from rest down a frictionless ramp from height ([\d.]+) m and sticks to a ([\d.]+) kg block at rest at the bottom\. How high up/
      ))
    )
      return checkNum(q, m[2] * Math.pow(m[1] / (+m[1] + +m[3]), 2), null, ' m');
    if (
      (m = t.match(
        /Two points on a rigid wheel turning at [\d.]+ rad\/s are ([\d.]+) m and ([\d.]+) m from the axle\. What is the ratio/
      ))
    )
      return checkNum(q, Math.max(m[1], m[2]) / Math.min(m[1], m[2]), null);
    if (
      (m = t.match(
        /A light rod pivots about a horizontal axis\. A ([\d.]+) kg mass is attached ([\d.]+) m to the left of the pivot and a ([\d.]+) kg mass is ([\d.]+) m to the right.*angular acceleration/
      ))
    ) {
      const [m1, d1, m2, d2] = m.slice(1).map(Number);
      return checkNum(q, (Math.abs(m2 * d2 - m1 * d1) * g) / (m1 * d1 * d1 + m2 * d2 * d2), null, ' rad/s²');
    }
    if (
      (m = t.match(
        /A ([\d.]+) kg ball hits a wall head-on at ([\d.]+) m\/s and rebounds at ([\d.]+) m\/s\. The contact lasts ([\d.]+) ms/
      ))
    )
      return checkNum(q, (m[1] * (+m[2] + +m[3])) / (m[4] / 1000), null, ' N');
    if (
      (m = t.match(
        /A ([\d.]+) kg particle moves in a straight line at ([\d.]+) m\/s\. The line passes ([\d.]+) m from the origin/
      ))
    )
      return checkNum(q, m[1] * m[2] * m[3], null, ' kg·m²/s');
    if (
      (m = t.match(
        /Two small ([\d.]+) kg masses are mounted on a light rod, one on each side of the axis, each ([\d.]+) m from it\. If both are moved to ([\d.]+) m/
      ))
    )
      return checkNum(q, 2 * m[1] * m[3] * m[3], null, ' kg·m²');
    if (
      (m = t.match(
        /A wheel \(I = ([\d.]+) kg·m²\) turns at ([\d.]+) rad\/s\. A constant torque of ([\d.]+) N·m in the direction of the spin acts for ([\d.]+) s/
      ))
    )
      return checkNum(q, +m[2] + (m[3] * m[4]) / m[1], null, ' rad/s');
    // Frictionless banked curve, three parts
    if (
      (m = t.match(
        /A ([\d.]+) kg car takes a frictionless banked curve of radius ([\d.]+) m with bank angle ([\d.]+)°, travelling at the design speed.*Part ([a-c])\)/
      ))
    ) {
      const [mm, r, th] = m.slice(1, 4).map(Number);
      if (m[4] === 'a') return checkNum(q, Math.sqrt(r * g * Math.tan(th * PH)), null, ' m/s');
      if (m[4] === 'b') return checkNum(q, (mm * g) / Math.cos(th * PH), null, ' N');
      return checkNum(q, mm * g * Math.tan(th * PH), null, ' N');
    }

    // ===== more rotation / momentum / lab extras =====
    if (
      (m = t.match(
        /A flywheel \(I = ([\d.]+) kg·m²\) spins at ([\d.]+) rpm\. A constant friction torque of ([\d.]+) N·m slows it\. How many revolutions/
      ))
    ) {
      const w = (m[2] * 2 * Math.PI) / 60;
      return checkNum(q, (w * w) / (2 * (m[3] / m[1])) / (2 * Math.PI), null, ' rev');
    }
    if (
      (m = t.match(
        /A motor drags a ([\d.]+) kg crate at constant speed ([\d.]+) m\/s up a ([\d.]+)° incline \(μk = ([\d.]+)\)\. The motor is ([\d.]+)% efficient\. What electrical power/
      ))
    )
      return checkNum(
        q,
        (m[1] * g * m[2] * (Math.sin(m[3] * PH) + m[4] * Math.cos(m[3] * PH))) / (m[5] / 100),
        null,
        ' W'
      );
    if (
      (m = t.match(
        /The force on a ([\d.]+) kg ball during a kick rises linearly from 0 to ([\d.]+) N and then drops linearly back to 0, for a total contact time of ([\d.]+) ms\. The ball initially moves at ([\d.]+) m\/s in the direction of the kick\. What is its speed afterwards/
      ))
    )
      return checkNum(q, +m[4] + (0.5 * m[2] * (m[3] / 1000)) / m[1], null, ' m/s');
    if (
      (m = t.match(
        /A mass–spring student plots T² \(s²\) against mass m \(kg\) and finds a slope of ([\d.]+) s²\/kg\. What is the spring constant/
      ))
    )
      return checkNum(q, (4 * Math.PI * Math.PI) / m[1], null, ' N/m');
    if (
      (m = t.match(
        /A uniform disk \(mass ([\d.]+) kg, radius ([\d.]+) m\) rotates about its central axle\. A rope wrapped around the rim is pulled with a constant ([\d.]+) N tangential force for ([\d.]+) s, starting from rest\. What is the disk's angular speed/
      ))
    )
      return checkNum(q, ((m[3] * m[2]) / (0.5 * m[1] * m[2] * m[2])) * m[4], null, ' rad/s');
    if (
      (m = t.match(
        /A uniform disk \(mass ([\d.]+) kg, radius ([\d.]+) m\) rotates about its central axle\. A rope wrapped around the rim is pulled with a constant ([\d.]+) N tangential force for ([\d.]+) s, starting from rest\. How many revolutions/
      ))
    ) {
      const al = (m[3] * m[2]) / (0.5 * m[1] * m[2] * m[2]);
      return checkNum(q, (0.5 * al * m[4] * m[4]) / (2 * Math.PI), null, ' rev');
    }
    if (
      (m = t.match(
        /combined moment of inertia ([\d.]+) kg·m², initially at rest\) holds a bicycle wheel \(I = ([\d.]+) kg·m²\) spinning at ([\d.]+) rad\/s about a vertical axis, then flips the axis 180°/
      ))
    )
      return checkNum(q, (2 * m[2] * m[3]) / m[1], null, ' rad/s');
    if (
      (m = t.match(
        /A merry-go-round \(uniform disk, ([\d.]+) kg, radius ([\d.]+) m\) is initially at rest\. A ([\d.]+) kg child runs tangentially at ([\d.]+) m\/s and jumps onto the rim/
      ))
    ) {
      const [M, R, mc, v] = m.slice(1).map(Number);
      return checkNum(q, (mc * v * R) / (0.5 * M * R * R + mc * R * R), null, ' rad/s');
    }
    if (
      (m = t.match(
        /A ([\d.]+) kg person stands at one end of a ([\d.]+) kg boat that is at rest on still water.*walks ([\d.]+) m toward the other end, relative to the boat/
      ))
    )
      return checkNum(q, (m[1] * m[3]) / (+m[1] + +m[2]), null, ' m');
    if (
      (m = t.match(
        /With (\d+) readings the standard uncertainty of the mean is ([\d.]+) units\. If you take (\d+) readings instead/
      ))
    )
      return checkNum(q, m[2] * Math.sqrt(m[1] / m[3]), 0.01, ' units'); // inputs are shown to 3 s.f.
    if (
      (m = t.match(
        /A pendulum has L = ([\d.]+) ± ([\d.]+) m and period T = ([\d.]+) ± ([\d.]+) s\. Using g = 4π²L\/T², what is the uncertainty in g/
      ))
    ) {
      const [L, dL, T, dT] = m.slice(1).map(Number);
      return checkNum(q, ((4 * Math.PI * Math.PI * L) / (T * T)) * Math.hypot(dL / L, (2 * dT) / T), 0.01, ' m/s²'); // inputs are shown to 3 s.f.
    }
    // Least-squares line through listed points
    if (
      (m = t.match(
        /fitted to these data \(x: ([\d., ]+); y: ([\d., ]+)\)\. What is the (intercept c|slope m|residual \(measured − fitted\) at x = ([\d.]+))/
      ))
    ) {
      const xs = m[1].split(',').map(Number),
        ys = m[2].split(',').map(Number),
        mx = mean(xs),
        my = mean(ys);
      let sxy = 0,
        sxx = 0;
      xs.forEach((x, i) => {
        sxy += (x - mx) * (ys[i] - my);
        sxx += (x - mx) ** 2;
      });
      const sl = sxy / sxx,
        ic = my - sl * mx;
      if (m[3].startsWith('slope')) return checkNum(q, sl, null);
      if (m[3].startsWith('intercept')) return checkNum(q, ic, null);
      const xi = +m[4],
        r = ys[xs.indexOf(xi)] - (ic + sl * xi);
      return Math.abs(r) < 1e-9 ? null : checkNum(q, r, null);
    }
    if (
      (m = t.match(
        /least-squares line through a data set is y = ([−\d.-]+)x ([+−-]) ([\d.]+)\. At x = ([\d.]+) the measured value is y = ([\d.]+)\. What is the residual/
      ))
    ) {
      const sl = N(m[1]),
        c = (m[2] === '+' ? 1 : -1) * m[3],
        r = m[5] - (sl * m[4] + c);
      return Math.abs(r) < 1e-9 ? null : checkNum(q, r, null);
    }
    if (
      (m = t.match(
        /A measurement gives ([\d.]+) with an uncertainty of ([\d.]+)\. Quoting the uncertainty to one significant figure, which is the properly reported result/
      ))
    ) {
      const u = +(+m[2]).toPrecision(1),
        dec = Math.max(0, -Math.floor(Math.log10(u)));
      return checkText(q, `${(+m[1]).toFixed(dec)} ± ${u.toFixed(dec)}`);
    }
    // t′ verdicts: below 1 agree, above 3 disagree, in between inconclusive
    {
      let tp = null;
      if ((m = t.match(/Two measurements give t′ = ([\d.]+)\. What can you conclude/))) tp = +m[1];
      else if ((m = t.match(/comparing ([\d.]+) ± ([\d.]+) with ([\d.]+) ± ([\d.]+)\? ?$/)))
        tp = Math.abs(m[1] - m[3]) / Math.hypot(m[2], m[4]);
      if (tp != null) {
        const truth = s => {
          if (/inconclusive|unclear/.test(s)) return tp >= 1 && tp <= 3;
          if (/indistinguishable|^The results agree/.test(s)) return tp < 1;
          if (/disagree|very unlikely/.test(s)) return tp > 3;
          return false;
        };
        const os = options(q).filter(o => o.key !== 'nota'),
          trues = os.filter(o => truth(o.text));
        if (isNota(q))
          return trues.length ? `nota marked but "${trues[0].text}" is right (t′ = ${tp.toFixed(2)})` : true;
        const mk = os.find(o => o.correct);
        if (!mk || !truth(mk.text)) return `marked "${mk && mk.text}" but t′ = ${tp.toFixed(2)}`;
        return trues.length > 1 ? 'two options are right' : true;
      }
    }

    // ===== units and significant figures =====
    if ((m = t.match(/^(?:Convert )?([\d.]+) (\S+?)(?: to | in )(\S+?)[.?]$/))) {
      const f = unitFactor(m[2]) / unitFactor(m[3]);
      if (!Number.isFinite(f)) return null;
      return checkNum(q, +m[1] * f, 0.006);
    }
    if ((m = t.match(/^([\d.]+) ([×÷]) ([\d.]+) should be reported as/))) {
      if (/^\d+0$/.test(m[1]) || /^\d+0$/.test(m[3])) return null; // trailing zeros of a whole number: sf ambiguous
      const a = +m[1],
        b = +m[3],
        sf = Math.min(sfOf(m[1]), sfOf(m[3])),
        r = m[2] === '×' ? a * b : a / b;
      {
        let w = r.toPrecision(sf);
        if (/e/.test(w)) w = String(+w);
        return checkText(q, w);
      }
    }
    if ((m = t.match(/^([\d.]+) ([+−-]) ([\d.]+) should be reported as/))) {
      const r = m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3],
        d = Math.min(decOf(m[1]), decOf(m[3]));
      return checkText(q, r.toFixed(d));
    }
    if ((m = t.match(/^How many significant figures in ([\d.]+)\?/))) {
      if (!m[1].includes('.') && /0$/.test(m[1])) return null; // ambiguous trailing zeros
      return correctNum(q) === sfOf(m[1]) || `marked ${correctNum(q)}, but ${m[1]} has ${sfOf(m[1])}`;
    }

    // ===== PHYS 121L: statistics, propagation, t′, fits =====
    if (
      (m = t.match(
        /readings (?:of a period )?\(s\): ([\d., ]+?)(?:, σ = ([\d.]+) s)?[.,:]? ?(?:What is the (mean|uncertainty in the mean)|what is the standard deviation)/
      )) ||
      (m = t.match(/mean of these \d+ readings \(s\): ([\d., ]+)\?/))
    ) {
      const xs = m[1].split(',').map(s => +s.trim());
      if (/What is the mean/.test(t)) return checkNum(q, mean(xs), null, ' s');
      if (/standard deviation/.test(t)) return checkNum(q, sd(xs), null, ' s');
      if (/uncertainty in the mean/.test(t)) return checkSF(q, sd(xs) / Math.sqrt(xs.length), 1, ' s');
    }
    if (
      (m = t.match(
        /([a-zA-Zρ]) = (?:x|a) \+ (?:y|b) with (?:x|a) = ([\d.]+) ± ([\d.]+)(?: \S+)? and (?:y|b) = ([\d.]+) ± ([\d.]+)/
      )) ||
      (m = t.match(/s = x \+ y with x = ([\d.]+) ± ([\d.]+) and y = ([\d.]+) ± ([\d.]+)/))
    ) {
      const v = m.slice(-4).map(Number);
      return checkSF(q, Math.hypot(v[1], v[3]), /^s = x/.test(t) ? 2 : 1, /^s = x/.test(t) ? '' : ' (δL)');
    }
    if ((m = t.match(/q = xy with x = ([\d.]+) ± ([\d.]+) and y = ([\d.]+) ± ([\d.]+)/))) {
      const [x, dx, y, dy] = m.slice(1).map(Number);
      return checkSF(q, x * y * Math.hypot(dx / x, dy / y), 2);
    }
    if ((m = t.match(/ρ = m\/V with m = ([\d.]+) ± ([\d.]+) kg and V = ([\d.]+) ± ([\d.]+) m³/))) {
      const [mm, dm, V, dV] = m.slice(1).map(Number);
      return checkSF(q, (mm / V) * Math.hypot(dm / mm, dV / V), 1, ' kg/m³');
    }
    if ((m = t.match(/f = x\^(\d+(?:\/\d+)?) with x = ([\d.]+) ± ([\d.]+)\. What is δf/))) {
      const n = m[1].includes('/') ? +m[1].split('/')[0] / +m[1].split('/')[1] : +m[1];
      return checkSF(q, Math.abs(n) * Math.pow(+m[2], n - 1) * +m[3], 1);
    }
    if (
      (m = t.match(
        /length ([\d.]+) m \(negligible uncertainty\) has period T = ([\d.]+) ± ([\d.]+) s\. Using g = 4π²L\/T², what is δg/
      ))
    ) {
      const [L, T, dT] = m.slice(1).map(Number);
      return checkSF(q, ((4 * Math.PI ** 2 * L) / T ** 2) * ((2 * dT) / T), 1, ' m/s²');
    }
    if (
      (m = t.match(
        /Pendulum lab: L = ([\d.]+) ± ([\d.]+) m, T = ([\d.]+) ± ([\d.]+) s\. With g = 4π²L\/T², what is the uncertainty δg/
      ))
    ) {
      const [L, dL, T, dT] = m.slice(1).map(Number);
      return checkSF(q, ((4 * Math.PI ** 2 * L) / T ** 2) * Math.hypot(dL / L, (2 * dT) / T), 2, ' m/s²');
    }
    if (
      (m = t.match(
        /(?:Your measured g|Compare A) = ([\d.]+) ± ([\d.]+)(?: m\/s²)?\.? (?:Accepted g|and B) = ([\d.]+) ± ([\d.]+)/
      ))
    ) {
      const [a, da, b, db] = m.slice(1).map(Number);
      return checkSF(q, Math.abs(a - b) / Math.hypot(da, db), 2);
    }
    if (
      (m = t.match(
        /A plot of T² \(s²\) against L \(m\) for a pendulum gives a slope of ([\d.]+) s²\/m\. What value of g/
      ))
    )
      return checkNum(q, (4 * Math.PI ** 2) / +m[1], null, ' m/s²');
    if (
      (m = t.match(
        /Hanging masses m \(kg\) are plotted against spring extension x \(m\)\. The slope is ([\d.]+) kg\/m\. What is the spring constant/
      ))
    )
      return checkNum(q, +m[1] * g, null, ' N/m');
    return null;
  };
  // g: taken from the prompt when it states one; otherwise accept either 9.81 (course files) or 9.8 (newer extras).
  // A question passes if the marked answer is right for either value (the two differ by 0.1%, below any shown precision
  // except at rounding boundaries).
  const phys = q => {
    const t = strip(q.prompt),
      m = t.match(/g = ([\d.]+)/);
    if (m) return physAt(q, +m[1]);
    const r1 = physAt(q, 9.81);
    if (r1 === true || r1 == null) return r1;
    return physAt(q, 9.8) === true ? true : r1;
  };

  const projOnly = q => phys(q);
  check('phys_proj', projOnly);
  for (const k of [
    'kin',
    'graph',
    'vec',
    'units',
    'rel',
    'circ',
    'incline',
    'atwood',
    'newton',
    'bank',
    'work',
    'energy',
    'mom',
    'rot',
    'rotb',
    'roll',
    'angmom',
    'equil',
    'lab'
  ])
    check('phys_' + k, phys);
  for (const k of ['stats', 'prop', 'tprime', 'linfit', 'unc', 'nonlin', 'expts']) check('phlab_' + k, phys);
})();
