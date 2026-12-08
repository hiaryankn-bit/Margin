// ===== Written problems and "On your test" notes for PHYS 121 (course id 'phys') =====
// Owner: the PHYS 121 squad.
// Add written problems with WBANK.<cid>.push(() => ({ q, pts, ref })) and notes with
// LXA('<cid>_<nodeId>', { exam: [...] }). Loads after features/written (WBANK) and lessons/lxexam (LXA).
// Long-answer templates: each returns { q, pts, ref, ch }. ch is the course world the problem belongs to.
// Every number in ref is worked out here from the drawn parameters, with g = 9.8 m/s².
{
  const G = 9.8;
  const rad = d => (d * Math.PI) / 180;
  const deg = r => (r * 180) / Math.PI;
  const s3 = x => sig(x, 3);
  const r2 = x => Math.round(x * 100) / 100;
  // 'a'/'an' before a number as it is read aloud (an 8 kg, an 11 kg, an 18 kg, an 80 kg)
  const art = (n, a) => {
    const i = String(Math.floor(Math.abs(n)));
    return /^8/.test(i) || (i.length % 3 === 2 && /^1[18]/.test(i)) ? a + 'n' : a;
  };
  const cx = (d, th) => nz(Math.round(d * Math.cos(rad(th)) * 1e6) / 1e6),
    cy = (d, th) => nz(Math.round(d * Math.sin(rad(th)) * 1e6) / 1e6);
  // Compass wording for an angle measured counter-clockwise from east
  const compass = a => {
    a = ((a % 360) + 360) % 360;
    for (const [c, n] of [
      [0, 'east'],
      [90, 'north'],
      [180, 'west'],
      [270, 'south'],
      [360, 'east']
    ])
      if (Math.abs(a - c) < 0.05) return 'due ' + n;
    if (a < 90) return `${s3(a)}° north of east`;
    if (a < 180) return `${s3(180 - a)}° north of west`;
    if (a < 270) return `${s3(a - 180)}° south of west`;
    return `${s3(360 - a)}° south of east`;
  };
  const COMPASS = [
    ['north of east', X => X],
    ['east of north', X => 90 - X],
    ['west of north', X => 90 + X],
    ['north of west', X => 180 - X],
    ['south of west', X => 180 + X],
    ['west of south', X => 270 - X],
    ['east of south', X => 270 + X],
    ['south of east', X => 360 - X]
  ];
  const leg = () => {
    if (Math.random() < 0.25)
      return pick([
        ['due east', 0],
        ['due north', 90],
        ['due west', 180],
        ['due south', 270]
      ]);
    const X = pick([15, 20, 25, 30, 35, 40, 50, 55, 60, 65, 70, 75]),
      [w, f] = pick(COMPASS);
    return [`${X}° ${w}`, f(X)];
  };

  WBANK.phys.push(
    // 1. 1D pursuit: accelerating from rest to catch a constant-speed car
    () => {
      const v = R(15, 30),
        a = R(25, 50) / 10,
        lag = pick([0, 0, R(1, 3)]);
      const d = v * lag,
        t = (v + Math.sqrt(v * v + 2 * a * d)) / a,
        x = 0.5 * a * t * t;
      const start = lag
        ? `${lag} s after the car passes, the cruiser starts from rest`
        : 'At the instant the car passes, the cruiser starts from rest';
      return {
        q: `A car moving at a constant ${v} m/s passes a parked police cruiser. ${start} and speeds up at a constant ${a} m/s² in the same direction. (a) Sketch position versus time for both vehicles on one graph. (b) How long after the cruiser starts does it catch the car? (c) How far from the parking spot does that happen, and how fast is the cruiser going then? (d) What is the largest gap between the two vehicles after the cruiser starts, and when does it occur?`,
        pts: 15,
        ch: 'k1',
        ref: [
          `Take x = 0 at the parking spot and t = 0 when the cruiser starts. Car: ${d ? 'x_car = d + vt, with head start d = v × (delay)' : 'x_car = vt'}. Cruiser: x_cop = ½at².`,
          ...(d ? [`Head start d = ${s3(d)} m.`] : []),
          `(a) Car: a straight line of slope v, starting at ${d ? 'd' : 'the origin'}. Cruiser: an upward parabola starting flat at the origin. They cross at the catch-up time.`,
          d
            ? `(b) Set ½at² = d + vt ⇒ ½(${a})t² − ${v}t − ${s3(d)} = 0 ⇒ t = [v + √(v² + 2ad)]/a = ${s3(t)} s (positive root).`
            : `(b) Set ½at² = vt ⇒ t = 2v/a = 2(${v})/${a} = ${s3(t)} s (t = 0 is the start).`,
          `(c) x = ½at² = ½(${a})(${s3(t)})² = ${s3(x)} m. Cruiser speed = at = ${s3(a * t)} m/s.`,
          `(d) Gap = d + vt − ½at² grows while the car is faster, so it is largest when the speeds match: v = at ⇒ t = v/a = ${s3(v / a)} s. Largest gap = d + v²/(2a) = ${s3(d + (v * v) / (2 * a))} m.`
        ].join('\n')
      };
    },
    // 2. Rocket: engine burn, then free fall
    () => {
      const a = R(10, 30),
        t1 = R(3, 10);
      const v1 = a * t1,
        h1 = 0.5 * a * t1 * t1,
        H = h1 + (v1 * v1) / (2 * G),
        tUp = v1 / G,
        tDown = Math.sqrt((2 * H) / G);
      return {
        q: `A rocket is launched straight up from the ground. Its engine gives it a constant upward acceleration of ${a} m/s² for ${t1} s; then the fuel runs out and the rocket is in free fall. Ignore air resistance. Find (a) its speed and height when the fuel runs out, (b) the maximum height it reaches, (c) the total time from launch until it hits the ground, and (d) its speed just before it hits. (e) Sketch v versus t for the whole flight.`,
        pts: 15,
        ch: 'k1',
        ref: [
          'Up is positive. Stage 1 (engine on): constant a upward, from rest. Stage 2 (free fall): a = −g, starting from the burnout position and velocity.',
          `(a) v₁ = at₁ = ${a} × ${t1} = ${s3(v1)} m/s; h₁ = ½at₁² = ½(${a})(${t1})² = ${s3(h1)} m.`,
          `(b) Coasting up to v = 0: 0 = v₁² − 2gΔy ⇒ Δy = v₁²/(2g) = ${s3((v1 * v1) / (2 * G))} m. H = h₁ + Δy = ${s3(H)} m.`,
          `(c) Up to the top after burnout: v₁/g = ${s3(tUp)} s. Fall from rest at H: H = ½gt² ⇒ t = √(2H/g) = ${s3(tDown)} s. Total = ${t1} + ${s3(tUp)} + ${s3(tDown)} = ${s3(t1 + tUp + tDown)} s.`,
          `(d) Falling from rest at H: v = √(2gH) = ${s3(Math.sqrt(2 * G * H))} m/s.`,
          `(e) v–t: a straight line rising with slope +${a} m/s² to ${s3(v1)} m/s at t = ${t1} s, then one straight line of slope −9.8 m/s² that crosses zero at the top (t = ${s3(t1 + tUp)} s) and ends at −${s3(Math.sqrt(2 * G * H))} m/s.`
        ].join('\n')
      };
    },
    // 3. Vector sum of displacements, with components
    () => {
      let L, Rx, Ry, Rm;
      do {
        L = [0, 1, 2].map(() => [R(2, 9) * 100, ...leg()]);
        Rx = nz(Math.round(L.reduce((s, [d, , th]) => s + cx(d, th), 0) * 1000) / 1000);
        Ry = nz(Math.round(L.reduce((s, [d, , th]) => s + cy(d, th), 0) * 1000) / 1000);
        Rm = Math.hypot(Rx, Ry);
      } while (Rm < 200 || L.every(l => l[1].startsWith('due')) || [Rx, Ry].some(c => c !== 0 && Math.abs(c) < 5));
      const T = R(10, 40),
        phi = deg(Math.atan2(Ry, Rx)),
        tot = L.reduce((s, l) => s + l[0], 0);
      const comps = L.map(([d, , th], i) => `leg ${i + 1}: (${s3(cx(d, th))}, ${s3(cy(d, th))}) m`).join('; ');
      return {
        q: `A hiker walks ${L[0][0]} m ${L[0][1]}, then ${L[1][0]} m ${L[1][1]}, then ${L[2][0]} m ${L[2][1]}, taking ${T} minutes in all. Take east as +x and north as +y. (a) Draw the three displacement vectors tip to tail and find the x and y components of each. (b) Find the magnitude and direction of her total displacement. (c) What single straight walk (distance and direction) would take her back to the start? (d) Find her average speed and the magnitude of her average velocity.`,
        pts: 15,
        ch: 'vec',
        ref: [
          'Components: x = d cos θ, y = d sin θ, with θ measured counter-clockwise from east (+x).',
          `(a) ${L.map(([d, , th], i) => `Leg ${i + 1}: θ = ${s3(((th % 360) + 360) % 360 || 0)}° ⇒ (${s3(cx(d, th))}, ${s3(cy(d, th))}) m`).join('; ')}.`,
          `(b) Rₓ = ΣΔx = ${s3(Rx)} m, R_y = ΣΔy = ${s3(Ry)} m. |R| = √(Rₓ² + R_y²) = ${s3(Rm)} m. Direction: tan⁻¹(|R_y|/|Rₓ|), with the quadrant from the signs ⇒ ${compass(phi)}.`,
          `(c) Walk −R: ${s3(Rm)} m ${compass(phi + 180)}.`,
          `(d) Average speed = total distance/time = ${tot} m / ${T * 60} s = ${s3(tot / (60 * T))} m/s. Average velocity = |R|/time = ${s3(Rm / (60 * T))} m/s. They differ because the path is not one straight line.`
        ].join('\n')
      };
    },
    // 4. Relative velocity: boat landing straight across a river
    () => {
      const u = R(30, 60) / 10,
        c = R(8, Math.floor(u * 8)) / 10,
        w = R(4, 20) * 10;
      const th = deg(Math.asin(c / u)),
        vg = Math.sqrt(u * u - c * c);
      return {
        q: `A motorboat moves at ${u} m/s relative to the water. The river is ${w} m wide and flows at ${c} m/s. The driver wants to land at the point directly across from where she starts. (a) Draw the vector triangle for v(boat rel. shore) = v(boat rel. water) + v(water rel. shore), and find the angle upstream from straight across at which she must point the boat. (b) What is her speed relative to the shore? (c) How long does the crossing take? (d) If she instead points the boat straight across, how long does the crossing take, and how far downstream does she land?`,
        pts: 15,
        ch: 'k2',
        ref: [
          'Vectors: v(boat rel. shore) = v(boat rel. water) + v(water rel. shore). To land straight across, the boat’s upstream component must cancel the current.',
          `(a) u sin θ = c ⇒ sin θ = ${c}/${u} ⇒ θ = ${s3(th)}° upstream of straight across.`,
          `(b) Speed rel. shore = u cos θ = √(u² − c²) = √(${u}² − ${c}²) = ${s3(vg)} m/s, straight across.`,
          `(c) t = w/√(u² − c²) = ${w}/${s3(vg)} = ${s3(w / vg)} s.`,
          `(d) Pointing straight across, all of u goes across: t = w/u = ${s3(w / u)} s (shorter). Drift = c·t = ${c} × ${s3(w / u)} = ${s3((c * w) / u)} m downstream.`
        ].join('\n')
      };
    },
    // 5. Relative velocity: plane in a crosswind
    () => {
      const va = R(20, 40) * 10,
        vw = R(4, 12) * 10,
        D = R(20, 90) * 10,
        X = pick([20, 30, 40, 50, 60]);
      const [wd, b] = pick([
        ['the east', 0],
        ['the west', 180],
        [`${X}° north of east`, X],
        [`${X}° south of east`, -X],
        [`${X}° north of west`, 180 - X],
        [`${X}° south of west`, 180 + X]
      ]);
      const wx = vw * Math.cos(rad(b)),
        wy = vw * Math.sin(rad(b));
      const vg = wy + Math.sqrt(va * va - wx * wx),
        hd = deg(Math.asin(Math.abs(wx) / va)),
        t = D / vg,
        totMin = Math.round(t * 60),
        hrs = Math.floor(totMin / 60),
        mins = totMin % 60;
      const drift = (Math.abs(wx) * D) / (va + wy);
      return {
        q: `A small plane flies at ${va} km/h relative to the air. Its destination is ${D} km due north. A steady wind blows at ${vw} km/h toward ${wd}. (a) Draw the vector triangle and find the direction in which the pilot must point the plane. (b) Find the plane’s speed relative to the ground. (c) How long does the trip take? (d) If the pilot ignored the wind and pointed the plane due north, how far east or west of the destination would the plane be when it is level with it?`,
        pts: 15,
        ch: 'k2',
        ref: [
          'Vectors: v(plane rel. ground) = v(plane rel. air) + v(air rel. ground). East = +x, north = +y.',
          `Wind components: wₓ = ${s3(wx)} km/h, w_y = ${s3(wy)} km/h.`,
          `(a) The ground velocity must point due north, so the plane’s east component must cancel the wind’s: v_a sin θ = |wₓ| ⇒ sin θ = ${s3(Math.abs(wx))}/${va} ⇒ θ = ${s3(hd)}° ${wx > 0 ? 'west' : 'east'} of north.`,
          `(b) Ground speed = v_a cos θ + w_y = √(v_a² − wₓ²) + w_y = ${s3(vg)} km/h.`,
          `(c) t = D/v_g = ${D}/${s3(vg)} = ${s3(t)} h (${hrs ? `${hrs} h ` : ''}${mins} min).`,
          `(d) Pointing due north, the ground velocity is (wₓ, v_a + w_y). Northward speed ${s3(va + wy)} km/h, so it is level after ${s3(D / (va + wy))} h, by which time it has drifted |wₓ|·t = ${s3(drift)} km ${wx > 0 ? 'east' : 'west'} of the destination.`
        ].join('\n')
      };
    },
    // 6. Work and power: crate pulled up a rough incline at constant speed
    () => {
      let m, th, mu, phi, T, N;
      do {
        m = R(20, 80);
        th = pick([15, 20, 25, 30]);
        mu = R(20, 45) / 100;
        phi = pick([0, 0, 15, 20, 25, 30]);
        T = (m * G * (Math.sin(rad(th)) + mu * Math.cos(rad(th)))) / (Math.cos(rad(phi)) + mu * Math.sin(rad(phi)));
        N = m * G * Math.cos(rad(th)) - T * Math.sin(rad(phi));
      } while (N <= 0);
      const d = R(5, 20),
        v = R(5, 20) / 10;
      const Wt = T * d * Math.cos(rad(phi)),
        Wg = -m * G * d * Math.sin(rad(th)),
        Wf = -mu * N * d;
      return {
        q: `A worker pulls ${art(m, 'a')} ${m} kg crate ${d} m up a ramp inclined at ${th}°, at a constant ${v} m/s, using a rope ${phi ? `angled ${phi}° above the ramp surface` : 'parallel to the ramp'}. The coefficient of kinetic friction between the crate and the ramp is ${mu}. (a) Draw a free-body diagram of the crate. (b) Find the tension in the rope. (c) Find the work done on the crate by the rope, gravity, the normal force and friction, and check that the net work is zero. (d) What power does the worker deliver? (e) How much thermal energy is produced?`,
        pts: 15,
        ch: 'we',
        ref: [
          `FBD (crate): weight mg straight down; normal force N perpendicular to the ramp; kinetic friction μₖN down the slope (the crate moves up); rope tension T ${phi ? `at ${phi}° above the ramp` : 'along the ramp'}. Axes: x up the slope, y perpendicular. Constant speed ⇒ a = 0.`,
          'y: N + T sin φ − mg cos θ = 0. x: T cos φ − mg sin θ − μₖN = 0.',
          `(b) T = mg(sin θ + μ cos θ)/(cos φ + μ sin φ) = ${m}(9.8)(sin ${th}° + ${mu} cos ${th}°)/(cos ${phi}° + ${mu} sin ${phi}°) = ${s3(T)} N. Then N = mg cos θ − T sin φ = ${s3(N)} N.`,
          `(c) W_rope = Td cos φ = ${s3(Wt)} J; W_g = −mgd sin θ = ${s3(Wg)} J; W_N = 0 (perpendicular to the motion); W_f = −μₖNd = ${s3(Wf)} J. W_net = ${s3(Wt)} − ${s3(-Wg)} − ${s3(-Wf)} = 0 = ΔK, as it must be at constant speed.`,
          `(d) P = Tv cos φ = ${s3(T)} × ${v} × cos ${phi}° = ${s3(T * v * Math.cos(rad(phi)))} W.`,
          `(e) Thermal energy = μₖNd = ${s3(-Wf)} J.`
        ].join('\n')
      };
    },
    // 7. Perfectly inelastic collision in 2D (cars at right angles)
    () => {
      const m1 = R(10, 20) * 100,
        m2 = R(10, 25) * 100,
        v1 = R(8, 20),
        v2 = R(8, 20),
        mu = R(40, 80) / 100;
      const px = m1 * v1,
        py = m2 * v2,
        V = Math.hypot(px, py) / (m1 + m2),
        dir = deg(Math.atan2(py, px));
      const K0 = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2,
        K1 = 0.5 * (m1 + m2) * V * V;
      return {
        q: `At an intersection, ${art(m1, 'a')} ${m1} kg car heading east at ${v1} m/s collides with ${art(m2, 'a')} ${m2} kg car heading north at ${v2} m/s, and the two lock together. (a) Find the speed and direction of the wreck just after the collision. (b) How much kinetic energy is lost, and what fraction of the original is that? (c) The wreck then skids to a stop with μₖ = ${mu}. Draw its free-body diagram while skidding and find how far it slides. (d) Explain why momentum is conserved during the collision even though friction from the road acts.`,
        pts: 15,
        ch: 'mom',
        ref: [
          'Momentum is conserved in the collision, in each direction separately (x east, y north). The cars move off together, mass m₁ + m₂.',
          `(a) x: m₁v₁ = (m₁ + m₂)Vₓ ⇒ Vₓ = ${s3(px)}/${m1 + m2} = ${s3(px / (m1 + m2))} m/s. y: m₂v₂ = (m₁ + m₂)V_y ⇒ V_y = ${s3(py)}/${m1 + m2} = ${s3(py / (m1 + m2))} m/s. V = √(Vₓ² + V_y²) = ${s3(V)} m/s, at tan⁻¹(V_y/Vₓ) = ${s3(dir)}° north of east.`,
          `(b) K before = ½m₁v₁² + ½m₂v₂² = ${s3(K0)} J; K after = ½(m₁ + m₂)V² = ${s3(K1)} J. Lost ${s3(K0 - K1)} J, which is ${s3((100 * (K0 - K1)) / K0)}% of the original.`,
          `(c) FBD while skidding: weight (m₁ + m₂)g down, normal force N = (m₁ + m₂)g up, kinetic friction μₖN opposite the velocity. a = −μₖg = −${s3(mu * G)} m/s². 0 = V² − 2μₖg·d ⇒ d = V²/(2μₖg) = ${s3((V * V) / (2 * mu * G))} m.`,
          '(d) During the very short collision the cars push on each other with forces far larger than road friction. Friction’s impulse (force × tiny Δt) is negligible, so the total momentum barely changes.'
        ].join('\n')
      };
    },
    // 8. Atwood machine with a massive pulley (I = ½MR²)
    () => {
      const M = R(2, 8),
        Rc = R(10, 30),
        Rp = Rc / 100,
        h = R(10, 30) / 10;
      if (Math.random() < 0.5) {
        const m1 = R(2, 6),
          m2 = m1 + R(1, 4);
        const a = ((m2 - m1) * G) / (m1 + m2 + M / 2),
          v = Math.sqrt(2 * a * h);
        return {
          q: `Blocks of ${m1} kg and ${m2} kg hang from a light string that passes over a pulley, a uniform disk of mass ${M} kg and radius ${Rc} cm (I = ½MR²). The string does not slip and the axle is frictionless. The system is released from rest. (a) Draw free-body diagrams for both blocks and the pulley, and explain why the two tensions differ. (b) Find the acceleration of the blocks and the angular acceleration of the pulley. (c) Find both tensions. (d) Find the speed of the blocks after the ${m2} kg block has fallen ${h} m, and check it with energy conservation.`,
          pts: 15,
          ch: 'rot',
          ref: [
            `FBDs: ${m1} kg block: T₁ up, m₁g down (accelerates up). ${m2} kg block: T₂ up, m₂g down (accelerates down). Pulley: T₁ and T₂ pull down on opposite rims, plus the axle force. The pulley needs a net torque (T₂ − T₁)R = Iα to speed up, so T₂ > T₁.`,
            'Equations: T₁ − m₁g = m₁a; m₂g − T₂ = m₂a; (T₂ − T₁)R = ½MR²(a/R) ⇒ T₂ − T₁ = ½Ma.',
            `(b) Add all three: (m₂ − m₁)g = (m₁ + m₂ + ½M)a ⇒ a = (${m2} − ${m1})(9.8)/(${m1} + ${m2} + ${M / 2}) = ${s3(a)} m/s². α = a/R = ${s3(a)}/${Rp} = ${s3(a / Rp)} rad/s².`,
            `(c) T₁ = m₁(g + a) = ${s3(m1 * (G + a))} N; T₂ = m₂(g − a) = ${s3(m2 * (G - a))} N.`,
            `(d) From rest: v² = 2ah ⇒ v = √(2 × ${s3(a)} × ${h}) = ${s3(v)} m/s. Energy check: (m₂ − m₁)gh = ½(m₁ + m₂)v² + ½(½MR²)(v/R)² = ½(m₁ + m₂ + ½M)v² gives the same v. Pulley ω = v/R = ${s3(v / Rp)} rad/s.`
          ].join('\n')
        };
      }
      let m1, m2, mu;
      do {
        m1 = R(2, 8);
        m2 = R(1, 6);
        mu = R(10, 40) / 100;
      } while (m2 < 1.3 * mu * m1);
      const a = ((m2 - mu * m1) * G) / (m1 + m2 + M / 2),
        v = Math.sqrt(2 * a * h);
      return {
        q: `${art(m1, 'A')} ${m1} kg block on a horizontal table is tied to a light string that runs over a pulley at the table’s edge to a hanging ${m2} kg block. The pulley is a uniform disk of mass ${M} kg and radius ${Rc} cm (I = ½MR²), and the string does not slip. The coefficient of kinetic friction between the block and the table is ${mu}. The system is released from rest and starts to move. (a) Draw free-body diagrams for both blocks and the pulley. (b) Find the acceleration of the blocks and the angular acceleration of the pulley. (c) Find the tension in the horizontal and in the vertical part of the string. (d) Find the speed of the blocks after the hanging block has fallen ${h} m.`,
        pts: 15,
        ch: 'rot',
        ref: [
          `FBDs: table block: m₁g down, N = m₁g up, T₁ toward the pulley, kinetic friction μₖm₁g backward. Hanging block: T₂ up, m₂g down. Pulley: T₁ (horizontal) and T₂ (down) on its rim, plus the axle force. It needs a net torque (T₂ − T₁)R = Iα, so T₂ > T₁.`,
          'Equations: T₁ − μₖm₁g = m₁a; m₂g − T₂ = m₂a; (T₂ − T₁)R = ½MR²(a/R) ⇒ T₂ − T₁ = ½Ma.',
          `(b) Add: (m₂ − μₖm₁)g = (m₁ + m₂ + ½M)a ⇒ a = (${m2} − ${mu} × ${m1})(9.8)/(${m1} + ${m2} + ${M / 2}) = ${s3(a)} m/s². α = a/R = ${s3(a / Rp)} rad/s².`,
          `(c) Horizontal: T₁ = m₁(a + μₖg) = ${s3(m1 * (a + mu * G))} N. Vertical: T₂ = m₂(g − a) = ${s3(m2 * (G - a))} N.`,
          `(d) v = √(2ah) = ${s3(v)} m/s. Energy check: m₂gh − μₖm₁gh = ½(m₁ + m₂ + ½M)v².`
        ].join('\n')
      };
    },
    // 9. Conservation of angular momentum: skater, or a disk dropped onto a spinning disk
    () => {
      if (Math.random() < 0.5) {
        const Ib = R(8, 20) / 10,
          m = R(10, 50) / 10,
          r1 = R(70, 90) / 100,
          r2 = R(15, 30) / 100,
          f1 = R(5, 15) / 10;
        const I1 = Ib + 2 * m * r1 * r1,
          I2 = Ib + 2 * m * r2 * r2,
          f2 = (I1 * f1) / I2;
        const K1 = 0.5 * I1 * (2 * Math.PI * f1) ** 2,
          K2 = 0.5 * I2 * (2 * Math.PI * f2) ** 2;
        return {
          q: `A figure skater spins at ${f1} rev/s with her arms stretched out, holding ${art(m, 'a')} ${m} kg weight in each hand ${r1} m from the spin axis. Without the weights, her body has I = ${Ib} kg·m²; treat that as unchanged and her arms as massless. She pulls the weights in to ${r2} m from the axis. Ignore friction with the ice. (a) Find her total moment of inertia before and after. (b) Find her new spin rate in rev/s. (c) Find her rotational kinetic energy before and after. Where does the extra energy come from? (d) Why is angular momentum conserved even though she pulls on the weights?`,
          pts: 15,
          ch: 'rot2',
          ref: [
            'System: skater + weights. The ice is frictionless, and gravity and the normal force are vertical and act along the axis, so there is no external torque about the axis: L = Iω is conserved.',
            `(a) I₁ = I_body + 2mr₁² = ${Ib} + 2(${m})(${r1})² = ${s3(I1)} kg·m²; I₂ = ${Ib} + 2(${m})(${r2})² = ${s3(I2)} kg·m².`,
            `(b) I₁ω₁ = I₂ω₂ ⇒ ω₂ = (I₁/I₂)ω₁ = ${s3(f2)} rev/s (any unit works for ω here).`,
            `(c) In rad/s: ω₁ = 2π(${f1}) = ${s3(2 * Math.PI * f1)} rad/s, ω₂ = ${s3(2 * Math.PI * f2)} rad/s. K₁ = ½I₁ω₁² = ${s3(K1)} J; K₂ = ½I₂ω₂² = ${s3(K2)} J. The gain of ${s3(K2 - K1)} J comes from the work her muscles do pulling the weights in (chemical energy).`,
            '(d) Her pull on the weights and their pull on her are internal (a third-law pair), so they cannot change the system’s total angular momentum. Only an external torque could.'
          ].join('\n')
        };
      }
      const M1 = R(2, 8),
        R1 = R(15, 30),
        M2 = R(1, 6),
        R2 = R(10, 30),
        n0 = R(3, 12) * 10,
        tt = R(2, 15) / 10;
      const I1 = 0.5 * M1 * (R1 / 100) ** 2,
        I2 = 0.5 * M2 * (R2 / 100) ** 2,
        w0 = (n0 * 2 * Math.PI) / 60,
        wf = (I1 * w0) / (I1 + I2);
      const K0 = 0.5 * I1 * w0 * w0,
        Kf = 0.5 * (I1 + I2) * wf * wf;
      return {
        q: `A uniform disk (mass ${M1} kg, radius ${R1} cm) spins freely at ${n0} rpm on a frictionless vertical axle. A second uniform disk (mass ${M2} kg, radius ${R2} cm), not rotating, is dropped onto it, centred on the same axle. Friction between them soon makes them turn together. (a) Find the final angular speed in rpm. (b) Find the kinetic energy lost, and what fraction of the original that is. (c) If they reach the common speed in ${tt} s, find the average friction torque on the top disk. (d) Explain why angular momentum about the axle is conserved but kinetic energy is not.`,
        pts: 15,
        ch: 'rot2',
        ref: [
          'System: both disks. The axle is frictionless, so there is no external torque about it: L = Iω is conserved. The friction between the disks is internal.',
          `(a) I₁ = ½M₁R₁² = ${s3(I1)} kg·m², I₂ = ½M₂R₂² = ${s3(I2)} kg·m². ω₀ = ${n0} rpm = ${s3(w0)} rad/s. I₁ω₀ = (I₁ + I₂)ω_f ⇒ ω_f = ${s3(wf)} rad/s = ${s3((wf * 60) / (2 * Math.PI))} rpm.`,
          `(b) K before = ½I₁ω₀² = ${s3(K0)} J; K after = ½(I₁ + I₂)ω_f² = ${s3(Kf)} J. Lost ${s3(K0 - Kf)} J, which is ${s3((100 * (K0 - Kf)) / K0)}% of the original (= I₂/(I₁ + I₂)).`,
          `(c) Top disk: τ·t = ΔL = I₂ω_f ⇒ τ = ${s3(I2)} × ${s3(wf)}/${tt} = ${s3((I2 * wf) / tt)} N·m.`,
          '(d) The friction torques the disks exert on each other are equal and opposite (internal), so the total L is unchanged. But the disks slide against each other while their speeds differ, and kinetic friction turns kinetic energy into heat.'
        ].join('\n')
      };
    },
    // 10. Vertical loop: minimum speed at the top, normal forces
    () => {
      const m = R(3, 12) * 50,
        r = R(5, 15),
        H = Math.round(r * (R(26, 40) / 10) * 10) / 10;
      const vb = Math.sqrt(2 * G * H),
        vt = Math.sqrt(2 * G * (H - 2 * r));
      const Nb = m * G + (m * vb * vb) / r,
        Nt = (m * vt * vt) / r - m * G;
      return {
        q: `A roller-coaster car of mass ${m} kg starts from rest at a height of ${H} m above the bottom of a vertical circular loop of radius ${r} m. The track is frictionless; treat the car as a particle. (a) Draw free-body diagrams of the car at the top and at the bottom of the loop. (b) What is the minimum speed the car needs at the top to stay on the track, and so what is the minimum starting height? (c) Find the car’s speed at the bottom and the normal force on it there (also as a multiple of its weight). (d) Find the normal force on the car at the top.`,
        pts: 15,
        ch: 'cd',
        ref: [
          'FBDs: at the top, the weight mg and the normal force N both point down, toward the centre. At the bottom, mg points down and N points up, toward the centre. The net inward force is mv²/r.',
          `(b) Top: N + mg = mv²/r. The minimum speed has N → 0: v_min = √(gr) = √(9.8 × ${r}) = ${s3(Math.sqrt(G * r))} m/s. Energy from rest at height h to the top (height 2r): mgh = mg(2r) + ½m(gr) ⇒ h_min = 2.5r = ${s3(2.5 * r)} m.`,
          `(c) Energy to the bottom: v_b = √(2gH) = √(2 × 9.8 × ${H}) = ${s3(vb)} m/s. N − mg = mv_b²/r ⇒ N = m(g + v_b²/r) = ${s3(Nb)} N = ${s3(Nb / (m * G))} mg.`,
          `(d) Top: v_t² = 2g(H − 2r) ⇒ v_t = ${s3(vt)} m/s. N = mv_t²/r − mg = ${s3(Nt)} N = ${s3(Nt / (m * G))} mg. It is positive because H > 2.5r, so the car stays on the track.`
        ].join('\n')
      };
    },
    // 11. Flat curve with static friction, or a conical pendulum
    () => {
      if (Math.random() < 0.5) {
        const m = R(9, 20) * 100,
          r = R(30, 120),
          mus = R(50, 90) / 100,
          muw = r2((mus * R(35, 65)) / 100);
        const vmax = Math.sqrt(mus * G * r),
          vk = Math.round(vmax * 3.6 * (R(60, 90) / 100)),
          v = vk / 3.6;
        const need = (m * v * v) / r,
          wetMax = Math.sqrt(muw * G * r),
          ok = v <= wetMax;
        return {
          q: `${art(m, 'A')} ${m} kg car rounds a flat (unbanked) curve of radius ${r} m at ${vk} km/h. On dry pavement the coefficient of static friction between the tires and the road is ${mus}. (a) Draw a free-body diagram of the car, seen from behind, and say which force provides the centripetal acceleration. (b) What friction force is needed at ${vk} km/h, and what is the maximum safe speed in km/h? (c) On a wet day μₛ drops to ${muw}. Can the car still take the curve at ${vk} km/h? (d) What is the smallest radius the car could take at ${vk} km/h on the wet road?`,
          pts: 15,
          ch: 'cd',
          ref: [
            'FBD (seen from behind): weight mg down; normal force N = mg up; static friction f, horizontal, toward the centre of the curve. Friction alone provides the centripetal force: f = mv²/r. No slipping requires f ≤ μₛmg.',
            `(b) v = ${vk}/3.6 = ${s3(v)} m/s. f = mv²/r = ${m}(${s3(v)})²/${r} = ${s3(need)} N, below the dry limit μₛmg = ${s3(mus * m * G)} N. Max speed: μₛmg = mv²/r ⇒ v_max = √(μₛgr) = ${s3(vmax)} m/s = ${s3(vmax * 3.6)} km/h.`,
            `(c) Wet limit μ_wet·mg = ${s3(muw * m * G)} N vs ${s3(need)} N needed (wet v_max = √(μ_wet gr) = ${s3(wetMax * 3.6)} km/h), so ${ok ? 'yes, it can' : 'no, it slides outward'}.`,
            `(d) r_min = v²/(μ_wet g) = (${s3(v)})²/(${muw} × 9.8) = ${s3((v * v) / (muw * G))} m.`
          ].join('\n')
        };
      }
      const m = R(1, 10) / 10,
        L = R(5, 20) / 10,
        th = pick([20, 30, 35, 40, 45, 50, 60]);
      const T = (m * G) / Math.cos(rad(th)),
        r = L * Math.sin(rad(th)),
        v = Math.sqrt(G * r * Math.tan(rad(th)));
      return {
        q: `${art(m, 'A')} ${m} kg ball on a light string ${L} m long moves in a horizontal circle at constant speed, with the string at ${th}° from the vertical (a conical pendulum). (a) Draw a free-body diagram of the ball, and say what provides the centripetal force. (b) Find the tension in the string. (c) Find the radius of the circle and the ball’s speed. (d) Find the time for one revolution.`,
        pts: 15,
        ch: 'cd',
        ref: [
          'FBD: weight mg down and tension T along the string, at θ from the vertical. There is no separate centripetal force: the horizontal part of T is the net inward force.',
          `(b) Vertical (no vertical acceleration): T cos θ = mg ⇒ T = mg/cos θ = ${m}(9.8)/cos ${th}° = ${s3(T)} N.`,
          `(c) r = L sin θ = ${L} sin ${th}° = ${s3(r)} m. Horizontal: T sin θ = mv²/r. Dividing by the vertical equation gives tan θ = v²/(gr) ⇒ v = √(gr tan θ) = ${s3(v)} m/s.`,
          `(d) Period = 2πr/v = 2π√(L cos θ/g) = ${s3((2 * Math.PI * r) / v)} s.`
        ].join('\n')
      };
    },
    // 12. Spring launch across a rough patch (energy with friction)
    () => {
      let m, k, xc, mu, s, Lr, n, rem;
      do {
        m = R(5, 30) / 10;
        k = R(2, 9) * 100;
        xc = R(10, 30);
        mu = R(15, 40) / 100;
        s = (0.5 * k * (xc / 100) ** 2) / (mu * m * G);
        Lr = r2(s / (R(13, 55) / 10));
        n = Math.floor(s / Lr);
        rem = s - n * Lr;
      } while (s < 0.8 || s > 15 || Lr < 0.2 || rem / Lr < 0.05 || rem / Lr > 0.95);
      const E = 0.5 * k * (xc / 100) ** 2,
        v0 = Math.sqrt((2 * E) / m),
        E1 = E - mu * m * G * Lr;
      const stop = n % 2 === 0 ? rem : Lr - rem;
      return {
        q: `${art(m, 'A')} ${m} kg block is pushed against a horizontal spring (k = ${k} N/m), compressing it ${xc} cm, and released. The track is frictionless except for a rough patch ${Lr} m long (μₖ = ${mu}) between the spring and a frictionless ramp. (a) Find the block’s speed as it leaves the spring. (b) Find its speed just after it first crosses the rough patch. (c) How high up the ramp does it go? (d) The block slides back down, and is pushed back each time it reaches the spring. Where does it finally stop? For each part, state your system and which energies change.`,
        pts: 15,
        ch: 'we',
        ref: [
          'System: block + spring + Earth + rough patch. ΔK + ΔU_s + ΔU_g + ΔE_th = 0, with ΔE_th = μₖmg × (distance slid on the patch).',
          `(a) Spring energy becomes kinetic energy on the frictionless track: ½kx² = ½(${k})(${xc / 100})² = ${s3(E)} J = ½mv₀² ⇒ v₀ = ${s3(v0)} m/s.`,
          `(b) One crossing: ΔE_th = μₖmgL = ${mu}(${m})(9.8)(${Lr}) = ${s3(mu * m * G * Lr)} J. ½mv₁² = ½kx² − μₖmgL ⇒ v₁ = ${s3(Math.sqrt((2 * E1) / m))} m/s.`,
          `(c) Kinetic becomes gravitational energy on the frictionless ramp: mgh = ½mv₁² ⇒ h = (½kx² − μₖmgL)/(mg) = ${s3(E1 / (m * G))} m.`,
          `(d) In the end all of ½kx² becomes thermal energy: μₖmg·s = ½kx² ⇒ s = ${s3(s)} m slid on the patch, which is ${n} full crossing${n === 1 ? '' : 's'} plus ${s3(rem)} m. ${n % 2 === 0 ? 'After an even number of crossings it is heading toward the ramp' : 'After an odd number of crossings it is heading back toward the spring'}, so it stops ${s3(stop)} m from the spring end of the patch.`
        ].join('\n')
      };
    },
    // 13. Impulse from a force–time profile described in words
    () => {
      let m, v0, t1, t2, t3, F, J, ratio;
      do {
        m = R(5, 60) / 100;
        v0 = R(5, 30);
        t1 = R(1, 5);
        t2 = R(2, 10);
        t3 = R(1, 5);
        const want = (R(120, 195) / 100) * m * v0,
          Fx = want / ((t1 / 2 + t2 + t3 / 2) / 1000);
        F = Fx >= 200 ? Math.round(Fx / 10) * 10 : Math.round(Fx);
        J = (F * (t1 / 2 + t2 + t3 / 2)) / 1000;
        ratio = J / (m * v0);
      } while (ratio < 1.15 || ratio > 1.98);
      const v = J / m - v0;
      return {
        q: `${art(m, 'A')} ${m} kg ball moving at ${v0} m/s hits a wall head-on and bounces straight back. While it touches the wall, the force on it rises steadily from zero to ${F} N over ${t1} ms, stays at ${F} N for ${t2} ms, and then falls steadily back to zero over ${t3} ms. (a) Sketch the force–time graph and find the impulse on the ball. (b) Find the ball’s speed as it leaves the wall. (c) Find the average force during the contact. (d) What fraction of its kinetic energy does the ball lose?`,
        pts: 15,
        ch: 'mom',
        ref: [
          `Take "away from the wall" as positive, so the initial velocity is −${v0} m/s.`,
          `(a) F–t graph: a trapezoid. It ramps up from 0 to ${F} N over ${t1} ms, stays flat for ${t2} ms, and ramps down over ${t3} ms. Impulse = area = F(½t₁ + t₂ + ½t₃) = ${F} × ${(t1 / 2 + t2 + t3 / 2) / 1000} s = ${s3(J)} N·s, away from the wall.`,
          `(b) J = mv_f − mv_i = mv_f + mv₀ ⇒ v_f = J/m − v₀ = ${sig(J, 4)}/${m} − ${v0} = ${s3(v)} m/s, away from the wall.`,
          `(c) F_avg = J/Δt = ${s3(J)}/${(t1 + t2 + t3) / 1000} s = ${s3(J / ((t1 + t2 + t3) / 1000))} N.`,
          `(d) Fraction of K lost = 1 − (v_f/v₀)² = 1 − (${s3(v)}/${v0})² = ${s3(1 - (v / v0) ** 2)}.`
        ].join('\n')
      };
    },
    // 14. Static equilibrium: ladder against a frictionless wall
    () => {
      let M, L, th, m, mu, smax, lo, hi;
      do {
        M = R(8, 25);
        L = R(3, 8);
        th = pick([50, 55, 60, 65, 70, 75]);
        m = R(50, 95);
        const muAt = s => (Math.cos(rad(th)) * ((M * L) / 2 + m * s)) / (L * Math.sin(rad(th)) * (M + m));
        lo = Math.max(muAt(0) * 1.3, muAt(0) + 0.03);
        hi = muAt(L) * 0.92;
        mu = r2(lo + Math.random() * (hi - lo));
        smax = (mu * (M + m) * L * Math.sin(rad(th)) - ((M * L) / 2) * Math.cos(rad(th))) / (m * Math.cos(rad(th)));
      } while (!(hi > lo + 0.02) || !(smax > 0.6 && smax < L));
      const s1 = Math.max(0.3, Math.round(smax * (R(30, 80) / 100) * 10) / 10);
      const Nw = (G * Math.cos(rad(th)) * ((M * L) / 2 + m * s1)) / (L * Math.sin(rad(th)));
      return {
        q: `A uniform ${L} m ladder of mass ${M} kg leans against a frictionless vertical wall, making ${th}° with the floor. The coefficient of static friction between the ladder and the floor is ${mu}. ${art(m, 'A')} ${m} kg painter climbs the ladder. (a) Draw a free-body diagram of the ladder. (b) When the painter is ${s1} m up the ladder (measured along it), find the force from the wall, the normal force from the floor, and the friction force from the floor. (c) How far up the ladder can the painter climb before it starts to slip?`,
        pts: 15,
        ch: 'rot2',
        ref: [
          'FBD (ladder): weight Mg at the midpoint; the painter’s push on the ladder, straight down and equal to the painter’s weight mg, at distance s along it; at the wall, a horizontal normal force N_w only (frictionless); at the floor, an upward normal force N_f and static friction f toward the wall.',
          'Forces: horizontal f = N_w; vertical N_f = (M + m)g. Torques about the foot: N_w·L sin θ = Mg(L/2) cos θ + mg·s cos θ.',
          `(b) s = ${s1} m: N_w = g cos θ(ML/2 + ms)/(L sin θ) = ${s3(Nw)} N; N_f = (${M} + ${m})(9.8) = ${s3((M + m) * G)} N; f = N_w = ${s3(Nw)} N, toward the wall. Check: f ≤ μₛN_f = ${s3(mu * (M + m) * G)} N, so it holds.`,
          `(c) Slipping starts when f = μₛN_f = ${s3(mu * (M + m) * G)} N. Put N_w = μₛ(M + m)g into the torque equation: s_max = [μₛ(M + m)L sin θ − (ML/2) cos θ]/(m cos θ) = ${s3(smax)} m along the ladder (${s3((100 * smax) / L)}% of the way up).`
        ].join('\n')
      };
    },
    // 15. Rod (plus optional end mass) pivoted at one end, released from horizontal
    () => {
      const M = R(1, 6),
        L = R(5, 20) / 10,
        m = pick([0, R(1, 6) / 2]);
      const I = (M * L * L) / 3 + m * L * L,
        tau = G * L * (M / 2 + m),
        al = tau / I,
        w = Math.sqrt((2 * tau) / I);
      return {
        q: `A uniform rod of mass ${M} kg and length ${L} m is pivoted without friction at one end${m ? `, with a small ${m} kg ball fixed to its other end` : ''}. It is held horizontal and released from rest. (a) Find the moment of inertia about the pivot. (b) Find the angular acceleration just after release, and the tangential acceleration of the free end. Compare it with g. (c) Find the angular speed as the rod swings through the vertical. (d) Find the speed of the free end at that moment.`,
        pts: 15,
        ch: 'rot',
        ref: [
          `(a) Rod about its end: ⅓ML² (parallel axis: 1/12 ML² + M(L/2)²)${m ? '; the ball adds mL²' : ''}. I = ${s3(I)} kg·m².`,
          `(b) Just after release the rod is horizontal, so each weight has its full horizontal lever arm: τ = Mg(L/2)${m ? ' + mgL' : ''} = ${s3(tau)} N·m. α = τ/I = ${s3(al)} rad/s². Free end: a_t = αL = ${s3(al * L)} m/s² = ${s3((al * L) / G)}g, more than g, so the end falls faster than a dropped object.`,
          `(c) Energy: the rod’s centre of mass drops L/2${m ? ' and the ball drops L' : ''}, so ΔU = Mg(L/2)${m ? ' + mgL' : ''} = ${s3(tau)} J = ½Iω² ⇒ ω = √(2 × ${s3(tau)}/${s3(I)}) = ${s3(w)} rad/s.`,
          `(d) v = ωL = ${s3(w)} × ${L} = ${s3(w * L)} m/s.`
        ].join('\n')
      };
    },
    // 16. Stacked blocks: static vs kinetic friction between them
    () => {
      const m1 = R(1, 5),
        m2 = R(3, 10),
        mus = R(30, 60) / 100,
        muk = r2(mus - R(5, 15) / 100);
      const Fmax = mus * G * (m1 + m2),
        F1 = Math.round(Fmax * (R(40, 85) / 100) * 10) / 10,
        F2 = Math.round(Fmax * (R(130, 200) / 100));
      const a1 = F1 / (m1 + m2);
      return {
        q: `${art(m1, 'A')} ${m1} kg block sits on top of ${art(m2, 'a')} ${m2} kg block, which rests on a frictionless floor. Between the blocks μₛ = ${mus} and μₖ = ${muk}. A horizontal force pulls on the bottom block. (a) Draw a free-body diagram for each block, and say which force accelerates the top block. (b) What is the largest force for which the blocks move together? (c) If the force is ${F1} N, find the acceleration and the friction force on the top block. (d) If the force is ${F2} N, find the acceleration of each block.`,
        pts: 15,
        ch: 'nl',
        ref: [
          'FBDs. Top block (m₁): weight m₁g down, normal force N₁ = m₁g up, and friction f forward, the only horizontal force on it. Bottom block (m₂): weight m₂g, N₁ down from the top block, floor normal force up, applied F forward, and friction f backward (third-law partner).',
          `(b) Together: a = F/(m₁ + m₂). The top block needs f = m₁a ≤ μₛm₁g ⇒ a ≤ μₛg = ${s3(mus * G)} m/s². F_max = μₛ(m₁ + m₂)g = ${s3(Fmax)} N.`,
          `(c) ${F1} N < F_max, so they move together: a = ${F1}/${m1 + m2} = ${s3(a1)} m/s²; static friction on the top block f = m₁a = ${s3(m1 * a1)} N (below μₛm₁g = ${s3(mus * m1 * G)} N).`,
          `(d) ${F2} N > F_max, so they slip and kinetic friction μₖm₁g = ${s3(muk * m1 * G)} N acts. Top: a₁ = μₖg = ${s3(muk * G)} m/s². Bottom: F − μₖm₁g = m₂a₂ ⇒ a₂ = (${F2} − ${s3(muk * m1 * G)})/${m2} = ${s3((F2 - muk * m1 * G) / m2)} m/s², larger, so the bottom block slides out from under the top one.`
        ].join('\n')
      };
    }
  );
}
