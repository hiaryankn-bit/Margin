// ===== Extra question generators and bank items for PHYS 121 (course id 'phys') =====
// Owner: the PHYS 121 squad.
// Loads after every course file and before questions/examfmt, so topics extended here still get the course's
// real test format applied. Use xAdd(cid, nodeId, weight, ...generators) and xNode(cid, worldId, node, after)
// from questions/examx.js to extend topics; never edit other files.
// This file (PHYS-DRILL-A): vec, kin, incline, newton. All new questions use g = 9.8 m/s².

const XPG = 9.8;
const xpS = x => sig(x, 3);
const xpGn = '(g = 9.8 m/s²)';
const xpSub = (b, s) => `${b}<sub>${s}</sub>`;
// numeric multiple choice that drops any distractor within 10% of the answer
function xpNq(prompt, value, o = {}) {
  const far = w => w != null && isFinite(w) && Math.abs(w - value) > 0.1 * Math.max(Math.abs(value), 1e-9);
  const q = nq(prompt, value, { ...o, wrong: (o.wrong || []).filter(far) });
  return q;
}
// plain multiple choice with at least four wrong answers
const xpMc = (prompt, right, wrongs, steps, hint) =>
  mc(
    prompt,
    right,
    wrongs,
    steps,
    hint || 'Draw the situation and name every force or component before you calculate.'
  );
const xpNum = n => String(n).replace('-', '−');

// ======================================================================
// Vector Components
// ======================================================================
const XP_ANG = [
  0, 20, 25, 30, 35, 37, 40, 45, 50, 53, 60, 65, 70, 75, 90, 110, 120, 135, 150, 200, 210, 225, 240, 300, 315, 330
];
const xpCart = (m, deg) => [m * Math.cos(deg * D2R), m * Math.sin(deg * D2R)];
const xpAngOf = (x, y) => {
  let a = Math.atan2(y, x) / D2R;
  return a < 0 ? a + 360 : a;
};

function gVecSum() {
  const A = R(5, 40),
    B = R(5, 40);
  const ta = pick(XP_ANG),
    tb = pick(XP_ANG.filter(t => Math.abs(t - ta) > 15));
  const [ax, ay] = xpCart(A, ta),
    [bx, by] = xpCart(B, tb);
  const sx = ax + bx,
    sy = ay + by,
    mag = Math.hypot(sx, sy);
  const ang = xpAngOf(sx, sy);
  const stem = `Vector P has magnitude ${A} N at ${ta}° counter-clockwise from +x. Vector Q has magnitude ${B} N at ${tb}° counter-clockwise from +x. `;
  const steps = [
    `P = (${xpS(ax)}, ${xpS(ay)}) N and Q = (${xpS(bx)}, ${xpS(by)}) N, from A cos θ and A sin θ.`,
    `P + Q = (${xpS(sx)}, ${xpS(sy)}) N.`
  ];
  if (Math.random() < 0.5)
    return xpNq(stem + 'What is the magnitude of P + Q?', mag, {
      unit: 'N',
      wrong: [A + B, Math.hypot(A, B), Math.abs(sx) + Math.abs(sy), Math.hypot(ax - bx, ay - by), Math.abs(A - B)],
      steps: [...steps, `|P + Q| = √(${xpS(sx)}² + ${xpS(sy)}²) = ${xpS(mag)} N.`],
      hint: 'Add components, never magnitudes.'
    });
  return xpNq(stem + 'What is the direction of P + Q, counter-clockwise from +x (0° to 360°)?', ang, {
    fmt: v => xpS(v) + '°',
    wrong: [Math.atan(sy / sx) / D2R, mod(ang + 180, 360), mod(90 - ang, 360), (ta + tb) / 2, Math.atan(sx / sy) / D2R],
    steps: [
      ...steps,
      `tan⁻¹(${xpS(sy)}/${xpS(sx)}) = ${xpS(Math.atan(sy / sx) / D2R)}°; the signs put P + Q in quadrant ${Math.floor(ang / 90) + 1}, so θ = ${xpS(ang)}°.`
    ],
    hint: 'Check the signs of both components to pick the quadrant.'
  });
}

function gVecMissing() {
  const cx = R(-30, 30),
    cy = R(-30, 30),
    ax = R(-25, 25),
    ay = R(-25, 25);
  const bx = cx - ax,
    by = cy - ay;
  if (!bx || !by) return gVecMissing();
  const askX = Math.random() < 0.5;
  const val = askX ? bx : by;
  return xpNq(
    `Vectors A = (${xpNum(ax)}, ${xpNum(ay)}) m and B add to give C = (${xpNum(cx)}, ${xpNum(cy)}) m. What is the ${askX ? 'x' : 'y'}-component of B?`,
    val,
    {
      unit: 'm',
      int: true,
      wrong: [askX ? cx + ax : cy + ay, askX ? by : bx, -val, askX ? cx : cy, askX ? ax - cx : ay - cy],
      steps: [
        `A + B = C, so B = C − A.`,
        `B<sub>${askX ? 'x' : 'y'}</sub> = ${xpNum(askX ? cx : cy)} − (${xpNum(askX ? ax : ay)}) = ${xpNum(val)} m.`
      ],
      hint: 'Subtract the known vector from the total, component by component.'
    }
  );
}

const XP_COMPASS = {
  north: [0, 1],
  south: [0, -1],
  east: [1, 0],
  west: [-1, 0]
};
function gVecCompass() {
  const v = R(8, 90),
    th = pick([15, 20, 25, 30, 35, 40, 50, 55, 60, 65, 70]);
  const ref = pick(['north', 'south', 'east', 'west']);
  const toward = pick(ref === 'north' || ref === 'south' ? ['east', 'west'] : ['north', 'south']);
  const thing = pick(['A drone flies', 'A ship sails', 'A hiker walks', 'A plane flies']);
  const askRef = Math.random() < 0.5;
  const ask = askRef ? ref : toward;
  const val = askRef ? v * Math.cos(th * D2R) : v * Math.sin(th * D2R);
  const other = askRef ? v * Math.sin(th * D2R) : v * Math.cos(th * D2R);
  const un = pick(['km', 'm']);
  return xpNq(
    `${thing} ${v} ${un} on a heading ${th}° ${toward} of ${ref}. How far does it travel in the ${ask} direction?`,
    val,
    {
      unit: un,
      wrong: [
        other,
        v,
        v * Math.tan(th * D2R),
        v / Math.cos(th * D2R),
        v * (askRef ? 1 - Math.cos(th * D2R) : 1 - Math.sin(th * D2R))
      ],
      steps: [
        `“${th}° ${toward} of ${ref}” means the angle is measured from the ${ref} direction, so the ${ref} component uses cos and the ${toward} component uses sin.`,
        askRef ? `${ref}: ${v} cos ${th}° = ${xpS(val)} ${un}.` : `${toward}: ${v} sin ${th}° = ${xpS(val)} ${un}.`
      ],
      hint: 'The angle is measured from the direction named after “of”. Component along that direction is cos.'
    }
  );
}

function gVecDot() {
  const ax = R(-9, 9) || 4,
    ay = R(-9, 9) || -3,
    bx = R(-9, 9) || 5,
    by = R(-9, 9) || 6;
  const dot = ax * bx + ay * by;
  if (dot === 0) return gVecDot();
  const ma = Math.hypot(ax, ay),
    mb = Math.hypot(bx, by);
  const phi = Math.acos(Math.max(-1, Math.min(1, dot / (ma * mb)))) / D2R;
  const stem = `A = (${xpNum(ax)}, ${xpNum(ay)}) and B = (${xpNum(bx)}, ${xpNum(by)}), both in metres. `;
  if (Math.random() < 0.45)
    return xpNq(stem + 'What is the scalar product A · B?', dot, {
      unit: 'm²',
      int: true,
      wrong: [ax * by - ay * bx, ax * bx - ay * by, ax * by + ay * bx, Math.abs(dot) + 10, -dot],
      steps: [
        `A · B = A<sub>x</sub>B<sub>x</sub> + A<sub>y</sub>B<sub>y</sub> = (${xpNum(ax)})(${xpNum(bx)}) + (${xpNum(ay)})(${xpNum(by)}) = ${xpNum(dot)} m².`
      ],
      hint: 'Multiply matching components and add.'
    });
  return xpNq(stem + 'What is the angle between A and B?', phi, {
    fmt: v => xpS(v) + '°',
    wrong: [
      180 - phi,
      Math.acos(dot / (ma + mb)) / D2R || 10,
      90 - phi,
      Math.atan2(dot, ma * mb) / D2R,
      Math.asin(Math.min(1, Math.abs(dot) / (ma * mb))) / D2R
    ],
    steps: [
      `A · B = ${xpNum(dot)} m², |A| = ${xpS(ma)} m, |B| = ${xpS(mb)} m.`,
      `cos φ = A · B/(|A||B|) = ${xpS(dot / (ma * mb))}, so φ = ${xpS(phi)}°.`
    ],
    hint: 'Use A · B = AB cos φ and solve for the angle.'
  });
}

function gVecLegs() {
  const d1 = R(2, 20),
    d2 = R(2, 20),
    d3 = R(1, 15);
  const sx = d1 - d3,
    sy = d2;
  if (!sx) return gVecLegs();
  const mag = Math.hypot(sx, sy);
  const un = pick(['km', 'm']);
  return xpNq(
    `A runner goes ${d1} ${un} east, then ${d2} ${un} north, then ${d3} ${un} west. How far is the runner from the start?`,
    mag,
    {
      unit: un,
      wrong: [d1 + d2 + d3, Math.hypot(d1 + d3, d2), Math.hypot(d1, d2), Math.abs(sx) + d2, d1 + d2 - d3],
      steps: [
        `Net east = ${d1} − ${d3} = ${sx} ${un}; net north = ${d2} ${un}.`,
        `Distance from the start = √(${sx}² + ${d2}²) = ${xpS(mag)} ${un}. (The distance travelled, ${d1 + d2 + d3} ${un}, is a different quantity.)`
      ],
      hint: 'Displacement is the straight line from start to finish.'
    }
  );
}

function gVecScale() {
  const ax = R(-8, 8) || 3,
    ay = R(-8, 8) || -2,
    bx = R(-8, 8) || -4,
    by = R(-8, 8) || 5;
  const p = R(2, 4),
    r = R(2, 3);
  const askX = Math.random() < 0.5;
  const val = askX ? p * ax - r * bx : p * ay - r * by;
  if (val === 0) return gVecScale();
  return xpNq(
    `A = (${xpNum(ax)}, ${xpNum(ay)}) and B = (${xpNum(bx)}, ${xpNum(by)}). What is the ${askX ? 'x' : 'y'}-component of ${p}A − ${r}B?`,
    val,
    {
      int: true,
      wrong: [
        askX ? p * ax + r * bx : p * ay + r * by,
        askX ? p * bx - r * ax : p * by - r * ay,
        askX ? ax - bx : ay - by,
        askX ? p * ax - bx : p * ay - by,
        -val
      ],
      steps: [
        `Work on one component at a time: ${p}A<sub>${askX ? 'x' : 'y'}</sub> − ${r}B<sub>${askX ? 'x' : 'y'}</sub>.`,
        `= ${p}(${xpNum(askX ? ax : ay)}) − ${r}(${xpNum(askX ? bx : by)}) = ${xpNum(val)}.`
      ],
      hint: 'Scale each vector first, then subtract matching components.'
    }
  );
}

function gVecRange() {
  const a = R(4, 15),
    b = a + R(3, 12);
  const lo = b - a,
    hi = a + b;
  const inside = [];
  for (let v = lo; v <= hi; v++) inside.push(v);
  const ins = shuffle(inside.slice(1, -1).length >= 3 ? inside.slice(1, -1) : inside);
  const outs = uniq([lo - 1, lo - 2, hi + 1, hi + 2, hi + 4, Math.max(0, lo - 3)]).filter(
    v => (v >= 0 && v < lo) || v > hi
  );
  const stem = `Two vectors have magnitudes ${a} N and ${b} N. Their directions are not specified. `;
  const steps = [
    `The sum is smallest when the vectors are opposite: ${b} − ${a} = ${lo} N, and largest when parallel: ${b} + ${a} = ${hi} N.`,
    `Any magnitude from ${lo} N to ${hi} N is possible; values outside that range are not.`
  ];
  if (Math.random() < 0.5)
    return xpMc(
      stem + 'Which one of these could be the magnitude of their vector sum?',
      `${ins[0]} N`,
      outs.slice(0, 4).map(v => `${v} N`),
      steps,
      'Think of the two extreme cases: parallel and anti-parallel.'
    );
  const o = shuffle(outs)[0];
  return xpMc(
    stem + 'Which one of these can <b>not</b> be the magnitude of their vector sum?',
    `${o} N`,
    ins.slice(0, 4).map(v => `${v} N`),
    steps,
    'Think of the two extreme cases: parallel and anti-parallel.'
  );
}

function gVecPull() {
  const F = R(20, 200),
    th = pick([15, 20, 25, 30, 35, 40, 45, 50, 55, 60]);
  const obj = pick(['sled', 'wagon', 'suitcase', 'lawn roller']);
  const kind = R(0, 2);
  const fx = F * Math.cos(th * D2R),
    fy = F * Math.sin(th * D2R);
  if (kind === 0)
    return xpNq(
      `A rope pulls a ${obj} with a ${F} N force at ${th}° above the horizontal. What is the horizontal component of the pull?`,
      fx,
      {
        unit: 'N',
        wrong: [fy, F, F * Math.tan(th * D2R), F / Math.cos(th * D2R), F - fx],
        steps: [
          `The angle is measured from the horizontal, so F<sub>x</sub> = F cos θ = ${F} cos ${th}° = ${xpS(fx)} N.`
        ],
        hint: 'Angle measured from the horizontal: horizontal part is cos.'
      }
    );
  if (kind === 1)
    return xpNq(
      `A rope pulls a ${obj} with a ${F} N force at ${th}° above the horizontal. How much of the pull acts to lift the ${obj} (the vertical component)?`,
      fy,
      {
        unit: 'N',
        wrong: [fx, F, F * Math.cos(th * D2R) * Math.tan(th * D2R) * 2, F / Math.sin(th * D2R), F - fy],
        steps: [`F<sub>y</sub> = F sin θ = ${F} sin ${th}° = ${xpS(fy)} N.`],
        hint: 'Vertical part of a force at angle θ above horizontal is F sin θ.'
      }
    );
  return xpNq(
    `A rope at ${th}° above the horizontal must supply a ${Math.round(fx)} N horizontal pull on a ${obj}. What tension does the rope need?`,
    Math.round(fx) / Math.cos(th * D2R),
    {
      unit: 'N',
      wrong: [
        Math.round(fx) * Math.cos(th * D2R),
        Math.round(fx) / Math.sin(th * D2R),
        Math.round(fx) * Math.sin(th * D2R),
        Math.round(fx)
      ],
      steps: [
        `T cos θ = F<sub>x</sub>, so T = F<sub>x</sub>/cos θ = ${Math.round(fx)}/cos ${th}° = ${xpS(Math.round(fx) / Math.cos(th * D2R))} N.`
      ],
      hint: 'The horizontal component is only part of the tension, so T must be larger than it.'
    }
  );
}

function gVecQuad() {
  const sx = pick([-1, 1]),
    sy = pick([-1, 1]);
  const x = R(2, 15) * sx,
    y = R(2, 15) * sy;
  const quad = sx > 0 ? (sy > 0 ? 1 : 4) : sy > 0 ? 2 : 3;
  const rng = ['between 0° and 90°', 'between 90° and 180°', 'between 180° and 270°', 'between 270° and 360°'];
  const nm = pick(['velocity', 'displacement', 'force', 'acceleration']);
  const un = { velocity: 'm/s', displacement: 'm', force: 'N', acceleration: 'm/s²' }[nm];
  const ref = Math.atan(Math.abs(y / x)) / D2R;
  return xpMc(
    `${/^[aeiou]/.test(nm) ? 'An' : 'A'} ${nm} vector has components (${xpNum(x)}, ${xpNum(y)}) ${un}. Measured counter-clockwise from +x, its direction angle is…`,
    rng[quad - 1],
    rng
      .filter((_, i) => i !== quad - 1)
      .concat([`${xpS(Math.atan(y / x) / D2R)}°, always, because a calculator’s tan⁻¹ is correct`]),
    [
      `x is ${x > 0 ? 'positive' : 'negative'} and y is ${y > 0 ? 'positive' : 'negative'}, so the vector is in quadrant ${quad}.`,
      `The reference angle is ${xpS(ref)}°, so θ = ${xpS(xpAngOf(x, y))}°, which is ${rng[quad - 1]}.`
    ],
    'Signs of the components fix the quadrant; tan⁻¹ alone only gives a value from −90° to 90°.'
  );
}

function gVecUnit() {
  const ax = R(-12, 12) || 3,
    ay = R(-12, 12) || 4;
  const m = Math.hypot(ax, ay);
  const askX = Math.random() < 0.5;
  const val = (askX ? ax : ay) / m;
  return xpNq(
    `A = (${xpNum(ax)}, ${xpNum(ay)}) m. What is the ${askX ? 'x' : 'y'}-component of the unit vector pointing along A?`,
    val,
    {
      wrong: [
        askX ? ax : ay,
        (askX ? ay : ax) / m,
        (askX ? ax : ay) / (Math.abs(ax) + Math.abs(ay)),
        m / (askX ? ax : ay)
      ],
      steps: [
        `|A| = √(${ax}² + ${ay}²) = ${xpS(m)} m.`,
        `Unit vector component = A<sub>${askX ? 'x' : 'y'}</sub>/|A| = ${xpNum(askX ? ax : ay)}/${xpS(m)} = ${xpS(val)}.`
      ],
      hint: 'Divide each component by the magnitude.'
    }
  );
}

xAdd(
  'phys',
  'vec',
  0.85,
  gVecSum,
  gVecMissing,
  gVecCompass,
  gVecDot,
  gVecLegs,
  gVecScale,
  gVecRange,
  gVecPull,
  gVecQuad,
  gVecUnit
);

// ======================================================================
// Constant Acceleration
// ======================================================================
function gKinStop() {
  const v0 = R(8, 40),
    a = R(30, 90) / 10;
  const kind = R(0, 2);
  const th = pick(['A car', 'A cyclist', 'A train', 'A truck']);
  const d = (v0 * v0) / (2 * a),
    t = v0 / a;
  if (kind === 0)
    return xpNq(
      `${th} travelling at ${v0} m/s brakes with a constant deceleration of ${xpS(a)} m/s². How far does it travel before stopping?`,
      d,
      {
        unit: 'm',
        wrong: [(v0 * v0) / a, v0 * t, v0 / a, (v0 * v0 * a) / 2],
        steps: [
          `v² = v₀² + 2aΔx with v = 0 and a = −${xpS(a)}: Δx = v₀²/(2|a|).`,
          `Δx = ${v0}²/(2 × ${xpS(a)}) = ${xpS(d)} m.`
        ],
        hint: 'You know v, v₀ and a but not t: use the equation without t.'
      }
    );
  if (kind === 1)
    return xpNq(
      `${th} travelling at ${v0} m/s brakes with a constant deceleration of ${xpS(a)} m/s². How long does it take to stop?`,
      t,
      {
        unit: 's',
        wrong: [(2 * d) / v0 / 2, v0 * a, d / v0 / 2, v0 / (2 * a)],
        steps: [`v = v₀ + at with v = 0: t = v₀/|a| = ${v0}/${xpS(a)} = ${xpS(t)} s.`],
        hint: 'v = v₀ + at.'
      }
    );
  const t1 = Math.round(t * 0.5 * 10) / 10;
  const v1 = v0 - a * t1;
  return xpNq(
    `${th} travelling at ${v0} m/s brakes with a constant deceleration of ${xpS(a)} m/s². What is its speed ${t1} s after the brakes are applied?`,
    v1,
    {
      unit: 'm/s',
      wrong: [v0 + a * t1, v0 - a * t1 * t1, a * t1, v0 - (a * t1) / 2],
      steps: [`v = v₀ + at = ${v0} + (−${xpS(a)})(${t1}) = ${xpS(v1)} m/s.`],
      hint: 'Deceleration means the acceleration points opposite to the velocity.'
    }
  );
}

function gKinFindA() {
  const v1 = R(2, 15),
    v2 = v1 + R(6, 25),
    d = R(40, 300);
  const a = (v2 * v2 - v1 * v1) / (2 * d);
  const t = (2 * d) / (v1 + v2);
  const th = pick(['A sports car', 'A sprinter', 'A cart on a track', 'A rocket sled']);
  if (Math.random() < 0.5)
    return xpNq(
      `${th} speeds up uniformly from ${v1} m/s to ${v2} m/s over a distance of ${d} m. What is its acceleration?`,
      a,
      {
        unit: 'm/s²',
        wrong: [(v2 - v1) / d, (v2 * v2) / (2 * d), (v2 * v2 - v1 * v1) / d, (v2 - v1) / t / 2, (v2 + v1) / (2 * d)],
        steps: [`No time given, so use v² = v₀² + 2aΔx.`, `a = (${v2}² − ${v1}²)/(2 × ${d}) = ${xpS(a)} m/s².`],
        hint: 'Pick the equation with no t.'
      }
    );
  return xpNq(
    `${th} speeds up uniformly from ${v1} m/s to ${v2} m/s over a distance of ${d} m. How long does that take?`,
    t,
    {
      unit: 's',
      wrong: [d / v2, d / v1, (2 * d) / (v2 - v1), d / ((v2 - v1) / 2) / 2],
      steps: [
        `For constant acceleration the average velocity is (v₀ + v)/2 = ${xpS((v1 + v2) / 2)} m/s.`,
        `t = Δx/v̄ = ${d}/${xpS((v1 + v2) / 2)} = ${xpS(t)} s.`
      ],
      hint: 'Average velocity is the mean of the start and end velocities when a is constant.'
    }
  );
}

function gKinDrop() {
  const h = pick([5, 8, 10, 12, 15, 20, 25, 30, 40, 45, 50, 60, 80, 100]);
  const obj = pick(['A rock', 'A tool', 'A coin', 'A water balloon', 'A brick']);
  const t = Math.sqrt((2 * h) / XPG),
    v = Math.sqrt(2 * XPG * h);
  if (Math.random() < 0.5)
    return xpNq(
      `${obj} is dropped from rest from a height of ${h} m. Ignore air resistance ${xpGn}. How long does it take to reach the ground?`,
      t,
      {
        unit: 's',
        wrong: [Math.sqrt(h / XPG), h / XPG, Math.sqrt(2 * h * XPG), (2 * h) / XPG, Math.sqrt(h / (2 * XPG))],
        steps: [`Δy = ½gt² with v₀ = 0, so t = √(2h/g).`, `t = √(2 × ${h}/9.8) = ${xpS(t)} s.`],
        hint: 'Dropped means v₀ = 0; use Δy = ½gt².'
      }
    );
  return xpNq(
    `${obj} is dropped from rest from a height of ${h} m. Ignore air resistance ${xpGn}. What is its speed just before it hits the ground?`,
    v,
    {
      unit: 'm/s',
      wrong: [Math.sqrt(XPG * h), XPG * Math.sqrt(h), XPG * t * 0.5, 2 * XPG * h, Math.sqrt((2 * h) / XPG)],
      steps: [`v² = v₀² + 2gΔy = 0 + 2(9.8)(${h}).`, `v = ${xpS(v)} m/s.`],
      hint: 'v² = 2gh when starting from rest.'
    }
  );
}

function gKinUp() {
  const v0 = R(8, 40);
  const obj = pick(['A ball', 'A stone', 'A javelin', 'A flare']);
  const H = (v0 * v0) / (2 * XPG),
    T = (2 * v0) / XPG;
  const k = R(0, 3);
  const base = `${obj} is thrown straight up at ${v0} m/s from the ground. Ignore air resistance ${xpGn}. `;
  if (k === 0)
    return xpNq(base + 'What maximum height does it reach?', H, {
      unit: 'm',
      wrong: [(v0 * v0) / XPG, v0 / XPG, ((v0 * T) / 2) * 2, (v0 * v0 * XPG) / 2],
      steps: [`At the top v = 0: 0 = v₀² − 2gH.`, `H = ${v0}²/(2 × 9.8) = ${xpS(H)} m.`],
      hint: 'Velocity is zero at the top.'
    });
  if (k === 1)
    return xpNq(base + 'How long until it returns to the ground?', T, {
      unit: 's',
      wrong: [v0 / XPG, Math.sqrt((2 * H) / XPG), (2 * H) / XPG, v0 / XPG + 1 / 2],
      steps: [`Time up = v₀/g = ${xpS(v0 / XPG)} s, and the time down is the same.`, `T = 2v₀/g = ${xpS(T)} s.`],
      hint: 'Up and down take equal times back at the starting height.'
    });
  if (k === 2) {
    const y = Math.round(H * R(30, 80)) / 100;
    const v = Math.sqrt(v0 * v0 - 2 * XPG * y);
    return xpNq(base + `What is its speed when it is ${xpS(y)} m above the ground?`, v, {
      unit: 'm/s',
      wrong: [
        v0 - XPG * y,
        v0 * v0 - 2 * XPG * y,
        Math.sqrt(v0 * v0 + 2 * XPG * y),
        v0 - Math.sqrt(2 * XPG * y),
        v0 / 2
      ],
      steps: [
        `v² = v₀² − 2gy = ${v0}² − 2(9.8)(${xpS(y)}) = ${xpS(v * v)}.`,
        `v = ${xpS(v)} m/s (the same going up or coming down).`
      ],
      hint: 'Use the equation with no t.'
    });
  }
  const t = Math.round(((v0 / XPG) * R(30, 80)) / 10) / 10;
  const v = v0 - XPG * t;
  return xpNq(base + `What is its velocity ${t} s after release? Take up as positive.`, v, {
    unit: 'm/s',
    wrong: [-v, v0 + XPG * t, v0 - XPG * t * t, Math.abs(v) * 0.5 + 0.0, v0 - XPG],
    steps: [
      `v = v₀ − gt = ${v0} − 9.8(${t}) = ${xpS(v)} m/s.`,
      v >= 0 ? 'Positive: still moving up.' : 'Negative: already falling.'
    ],
    hint: 'Up is positive, so a = −g.'
  });
}

function gKinTwoStage() {
  const a = R(10, 40) / 10,
    t1 = R(4, 12),
    t2 = R(5, 30);
  const v = a * t1,
    d = 0.5 * a * t1 * t1 + v * t2;
  const th = pick(['A cyclist', 'A sprinter', 'A train', 'A robot cart']);
  return xpNq(
    `${th} starts from rest and accelerates at ${a} m/s² for ${t1} s, then moves at constant velocity for another ${t2} s. What is the total distance travelled?`,
    d,
    {
      unit: 'm',
      wrong: [0.5 * a * (t1 + t2) ** 2, v * (t1 + t2), 0.5 * a * t1 * t1, v * t2, 0.5 * a * t1 * t1 + 0.5 * v * t2],
      steps: [
        `Stage 1: Δx₁ = ½at₁² = ½(${a})(${t1})² = ${xpS(0.5 * a * t1 * t1)} m, ending at v = at₁ = ${xpS(v)} m/s.`,
        `Stage 2: Δx₂ = vt₂ = ${xpS(v)} × ${t2} = ${xpS(v * t2)} m.`,
        `Total = ${xpS(d)} m.`
      ],
      hint: 'Treat each stage separately; the final speed of stage 1 is the speed in stage 2.'
    }
  );
}

function gKinChase() {
  const v = R(10, 30),
    a = R(20, 60) / 10;
  const t = (2 * v) / a,
    d = v * t;
  if (Math.random() < 0.5)
    return xpNq(
      `A truck passes a stationary police car at a constant ${v} m/s. At that instant the police car accelerates from rest at ${a} m/s² in the same direction. How long until it catches the truck?`,
      t,
      {
        unit: 's',
        wrong: [v / a, Math.sqrt((2 * v) / a), (2 * v) / a / 2 + 1, v / (2 * a), (v * v) / a],
        steps: [
          `Truck: x = vt. Police: x = ½at². Set equal: vt = ½at².`,
          `t = 2v/a = 2(${v})/${a} = ${xpS(t)} s (t = 0 is the starting moment).`
        ],
        hint: 'They have the same position at the catch-up time, not the same speed.'
      }
    );
  return xpNq(
    `A truck passes a stationary police car at a constant ${v} m/s. At that instant the police car accelerates from rest at ${a} m/s² in the same direction. How far down the road does it catch the truck?`,
    d,
    {
      unit: 'm',
      wrong: [(v * v) / (2 * a), (v * v) / a, v * (v / a), 2 * a * v, (2 * v * v) / a / 2 + 10],
      steps: [
        `Catch-up time: vt = ½at² gives t = 2v/a = ${xpS(t)} s.`,
        `Distance = vt = ${v} × ${xpS(t)} = ${xpS(d)} m.`
      ],
      hint: 'First find the time when the positions match.'
    }
  );
}

function gKinBalloon() {
  const u = R(2, 10),
    h = R(20, 120);
  const t = (u + Math.sqrt(u * u + 2 * XPG * h)) / XPG;
  return xpNq(
    `A balloon rises at a steady ${u} m/s. When it is ${h} m above the ground, a sandbag is released. Ignore air resistance ${xpGn}. How long until the bag hits the ground?`,
    t,
    {
      unit: 's',
      wrong: [
        Math.sqrt((2 * h) / XPG),
        (Math.sqrt(u * u + 2 * XPG * h) - u) / XPG,
        h / u,
        (u + Math.sqrt(2 * XPG * h)) / XPG / 2,
        Math.sqrt((2 * h) / XPG) + (u / XPG) * 2
      ],
      steps: [
        `The bag leaves with the balloon’s velocity: v₀ = +${u} m/s (up). Take up as positive, so Δy = −${h} m and a = −9.8 m/s².`,
        `−${h} = ${u}t − 4.9t², i.e. 4.9t² − ${u}t − ${h} = 0.`,
        `t = [${u} + √(${u}² + 4(4.9)(${h}))]/(2 × 4.9) = ${xpS(t)} s (the positive root).`
      ],
      hint: 'The sandbag starts out moving upward, not from rest.'
    }
  );
}

function gKinScale() {
  const n = pick([2, 3, 4]);
  const d = R(10, 60);
  const v = R(8, 20);
  const noun = pick(['car', 'motorcycle', 'bus']);
  return xpNq(
    `A ${noun} going ${v} m/s stops in ${d} m with constant braking. With the same braking, how far would it need to stop from ${n * v} m/s?`,
    n * n * d,
    {
      unit: 'm',
      wrong: [n * d, 2 * n * d, d + n * v, d * n * n * 2, (d * n * n) / 2],
      steps: [
        `Stopping distance Δx = v₀²/(2|a|) is proportional to v₀².`,
        `Multiplying v₀ by ${n} multiplies the distance by ${n}² = ${n * n}: ${n * n} × ${d} = ${n * n * d} m.`
      ],
      hint: 'Distance goes as speed squared when a is the same.'
    }
  );
}

function gKinNth() {
  const a = R(2, 9),
    n = R(3, 9);
  const d = (a * (2 * n - 1)) / 2;
  const th = pick(['A cart', 'A toboggan', 'A dragster']);
  return xpNq(
    `${th} starts from rest with constant acceleration ${a} m/s². How far does it travel during the ${n}${n === 3 ? 'rd' : 'th'} second only (from t = ${n - 1} s to t = ${n} s)?`,
    d,
    {
      unit: 'm',
      wrong: [0.5 * a * n * n, 0.5 * a, a * n, 0.5 * a * (n - 1) ** 2, a * (n - 1) + a],
      steps: [
        `Distance in the first ${n} s: ½a(${n})² = ${xpS(0.5 * a * n * n)} m.`,
        `In the first ${n - 1} s: ½a(${n - 1})² = ${xpS(0.5 * a * (n - 1) ** 2)} m.`,
        `Difference = ${xpS(d)} m.`
      ],
      hint: 'Subtract the distance at t = n − 1 from the distance at t = n.'
    }
  );
}

function gKinAvg() {
  const d1 = R(2, 12) * 10,
    d2 = R(2, 12) * 10,
    v1 = R(5, 20),
    v2 = R(5, 20) + 20;
  const avg = (d1 + d2) / (d1 / v1 + d2 / v2);
  const arith = (v1 + v2) / 2;
  return xpNq(
    `A runner covers ${d1} m at ${v1} m/s and then the next ${d2} m at ${v2} m/s. What is the average speed for the whole ${d1 + d2} m?`,
    avg,
    {
      unit: 'm/s',
      wrong: [
        arith,
        Math.sqrt(v1 * v2) * 1.3,
        ((d1 * v1 + d2 * v2) / (d1 + d2)) * 0.9,
        Math.max(v1, v2),
        (d1 + d2) / (d1 / v1)
      ],
      steps: [
        `Times: ${d1}/${v1} = ${xpS(d1 / v1)} s and ${d2}/${v2} = ${xpS(d2 / v2)} s.`,
        `Average speed = total distance / total time = ${d1 + d2}/${xpS(d1 / v1 + d2 / v2)} = ${xpS(avg)} m/s.`
      ],
      hint: 'Average speed is total distance over total time, not the mean of the two speeds.'
    }
  );
}

function gKinKmh() {
  const kmh = pick([36, 54, 72, 90, 108, 126, 144]);
  const v = kmh / 3.6,
    a = R(20, 60) / 10;
  const d = (v * v) / (2 * a);
  return xpNq(
    `A car travelling at ${kmh} km/h brakes at a constant ${a} m/s². What stopping distance does it need?`,
    d,
    {
      unit: 'm',
      wrong: [(kmh * kmh) / (2 * a), (kmh * kmh) / (2 * a) / 3.6, v / a, (v * v) / a, (v * 3.6 * 3.6) / (2 * a)],
      steps: [`Convert: ${kmh} km/h ÷ 3.6 = ${xpS(v)} m/s.`, `Δx = v₀²/(2a) = ${xpS(v)}²/(2 × ${a}) = ${xpS(d)} m.`],
      hint: 'Convert to m/s before using the kinematic equations.'
    }
  );
}

function gKinReact() {
  const v = R(10, 30),
    tr = R(5, 15) / 10,
    a = R(40, 80) / 10;
  const d = v * tr + (v * v) / (2 * a);
  return xpNq(
    `A driver travelling at ${v} m/s sees a hazard. After a ${tr} s reaction time during which the speed stays constant, the brakes give a deceleration of ${a} m/s². What is the total distance from the moment the hazard is seen to the stop?`,
    d,
    {
      unit: 'm',
      wrong: [(v * v) / (2 * a), v * tr, (v * v) / (2 * a) + 0.5 * v * tr, (v * v) / a + v * tr, v * tr + v / a],
      steps: [
        `Reaction: Δx₁ = vt = ${v} × ${tr} = ${xpS(v * tr)} m.`,
        `Braking: Δx₂ = v²/(2a) = ${xpS((v * v) / (2 * a))} m.`,
        `Total = ${xpS(d)} m.`
      ],
      hint: 'Two stages: constant speed, then braking.'
    }
  );
}

function gKinConcept() {
  const obj = pick(['ball', 'stone', 'arrow', 'coin']);
  const v0 = R(5, 30);
  const k = R(0, 2);
  if (k === 0)
    return xpMc(
      `${/^[aeiou]/.test(obj) ? 'An' : 'A'} ${obj} is thrown straight up at ${v0} m/s ${xpGn}. At the very top of its flight, its velocity and acceleration are…`,
      `v = 0 and a = 9.8 m/s² downward`,
      [
        'v = 0 and a = 0',
        `v = ${v0} m/s upward and a = 9.8 m/s² downward`,
        'v = 0 and a = 9.8 m/s² upward',
        `v = ${v0} m/s downward and a = 0`
      ],
      [
        'Gravity acts the whole time, so a = −g even at the top.',
        'The velocity changes sign there, so it is momentarily zero.'
      ],
      'Acceleration is the rate of change of velocity; velocity is still changing at the top.'
    );
  if (k === 1)
    return xpMc(
      `${/^[aeiou]/.test(obj) ? 'An' : 'A'} ${obj} is thrown straight up at ${v0} m/s and lands back at the same height ${xpGn}. Which statement about the whole trip (up and back down) is correct?`,
      'The acceleration is 9.8 m/s² downward at every instant, and the displacement is zero.',
      [
        'The acceleration is zero at the top, so the net displacement is zero.',
        'The acceleration points up while it rises and down while it falls.',
        `The average velocity is ${v0 / 2} m/s upward.`,
        'The speed on the way down is greater than the speed on the way up at the same height.'
      ],
      [
        'a = −g throughout (no air resistance).',
        'It returns to the launch height, so Δy = 0 and the average velocity is 0.'
      ],
      'Gravity does not switch off or reverse.'
    );
  const dir = pick(['up', 'down']);
  return xpMc(
    `${/^[aeiou]/.test(obj) ? 'An' : 'A'} ${obj} is moving ${dir} and its speed is increasing in free fall (no air resistance) ${xpGn}. The sign of its velocity and acceleration (up is positive) are…`,
    dir === 'down'
      ? 'velocity negative, acceleration negative'
      : 'This cannot happen: in free fall moving upward the speed decreases.',
    dir === 'down'
      ? [
          'velocity positive, acceleration negative',
          'velocity negative, acceleration positive',
          'velocity positive, acceleration positive',
          'velocity zero, acceleration negative'
        ]
      : [
          'velocity positive, acceleration positive',
          'velocity positive, acceleration negative, and it speeds up',
          'velocity negative, acceleration positive',
          'velocity zero, acceleration zero'
        ],
    dir === 'down'
      ? ['Moving down is negative velocity; a = −g is also negative. Same sign means speeding up.']
      : ['Free-fall acceleration is down, opposite to an upward velocity, so the object slows down.'],
    'Speeding up means velocity and acceleration have the same sign.'
  );
}

xAdd(
  'phys',
  'kin',
  0.85,
  gKinStop,
  gKinFindA,
  gKinDrop,
  gKinUp,
  gKinTwoStage,
  gKinChase,
  gKinBalloon,
  gKinScale,
  gKinNth,
  gKinAvg,
  gKinKmh,
  gKinReact,
  gKinConcept
);

// ======================================================================
// Inclines & Friction (all setups physically valid: sliding cases have tan θ > μ)
// ======================================================================
function xpIncl() {
  const th = pick([15, 20, 25, 30, 35, 40, 45]);
  const t = Math.tan(th * D2R);
  return { th, t };
}
const xpObj = () => pick(['crate', 'box', 'block', 'trunk', 'cart']);

function gIncSlide() {
  const { th, t } = xpIncl();
  const mu = Math.round(R(8, Math.floor(70 * t)) * 0.01 * 100) / 100 || 0.1;
  if (mu >= t * 0.9) return gIncSlide();
  const a = XPG * (Math.sin(th * D2R) - mu * Math.cos(th * D2R));
  const m = R(2, 30);
  const o = xpObj();
  const askL = Math.random() < 0.5;
  const L = R(2, 12);
  if (!askL)
    return xpNq(
      `A ${m} kg ${o} slides down a ${th}° incline. The coefficient of kinetic friction is ${mu}. What is its acceleration ${xpGn}?`,
      a,
      {
        unit: 'm/s²',
        wrong: [
          XPG * Math.sin(th * D2R),
          XPG * (Math.sin(th * D2R) + mu * Math.cos(th * D2R)),
          XPG * (Math.sin(th * D2R) - mu),
          XPG * (Math.cos(th * D2R) - mu * Math.sin(th * D2R)),
          a * m
        ],
        steps: [
          `Along the slope: mg sin θ − μ<sub>k</sub>N = ma, and N = mg cos θ.`,
          `a = g(sin θ − μ<sub>k</sub> cos θ) = 9.8(sin ${th}° − ${mu} cos ${th}°) = ${xpS(a)} m/s². (The mass cancels.)`
        ],
        hint: 'Friction points up the slope and N = mg cos θ.'
      }
    );
  const v = Math.sqrt(2 * a * L);
  return xpNq(
    `A ${m} kg ${o} starts from rest at the top of a ${th}° incline that is ${L} m long. The coefficient of kinetic friction is ${mu}. How fast is it going at the bottom ${xpGn}?`,
    v,
    {
      unit: 'm/s',
      wrong: [
        Math.sqrt(2 * XPG * Math.sin(th * D2R) * L),
        Math.sqrt(2 * XPG * (Math.sin(th * D2R) + mu * Math.cos(th * D2R)) * L),
        a * L,
        Math.sqrt(2 * XPG * L),
        Math.sqrt(a * L)
      ],
      steps: [
        `a = g(sin θ − μ<sub>k</sub> cos θ) = ${xpS(a)} m/s².`,
        `v² = 2aL, so v = √(2 × ${xpS(a)} × ${L}) = ${xpS(v)} m/s.`
      ],
      hint: 'First find the acceleration along the slope, then use v² = 2aΔx.'
    }
  );
}

function gIncStatic() {
  const th = pick([12, 15, 18, 20, 25, 28, 30, 35, 40]);
  const t = Math.tan(th * D2R);
  const slips = Math.random() < 0.5;
  const mu = slips ? Math.round(t * R(40, 85)) / 100 : Math.round(t * R(115, 170)) / 100;
  const o = xpObj();
  const m = R(3, 40);
  const right = slips
    ? 'It slides, because tan θ is larger than μ<sub>s</sub>.'
    : 'It stays at rest, because tan θ is smaller than μ<sub>s</sub>.';
  const wrongs = [
    slips
      ? 'It stays at rest, because friction always balances the weight component.'
      : 'It slides, because the weight component is larger than the friction force.',
    slips
      ? 'It stays at rest, because the normal force is larger than the weight.'
      : 'It slides, because the heavier the object the more it slides.',
    `It slides only if its mass is greater than ${R(5, 50)} kg.`,
    'Cannot be decided without knowing the mass.',
    slips
      ? 'It slides, because μ<sub>s</sub> is larger than sin θ.'
      : 'It stays at rest only if it is lighter than the maximum static friction in newtons.'
  ];
  return xpMc(
    `A ${m} kg ${o} is placed at rest on a ${th}° incline. The coefficient of static friction is ${mu}. What happens?`,
    right,
    wrongs,
    [
      `The ${o} slips when mg sin θ > μ<sub>s</sub> mg cos θ, i.e. when tan θ > μ<sub>s</sub>.`,
      `tan ${th}° = ${xpS(t)} and μ<sub>s</sub> = ${mu}, so ${slips ? 'it slides' : 'it stays put'}. The mass cancels.`
    ],
    'Compare tan θ with μ<sub>s</sub>.'
  );
}

function gIncCrit() {
  const mu = R(20, 110) / 100;
  const th = Math.atan(mu) / D2R;
  const o = xpObj();
  return xpNq(
    `A ${o} just begins to slide on a board when the board is tilted to a certain angle. If μ<sub>s</sub> = ${mu}, what is that angle?`,
    th,
    {
      fmt: v => xpS(v) + '°',
      wrong: [
        Math.asin(Math.min(0.99, mu)) / D2R,
        Math.acos(Math.min(0.99, mu)) / D2R,
        90 - th,
        mu,
        Math.atan(1 / mu) / D2R
      ],
      steps: [
        `Just before slipping, the weight component along the slope equals the maximum static friction: mg sin θ = μ<sub>s</sub> mg cos θ.`,
        `tan θ = μ<sub>s</sub> = ${mu}, so θ = ${xpS(th)}°.`
      ],
      hint: 'sin and cos both appear, so their ratio does the work.'
    }
  );
}

function gIncUp() {
  const { th, t } = xpIncl();
  const mu = Math.round(R(5, 60) * 0.01 * t * 100 * 100) / 10000 || 0.1;
  const muV = Math.max(0.05, Math.min(0.6, Math.round(mu * 100) / 100));
  const v0 = R(3, 12);
  const a = XPG * (Math.sin(th * D2R) + muV * Math.cos(th * D2R));
  const d = (v0 * v0) / (2 * a);
  const o = xpObj();
  if (Math.random() < 0.5)
    return xpNq(
      `A ${o} is shoved up a ${th}° incline with an initial speed of ${v0} m/s. The coefficient of kinetic friction is ${muV}. What is the size of its deceleration while sliding up ${xpGn}?`,
      a,
      {
        unit: 'm/s²',
        wrong: [
          XPG * (Math.sin(th * D2R) - muV * Math.cos(th * D2R)),
          XPG * Math.sin(th * D2R),
          XPG * (Math.sin(th * D2R) + muV),
          XPG * (Math.cos(th * D2R) + muV * Math.sin(th * D2R))
        ],
        steps: [
          `Moving up, both the weight component and kinetic friction point down the slope.`,
          `a = g(sin θ + μ<sub>k</sub> cos θ) = 9.8(sin ${th}° + ${muV} cos ${th}°) = ${xpS(a)} m/s².`
        ],
        hint: 'Friction opposes the motion, so going up it points down the slope.'
      }
    );
  return xpNq(
    `A ${o} is shoved up a ${th}° incline with an initial speed of ${v0} m/s. The coefficient of kinetic friction is ${muV}. How far along the slope does it travel before stopping ${xpGn}?`,
    d,
    {
      unit: 'm',
      wrong: [
        (v0 * v0) / (2 * XPG * (Math.sin(th * D2R) - muV * Math.cos(th * D2R))),
        (v0 * v0) / (2 * XPG * Math.sin(th * D2R)),
        (v0 * v0) / a,
        v0 / a,
        (v0 * v0) / (2 * XPG * (Math.sin(th * D2R) + muV))
      ],
      steps: [
        `Deceleration: a = g(sin θ + μ<sub>k</sub> cos θ) = ${xpS(a)} m/s².`,
        `0 = v₀² − 2ad, so d = ${v0}²/(2 × ${xpS(a)}) = ${xpS(d)} m.`
      ],
      hint: 'Find the deceleration first.'
    }
  );
}

function gIncPush() {
  const { th, t } = xpIncl();
  const mu = Math.max(0.05, Math.min(0.6, Math.round(R(10, 70) * t) / 100));
  const m = R(5, 60);
  const F = m * XPG * (Math.sin(th * D2R) + mu * Math.cos(th * D2R));
  const o = xpObj();
  return xpNq(
    `A ${m} kg ${o} is pushed up a ${th}° incline at constant speed by a force parallel to the slope. The coefficient of kinetic friction is ${mu}. What push is needed ${xpGn}?`,
    F,
    {
      unit: 'N',
      wrong: [
        m * XPG * Math.sin(th * D2R),
        m * XPG * (Math.sin(th * D2R) - mu * Math.cos(th * D2R)),
        m * XPG * (Math.sin(th * D2R) + mu),
        mu * m * XPG * Math.cos(th * D2R),
        m * XPG * (Math.cos(th * D2R) + mu * Math.sin(th * D2R))
      ],
      steps: [
        `Constant speed, so the net force along the slope is 0.`,
        `F = mg sin θ + μ<sub>k</sub> mg cos θ = ${m}(9.8)(sin ${th}° + ${mu} cos ${th}°) = ${xpS(F)} N.`
      ],
      hint: 'a = 0: push up the slope balances weight component plus friction (both down the slope).'
    }
  );
}

function gIncFlat() {
  const m = R(8, 60),
    T = R(30, 200),
    th = pick([15, 20, 25, 30, 35, 40]);
  const mu = R(10, 40) / 100;
  const N = m * XPG - T * Math.sin(th * D2R);
  if (N <= 0 || T * Math.cos(th * D2R) - mu * N <= 0) return gIncFlat();
  const a = (T * Math.cos(th * D2R) - mu * N) / m;
  const o = xpObj();
  if (Math.random() < 0.45)
    return xpNq(
      `A ${m} kg ${o} is pulled along a level floor by a rope with a ${T} N tension at ${th}° above the horizontal. What is the normal force on the ${o} ${xpGn}?`,
      N,
      {
        unit: 'N',
        wrong: [
          m * XPG,
          m * XPG + T * Math.sin(th * D2R),
          m * XPG - T,
          m * XPG - T * Math.cos(th * D2R),
          m * XPG * Math.cos(th * D2R)
        ],
        steps: [
          `Vertical: N + T sin θ − mg = 0.`,
          `N = mg − T sin θ = ${m}(9.8) − ${T} sin ${th}° = ${xpS(N)} N. The upward part of the pull lightens the load on the floor.`
        ],
        hint: 'The rope has an upward component.'
      }
    );
  return xpNq(
    `A ${m} kg ${o} is pulled along a level floor by a rope with a ${T} N tension at ${th}° above the horizontal. The coefficient of kinetic friction is ${mu}. What is its acceleration ${xpGn}?`,
    a,
    {
      unit: 'm/s²',
      wrong: [
        (T * Math.cos(th * D2R) - mu * m * XPG) / m,
        (T - mu * N) / m,
        (T * Math.cos(th * D2R) + mu * N) / m,
        (T * Math.cos(th * D2R)) / m,
        (T * Math.cos(th * D2R) - mu * (m * XPG + T * Math.sin(th * D2R))) / m
      ],
      steps: [
        `Vertical: N = mg − T sin θ = ${xpS(N)} N.`,
        `Horizontal: T cos θ − μ<sub>k</sub>N = ma.`,
        `a = (${xpS(T * Math.cos(th * D2R))} − ${mu} × ${xpS(N)})/${m} = ${xpS(a)} m/s².`
      ],
      hint: 'Find N first; it is not mg when the rope pulls at an angle.'
    }
  );
}

function gIncConcept() {
  const th = pick([20, 25, 30, 35, 40]);
  const mu = Math.round(Math.tan(th * D2R) * R(40, 80)) / 100;
  const o = xpObj();
  const k = R(0, 2);
  if (k === 0)
    return xpMc(
      `A ${o} slides down a ${th}° incline with kinetic friction (μ<sub>k</sub> = ${mu}). If the ${o}’s mass is doubled, its acceleration down the slope…`,
      'stays the same.',
      [
        'doubles.',
        'is cut in half.',
        'increases, but by less than a factor of 2.',
        'decreases, because friction grows with mass.'
      ],
      ['Weight component and friction both scale with m.', 'a = g(sin θ − μ<sub>k</sub> cos θ), which has no m in it.'],
      'Write ΣF = ma along the slope and see whether m cancels.'
    );
  if (k === 1)
    return xpMc(
      `A ${o} rests on a ${th}° incline without slipping. Which statement about the friction force on it is correct?`,
      'It points up the slope and equals mg sin θ.',
      [
        'It points down the slope and equals mg sin θ.',
        'It points up the slope and equals μ<sub>s</sub>mg cos θ, always.',
        'It points up the slope and equals mg cos θ.',
        'It is zero, because nothing is moving.'
      ],
      [
        'At rest, the net force along the slope is 0, so friction cancels the weight component mg sin θ.',
        'The value μ<sub>s</sub>N is only the maximum it can have.'
      ],
      'Static friction adjusts to whatever is needed, up to its limit.'
    );
  return xpMc(
    `A ${o} slides down a ${th}° incline. Compared with the weight mg, the normal force from the surface is…`,
    'smaller than mg: N = mg cos θ.',
    ['equal to mg.', 'larger than mg.', 'equal to mg sin θ.', 'zero, because the surface is tilted.'],
    ['Perpendicular to the surface the forces balance: N = mg cos θ, and cos θ < 1.'],
    'Only part of the weight presses into the surface.'
  );
}

xAdd('phys', 'incline', 0.6, gIncSlide, gIncStatic, gIncCrit, gIncUp, gIncPush, gIncFlat, gIncConcept);

// ======================================================================
// Newton's Laws Concepts (parameterized scenarios)
// ======================================================================
const XP_PAIRS = [
  {
    a: 'A swimmer',
    b: 'the pool wall',
    f: 'pushing backward on the wall',
    right: 'The wall pushing the swimmer forward',
    wr: [
      'Gravity pulling the swimmer down',
      'The water’s drag on the swimmer',
      'The swimmer’s weight on the pool floor',
      'The net force on the swimmer'
    ]
  },
  {
    a: 'A rocket',
    b: 'the exhaust gas',
    f: 'pushing the gas downward',
    right: 'The gas pushing the rocket upward',
    wr: [
      'Gravity pulling the rocket down',
      'The air pushing the gas downward',
      'The rocket’s weight pulling on Earth',
      'Air resistance on the rocket'
    ]
  },
  {
    a: 'A book',
    b: 'the table',
    f: 'pressing down on the table',
    right: 'The table pushing up on the book',
    wr: [
      'Earth’s gravity pulling the book down',
      'The floor pushing up on the table',
      'The book’s pull on Earth',
      'The table’s weight on the floor'
    ]
  },
  {
    a: 'A boy',
    b: 'a wagon',
    f: 'pulling forward on the wagon with a rope',
    right: 'The wagon pulling backward on the boy through the rope',
    wr: [
      'Friction of the ground on the wagon',
      'The boy’s weight',
      'The ground pushing the boy forward',
      'The wagon’s weight'
    ]
  },
  {
    a: 'The Earth',
    b: 'a falling apple',
    f: 'pulling down on the apple (its weight)',
    right: 'The apple pulling up on the Earth',
    wr: [
      'Air resistance pushing up on the apple',
      'The normal force on the apple',
      'The apple’s inertia',
      'The Earth’s pull on the Moon'
    ]
  },
  {
    a: 'A tennis racket',
    b: 'a ball',
    f: 'hitting the ball away',
    right: 'The ball pushing back on the racket',
    wr: [
      'The racket’s weight',
      'Gravity pulling the ball down',
      'The player’s hand pushing on the racket',
      'Air resistance on the ball'
    ]
  },
  {
    a: 'A car tire',
    b: 'the road',
    f: 'pushing backward on the road',
    right: 'The road pushing the tire forward (friction)',
    wr: [
      'Air resistance on the car',
      'The car’s weight',
      'The normal force of the road on the tire',
      'The engine’s force on the axle'
    ]
  },
  {
    a: 'A magnet',
    b: 'an iron nail',
    f: 'attracting the nail',
    right: 'The nail attracting the magnet',
    wr: [
      'Gravity pulling the nail down',
      'The table’s normal force on the nail',
      'The magnet’s weight',
      'Friction on the nail from the table'
    ]
  }
];
function gNPair() {
  const s = pick(XP_PAIRS);
  return xpMc(
    `${s.a} is ${s.f}. Which one of these is the Newton’s third-law partner of that force?`,
    s.right + '.',
    shuffle(s.wr.slice())
      .slice(0, 4)
      .map(w => w + '.'),
    [
      'A third-law pair has the same type of force, equal in size and opposite in direction, acting on two different objects.',
      `Here the partner is: ${s.right.charAt(0).toLowerCase() + s.right.slice(1)}.`
    ],
    'Swap the two objects: partner = what the other object does to the first.'
  );
}

function gNCollide() {
  const m1 = R(2, 12) * 100,
    m2 = m1 * R(2, 4);
  const F = R(2, 9) * 1000;
  const thing = pick([
    ['car', 'truck'],
    ['cart', 'heavier cart'],
    ['skater', 'bigger skater']
  ]);
  if (Math.random() < 0.5)
    return xpNq(
      `A ${m1} kg ${thing[0]} and a ${m2} kg ${thing[1]} collide. During contact, the ${thing[0]} exerts a ${F} N force on the ${thing[1]}. What is the size of the force the ${thing[1]} exerts on the ${thing[0]}?`,
      F,
      {
        unit: 'N',
        int: true,
        wrong: [(F * m2) / m1, (F * m1) / m2, 2 * F, 0],
        steps: [
          'The two forces are a third-law pair: equal in magnitude, opposite in direction, whatever the masses.',
          `So the force is ${F} N.`
        ],
        hint: 'Third law: forces in a pair are always equal in size.'
      }
    );
  const ratio = m2 / m1;
  return xpNq(
    `A ${m1} kg ${thing[0]} and a ${m2} kg ${thing[1]} collide. How many times larger is the acceleration of the lighter object than the acceleration of the heavier one during contact?`,
    ratio,
    {
      wrong: [1, 1 / ratio, ratio * ratio, ratio + 1, ratio - 1 || 0.5],
      steps: [
        'The contact forces are equal in size (third law): F = m₁a₁ = m₂a₂.',
        `a₁/a₂ = m₂/m₁ = ${m2}/${m1} = ${xpS(ratio)}.`
      ],
      hint: 'Same force, different masses.'
    }
  );
}

function gNNet() {
  const m = R(2, 20);
  const P = R(20, 90),
    Q = R(5, 40),
    f = R(2, 25);
  const net = P - Q - f;
  if (net === 0) return gNNet();
  const side = pick(['right', 'left']),
    opp = side === 'right' ? 'left' : 'right';
  const o = xpObj();
  const a = Math.abs(net) / m;
  const dirOf = x => (x > 0 ? side : opp);
  const fmt = (v, d) => `${xpS(v)} m/s² to the ${d}`;
  return xpMc(
    `A ${m} kg ${o} is sliding to the ${side} on a horizontal surface${net < 0 ? ' and is slowing down' : ''}. It is pushed ${P} N to the ${side} and ${Q} N to the ${opp}, and kinetic friction of ${f} N acts on it. What is its acceleration?`,
    fmt(a, dirOf(net)),
    [
      fmt(a, net > 0 ? opp : side),
      fmt(Math.abs(P - Q) / m, P - Q > 0 ? side : opp),
      fmt(Math.abs(P - Q + f) / m, P - Q + f > 0 ? side : opp),
      fmt((P + Q + f) / m, side),
      fmt(Math.abs(net), dirOf(net))
    ],
    [
      `Take the sliding direction (${side}) as positive. Kinetic friction opposes the motion, so it points ${opp}: ΣF = ${P} − ${Q} − ${f} = ${net} N.`,
      `a = ΣF/m = ${net}/${m}, so ${xpS(a)} m/s² to the ${dirOf(net)}. Weight and normal force cancel vertically.`
    ],
    'Add all horizontal forces with signs (friction opposes the sliding), then divide by the mass.'
  );
}

function gNNormal() {
  const m = R(3, 40);
  const k = R(0, 4);
  const o = xpObj();
  if (k === 0) {
    const P = R(10, 150);
    return xpNq(
      `A ${m} kg ${o} rests on a floor while a person presses straight down on it with a ${P} N force ${xpGn}. What is the normal force on the ${o}?`,
      m * XPG + P,
      {
        unit: 'N',
        wrong: [m * XPG, m * XPG - P, P, m * XPG * 2],
        steps: [
          'Vertical balance (at rest): N − mg − P = 0.',
          `N = mg + P = ${m}(9.8) + ${P} = ${xpS(m * XPG + P)} N, larger than the weight.`
        ],
        hint: 'N is whatever balances all the other vertical forces.'
      }
    );
  }
  if (k === 1) {
    const th = pick([20, 30, 40, 50]);
    const T = Math.round((m * XPG * R(20, 60)) / 100);
    const N = m * XPG - T * Math.sin(th * D2R);
    return xpNq(
      `A ${m} kg ${o} rests on a floor while a rope pulls up on it with tension ${T} N at ${th}° above the horizontal; it does not move ${xpGn}. What is the normal force?`,
      N,
      {
        unit: 'N',
        wrong: [m * XPG, m * XPG - T, m * XPG - T * Math.cos(th * D2R), m * XPG + T * Math.sin(th * D2R)],
        steps: ['Vertical: N + T sin θ = mg.', `N = ${m}(9.8) − ${T} sin ${th}° = ${xpS(N)} N.`],
        hint: 'Only the vertical part of the tension helps support the weight.'
      }
    );
  }
  if (k === 2) {
    const th = pick([15, 25, 30, 40, 50, 60]);
    const N = m * XPG * Math.cos(th * D2R);
    return xpNq(`A ${m} kg ${o} sits on a ${th}° incline ${xpGn}. What is the normal force from the incline?`, N, {
      unit: 'N',
      wrong: [m * XPG, m * XPG * Math.sin(th * D2R), m * XPG * Math.tan(th * D2R), (m * XPG) / Math.cos(th * D2R)],
      steps: ['Perpendicular to the slope: N = mg cos θ.', `N = ${m}(9.8) cos ${th}° = ${xpS(N)} N.`],
      hint: 'Axes along and perpendicular to the incline.'
    });
  }
  if (k === 3) {
    const F = R(20, 200);
    return xpNq(
      `A ${m} kg ${o} is pressed against a vertical wall by a horizontal ${F} N push and does not slide down ${xpGn}. What is the normal force the wall exerts on it?`,
      F,
      {
        unit: 'N',
        int: true,
        wrong: [m * XPG, F + m * XPG, F - m * XPG, 0],
        steps: [
          'Horizontally the only forces are the push and the wall’s normal force: N = F.',
          `N = ${F} N. The weight is supported by friction, not by N.`
        ],
        hint: 'The normal force is perpendicular to the wall.'
      }
    );
  }
  const a = R(10, 40) / 10;
  return xpNq(
    `A ${m} kg ${o} sits on the floor of an elevator that accelerates upward at ${a} m/s² ${xpGn}. What is the normal force on the ${o}?`,
    m * (XPG + a),
    {
      unit: 'N',
      wrong: [m * XPG, m * (XPG - a), m * a, m * XPG + a],
      steps: ['Take up as positive: N − mg = ma.', `N = m(g + a) = ${m}(9.8 + ${a}) = ${xpS(m * (XPG + a))} N.`],
      hint: 'Newton’s second law in the vertical direction.'
    }
  );
}

const XP_ELEV = [
  { d: 'moving upward and speeding up', rel: 'greater' },
  { d: 'moving upward and slowing down', rel: 'less' },
  { d: 'moving downward and speeding up', rel: 'less' },
  { d: 'moving downward and slowing down', rel: 'greater' },
  { d: 'moving upward at constant speed', rel: 'equal' },
  { d: 'moving downward at constant speed', rel: 'equal' },
  { d: 'at rest', rel: 'equal' }
];
function gNScale() {
  const m = R(45, 95);
  if (Math.random() < 0.5) {
    const s = pick(XP_ELEV);
    const txt = { greater: 'greater than mg', less: 'less than mg (but not zero)', equal: 'equal to mg' };
    const all = ['greater than mg', 'less than mg (but not zero)', 'equal to mg'];
    return xpMc(
      `A ${m} kg person stands on a bathroom scale in an elevator that is ${s.d}. The scale reading is…`,
      txt[s.rel],
      [...all.filter(x => x !== txt[s.rel]), 'zero', 'impossible to say without the elevator’s speed'],
      [
        `The elevator’s acceleration points ${s.rel === 'greater' ? 'up' : s.rel === 'less' ? 'down' : 'nowhere (a = 0)'}.`,
        'The scale reads the normal force N, and N − mg = ma (up positive), so N = m(g + a).'
      ],
      'Find the direction of the acceleration, not of the velocity.'
    );
  }
  const a = R(5, 30) / 10;
  const up = Math.random() < 0.5;
  const N = up ? m * (XPG + a) : m * (XPG - a);
  const txt = up ? 'accelerating upward' : 'accelerating downward';
  return xpNq(
    `A ${m} kg person stands on a bathroom scale in an elevator ${txt} at ${a} m/s² ${xpGn}. What force does the scale read?`,
    N,
    {
      unit: 'N',
      wrong: [m * XPG, up ? m * (XPG - a) : m * (XPG + a), m * a, m * XPG + (up ? -a : a)],
      steps: [
        `Up positive: N − mg = ma with a = ${up ? '+' : '−'}${a} m/s².`,
        `N = m(g + a) = ${m}(9.8 ${up ? '+' : '−'} ${a}) = ${xpS(N)} N.`
      ],
      hint: 'Sign of a: up is positive.'
    }
  );
}

function gNTension() {
  const k = R(0, 5);
  if (k === 0) {
    const m = R(2, 40);
    return xpNq(`A ${m} kg lamp hangs at rest from a light rope ${xpGn}. What is the tension in the rope?`, m * XPG, {
      unit: 'N',
      wrong: [m, m * XPG * 2, (m * XPG) / 2, 0],
      steps: ['At rest: T − mg = 0.', `T = ${m}(9.8) = ${xpS(m * XPG)} N.`],
      hint: 'Net force on the lamp is zero.'
    });
  }
  if (k === 1) {
    const F = R(2, 9) * 50;
    return xpNq(
      `Two teams in a tug of war each pull on a very light rope with ${F} N and the rope does not move. What is the tension in the rope?`,
      F,
      {
        unit: 'N',
        int: true,
        wrong: [2 * F, F / 2, 0, 4 * F],
        steps: [
          'A massless rope has the same tension all along it, equal to the pull at each end.',
          `T = ${F} N, not the sum of both pulls. (Replacing one team by a fixed wall gives the same tension.)`
        ],
        hint: 'Imagine one team replaced by a wall.'
      }
    );
  }
  if (k === 2) {
    const m1 = R(2, 10),
      m2 = R(2, 10),
      F = R(10, 80);
    const T = (m2 * F) / (m1 + m2);
    return xpNq(
      `A ${m1} kg cart is pulled along a frictionless track by a horizontal ${F} N force. It tows a ${m2} kg cart behind it by a light rope. What is the tension in the rope?`,
      T,
      {
        unit: 'N',
        wrong: [F, (m1 * F) / (m1 + m2), F / 2, (m2 * F) / m1, F - m2 * 1],
        steps: [
          `Both carts share a = F/(m₁ + m₂) = ${F}/${m1 + m2} = ${xpS(F / (m1 + m2))} m/s².`,
          `The rope alone accelerates the ${m2} kg cart: T = m₂a = ${xpS(T)} N.`
        ],
        hint: 'Only the rope pulls the trailing cart.'
      }
    );
  }
  if (k === 3) {
    const m = R(3, 25),
      th = pick([20, 25, 30, 35, 40, 45, 60]);
    const T = (m * XPG) / (2 * Math.sin(th * D2R));
    return xpNq(
      `A ${m} kg sign hangs at rest from two identical light cables, each making ${th}° with the horizontal ${xpGn}. What is the tension in each cable?`,
      T,
      {
        unit: 'N',
        wrong: [
          (m * XPG) / 2,
          (m * XPG) / (2 * Math.cos(th * D2R)),
          m * XPG,
          (m * XPG * Math.sin(th * D2R)) / 2,
          ((m * XPG) / Math.sin(th * D2R)) * 2
        ],
        steps: ['Vertical balance: 2T sin θ = mg.', `T = mg/(2 sin θ) = ${m}(9.8)/(2 sin ${th}°) = ${xpS(T)} N.`],
        hint: 'Only vertical components balance the weight.'
      }
    );
  }
  if (k === 4) {
    const m = R(2, 30),
      a = R(10, 40) / 10;
    const up = Math.random() < 0.5;
    const T = up ? m * (XPG + a) : m * (XPG - a);
    return xpNq(
      `A ${m} kg load hangs from a cable and is accelerated ${up ? 'upward' : 'downward'} at ${a} m/s² ${xpGn}. What is the cable’s tension?`,
      T,
      {
        unit: 'N',
        wrong: [m * XPG, up ? m * (XPG - a) : m * (XPG + a), m * a, m * XPG + (up ? a : -a)],
        steps: [
          `Up positive: T − mg = ma, a = ${up ? '+' : '−'}${a}.`,
          `T = m(g ${up ? '+' : '−'} ${a}) = ${xpS(T)} N.`
        ],
        hint: 'Newton’s second law for the load.'
      }
    );
  }
  const m1 = R(5, 12),
    m2 = R(1, 4);
  return xpMc(
    `A ${m1} kg block and a ${m2} kg block hang from the two ends of a light rope over a frictionless pulley and are released ${xpGn}. How does the rope’s tension T compare with the two weights?`,
    `${m2} kg weight (${xpS(m2 * XPG)} N) < T < ${m1} kg weight (${xpS(m1 * XPG)} N)`,
    [
      `T equals the ${m1} kg block’s weight, ${xpS(m1 * XPG)} N`,
      `T equals the ${m2} kg block’s weight, ${xpS(m2 * XPG)} N`,
      `T equals the total weight, ${xpS((m1 + m2) * XPG)} N`,
      `T equals the average of the two weights, ${xpS(((m1 + m2) * XPG) / 2)} N`,
      `T is larger than the ${m1} kg block’s weight`
    ],
    [
      'The heavy block accelerates down, so T < m₁g. The light block accelerates up, so T > m₂g.',
      `In fact T = 2m₁m₂g/(m₁ + m₂) = ${xpS((2 * m1 * m2 * XPG) / (m1 + m2))} N.`
    ],
    'If either block had a = 0, T would equal its weight, but neither does.'
  );
}

const XP_FBD = [
  {
    ctx: 'A ball has been thrown straight up and is now rising, with air resistance negligible. Which of these forces act on the ball?',
    T: [
      ['The gravitational pull of the Earth', 'It acts all the time.'],
      ['Only gravity acts, so ΣF = mg downward', 'Nothing else touches it.']
    ],
    F: [
      [
        'An upward force from the throw that carries it up',
        'The hand is no longer touching the ball; motion needs no force.'
      ],
      ['A force in the direction of motion that slowly runs out', 'No such force exists.'],
      ['A normal force from the air that equals the weight', 'There is no support; the ball is accelerating.']
    ]
  },
  {
    ctx: 'A hockey puck slides at constant velocity on level, frictionless ice. Which of these statements about the forces are correct?',
    T: [
      ['The normal force of the ice balances the puck’s weight', 'The vertical net force is zero.'],
      ['The net force on the puck is zero', 'Constant velocity means a = 0.']
    ],
    F: [
      ['A forward force keeps the puck moving', 'Constant velocity needs no force.'],
      ['Friction slowly acts on the puck', 'The ice is frictionless.'],
      ['The net force points in the direction of motion', 'The net force is zero.']
    ]
  },
  {
    ctx: 'A crate is pushed across a rough floor at constant velocity. Which of these statements are correct?',
    T: [
      ['Kinetic friction acts on the crate opposite to its motion', 'The floor drags on the sliding crate.'],
      ['The push equals the friction force in size', 'ΣF = 0 for constant velocity.'],
      ['The normal force equals the weight if the push is horizontal', 'Nothing else acts vertically.']
    ],
    F: [
      ['The push is larger than friction, since the crate is moving', 'Motion alone does not need a net force.'],
      ['The net force on the crate points forward', 'It is zero.']
    ]
  },
  {
    ctx: 'A car coasts down a straight hill with its engine off. Which of these statements are correct?',
    T: [
      ['Gravity acts on the car', 'The weight always acts.'],
      ['The normal force on the car is perpendicular to the road', 'N is perpendicular to the surface.'],
      ['Friction and air drag act on the car', 'They oppose its motion.']
    ],
    F: [
      ['An engine force pushes the car down the hill', 'The engine is off.'],
      ['A force of motion acts parallel to the road', 'There is no force of motion.']
    ]
  },
  {
    ctx: 'A skydiver falls at constant terminal velocity. Which of these statements are correct?',
    T: [
      ['The air drag equals the weight in size', 'Constant velocity means ΣF = 0.'],
      ['Gravity still acts on the skydiver', 'It never switches off.']
    ],
    F: [
      ['Gravity has stopped acting', 'It is balanced, not gone.'],
      ['The drag force is larger than the weight', 'Then the skydiver would slow down.'],
      ['The net force points downward', 'It is zero.']
    ]
  },
  {
    ctx: 'A box rests on a table. Which of these statements are correct?',
    T: [
      ['The normal force on the box equals its weight', 'ΣF = 0.'],
      [
        'The normal force and the weight are not a third-law pair',
        'They act on the same object and are different kinds of force.'
      ]
    ],
    F: [
      ['The normal force on the box and the box’s weight are a third-law pair', 'Both act on the box.'],
      ['If the table is tilted a little, N is unchanged', 'N = mg cos θ changes.'],
      [
        'Friction acts on the box even though nothing pushes it sideways',
        'No horizontal force is needed, so none is present.'
      ]
    ]
  }
];
function gNFbd() {
  const s = pick(XP_FBD);
  const sts = shuffle([
    ...s.T.map(t => ({ text: t[0] + '.', true: true, why: t[1] })),
    ...s.F.map(t => ({ text: t[0] + '.', true: false, why: t[1] }))
  ]).slice(0, 5);
  if (!sts.some(x => x.true) || !sts.some(x => !x.true)) return gNFbd();
  return selAll(s.ctx, sts, 'Choose all correct answers.');
}

function gNConstV() {
  const m = R(5, 40),
    v = R(2, 9),
    F = R(20, 120),
    F2 = F + R(10, 80);
  const a = (F2 - F) / m;
  const o = xpObj();
  return xpNq(
    `A ${m} kg ${o} slides across a rough floor at a steady ${v} m/s when pushed with a horizontal ${F} N force. The push is then increased to ${F2} N. Assume the friction force does not change. What is its acceleration?`,
    a,
    {
      unit: 'm/s²',
      wrong: [F2 / m, F / m, (F2 + F) / m, ((F2 - F) / m / 2) * 3, 0],
      steps: [
        `At constant velocity, ΣF = 0, so friction = ${F} N.`,
        `After the increase: ΣF = ${F2} − ${F} = ${F2 - F} N, so a = ${F2 - F}/${m} = ${xpS(a)} m/s².`
      ],
      hint: 'First find the friction force from the steady-speed situation.'
    }
  );
}

const XP_INERTIA = [
  [
    'A bus brakes suddenly and standing passengers lurch forward.',
    'The passengers tend to keep moving at their original velocity (inertia) while the bus slows.',
    'A forward force from the bus acts on them.'
  ],
  [
    'A magician pulls a tablecloth out quickly and the dishes barely move.',
    'The dishes’ inertia keeps them nearly at rest because the friction acts briefly.',
    'Friction pushes the dishes backward onto the table.'
  ],
  [
    'A passenger is pressed back into the seat as a plane accelerates down the runway.',
    'The passenger’s inertia resists the change in velocity; the seat pushes the passenger forward.',
    'A backward force acts on the passenger from the plane’s motion.'
  ],
  [
    'A coin on a card on a cup drops straight into the cup when the card is flicked away.',
    'The coin has inertia and stays at rest horizontally, so gravity pulls it straight down.',
    'The card’s motion pulls the coin forward in the cup.'
  ],
  [
    'A cyclist hits a curb and is thrown forward over the handlebars.',
    'The cyclist keeps moving forward by inertia while the bike stops.',
    'The bike pushes the cyclist forward.'
  ]
];
function gNInertia() {
  if (Math.random() < 0.5) {
    const s = pick(XP_INERTIA);
    return xpMc(
      `${s[0]} Which explanation is correct?`,
      s[1],
      [
        s[2],
        'Objects at rest are acted on by a net force that keeps them there.',
        'Objects only keep moving while a force acts on them in the direction of their motion.',
        'The force on the object is larger than the reaction force.'
      ],
      ['Newton’s first law: without a net force, velocity does not change.', s[1]],
      'First law: velocity changes only if a net force acts.'
    );
  }
  const m1 = R(1, 5),
    m2 = m1 * R(2, 5),
    F = R(10, 60);
  return xpNq(
    `The same ${F} N net force acts on a ${m1} kg object and on a ${m2} kg object. How many times larger is the lighter object’s acceleration?`,
    m2 / m1,
    {
      wrong: [1, m1 / m2, m2 / m1 + 1, (m2 / m1) ** 2],
      steps: ['a = F/m with the same F.', `a₁/a₂ = m₂/m₁ = ${m2}/${m1} = ${xpS(m2 / m1)}.`],
      hint: 'More mass, less acceleration, for the same force.'
    }
  );
}

function gNMoon() {
  const bodies = [
    ['the Moon', 1.62],
    ['Mars', 3.7],
    ['Jupiter', 24.8],
    ['Venus', 8.87],
    ['Mercury', 3.7]
  ];
  const [nm, gp] = pick(bodies);
  const m = R(20, 90);
  const k = R(0, 2);
  if (k === 0)
    return xpNq(
      `An astronaut’s mass on Earth is ${m} kg. Near the surface of ${nm}, free-fall acceleration is ${gp} m/s². What is the astronaut’s weight there?`,
      m * gp,
      {
        unit: 'N',
        wrong: [m * XPG, m, m * XPG * gp, (m * XPG) / gp, m / gp],
        steps: ['Mass does not depend on location; weight W = mg.', `W = ${m} × ${gp} = ${xpS(m * gp)} N.`],
        hint: 'Use the local g.'
      }
    );
  if (k === 1)
    return xpNq(
      `An astronaut weighs ${xpS(m * gp)} N near the surface of ${nm}, where free-fall acceleration is ${gp} m/s². What is the astronaut’s mass on Earth?`,
      m,
      {
        unit: 'kg',
        wrong: [(m * gp) / XPG, m * gp, m * XPG, (m * gp * gp) / XPG, ((m * gp * 9.8) / 9.8 / gp) * XPG],
        steps: ['Mass is the same everywhere: m = W/g<sub>local</sub>.', `m = ${xpS(m * gp)}/${gp} = ${xpS(m)} kg.`],
        hint: 'Divide by the local g, not by 9.8.'
      }
    );
  return xpNq(
    `A ${m} kg object is taken from Earth to ${nm}, where free-fall acceleration is ${gp} m/s². By what factor does its weight change (new weight ÷ Earth weight) ${xpGn}?`,
    gp / XPG,
    {
      wrong: [1, XPG / gp, gp, (gp * gp) / XPG],
      steps: ['The mass is unchanged; weight is proportional to local g.', `New/old = ${gp}/9.8 = ${xpS(gp / XPG)}.`],
      hint: 'Weight scales with g; mass does not change.'
    }
  );
}

const XP_CART = [
  [
    'A horse',
    'a cart',
    'the ground',
    'the horse’s hooves push backward on the ground and the ground pushes the horse forward'
  ],
  ['A tugboat', 'a barge', 'the water', 'the propeller pushes water backward and the water pushes the tug forward'],
  [
    'A sprinter',
    'a sled',
    'the ground',
    'the sprinter’s shoes push backward on the ground and the ground pushes the sprinter forward'
  ]
];
function gNHorse() {
  const [a, b, ext, how] = pick(XP_CART);
  return xpMc(
    `${a} pulls ${b} forward and the pair speeds up. ${b.replace(/^a /, 'The ')} pulls back on ${a.toLowerCase().replace('a ', 'the ')} with a force equal in size to the forward pull. Why can they accelerate?`,
    `The force pair acts on different objects; the system accelerates because ${ext} exerts an external forward force (${how}) that is larger than the resistance.`,
    [
      'The forward pull is slightly larger than the backward pull, so the third law fails during acceleration.',
      'The pair of forces cancel, so they cannot accelerate; they must be moving by inertia.',
      'The action happens first, and the reaction only occurs after the motion starts.',
      'The heavier object always exerts the larger force.'
    ],
    [
      'Third-law forces always have equal size and act on different objects, so they do not cancel on any one object.',
      `The net external force on the system includes the forward push from ${ext} minus resistance; that nonzero net force gives the acceleration.`
    ],
    'Look at the external forces on each object separately.'
  );
}

function gNCircle() {
  const o = pick([
    ['A ball on a string is whirled in a horizontal circle', 'the string breaks'],
    ['A hammer thrower spins the hammer in a horizontal circle', 'the thrower lets go'],
    ['A rock in a sling travels in a circle', 'the sling is released']
  ]);
  const v = R(3, 20);
  return xpMc(
    `${o[0]} at ${v} m/s (ignore gravity and air). At the moment ${o[1]}, the object…`,
    `moves in a straight line tangent to the circle at ${v} m/s.`,
    [
      'continues along the circle for a while.',
      'moves outward along the radius.',
      'moves in a straight line toward the centre.',
      `moves in a straight line tangent to the circle and speeds up above ${v} m/s.`
    ],
    [
      'Once the inward force is gone, the net force is zero and the first law applies.',
      'The object keeps the velocity it had at that instant: tangent to the circle, same speed.'
    ],
    'The velocity is tangent to the circle; with no net force it simply stays that way.'
  );
}

function gNSpace() {
  const m = R(5, 80) * 100,
    F = R(2, 9) * 100,
    t = R(10, 120);
  const dv = (F * t) / m;
  return xpNq(
    `A ${m} kg probe drifts in deep space, far from any star. Its thruster gives a steady ${F} N force for ${t} s. By how much does its speed change?`,
    dv,
    {
      unit: 'm/s',
      wrong: [F * t * m, (F * t) / m / 2, F / m, ((F * t) / (2 * m)) * 3, (m * t) / F],
      steps: [
        `a = F/m = ${F}/${m} = ${xpS(F / m)} m/s².`,
        `Δv = at = ${xpS(F / m)} × ${t} = ${xpS(dv)} m/s. After the thruster stops, the probe keeps this velocity (first law).`
      ],
      hint: 'a = F/m, then Δv = at.'
    }
  );
}

function gNTwoForce() {
  const m = R(2, 15),
    F1 = R(5, 40),
    F2 = R(5, 40);
  const net = Math.hypot(F1, F2);
  const a = net / m;
  const o = xpObj();
  return xpNq(
    `A ${m} kg ${o} on frictionless ice is pushed by ${F1} N toward the east and ${F2} N toward the north at the same time. What is the size of its acceleration?`,
    a,
    {
      unit: 'm/s²',
      wrong: [(F1 + F2) / m, F1 / m, Math.abs(F1 - F2) / m || 1, net / m / 2, (F1 * F2) / m],
      steps: [
        'The forces are perpendicular, so the net force is the vector sum.',
        `|ΣF| = √(${F1}² + ${F2}²) = ${xpS(net)} N, and a = ${xpS(net)}/${m} = ${xpS(a)} m/s².`
      ],
      hint: 'Add as vectors, not as numbers.'
    }
  );
}

function gNDirection() {
  const dir = pick(['east', 'west', 'north', 'south']);
  const opp = { east: 'west', west: 'east', north: 'south', south: 'north' }[dir];
  const ex = pick([
    ['car', 'A car'],
    ['skater', 'A skater'],
    ['cart', 'A cart'],
    ['boat', 'A boat']
  ]);
  const k = R(0, 2);
  const word = ['speeding up', 'slowing down', 'moving at constant velocity'][k];
  const right = k === 0 ? dir : k === 1 ? opp : 'zero (no net force)';
  const all = [dir, opp, 'zero (no net force)', 'perpendicular to the motion', 'it cannot be determined'];
  return xpMc(
    `${ex[1]} is travelling ${dir} and is ${word} along a straight line. The direction of the net force on the ${ex[0]} is…`,
    right,
    all.filter(x => x !== right),
    [
      k === 0
        ? 'Speeding up: a is along v, so ΣF points the way it is moving.'
        : k === 1
          ? 'Slowing down: a is opposite to v, so ΣF points opposite to the motion.'
          : 'Constant velocity: a = 0, so ΣF = 0.',
      'The net force always points the same way as the acceleration, not the velocity.'
    ],
    'ΣF has the direction of a.'
  );
}

xAdd(
  'phys',
  'newton',
  0.88,
  gNPair,
  gNCollide,
  gNNet,
  gNNormal,
  gNScale,
  gNTension,
  gNFbd,
  gNConstV,
  gNInertia,
  gNMoon,
  gNHorse,
  gNCircle,
  gNSpace,
  gNTwoForce,
  gNDirection
);
