// Extra PHYS 121 question generators, part 2 (topics bank, work, energy, mom, rot, rotb, roll, angmom, equil, lab). Loads after xtra_phys and before examfmt.
// Owner: the PHYS 121 squad (PHYS-DRILL-B). Everything here is written from scratch; g = 9.8 m/s².
(() => {
  const g = 9.8;
  const f3 = x => sig(x, 3);
  const dg = x => (x * 180) / Math.PI;
  const rd = x => (x * Math.PI) / 180;
  const rr = (a, b, d = 1) => round(R(a * 10 ** d, b * 10 ** d) / 10 ** d, d);
  const SHP = [
    ['thin hoop', 1],
    ['uniform solid disk (cylinder)', 0.5],
    ['uniform solid sphere', 0.4],
    ['thin spherical shell', 2 / 3]
  ];
  const cname = c => (c === 1 ? 'MR²' : c === 0.5 ? '½MR²' : c === 0.4 ? '⅖MR²' : '⅔MR²');
  const ok = (a, ...w) => w.filter(x => isFinite(x) && Math.abs(x - a) > Math.max(0.05 * Math.abs(a), 1e-9));
  // tidy float noise such as 0.6799999999999999 in prompts, steps and options
  const fixN = t => (typeof t === 'string' ? t.replace(/\d+\.\d{7,}/g, m => String(+Number(m).toPrecision(6))) : t);
  const clean1 = q => {
    q.prompt = fixN(q.prompt);
    q.steps = (q.steps || []).map(fixN);
    q.hint = fixN(q.hint);
    q.options.forEach(o => (o.html = fixN(o.html)));
    if (q.num && q.num.show) q.num.show = fixN(q.num.show).replace(/ °/g, '°');
    if (q.num && q.num.post) q.num.post = q.num.post.replace(/^ °/, '°');
    q.options.forEach(o => (o.html = o.html.replace(/ °/g, '°')));
    return q;
  };
  const cl = f => () => {
    const q = f();
    (q.multi || [q]).forEach(clean1);
    return q;
  };

  // ================= BANKED CURVES & LOOPS =================
  function gBank2() {
    const v = R(0, 11);
    if (v === 0) {
      const r = R(30, 150),
        th = pick([8, 10, 12, 15, 18, 20, 25, 30]);
      const vv = Math.sqrt(r * g * Math.tan(rd(th)));
      return pn(
        `A highway curve of radius ${r} m is banked at ${th}°. Ignoring friction, at what speed can a car take the curve without relying on friction?`,
        vv,
        'm/s',
        ok(
          vv,
          Math.sqrt(r * g * Math.sin(rd(th))),
          Math.sqrt(r * g * Math.cos(rd(th))),
          Math.sqrt(r * g),
          r * g * Math.tan(rd(th))
        ),
        [
          'Without friction only the normal force provides the centripetal force: N cos θ = mg and N sin θ = mv²/r.',
          `Divide: tan θ = v²/(rg), so v = √(rg tan θ) = √(${r}·9.8·tan ${th}°) = ${f3(vv)} m/s.`
        ]
      );
    }
    if (v === 1) {
      let r, vv, t;
      do {
        r = R(40, 200);
        vv = R(12, 30);
        t = (vv * vv) / (r * g);
      } while (t < 0.1 || t > 1);
      const th = dg(Math.atan(t));
      return pn(
        `A frictionless banked track of radius ${r} m is designed so that cars travelling ${vv} m/s stay on the curve with no sideways force from the road surface other than the normal force. What bank angle does it need?`,
        th,
        '°',
        ok(
          th,
          dg(Math.asin(Math.min(1, t))),
          dg(Math.atan((vv * vv) / r)),
          dg(Math.atan(1 / t)),
          dg(Math.atan(vv / (r * g)))
        ),
        [
          'Ideal banking: tan θ = v²/(rg) (the mass cancels).',
          `tan θ = ${vv}²/(${r}·9.8) = ${f3(t)}, so θ = ${f3(th)}°.`
        ]
      );
    }
    if (v === 2) {
      const m = R(8, 18) * 100,
        th = pick([8, 10, 12, 15, 18, 20, 25]);
      const N = (m * g) / Math.cos(rd(th));
      return pn(
        `A ${m} kg car goes around a frictionless banked curve (bank angle ${th}°) at exactly the speed for which no friction is needed. What is the magnitude of the normal force on the car?`,
        N,
        'N',
        ok(N, m * g, m * g * Math.cos(rd(th)), m * g * Math.tan(rd(th)), (m * g) / Math.sin(rd(th))),
        [
          'Vertical: N cos θ = mg (no vertical acceleration).',
          `N = mg/cos θ = ${m}·9.8/cos ${th}° = ${f3(N)} N, which is a bit larger than the weight.`
        ]
      );
    }
    if (v === 3) {
      const th = pick([10, 12, 15, 18, 20, 25]),
        mu = rr(2, 7, 1) / 10,
        r = R(40, 180);
      const t = Math.tan(rd(th));
      if (mu * t >= 1) return gBank2();
      const vm = Math.sqrt((r * g * (t + mu)) / (1 - mu * t));
      return pn(
        `A curve of radius ${r} m is banked at ${th}°. The coefficient of static friction between tires and road is ${mu}. What is the largest speed at which a car can take the curve without sliding up the bank?`,
        vm,
        'm/s',
        ok(
          vm,
          Math.sqrt(r * g * (t + mu)),
          Math.sqrt(r * g * mu),
          Math.sqrt(r * g * t),
          Math.sqrt((r * g * (t - mu)) / (1 + mu * t)),
          Math.sqrt((r * g * (t + mu)) / (1 + mu * t))
        ),
        [
          'At the top speed friction points down the slope. Horizontal: N sin θ + μN cos θ = mv²/r. Vertical: N cos θ − μN sin θ = mg.',
          'Divide: v² = rg (sin θ + μ cos θ)/(cos θ − μ sin θ) = rg (tan θ + μ)/(1 − μ tan θ).',
          `v = √(${r}·9.8·(${f3(t)} + ${mu})/(1 − ${mu}·${f3(t)})) = ${f3(vm)} m/s.`
        ]
      );
    }
    if (v === 4) {
      const th = pick([20, 25, 30, 35]),
        mu = rr(1, 3, 1) / 10,
        r = R(40, 150);
      const t = Math.tan(rd(th));
      if (t <= mu + 0.05) return gBank2();
      const vm = Math.sqrt((r * g * (t - mu)) / (1 + mu * t));
      return pn(
        `A road curve of radius ${r} m is banked at ${th}° and the coefficient of static friction is ${mu}. Below what speed would a car start to slide down the bank (the minimum speed)?`,
        vm,
        'm/s',
        ok(
          vm,
          Math.sqrt(r * g * (t - mu)),
          Math.sqrt((r * g * (t + mu)) / (1 - mu * t)),
          Math.sqrt(r * g * t),
          Math.sqrt(r * g * mu)
        ),
        [
          'At the lowest speed the car tends to slide down, so friction points up the slope: N sin θ − μN cos θ = mv²/r and N cos θ + μN sin θ = mg.',
          'v² = rg (tan θ − μ)/(1 + μ tan θ).',
          `v = √(${r}·9.8·(${f3(t)} − ${mu})/(1 + ${mu}·${f3(t)})) = ${f3(vm)} m/s.`
        ]
      );
    }
    if (v === 5) {
      const r = rr(4, 20, 1);
      const vt = Math.sqrt(r * g),
        vb = Math.sqrt(5 * r * g);
      const bottom = Math.random() < 0.5;
      return pn(
        `A small cart runs on the inside of a vertical circular loop of radius ${r} m. ${bottom ? 'What is the minimum speed it must have at the BOTTOM of the loop to stay on the track all the way round? (frictionless)' : 'What is the minimum speed it must have at the TOP of the loop to stay on the track?'}`,
        bottom ? vb : vt,
        'm/s',
        bottom
          ? ok(vb, vt, Math.sqrt(3 * r * g), Math.sqrt(4 * r * g), Math.sqrt(2 * r * g))
          : ok(vt, vb, r * g, Math.sqrt(2 * r * g), Math.sqrt((r * g) / 2)),
        bottom
          ? [
              'Top: the least speed has N = 0, so mg = mv²/r, v<sub>top</sub>² = rg.',
              `Energy from bottom to top (rise 2r): v<sub>b</sub>² = v<sub>t</sub>² + 4rg = 5rg.`,
              `v<sub>b</sub> = √(5·${r}·9.8) = ${f3(vb)} m/s.`
            ]
          : [
              'At the very top with N = 0 gravity alone supplies the centripetal force: mg = mv²/r.',
              `v = √(rg) = √(${r}·9.8) = ${f3(vt)} m/s.`
            ]
      );
    }
    if (v === 6) {
      const r = rr(3, 9, 1),
        m = (R(30, 90) / 10) * 10;
      const h = round((r * rr(26, 40, 1)) / 10, 1);
      const v2 = 2 * g * (h - 2 * r);
      const N = m * (v2 / r - g);
      return pn(
        `A ${m} kg cart is released from rest at height ${h} m above the bottom of a frictionless vertical loop of radius ${r} m. What is the magnitude of the normal force from the track on the cart at the top of the loop?`,
        N,
        'N',
        ok(N, (m * v2) / r, m * (v2 / r + g), m * g, m * ((2 * g * h) / r - g), (m * (v2 / r - g)) / 2),
        [
          `Energy: the top of the loop is 2r = ${f3(2 * r)} m above the bottom, so the cart has dropped h − 2r = ${f3(h - 2 * r)} m and v² = 2g(h − 2r) = ${f3(v2)} m²/s².`,
          'At the top both N and mg point down (toward the center): N + mg = mv²/r.',
          `N = m(v²/r − g) = ${m}(${f3(v2 / r)} − 9.8) = ${f3(N)} N.`
        ]
      );
    }
    if (v === 7) {
      const r = rr(2, 12, 1);
      const k = pick([2, 2.5, 3]);
      return pn(
        `What is the minimum release height above the bottom of the track, for a small block sliding without friction, so that it just makes it around the top of a vertical loop of radius ${r} m? (The block stays in contact with the track.)`,
        2.5 * r,
        'm',
        ok(2.5 * r, 2 * r, 3 * r, 5 * r, 1.5 * r),
        [
          'At the top: mg = mv²/r gives v² = rg.',
          'Energy: mgh = mg(2r) + ½mv² = 2mgr + ½mrg = 2.5 mgr.',
          `h = 2.5r = 2.5·${r} = ${f3(2.5 * r)} m.`
        ]
      );
    }
    if (v === 8) {
      const vv = R(20, 80),
        r = R(150, 500);
      const ratio = 1 + (vv * vv) / (r * g);
      return pn(
        `A pilot flies a ${vv} m/s circular pull-out at the bottom of a dive with radius ${r} m. The seat pushes up on the pilot with a force equal to how many times the pilot's weight?`,
        ratio,
        '× weight',
        ok(ratio, ratio - 1, (vv * vv) / (r * g) - 1, 1 + vv / (r * g), 2 * ratio),
        [
          'At the bottom the net force points up toward the center: N − mg = mv²/r.',
          `N/(mg) = 1 + v²/(rg) = 1 + ${vv}²/(${r}·9.8) = ${f3(ratio)}.`
        ]
      );
    }
    if (v === 9) {
      const r = R(30, 120);
      const vc = Math.sqrt(r * g);
      const sp = R(10, Math.floor(vc * 0.9));
      const m = R(8, 16) * 100;
      const N = m * (g - (sp * sp) / r);
      return pn(
        `A ${m} kg car crosses the top of a circular hill of radius ${r} m at ${sp} m/s. What is the normal force from the road on the car at the crest?`,
        N,
        'N',
        ok(N, m * g, m * (g + (sp * sp) / r), (m * sp * sp) / r, m * g - (m * sp) / r),
        [
          'At the crest the center of the circle is below. Net force down: mg − N = mv²/r.',
          `N = m(g − v²/r) = ${m}(9.8 − ${f3((sp * sp) / r)}) = ${f3(N)} N. (It would reach zero at v = √(rg) = ${f3(vc)} m/s.)`
        ]
      );
    }
    if (v === 10) {
      const L = (rr(10, 30, 1) / 10) * 1,
        th = pick([15, 20, 25, 30, 35, 40]);
      const T = 2 * Math.PI * Math.sqrt((L * Math.cos(rd(th))) / g);
      return pn(
        `A small ball on a light string of length ${L} m moves in a horizontal circle (a conical pendulum) with the string making ${th}° with the vertical. What is the period of the motion?`,
        T,
        's',
        ok(
          T,
          2 * Math.PI * Math.sqrt(L / g),
          2 * Math.PI * Math.sqrt((L * Math.sin(rd(th))) / g),
          (2 * Math.PI * Math.sqrt((L * Math.cos(rd(th))) / g)) / 2,
          Math.sqrt((L * Math.cos(rd(th))) / g)
        ),
        [
          'Vertical: T cos θ = mg. Horizontal: T sin θ = mv²/r with r = L sin θ.',
          'So v² = rg tan θ and v = 2πr/period, which gives period = 2π√(L cos θ/g).',
          `period = 2π√(${L}·cos ${th}°/9.8) = ${f3(T)} s.`
        ]
      );
    }
    const mu = (rr(3, 9, 1) / 10) * 1,
      r = R(20, 120);
    return Math.random() < 0.5
      ? pn(
          `A car goes around a flat (unbanked) curve of radius ${r} m. The coefficient of static friction is ${mu}. What is the maximum speed without skidding?`,
          Math.sqrt(mu * r * g),
          'm/s',
          ok(Math.sqrt(mu * r * g), mu * r * g, Math.sqrt(r * g), Math.sqrt(mu * r * g) * 2, Math.sqrt((r * g) / mu)),
          [
            'Friction is the only horizontal force: μmg = mv²/r.',
            `v = √(μrg) = √(${mu}·${r}·9.8) = ${f3(Math.sqrt(mu * r * g))} m/s.`
          ]
        )
      : (() => {
          const vv = R(10, 25),
            r2 = R(60, 160);
          const need = (vv * vv) / (r2 * g);
          return pn(
            `A car must take a flat curve of radius ${r2} m at ${vv} m/s. What is the smallest coefficient of static friction that will keep it on the road?`,
            need,
            '',
            ok(need, vv / (r2 * g), (vv * vv) / r2, 1 / need, Math.sqrt(need)),
            ['Friction supplies the centripetal force: μmg ≥ mv²/r.', `μ ≥ v²/(rg) = ${vv}²/(${r2}·9.8) = ${f3(need)}.`]
          );
        })();
  }
  const BANK_MC = [
    {
      q: 'A car goes around a frictionless banked curve at exactly the design speed. If the car were twice as heavy (same speed, same curve), what would happen?',
      a: 'It would still stay on the curve without friction.',
      w: [
        'It would slide up the bank.',
        'It would slide down the bank.',
        'It would need twice the bank angle.',
        'It would need friction to act up the slope.'
      ],
      e: 'The ideal condition tan θ = v²/(rg) does not contain the mass; N and the horizontal component of N both scale with m.'
    },
    {
      q: 'A car on a banked curve with friction travels slower than the design speed. In which direction does the friction force on the tires point?',
      a: 'Up the slope (the car tends to slide down the bank).',
      w: [
        'Down the slope.',
        'Straight down.',
        'Along the direction of motion.',
        'There is no friction force at any speed other than the design speed.'
      ],
      e: 'Below the design speed the normal force alone would pull the car toward the center more than the circle needs, so the car tends to slide down the bank; static friction points up the slope to prevent that.'
    },
    {
      q: 'A car goes around a banked curve faster than the design speed and does not skid. The friction force on the tires points…',
      a: 'down the slope.',
      w: ['up the slope.', 'in the direction of motion.', 'opposite to the direction of motion.', 'vertically upward.'],
      e: 'Above the design speed the car tends to slide up the bank (outward), so static friction points down the slope, adding to the inward push.'
    },
    {
      q: 'On a frictionless banked curve at its design speed, the normal force on the car compared with its weight is…',
      a: 'larger than the weight, N = mg/cos θ.',
      w: ['equal to the weight.', 'smaller than the weight, N = mg cos θ.', 'zero.', 'equal to mv²/r.'],
      e: 'N must have a vertical component mg: N cos θ = mg, so N = mg/cos θ &gt; mg.'
    },
    {
      q: 'A rider moves around the inside of a vertical loop. At the top, the rider feels "weightless" when…',
      a: 'the normal force is zero, so v² = rg.',
      w: [
        'the speed is zero.',
        'the normal force equals mg.',
        'the speed is √(2rg).',
        'the centripetal force is zero.'
      ],
      e: 'With N = 0 the only force is gravity, and it supplies exactly the centripetal force: mg = mv²/r.'
    },
    {
      q: 'A cart travels at a steady speed around a vertical loop (assume it is driven to keep the speed constant). Where is the normal force from the track largest?',
      a: 'At the bottom of the loop.',
      w: [
        'At the top of the loop.',
        'At the side points, at the height of the center.',
        'It is the same everywhere.',
        'At the point just after the entrance, where the track is flat.'
      ],
      e: 'At the bottom N − mg = mv²/r so N = mg + mv²/r; at the top N + mg = mv²/r gives the smallest value.'
    },
    {
      q: 'A car goes over the top of a rounded hill. As its speed increases, the normal force from the road at the crest…',
      a: 'decreases, and it reaches zero at v = √(rg).',
      w: [
        'increases, since the car pushes harder.',
        'stays equal to mg.',
        'stays equal to mv²/r.',
        'becomes larger than mg.'
      ],
      e: 'At the crest mg − N = mv²/r, so N = m(g − v²/r) shrinks as v grows.'
    },
    {
      q: 'To raise the design speed of a banked curve of fixed radius, engineers should…',
      a: 'increase the bank angle.',
      w: [
        'decrease the bank angle.',
        'make the road surface smoother.',
        'increase the radius of the curve only.',
        'make the cars heavier.'
      ],
      e: 'tan θ = v²/(rg): for fixed r, a larger design speed needs a larger tan θ, so a steeper bank.'
    }
  ];
  const gBankMc = xBank(BANK_MC);
  function gBankMulti() {
    const r = R(50, 150),
      th = pick([10, 12, 15, 18, 20]),
      m = R(8, 16) * 100;
    const v1 = Math.sqrt(r * g * Math.tan(rd(th)));
    const N = (m * g) / Math.cos(rd(th));
    const Fc = (m * v1 * v1) / r;
    return multi(
      `A ${m} kg car takes a frictionless banked curve of radius ${r} m with bank angle ${th}°, travelling at the design speed.`,
      [
        {
          ...pn('What is the design speed?', v1, 'm/s', ok(v1, Math.sqrt(r * g), Math.sqrt(r * g * Math.sin(rd(th)))), [
            `tan θ = v²/(rg) → v = √(${r}·9.8·tan ${th}°) = ${f3(v1)} m/s.`
          ])
        },
        {
          ...pn('What is the normal force on the car?', N, 'N', ok(N, m * g, m * g * Math.cos(rd(th))), [
            `N cos θ = mg → N = ${m}·9.8/cos ${th}° = ${f3(N)} N.`
          ])
        },
        {
          ...pn('What net (centripetal) force acts on the car?', Fc, 'N', ok(Fc, N, m * g, m * g * Math.sin(rd(th))), [
            `F<sub>c</sub> = mv²/r = ${m}·${f3(v1 * v1)}/${r} = ${f3(Fc)} N, which also equals mg tan θ = ${f3(m * g * Math.tan(rd(th)))} N.`
          ])
        }
      ]
    );
  }
  xAdd('phys', 'bank', 0.6, cl(gBank2), cl(gBank2), cl(gBankMc), cl(gBankMulti));

  // ================= WORK & POWER =================
  function gWork2() {
    const v = R(0, 10);
    if (v === 0) {
      let m, F, ph, mu, d, wn;
      do {
        m = R(10, 40);
        F = R(60, 160);
        ph = pick([15, 20, 25, 30, 35, 40]);
        mu = rr(1, 3, 1) / 10;
        d = R(3, 12);
        wn = F * Math.cos(rd(ph)) - mu * (m * g - F * Math.sin(rd(ph)));
      } while (wn <= 5 || F * Math.sin(rd(ph)) >= m * g);
      const WF = F * d * Math.cos(rd(ph)),
        fk = mu * (m * g - F * Math.sin(rd(ph))),
        Wf = -fk * d,
        Wn = WF + Wf,
        vf = Math.sqrt((2 * Wn) / m);
      const ask = R(0, 2);
      const q = `A ${m} kg crate starts at rest on a rough floor (μ<sub>k</sub> = ${mu}). A rope pulls on it with a ${F} N force directed ${ph}° above the horizontal while the crate moves ${d} m. `;
      if (ask === 0)
        return pn(q + 'How much work does the friction force do?', Wf, 'J', ok(Wf, -mu * m * g * d, WF, Wn, -WF), [
          `The rope's upward pull lowers the normal force: N = mg − F sin φ = ${f3(m * g - F * Math.sin(rd(ph)))} N.`,
          `f = μN = ${f3(fk)} N, and friction opposes the motion: W = −f d = ${f3(Wf)} J.`
        ]);
      if (ask === 1)
        return pn(
          q + 'How much total (net) work is done on the crate?',
          Wn,
          'J',
          ok(Wn, WF, Wf, F * d - fk * d, WF + mu * m * g * d),
          [
            `W<sub>rope</sub> = F d cos φ = ${f3(WF)} J.`,
            `N = mg − F sin φ, so W<sub>f</sub> = −μN d = ${f3(Wf)} J.`,
            `W<sub>net</sub> = ${f3(WF)} + (${f3(Wf)}) = ${f3(Wn)} J (gravity and the normal force do no work).`
          ]
        );
      return pn(
        q + 'What is its speed after moving that distance?',
        vf,
        'm/s',
        ok(vf, Math.sqrt((2 * WF) / m), Math.sqrt((2 * (F * d - fk * d)) / m), Wn / m),
        [
          `W<sub>rope</sub> = F d cos φ = ${f3(WF)} J. N = mg − F sin φ gives f = ${f3(fk)} N, so W<sub>f</sub> = ${f3(Wf)} J.`,
          `Work-energy: W<sub>net</sub> = ${f3(Wn)} J = ½mv².`,
          `v = √(2W/m) = ${f3(vf)} m/s.`
        ]
      );
    }
    if (v === 1) {
      const k = R(2, 12) * 100,
        x1 = (rr(1, 8, 1) / 100) * 10,
        x2 = round(x1 + ((rr(5, 15, 1) / 100) * 10) / 10, 3);
      const W = 0.5 * k * (x2 * x2 - x1 * x1);
      return pn(
        `A spring with constant ${k} N/m is stretched slowly from ${f3(x1)} m beyond its natural length to ${f3(x2)} m beyond it. How much work does the stretching force do?`,
        W,
        'J',
        ok(W, 0.5 * k * (x2 - x1) ** 2, 0.5 * k * x2 * x2, k * (x2 - x1) * x2, k * (x2 * x2 - x1 * x1)),
        [
          'The spring force is F = kx, so the work is the area under F(x): W = ½k(x₂² − x₁²).',
          `W = ½·${k}·(${f3(x2)}² − ${f3(x1)}²) = ${f3(W)} J.`
        ]
      );
    }
    if (v === 2) {
      const A = R(2, 12),
        B = R(2, 10),
        X = R(2, 6);
      const W = A * X + (B * X * X) / 2;
      return pn(
        `A force along the x-axis varies with position as F(x) = (${A} + ${B}x) N, with x in meters. How much work does it do on an object moving from x = 0 to x = ${X} m?`,
        W,
        'J',
        ok(W, (A + B * X) * X, A * X + B * X * X, (A + (B * X) / 2) * X * 2, (B * X * X) / 2),
        ['W = ∫F dx = A x + ½B x².', `W = ${A}·${X} + ½·${B}·${X}² = ${f3(W)} J.`]
      );
    }
    if (v === 3) {
      const m = R(40, 120),
        th = pick([5, 8, 10, 12, 15]),
        mu = (rr(1, 3, 2) / 10) * 1,
        vv = rr(10, 40, 1) / 10;
      const F = m * g * (Math.sin(rd(th)) + mu * Math.cos(rd(th)));
      const P = F * vv;
      const eff = R(5, 9) * 10;
      const pin = P / (eff / 100);
      return pn(
        `A motor drags a ${m} kg crate at constant speed ${vv} m/s up a ${th}° incline (μ<sub>k</sub> = ${mu}). The motor is ${eff}% efficient. What electrical power must it draw?`,
        pin,
        'W',
        ok(pin, P, F, P * (eff / 100), (m * g * Math.sin(rd(th)) * vv) / (eff / 100)),
        [
          `Constant speed: pull F = mg sin θ + μmg cos θ = ${f3(F)} N.`,
          `Output power P = Fv = ${f3(P)} W.`,
          `Input = output/efficiency = ${f3(P)}/${eff / 100} = ${f3(pin)} W.`
        ]
      );
    }
    if (v === 4) {
      const m = R(300, 900),
        a = rr(5, 20, 1) / 10,
        t = R(3, 8);
      const Wk = 0.5 * m * (g + a) * a * t * t;
      const avg = Wk / t;
      const vf = a * t;
      const inst = m * (g + a) * vf;
      const inst_ask = Math.random() < 0.5;
      return pn(
        `A ${m} kg elevator (with load) starts from rest and accelerates upward at ${a} m/s² for ${t} s. What is the ${inst_ask ? 'instantaneous power the cable delivers at the end of that time' : 'average power the cable delivers during that time'}?`,
        inst_ask ? inst : avg,
        'W',
        inst_ask
          ? ok(inst, avg, m * g * vf, m * a * vf, 2 * avg + 0)
          : ok(avg, inst, (m * g * vf) / 2, (m * a * vf) / 2, (m * (g + a) * a * t * t) / 2),
        [
          `Cable tension: T = m(g + a) = ${f3(m * (g + a))} N. Speed at the end: v = at = ${f3(vf)} m/s.`,
          inst_ask
            ? `P = Tv = ${f3(m * (g + a))}·${f3(vf)} = ${f3(inst)} W.`
            : `Distance: d = ½at² = ${f3(0.5 * a * t * t)} m, work W = Td = ${f3(Wk)} J, so average P = W/t = ${f3(avg)} W (half the final instantaneous power).`
        ]
      );
    }
    if (v === 5) {
      let m, th, mu, d;
      do {
        m = R(2, 12);
        th = pick([25, 30, 35, 40, 45]);
        mu = rr(1, 4, 1) / 10;
        d = rr(15, 60, 1) / 10;
      } while (Math.sin(rd(th)) <= mu * Math.cos(rd(th)) + 0.1);
      const Wg = m * g * d * Math.sin(rd(th)),
        Wf = -mu * m * g * Math.cos(rd(th)) * d,
        vf = Math.sqrt((2 * (Wg + Wf)) / m);
      const ask = R(0, 1);
      return ask === 0
        ? pn(
            `A ${m} kg block slides ${d} m down a ${th}° incline starting from rest (μ<sub>k</sub> = ${mu}). What is its speed at the bottom?`,
            vf,
            'm/s',
            ok(
              vf,
              Math.sqrt(2 * g * d * Math.sin(rd(th))),
              Math.sqrt((2 * Wg) / m),
              Math.sqrt(2 * g * d * (Math.sin(rd(th)) + mu * Math.cos(rd(th)))),
              Wf / m
            ),
            [
              `W<sub>gravity</sub> = mg d sin θ = ${f3(Wg)} J; W<sub>friction</sub> = −μmg cos θ·d = ${f3(Wf)} J.`,
              `½mv² = ${f3(Wg + Wf)} J, so v = ${f3(vf)} m/s.`
            ]
          )
        : pn(
            `A ${m} kg block slides ${d} m down a ${th}° incline starting from rest (μ<sub>k</sub> = ${mu}). How much work does friction do on it?`,
            Wf,
            'J',
            ok(Wf, Wg, Wg + Wf, -mu * m * g * d, mu * m * g * d * Math.sin(rd(th))),
            [
              `Normal force N = mg cos θ = ${f3(m * g * Math.cos(rd(th)))} N.`,
              `W<sub>f</sub> = −μN d = ${f3(Wf)} J (negative: friction opposes the displacement).`
            ]
          );
    }
    if (v === 6) {
      const a = R(-5, 8) || 3,
        b = R(2, 9),
        c = R(2, 7),
        d = R(-6, 6) || -2;
      const W = a * c + b * d;
      return pn(
        `A constant force F = (${a}i + ${b}j) N acts on a particle that undergoes a displacement Δr = (${c}i ${d < 0 ? '−' : '+'} ${Math.abs(d)}j) m. How much work does the force do?`,
        W,
        'J',
        ok(W, a * c - b * d, Math.sqrt(a * a + b * b) * Math.sqrt(c * c + d * d), a * d + b * c, a * c * b * d),
        [
          'Work is the dot product: W = F·Δr = F<sub>x</sub>Δx + F<sub>y</sub>Δy.',
          `W = (${a})(${c}) + (${b})(${d}) = ${f3(W)} J.`
        ]
      );
    }
    if (v === 7) {
      const m = R(900, 1500),
        v1 = R(20, 30),
        v2 = R(5, 14),
        d = R(30, 90);
      const F = (m * (v1 * v1 - v2 * v2)) / (2 * d);
      return pn(
        `A ${m} kg car slows from ${v1} m/s to ${v2} m/s while travelling ${d} m. What is the magnitude of the average net force that slows it?`,
        F,
        'N',
        ok(
          F,
          (m * (v1 - v2) ** 2) / (2 * d),
          (m * (v1 - v2)) / d,
          0.5 * m * (v1 * v1 - v2 * v2),
          (m * v1 * v1) / (2 * d)
        ),
        [
          `Work-energy: F d = ½m(v₁² − v₂²).`,
          `F = m(v₁² − v₂²)/(2d) = ${m}(${v1 * v1} − ${v2 * v2})/(2·${d}) = ${f3(F)} N.`
        ]
      );
    }
    if (v === 8) {
      const F1 = R(10, 40),
        x1 = R(1, 3),
        x2 = x1 + R(2, 4),
        x3 = x2 + R(1, 3),
        m = R(2, 8);
      const W = 0.5 * F1 * x1 + F1 * (x2 - x1) + 0.5 * F1 * (x3 - x2);
      const vf = Math.sqrt((2 * W) / m);
      return pn(
        `A force on a ${m} kg object (initially at rest, no friction) rises linearly from 0 to ${F1} N as x goes from 0 to ${x1} m, stays at ${F1} N from ${x1} m to ${x2} m, then falls linearly to 0 at ${x3} m. What is the object's speed at x = ${x3} m?`,
        vf,
        'm/s',
        ok(vf, Math.sqrt(W / m), Math.sqrt((2 * F1 * x3) / m), W / m, Math.sqrt((2 * F1 * (x2 - x1)) / m)),
        [
          `Work = area under F(x): ½(${F1})(${x1}) + (${F1})(${x2 - x1}) + ½(${F1})(${x3 - x2}) = ${f3(W)} J.`,
          `Work-energy: ½mv² = ${f3(W)} J, so v = √(2W/m) = ${f3(vf)} m/s.`
        ]
      );
    }
    const m = R(2, 20),
      h = R(2, 15),
      t = R(2, 10);
    const P = (m * g * h) / t;
    return pn(
      `A hoist lifts a ${m} kg load straight up at a steady speed through ${h} m in ${t} s. What power does the hoist supply to the load?`,
      P,
      'W',
      ok(P, m * g * h, P * t, (m * h) / t, (m * g * t) / h),
      ['Constant speed means the lifting force is mg.', `P = W/t = mgh/t = ${m}·9.8·${h}/${t} = ${f3(P)} W.`]
    );
  }
  const WORK_MC = [
    {
      q: 'A satellite moves in a circular orbit around the Earth at constant speed. The work done by gravity on the satellite during one quarter orbit is…',
      a: 'zero, because the force is perpendicular to the velocity.',
      w: [
        'positive, because gravity pulls it toward Earth.',
        'negative, because it moves against gravity.',
        'equal to the change in its potential energy.',
        'equal to mgh for the satellite.'
      ],
      e: 'W = F·Δr, and F (toward the center) is perpendicular to the displacement along the circle at every instant, so W = 0.'
    },
    {
      q: 'A person carries a heavy box horizontally at constant velocity across a room. The work done by the person on the box is…',
      a: 'zero, because the force the person applies is vertical and the displacement is horizontal.',
      w: [
        'positive and equal to mgd.',
        'negative, since the box is heavy.',
        'equal to the weight times the time.',
        'cannot be determined without the speed.'
      ],
      e: 'The upward force is perpendicular to the horizontal displacement, so W = Fd cos 90° = 0.'
    },
    {
      q: 'The area under a force-versus-position graph for a force along the direction of motion represents…',
      a: 'the work done by that force.',
      w: ['the impulse of the force.', 'the power delivered.', 'the change in momentum.', 'the average force.'],
      e: 'W = ∫F dx is the area under F(x). (The area under F(t) would be impulse.)'
    },
    {
      q: 'The speed of a car doubles. How does the work needed to bring it to rest (same car, same braking force) change?',
      a: 'The stopping distance, and the work, is four times as large.',
      w: [
        'The work is twice as large.',
        'The work is unchanged.',
        'The work is half as large.',
        'The work is eight times as large.'
      ],
      e: 'KE = ½mv² quadruples, and the braking work is equal in size to the KE lost.'
    },
    {
      q: 'Two motors lift identical loads through the same height; motor A takes 5 s and motor B takes 10 s. Which statement is true?',
      a: 'They do the same work, but motor A has twice the average power.',
      w: [
        'Motor A does twice the work and has twice the power.',
        'Motor B does more work.',
        'They have the same power, because the work is equal.',
        'Motor A has half the power of B.'
      ],
      e: 'W = mgh is the same. Average power W/t is twice as large for the shorter time.'
    },
    {
      q: 'A force does negative work on an object. This means the force…',
      a: 'has a component opposite to the displacement, so it tends to reduce the kinetic energy.',
      w: [
        'must point downward.',
        'is smaller than the weight.',
        'acts for a negative time.',
        'does not change the kinetic energy.'
      ],
      e: 'W = Fd cos φ is negative when 90° &lt; φ ≤ 180°. By the work-energy theorem the net work equals ΔKE.'
    }
  ];
  xAdd('phys', 'work', 0.6, cl(gWork2), cl(gWork2), xBank(WORK_MC));

  // ================= ENERGY CONSERVATION =================
  function gEnergy2() {
    const v = R(0, 9);
    if (v === 0) {
      const L = (rr(5, 30, 1) / 10) * 1,
        th = pick([20, 30, 40, 50, 60, 70, 80]),
        m = (rr(2, 20, 1) / 10) * 1;
      const vb = Math.sqrt(2 * g * L * (1 - Math.cos(rd(th))));
      const T = m * g * (3 - 2 * Math.cos(rd(th)));
      return Math.random() < 0.5
        ? pn(
            `A pendulum bob on a ${L} m string is released from rest with the string ${th}° from the vertical. What is the bob's speed at the lowest point?`,
            vb,
            'm/s',
            ok(
              vb,
              Math.sqrt(2 * g * L),
              Math.sqrt(2 * g * L * Math.cos(rd(th))),
              Math.sqrt(2 * g * L * (1 - Math.sin(rd(th)))),
              Math.sqrt(g * L * (1 - Math.cos(rd(th))))
            ),
            [
              `The bob falls a height h = L(1 − cos θ) = ${f3(L * (1 - Math.cos(rd(th))))} m.`,
              `½mv² = mgh → v = √(2gL(1 − cos θ)) = ${f3(vb)} m/s.`
            ]
          )
        : pn(
            `A ${m} kg pendulum bob on a ${L} m string is released from rest with the string ${th}° from the vertical. What is the string's tension when the bob passes the lowest point?`,
            T,
            'N',
            ok(
              T,
              m * g,
              m * g * (1 + Math.cos(rd(th))),
              m * g * (2 - Math.cos(rd(th))),
              2 * m * g * (1 - Math.cos(rd(th)))
            ),
            [
              `Speed at the bottom: v² = 2gL(1 − cos θ).`,
              `At the bottom T − mg = mv²/L, so T = mg + 2mg(1 − cos θ) = mg(3 − 2 cos θ).`,
              `T = ${m}·9.8·(3 − 2cos ${th}°) = ${f3(T)} N.`
            ]
          );
    }
    if (v === 1) {
      const k = R(5, 15) * 100,
        x = round(rr(10, 35, 2) / 100, 3),
        m = (rr(5, 25, 1) / 10) * 1,
        th = pick([20, 25, 30, 35, 40]),
        mu = ((rr(1, 3, 1) / 10) * 10) / 10;
      const E = 0.5 * k * x * x;
      const d = E / (m * g * (Math.sin(rd(th)) + mu * Math.cos(rd(th))));
      return pn(
        `A ${m} kg block is pressed ${f3(x)} m against a spring (k = ${k} N/m) at the foot of a ${th}° incline and released. The block travels up the rough incline (μ<sub>k</sub> = ${mu}) and comes momentarily to rest. Measured along the incline from its starting point, how far up the incline does it go?`,
        d,
        'm',
        ok(
          d,
          E / (m * g * Math.sin(rd(th))),
          E / (m * g * (Math.sin(rd(th)) - mu * Math.cos(rd(th)))),
          E / (m * g * Math.sin(rd(th)) * 1 + mu * m * g),
          d / 2
        ),
        [
          `Stored energy: ½kx² = ½·${k}·${f3(x)}² = ${f3(E)} J.`,
          'At the top all of it has become gravitational PE plus thermal energy: ½kx² = mgd sin θ + μmg cos θ·d.',
          `d = ${f3(E)}/(${m}·9.8·(sin ${th}° + ${mu}cos ${th}°)) = ${f3(d)} m.`
        ]
      );
    }
    if (v === 2) {
      const h = (rr(8, 30, 1) / 10) * 1,
        mu = (rr(1, 4, 1) / 10) * 1,
        Lp = (rr(5, 20, 1) / 10) * 1;
      const m = (rr(5, 30, 1) / 10) * 1,
        k = R(8, 30) * 100;
      if (m * g * h <= mu * m * g * Lp + 0.5) return gEnergy2();
      const x = Math.sqrt((2 * (m * g * h - mu * m * g * Lp)) / k);
      return pn(
        `A ${m} kg block slides from rest down a frictionless curved ramp of height ${h} m onto a horizontal floor. The floor is rough (μ<sub>k</sub> = ${mu}) for ${Lp} m, then smooth, ending at a spring (k = ${k} N/m). What is the spring's maximum compression?`,
        x,
        'm',
        ok(
          x,
          Math.sqrt((2 * m * g * h) / k),
          Math.sqrt((m * g * h - mu * m * g * Lp) / k),
          (m * g * h - mu * m * g * Lp) / k,
          Math.sqrt((2 * (m * g * h + mu * m * g * Lp)) / k)
        ),
        [
          'Energy: initial PE = heat in the rough patch + spring energy at maximum compression.',
          `mgh − μmgL = ½kx² → ${f3(m * g * h)} − ${f3(mu * m * g * Lp)} = ½·${k}·x².`,
          `x = √(2(${f3(m * g * h - mu * m * g * Lp)})/${k}) = ${f3(x)} m.`
        ]
      );
    }
    if (v === 3) {
      const m = (rr(5, 30, 1) / 10) * 1,
        h = round(rr(5, 30, 1) / 100, 3),
        k = R(3, 12) * 100;
      const w = m * g;
      const x = (w + Math.sqrt(w * w + 2 * k * w * h)) / k;
      return pn(
        `A ${m} kg block is dropped from rest from ${f3(h)} m above the top of a vertical spring (k = ${k} N/m) that stands on the floor. What is the spring's maximum compression? (Include the gravitational PE lost during the compression itself.)`,
        x,
        'm',
        ok(
          x,
          Math.sqrt((2 * m * g * h) / k),
          w / k,
          (w + Math.sqrt(w * w + 4 * k * w * h)) / (2 * k),
          Math.sqrt((m * g * h) / k)
        ),
        [
          'Take the lowest point as the final state. The block falls h + x in total: mg(h + x) = ½kx².',
          'Rearrange: ½kx² − mgx − mgh = 0, so x = [mg + √((mg)² + 2kmgh)]/k.',
          `mg = ${f3(w)} N, so x = [${f3(w)} + √(${f3(w * w)} + ${f3(2 * k * w * h)})]/${k} = ${f3(x)} m.`
        ]
      );
    }
    if (v === 4) {
      const m = ((rr(5, 40, 1) / 10) * 10) / 10,
        h = (rr(10, 40, 1) / 10) * 1,
        th = pick([25, 30, 35, 40]);
      const vmax = Math.sqrt(2 * g * h);
      const vb = rr(((Math.floor(vmax * 4) / 10) * 10) / 10 + 0.1, Math.floor(vmax * 8) / 10, 1);
      const Q = m * (g * h - 0.5 * vb * vb);
      const d = h / Math.sin(rd(th));
      const f = Q / d;
      if (Q <= 0) return gEnergy2();
      return Math.random() < 0.5
        ? pn(
            `A ${m} kg block slides from rest down a ${th}° incline, dropping ${h} m vertically, and reaches the bottom at ${vb} m/s. How much mechanical energy is converted to thermal energy by friction?`,
            Q,
            'J',
            ok(Q, m * g * h, 0.5 * m * vb * vb, m * g * h + 0.5 * m * vb * vb, Q / 2),
            [`Energy: mgh = ½mv² + Q.`, `Q = ${m}(9.8·${h} − ½·${vb}²) = ${f3(Q)} J.`]
          )
        : pn(
            `A ${m} kg block slides from rest down a ${th}° incline, dropping ${h} m vertically, and reaches the bottom at ${vb} m/s. What is the average friction force on it?`,
            f,
            'N',
            ok(f, Q / h, m * g * Math.sin(rd(th)), Q, m * g * Math.cos(rd(th))),
            [
              `Length of the slope: d = h/sin θ = ${f3(d)} m.`,
              `Thermal energy Q = mgh − ½mv² = ${f3(Q)} J = f d.`,
              `f = Q/d = ${f3(f)} N.`
            ]
          );
    }
    if (v === 5) {
      const Rr = (rr(10, 60, 1) / 10) * 1;
      const vv = Math.sqrt((2 * g * Rr) / 3);
      return Math.random() < 0.5
        ? pn(
            `A small block slides from rest at the top of a frictionless hemispherical dome of radius ${Rr} m. At what speed does it leave the surface?`,
            vv,
            'm/s',
            ok(vv, Math.sqrt(g * Rr), Math.sqrt(2 * g * Rr), Math.sqrt((g * Rr) / 3), Math.sqrt((4 * g * Rr) / 3)),
            [
              'It leaves when N = 0. At angle φ from the top: mg cos φ = mv²/R.',
              'Energy: v² = 2gR(1 − cos φ). Setting these equal: cos φ = 2/3.',
              `v² = gR cos φ = (2/3)gR → v = ${f3(vv)} m/s.`
            ]
          )
        : pn(
            `A small block slides from rest at the top of a frictionless hemispherical dome. At what angle from the vertical (measured at the dome's center) does it leave the surface?`,
            dg(Math.acos(2 / 3)),
            '°',
            ok(dg(Math.acos(2 / 3)), dg(Math.acos(1 / 3)), 60, 45, dg(Math.acos(0.5))),
            [
              'Leaves when N = 0: mg cos φ = mv²/R, and energy gives v² = 2gR(1 − cos φ).',
              'So cos φ = 2(1 − cos φ) → cos φ = 2/3 → φ = 48.2°.'
            ]
          );
    }
    if (v === 6) {
      const h0 = R(20, 60),
        h1 = R(2, 15),
        v0 = R(0, 12);
      const vv = Math.sqrt(v0 * v0 + 2 * g * (h0 - h1));
      return pn(
        `A roller-coaster car (negligible friction) passes a crest ${h0} m above the ground at ${v0} m/s. What is its speed at a point ${h1} m above the ground?`,
        vv,
        'm/s',
        ok(
          vv,
          Math.sqrt(2 * g * (h0 - h1)),
          Math.sqrt(v0 * v0 + 2 * g * h0),
          v0 + Math.sqrt(2 * g * (h0 - h1)),
          Math.sqrt(v0 * v0 - 2 * g * (h0 - h1)) || 0
        ),
        [
          `Energy conservation: ½v₀² + gh₀ = ½v² + gh₁.`,
          `v = √(v₀² + 2g(h₀ − h₁)) = √(${v0}² + 2·9.8·${h0 - h1}) = ${f3(vv)} m/s.`
        ]
      );
    }
    if (v === 7) {
      const L = (rr(4, 20, 1) / 10) * 1,
        m = (rr(1, 8, 1) / 10) * 1;
      const vb = Math.sqrt(5 * g * L);
      const KE = 0.5 * m * vb * vb;
      return pn(
        `A ${m} kg ball on a light string of length ${L} m moves in a vertical circle. What is the minimum kinetic energy it must have at the bottom so that the string stays taut at the top?`,
        KE,
        'J',
        ok(KE, 2 * m * g * L, 0.5 * m * g * L, 2 * m * g * L + 0.5 * m * g * L * 1.5, 3 * m * g * L),
        [
          'Top (string just taut): mg = mv²/L → v² = gL.',
          'Energy: KE<sub>bottom</sub> = KE<sub>top</sub> + mg(2L) = ½mgL + 2mgL = 5mgL/2.',
          `KE = 2.5·${m}·9.8·${L} = ${f3(KE)} J.`
        ]
      );
    }
    if (v === 8) {
      const m1 = (rr(10, 30, 1) / 10) * 1,
        m2 = (rr(10, 30, 1) / 10) * 1 + 1,
        h = (rr(5, 15, 1) / 10) * 1,
        mu = (rr(1, 3, 1) / 10) * 1;
      if (m2 <= mu * m1 + 0.2) return gEnergy2();
      const vv = Math.sqrt((2 * (m2 * g * h - mu * m1 * g * h)) / (m1 + m2));
      return pn(
        `A ${m1} kg block sits on a table (μ<sub>k</sub> = ${mu}) and is tied by a light string over a frictionless pulley to a ${m2} kg block hanging over the edge. The system is released from rest. What is the speed of the blocks after the hanging block has dropped ${h} m?`,
        vv,
        'm/s',
        ok(
          vv,
          Math.sqrt((2 * m2 * g * h) / (m1 + m2)),
          Math.sqrt(2 * g * h),
          Math.sqrt((2 * (m2 * g * h - mu * m1 * g * h)) / m2),
          Math.sqrt((2 * (m2 * g * h + mu * m1 * g * h)) / (m1 + m2))
        ),
        [
          `Energy lost by the hanging block: m₂gh = ${f3(m2 * g * h)} J. Friction on the table converts μm₁gh = ${f3(mu * m1 * g * h)} J to heat.`,
          `The rest becomes kinetic energy of both blocks: ½(m₁ + m₂)v² = ${f3(m2 * g * h - mu * m1 * g * h)} J.`,
          `v = ${f3(vv)} m/s.`
        ]
      );
    }
    const m = R(2, 9),
      hh = R(2, 8),
      vv = R(1, 6);
    const hf = hh + (vv * vv) / (2 * g);
    return pn(
      `A ${m} kg ball is thrown straight up from a point ${hh} m above the ground at ${vv} m/s. Using energy conservation (no air resistance), how high above the ground does it rise at its highest point?`,
      hf,
      'm',
      ok(hf, (vv * vv) / (2 * g), hh + (vv * vv) / g, hh + ((vv * vv) / (2 * g)) * m, hh + vv),
      [
        `At the top the speed is zero: ½mv² + mgh₀ = mgh<sub>max</sub>.`,
        `h<sub>max</sub> = h₀ + v²/(2g) = ${hh} + ${vv}²/19.6 = ${f3(hf)} m. (The mass cancels.)`
      ]
    );
  }
  const ENERGY_MC = [
    {
      q: 'Two identical blocks slide from rest from the same height, one down a frictionless straight ramp and the other down a frictionless curved ramp. How do their speeds at the bottom compare?',
      a: 'They are equal, because gravity is conservative and only the height drop matters.',
      w: [
        'The one on the straight ramp is faster.',
        'The one on the curved ramp is faster.',
        'The straight ramp gives the greater speed because its path is shorter.',
        'It cannot be compared without the ramp lengths.'
      ],
      e: 'With only conservative forces doing work, ½mv² = mgΔh, which depends on the height change and not on the path.'
    },
    {
      q: 'Friction acts as a block slides along a rough surface from A to B. Which statement is correct?',
      a: 'The work done by friction depends on the path taken, so it cannot be described by a potential energy.',
      w: [
        'Friction is a conservative force and has a potential energy.',
        'Friction does zero work because it is horizontal.',
        'Friction does positive work on the block.',
        'The work done by friction is the same on every path from A to B.'
      ],
      e: 'Friction work = −f × (path length), which is larger on a longer path. That path dependence is what makes a force non-conservative.'
    },
    {
      q: 'You change which level you call "zero gravitational potential energy". What changes?',
      a: 'The value of U changes, but not ΔU, so the physics is unchanged.',
      w: [
        'The kinetic energy changes.',
        'The speeds at all points change.',
        'The work done by gravity changes.',
        'Energy conservation no longer applies.'
      ],
      e: 'Only differences in potential energy have physical meaning (the work done by gravity depends on ΔU).'
    },
    {
      q: 'A ball is thrown from the same height with the same speed, once straight up, once horizontally, and once straight down (no air resistance). The speeds when they reach the ground are…',
      a: 'all equal.',
      w: [
        'largest for the ball thrown down.',
        'largest for the ball thrown up.',
        'largest for the ball thrown horizontally.',
        'smallest for the ball thrown horizontally.'
      ],
      e: 'Energy: ½mv² = ½mv₀² + mgh. The final speed depends only on v₀ and h, not on direction.'
    },
    {
      q: 'A spring is compressed by x and stores energy U. If it is compressed by 3x instead, the stored energy is…',
      a: '9U.',
      w: ['3U.', '6U.', '27U.', 'U/3.'],
      e: 'U = ½kx², so tripling x multiplies U by 3² = 9.'
    },
    {
      q: 'A bead slides on a frictionless wire. At a position where the potential energy curve U(x) has a local minimum, the bead…',
      a: 'has zero net force there, and it is at a stable equilibrium position.',
      w: [
        'has its maximum speed only if it is at rest there.',
        'has a force pointing away on both sides.',
        'must be at rest.',
        'has zero kinetic energy.'
      ],
      e: 'F = −dU/dx = 0 at a minimum, and on either side the force points back toward it (stable equilibrium). The bead can still be moving through it with maximum speed.'
    }
  ];
  xAdd('phys', 'energy', 0.6, cl(gEnergy2), cl(gEnergy2), xBank(ENERGY_MC));

  // ================= COLLISIONS & IMPULSE =================
  function gMom2() {
    const v = R(0, 10);
    if (v === 0) {
      const mb = R(5, 20) / 1000,
        M = rr(10, 30, 1) / 10,
        h = R(5, 25) / 100;
      const vb = ((mb + M) / mb) * Math.sqrt(2 * g * h);
      return Math.random() < 0.6
        ? pn(
            `A ${f3(mb * 1000)} g bullet embeds in a ${M} kg block hanging from light strings (a ballistic pendulum). The block-bullet system swings up ${f3(h * 100)} cm above its starting height. What was the bullet's speed?`,
            vb,
            'm/s',
            ok(
              vb,
              Math.sqrt(2 * g * h),
              (M / mb) * Math.sqrt(2 * g * h),
              ((mb + M) / mb) * Math.sqrt(g * h),
              (Math.sqrt(2 * g * h) * (mb + M)) / M
            ),
            [
              `After the collision: ½(m + M)V² = (m + M)gh, so V = √(2gh) = ${f3(Math.sqrt(2 * g * h))} m/s.`,
              `During the collision momentum is conserved: mv = (m + M)V.`,
              `v = (m + M)V/m = ${f3(vb)} m/s.`
            ]
          )
        : pn(
            `A bullet of mass ${f3(mb * 1000)} g embeds in a ${M} kg block hanging from light strings. The pair swings up ${f3(h * 100)} cm. What fraction of the bullet's initial kinetic energy is lost in the collision itself?`,
            M / (mb + M),
            '',
            ok(M / (mb + M), mb / (mb + M), (M + mb) / M, 1 - mb / M, 0.5),
            [
              'Momentum: mv = (m + M)V, so KE<sub>after</sub>/KE<sub>before</sub> = m/(m + M).',
              `Fraction lost = M/(m + M) = ${M}/${f3(M + mb)} = ${f3(M / (mb + M))}.`
            ]
          );
    }
    if (v === 1) {
      const m1 = R(800, 1500),
        m2 = R(800, 1500),
        v1 = R(8, 20),
        v2 = R(8, 20);
      const px = m1 * v1,
        py = m2 * v2,
        vf = Math.sqrt(px * px + py * py) / (m1 + m2),
        ang = dg(Math.atan2(py, px));
      return Math.random() < 0.5
        ? pn(
            `A ${m1} kg car heading east at ${v1} m/s collides at an intersection with a ${m2} kg car heading north at ${v2} m/s. They stick together. What is their speed just after the collision?`,
            vf,
            'm/s',
            ok(
              vf,
              (m1 * v1 + m2 * v2) / (m1 + m2),
              (v1 + v2) / 2,
              Math.sqrt(v1 * v1 + v2 * v2),
              Math.sqrt(px * px + py * py) / m1
            ),
            [
              `East: p<sub>x</sub> = ${m1}·${v1} = ${px}; north: p<sub>y</sub> = ${m2}·${v2} = ${py} kg·m/s.`,
              `|p| = √(p<sub>x</sub>² + p<sub>y</sub>²) = ${f3(Math.sqrt(px * px + py * py))}.`,
              `v = |p|/(m₁ + m₂) = ${f3(vf)} m/s.`
            ]
          )
        : pn(
            `A ${m1} kg car heading east at ${v1} m/s collides at an intersection with a ${m2} kg car heading north at ${v2} m/s. They stick together. At what angle north of east does the wreckage move?`,
            ang,
            '°',
            ok(ang, dg(Math.atan(v2 / v1)), 90 - ang, dg(Math.atan((m1 * v2) / (m2 * v1))), 45),
            [
              `Components of momentum: east ${m1}·${v1} = ${px}, north ${m2}·${v2} = ${py} kg·m/s.`,
              `tan θ = p<sub>y</sub>/p<sub>x</sub> = ${f3(py / px)} → θ = ${f3(ang)}° north of east.`
            ]
          );
    }
    if (v === 2) {
      const m1 = (rr(10, 40, 1) / 10) * 1,
        m2 = (rr(10, 40, 1) / 10) * 1,
        u1 = R(3, 10),
        u2 = -R(1, 6);
      const v1 = ((m1 - m2) * u1 + 2 * m2 * u2) / (m1 + m2),
        v2 = ((m2 - m1) * u2 + 2 * m1 * u1) / (m1 + m2);
      const which = Math.random() < 0.5;
      const ans = which ? v1 : v2;
      return pn(
        `Carts ${m1} kg and ${m2} kg approach each other on a frictionless track at ${u1} m/s and ${-u2} m/s (the first moves to the right, the second to the left). They collide elastically. Taking right as positive, what is the final velocity of the ${which ? 'first' : 'second'} cart?`,
        ans,
        'm/s',
        ok(ans, which ? v2 : v1, -ans, which ? u1 : u2, (m1 * u1 + m2 * u2) / (m1 + m2)),
        [
          'Elastic: momentum and kinetic energy are both conserved, so the relative velocity reverses: v₂ − v₁ = −(u₂ − u₁).',
          `With momentum m₁u₁ + m₂u₂ = ${f3(m1 * u1 + m2 * u2)}: v₁ = [(m₁ − m₂)u₁ + 2m₂u₂]/(m₁ + m₂) = ${f3(v1)} m/s.`,
          `v₂ = [(m₂ − m₁)u₂ + 2m₁u₁]/(m₁ + m₂) = ${f3(v2)} m/s.`
        ]
      );
    }
    if (v === 3) {
      const m = (rr(1, 6, 1) / 10) * 1,
        vi = R(10, 35),
        vo = R(5, 30),
        dt = R(2, 15) / 1000;
      const F = (m * (vi + vo)) / dt;
      return pn(
        `A ${m} kg ball hits a wall head-on at ${vi} m/s and rebounds at ${vo} m/s. The contact lasts ${f3(dt * 1000)} ms. What is the magnitude of the average force of the wall on the ball?`,
        F,
        'N',
        ok(F, (m * Math.abs(vi - vo)) / dt, (m * vi) / dt, (m * (vi + vo)) / (2 * dt), m * (vi + vo) * dt),
        [
          'Impulse = change in momentum. Taking the incoming direction as positive: Δp = m(−v<sub>o</sub> − v<sub>i</sub>).',
          `|Δp| = ${m}(${vo} + ${vi}) = ${f3(m * (vi + vo))} kg·m/s.`,
          `F<sub>avg</sub> = |Δp|/Δt = ${f3(F)} N.`
        ]
      );
    }
    if (v === 4) {
      const m1 = R(40, 80),
        m2 = R(40, 80),
        u = rr(20, 50, 1) / 10;
      const v1 = (m2 * u) / (m1 + m2),
        KE = 0.5 * ((m1 * m2) / (m1 + m2)) * u * u;
      return Math.random() < 0.5
        ? pn(
            `Two skaters of mass ${m1} kg and ${m2} kg stand at rest on frictionless ice and push off each other. They separate at a relative speed of ${u} m/s. What is the speed of the ${m1} kg skater?`,
            v1,
            'm/s',
            ok(v1, (m1 * u) / (m1 + m2), u / 2, u, (m2 * u) / m1),
            [
              'Total momentum stays zero: m₁v₁ = m₂v₂, and v₁ + v₂ = u.',
              `v₁ = m₂u/(m₁ + m₂) = ${m2}·${u}/${m1 + m2} = ${f3(v1)} m/s.`
            ]
          )
        : pn(
            `Two skaters of mass ${m1} kg and ${m2} kg stand at rest on frictionless ice and push off each other. They separate at a relative speed of ${u} m/s. How much kinetic energy do they gain in total?`,
            KE,
            'J',
            ok(KE, 0.5 * (m1 + m2) * u * u, 0.5 * m1 * u * u, 0.5 * m2 * u * u, 0.25 * (m1 + m2) * u * u),
            [
              `Speeds: v₁ = m₂u/(m₁ + m₂) = ${f3((m2 * u) / (m1 + m2))}, v₂ = m₁u/(m₁ + m₂) = ${f3((m1 * u) / (m1 + m2))} m/s.`,
              `KE = ½m₁v₁² + ½m₂v₂² = ½μu² with μ = m₁m₂/(m₁ + m₂) = ${f3(KE)} J.`
            ]
          );
    }
    if (v === 5) {
      const m = R(50, 90),
        M = R(80, 200),
        L = rr(20, 50, 1) / 10;
      const dB = (m * L) / (m + M);
      return pn(
        `A ${m} kg person stands at one end of a ${M} kg boat that is at rest on still water (ignore water drag). The person walks ${L} m toward the other end, relative to the boat. How far does the boat move relative to the water?`,
        dB,
        'm',
        ok(dB, L, (M * L) / (m + M), (m * L) / M, L / 2),
        [
          'No external horizontal force, so the center of mass does not move: m·x<sub>p</sub> = M·x<sub>b</sub> (opposite directions).',
          `Relative to the boat the person moves L: x<sub>p</sub> + x<sub>b</sub> = L. So x<sub>b</sub> = mL/(m + M) = ${m}·${L}/${m + M} = ${f3(dB)} m.`
        ]
      );
    }
    if (v === 6) {
      const m1 = (rr(10, 40, 1) / 10) * 1,
        m2 = (rr(10, 40, 1) / 10) * 1,
        u = R(2, 8),
        k = R(2, 10) * 100;
      const x = u * Math.sqrt((m1 * m2) / ((m1 + m2) * k));
      return pn(
        `A ${m1} kg cart moving at ${u} m/s on a frictionless track hits a ${m2} kg cart at rest that carries a spring (k = ${k} N/m) on its front. What is the maximum compression of the spring?`,
        x,
        'm',
        ok(
          x,
          u * Math.sqrt(m1 / k),
          u * Math.sqrt(m1 / ((m1 + m2) * k)),
          (Math.sqrt((m1 * u * u) / k) * (m1 + m2)) / m1 / 10,
          ((m1 * u) / (m1 + m2)) * Math.sqrt(1 / k)
        ),
        [
          'At maximum compression both carts move with the same velocity V = m₁u/(m₁ + m₂).',
          `Energy: ½m₁u² = ½(m₁ + m₂)V² + ½kx², so ½kx² = ½·(m₁m₂/(m₁ + m₂))·u².`,
          `x = u√(m₁m₂/((m₁ + m₂)k)) = ${f3(x)} m.`
        ]
      );
    }
    if (v === 7) {
      const h1 = rr(10, 30, 1) / 10,
        e2 = rr(40, 85, 0) / 100,
        n = R(1, 3);
      const hn = h1 * e2 ** n;
      return pn(
        `A ball is dropped from ${h1} m onto a hard floor. Each bounce reaches ${f3(e2 * 100)}% of the previous bounce's height. How high does it rise after bounce number ${n}?`,
        hn,
        'm',
        ok(hn, (h1 * (e2 * n)) / 1, h1 * Math.sqrt(e2) ** n, h1 * e2, h1 * e2 ** (2 * n)),
        [`Each bounce multiplies the height by ${e2}.`, `h<sub>${n}</sub> = ${h1}·${e2}<sup>${n}</sup> = ${f3(hn)} m.`]
      );
    }
    if (v === 8) {
      const mb = R(5, 20) / 1000,
        M = rr(10, 30, 1) / 10,
        vb = R(200, 500),
        mu = rr(3, 8, 1) / 10;
      const V = (mb * vb) / (mb + M),
        d = (V * V) / (2 * mu * g);
      return pn(
        `A ${f3(mb * 1000)} g bullet at ${vb} m/s embeds in a ${M} kg wooden block resting on a rough table (μ<sub>k</sub> = ${mu}). How far does the block slide before stopping?`,
        d,
        'm',
        ok(d, (vb * vb) / (2 * mu * g), V / (mu * g), (V * V) / (mu * g), ((mb * vb) / M) ** 2 / (2 * mu * g)),
        [
          `Collision (momentum conserved): V = mv/(m + M) = ${f3(V)} m/s.`,
          `Sliding: deceleration μg = ${f3(mu * g)} m/s², so d = V²/(2μg) = ${f3(d)} m.`
        ]
      );
    }
    if (v === 9) {
      const Fp = R(100, 800),
        T = rr(1, 8, 1) / 100,
        m = rr(2, 6, 1) / 10,
        v0 = R(0, 10);
      const J = 0.5 * Fp * T;
      const vf = v0 + J / m;
      return pn(
        `The force on a ${m} kg ball during a kick rises linearly from 0 to ${Fp} N and then drops linearly back to 0, for a total contact time of ${f3(T * 1000)} ms. The ball initially moves at ${v0} m/s in the direction of the kick. What is its speed afterwards?`,
        vf,
        'm/s',
        ok(vf, J / m, v0 + (Fp * T) / m, v0 + Fp / m, v0 + J),
        [
          `Impulse = area under F(t) = ½·${Fp}·${f3(T)} = ${f3(J)} N·s.`,
          `J = mΔv → v = v₀ + J/m = ${v0} + ${f3(J / m)} = ${f3(vf)} m/s.`
        ]
      );
    }
    const m1 = (rr(10, 30, 1) / 10) * 1,
      m2 = (rr(10, 30, 1) / 10) * 1,
      h = (rr(5, 25, 1) / 10) * 1;
    const hf = (m1 / (m1 + m2)) ** 2 * h;
    return pn(
      `A ${m1} kg block slides from rest down a frictionless ramp from height ${h} m and sticks to a ${m2} kg block at rest at the bottom. How high up the (frictionless) ramp do the stuck-together blocks rise?`,
      hf,
      'm',
      ok(hf, h, (m1 / (m1 + m2)) * h, (h * m1) / m2, h / 2),
      [
        'Speed before: v = √(2gh). Momentum: V = m₁v/(m₁ + m₂).',
        'Rising: V²/(2g) = (m₁/(m₁ + m₂))²·h.',
        `h' = (${m1}/${f3(m1 + m2)})²·${h} = ${f3(hf)} m.`
      ]
    );
  }
  const MOM_MC = [
    {
      q: 'In a perfectly inelastic collision between two objects in an isolated system…',
      a: 'momentum is conserved but kinetic energy is not.',
      w: [
        'kinetic energy is conserved but momentum is not.',
        'both are conserved.',
        'neither is conserved.',
        'momentum is conserved only if the masses are equal.'
      ],
      e: 'No external impulse means the total momentum is constant in every collision. KE is only conserved in elastic collisions; objects that stick lose the most.'
    },
    {
      q: 'A heavy truck and a light car collide head-on and stick together. During the collision, compared with the truck, the car experiences…',
      a: 'the same magnitude of force and impulse, but a larger change in velocity.',
      w: [
        'a larger force and a larger change in velocity.',
        'a smaller force but the same change in velocity.',
        'the same change in velocity.',
        'a smaller impulse.'
      ],
      e: "Newton's third law gives equal and opposite forces for the same time, hence equal and opposite impulses (equal Δp). With a smaller mass the car's Δv is larger."
    },
    {
      q: 'A ball hits a wall and bounces back with the same speed. Compared with a ball that hits and sticks (stops), the first ball receives…',
      a: 'twice the impulse.',
      w: ['the same impulse.', 'half the impulse.', 'no impulse.', 'four times the impulse.'],
      e: 'Bounce: Δp = m(−v − v) = −2mv. Stick: Δp = −mv.'
    },
    {
      q: 'An air-bag extends the time over which a passenger is brought to rest. This reduces the…',
      a: 'average force, since the impulse (change in momentum) is the same.',
      w: ['impulse.', 'change in momentum.', 'total kinetic energy of the passenger.', 'mass of the passenger.'],
      e: 'F<sub>avg</sub> = Δp/Δt: the same Δp spread over a longer Δt gives a smaller force.'
    },
    {
      q: 'A shell flying along a parabolic path explodes in mid-air into two fragments. Right after the explosion, the center of mass of the fragments…',
      a: 'continues along the original parabolic path (ignoring air resistance).',
      w: [
        'stops.',
        'moves straight up.',
        'moves along the line of the heavier fragment.',
        'follows a path determined only by the lighter fragment.'
      ],
      e: 'The explosion is caused by internal forces, so only gravity acts externally and the center of mass keeps its trajectory until a fragment lands.'
    },
    {
      q: 'A 1D elastic collision has a moving mass m hitting a stationary mass M. For m much larger than M, the small mass leaves with approximately…',
      a: 'twice the incoming speed of the large mass.',
      w: [
        'the same speed as the large mass.',
        'half the speed of the large mass.',
        'zero speed.',
        "the large mass's speed reversed."
      ],
      e: 'v₂ = 2m/(m + M)·u → 2u when m ≫ M (like a ball hit by a bowling ball); the bowling ball hardly slows.'
    },
    {
      q: 'Two blocks of equal mass collide elastically head-on. Block 1 moves at 4 m/s and block 2 is at rest. After the collision…',
      a: 'block 1 is at rest and block 2 moves at 4 m/s.',
      w: [
        'both move at 2 m/s.',
        'block 1 rebounds at 4 m/s and block 2 stays at rest.',
        'block 1 moves at 2 m/s and block 2 at 4 m/s.',
        'block 2 moves at 8 m/s.'
      ],
      e: 'For equal masses an elastic collision exchanges the velocities: v₁ = 0, v₂ = 4 m/s (momentum and KE are both conserved).'
    }
  ];
  xAdd('phys', 'mom', 0.6, cl(gMom2), cl(gMom2), xBank(MOM_MC));

  // ================= ROTATIONAL DYNAMICS =================
  function gRot2() {
    const v = R(0, 8);
    if (v === 0) {
      let m1, m2, M;
      do {
        m1 = rr(5, 30, 1) / 10;
        m2 = rr(5, 40, 1) / 10;
      } while (m2 <= m1 + 0.2);
      M = rr(5, 30, 1) / 10;
      const a = ((m2 - m1) * g) / (m1 + m2 + M / 2);
      const T1 = m1 * (g + a),
        T2 = m2 * (g - a);
      const ask = R(0, 2);
      const q = `Masses ${m1} kg and ${m2} kg hang from a light string over a uniform disk pulley of mass ${M} kg that turns without friction and without the string slipping. `;
      if (ask === 0)
        return pn(
          q + 'What is the magnitude of the acceleration of the masses?',
          a,
          'm/s²',
          ok(
            a,
            ((m2 - m1) * g) / (m1 + m2),
            ((m2 - m1) * g) / (m1 + m2 + M),
            ((m2 - m1) * g) / (m1 + m2 + 2 * M),
            ((m2 - m1) * g) / (m1 + m2 + M / 4)
          ),
          [
            'Heavier mass: m₂g − T₂ = m₂a. Lighter mass: T₁ − m₁g = m₁a. Pulley: (T₂ − T₁)R = ½MR²·(a/R) → T₂ − T₁ = ½Ma.',
            `Add them: (m₂ − m₁)g = (m₁ + m₂ + M/2)a.`,
            `a = ${f3((m2 - m1) * g)}/${f3(m1 + m2 + M / 2)} = ${f3(a)} m/s².`
          ]
        );
      return ask === 1
        ? pn(
            q + `What is the tension in the string on the ${m1} kg side?`,
            T1,
            'N',
            ok(T1, T2, m1 * g, (m1 * (g + a) + m2 * (g - a)) / 2, m1 * (g - a)),
            [
              `First a = (m₂ − m₁)g/(m₁ + m₂ + M/2) = ${f3(a)} m/s².`,
              `The lighter mass accelerates upward: T₁ = m₁(g + a) = ${f3(T1)} N (a different value from T₂ = ${f3(T2)} N on the other side, because the pulley has mass).`
            ]
          )
        : pn(
            q + `What is the tension in the string on the ${m2} kg side?`,
            T2,
            'N',
            ok(T2, T1, m2 * g, (T1 + T2) / 2, m2 * (g + a)),
            [
              `First a = (m₂ − m₁)g/(m₁ + m₂ + M/2) = ${f3(a)} m/s².`,
              `The heavier mass accelerates downward: T₂ = m₂(g − a) = ${f3(T2)} N.`
            ]
          );
    }
    if (v === 1) {
      const M = rr(10, 40, 1) / 10,
        Rr = ((rr(10, 40, 1) / 100) * 10) / 10,
        F = R(5, 30),
        t = R(2, 8);
      const al = (2 * F) / (M * Rr);
      const w = al * t,
        rev = (0.5 * al * t * t) / (2 * Math.PI);
      return Math.random() < 0.5
        ? pn(
            `A uniform disk (mass ${M} kg, radius ${f3(Rr)} m) rotates about its central axle. A rope wrapped around the rim is pulled with a constant ${F} N tangential force for ${t} s, starting from rest. What is the disk's angular speed at the end?`,
            w,
            'rad/s',
            ok(w, (F * Rr * t) / (M * Rr * Rr), (F * t) / (M * Rr), (F / (M * Rr)) * t, w / (2 * Math.PI)),
            [
              `I = ½MR² = ${f3(0.5 * M * Rr * Rr)} kg·m², τ = FR = ${f3(F * Rr)} N·m.`,
              `α = τ/I = 2F/(MR) = ${f3(al)} rad/s².`,
              `ω = αt = ${f3(w)} rad/s.`
            ]
          )
        : pn(
            `A uniform disk (mass ${M} kg, radius ${f3(Rr)} m) rotates about its central axle. A rope wrapped around the rim is pulled with a constant ${F} N tangential force for ${t} s, starting from rest. How many revolutions does the disk make?`,
            rev,
            'rev',
            ok(rev, 0.5 * al * t * t, al * t * t, rev * 2, (al * t) / (2 * Math.PI)),
            [
              `α = τ/I = FR/(½MR²) = 2F/(MR) = ${f3(al)} rad/s².`,
              `θ = ½αt² = ${f3(0.5 * al * t * t)} rad.`,
              `Revolutions = θ/2π = ${f3(rev)}.`
            ]
          );
    }
    if (v === 2) {
      const L = rr(5, 20, 1) / 10;
      const al = (3 * g) / (2 * L),
        w = Math.sqrt((3 * g) / L),
        vt = Math.sqrt(3 * g * L);
      const ask = R(0, 2);
      const q = `A uniform thin rod of length ${L} m is pivoted at one end and released from rest in a horizontal position. `;
      if (ask === 0)
        return pn(
          q + 'What is its angular acceleration just after release?',
          al,
          'rad/s²',
          ok(al, g / L, (2 * g) / (3 * L), (3 * g) / L, g / (2 * L)),
          [
            'Torque from the weight at the center: τ = mg(L/2). I = ⅓mL² about the end.',
            `α = τ/I = (mgL/2)/(mL²/3) = 3g/(2L) = ${f3(al)} rad/s².`
          ]
        );
      if (ask === 1)
        return pn(
          q + 'What is its angular speed when the rod is vertical?',
          w,
          'rad/s',
          ok(w, Math.sqrt(g / L), Math.sqrt((2 * g) / L), Math.sqrt((3 * g) / (2 * L)), Math.sqrt((6 * g) / L)),
          ['The center of mass falls L/2: ½Iω² = mg(L/2) with I = ⅓mL².', `ω² = 3g/L → ω = ${f3(w)} rad/s.`]
        );
      return pn(
        q + 'What is the speed of the free end when the rod is vertical?',
        vt,
        'm/s',
        ok(vt, Math.sqrt(g * L), Math.sqrt(2 * g * L), Math.sqrt(3 * g * L) / 2, w),
        ['½(⅓mL²)ω² = mgL/2 → ω² = 3g/L.', `v<sub>tip</sub> = ωL = √(3gL) = ${f3(vt)} m/s.`]
      );
    }
    if (v === 3) {
      let m1, m2, M, th, mu, num;
      do {
        m1 = rr(10, 30, 1) / 10;
        m2 = rr(20, 60, 1) / 10;
        M = rr(5, 20, 1) / 10;
        th = pick([20, 25, 30, 35, 40]);
        mu = rr(1, 3, 1) / 10;
        num = m2 * g - m1 * g * (Math.sin(rd(th)) + mu * Math.cos(rd(th)));
      } while (num < 1);
      const a = num / (m1 + m2 + M / 2);
      return pn(
        `A ${m1} kg block on a ${th}° incline (μ<sub>k</sub> = ${mu}) is connected by a light string over a uniform disk pulley (mass ${M} kg, no slipping) at the top to a ${m2} kg block hanging vertically. What is the acceleration of the blocks?`,
        a,
        'm/s²',
        ok(
          a,
          num / (m1 + m2),
          num / (m1 + m2 + M),
          (m2 * g - m1 * g * Math.sin(rd(th))) / (m1 + m2 + M / 2),
          num / (m1 + m2 + 2 * M)
        ),
        [
          'Hanging block: m₂g − T₂ = m₂a. Incline block: T₁ − m₁g sin θ − μm₁g cos θ = m₁a. Pulley: T₂ − T₁ = ½Ma.',
          `Add: m₂g − m₁g(sin θ + μcos θ) = (m₁ + m₂ + M/2)a = ${f3(num)}.`,
          `a = ${f3(num)}/${f3(m1 + m2 + M / 2)} = ${f3(a)} m/s².`
        ]
      );
    }
    if (v === 4) {
      const I = rr(5, 40, 1) / 10,
        rpm = R(60, 600),
        tau = rr(5, 40, 1) / 10;
      const w0 = (rpm * 2 * Math.PI) / 60,
        t = (I * w0) / tau,
        rev = (w0 * t) / 2 / (2 * Math.PI);
      return Math.random() < 0.5
        ? pn(
            `A flywheel (I = ${I} kg·m²) spins at ${rpm} rpm. A constant friction torque of ${tau} N·m slows it. How long does it take to stop?`,
            t,
            's',
            ok(t, (I * rpm) / tau, (I * w0) / (2 * tau), (tau * w0) / I, (I * w0 * 2) / tau),
            [
              `ω₀ = ${rpm}·2π/60 = ${f3(w0)} rad/s.`,
              `α = τ/I = ${f3(tau / I)} rad/s² (deceleration).`,
              `t = ω₀/α = ${f3(t)} s.`
            ]
          )
        : pn(
            `A flywheel (I = ${I} kg·m²) spins at ${rpm} rpm. A constant friction torque of ${tau} N·m slows it. How many revolutions does it make before stopping?`,
            rev,
            'rev',
            ok(rev, rev * 2 * Math.PI, rev / 2, w0 * t, (w0 * t) / 2),
            [
              `ω₀ = ${f3(w0)} rad/s, α = τ/I = ${f3(tau / I)} rad/s².`,
              `θ = ω₀²/(2α) = ${f3((w0 * w0) / (2 * (tau / I)))} rad.`,
              `Revolutions = θ/2π = ${f3(rev)}.`
            ]
          );
    }
    if (v === 5) {
      const m = rr(5, 30, 1) / 10,
        M = rr(10, 40, 1) / 10,
        L = rr(5, 20, 1) / 10;
      const Ic = (M * L * L) / 12 + 2 * m * (L / 2) ** 2,
        Ie = (M * L * L) / 3 + m * L * L;
      const end = Math.random() < 0.5;
      return pn(
        `Two small masses of ${m} kg each are attached to the ends of a uniform rod of mass ${M} kg and length ${L} m. What is the moment of inertia of the assembly about a perpendicular axis through ${end ? 'one end of the rod' : "the rod's center"}? (Treat the masses as points.)`,
        end ? Ie : Ic,
        'kg·m²',
        ok(
          end ? Ie : Ic,
          end ? Ic : Ie,
          (M * L * L) / 12 + (m * L * L) / 4,
          (M * L * L) / 3 + 2 * m * L * L,
          ((M + 2 * m) * L * L) / 12
        ),
        end
          ? [
              `Rod about its end: ⅓ML² = ${f3((M * L * L) / 3)}.`,
              `The mass at the pivot adds nothing; the other adds mL² = ${f3(m * L * L)}.`,
              `I = ${f3(Ie)} kg·m².`
            ]
          : [
              `Rod about its center: (1/12)ML² = ${f3((M * L * L) / 12)}.`,
              `Each mass is L/2 from the axis: 2m(L/2)² = ${f3(2 * m * (L / 2) ** 2)}.`,
              `I = ${f3(Ic)} kg·m².`
            ]
      );
    }
    if (v === 6) {
      const m1 = rr(5, 30, 1) / 10,
        m2 = rr(5, 30, 1) / 10,
        d1 = rr(2, 6, 1) / 10,
        d2 = rr(2, 6, 1) / 10;
      const tau = Math.abs(m1 * g * d1 - m2 * g * d2);
      if (tau < 0.2) return gRot2();
      const I = m1 * d1 * d1 + m2 * d2 * d2,
        al = tau / I;
      return pn(
        `A light rod pivots about a horizontal axis. A ${m1} kg mass is attached ${d1} m to the left of the pivot and a ${m2} kg mass is ${d2} m to the right (the rod is horizontal). What is the magnitude of the angular acceleration at the instant it is released from rest?`,
        al,
        'rad/s²',
        ok(
          al,
          tau / (m1 + m2),
          (m1 * g * d1 + m2 * g * d2) / I,
          tau / ((m1 + m2) * ((d1 + d2) / 2) ** 2),
          tau / (m1 * d1 + m2 * d2)
        ),
        [
          `Net torque: |m₁gd₁ − m₂gd₂| = ${f3(tau)} N·m.`,
          `I = m₁d₁² + m₂d₂² = ${f3(I)} kg·m² (rod mass is negligible).`,
          `α = τ/I = ${f3(al)} rad/s².`
        ]
      );
    }
    if (v === 7) {
      const tau = rr(5, 60, 1) / 10,
        rpm = R(200, 3000);
      const w = (rpm * 2 * Math.PI) / 60,
        P = tau * w;
      return pn(
        `A motor shaft turns at ${rpm} rpm while delivering a steady torque of ${tau} N·m. What mechanical power does it supply?`,
        P,
        'W',
        ok(P, tau * rpm, P / (2 * Math.PI), tau * rpm * 2 * Math.PI, P * 60),
        [
          'Rotational power is P = τω, with ω in rad/s.',
          `ω = ${rpm}·2π/60 = ${f3(w)} rad/s, so P = ${tau}·${f3(w)} = ${f3(P)} W.`
        ]
      );
    }
    const m = rr(5, 30, 1) / 10,
      M = rr(10, 50, 1) / 10,
      h = rr(5, 30, 1) / 10;
    const vf = Math.sqrt((2 * m * g * h) / (m + M / 2));
    return pn(
      `A ${m} kg mass hangs from a string wrapped around a uniform solid cylinder of mass ${M} kg that spins freely on a fixed horizontal axle. The mass is released from rest. What is its speed after falling ${h} m?`,
      vf,
      'm/s',
      ok(
        vf,
        Math.sqrt(2 * g * h),
        Math.sqrt((2 * m * g * h) / (m + M)),
        Math.sqrt((2 * m * g * h) / (M / 2)),
        Math.sqrt((2 * m * g * h) / (m + M / 4))
      ),
      [
        'Energy: mgh = ½mv² + ½Iω² with I = ½MR² and ω = v/R.',
        'So mgh = ½(m + M/2)v².',
        `v = √(2mgh/(m + M/2)) = ${f3(vf)} m/s.`
      ]
    );
  }
  xAdd('phys', 'rot', 0.55, cl(gRot2), cl(gRot2));

  // ================= ROTATION CONCEPTS =================
  function gRotb2() {
    const v = R(0, 10);
    if (v === 0) {
      const x = R(-5, 5) || 3,
        y = R(-5, 5) || 2,
        Fx = R(-8, 8) || 4,
        Fy = R(-8, 8) || -3;
      const tz = x * Fy - y * Fx;
      if (tz === 0) return gRotb2();
      const mag = Math.abs(tz);
      const dir = tz > 0 ? 'counterclockwise (out of the page)' : 'clockwise (into the page)';
      const odir = tz > 0 ? 'clockwise (into the page)' : 'counterclockwise (out of the page)';
      const bad = Math.abs(x * Fx + y * Fy);
      return mc(
        `A force F = (${Fx}i ${Fy < 0 ? '−' : '+'} ${Math.abs(Fy)}j) N acts at the point r = (${x}i ${y < 0 ? '−' : '+'} ${Math.abs(y)}j) m, relative to the axis at the origin (x to the right, y up, viewed from the +z side). What is the torque about the origin?`,
        `${mag} N·m, ${dir}`,
        [
          `${mag} N·m, ${odir}`,
          `${bad} N·m, ${dir}`,
          `${Math.abs(x * Fy + y * Fx)} N·m, ${dir}`,
          `${Math.abs(x * Fy - y * Fx) + 5} N·m, ${dir}`,
          'zero, because r and F are not perpendicular'
        ].filter(s => s !== `${mag} N·m, ${dir}`),
        [
          `τ<sub>z</sub> = xF<sub>y</sub> − yF<sub>x</sub> = (${x})(${Fy}) − (${y})(${Fx}) = ${tz} N·m.`,
          `A ${tz > 0 ? 'positive' : 'negative'} z-component means ${dir}.`
        ],
        'Use τ = r × F: only the z-component is nonzero for in-plane vectors.'
      );
    }
    if (v === 1) {
      const F = R(20, 150),
        L = rr(2, 8, 1) / 10,
        ph = pick([20, 30, 40, 50, 60, 70, 90]);
      const tau = F * L * Math.sin(rd(ph));
      return Math.random() < 0.6
        ? pn(
            `A wrench ${L} m long is pulled with a ${F} N force at ${ph}° to the wrench handle (angle measured between the force and the handle). What is the torque about the bolt?`,
            tau,
            'N·m',
            ok(tau, F * L * Math.cos(rd(ph)), F * L, F * Math.sin(rd(ph)), F * L * Math.tan(rd(ph))),
            [
              `τ = rF sin φ, where φ is the angle between r (along the handle) and F.`,
              `τ = ${L}·${F}·sin ${ph}° = ${f3(tau)} N·m.`
            ]
          )
        : pn(
            `A wrench ${L} m long needs a torque of ${f3(tau)} N·m to turn a bolt. A mechanic pulls on its end at ${ph}° to the handle. What force magnitude is required?`,
            F,
            'N',
            ok(F, tau / (L * Math.cos(rd(ph))), (tau / L) * Math.sin(rd(ph)), tau * L, tau / (L * Math.tan(rd(ph)))),
            [`τ = rF sin φ → F = τ/(r sin φ).`, `F = ${f3(tau)}/(${L}·sin ${ph}°) = ${f3(F)} N.`]
          );
    }
    if (v === 2) {
      const [i, j] = shuffle([0, 1, 2, 3]).slice(0, 2);
      const A = SHP[i],
        B = SHP[j];
      const ratio = A[1] / B[1];
      return Math.random() < 0.5
        ? pn(
            `A ${A[0]} and a ${B[0]} have the same mass and radius. What is the ratio I<sub>${i === 0 ? 'hoop' : 'first'}</sub>/I<sub>second</sub>, i.e. (moment of inertia of the ${A[0]})/(moment of inertia of the ${B[0]}), about the symmetry axis through the center?`,
            ratio,
            '',
            ok(ratio, 1 / ratio, Math.sqrt(ratio), ratio ** 2, A[1] + B[1]),
            [
              `I<sub>${A[0]}</sub> = ${cname(A[1])}, I<sub>${B[0]}</sub> = ${cname(B[1])}.`,
              `Ratio = ${f3(A[1])}/${f3(B[1])} = ${f3(ratio)}.`
            ]
          )
        : pq(
            `A ${A[0]} and a ${B[0]} have the same mass and the same radius. About a central axis through each, which has the larger moment of inertia?`,
            A[1] > B[1] ? `The ${A[0]}.` : `The ${B[0]}.`,
            [
              A[1] > B[1] ? `The ${B[0]}.` : `The ${A[0]}.`,
              'They are equal, because the mass and radius are equal.',
              'It depends on the angular speed.',
              'It depends on the torque applied.'
            ],
            `With I = cMR² the coefficient c is ${f3(A[1])} for the ${A[0]} and ${f3(B[1])} for the ${B[0]}; more mass farther out gives larger I.`
          );
    }
    if (v === 3) {
      const a = pick([2, 3, 4, 0.5]),
        b = pick([2, 3, 0.5]);
      const [s] = [shp()];
      const f = a * b * b;
      return Math.random() < 0.5
        ? pn(
            `A ${s[0]} has moment of inertia I about its central axis. A second ${s[0]} of the same material shape has ${a === 0.5 ? 'half' : a + ' times'} the mass and ${b === 0.5 ? 'half' : b + ' times'} the radius. Its moment of inertia is how many times I?`,
            f,
            '× I',
            ok(f, a * b, a * b ** 3, b * b, a / (b * b)),
            ['I = cMR² with the same c.', `New I/old I = a·b² = ${a}·${b}² = ${f3(f)}.`]
          )
        : pn(
            `The same constant torque is applied to two ${s[0]}s. The second has ${a === 0.5 ? 'half' : a + ' times'} the mass and ${b === 0.5 ? 'half' : b + ' times'} the radius of the first. The angular acceleration of the second is how many times that of the first?`,
            1 / f,
            '×',
            ok(1 / f, f, 1 / (a * b), b / a, a / b),
            ['α = τ/I and I = cMR².', `α₂/α₁ = I₁/I₂ = 1/(a·b²) = 1/(${a}·${b}²) = ${f3(1 / f)}.`]
          );
    }
    if (v === 4) {
      const [nm, c] = shp(),
        h = (rr(5, 30, 1) / 10) * 1;
      const vs = Math.sqrt(2 * g * h),
        vr = Math.sqrt((2 * g * h) / (1 + c));
      const ask = R(0, 2);
      if (ask === 0)
        return pn(
          `A ${nm} rolls without slipping from rest down a ramp, dropping ${h} m vertically. What is its speed at the bottom?`,
          vr,
          'm/s',
          ok(vr, vs, Math.sqrt(g * h), Math.sqrt((2 * g * h) / (1 + 2 * c)), Math.sqrt(2 * g * h * (1 + c))),
          [
            `½mv² + ½Iω² = mgh with I = ${cname(c)} and ω = v/R.`,
            `½mv²(1 + ${f3(c)}) = mgh → v = √(2gh/(1 + c)) = ${f3(vr)} m/s.`
          ]
        );
      if (ask === 1)
        return pn(
          `A ${nm} and a frictionless sliding block both start from rest at the top of a ramp. The ${nm} rolls without slipping. What is the ratio (speed of the roller)/(speed of the slider) at the bottom?`,
          1 / Math.sqrt(1 + c),
          '',
          ok(1 / Math.sqrt(1 + c), 1 + c, 1 / (1 + c), Math.sqrt(1 + c), c),
          [
            'Slider: v² = 2gh. Roller: v² = 2gh/(1 + c).',
            `Ratio = 1/√(1 + c) = 1/√${f3(1 + c)} = ${f3(1 / Math.sqrt(1 + c))}.`
          ]
        );
      const fr = (c / (1 + c)) * 100;
      return pn(
        `A ${nm} rolls without slipping. What percentage of its total kinetic energy is rotational?`,
        fr,
        '%',
        ok(fr, (1 / (1 + c)) * 100, c * 100, 50, (c / (1 - c < 0.01 ? 1 : 1 + 0)) * 0 + 100 * (1 - c)),
        [
          `KE<sub>rot</sub>/KE<sub>trans</sub> = ½Iω²/(½mv²) = c = ${f3(c)}.`,
          `Fraction rotational = c/(1 + c) = ${f3(c)}/${f3(1 + c)} = ${f3(fr)}%.`
        ]
      );
    }
    if (v === 5) {
      const r = rr(10, 60, 1) / 100,
        w = R(5, 60),
        al = R(1, 20);
      const at = al * r,
        ac = w * w * r,
        tot = Math.sqrt(at * at + ac * ac);
      const ask = R(0, 2);
      const q = `A wheel of radius ${f3(r)} m spins with angular speed ${w} rad/s while speeding up at ${al} rad/s². For a point on the rim: `;
      if (ask === 0)
        return pn(
          q + 'what is the magnitude of the total acceleration?',
          tot,
          'm/s²',
          ok(tot, at + ac, ac, at, Math.sqrt(at * at + (w * w) ** 2)),
          [
            `Tangential: a<sub>t</sub> = αr = ${f3(at)} m/s². Radial: a<sub>c</sub> = ω²r = ${f3(ac)} m/s².`,
            `|a| = √(a<sub>t</sub>² + a<sub>c</sub>²) = ${f3(tot)} m/s² (the two components are perpendicular).`
          ]
        );
      if (ask === 1)
        return pn(
          q + 'what is the angle between the total acceleration vector and the radius (the inward direction)?',
          dg(Math.atan(at / ac)),
          '°',
          ok(dg(Math.atan(at / ac)), dg(Math.atan(ac / at)), dg(Math.atan(al / w)), 45, dg(Math.atan(at / (w * r)))),
          [
            `a<sub>t</sub> = αr = ${f3(at)}, a<sub>c</sub> = ω²r = ${f3(ac)} m/s².`,
            `The angle from the inward radial direction: tan φ = a<sub>t</sub>/a<sub>c</sub> = ${f3(at / ac)} → φ = ${f3(dg(Math.atan(at / ac)))}°.`
          ]
        );
      return pn(q + 'what is its speed?', w * r, 'm/s', ok(w * r, w * r * r, w / r, w * w * r, al * r), [
        'v = ωr (ω in rad/s).',
        `v = ${w}·${f3(r)} = ${f3(w * r)} m/s.`
      ]);
    }
    if (v === 6) {
      const m = rr(5, 30, 1) / 10,
        d1 = rr(5, 20, 1) / 100,
        k = pick([2, 3, 0.5]);
      const I1 = 2 * m * d1 * d1,
        I2 = 2 * m * (k * d1) ** 2;
      return pn(
        `Two small ${m} kg masses are mounted on a light rod, one on each side of the axis, each ${f3(d1)} m from it. If both are moved to ${f3(k * d1)} m from the axis, what is the new moment of inertia (in kg·m²)?`,
        I2,
        'kg·m²',
        ok(I2, I1, I2 * k, I2 / k, I1 * k),
        [
          `I = Σmr² = 2m d².`,
          `Before: ${f3(I1)} kg·m². Moving to ${k}d scales I by ${k}² = ${k * k}.`,
          `New I = ${f3(I2)} kg·m².`
        ]
      );
    }
    if (v === 7) {
      const [nm, c] = shp(),
        v0 = R(2, 9);
      const hh = (v0 * v0 * (1 + c)) / (2 * g);
      return pn(
        `A ${nm} rolls without slipping along level ground at ${v0} m/s and then rolls up a ramp without slipping. How high above its starting level does it rise?`,
        hh,
        'm',
        ok(
          hh,
          (v0 * v0) / (2 * g),
          (v0 * v0) / (2 * g * (1 + c)),
          (v0 * v0 * (1 + 2 * c)) / (2 * g),
          (v0 * v0 * c) / (2 * g)
        ),
        ['Total KE = ½mv²(1 + c) is converted to mgh.', `h = v²(1 + c)/(2g) = ${v0}²(${f3(1 + c)})/19.6 = ${f3(hh)} m.`]
      );
    }
    if (v === 8) {
      const [nm, c] = shp(),
        h = (rr(5, 20, 1) / 10) * 1;
      const w = R(3, 12);
      const r1 = rr(5, 20, 1) / 100,
        r2 = rr(25, 50, 1) / 100;
      return pn(
        `Two points on a rigid wheel turning at ${w} rad/s are ${f3(r1)} m and ${f3(r2)} m from the axle. What is the ratio (speed of the outer point)/(speed of the inner point)?`,
        r2 / r1,
        '',
        ok(r2 / r1, (r2 / r1) ** 2, r1 / r2, 1, Math.sqrt(r2 / r1)),
        [
          'Both points have the same ω; v = ωr, so the speeds are in the ratio of the radii.',
          `v<sub>2</sub>/v<sub>1</sub> = ${f3(r2)}/${f3(r1)} = ${f3(r2 / r1)}.`
        ]
      );
    }
    if (v === 9) {
      const [nm, c] = shp(),
        M = rr(10, 50, 1) / 10,
        Rr = rr(10, 40, 1) / 100;
      const k = pick([
        ['its center', 0],
        ['a point on its rim (axis parallel to the central axis)', 1]
      ]);
      if (nm.includes('sphere') || nm.includes('shell') || nm.includes('hoop') || nm.includes('disk')) {
        const I = c * M * Rr * Rr + (k[1] ? M * Rr * Rr : 0);
        return pn(
          `A ${nm} of mass ${M} kg and radius ${f3(Rr)} m rotates about an axis through ${k[0]}. What is its moment of inertia?`,
          I,
          'kg·m²',
          ok(
            I,
            k[1] ? c * M * Rr * Rr : (c + 1) * M * Rr * Rr,
            k[1] ? (c + 1) * M * Rr * Rr * 2 : 1,
            c * M * Rr,
            M * Rr * Rr
          ),
          k[1]
            ? [
                `I<sub>cm</sub> = ${cname(c)} = ${f3(c * M * Rr * Rr)} kg·m².`,
                `Parallel-axis theorem with d = R: I = I<sub>cm</sub> + MR² = ${f3(I)} kg·m².`
              ]
            : [`I = ${cname(c)} = ${c === 1 ? '' : f3(c) + '·'}${M}·${f3(Rr)}² = ${f3(I)} kg·m².`]
        );
      }
    }
    const trio = shuffle([0, 1, 2, 3])
      .slice(0, 3)
      .sort((p, q) => SHP[p][1] - SHP[q][1]);
    const place = pick([0, 1, 2]);
    const names = shuffle(trio.map(i => SHP[i][0]));
    const which = SHP[trio[place]][0];
    return pq(
      `The following are released together from rest at the top of a long ramp and all roll without slipping: a ${names[0]}, a ${names[1]} and a ${names[2]} (equal masses and radii are not required). Which one reaches the bottom ${['first', 'second', 'last'][place]}?`,
      `The ${which}.`,
      trio
        .filter((_, i) => i !== place)
        .map(i => `The ${SHP[i][0]}.`)
        .concat(['All three tie.', 'The heaviest one, whichever it is.']),
      `a = g sin θ/(1 + c): the smaller the coefficient c in I = cMR², the greater the acceleration. Here c = ${trio.map(i => f3(SHP[i][1])).join(' < ')}, so the order is ${trio.map(i => SHP[i][0]).join(', then ')}.`
    );
  }
  const ROTB_MC = [
    {
      q: 'A force is applied to a door at a point 0.8 m from the hinge. The torque is largest when the force is applied…',
      a: 'perpendicular to the door.',
      w: [
        'parallel to the door, pointing toward the hinge.',
        'at 45° to the door.',
        'along a line through the hinge.',
        'The torque is the same at every angle.'
      ],
      e: "τ = rF sin φ is largest at φ = 90°, and zero when the force's line of action passes through the axis."
    },
    {
      q: 'Two equal and opposite forces act on a rod at different points, along parallel lines that do not coincide. The rod…',
      a: 'has zero net force but a nonzero net torque (a couple).',
      w: [
        'has zero net force and zero net torque.',
        'has nonzero net force and zero net torque.',
        'accelerates linearly but does not rotate.',
        'stays in equilibrium.'
      ],
      e: 'The forces sum to zero so the center of mass does not accelerate, but their lines of action are offset so the torques add.'
    },
    {
      q: 'The same net torque is applied to two wheels. Wheel A has twice the moment of inertia of wheel B. The angular acceleration of A is…',
      a: 'half that of B.',
      w: ['twice that of B.', 'the same as B.', 'four times that of B.', "one quarter of B's."],
      e: 'α = τ/I, so doubling I halves α.'
    },
    {
      q: 'A solid disk and a hoop of equal mass and radius roll without slipping down the same incline from rest. The hoop...',
      a: 'arrives later, because more of its energy goes into rotation.',
      w: [
        'arrives first, because it is heavier.',
        'arrives at the same time.',
        'arrives first, because it has more rotational inertia.',
        'arrives later, because friction slows it more.'
      ],
      e: 'Hoop: a = g sin θ/2; disk: a = 2g sin θ/3. Larger I means a smaller linear acceleration.'
    },
    {
      q: 'A block slides down a frictionless ramp while a solid sphere rolls down an identical ramp without slipping, both from rest at the same height. At the bottom…',
      a: 'the block is moving faster, since none of its energy goes into rotation.',
      w: [
        'the sphere is moving faster.',
        'their speeds are the same.',
        'the sphere has more total kinetic energy.',
        'the block has less total kinetic energy.'
      ],
      e: 'Both gain the same total KE = mgh. The roller splits it between translation and rotation, so its center-of-mass speed is lower.'
    },
    {
      q: 'The rim of a rotating wheel moves at constant angular speed. Compared with a point halfway to the axle, the rim point has…',
      a: 'twice the linear speed and twice the centripetal acceleration, but the same angular speed.',
      w: [
        'twice the angular speed and twice the linear speed.',
        'the same linear speed but twice the angular speed.',
        'twice the linear speed and four times the centripetal acceleration.',
        'the same centripetal acceleration.'
      ],
      e: 'All points share ω; v = ωr and a<sub>c</sub> = ω²r are both proportional to r.'
    },
    {
      q: 'The moment of inertia of a rigid body about a given axis depends on…',
      a: 'the mass, and how it is distributed relative to that axis.',
      w: [
        'the mass only.',
        'the angular velocity.',
        'the net torque applied.',
        "the body's shape only, not the axis chosen."
      ],
      e: "I = Σmr² depends on each mass element's distance from the axis, so changing the axis changes I."
    },
    {
      q: 'A rigid rod rotates counterclockwise (seen from above) and is slowing down. The direction of its angular acceleration vector is…',
      a: 'opposite to the angular velocity, so downward.',
      w: [
        'along the angular velocity, so upward.',
        'perpendicular to the rod.',
        'pointing to the center of the circle.',
        'zero.'
      ],
      e: 'Counterclockwise from above puts ω up. Slowing down means α points opposite to ω, so down.'
    },
    {
      q: 'A person pushes the rim of a spinning disk with a force pointing directly toward the axle. The torque about the axle is…',
      a: "zero, because the force's line of action passes through the axis.",
      w: [
        'maximum, because the force is on the rim.',
        'equal to F times the radius.',
        'negative.',
        'equal to the weight of the disk.'
      ],
      e: 'τ = rF sin φ with φ = 180° (or 0°) gives zero: there is no lever arm.'
    }
  ];
  xAdd('phys', 'rotb', 0.6, cl(gRotb2), cl(gRotb2), cl(gRotb2), xBank(ROTB_MC));

  // ================= ROLLING MOTION =================
  function gRoll2() {
    const v = R(0, 8);
    const [nm, c] = shp2();
    function shp2() {
      return pick(SHP);
    }
    if (v === 0) {
      const d = rr(10, 50, 1) / 10,
        th = pick([15, 20, 25, 30, 35, 40]);
      const h = d * Math.sin(rd(th)),
        vv = Math.sqrt((2 * g * h) / (1 + c));
      return pn(
        `A ${nm} rolls without slipping from rest ${d} m down a ${th}° incline. What is its speed at the bottom?`,
        vv,
        'm/s',
        ok(
          vv,
          Math.sqrt(2 * g * h),
          Math.sqrt((2 * g * d) / (1 + c)),
          Math.sqrt(2 * g * h * (1 + c)),
          Math.sqrt((2 * g * h) / (1 + 2 * c))
        ),
        [
          `Height dropped: h = d sin θ = ${f3(h)} m.`,
          `mgh = ½mv²(1 + c) with c = ${f3(c)}.`,
          `v = √(2gh/(1 + c)) = ${f3(vv)} m/s.`
        ]
      );
    }
    if (v === 1) {
      const th = pick([15, 20, 25, 30, 35, 40]);
      const a = (g * Math.sin(rd(th))) / (1 + c);
      return pn(
        `What is the acceleration of the center of a ${nm} rolling without slipping down a ${th}° incline?`,
        a,
        'm/s²',
        ok(
          a,
          g * Math.sin(rd(th)),
          g * Math.sin(rd(th)) * (1 + c),
          (g * Math.sin(rd(th))) / (1 - c / 2 - 0.5 + 1 - 0.5 || 1) / 1.5,
          (g * Math.cos(rd(th))) / (1 + c)
        ),
        [
          'Translation: mg sin θ − f = ma. Rotation: fR = cMR²(a/R), so f = cma.',
          `a = g sin θ/(1 + c) = 9.8·sin ${th}°/${f3(1 + c)} = ${f3(a)} m/s².`
        ]
      );
    }
    if (v === 2) {
      const th = pick([15, 20, 25, 30, 35, 40, 45]);
      const mu = (c / (1 + c)) * Math.tan(rd(th));
      return pn(
        `What is the minimum coefficient of static friction needed for a ${nm} to roll down a ${th}° incline without slipping?`,
        mu,
        '',
        ok(
          mu,
          Math.tan(rd(th)),
          c * Math.tan(rd(th)),
          (Math.sin(rd(th)) * c) / (1 + c),
          (1 / (1 + c)) * Math.tan(rd(th))
        ),
        [
          'Rotation gives f = cma, and a = g sin θ/(1 + c), so f = c mg sin θ/(1 + c).',
          'N = mg cos θ, and f ≤ μN, so μ ≥ c tan θ/(1 + c).',
          `μ<sub>min</sub> = ${f3(c)}·tan ${th}°/${f3(1 + c)} = ${f3(mu)}.`
        ]
      );
    }
    if (v === 3) {
      const v0 = R(2, 9),
        th = pick([15, 20, 25, 30, 35, 40]);
      const d = (v0 * v0 * (1 + c)) / (2 * g * Math.sin(rd(th)));
      return pn(
        `A ${nm} rolls without slipping up a ${th}° incline, starting at ${v0} m/s at the bottom. How far along the incline does it travel before stopping?`,
        d,
        'm',
        ok(d, (v0 * v0) / (2 * g * Math.sin(rd(th))), d * Math.sin(rd(th)), d / (1 + c), (v0 * v0 * (1 + c)) / (2 * g)),
        ['Energy: ½mv²(1 + c) = mg d sin θ.', `d = v²(1 + c)/(2g sin θ) = ${f3(d)} m.`]
      );
    }
    if (v === 4) {
      const Rl = rr(5, 30, 1) / 10;
      const h = Rl * (2 + (1 + c) / 2);
      return pn(
        `A ${nm} (radius much smaller than the loop) rolls without slipping down a track into a vertical loop of radius ${Rl} m. What is the minimum release height above the bottom of the loop for it to stay on the track at the top?`,
        h,
        'm',
        ok(h, 2.5 * Rl, 2 * Rl, Rl * (2 + 1 + c), 2.7 * Rl + 1),
        [
          'Top: mg = mv²/R → v² = gR.',
          'Energy: mgh = mg(2R) + ½mv²(1 + c) = 2mgR + ½mgR(1 + c).',
          `h = R(2 + (1 + c)/2) = ${f3(h)} m.`
        ]
      );
    }
    if (v === 5) {
      const m = rr(5, 40, 1) / 10,
        th = pick([15, 20, 25, 30, 35, 40]);
      const f = (c * m * g * Math.sin(rd(th))) / (1 + c);
      return pn(
        `A ${m} kg ${nm} rolls without slipping down a ${th}° incline. What is the magnitude of the static friction force on it?`,
        f,
        'N',
        ok(f, m * g * Math.sin(rd(th)), (m * g * Math.sin(rd(th))) / (1 + c), 0, c * m * g * Math.cos(rd(th))),
        ['f = cma and a = g sin θ/(1 + c).', `f = c m g sin θ/(1 + c) = ${f3(f)} N, directed up the incline.`]
      );
    }
    if (v === 6) {
      const v0 = R(3, 12),
        mu = rr(1, 4, 1) / 10;
      const vf = v0 / (1 + c),
        t = (v0 - vf) / (mu * g);
      const x = (v0 * v0 - vf * vf) / (2 * mu * g);
      const ask = R(0, 2);
      const q = `A ${nm} is launched along a level floor sliding at ${v0} m/s without spinning (μ<sub>k</sub> = ${mu}). Friction eventually makes it roll without slipping. `;
      if (ask === 0)
        return pn(
          q + 'What is its final speed?',
          vf,
          'm/s',
          ok(vf, v0, v0 * (1 - c), v0 / (1 + 2 * c), (v0 * c) / (1 + c)),
          [
            'Angular momentum about a point on the floor is conserved: mv₀R = mvR + cmR²(v/R).',
            `v = v₀/(1 + c) = ${f3(vf)} m/s.`
          ]
        );
      if (ask === 1)
        return pn(
          q + 'How long does it slide before rolling?',
          t,
          's',
          ok(t, v0 / (mu * g), vf / (mu * g), t * 2, (c * v0) / (mu * g * (1 + 2 * c))),
          ['Speed falls at μg: v = v₀ − μgt, with v = v₀/(1 + c).', `t = (v₀ − v)/(μg) = ${f3(t)} s.`]
        );
      return pn(
        q + 'How far does it travel while slipping?',
        x,
        'm',
        ok(x, (v0 * v0) / (2 * mu * g), v0 * t, vf * t, x / 2),
        ['v = v₀/(1 + c) at the end of slipping.', `x = (v₀² − v²)/(2μg) = ${f3(x)} m.`]
      );
    }
    if (v === 7) {
      const m = rr(5, 50, 1) / 10,
        vv = R(2, 15);
      const rot = 0.5 * m * vv * vv * c,
        tot = 0.5 * m * vv * vv * (1 + c);
      return Math.random() < 0.5
        ? pn(
            `A ${m} kg ${nm} rolls without slipping at ${vv} m/s. What is its rotational kinetic energy?`,
            rot,
            'J',
            ok(rot, tot, 0.5 * m * vv * vv, tot - rot * 2, rot * 2),
            [`ω = v/R, I = ${cname(c)}.`, `KE<sub>rot</sub> = ½Iω² = ½cmv² = ${f3(rot)} J.`]
          )
        : pn(
            `A ${m} kg ${nm} rolls without slipping at ${vv} m/s. What is its total kinetic energy?`,
            tot,
            'J',
            ok(tot, rot, 0.5 * m * vv * vv, 0.5 * m * vv * vv * (1 + 2 * c), m * vv * vv),
            [
              `KE<sub>trans</sub> = ½mv² = ${f3(0.5 * m * vv * vv)} J, KE<sub>rot</sub> = c·KE<sub>trans</sub> = ${f3(rot)} J.`,
              `Total = ${f3(tot)} J.`
            ]
          );
    }
    const Rw = rr(20, 60, 1) / 100,
      vv = R(3, 25);
    const w = vv / Rw;
    return Math.random() < 0.5
      ? pn(
          `A wheel of radius ${f3(Rw)} m rolls without slipping at ${vv} m/s. What is its angular speed?`,
          w,
          'rad/s',
          ok(w, vv * Rw, vv / (2 * Math.PI * Rw), 2 * w, w / 2),
          ['Rolling without slipping: v = ωR.', `ω = ${vv}/${f3(Rw)} = ${f3(w)} rad/s.`]
        )
      : pn(
          `A wheel of radius ${f3(Rw)} m rolls without slipping with center speed ${vv} m/s. How fast is the top of the wheel moving relative to the ground?`,
          2 * vv,
          'm/s',
          ok(2 * vv, vv, w, 0, vv * Math.SQRT2),
          ['The top has v<sub>cm</sub> + ωR = 2v<sub>cm</sub>.', `v<sub>top</sub> = ${2 * vv} m/s.`]
        );
  }
  const ROLL2_MC = [
    {
      q: 'A ball rolls without slipping down an incline. The static friction force on the ball…',
      a: 'points up the incline and does no work.',
      w: [
        'points down the incline and does negative work.',
        'points up the incline and does positive work.',
        'is zero.',
        'points down the incline and does no work.'
      ],
      e: 'Friction supplies the torque that spins the ball up, so it points up the slope. Its point of application is at rest, so W = 0.'
    },
    {
      q: 'If the incline is made smoother, a rolling ball eventually…',
      a: 'slips, because the needed friction exceeds μN.',
      w: [
        'rolls faster.',
        'stops rolling and sticks.',
        'speeds up with no change in rotation.',
        'keeps rolling without slipping at any angle.'
      ],
      e: 'Rolling without slipping needs f = cmg sin θ/(1 + c) ≤ μmg cos θ, i.e. μ ≥ c tan θ/(1 + c).'
    },
    {
      q: 'For a wheel rolling without slipping, the point of contact with the ground is, at that instant…',
      a: 'at rest relative to the ground.',
      w: ['moving forward at v.', 'moving backward at v.', 'moving at 2v.', 'moving at ωR/2.'],
      e: 'Its rotational velocity −ωR cancels v<sub>cm</sub> = ωR.'
    },
    {
      q: 'A ball rolls without slipping down an incline. What happens to its total mechanical energy?',
      a: 'It stays constant, because static friction does no work.',
      w: [
        'It decreases, because friction turns it into heat.',
        'It increases, because friction speeds the ball up.',
        'It decreases by the rotational kinetic energy.',
        'It cannot be said without the coefficient of friction.'
      ],
      e: 'The contact point is at rest, so static friction does no work and mechanical energy is conserved.'
    },
    {
      q: 'A bowling ball is thrown sliding down the lane without spin. As it begins to roll without slipping, kinetic friction…',
      a: 'slows the center of mass and spins the ball up until v = ωR.',
      w: [
        'only slows the ball.',
        'only spins the ball up.',
        'acts forward on the center.',
        'is zero, since there is no spin.'
      ],
      e: 'Kinetic friction acts backward at the contact point: it reduces v and gives a torque that increases ω.'
    }
  ];
  xAdd('phys', 'roll', 0.55, cl(gRoll2), cl(gRoll2), xBank(ROLL2_MC));

  // ================= ANGULAR MOMENTUM =================
  function gAng2() {
    const v = R(0, 8);
    if (v === 0) {
      const I1 = rr(30, 90, 1) / 10,
        I2 = (rr(8, 25, 1) / 10) * 1,
        w1 = rr(5, 25, 1) / 10;
      const w2 = (I1 * w1) / I2;
      if (I2 >= I1) return gAng2();
      return Math.random() < 0.5
        ? pn(
            `A skater spins at ${w1} rad/s with moment of inertia ${I1} kg·m². She pulls in her arms and her moment of inertia drops to ${I2} kg·m². What is her new angular speed?`,
            w2,
            'rad/s',
            ok(w2, (w1 * I2) / I1, w1 + I1 - I2, w1 * Math.sqrt(I1 / I2), (I1 - I2) * w1),
            ['No external torque about the axis: I₁ω₁ = I₂ω₂.', `ω₂ = ${I1}·${w1}/${I2} = ${f3(w2)} rad/s.`]
          )
        : pn(
            `A skater spins at ${w1} rad/s with moment of inertia ${I1} kg·m². She pulls in her arms and her moment of inertia drops to ${I2} kg·m². By what factor does her kinetic energy increase?`,
            I1 / I2,
            '',
            ok(I1 / I2, (I1 / I2) ** 2, I2 / I1, 1, Math.sqrt(I1 / I2)),
            [
              'KE = L²/(2I) with L constant, so KE ∝ 1/I.',
              `KE₂/KE₁ = I₁/I₂ = ${f3(I1 / I2)} (the extra energy comes from her muscles doing work).`
            ]
          );
    }
    if (v === 1) {
      const M = R(20, 60),
        Rr = rr(10, 30, 1) / 10,
        m = R(30, 70),
        ri = (((rr(5, 10, 1) / 10) * Rr) / 1) * 1,
        w1 = rr(5, 20, 1) / 10;
      const rin = Rr,
        rout = Rr * 0.3;
      const Ii = 0.5 * M * Rr * Rr + m * rin * rin,
        If = 0.5 * M * Rr * Rr + m * rout * rout;
      const wf = (Ii * w1) / If;
      return pn(
        `A uniform ${M} kg turntable of radius ${f3(Rr)} m rotates at ${w1} rad/s. A ${m} kg person standing on its rim walks inward to a point ${f3(rout)} m from the center. What is the new angular speed?`,
        wf,
        'rad/s',
        ok(wf, w1, (0.5 * M * Rr * Rr * w1) / If, (Ii * w1) / (0.5 * M * Rr * Rr), w1 * (rin / rout)),
        [
          `I<sub>i</sub> = ½MR² + mR² = ${f3(Ii)}, I<sub>f</sub> = ½MR² + m(0.3R)² = ${f3(If)} kg·m².`,
          `L conserved: ω<sub>f</sub> = I<sub>i</sub>ω<sub>i</sub>/I<sub>f</sub> = ${f3(wf)} rad/s.`
        ]
      );
    }
    if (v === 2) {
      const M = rr(10, 30, 1) / 10,
        L = rr(5, 15, 1) / 10,
        m = rr(5, 20, 1) / 100,
        vv = R(5, 25);
      const I = (M * L * L) / 3 + m * L * L,
        w = (m * vv * L) / I;
      return Math.random() < 0.6
        ? pn(
            `A ${m} kg lump of clay moving at ${vv} m/s strikes the free end of a uniform ${M} kg rod of length ${L} m (pivoted at its other end, initially at rest) at right angles and sticks. What is the angular speed just afterward?`,
            w,
            'rad/s',
            ok(
              w,
              (m * vv) / (M + m) / L,
              (m * vv * L) / ((M * L * L) / 3),
              (m * vv * L) / (m * L * L),
              (m * vv * L) / ((M * L * L) / 12 + m * L * L)
            ),
            [
              'Angular momentum about the pivot is conserved: mvL = Iω.',
              `I = ⅓ML² + mL² = ${f3(I)} kg·m².`,
              `ω = ${f3(m * vv * L)}/${f3(I)} = ${f3(w)} rad/s.`
            ]
          )
        : pn(
            `A ${m} kg lump of clay moving at ${vv} m/s strikes the free end of a uniform ${M} kg rod of length ${L} m (pivoted at its other end) at right angles and sticks. What fraction of the clay's kinetic energy is lost?`,
            1 - (m * L * L) / I,
            '',
            ok(1 - (m * L * L) / I, (m * L * L) / I, 1 - m / (M + m), M / (M + m), 0.5),
            [
              'Before: KE = ½mv². After: ½Iω² = L²/(2I) with L = mvL.',
              `KE<sub>after</sub>/KE<sub>before</sub> = mL²/I = ${f3((m * L * L) / I)}.`,
              `Fraction lost = ${f3(1 - (m * L * L) / I)}.`
            ]
          );
    }
    if (v === 3) {
      const m = rr(5, 40, 1) / 10,
        vv = R(2, 20),
        d = R(2, 15);
      const L = m * vv * d;
      return pn(
        `A ${m} kg particle moves in a straight line at ${vv} m/s. The line passes ${d} m from the origin (perpendicular distance). What is the magnitude of its angular momentum about the origin?`,
        L,
        'kg·m²/s',
        ok(L, m * vv, m * vv * d * d, vv * d, m * d),
        [
          'L = r × p, so |L| = m v r sin φ = m v d, where d is the perpendicular distance from the origin to the line of motion.',
          `L = ${m}·${vv}·${d} = ${f3(L)} kg·m²/s (the same at every point on the line).`
        ]
      );
    }
    if (v === 4) {
      const I1 = rr(10, 40, 1) / 10,
        I2 = rr(5, 40, 1) / 10,
        w1 = R(20, 100);
      const wf = (I1 * w1) / (I1 + I2),
        lost = I2 / (I1 + I2);
      return Math.random() < 0.5
        ? pn(
            `A disk (I = ${I1} kg·m²) spins at ${w1} rad/s on a frictionless axle. A second disk (I = ${I2} kg·m²), at rest, is dropped onto it and they stick. What is the common angular speed?`,
            wf,
            'rad/s',
            ok(wf, w1 / 2, (I1 * w1) / I2, (w1 * (I1 + I2)) / I1, w1 * Math.sqrt(I1 / (I1 + I2))),
            ['I₁ω₁ = (I₁ + I₂)ω.', `ω = ${I1}·${w1}/${f3(I1 + I2)} = ${f3(wf)} rad/s.`]
          )
        : pn(
            `A disk (I = ${I1} kg·m²) spins at ${w1} rad/s on a frictionless axle. A second disk (I = ${I2} kg·m²), at rest, is dropped onto it and they stick. What fraction of the initial kinetic energy is lost?`,
            lost,
            '',
            ok(lost, I1 / (I1 + I2), 0.5, 1 - lost / 2, 1),
            [
              'KE<sub>f</sub>/KE<sub>i</sub> = I₁/(I₁ + I₂) since L is the same.',
              `Fraction lost = I₂/(I₁ + I₂) = ${f3(lost)}.`
            ]
          );
    }
    if (v === 5) {
      const r1 = R(10, 40),
        v1 = R(20, 60),
        k = pick([2, 3, 4, 5]);
      const v2 = v1 / k;
      return pn(
        `A comet passes closest to a star at ${r1} million km with speed ${v1} km/s (velocity perpendicular to the radius). Later it is at its farthest point, ${k * r1} million km away. What is its speed there?`,
        v2,
        'km/s',
        ok(v2, v1 * k, v1 / (k * k), v1, v1 * Math.sqrt(1 / k)),
        [
          'Gravity is central, so angular momentum about the star is conserved: m v₁ r₁ = m v₂ r₂.',
          `v₂ = v₁r₁/r₂ = ${v1}/${k} = ${f3(v2)} km/s.`
        ]
      );
    }
    if (v === 6) {
      const I = rr(5, 30, 1) / 10,
        w0 = R(1, 10),
        tau = rr(5, 30, 1) / 10,
        t = R(2, 10);
      const wf = w0 + (tau * t) / I;
      return pn(
        `A wheel (I = ${I} kg·m²) turns at ${w0} rad/s. A constant torque of ${tau} N·m in the direction of the spin acts for ${t} s. What is its final angular speed?`,
        wf,
        'rad/s',
        ok(wf, (tau * t) / I, w0 + tau * t, w0 + tau / I, w0 + tau * t * I),
        [
          'Angular impulse = change in angular momentum: τΔt = I(ω<sub>f</sub> − ω₀).',
          `ω<sub>f</sub> = ${w0} + ${tau}·${t}/${I} = ${f3(wf)} rad/s.`
        ]
      );
    }
    if (v === 7) {
      const M = R(40, 100),
        Rr = rr(10, 25, 1) / 10,
        m = R(20, 50),
        vv = rr(20, 50, 1) / 10;
      const I = 0.5 * M * Rr * Rr,
        w = (m * vv * Rr) / (I + m * Rr * Rr);
      return pn(
        `A merry-go-round (uniform disk, ${M} kg, radius ${f3(Rr)} m) is initially at rest. A ${m} kg child runs tangentially at ${vv} m/s and jumps onto the rim. What is the angular speed of the child plus merry-go-round?`,
        w,
        'rad/s',
        ok(
          w,
          ((m * vv) / (Rr * (M / 2 + m))) * 2,
          vv / Rr,
          (m * vv * Rr) / I,
          (m * vv * Rr) / (M * Rr * Rr + m * Rr * Rr)
        ),
        [
          'Angular momentum about the axle: m v R = (½MR² + mR²)ω.',
          `ω = ${f3(m * vv * Rr)}/${f3(I + m * Rr * Rr)} = ${f3(w)} rad/s.`
        ]
      );
    }
    const Iw = rr(5, 20, 1) / 100,
      ww = R(20, 60),
      Ip = rr(3, 8, 1) / 1;
    const wp = (2 * Iw * ww) / Ip;
    return pn(
      `A student on a frictionless rotating stool (combined moment of inertia ${Ip} kg·m², initially at rest) holds a bicycle wheel (I = ${Iw} kg·m²) spinning at ${ww} rad/s about a vertical axis, then flips the axis 180°. What is the student's angular speed afterwards?`,
      wp,
      'rad/s',
      ok(wp, wp / 2, (Iw * ww) / Ip + ww, (Iw * ww) / (Ip + Iw), 2 * wp),
      [
        'Vertical angular momentum is conserved: initially I<sub>w</sub>ω; finally −I<sub>w</sub>ω + I<sub>p</sub>ω<sub>p</sub>.',
        `ω<sub>p</sub> = 2I<sub>w</sub>ω/I<sub>p</sub> = ${f3(wp)} rad/s.`
      ]
    );
  }
  const ANG2_MC = [
    {
      q: 'A skater pulls her arms in while spinning. Which quantity is conserved?',
      a: 'angular momentum, but not kinetic energy.',
      w: [
        'kinetic energy, but not angular momentum.',
        'both angular momentum and kinetic energy.',
        'neither.',
        'angular velocity.'
      ],
      e: 'The ice exerts no net torque, so L is constant; her muscles do positive work, so KE rises.'
    },
    {
      q: 'A planet in an elliptical orbit moves fastest…',
      a: 'at the point closest to the star.',
      w: [
        'at the point farthest from the star.',
        'at the same speed everywhere.',
        'when it is at the ends of the minor axis.',
        'at the point where gravity is weakest.'
      ],
      e: 'L = mvr (perpendicular) is constant, so the smallest r means the largest v.'
    },
    {
      q: 'The angular momentum of a system is constant when…',
      a: 'the net external torque on it is zero.',
      w: [
        'the net external force is zero.',
        'the kinetic energy is constant.',
        'its moment of inertia is constant.',
        'its angular speed is constant.'
      ],
      e: 'dL/dt = τ<sub>ext</sub>. Zero net force does not guarantee zero net torque.'
    },
    {
      q: 'A particle moves in a straight line at constant velocity. Its angular momentum about a fixed origin…',
      a: 'is constant in magnitude and direction.',
      w: [
        'is zero.',
        'increases linearly with time.',
        'changes direction.',
        'is constant only if the origin is on the line.'
      ],
      e: 'L = r × mv; r changes along the line but the perpendicular distance d does not, so L = mvd is constant.'
    },
    {
      q: 'A person on a spinning turntable extends both arms outward. Her angular speed…',
      a: 'decreases, since the moment of inertia increases while L stays constant.',
      w: ['increases.', 'stays the same.', 'decreases, since L decreases.', 'becomes zero.'],
      e: 'L = Iω is constant, so more I means less ω.'
    }
  ];
  xAdd('phys', 'angmom', 0.45, cl(gAng2), cl(gAng2), xBank(ANG2_MC));

  // ================= STATIC EQUILIBRIUM =================
  function gEq2() {
    const v = R(0, 7);
    if (v === 0) {
      const L = rr(20, 60, 1) / 10,
        W = R(50, 300),
        P = R(100, 600),
        x = rr(5, L * 10 - 5, 1) / 10;
      const R2 = ((W * L) / 2 + P * x) / L,
        R1 = W + P - R2;
      return Math.random() < 0.5
        ? pn(
            `A uniform ${W} N beam of length ${L} m rests on supports at its two ends. A ${P} N load sits ${x} m from the left end. What is the force from the right support?`,
            R2,
            'N',
            ok(R2, R1, (W + P) / 2, (P * x) / L, W / 2 + P),
            [
              'Torques about the left end: R₂L − W(L/2) − Px = 0.',
              `R₂ = (${W}·${f3(L / 2)} + ${P}·${x})/${L} = ${f3(R2)} N.`
            ]
          )
        : pn(
            `A uniform ${W} N beam of length ${L} m rests on supports at its two ends. A ${P} N load sits ${x} m from the left end. What is the force from the left support?`,
            R1,
            'N',
            ok(R1, R2, (W + P) / 2, W + P, (P * (L - x)) / L),
            [
              'Total: R₁ + R₂ = W + P. Torques about the left end give R₂ = (WL/2 + Px)/L.',
              `R₁ = ${W + P} − ${f3(R2)} = ${f3(R1)} N.`
            ]
          );
    }
    if (v === 1) {
      const L = rr(30, 60, 1) / 10,
        W = R(100, 400),
        P = R(200, 900),
        th = pick([50, 55, 60, 65, 70, 75]),
        x = rr(2, 9, 1) / 10;
      const Nw = (W / 2 + P * x) / Math.tan(rd(th)),
        mu = Nw / (W + P);
      return Math.random() < 0.5
        ? pn(
            `A uniform ${W} N ladder leans against a frictionless wall at ${th}° above the horizontal. A ${P} N person stands ${f3(x * 100)}% of the way up the ladder. What horizontal force does the wall exert?`,
            Nw,
            'N',
            ok(Nw, (W / 2 + P * x) * Math.tan(rd(th)), (W / 2 + P) / Math.tan(rd(th)), W / 2 / Math.tan(rd(th)), W + P),
            [
              'Torques about the foot: N<sub>w</sub>L sin θ = W(L/2)cos θ + P(xL)cos θ.',
              `N<sub>w</sub> = (W/2 + Px)/tan θ = (${f3(W / 2)} + ${f3(P * x)})/tan ${th}° = ${f3(Nw)} N.`
            ]
          )
        : pn(
            `A uniform ${W} N ladder leans against a frictionless wall at ${th}° above the horizontal. A ${P} N person stands ${f3(x * 100)}% of the way up. What is the minimum coefficient of static friction at the floor to keep it from slipping?`,
            mu,
            '',
            ok(mu, Nw / W, Nw / P, 1 / (2 * Math.tan(rd(th))), Math.tan(rd(th))),
            [
              'Horizontal: floor friction f = N<sub>w</sub>. Vertical: floor normal N = W + P.',
              `N<sub>w</sub> = (W/2 + Px)/tan θ = ${f3(Nw)} N.`,
              `μ ≥ f/N = ${f3(Nw)}/${W + P} = ${f3(mu)}.`
            ]
          );
    }
    if (v === 2) {
      const L = rr(10, 30, 1) / 10,
        m = R(10, 40),
        M = R(10, 60),
        th = pick([30, 37, 45, 53, 60]);
      const T = (g * (m / 2 + M)) / Math.sin(rd(th));
      const Hx = T * Math.cos(rd(th)),
        Hy = (m * g) / 2;
      const ask = R(0, 2);
      const q = `A uniform horizontal ${m} kg beam of length ${L} m is hinged to a wall at one end and held by a cable from its far end to the wall, at ${th}° above the horizontal. A ${M} kg sign hangs from the far end. `;
      if (ask === 0)
        return pn(
          q + 'What is the cable tension?',
          T,
          'N',
          ok(
            T,
            (g * (m + M)) / Math.sin(rd(th)),
            (g * (m / 2 + M)) / Math.cos(rd(th)),
            g * (m / 2 + M),
            (g * M) / Math.sin(rd(th))
          ),
          ['Torques about the hinge: T sin θ·L = mg(L/2) + MgL.', `T = g(m/2 + M)/sin θ = ${f3(T)} N.`]
        );
      if (ask === 1)
        return pn(
          q + 'What is the horizontal component of the hinge force?',
          Hx,
          'N',
          ok(Hx, T * Math.sin(rd(th)), T, g * (m + M), Hy),
          ['Horizontal balance: H<sub>x</sub> = T cos θ.', `T = ${f3(T)} N, so H<sub>x</sub> = ${f3(Hx)} N.`]
        );
      return pn(
        q + 'What is the magnitude of the vertical component of the hinge force?',
        Hy,
        'N',
        ok(Hy, g * (m + M), g * M, g * (m + M) - T, T * Math.sin(rd(th))),
        [
          'Vertical: H<sub>y</sub> + T sin θ = (m + M)g, and T sin θ = g(m/2 + M).',
          `H<sub>y</sub> = mg/2 = ${f3(Hy)} N (directed downward).`
        ]
      );
    }
    if (v === 3) {
      const a = pick([30, 37, 40, 45, 50]),
        b = pick([55, 60, 65, 70]),
        W = R(100, 600);
      const T1 = (W * Math.cos(rd(b))) / Math.sin(rd(a + b)),
        T2 = (W * Math.cos(rd(a))) / Math.sin(rd(a + b));
      const first = Math.random() < 0.5;
      return pn(
        `A ${W} N sign hangs from two cables attached to the ceiling. The first cable makes ${a}° with the horizontal on the left, the second makes ${b}° with the horizontal on the right. What is the tension in the ${first ? 'first (left)' : 'second (right)'} cable?`,
        first ? T1 : T2,
        'N',
        ok(
          first ? T1 : T2,
          W / 2,
          first ? T2 : T1,
          W / (2 * Math.sin(rd(first ? a : b))),
          ((W * Math.cos(rd(first ? a : b))) / Math.sin(rd(a + b))) * 0.5
        ),
        [
          'Horizontal: T₁cos α = T₂cos β. Vertical: T₁sin α + T₂sin β = W.',
          `Solving: T₁ = W cos β/sin(α + β) = ${f3(T1)} N, T₂ = W cos α/sin(α + β) = ${f3(T2)} N.`
        ]
      );
    }
    if (v === 4) {
      const L = rr(20, 40, 1) / 10,
        M = R(20, 60),
        d = round((L * rr(30, 45, 0)) / 100, 2),
        m = R(40, 90);
      const x = (M * (L / 2 - d)) / m;
      if (x > d) return gEq2();
      return pn(
        `A uniform ${M} kg plank of length ${L} m rests on a single support ${d} m from one end, so most of it overhangs on the other side. A ${m} kg person stands on the short side. How far from the support must the person stand for the plank to be just on the point of tipping toward the long side?`,
        x,
        'm',
        ok(x, (M * L) / (2 * m), (M * d) / m, L / 2 - d, (M * (L / 2 + d)) / m),
        [
          `The plank's weight acts at its center, which is L/2 − d = ${f3(L / 2 - d)} m from the support on the long side.`,
          'Just about to tip, the normal force acts at the support, so torques about it balance: m g x = M g (L/2 − d).',
          `x = M(L/2 − d)/m = ${f3(x)} m.`
        ]
      );
    }
    if (v === 5) {
      const m1 = R(1, 8),
        m2 = R(1, 8),
        x1 = R(0, 3),
        x2 = R(4, 9);
      const xc = (m1 * x1 + m2 * x2) / (m1 + m2);
      return pn(
        `Two small masses, ${m1} kg at x = ${x1} m and ${m2} kg at x = ${x2} m, are fixed on a very light rod. At what x should a single pivot be placed to balance the rod?`,
        xc,
        'm',
        ok(xc, (x1 + x2) / 2, (m1 * x2 + m2 * x1) / (m1 + m2), x2 - xc, (m1 + m2) * xc),
        [
          'Balance: torques about the pivot cancel, so the pivot is at the center of mass.',
          `x<sub>cm</sub> = (${m1}·${x1} + ${m2}·${x2})/${m1 + m2} = ${f3(xc)} m.`
        ]
      );
    }
    if (v === 6) {
      const M = R(2, 8),
        dd = rr(30, 50, 1) / 10,
        Lf = rr(250, 350, 0) / 10,
        ma = rr(10, 25, 1) / 10;
      const La = ((rr(10, 20, 1) / 100) * 10) / 10;
      const Lel = 0.3,
        Fb = (M * g * 0.35 + ma * g * 0.17) / 0.04;
      return pn(
        `In a simple arm model the biceps pulls vertically up at a point 4.0 cm from the elbow. The forearm is horizontal and holds a ${M} kg object in the hand, 35 cm from the elbow. The forearm itself (${ma} kg) has its center of mass 17 cm from the elbow. What is the biceps force?`,
        Fb,
        'N',
        ok(Fb, (M * g * 0.35) / 0.04, (M + ma) * g, (M * g + ma * g * 0.17) / 0.04, Fb / 2),
        [
          'Torques about the elbow: F(0.04) = Mg(0.35) + m<sub>a</sub>g(0.17).',
          `F = (${f3(M * g * 0.35)} + ${f3(ma * g * 0.17)})/0.04 = ${f3(Fb)} N.`
        ]
      );
    }
    const W = R(50, 300),
      th = pick([30, 40, 45, 50, 60]);
    const T = W / (2 * Math.sin(rd(th)));
    return pn(
      `A ${W} N picture hangs from a wire draped over a nail so that each half of the wire makes ${th}° with the horizontal. What is the tension in the wire?`,
      T,
      'N',
      ok(T, W / 2, W / (2 * Math.cos(rd(th))), W, W / Math.sin(rd(th))),
      ['Vertical balance: 2T sin θ = W (the horizontal parts cancel).', `T = ${W}/(2 sin ${th}°) = ${f3(T)} N.`]
    );
  }
  xAdd('phys', 'equil', 0.4, cl(gEq2), cl(gEq2));

  // ================= UNCERTAINTY & t' =================
  function gLab2() {
    const v = R(0, 8);
    if (v <= 2) {
      const n = R(5, 8),
        base = R(50, 150) / 10;
      const xs = [];
      for (let i = 0; i < n; i++) xs.push(round(base + (R(-9, 9) / 10) * (R(1, 3) / 2), 1));
      const mean = xs.reduce((a, b) => a + b, 0) / n;
      const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
      if (sd < 0.05) return gLab2();
      const sdom = sd / Math.sqrt(n);
      const data = xs.map(x => x.toFixed(1)).join(', ');
      const [qty, unit] = pick([['a length', 'cm'], ['a time', 's'], ['a mass', 'g']]);
      if (v === 0)
        return pn(
          `Repeated measurements of ${qty}: ${data} ${unit}. What is the mean?`,
          mean,
          unit,
          ok(mean, (Math.max(...xs) + Math.min(...xs)) / 2, sd, xs[Math.floor(n / 2)], (mean * n) / (n - 1)),
          [`Sum = ${f3(xs.reduce((a, b) => a + b, 0))}, n = ${n}.`, `Mean = ${f3(mean)} ${unit}.`]
        );
      if (v === 1)
        return pn(
          `Repeated measurements: ${data} ${unit}. What is the sample standard deviation (with n − 1)?`,
          sd,
          unit,
          ok(
            sd,
            Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / n),
            sdom,
            sd * sd,
            Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0))
          ),
          [`Mean = ${f3(mean)}.`, `Σ(xᵢ − mean)² = ${f3(sd * sd * (n - 1))}.`, `s = √(Σ/(n − 1)) = ${f3(sd)} ${unit}.`]
        );
      return pn(
        `Repeated measurements: ${data} ${unit}. What is the standard uncertainty of the mean (standard deviation of the mean)?`,
        sdom,
        unit,
        ok(sdom, sd, sd / n, sd * Math.sqrt(n), sd / (n - 1)),
        [
          `Mean = ${f3(mean)}, sample s = ${f3(sd)} ${unit}.`,
          `δ<sub>mean</sub> = s/√n = ${f3(sd)}/√${n} = ${f3(sdom)} ${unit}.`
        ]
      );
    }
    if (v === 3) {
      const ctx = pick([
        ['spring constant', 'N/m'],
        ['g', 'm/s²'],
        ['density', 'g/cm³'],
        ['focal length', 'cm']
      ]);
      // Keep the two values at least 0.3 apart so t′ is never 0 (all distractors would collapse to 0).
      const off = rr(3, 30, 1) * (R(0, 1) ? 1 : -1);
      const a = rr(50, 200, 1) / 10,
        b = round(a + off / 10, 1),
        da = rr(1, 8, 1) / 10,
        db = rr(1, 8, 1) / 10;
      const t = Math.abs(a - b) / Math.sqrt(da * da + db * db);
      return pn(
        `Two measurements of the ${ctx[0]}: ${a.toFixed(1)} ± ${da.toFixed(1)} ${ctx[1]} and ${b.toFixed(1)} ± ${db.toFixed(1)} ${ctx[1]}. What is t′?`,
        t,
        '',
        ok(
          t,
          Math.abs(a - b) / (da + db),
          Math.abs(a - b) / Math.sqrt(da * da - db * db || 1),
          Math.abs(a - b),
          Math.abs(a - b) / Math.sqrt(da * db)
        ),
        ['t′ = |a − b|/√(δa² + δb²).', `t′ = ${f3(Math.abs(a - b))}/√(${da.toFixed(1)}² + ${db.toFixed(1)}²) = ${f3(t)}.`]
      );
    }
    if (v === 4) {
      const a = rr(80, 120, 1) / 10,
        da = rr(1, 5, 1) / 10,
        db = rr(1, 5, 1) / 10;
      const target = pick([0.5, 2, 4]);
      const diff = target * Math.sqrt(da * da + db * db);
      const b = round(a + diff, 1);
      const tt = Math.abs(a - b) / Math.sqrt(da * da + db * db);
      const concl =
        tt < 1
          ? 'The results agree within uncertainty.'
          : tt > 3
            ? 'The results disagree.'
            : 'The result is inconclusive.';
      const all = ['The results agree within uncertainty.', 'The results disagree.', 'The result is inconclusive.'];
      return mc(
        `Using the usual guideline (t′ &lt; 1 agree, t′ &gt; 3 disagree, in between inconclusive), what do you conclude when comparing ${a.toFixed(1)} ± ${da.toFixed(1)} with ${b.toFixed(1)} ± ${db.toFixed(1)}?`,
        concl,
        all
          .filter(s => s !== concl)
          .concat([
            'The uncertainties are too small to compare.',
            'The measurement with the larger uncertainty is wrong.'
          ]),
        [`t′ = ${f3(Math.abs(a - b))}/√(${da.toFixed(1)}² + ${db.toFixed(1)}²) = ${f3(tt)}.`, concl],
        'Compute t′ first.'
      );
    }
    if (v === 5) {
      const x = rr(20, 90, 1) / 10,
        dx = rr(1, 4, 1) / 10,
        y = rr(20, 90, 1) / 10,
        dy = rr(1, 4, 1) / 10;
      const kind = R(0, 3);
      if (kind === 0) {
        const z = x + y,
          dz = Math.sqrt(dx * dx + dy * dy);
        return pn(
          `x = ${x.toFixed(1)} ± ${dx.toFixed(1)} and y = ${y.toFixed(1)} ± ${dy.toFixed(1)}. What is the uncertainty in z = x + y?`,
          dz,
          '',
          ok(dz, dx + dy, Math.abs(dx - dy), dx * dy, dz * 2),
          ['For sums: δz = √(δx² + δy²).', `δz = √(${dx.toFixed(1)}² + ${dy.toFixed(1)}²) = ${f3(dz)} (z = ${f3(z)}).`]
        );
      }
      if (kind === 1) {
        const z = x * y,
          dz = z * Math.sqrt((dx / x) ** 2 + (dy / y) ** 2);
        return pn(
          `x = ${x.toFixed(1)} ± ${dx.toFixed(1)} and y = ${y.toFixed(1)} ± ${dy.toFixed(1)}. What is the uncertainty in z = xy?`,
          dz,
          '',
          ok(
            dz,
            z * (dx / x + dy / y),
            Math.sqrt(dx * dx + dy * dy),
            x * dy + y * dx - 0.001,
            z * Math.sqrt(dx * dx + dy * dy)
          ),
          [
            'For products add relative uncertainties in quadrature: δz/z = √((δx/x)² + (δy/y)²).',
            `z = ${f3(z)}, δz = ${f3(z)}·√((${dx.toFixed(1)}/${x.toFixed(1)})² + (${dy.toFixed(1)}/${y.toFixed(1)})²) = ${f3(dz)}.`
          ]
        );
      }
      if (kind === 2) {
        const z = x * x * y,
          rel = Math.sqrt(((2 * dx) / x) ** 2 + (dy / y) ** 2),
          dz = z * rel;
        return pn(
          `x = ${x.toFixed(1)} ± ${dx.toFixed(1)} and y = ${y.toFixed(1)} ± ${dy.toFixed(1)}. What is the uncertainty in z = x²y?`,
          dz,
          '',
          ok(
            dz,
            z * Math.sqrt((dx / x) ** 2 + (dy / y) ** 2),
            z * ((2 * dx) / x + dy / y),
            z * Math.sqrt(2 * (dx / x) ** 2 + (dy / y) ** 2),
            2 * dx * y
          ),
          [
            'A power multiplies the relative uncertainty: δz/z = √((2δx/x)² + (δy/y)²).',
            `z = ${f3(z)}, δz/z = ${f3(rel)}, δz = ${f3(dz)}.`
          ]
        );
      }
      const z = x / y,
        dz = z * Math.sqrt((dx / x) ** 2 + (dy / y) ** 2);
      return pn(
        `x = ${x.toFixed(1)} ± ${dx.toFixed(1)} and y = ${y.toFixed(1)} ± ${dy.toFixed(1)}. What is the uncertainty in z = x/y?`,
        dz,
        '',
        ok(dz, z * (dx / x + dy / y), z * (dx / x - dy / y), dx / dy, Math.sqrt(dx * dx + dy * dy)),
        ['Quotients combine like products: δz/z = √((δx/x)² + (δy/y)²).', `z = ${f3(z)}, δz = ${f3(dz)}.`]
      );
    }
    if (v === 6) {
      const L = (rr(500, 1500, 0) / 1000) * 1,
        dL = rr(1, 5, 0) / 1000,
        T = rr(150, 300, 0) / 100,
        dT = rr(1, 5, 0) / 100;
      const gg = (4 * Math.PI ** 2 * L) / (T * T),
        rel = Math.sqrt((dL / L) ** 2 + ((2 * dT) / T) ** 2);
      return pn(
        `A pendulum has L = ${L.toFixed(3)} ± ${dL.toFixed(3)} m and period T = ${T.toFixed(2)} ± ${dT.toFixed(2)} s. Using g = 4π²L/T², what is the uncertainty in g?`,
        gg * rel,
        'm/s²',
        ok(
          gg * rel,
          gg * (dL / L + dT / T),
          gg * Math.sqrt((dL / L) ** 2 + (dT / T) ** 2),
          gg * (dL / L + (2 * dT) / T),
          (gg * rel) / 2
        ),
        [
          'g ∝ L T⁻²: δg/g = √((δL/L)² + (2δT/T)²).',
          `g = ${f3(gg)} m/s², δg/g = ${f3(rel)}, δg = ${f3(gg * rel)} m/s².`
        ]
      );
    }
    if (v === 7) {
      const n1 = R(4, 10),
        k = pick([4, 9, 16]),
        s = rr(2, 9, 1) / 10;
      const sd1 = s / Math.sqrt(n1),
        sd2 = s / Math.sqrt(n1 * k);
      return pn(
        `With ${n1} readings the standard uncertainty of the mean is ${f3(sd1)} units. If you take ${n1 * k} readings instead (same spread), what would it be?`,
        sd2,
        'units',
        ok(sd2, sd1 / k, sd1 * k, sd1 / (k - 1), sd1 / 2),
        [
          'δ<sub>mean</sub> = s/√n and s stays about the same.',
          `New = old/√${k} = ${f3(sd1)}/${Math.sqrt(k)} = ${f3(sd2)}.`
        ]
      );
    }
    const val = rr(500, 1500, 0) / 100,
      unc = rr(11, 99, 0) / 1000;
    const u1 = Number(unc.toPrecision(1)),
      dec = Math.max(0, -Math.floor(Math.log10(u1)));
    const right = `${val.toFixed(dec)} ± ${u1.toFixed(dec)}`;
    return mc(
      `A measurement gives ${val} with an uncertainty of ${unc}. Quoting the uncertainty to one significant figure, which is the properly reported result?`,
      right,
      [
        `${val} ± ${unc}`,
        `${val.toFixed(dec + 2)} ± ${u1.toFixed(dec)}`,
        `${val.toFixed(Math.max(0, dec - 1))} ± ${u1.toFixed(dec)}`,
        `${val.toFixed(dec)} ± ${(u1 * 10).toFixed(dec)}`
      ],
      ['Round the uncertainty to one significant figure.', 'Then round the value to the same decimal place.'],
      "The last digit of the value should match the uncertainty's decimal place."
    );
  }
  xAdd('phys', 'lab', 0.4, cl(gLab2), cl(gLab2));
})();
