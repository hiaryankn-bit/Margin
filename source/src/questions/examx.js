// ===== Exam-informed question templates =====
// Built from the question types on Aryan's Fall 2026 LEARN materials (past tests, sample finals,
// quizzes, practice problems). Every question here is written from scratch with new numbers;
// no wording is copied from the course files.
function xAdd(cid, nid, w, ...gs) {
  const C = COURSES.find(c => c.id === cid);
  if (!C) return;
  for (const W of C.worlds)
    for (const n of W.nodes)
      if (n.id === nid) {
        const base = n.gen;
        n.gen = () => (Math.random() < w ? pick(gs)() : base());
      }
}
function xNode(cid, wid, node, after) {
  const C = COURSES.find(c => c.id === cid);
  if (!C) return;
  const W = C.worlds.find(w => w.id === wid);
  if (!W) return;
  const i = after ? W.nodes.findIndex(n => n.id === after) : -1;
  if (i >= 0) W.nodes.splice(i + 1, 0, node);
  else W.nodes.push(node);
}
function xWorld(cid, world, after) {
  const C = COURSES.find(c => c.id === cid);
  if (!C) return;
  const i = after ? C.worlds.findIndex(w => w.id === after) : -1;
  if (i >= 0) C.worlds.splice(i + 1, 0, world);
  else C.worlds.push(world);
}
// one correct statement + wrong ones, as "Which statement is correct?"
const xWhich = (stem, right, wrongs, why, hint) =>
  mc(
    stem || 'Which one of the following statements is correct?',
    right,
    shuffle(wrongs.slice()),
    why ? [why] : [],
    hint || 'Test each statement on its own.'
  );
const xBank = items => () => {
  const it = pick(items);
  return typeof it === 'function' ? it() : mc(it.q, it.a, shuffle(it.w.slice()), [it.e], it.h || '');
};

// ======================================================================
// CHEM 120
// ======================================================================
const chg = q => (q === 0 ? '' : `<sup>${Math.abs(q) > 1 ? Math.abs(q) : ''}${q > 0 ? '+' : '−'}</sup>`);
const sp = (f, q = 0) => CF(f) + chg(q);
function fmlaOf(c) {
  return Object.keys(c)
    .filter(e => c[e] > 0)
    .map(e => e + (c[e] > 1 ? c[e] : ''))
    .join('');
}
function empOf(f) {
  const c = parseF(f);
  let g = 0;
  for (const k in c) g = gcd(g, c[k]);
  const o = {};
  for (const k in c) o[k] = c[k] / g;
  return o;
}
const MOLF = [
  'C6H12O6',
  'C6H6',
  'C4H8',
  'C4H10',
  'N2O4',
  'P4O10',
  'C6H8O6',
  'C10H14N2',
  'C8H10N4O2',
  'C2H4Cl2',
  'C4H6O4',
  'C20H23N',
  'C9H8O4',
  'C2H6O',
  'C3H6O3',
  'C8H8O3',
  'C2H2',
  'C6H6O',
  'C5H10O5',
  'C12H22O11',
  'C3H8O',
  'C2H4O2'
];
function empWrong(o) {
  const out = [];
  for (const k of Object.keys(o))
    for (const d of [1, -1, 2]) {
      const c = { ...o };
      c[k] += d;
      if (c[k] > 0) out.push(fmlaOf(c));
    }
  return shuffle(out);
}

function gEmp() {
  const v = R(0, 2);
  if (v === 0) {
    const f = pick(MOLF),
      c = parseF(f),
      M = MM(f),
      e = empOf(f),
      E = fmlaOf(e);
    const pcts = Object.keys(c).map(k => [k, ((AM[k] * c[k]) / M) * 100]);
    const shown = pcts.map(([k, p]) => `${round(p, 2)}% ${k}`).join(', ');
    const small = Math.min(...pcts.map(([k, p]) => p / AM[k]));
    return mc(
      `A compound has the mass composition ${shown}. What is its empirical formula?`,
      CF(E),
      [...empWrong(e).map(CF), ...(f !== E ? [CF(f)] : [])],
      [
        `Assume 100 g, so each percentage is a mass in grams.`,
        `Moles: ${pcts.map(([k, p]) => `${k} ${sig(p / AM[k], 3)}`).join(', ')}.`,
        `Divide by the smallest (${sig(small, 3)}): ${pcts.map(([k, p]) => `${k} ${sig(p / AM[k] / small, 3)}`).join(', ')}. Round (or scale up) to whole numbers: ${CF(E)}.`
      ],
      'Assume 100 g, convert each mass to moles, divide by the smallest.'
    );
  }
  if (v === 1) {
    let f;
    do {
      f = pick(MOLF);
    } while (fmlaOf(empOf(f)) === fmlaOf(parseF(f)));
    const e = empOf(f),
      E = fmlaOf(e),
      M = MM(f),
      k = Math.round(M / MM(E));
    const mult = n => {
      const c = {};
      for (const x in e) c[x] = e[x] * n;
      return fmlaOf(c);
    };
    return mc(
      `A compound has the empirical formula ${CF(E)} and a molar mass of ${round(M, 1)} g mol<sup>−1</sup>. What is its molecular formula?`,
      CF(f),
      [CF(E), ...[k + 1, k - 1, 2 * k, k + 2].filter(n => n >= 1 && n !== k).map(n => CF(mult(n)))],
      [
        `M(${CF(E)}) = ${sig(MM(E), 4)} g/mol.`,
        `${round(M, 1)} / ${sig(MM(E), 4)} = ${k}.`,
        `Multiply every subscript by ${k}: ${CF(f)}.`
      ],
      'Divide the molar mass by the empirical formula mass.'
    );
  }
  // combustion analysis
  const opts = [
    'C2H6',
    'C3H8',
    'C4H10',
    'C6H14',
    'C7H16',
    'C2H4',
    'C6H6',
    'C8H18',
    'C3H6O',
    'C2H6O',
    'C4H8O2',
    'C3H8O',
    'C5H12'
  ];
  const f = pick(opts),
    c = parseF(f),
    M = MM(f),
    m = round(R(8, 30) / 10, 2),
    n = m / M;
  const mCO2 = n * c.C * MM('CO2'),
    mH2O = n * (c.H / 2) * MM('H2O'),
    E = fmlaOf(empOf(f));
  const hasO = !!c.O;
  return mc(
    `Complete combustion of ${m} g of a compound containing only C, H${hasO ? ' and O' : ''} gives ${sig(mCO2, 4)} g CO<sub>2</sub> and ${sig(mH2O, 4)} g H<sub>2</sub>O. What is the empirical formula of the compound?`,
    CF(E),
    empWrong(empOf(f)).map(CF),
    [
      `n(C) = n(CO₂) = ${sig(mCO2, 4)}/44.01 = ${sig(mCO2 / 44.01, 4)} mol.`,
      `n(H) = 2·n(H₂O) = 2·${sig(mH2O, 4)}/18.02 = ${sig((2 * mH2O) / 18.016, 4)} mol.`,
      hasO
        ? `Mass of O = ${m} − (C mass + H mass) = ${sig(m - (mCO2 / 44.01) * 12.01 - ((2 * mH2O) / 18.016) * 1.008, 3)} g, so n(O) = ${sig((m - (mCO2 / 44.01) * 12.01 - ((2 * mH2O) / 18.016) * 1.008) / 16, 3)} mol.`
        : 'Only C and H, so no oxygen to find.',
      `Divide by the smallest and round: ${CF(E)}.`
    ],
    'Every C ends up in CO₂ and every H in H₂O. Any oxygen in the sample is found by mass difference.'
  );
}

const ACIDS = [
    ['HCl', 1],
    ['HNO3', 1],
    ['H2SO4', 2]
  ],
  BASES = [
    ['NaOH', 1],
    ['KOH', 1],
    ['Ca(OH)2', 2],
    ['Ba(OH)2', 2]
  ];
const PPT = [
  // [reagent A, A coefficient, reagent B, B coefficient, solid, solid coefficient]
  ['AgNO3', 1, 'NaCl', 1, 'AgCl', 1],
  ['BaCl2', 1, 'Na2SO4', 1, 'BaSO4', 1],
  ['Pb(NO3)2', 1, 'KI', 2, 'PbI2', 1],
  ['CaCl2', 1, 'Na2CO3', 1, 'CaCO3', 1],
  ['AgNO3', 2, 'Na2CO3', 1, 'Ag2CO3', 1]
];
AM.Pb = AM.Pb || 207.2;
function gSoln() {
  const v = R(0, 4);
  if (v === 0) {
    const [a, ka] = pick(ACIDS),
      [b, kb] = pick(BASES);
    const Cb = round(R(10, 50) / 100, 2),
      Vb = pick([10, 15, 20, 25, 30, 40]),
      Ca = round(R(10, 60) / 100, 2);
    const nOH = ((Cb * Vb) / 1000) * kb,
      Va = (nOH / ka / Ca) * 1000;
    return nq(
      `What volume of ${Ca} mol L<sup>−1</sup> ${CF(a)}(aq) is needed to neutralize ${Vb} mL of ${Cb} mol L<sup>−1</sup> ${CF(b)}(aq)?`,
      Va,
      {
        s: 3,
        unit: 'mL',
        pos: true,
        wrong: [
          (Cb * Vb) / Ca,
          Va * ka * kb === Va ? Va * 2 : ((Cb * Vb) / Ca) * kb,
          (Cb * Vb) / Ca / ka,
          Va * 2,
          Va / 2
        ],
        steps: [
          `n(OH⁻) = ${Cb} × ${Vb / 1000} L × ${kb} = ${sig(nOH, 3)} mol.`,
          `Each ${CF(a)} gives ${ka} H⁺, so n(${CF(a)}) = ${sig(nOH / ka, 3)} mol.`,
          `V = n/c = ${sig(nOH / ka, 3)}/${Ca} = ${sig(Va / 1000, 3)} L = ${sig(Va, 3)} mL.`
        ],
        hint: 'Match moles of H⁺ to moles of OH⁻. Count the H⁺ per acid and OH⁻ per base.'
      }
    );
  }
  if (v === 1) {
    const C1 = pick([1.0, 2.0, 6.0, 12.0, 3.0]),
      C2 = round(R(5, 50) / 100, 2),
      V2 = pick([100, 250, 500, 1000]);
    const V1 = (C2 * V2) / C1;
    return nq(
      `What volume of ${C1.toFixed(1)} mol L<sup>−1</sup> stock solution is needed to make ${V2} mL of ${C2} mol L<sup>−1</sup> solution?`,
      V1,
      {
        s: 3,
        unit: 'mL',
        pos: true,
        wrong: [(C1 * V2) / C2, C2 * V2, V2 - V1, (C1 * C2 * V2) / 100],
        steps: [
          `Moles are the same before and after dilution: C₁V₁ = C₂V₂.`,
          `V₁ = ${C2} × ${V2}/${C1} = ${sig(V1, 3)} mL.`
        ],
        hint: 'C₁V₁ = C₂V₂.'
      }
    );
  }
  if (v === 2) {
    const salt = pick([
      ['CaCl2', 'Cl⁻', 2],
      ['AlCl3', 'Cl⁻', 3],
      ['Na2SO4', 'Na⁺', 2],
      ['MgCl2', 'Cl⁻', 2],
      ['K3PO4', 'K⁺', 3],
      ['NaCl', 'Cl⁻', 1]
    ]);
    AM.Al = AM.Al || 26.98;
    const m = round(R(10, 90) / 10, 1),
      V = pick([100, 250, 500]);
    const M = MM(salt[0]),
      c = (m / M / (V / 1000)) * salt[2];
    return nq(
      `${m} g of ${CF(salt[0])} is dissolved in water to make ${V} mL of solution. What is the concentration of ${salt[1]}?`,
      c,
      {
        s: 3,
        unit: 'mol L<sup>−1</sup>',
        pos: true,
        wrong: [c / salt[2], m / M / V, (c * 1000) / V, c * 2],
        steps: [
          `n(${CF(salt[0])}) = ${m}/${sig(M, 5)} = ${sig(m / M, 3)} mol.`,
          `Each formula unit gives ${salt[2]} ${salt[1]}: n = ${sig((m / M) * salt[2], 3)} mol.`,
          `c = n/V = ${sig((m / M) * salt[2], 3)}/${V / 1000} L = ${sig(c, 3)} mol L⁻¹.`
        ],
        hint: 'Find moles of the salt, multiply by ions per formula unit, divide by litres.'
      }
    );
  }
  if (v === 3) {
    // Pairs whose chloride content per gram differs enough to fix the answer (NaCl / CaCl₂ differ by only 5 %, so a
    // rounded AgCl mass left the percentage undetermined). The AgCl mass is shown to 4 significant figures and the
    // answer is worked out from the numbers as printed, so it matches what a student gets from the prompt.
    const [s1, s2, k2] = pick([
      ['KCl', 'MgCl2', 2],
      ['KCl', 'CaCl2', 2],
      ['NaCl', 'MgCl2', 2],
      ['KCl', 'BaCl2', 2],
      ['NaCl', 'AlCl3', 3]
    ]);
    AM.Al = AM.Al || 26.98;
    const M1 = MM(s1),
      M2 = MM(s2),
      mS = (R(150, 300) / 100).toFixed(2),
      m = +mS,
      f0 = R(20, 85) / 100,
      mpS = sig(((m * f0) / M1 + (k2 * m * (1 - f0)) / M2) * MM('AgCl'), 4),
      mp = +String(mpS).replace('−', '-'),
      x = (mp / MM('AgCl') - (k2 * m) / M2) / (1 / M1 - k2 / M2),
      f = x / m;
    return nq(
      `A ${mS} g sample of a mixture of ${CF(s1)} and ${CF(s2)} reacts completely with excess AgNO<sub>3</sub>(aq). The AgCl that forms has a mass of ${mpS} g. What is the percent by mass of ${CF(s1)} in the mixture?`,
      f * 100,
      {
        s: 2,
        unit: '%',
        pos: true,
        wrong: [100 - f * 100, f * 100 + 15, f * 100 - 15, (f * 100) / 2, Math.min(99, f * 150)],
        steps: [
          `Let x = mass of ${CF(s1)}. Then ${CF(s2)} has mass ${mS} − x.`,
          `n(Cl⁻) = x/${sig(M1, 4)} + ${k2}(${m} − x)/${sig(M2, 4)}, and this equals n(AgCl) = ${mpS}/143.32 = ${sig(mp / 143.32, 4)} mol.`,
          `Solving gives x = ${sig(x, 3)} g, which is ${sig(f * 100, 2)}% of the sample.`
        ],
        hint: 'Every chloride ends up in AgCl. Write moles of Cl⁻ in terms of one unknown mass.'
      }
    );
  }
  const [A, ka, B, kb, S, ks] = pick(PPT);
  const cA = round(R(10, 50) / 100, 2),
    VA = pick([20, 25, 40, 50, 75]),
    cB = round(R(10, 50) / 100, 2),
    VB = pick([20, 25, 40, 50, 75]);
  const nA = (cA * VA) / 1000,
    nB = (cB * VB) / 1000,
    ext = Math.min(nA / ka, nB / kb),
    mS = ext * ks * MM(S),
    lim = nA / ka < nB / kb ? A : B;
  return nq(
    `${VA} mL of ${cA} mol L<sup>−1</sup> ${CF(A)}(aq) is mixed with ${VB} mL of ${cB} mol L<sup>−1</sup> ${CF(B)}(aq). What mass of ${CF(S)}(s) can form?`,
    mS,
    {
      s: 3,
      unit: 'g',
      pos: true,
      wrong: [Math.max(nA / ka, nB / kb) * ks * MM(S), nA * MM(S), nB * MM(S), (nA + nB) * MM(S)],
      steps: [
        `n(${CF(A)}) = ${sig(nA, 3)} mol, n(${CF(B)}) = ${sig(nB, 3)} mol.`,
        `The equation uses ${ka} ${CF(A)} : ${kb} ${CF(B)}. Dividing each by its coefficient, ${CF(lim)} runs out first.`,
        `n(${CF(S)}) = ${sig(ext * ks, 3)} mol, so mass = ${sig(ext * ks, 3)} × ${sig(MM(S), 5)} = ${sig(mS, 3)} g.`
      ],
      hint: 'This is a limiting reagent problem with moles from c × V.'
    }
  );
}

// ---- Module 3 extras ----
function occOf(Z, q) {
  return q > 0 ? ionCfg(Z, q) : cfgOf(Z - q);
}
const nm = (Z, q = 0) => SYM[Z] + chg(q);
function unp(Z, q) {
  return unpaired(occOf(Z, q));
}
function gConfigX() {
  const v = R(0, 4);
  if (v === 0) {
    const Z = R(11, 36),
      occ = cfgOf(Z),
      k = pick([1, 2, 3, 3, 4].filter(n => n <= (Z > 18 ? 4 : 3)));
    const cnt = Object.keys(occ)
      .filter(o => +o[0] === k)
      .reduce((a, o) => a + occ[o], 0);
    return nq(`In a ground-state ${SYM[Z]} atom, how many electrons have n = ${k}?`, cnt, {
      int: true,
      nonneg: true,
      wrong: [2 * k * k, k * k, Z - cnt],
      steps: [`${SYM[Z]}: ${cfgStr(occ, 0)}.`, `Add up the electrons in shells with n = ${k}: ${cnt}.`],
      hint: 'Write the full configuration (no noble-gas core) and add the electrons with that n.'
    });
  }
  if (v === 1) {
    let Z, occ;
    do {
      Z = R(5, 36);
      occ = cfgOf(Z);
    } while (
      Object.keys(occ).some(o => {
        const cap = CAP[o[1]];
        return occ[o] > 0 && occ[o] !== cap && occ[o] !== cap / 2;
      })
    );
    const ml0 = Object.keys(occ).reduce(
      (a, o) => a + (o[1] === 's' ? occ[o] : occ[o] === CAP[o[1]] ? 2 : occ[o] > 0 ? 1 : 0),
      0
    );
    return nq(`In a ground-state ${SYM[Z]} atom, how many electrons have m<sub>ℓ</sub> = 0?`, ml0, {
      int: true,
      nonneg: true,
      wrong: [
        Object.keys(occ)
          .filter(o => o[1] === 's')
          .reduce((a, o) => a + occ[o], 0),
        Math.round(Z / 3),
        Z - ml0
      ],
      steps: [
        `${SYM[Z]}: ${cfgStr(occ, 0)}.`,
        `Each subshell has exactly one orbital with m<sub>ℓ</sub> = 0. A full subshell puts 2 electrons there; a half-filled one puts 1 (Hund's rule).`,
        `Total: ${ml0}.`
      ],
      hint: 'Every s, p and d subshell has one m_ℓ = 0 orbital. Count how many electrons sit in each of those orbitals.'
    });
  }
  if (v === 2) {
    const POOL = [
      [3, 0],
      [4, 0],
      [5, 0],
      [6, 0],
      [7, 0],
      [8, 0],
      [10, 0],
      [11, 0],
      [12, 0],
      [15, 0],
      [16, 0],
      [18, 0],
      [20, 0],
      [22, 0],
      [22, 2],
      [22, 4],
      [25, 2],
      [26, 2],
      [26, 3],
      [29, 1],
      [29, 2],
      [30, 0],
      [30, 2],
      [11, 1],
      [12, 2],
      [13, 3],
      [9, -1],
      [8, -2],
      [7, -3],
      [16, -2],
      [17, -1],
      [6, -2],
      [3, -1],
      [21, 3],
      [24, 0],
      [27, 2],
      [28, 2],
      [23, 3]
    ];
    const dia = POOL.filter(([Z, q]) => unp(Z, q) === 0),
      para = POOL.filter(([Z, q]) => unp(Z, q) > 0);
    const askDia = Math.random() < 0.6;
    const right = pick(askDia ? dia : para),
      wrong = shuffle(askDia ? para : dia).slice(0, 6);
    return mc(
      `Which one of the following is <b>${askDia ? 'diamagnetic' : 'paramagnetic'}</b> in its ground state?`,
      nm(...right),
      wrong.map(s => nm(...s)),
      [
        `${nm(...right)}: ${cfgStr(occOf(...right), right[0] - right[1])}, ${unp(...right)} unpaired electron${unp(...right) === 1 ? '' : 's'}.`,
        ...wrong.slice(0, 3).map(s => `${nm(...s)}: ${unp(...s)} unpaired.`),
        'Diamagnetic means every electron is paired. For cations, remove electrons from the highest n first (4s before 3d).'
      ],
      "Write each configuration, then count unpaired electrons with Hund's rule."
    );
  }
  if (v === 3) {
    const [Z, q] = pick([
      [22, 2],
      [23, 3],
      [23, 2],
      [24, 3],
      [25, 2],
      [26, 2],
      [26, 3],
      [27, 2],
      [28, 2],
      [29, 1],
      [29, 2],
      [30, 2],
      [21, 3],
      [25, 4]
    ]);
    const right = cfgStr(ionCfg(Z, q), Z - q);
    const n0 = cfgOf(Z);
    const w1 = { ...n0 };
    let r = q;
    for (const o of ['3d', '4s'])
      while (r > 0 && w1[o] > 0) {
        w1[o]--;
        r--;
      }
    const d = n0['3d'] || 0;
    const wr = [
      cfgStr(w1, Z - q),
      cfgStr(n0, Z),
      `[Ar] 4s<sup>2</sup> 3d<sup>${Math.max(0, d - q)}</sup>`.replace(' 3d<sup>0</sup>', ''),
      right.replace('3d', '4d'),
      `[Ar] 3d<sup>${Math.max(1, d + (n0['4s'] || 0) - q + 1)}</sup>`
    ];
    return mc(
      `What is the ground-state electron configuration of ${nm(Z, q)}?`,
      right,
      wr.filter(w => w !== right),
      [
        `${SYM[Z]}: ${cfgStr(n0, Z)}.`,
        `Transition metals lose their 4s electrons before 3d. Removing ${q} electron${q > 1 ? 's' : ''}: ${right}.`
      ],
      'Fill as for the neutral atom, then remove electrons from the highest n first.'
    );
  }
  const T = ['NaF', 'MgO', 'KCl', 'CaS', 'Na2O', 'MgF2', 'K2S', 'CaCl2', 'AlF3', 'LiH'],
    F = ['NaCl', 'KBr', 'Li2O', 'MgS', 'CaO', 'KF', 'NaBr', 'LiCl', 'MgCl2', 'CaF2', 'K2O', 'Na2S'];
  const t = pick(T);
  return mc(
    'In which ionic compound do the cation and the anion have the same ground-state electron configuration?',
    CF(t),
    shuffle(F).slice(0, 5).map(CF),
    [
      `${CF(t)}: both ions have the configuration of the same noble gas.`,
      'Cations lose electrons down to the previous noble gas; anions gain electrons up to the next one. Pick the pair that lands on the same noble gas.'
    ],
    'Find the noble gas each ion matches.'
  );
}

// ---- Module 2 extras ----
const EMS = [
  'gamma rays',
  'X-rays',
  'UV radiation',
  'violet light',
  'blue light',
  'green light',
  'red light',
  'infrared radiation',
  'microwaves',
  'radio waves'
];
function gLightX() {
  const v = R(0, 3);
  if (v === 0) {
    const W = R(25, 75) / 10;
    const lam = ((hP * cL) / (W * 1e-19)) * 1e9;
    return nq(
      `The minimum energy needed to eject an electron from a metal surface is ${W.toFixed(2)} × 10<sup>−19</sup> J. What is the longest wavelength of light that can eject electrons?`,
      lam,
      {
        s: 3,
        unit: 'nm',
        pos: true,
        wrong: [lam / 2, lam * 1.5, ((W * 1e-19) / hP) * 1e-9, (lam * 1e-3 * 1000) / 2.998],
        steps: [
          `At the threshold, the photon energy equals the minimum energy: hc/λ = Φ.`,
          `λ = hc/Φ = (6.626 × 10⁻³⁴)(2.998 × 10⁸)/(${W.toFixed(2)} × 10⁻¹⁹) = ${sig(lam * 1e-9, 3)} m = ${sig(lam, 3)} nm.`
        ],
        hint: 'Longest wavelength = lowest photon energy that still works, so E_photon = Φ.'
      }
    );
  }
  if (v === 1) {
    const W = R(25, 50) / 10,
      lam = R(150, 380);
    const E = (hP * cL) / (lam * 1e-9),
      K = E - W * 1e-19;
    return nq(
      `Light of wavelength ${lam} nm shines on a metal whose minimum energy for electron emission is ${W.toFixed(2)} × 10<sup>−19</sup> J. What is the maximum kinetic energy of an ejected electron?`,
      K,
      {
        s: 3,
        unit: 'J',
        pos: true,
        wrong: [E, E + W * 1e-19, W * 1e-19, K * 2],
        steps: [
          `Photon energy: E = hc/λ = ${sig(E, 3)} J.`,
          `KE<sub>max</sub> = E − Φ = ${sig(E, 3)} − ${W.toFixed(2)} × 10⁻¹⁹ = ${sig(K, 3)} J.`
        ],
        hint: 'Energy in = energy to escape + kinetic energy left over.'
      }
    );
  }
  if (v === 2) {
    const ni = R(3, 7),
      nf = R(1, ni - 1);
    const dE = RH * (1 / nf ** 2 - 1 / ni ** 2),
      lam = ((hP * cL) / dE) * 1e9;
    return nq(
      `An electron in a hydrogen atom starts in n = ${ni} and emits a photon of wavelength ${sig(lam, 4)} nm. What is n after the transition?`,
      nf,
      {
        int: true,
        pos: true,
        wrong: [1, 2, 3, 4, 5, 6].filter(x => x !== nf && x !== ni),
        steps: [
          `ΔE = hc/λ = ${sig(dE, 4)} J.`,
          `ΔE = R<sub>H</sub>(1/n<sub>f</sub>² − 1/${ni}²), so 1/n<sub>f</sub>² = ${sig(dE / RH, 4)} + ${sig(1 / ni ** 2, 4)} = ${sig(1 / nf ** 2, 4)}.`,
          `n<sub>f</sub> = ${nf}.`
        ],
        hint: 'Emission: the electron drops to a lower n. Solve R_H(1/n_f² − 1/n_i²) = hc/λ.'
      }
    );
  }
  const set = shuffle(EMS.map((e, i) => [e, i]))
    .slice(0, 5)
    .sort((a, b) => a[1] - b[1]);
  const ask = pick([
    ['shortest wavelength', 0],
    ['highest frequency', 0],
    ['highest energy per photon', 0],
    ['longest wavelength', 1],
    ['lowest energy per photon', 1]
  ]);
  const right = ask[1] ? set[set.length - 1][0] : set[0][0];
  return mc(
    `Which of the following has the <b>${ask[0]}</b>?`,
    right,
    set.map(s => s[0]).filter(s => s !== right),
    [
      `Order from short to long wavelength: ${set.map(s => s[0]).join(' &lt; ')}.`,
      'Shorter wavelength means higher frequency and higher photon energy (E = hc/λ).'
    ],
    'Gamma, X-ray, UV, visible (violet to red), IR, microwave, radio: wavelength increases along this list.'
  );
}
function gNodesX() {
  const ORB = [
    [1, 0],
    [2, 0],
    [2, 1],
    [3, 0],
    [3, 1],
    [3, 2],
    [4, 0],
    [4, 1],
    [4, 2],
    [4, 3],
    [5, 0],
    [5, 1],
    [5, 2]
  ];
  const L = 'spdf';
  if (Math.random() < 0.5) {
    const target = pick([1, 2, 3, 4]);
    const right = pick(ORB.filter(([n, l]) => n - l === target));
    const wrong = shuffle(ORB.filter(([n, l]) => n - l !== target));
    return mc(
      `A graph of the radial probability distribution r²R² for a hydrogen orbital has <b>${target}</b> maxim${target === 1 ? 'um' : 'a'}. Which orbital could it be?`,
      `${right[0]}${L[right[1]]}`,
      wrong.map(([n, l]) => `${n}${L[l]}`),
      [`The number of maxima is (radial nodes) + 1 = n − ℓ.`, `${right[0]}${L[right[1]]}: n − ℓ = ${target}.`],
      'Count radial nodes: n − ℓ − 1. The radial probability has one more peak than that.'
    );
  }
  const [n, l] = pick(ORB.filter(([n, l]) => l > 0 || n > 1));
  const r = n - l - 1;
  return mc(
    `How many radial and angular nodes does a hydrogen-like ${n}${L[l]} orbital have?`,
    `${r} radial, ${l} angular`,
    [
      `${r + 1} radial, ${l} angular`,
      `${l} radial, ${r} angular`,
      `${n - 1} radial, 0 angular`,
      `${r} radial, ${l + 1} angular`,
      `${Math.max(0, r - 1)} radial, ${l} angular`
    ],
    [`Radial nodes = n − ℓ − 1 = ${r}. Angular nodes = ℓ = ${l}.`, `Total = n − 1 = ${n - 1}.`],
    'Radial = n − ℓ − 1, angular = ℓ.'
  );
}

// ---- Module 4 extras ----
const ENX = { ...EN, H: 2.2, Si: 1.9, Br: 2.96, I: 2.66 };
const IRAD = {
  Li: [1, 76],
  Na: [1, 102],
  K: [1, 138],
  Cs: [1, 167],
  Mg: [2, 72],
  Ca: [2, 100],
  Ba: [2, 135],
  Sr: [2, 118],
  F: [-1, 133],
  Cl: [-1, 181],
  Br: [-1, 196],
  I: [-1, 220],
  O: [-2, 140],
  S: [-2, 184]
};
const ION = (a, b) => {
  const [q1, r1] = IRAD[a],
    [q2, r2] = IRAD[b];
  return Math.abs(q1 * q2) / (r1 + r2);
};
const saltName = (a, b) => {
  const q1 = IRAD[a][0],
    q2 = -IRAD[b][0];
  const g = gcd(q1, q2);
  const na = q2 / g,
    nb = q1 / g;
  return CF(a + (na > 1 ? na : '') + b + (nb > 1 ? nb : ''));
};
function bondStmt() {
  const v = R(0, 2);
  if (v === 0) {
    const X = ['F', 'Cl', 'Br', 'I'];
    let a, b;
    do {
      a = pick(X);
      b = pick(X);
    } while (a === b);
    const t = X.indexOf(a) > X.indexOf(b);
    return {
      text: `The C–${a} bond is longer than the C–${b} bond.`,
      true: t,
      why: t ? `${a} is larger than ${b}.` : `${a} is smaller than ${b}, so its bond is shorter.`
    };
  }
  if (v === 1) {
    const [p, BO] = pick([
      ['C–N', [1, 2, 3]],
      ['C–O', [1, 2, 3]],
      ['N–N', [1, 2, 3]],
      ['C–C', [1, 2, 3]]
    ]);
    const sym = ['', '–', '=', '≡'];
    let i, j;
    do {
      i = pick(BO);
      j = pick(BO);
    } while (i === j);
    const at = p.split('–');
    const s1 = at[0] + sym[i] + at[1],
      s2 = at[0] + sym[j] + at[1];
    const kind = pick(['stronger', 'shorter']);
    return {
      text: `The ${s1} bond is ${kind} than the ${s2} bond.`,
      true: i > j,
      why: 'Higher bond order (more shared pairs) makes a bond shorter and stronger.'
    };
  }
  const cats = Object.keys(IRAD).filter(k => IRAD[k][0] > 0),
    ans = Object.keys(IRAD).filter(k => IRAD[k][0] < 0);
  let a, b, c, d;
  do {
    a = pick(cats);
    b = pick(ans);
    c = pick(cats);
    d = pick(ans);
  } while (a + b === c + d || Math.abs(ION(a, b) - ION(c, d)) < 0.0006);
  const t = ION(a, b) > ION(c, d);
  return {
    text: `The ionic bond in ${saltName(a, b)} is stronger than in ${saltName(c, d)}.`,
    true: t,
    why: `Ionic attraction grows with the ion charges and shrinks with distance (q₁q₂/r). ${t ? 'This holds' : 'The reverse holds'} here.`
  };
}
const COV = [
    'CO',
    'HOCN',
    'O3',
    'SO3',
    'CH4',
    'H2O2',
    'NF3',
    'PCl3',
    'CS2',
    'N2O',
    'HCN',
    'C2H6',
    'SF4',
    'ICl3',
    'P4O10',
    'XeF4',
    'BF3',
    'SiCl4',
    'N2H4',
    'CH3OH'
  ],
  IONIC = ['MgCl2', 'KBr', 'NH4NO3', 'K2O', 'NaOH', 'CaCO3', 'LiH', 'Na2SO4', 'NH4Cl', 'KNO3', 'CaF2', 'NaHCO3'];
const VSX = [
  ['SeF4', 'seesaw', 1],
  ['SF4', 'seesaw', 1],
  ['TeCl4', 'seesaw', 1],
  ['ClF3', 'T-shaped', 1],
  ['BrF3', 'T-shaped', 1],
  ['XeF2', 'linear', 0],
  ['I3', 'linear', null, -1],
  ['XeF4', 'square planar', 0],
  ['ICl4', 'square planar', null, -1],
  ['BrF5', 'square pyramidal', 1],
  ['IF5', 'square pyramidal', 1],
  ['SO3', 'trigonal planar', 0],
  ['NO3', 'trigonal planar', null, -1],
  ['O3', 'bent', 1],
  ['NO2', 'bent', null, -1],
  ['SO2', 'bent', 1],
  ['NO2', 'linear', null, 1],
  ['CO2', 'linear', 0],
  ['HCN', 'linear', 1],
  ['PCl5', 'trigonal bipyramidal', 0],
  ['SF6', 'octahedral', 0],
  ['NH3', 'trigonal pyramidal', 1],
  ['ClO3', 'trigonal pyramidal', null, -1],
  ['XeO3', 'trigonal pyramidal', 1],
  ['PF3', 'trigonal pyramidal', 1],
  ['H2O', 'bent', 1],
  ['CH4', 'tetrahedral', 0],
  ['CF4', 'tetrahedral', 0],
  ['CH2Cl2', 'tetrahedral', 1],
  ['CHCl3', 'tetrahedral', 1],
  ['ClO4', 'tetrahedral', null, -1],
  ['BF3', 'trigonal planar', 0],
  ['PF5', 'trigonal bipyramidal', 0],
  ['H2S', 'bent', 1],
  ['CCl4', 'tetrahedral', 0]
];
const vsN = s => sp(s[0], s[3] || 0);
const EXP = ['XeF4', 'SF4', 'PCl5', 'ClF3', 'SF6', 'XeF2', 'BrF5', 'IF5', 'SeF4', 'PF5'],
  NOEXP = ['NH4|1', 'NO2|-1', 'NO2|1', 'CO3|-2', 'BF4|-1', 'CH4', 'H2O', 'NF3', 'CO2', 'HCN', 'BF3'];
function gBondX() {
  const v = R(0, 4);
  if (v === 0) {
    const pivot = pick(['H', 'C']);
    const others =
      pivot === 'H' ? ['C', 'N', 'O', 'P', 'S', 'F', 'Cl', 'Br', 'Si'] : ['H', 'N', 'O', 'F', 'Cl', 'S', 'Br', 'I'];
    let set;
    do {
      set = shuffle(others).slice(0, 5);
    } while (new Set(set.map(x => Math.abs(ENX[x] - ENX[pivot]).toFixed(2))).size < 5);
    const most = Math.random() < 0.7;
    const d = x => Math.abs(ENX[x] - ENX[pivot]);
    const best = set.reduce((a, b) => ((most ? d(b) > d(a) : d(b) < d(a)) ? b : a));
    return mc(
      `Using electronegativities, which covalent bond is the <b>${most ? 'most' : 'least'} polar</b>?`,
      `${pivot}–${best}`,
      set.filter(x => x !== best).map(x => `${pivot}–${x}`),
      [
        `|ΔEN|: ${set.map(x => `${pivot}–${x} ${d(x).toFixed(2)}`).join(', ')}.`,
        `The ${most ? 'largest' : 'smallest'} difference is ${pivot}–${best}.`
      ],
      'Polarity follows the electronegativity difference. EN rises toward F (top right).'
    );
  }
  if (v === 1) {
    const st = [];
    let g = 0;
    while (st.length < 5 && g++ < 60) {
      const s = bondStmt();
      if (!st.some(x => x.text === s.text)) st.push(s);
    }
    return selAll('Which of the following statements about bonds are true?', st, 'Select all that apply.');
  }
  if (v === 2) {
    const right = shuffle(COV).slice(0, 3).map(CF).join(', ');
    const wrong = [];
    for (let i = 0; i < 5; i++) {
      const s = shuffle(COV)
        .slice(0, 2)
        .concat([pick(IONIC)]);
      wrong.push(shuffle(s).map(CF).join(', '));
    }
    return mc(
      'Which set contains only covalent molecules (no ionic bonding at all)?',
      right,
      wrong,
      [
        `${right}: every compound is made only of nonmetals with no polyatomic ions held ionically.`,
        'A metal cation (Mg²⁺, K⁺, Na⁺, Ca²⁺, Li⁺) or the NH₄⁺ ion means ionic bonding, even if the anion has covalent bonds inside it.'
      ],
      'Look for metals and ammonium salts. Either one means the compound is ionic.'
    );
  }
  if (v === 3) {
    const r = pick(EXP);
    const w = shuffle(NOEXP)
      .slice(0, 4)
      .map(s => {
        const [f, q] = s.split('|');
        return sp(f, +q || 0);
      });
    return mc(
      'In which species does the central atom have an <b>expanded octet</b>?',
      CF(r),
      w,
      [
        `${CF(r)}: the central atom has more than four electron domains (more than 8 electrons around it), which needs period 3 or below.`,
        'Second-period atoms (C, N, O, B) can never exceed an octet.'
      ],
      'Count bonds and lone pairs on the central atom. More than 8 electrons means an expanded octet.'
    );
  }
  const kind = R(0, 2);
  if (kind === 0) {
    const s = pick(VSX);
    const opts = uniq([s[1], ...shuffle(SHAPES.filter(x => x !== s[1]))]).slice(0, 7);
    return mc(
      `According to VSEPR theory, what is the molecular geometry of ${vsN(s)}?`,
      s[1],
      opts.slice(1),
      [
        `Count electron domains on the central atom, then name the shape from the atom positions only (lone pairs are invisible in the shape).`,
        `${vsN(s)} is ${s[1]}.`
      ],
      'Domains → electron geometry; then remove lone pairs to get the molecular shape.'
    );
  }
  if (kind === 1) {
    const shape = pick([
      'linear',
      'bent',
      'trigonal pyramidal',
      'square planar',
      'seesaw',
      'T-shaped',
      'trigonal planar'
    ]);
    const r = pick(VSX.filter(s => s[1] === shape));
    const w = shuffle(VSX.filter(s => s[1] !== shape)).slice(0, 5);
    return mc(
      `Which of the following has a <b>${shape}</b> molecular geometry?`,
      vsN(r),
      w.map(vsN),
      [`${vsN(r)} is ${shape}.`, ...w.slice(0, 3).map(s => `${vsN(s)} is ${s[1]}.`)],
      'Work out each shape. Lone pairs on the central atom change the shape but not the electron geometry.'
    );
  }
  const neutral = VSX.filter(s => s[2] !== null);
  const pol = Math.random() < 0.5;
  const r = pick(neutral.filter(s => !!s[2] === pol));
  const w = shuffle(neutral.filter(s => !!s[2] !== pol)).slice(0, 5);
  return mc(
    `Which one of the following molecules is <b>${pol ? 'polar (has a permanent dipole moment)' : 'nonpolar'}</b>?`,
    CF(r[0]),
    w.map(s => CF(s[0])),
    [
      `${CF(r[0])} is ${r[1]}, ${pol ? 'and its bond dipoles do not cancel' : 'and its bond dipoles cancel by symmetry'}.`,
      ...w.slice(0, 3).map(s => `${CF(s[0])}: ${s[1]}, ${s[2] ? 'polar' : 'nonpolar'}.`)
    ],
    'Polar bonds plus an unsymmetrical shape gives a permanent dipole.'
  );
}

// ---- Module 5: MO bond orders ----
const VAL = { B: 3, C: 4, N: 5, O: 6, F: 7 };
function moFill(el, q) {
  const mixed = 'BCN'.includes(el);
  const L = mixed
    ? [
        ['σ2s', 1, 1],
        ['σ*2s', 1, 0],
        ['π2p', 2, 1],
        ['σ2p', 1, 1],
        ['π*2p', 2, 0],
        ['σ*2p', 1, 0]
      ]
    : [
        ['σ2s', 1, 1],
        ['σ*2s', 1, 0],
        ['σ2p', 1, 1],
        ['π2p', 2, 1],
        ['π*2p', 2, 0],
        ['σ*2p', 1, 0]
      ];
  let e = 2 * VAL[el] - q,
    b = 0,
    a = 0,
    u = 0;
  const cfg = [];
  for (const [n, orb, bond] of L) {
    if (e <= 0) break;
    const k = Math.min(e, 2 * orb);
    e -= k;
    if (bond) b += k;
    else a += k;
    u += orb === 1 ? (k === 1 ? 1 : 0) : k <= 2 ? k : 4 - k;
    cfg.push(`(${n})<sup>${k}</sup>`);
  }
  return { bo: (b - a) / 2, unp: u, cfg: cfg.join(''), b, a };
}
const moN = (el, q) => sp(el + '2', q);
function gMOX() {
  const v = R(0, 3);
  const els = Object.keys(VAL);
  if (v === 0) {
    const el = pick(['B', 'C', 'N', 'O', 'F']);
    const qs = shuffle([-1, 0, 1].concat(el === 'O' || el === 'N' ? [2, -2] : [])).slice(0, 3);
    const sp3 = qs.map(q => [q, moFill(el, q).bo]);
    if (new Set(sp3.map(s => s[1])).size < 3) return gMOX();
    const up = sp3.slice().sort((a, b) => a[1] - b[1]);
    const str = a => a.map(s => moN(el, s[0])).join(' &lt; ');
    const right = str(up);
    const perms = [
      [0, 2, 1],
      [1, 0, 2],
      [2, 1, 0],
      [1, 2, 0],
      [2, 0, 1]
    ].map(p => str(p.map(i => up[i])));
    return mc(
      `Arrange ${sp3.map(s => moN(el, s[0])).join(', ')} from <b>lowest to highest</b> bond order.`,
      right,
      perms,
      [
        ...up.map(s => `${moN(el, s[0])}: ${moFill(el, s[0]).cfg}, bond order ${s[1]}.`),
        'Bond order = ½(bonding − antibonding). Adding an electron to a bonding MO raises it; to an antibonding MO lowers it.'
      ],
      'Fill the valence MOs for each species. Remember which diagram (B₂–N₂ or O₂–F₂) the element uses.'
    );
  }
  if (v === 1) {
    const all = [];
    for (const el of els) for (const q of [-1, 0, 1]) all.push([el, q, moFill(el, q)]);
    const para = Math.random() < 0.5;
    const r = pick(all.filter(s => s[2].unp > 0 === para));
    const w = shuffle(all.filter(s => s[2].unp > 0 !== para)).slice(0, 5);
    return mc(
      `According to MO theory, which species is <b>${para ? 'paramagnetic' : 'diamagnetic'}</b>?`,
      moN(r[0], r[1]),
      w.map(s => moN(s[0], s[1])),
      [
        `${moN(r[0], r[1])}: ${r[2].cfg}, ${r[2].unp} unpaired.`,
        ...w.slice(0, 3).map(s => `${moN(s[0], s[1])}: ${s[2].unp} unpaired.`)
      ],
      'Fill the MOs; the two π orbitals at each level take one electron each before pairing.'
    );
  }
  if (v === 2) {
    const el = pick(els),
      q = pick([-1, 0, 1, 0]);
    const f = moFill(el, q);
    return nq(`What is the bond order of ${moN(el, q)} according to MO theory?`, f.bo, {
      fmt: x => String(x).replace('.5', '.5'),
      wrong: [f.bo + 0.5, f.bo - 0.5, f.bo + 1, f.bo - 1].filter(x => x >= 0),
      steps: [
        `Valence electrons: 2 × ${VAL[el]}${q ? ` ${q > 0 ? '−' : '+'} ${Math.abs(q)}` : ''} = ${2 * VAL[el] - q}.`,
        `${f.cfg}.`,
        `Bond order = ½(${f.b} − ${f.a}) = ${f.bo}.`
      ],
      hint: 'Bond order = ½(bonding electrons − antibonding electrons).'
    });
  }
  const el = pick(['N', 'O', 'C']);
  const qs = [-1, 0, 1];
  const bos = qs.map(q => moFill(el, q).bo);
  if (new Set(bos).size < 3) return gMOX();
  const iMin = bos.indexOf(Math.min(...bos));
  return mc(
    `Which has the <b>longest</b> bond: ${qs.map(q => moN(el, q)).join(', ')}?`,
    moN(el, qs[iMin]),
    qs
      .filter((_, i) => i !== iMin)
      .map(q => moN(el, q))
      .concat(['They all have the same bond length.']),
    [...qs.map((q, i) => `${moN(el, q)}: bond order ${bos[i]}.`), 'Lower bond order means a longer, weaker bond.'],
    'Compare bond orders.'
  );
}

// ---- Module 6 extras ----
const GRX = [
  // [equation html, {species: [coef, isGas]}]
  [
    '2 C<sub>8</sub>H<sub>18</sub>(l) + 25 O<sub>2</sub>(g) → 16 CO<sub>2</sub>(g) + 18 H<sub>2</sub>O(g)',
    { 'O₂': 25, 'CO₂': 16, 'H₂O': 18 }
  ],
  [
    'C<sub>3</sub>H<sub>8</sub>(g) + 5 O<sub>2</sub>(g) → 3 CO<sub>2</sub>(g) + 4 H<sub>2</sub>O(g)',
    { 'C₃H₈': 1, 'O₂': 5, 'CO₂': 3, 'H₂O': 4 }
  ],
  [
    '2 C<sub>2</sub>H<sub>6</sub>(g) + 7 O<sub>2</sub>(g) → 4 CO<sub>2</sub>(g) + 6 H<sub>2</sub>O(g)',
    { 'C₂H₆': 2, 'O₂': 7, 'CO₂': 4, 'H₂O': 6 }
  ],
  ['N<sub>2</sub>(g) + 3 H<sub>2</sub>(g) → 2 NH<sub>3</sub>(g)', { 'N₂': 1, 'H₂': 3, 'NH₃': 2 }],
  ['CO(g) + 2 H<sub>2</sub>(g) → CH<sub>3</sub>OH(g)', { 'CO': 1, 'H₂': 2, 'CH₃OH': 1 }],
  [
    '4 NH<sub>3</sub>(g) + 5 O<sub>2</sub>(g) → 4 NO(g) + 6 H<sub>2</sub>O(g)',
    { 'NH₃': 4, 'O₂': 5, 'NO': 4, 'H₂O': 6 }
  ],
  ['2 CO(g) + O<sub>2</sub>(g) → 2 CO<sub>2</sub>(g)', { 'CO': 2, 'O₂': 1, 'CO₂': 2 }],
  [
    'CH<sub>4</sub>(g) + 2 O<sub>2</sub>(g) → CO<sub>2</sub>(g) + 2 H<sub>2</sub>O(g)',
    { 'CH₄': 1, 'O₂': 2, 'CO₂': 1, 'H₂O': 2 }
  ]
];
const GSOL = [
  // [equation, solid formula, solid coef, gas name, gas coef, solid is reactant]
  ['2 KClO<sub>3</sub>(s) → 2 KCl(s) + 3 O<sub>2</sub>(g)', 'KClO3', 2, 'O₂', 3, true],
  ['CaCO<sub>3</sub>(s) → CaO(s) + CO<sub>2</sub>(g)', 'CaCO3', 1, 'CO₂', 1, true],
  ['2 NaN<sub>3</sub>(s) → 2 Na(s) + 3 N<sub>2</sub>(g)', 'NaN3', 2, 'N₂', 3, true],
  ['Zn(s) + 2 HCl(aq) → ZnCl<sub>2</sub>(aq) + H<sub>2</sub>(g)', 'Zn', 1, 'H₂', 1, true],
  ['4 Al(s) + 3 O<sub>2</sub>(g) → 2 Al<sub>2</sub>O<sub>3</sub>(s)', 'Al2O3', 2, 'O₂', 3, false],
  ['Mg(s) + 2 HCl(aq) → MgCl<sub>2</sub>(aq) + H<sub>2</sub>(g)', 'Mg', 1, 'H₂', 1, true]
];
const BP = [
  ['O2', -183, 'd'],
  ['HCl', -85, 'dd'],
  ['NH3', -33, 'h'],
  ['CHCl3', 61, 'dd'],
  ['SO3', 45, 'd'],
  ['HF', 20, 'h'],
  ['HBr', -67, 'dd'],
  ['HI', -35, 'dd'],
  ['H2O', 100, 'h'],
  ['H2S', -60, 'dd'],
  ['CH4', -161, 'd'],
  ['Ar', -186, 'd'],
  ['N2', -196, 'd'],
  ['Cl2', -34, 'd'],
  ['Br2', 59, 'd'],
  ['CH3OH', 65, 'h'],
  ['C2H5OH', 78, 'h'],
  ['CH3OCH3', -24, 'dd'],
  ['CCl4', 77, 'd'],
  ['C3H8', -42, 'd'],
  ['C4H10', -1, 'd'],
  ['Ne', -246, 'd'],
  ['Kr', -153, 'd'],
  ['I2', 184, 'd'],
  ['PH3', -88, 'dd'],
  ['F2', -188, 'd']
];
const IMFN = {
  d: 'London dispersion only',
  dd: 'dipole–dipole + dispersion',
  h: 'hydrogen bonding + dipole–dipole + dispersion'
};
const IMFQ = [
  ['N(CH2CH3)3', 'dd', 'no H on N, O or F, but the molecule is polar'],
  ['CH3NH2', 'h', 'N–H bonds'],
  ['CH3OCH3', 'dd', 'polar C–O–C, but no O–H'],
  ['CH3OH', 'h', 'O–H bond'],
  ['CO2', 'd', 'linear and symmetrical'],
  ['CH2Cl2', 'dd', 'polar tetrahedral molecule'],
  ['CCl4', 'd', 'symmetrical tetrahedral'],
  ['HF', 'h', 'H–F bond'],
  ['H2S', 'dd', 'bent and polar, S is not N/O/F'],
  ['CH3CHO', 'dd', 'polar C=O, no O–H'],
  ['HCOOH', 'h', 'O–H bond'],
  ['C6H14', 'd', 'hydrocarbon'],
  ['NH3', 'h', 'N–H bonds'],
  ['SO2', 'dd', 'bent, polar'],
  ['BF3', 'd', 'trigonal planar, dipoles cancel'],
  ['CH3COCH3', 'dd', 'polar C=O, no O–H'],
  ['N2H4', 'h', 'N–H bonds'],
  ['PCl3', 'dd', 'trigonal pyramidal, polar']
];
const IMFOPT = [
  'London dispersion forces only',
  'dipole–dipole and London dispersion forces',
  'hydrogen bonding, dipole–dipole and London dispersion forces',
  'hydrogen bonding only',
  'dipole–dipole forces only'
];
const IMFMAP = { d: 0, dd: 1, h: 2 };
const REALGAS = [
  {
    q: 'Under which conditions does a real gas behave most like an ideal gas?',
    a: 'High temperature and low pressure.',
    w: [
      'Low temperature and high pressure.',
      'Low temperature and low pressure.',
      'High temperature and high pressure.',
      'Gases always behave ideally.'
    ],
    e: 'At high T, attractions matter less compared with kinetic energy; at low P, molecules are far apart so their own volume is negligible.'
  },
  {
    q: 'In the van der Waals equation, the constant b corrects for…',
    a: 'the volume occupied by the gas molecules themselves.',
    w: [
      'the strength of attractions between molecules.',
      'the average speed of the molecules.',
      'deviations caused by high temperature.',
      'the mass of the gas molecules.'
    ],
    e: 'b is the excluded volume per mole. The constant a is the one for intermolecular attractions.'
  },
  {
    q: 'At moderate pressure, the measured molar volume of a gas is a little smaller than the ideal-gas value. The best explanation is…',
    a: 'attractions between molecules pull them closer together.',
    w: [
      'the molecules themselves take up space.',
      'the molecules move faster than predicted.',
      'the gas has a lower molar mass than expected.',
      'the temperature is higher than measured.'
    ],
    e: 'Attractions reduce the effective pressure and the volume below ideal. Molecular size works the other way, making V larger, and dominates only at high pressure.'
  },
  {
    q: 'Two different gases are at the same temperature. Which quantity must be the same for both?',
    a: 'The average kinetic energy of their molecules.',
    w: [
      'Their root-mean-square speeds.',
      'Their densities.',
      'Their rates of effusion.',
      'Their molar volumes at any pressure.'
    ],
    e: 'Average KE depends only on T. Speed also depends on molar mass: lighter molecules move faster.'
  },
  {
    q: 'Which statement about an ideal gas is correct?',
    a: 'Its molecules have no attractions to each other and negligible volume.',
    w: [
      'Its average molecular speed is proportional to the Kelvin temperature.',
      'It behaves ideally when molecules are close together.',
      'Its molecules all move at the same speed.',
      'Its pressure is independent of temperature at fixed volume.'
    ],
    e: 'Speed goes as √T, not T. Ideal behaviour needs molecules far apart (low P).'
  },
  {
    q: 'At very high pressure, the measured volume of a real gas is larger than the ideal-gas prediction because…',
    a: "the molecules' own volume becomes a significant fraction of the container.",
    w: [
      'attractions between molecules become stronger.',
      'the molecules slow down.',
      'the gas starts to condense.',
      'the gas constant R changes.'
    ],
    e: 'When molecules are crowded, their size matters: the free volume is V − nb, so the real V must be larger.'
  }
];
// Gaseous species of a GRX reaction on one side of the arrow (reactants when left is true).
function grxSide(eq, c, left) {
  const side = eq.split('→')[left ? 0 : 1];
  const html = k => k.replace(/[₀-₉]+/g, d => '<sub>' + [...d].map(ch => ch.charCodeAt(0) - 0x2080).join('') + '</sub>');
  return Object.keys(c).filter(k => {
    const h = html(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(^|\\s)' + h + '\\(g\\)').test(side);
  });
}
function gGasX() {
  const v = R(0, 3);
  if (v === 0) {
    const [eq, c] = pick(GRX);
    const ks = Object.keys(c).filter(k => k !== 'C₈H₁₈');
    let a, b;
    do {
      a = pick(ks);
      b = pick(ks);
    } while (a === b);
    const r = c[b] / c[a];
    return nq(
      `${eq}<br>At constant temperature and pressure, how many litres of ${b} are involved for every litre of ${a}?`,
      r,
      {
        s: 3,
        unit: 'L',
        pos: true,
        wrong: [c[a] / c[b], r * 2, 1, r / 2],
        steps: [
          "At the same T and P, volume is proportional to moles (Avogadro's law), so volumes follow the coefficients.",
          `${c[b]} : ${c[a]} = ${sig(r, 3)} L per L.`
        ],
        hint: 'Equal volumes of gases at the same T and P contain equal numbers of moles.'
      }
    );
  }
  if (v === 1) {
    // Only reactions with two gaseous reactants; reactants and products are read from the equation itself, so a
    // product (e.g. CO₂ in the octane reaction) is never offered as an "available" gas.
    const usable = GRX.filter(g => grxSide(g[0], g[1], true).length >= 2 && grxSide(g[0], g[1], false).length >= 1);
    const [eq, c] = pick(usable);
    const reac = grxSide(eq, c, true).slice(0, 2),
      prods = grxSide(eq, c, false);
    const p = pick(prods);
    const VA = round(R(100, 400) / 10, 1),
      VB = round(R(100, 400) / 10, 1);
    const ext = Math.min(VA / c[reac[0]], VB / c[reac[1]]),
      Vp = ext * c[p];
    return nq(
      `${eq}<br>What is the maximum volume of ${p} that can form from ${VA} L of ${reac[0]} and ${VB} L of ${reac[1]}? All gases are measured at the same temperature and pressure.`,
      Vp,
      {
        s: 3,
        unit: 'L',
        pos: true,
        wrong: [
          Math.max(VA / c[reac[0]], VB / c[reac[1]]) * c[p],
          (VA * c[p]) / c[reac[0]] === Vp ? (VB * c[p]) / c[reac[1]] : (VA * c[p]) / c[reac[0]],
          ((VA + VB) * c[p]) / (c[reac[0]] + c[reac[1]])
        ],
        steps: [
          `Volumes act like moles here. Divide each by its coefficient: ${reac[0]} ${sig(VA / c[reac[0]], 3)}, ${reac[1]} ${sig(VB / c[reac[1]], 3)}.`,
          `The smaller one limits: ${sig(ext, 3)}.`,
          `${p}: ${sig(ext, 3)} × ${c[p]} = ${sig(Vp, 3)} L. The temperature and pressure don't matter as long as they are the same for all gases.`
        ],
        hint: 'Same T and P: treat litres like moles and find the limiting reagent.'
      }
    );
  }
  if (v === 2) {
    const [eq, f, cs, g, cg, isR] = pick(GSOL);
    const m = round(R(50, 300) / 10, 1),
      T = pick([0, 25, 35, 50, 100, 150]),
      P = pick([95, 100, 101, 101.3, 110, 120]);
    const n = ((m / MM(f)) * cg) / cs,
      V = (n * Rg * (T + 273.15)) / P;
    return nq(
      `${eq}<br>What volume of ${g}, measured at ${P} kPa and ${T} °C, is ${isR ? 'produced from' : 'consumed in forming'} ${m} g of ${CF(f)}?`,
      V,
      {
        s: 3,
        unit: 'L',
        pos: true,
        wrong: [
          ((m / MM(f)) * Rg * (T + 273.15)) / P,
          T ? (n * Rg * T) / P : n * 22.4 * 2,
          n * 22.4,
          (((V * cs) / cg) * cs) / cg
        ],
        steps: [
          `n(${CF(f)}) = ${m}/${sig(MM(f), 5)} = ${sig(m / MM(f), 3)} mol.`,
          `n(${g}) = ${sig(m / MM(f), 3)} × ${cg}/${cs} = ${sig(n, 3)} mol.`,
          `V = nRT/P = ${sig(n, 3)} × 8.3145 × ${round(T + 273.15, 2)}/${P} = ${sig(V, 3)} L.`
        ],
        hint: 'Mass → moles → mole ratio → V = nRT/P with T in kelvin.'
      }
    );
  }
  return xBank(REALGAS)();
}
function gIMFX() {
  if (Math.random() < 0.5) {
    const [f, ty, why] = pick(IMFQ);
    return mc(
      `Which intermolecular forces act between molecules of ${CF(f)} in the liquid?`,
      IMFOPT[IMFMAP[ty]],
      IMFOPT.filter((_, i) => i !== IMFMAP[ty]),
      [
        `${CF(f)}: ${why}. So: ${IMFOPT[IMFMAP[ty]]}.`,
        'Every molecule has dispersion forces. Polar molecules add dipole–dipole. H bonded to N, O or F adds hydrogen bonding.'
      ],
      'Ask: polar? H on N, O or F?'
    );
  }
  let set;
  do {
    set = shuffle(BP).slice(0, 5);
  } while (new Set(set.map(s => s[1])).size < 5);
  const lo = Math.random() < 0.6;
  const best = set.reduce((a, b) => ((lo ? b[1] < a[1] : b[1] > a[1]) ? b : a));
  return mc(
    `Which substance has the <b>${lo ? 'lowest' : 'highest'}</b> boiling point?`,
    CF(best[0]),
    set.filter(s => s !== best).map(s => CF(s[0])),
    [
      ...set.map(s => `${CF(s[0])}: ${IMFN[s[2]]}, bp ${s[1]} °C.`),
      'Hydrogen bonding and larger, more polarizable molecules raise the boiling point.'
    ],
    'Rank by the strongest force present, then by size (dispersion).'
  );
}

xNode('chem', 'm1', { id: 'empf', name: 'Empirical & Molecular Formulas', icon: '🧾', gen: gEmp }, 'mole');
xNode('chem', 'm1', { id: 'soln', name: 'Solutions & Titrations', icon: '🧫', gen: gSoln }, 'limiting');
xAdd('chem', 'config', 0.55, gConfigX);
xAdd('chem', 'light', 0.5, gLightX);
xAdd('chem', 'bohr', 0.35, gLightX);
xAdd('chem', 'nodes', 0.5, gNodesX);
xAdd('chem', 'vsepr', 0.55, gBondX);
xAdd('chem', 'formal', 0.3, gBondX);
xAdd('chem', 'bond', 0.5, gBondX);
xAdd('chem', 'mo', 0.55, gMOX);
xAdd('chem', 'vbmo', 0.45, gMOX);
xAdd('chem', 'gas', 0.55, gGasX);
xAdd('chem', 'kmt', 0.35, xBank(REALGAS));
xAdd('chem', 'imf', 0.6, gIMFX);

// ======================================================================
// PHYS 121
// ======================================================================
const pn = (q, v, unit, wrong, steps, hint) =>
  nq(q, v, {
    s: 3,
    unit,
    wrong,
    steps,
    hint:
      hint || "Write the general principle first (Newton's 2nd law, energy, momentum or torque), then put in numbers."
  });
const SH = [
  ['thin hoop', 1, '1'],
  ['uniform solid disk', 0.5, '1/2'],
  ['uniform solid ball', 0.4, '2/5']
];
const shp = () => pick(SH);
const pq = (q, a, w, why, h) =>
  mc(
    q,
    a,
    shuffle(w.slice()).slice(0, 4),
    [why],
    h || 'Picture the situation and ask what each force or quantity is actually doing.'
  );

// ---- Rolling ----
const ROLL_MC = [
  {
    q: 'A wheel rolls without slipping along level ground at speed v. Relative to the ground, the point of the wheel touching the ground…',
    a: 'is momentarily at rest.',
    w: ['moves forward at speed v.', 'moves backward at speed v.', 'moves forward at speed 2v.'],
    e: "Rolling without slipping means v<sub>cm</sub> = ωR, and the contact point's rotational velocity (ωR backward) cancels the forward v<sub>cm</sub>."
  },
  {
    q: 'A wheel rolls without slipping at speed v. The top of the wheel moves, relative to the ground, at…',
    a: '2v.',
    w: ['v.', 'zero.', 'v/2.'],
    e: 'At the top, the rotational velocity ωR = v adds to v<sub>cm</sub> = v.'
  },
  {
    q: 'A hoop, a solid disk and a solid ball (different masses and radii) are released together from rest at the top of the same incline and roll without slipping. The order in which they reach the bottom is…',
    a: 'ball, then disk, then hoop.',
    w: ['hoop, then disk, then ball.', 'all at the same time.', 'the heaviest first.', 'the largest radius first.'],
    e: 'a = g sin θ/(1 + c) with I = cMR². Smaller c means less energy goes into rotation: c = 2/5 (ball) &lt; 1/2 (disk) &lt; 1 (hoop). Mass and radius cancel.'
  },
  {
    q: 'For an object rolling without slipping down an incline, the static friction force from the incline…',
    a: 'does no work, because the contact point does not slide.',
    w: [
      'does negative work and turns energy into heat.',
      'does positive work and speeds the object up.',
      'is zero, because the object is not slipping.'
    ],
    e: 'Static friction acts at a point with zero velocity, so it does no work. It is not zero: it supplies the torque that spins the object up.'
  },
  {
    q: 'A solid ball rolls without slipping up an incline, slowing down. The static friction force on it points…',
    a: 'up the incline.',
    w: ['down the incline.', 'along the velocity.', 'perpendicular to the incline.'],
    e: 'Along the slope, f − mg sin θ = ma with a = −g sin θ/(1 + c). That gives f = mg sin θ · c/(1 + c) &gt; 0, up the slope. It points up the slope when rolling down too.'
  },
  {
    q: 'A block slides down a frictionless incline. A ball of the same mass rolls without slipping down an identical incline from the same height. At the bottom…',
    a: 'the block is faster, because none of its energy is in rotation.',
    w: [
      'the ball is faster, because it also rotates.',
      'they have the same speed.',
      'the ball has more kinetic energy.'
    ],
    e: 'Both lose the same mgh. The ball shares it between translation and rotation, so its v<sub>cm</sub> is smaller. Total KE is the same.'
  }
];
function gRoll() {
  const v = R(0, 4);
  if (v === 0) return xBank(ROLL_MC)();
  if (v === 1) {
    const [n, c, cs] = shp();
    const h = round(R(5, 30) / 10, 1),
      vv = Math.sqrt((2 * G * h) / (1 + c));
    return pn(
      `A ${n} (I = ${cs === '1' ? '' : cs + '·'}MR²) starts from rest and rolls without slipping down a ramp, dropping a height of ${h} m. What is its speed at the bottom? (g = 9.81 m/s²)`,
      vv,
      'm/s',
      [
        Math.sqrt(2 * G * h),
        Math.sqrt((2 * G * h) / (1 + (c === 1 ? 0.5 : 1))),
        Math.sqrt((G * h) / (1 + c)),
        Math.sqrt(2 * G * h * (1 + c))
      ],
      [
        `Energy: mgh = ½Mv² + ½Iω², with ω = v/R and I = ${cs === '1' ? '' : cs + '·'}MR².`,
        `mgh = ½Mv²(1 + ${cs}), so v = √(2gh/(1 + ${cs})) = ${sig(vv, 3)} m/s.`
      ],
      'Rolling KE is ½Mv²(1 + c) when I = cMR².'
    );
  }
  if (v === 2) {
    const [n, c, cs] = shp();
    const frac = c / (1 + c);
    return mc(
      `A ${n} rolls without slipping. What fraction of its total kinetic energy is rotational?`,
      { 1: '1/2', 0.5: '1/3', 0.4: '2/7' }[c],
      ['1/2', '1/3', '2/7', '2/5', '1/4', '2/3'].filter(x => x !== { 1: '1/2', 0.5: '1/3', 0.4: '2/7' }[c]),
      [
        `K<sub>rot</sub> = ½Iω² = ½(${cs === '1' ? '' : cs}MR²)(v/R)² = ${cs}·½Mv².`,
        `K<sub>rot</sub>/K<sub>total</sub> = ${cs}/(1 + ${cs}) = ${{ 1: '1/2', 0.5: '1/3', 0.4: '2/7' }[c]}.`
      ],
      'With I = cMR² and v = ωR, rotational KE is c times translational KE.'
    );
  }
  if (v === 3) {
    const [n, c, cs] = shp();
    const th = pick([15, 20, 25, 30, 35]);
    const a = (G * Math.sin(th * D2R)) / (1 + c);
    return pn(
      `A ${n} (I = ${cs === '1' ? '' : cs + '·'}MR²) rolls without slipping down a ${th}° incline. What is the acceleration of its center of mass?`,
      a,
      'm/s²',
      [
        G * Math.sin(th * D2R),
        G * Math.sin(th * D2R) * (1 + c),
        (G * Math.cos(th * D2R)) / (1 + c),
        G * Math.sin(th * D2R) * c
      ],
      [
        `Along the slope: Mg sin θ − f = Ma. Torque about the center: fR = Iα = ${cs}MR²·(a/R).`,
        `So f = ${cs}Ma, and Mg sin θ = Ma(1 + ${cs}).`,
        `a = g sin θ/(1 + ${cs}) = ${sig(a, 3)} m/s².`
      ]
    );
  }
  const [n, c, cs] = shp();
  const frac = { 1: 'v₀/2', 0.5: '2v₀/3', 0.4: '5v₀/7' }[c];
  return pxSym(
    `A ${n} of mass M and radius R (I = ${cs === '1' ? '' : cs + '·'}MR²) is set sliding along a level floor with speed v₀ and no spin. Kinetic friction (coefficient μ<sub>k</sub>) acts until it rolls without slipping.`,
    [
      {
        q: 'While it slips, the friction force…',
        a: 'slows the center of mass down and spins the object up.',
        w: ['only slows the center of mass down.', 'only spins the object up.', 'does no work.'],
        why: 'Friction acts backward at the contact point: it decelerates v<sub>cm</sub> and its torque increases ω until v = ωR.'
      },
      {
        q: 'Which quantity is conserved during the slipping phase, about the contact line on the floor?',
        a: 'Angular momentum about the contact point.',
        w: ['Kinetic energy.', 'Linear momentum.', 'Angular velocity.'],
        why: 'Friction acts through the contact point, so it exerts no torque about it. Gravity and the normal force cancel.'
      },
      {
        q: 'What is the final rolling speed?',
        a: frac,
        w: ['v₀', 'v₀/2', '2v₀/3', '5v₀/7', 'v₀/3'].filter(x => x !== frac),
        why: `About the contact point: Mv₀R = MvR + Iω = MvR(1 + ${cs}), so v = v₀/(1 + ${cs}) = ${frac}.`
      }
    ]
  );
}

// ---- Angular momentum ----
const ANG_MC = [
  {
    q: 'A figure skater spinning with no friction pulls her arms in. Which one is correct?',
    a: 'Her angular momentum stays the same and her rotational kinetic energy increases.',
    w: [
      'Her angular momentum and kinetic energy both stay the same.',
      'Her angular velocity decreases.',
      'Her angular momentum increases.',
      'Her rotational kinetic energy decreases.'
    ],
    e: 'No external torque, so L = Iω is constant. I drops, ω rises, and K = L²/(2I) rises: her muscles do positive work.'
  },
  {
    q: "A student stands at the rim of a platform rotating freely on a frictionless axle, then walks toward the center. The platform's angular speed…",
    a: 'increases.',
    w: ['decreases.', 'stays the same.', 'drops to zero.'],
    e: 'L of student + platform is conserved. Moving mass inward lowers I, so ω goes up.'
  },
  {
    q: 'A spinning disk is dropped onto a second, non-spinning disk on the same frictionless axle, and they stick. Which one is correct?',
    a: 'Total angular momentum is conserved but kinetic energy decreases.',
    w: [
      'Total kinetic energy is conserved.',
      'Both angular momentum and kinetic energy are conserved.',
      'Angular momentum decreases because friction acts between the disks.',
      "The final angular speed equals the first disk's initial angular speed."
    ],
    e: "This is a rotational perfectly inelastic collision. Internal friction can't change total L, but it turns kinetic energy into thermal energy."
  },
  {
    q: 'A puck slides at constant velocity in a straight line that does not pass through point O. Its angular momentum about O…',
    a: 'is nonzero and constant.',
    w: [
      'is zero because it moves in a straight line.',
      'increases as it moves away from O.',
      'changes direction as it passes O.'
    ],
    e: "|L| = m v d, where d is the perpendicular distance from O to the line. With no force, it doesn't change."
  },
  {
    q: 'A child runs and jumps onto the rim of a stationary merry-go-round that turns on a fixed, frictionless axle. For the child + merry-go-round system, during the jump…',
    a: 'angular momentum about the axle is conserved, but linear momentum is not.',
    w: [
      'linear momentum is conserved, but angular momentum is not.',
      'both linear and angular momentum are conserved.',
      'kinetic energy is conserved.',
      'neither is conserved.'
    ],
    e: 'The axle pushes on the merry-go-round (external force), so p changes. That force acts at the axle, so it gives no torque about the axle and L is conserved.'
  },
  {
    q: 'If the net external torque on a system is zero, then…',
    a: 'its total angular momentum is constant, even though internal torques may be large.',
    w: [
      'every part of the system rotates at constant ω.',
      'its kinetic energy must be constant.',
      'it cannot be rotating.'
    ],
    e: 'Internal torques come in equal and opposite pairs and cancel. Only external torque changes total L.'
  }
];
function gAngMom() {
  const v = R(0, 4);
  if (v === 0) return xBank(ANG_MC)();
  if (v === 1) {
    const M = R(80, 200),
      Rr = round(R(15, 30) / 10, 1),
      m = R(40, 80),
      r = round(R(2, Rr * 10 - 5) / 10, 1),
      w0 = round(R(5, 20) / 10, 1);
    const I1 = (M * Rr * Rr) / 2 + m * Rr * Rr,
      I2 = (M * Rr * Rr) / 2 + m * r * r,
      w = (w0 * I1) / I2;
    return pn(
      `A uniform disk-shaped platform (M = ${M} kg, R = ${Rr} m) turns freely at ${w0} rad/s with a ${m} kg student standing at the rim. The student walks to a point ${r} m from the center. What is the new angular speed?`,
      w,
      'rad/s',
      [(w0 * I2) / I1, (w0 * Rr) / r, w0, ((w0 * (M * Rr * Rr + m * Rr * Rr)) / (M * Rr * Rr + m * r * r)) * 1.1],
      [
        `No external torque about the axle: I₁ω₁ = I₂ω₂.`,
        `I₁ = ½MR² + mR² = ${sig(I1, 4)} kg·m². I₂ = ½MR² + mr² = ${sig(I2, 4)} kg·m².`,
        `ω₂ = ω₁I₁/I₂ = ${sig(w, 3)} rad/s.`
      ],
      'Treat the student as a point mass: I = mr².'
    );
  }
  if (v === 2) {
    const M = R(100, 250),
      Rr = round(R(15, 25) / 10, 1),
      m = R(25, 50),
      vv = round(R(25, 50) / 10, 1);
    const I = (M * Rr * Rr) / 2 + m * Rr * Rr,
      w = (m * vv * Rr) / I;
    return pn(
      `A ${m} kg child runs at ${vv} m/s along a line tangent to the rim of a stationary merry-go-round (uniform disk, M = ${M} kg, R = ${Rr} m) and jumps on at the rim. What is the angular speed afterward?`,
      w,
      'rad/s',
      [
        vv / Rr,
        (m * vv * Rr) / ((M * Rr * Rr) / 2),
        (m * vv) / (M + m) / Rr,
        (m * vv * Rr) / (M * Rr * Rr + m * Rr * Rr)
      ],
      [
        `Angular momentum about the axle before: L = mvR = ${sig(m * vv * Rr, 4)} kg·m²/s.`,
        `After: (½MR² + mR²)ω, with I = ${sig(I, 4)} kg·m².`,
        `ω = mvR/I = ${sig(w, 3)} rad/s.`
      ]
    );
  }
  if (v === 3) {
    const I1 = round(R(10, 60) / 10, 1),
      I2 = round(R(10, 60) / 10, 1),
      w1 = R(5, 30);
    const wf = (I1 * w1) / (I1 + I2),
      lost = 1 - I1 / (I1 + I2);
    const askLost = Math.random() < 0.5;
    if (askLost)
      return pn(
        `A disk (I₁ = ${I1} kg·m²) spinning at ${w1} rad/s is dropped onto a second disk (I₂ = ${I2} kg·m²) at rest on the same frictionless axle. They stick. What fraction of the original kinetic energy is lost?`,
        lost,
        '',
        [I1 / (I1 + I2), 0, 1 / 2, I2 / I1],
        [
          `ω<sub>f</sub> = I₁ω₁/(I₁ + I₂) from conservation of L.`,
          `K<sub>f</sub>/K<sub>i</sub> = [½(I₁+I₂)ω<sub>f</sub>²]/[½I₁ω₁²] = I₁/(I₁ + I₂).`,
          `Fraction lost = I₂/(I₁ + I₂) = ${sig(lost, 3)}.`
        ]
      );
    return pn(
      `A disk (I₁ = ${I1} kg·m²) spinning at ${w1} rad/s is dropped onto a second disk (I₂ = ${I2} kg·m²) at rest on the same frictionless axle. They stick. What is the final angular speed?`,
      wf,
      'rad/s',
      [w1, (w1 * I2) / (I1 + I2), w1 * Math.sqrt(I1 / (I1 + I2)), w1 / 2],
      [
        `No external torque: I₁ω₁ = (I₁ + I₂)ω<sub>f</sub>.`,
        `ω<sub>f</sub> = ${I1}·${w1}/${round(I1 + I2, 1)} = ${sig(wf, 3)} rad/s.`
      ]
    );
  }
  const k = pick([2, 3, 4]);
  return pxSym(
    `A skater spins at angular speed ω on frictionless ice. By pulling her arms in, she reduces her moment of inertia from I to I/${k}.`,
    [
      {
        q: 'Her new angular speed is…',
        a: `${k}ω`,
        w: [`ω/${k}`, `√${k}·ω`, 'ω', `${k * k}ω`],
        why: `Iω = (I/${k})ω′, so ω′ = ${k}ω.`
      },
      {
        q: 'Her new rotational kinetic energy, compared with K = ½Iω², is…',
        a: `${k}K`,
        w: ['K', `K/${k}`, `${k * k}K`, `√${k}·K`],
        why: `K′ = ½(I/${k})(${k}ω)² = ${k}·½Iω².`
      },
      {
        q: 'Where does the extra kinetic energy come from?',
        a: 'Work done by her muscles pulling her arms inward.',
        w: ['Friction from the ice.', 'The torque from gravity.', 'Nowhere: kinetic energy is conserved.'],
        why: 'Pulling mass inward against its tendency to move outward takes work, which shows up as rotational KE.'
      }
    ]
  );
}

// ---- Static equilibrium ----
const EQ_MC = [
  {
    q: 'For an extended object in static equilibrium, which conditions must hold?',
    a: 'The net force is zero, and the net torque is zero about every point.',
    w: [
      'The net force is zero; torque can be anything.',
      'The net torque is zero about the center of mass only.',
      'The net torque is zero, and the net force points up.'
    ],
    e: 'Both are needed. If ΣF = 0 and Στ = 0 about one point, then Στ = 0 about every point.'
  },
  {
    q: 'When solving a static equilibrium problem, a good choice of pivot for the torque equation is…',
    a: 'a point where an unknown force acts, so that force drops out.',
    w: ['always the center of mass.', 'always the left end of the object.', 'a point where no forces act.'],
    e: 'Any point works because Στ = 0 about every point. Choosing one where an unknown acts removes that unknown from the equation.'
  },
  {
    q: 'A ladder leans against a frictionless wall and stands on a rough floor. The friction force from the floor on the ladder…',
    a: "points toward the wall and balances the wall's normal force.",
    w: ['points away from the wall.', 'is zero, because the ladder is at rest.', 'points straight up.'],
    e: 'The wall pushes the ladder outward horizontally. The only other horizontal force is floor friction, which must point toward the wall.'
  },
  {
    q: 'An object has zero net torque on it about some point, but a nonzero net force. It is…',
    a: 'not in equilibrium: its center of mass accelerates.',
    w: [
      'in static equilibrium.',
      'in equilibrium only if it is not rotating.',
      'in equilibrium only if the force acts at the center of mass.'
    ],
    e: 'Equilibrium needs both ΣF = 0 and Στ = 0.'
  },
  {
    q: 'A uniform plank rests on two supports, one at each end. A box is placed nearer the left support. Compared with the right support, the left support pushes…',
    a: 'harder.',
    w: ['less hard.', 'equally hard.', 'harder only if the plank is heavy.'],
    e: "Take torques about the right support: the box's weight has a long lever arm about the right end, so the left support must push harder to balance."
  }
];
function gEquil() {
  const v = R(0, 4);
  if (v === 0) return xBank(EQ_MC)();
  if (v === 1) {
    const L = R(4, 10),
      M = R(10, 40),
      m = R(10, 60),
      x = round(R(5, L * 10 - 5) / 10, 1);
    const FR = ((M * G * L) / 2 + m * G * x) / L,
      FL = (M + m) * G - FR;
    const askL = Math.random() < 0.5;
    return pn(
      `A uniform beam (length ${L} m, mass ${M} kg) rests on supports at its two ends. A ${m} kg load sits ${x} m from the left end. What force does the <b>${askL ? 'left' : 'right'}</b> support exert?`,
      askL ? FL : FR,
      'N',
      [askL ? FR : FL, ((M + m) * G) / 2, (m * G * x) / L, (M + m) * G],
      [
        `Torques about the left end: F<sub>R</sub>·${L} = Mg·${L / 2} + mg·${x}, so F<sub>R</sub> = ${sig(FR, 3)} N.`,
        `Forces: F<sub>L</sub> + F<sub>R</sub> = (M + m)g = ${sig((M + m) * G, 4)} N, so F<sub>L</sub> = ${sig(FL, 3)} N.`
      ],
      "Take torques about one support to get the other support's force."
    );
  }
  if (v === 2) {
    const m1 = R(20, 60),
      d1 = round(R(10, 25) / 10, 1),
      m2 = R(20, 70);
    const d2 = (m1 * d1) / m2;
    return pn(
      `A uniform seesaw pivots at its center. A ${m1} kg child sits ${d1} m from the pivot. How far from the pivot, on the other side, must a ${m2} kg child sit to balance?`,
      d2,
      'm',
      [(m2 * d1) / m1, d1, (d1 * (m1 + m2)) / (2 * m2), d2 / 2],
      [
        `The plank's weight acts at the pivot, so it gives no torque.`,
        `${m1}g·${d1} = ${m2}g·d, so d = ${sig(d2, 3)} m.`
      ]
    );
  }
  if (v === 3) {
    const M = R(5, 25),
      m = R(10, 40),
      th = pick([30, 35, 40, 45, 50, 60]);
    const T = ((M / 2 + m) * G) / Math.sin(th * D2R);
    return pn(
      `A uniform horizontal beam (mass ${M} kg) is hinged to a wall at one end. A cable from the other end runs up to the wall at ${th}° above the beam. A ${m} kg sign hangs from the far end. What is the tension in the cable?`,
      T,
      'N',
      [
        ((M + m) * G) / Math.sin(th * D2R),
        ((M / 2 + m) * G) / Math.cos(th * D2R),
        (M / 2 + m) * G,
        (M + m) * G * Math.sin(th * D2R)
      ],
      [
        `Torques about the hinge (beam length L): T sin ${th}°·L = Mg·L/2 + mg·L.`,
        `T = (M/2 + m)g/sin ${th}° = ${sig(T, 3)} N.`
      ],
      'Put the pivot at the hinge so the unknown hinge force drops out.'
    );
  }
  const th = pick([50, 55, 60, 65, 70, 75]);
  const mu = 1 / (2 * Math.tan(th * D2R));
  return pn(
    `A uniform ladder leans against a frictionless wall, making ${th}° with the floor. What is the minimum coefficient of static friction at the floor that keeps it from slipping?`,
    mu,
    '',
    [Math.tan(th * D2R) / 2, 1 / Math.tan(th * D2R), Math.cos(th * D2R), 2 * mu],
    [
      `Floor: N = mg, f = N<sub>wall</sub>. Torques about the foot (ladder length L): N<sub>wall</sub>·L sin θ = mg·(L/2) cos θ.`,
      `N<sub>wall</sub> = mg/(2 tan θ), so μ<sub>s</sub> ≥ f/N = 1/(2 tan ${th}°) = ${sig(mu, 3)}.`
    ],
    'Torques about the foot of the ladder remove both floor forces.'
  );
}

xWorld(
  'phys',
  {
    id: 'rot2',
    name: 'Ch 11 · Rolling, Angular Momentum & Equilibrium',
    nodes: [
      { id: 'roll', name: 'Rolling Motion', icon: '🛞', gen: gRoll },
      { id: 'angmom', name: 'Angular Momentum', icon: '🌀', gen: gAngMom },
      { id: 'equil', name: 'Static Equilibrium', icon: '⚖️', gen: gEquil }
    ]
  },
  'rot'
);

// ---- Extra problems for existing PHYS topics (long-answer style, new numbers each time) ----
const ESIGN = [
  // scenario, [ΔK, ΔUg, ΔUs, ΔEth]
  ['A box is launched up a rough ramp and slides until it stops for a moment.', ['−', '+', '0', '+']],
  [
    'A ball is dropped from rest and falls freely (no air resistance) until just before it hits the ground.',
    ['+', '−', '0', '0']
  ],
  [
    'A block on a frictionless floor, moving toward a spring, compresses it until the block stops for a moment.',
    ['−', '0', '+', '0']
  ],
  [
    'A compressed spring launches a block across a rough floor; consider the time until the block stops, after it has left the spring.',
    ['0', '0', '−', '+']
  ],
  [
    'A sled slides down a snowy hill with friction and ends at the bottom moving faster than it started.',
    ['+', '−', '0', '+']
  ],
  ['A crate is lowered at constant speed by a rope.', ['0', '−', '0', '0']]
];
function gESign() {
  const [sc, s] = pick(ESIGN);
  const nm = ['ΔK', 'ΔU<sub>g</sub>', 'ΔU<sub>s</sub>', 'ΔE<sub>th</sub>'];
  const word = x => (x === '+' ? 'positive' : x === '−' ? 'negative' : 'zero');
  const i = R(0, 3);
  let j;
  do {
    j = R(0, 3);
  } while (j === i);
  const right = `${nm[i]} is ${word(s[i])}, ${nm[j]} is ${word(s[j])}.`;
  const wr = [];
  for (const a of ['+', '−', '0'])
    for (const b of ['+', '−', '0']) {
      if (a === s[i] && b === s[j]) continue;
      wr.push(`${nm[i]} is ${word(a)}, ${nm[j]} is ${word(b)}.`);
    }
  return mc(
    `${sc} Which one of the following is correct for this time period?`,
    right,
    shuffle(wr),
    [
      `${nm.map((n, k) => `${n}: ${word(s[k])}`).join('; ')}.`,
      'Ask what happens to speed (K), height (U<sub>g</sub>), spring stretch (U<sub>s</sub>), and whether surfaces rub (E<sub>th</sub> only ever increases).'
    ],
    'Go through each form of energy separately: is it bigger or smaller at the end?'
  );
}
function gEnergyX() {
  const v = R(0, 3);
  if (v === 0) {
    const m = R(5, 30) / 10,
      h = round(R(20, 60) / 10, 1),
      mu = round(R(10, 40) / 100, 2),
      s = round(R(5, 30) / 10, 1),
      k = R(200, 900);
    if (h <= mu * s + 0.3) return gEnergyX();
    const d = Math.sqrt((2 * m * G * (h - mu * s)) / k);
    return pn(
      `A ${m} kg cart starts from rest at height ${h} m on a frictionless track. At ground level it crosses a ${s} m rough patch (μ<sub>k</sub> = ${mu}) and then hits a spring (k = ${k} N/m). How far does the spring compress?`,
      d,
      'm',
      [
        Math.sqrt((2 * m * G * h) / k),
        Math.sqrt((m * G * (h - mu * s)) / k),
        (2 * m * G * (h - mu * s)) / k,
        Math.sqrt((2 * m * G * (h + mu * s)) / k)
      ],
      [
        `ΔE<sub>tot</sub> = 0: ΔK (0) + ΔU<sub>g</sub> (−mgh) + ΔU<sub>s</sub> (+½kd²) + ΔE<sub>th</sub> (+μ<sub>k</sub>mgs) = 0.`,
        `½kd² = mg(h − μ<sub>k</sub>s) = ${sig(m * G * (h - mu * s), 4)} J.`,
        `d = ${sig(d, 3)} m.`
      ]
    );
  }
  if (v === 1)
    return pxSym(
      'A small cart of mass m starts from rest at height h on a frictionless track that includes a vertical loop of diameter D. Treat the cart as a point.',
      [
        {
          q: "What is the cart's speed at the top of the loop?",
          a: '√(2g(h − D))',
          w: ['√(2gh)', '√(2g(h − D/2))', '√(gD)', '√(g(h − D))'],
          why: 'Energy: mgh = mgD + ½mv<sub>t</sub>², since the top of the loop is a height D above the ground.'
        },
        {
          q: 'At the top of the loop, what is the condition for the cart to just keep contact with the track?',
          a: 'N = 0, so mg = mv<sub>t</sub>²/(D/2).',
          w: ['v<sub>t</sub> = 0.', 'N = mg.', 'mg = mv<sub>t</sub>²/D.'],
          why: 'At the top, gravity and the normal force both point down toward the center. Minimum speed is when N just reaches 0. The radius is D/2.'
        },
        {
          q: 'What is the minimum starting height h?',
          a: '5D/4',
          w: ['D', '2D', '3D/2', '5D/2'],
          why: 'v<sub>t</sub>² = gD/2 and v<sub>t</sub>² = 2g(h − D), so h − D = D/4.'
        }
      ]
    );
  if (v === 2) {
    const k = R(200, 800),
      x = round(R(10, 30) / 100, 2),
      m = R(5, 30) / 10,
      mu = round(R(15, 50) / 100, 2);
    const s = (k * x * x) / (2 * mu * m * G);
    return pn(
      `A ${m} kg block is pushed against a spring (k = ${k} N/m), compressing it ${x} m, and released on a rough floor (μ<sub>k</sub> = ${mu}). The friction acts the whole time. How far does the block travel from the release point before it stops? Assume it stops after leaving the spring.`,
      s,
      'm',
      [(k * x) / (mu * m * G), (k * x * x) / (mu * m * G), s / 2, (k * x * x) / (2 * m * G)],
      [
        `All the spring energy ends up as thermal energy: ½kx² = μ<sub>k</sub>mg·s.`,
        `s = kx²/(2μ<sub>k</sub>mg) = ${sig(s, 3)} m.`
      ]
    );
  }
  return gESign();
}
function gMomX() {
  const v = R(0, 4);
  if (v === 0)
    return pxSym(
      'Two blocks m and M sit at rest on a frictionless surface with a compressed spring between them (not attached), storing energy U. When released, m moves off at speed v and M at speed V in the other direction.',
      [
        {
          q: 'What is v/V?',
          a: 'M/m',
          w: ['m/M', '1', '√(M/m)', '(M + m)/m'],
          why: 'Total momentum stays zero: mv = MV.'
        },
        {
          q: 'What is the kinetic energy of block m?',
          a: 'U·M/(m + M)',
          w: ['U·m/(m + M)', 'U/2', 'U', 'U·M/m'],
          why: 'K<sub>m</sub>/K<sub>M</sub> = (½mv²)/(½MV²) = M/m and K<sub>m</sub> + K<sub>M</sub> = U.'
        },
        {
          q: 'Which block gets more kinetic energy?',
          a: 'The lighter one.',
          w: ['The heavier one.', 'They get equal amounts.', 'It depends on the spring constant.'],
          why: 'Equal momenta: K = p²/2m, so the smaller mass gets more KE.'
        }
      ]
    );
  if (v === 1) {
    const m = R(5, 50) / 10,
      M = R(10, 80) / 10,
      vv = round(R(20, 80) / 10, 1);
    const vf = (m * vv) / (m + M),
      lost = M / (m + M);
    const ask = Math.random() < 0.5;
    return ask
      ? pn(
          `A ${m} kg cart moving at ${vv} m/s hits a ${M} kg cart at rest, and they stick together. What is their speed afterward?`,
          vf,
          'm/s',
          [(vv * M) / (m + M), vv / 2, vv * Math.sqrt(m / (m + M)), vv],
          [`Momentum: ${m}·${vv} = (${m} + ${M})v<sub>f</sub>.`, `v<sub>f</sub> = ${sig(vf, 3)} m/s.`]
        )
      : pn(
          `A ${m} kg cart moving at ${vv} m/s hits a ${M} kg cart at rest, and they stick together. What fraction of the original kinetic energy is lost?`,
          lost,
          '',
          [m / (m + M), 1 / 2, 0, M / m],
          [
            `v<sub>f</sub> = mv/(m + M). K<sub>f</sub>/K<sub>i</sub> = m/(m + M).`,
            `Fraction lost = M/(m + M) = ${sig(lost, 3)}.`
          ]
        );
  }
  if (v === 2) {
    const m1 = R(10, 50) / 10,
      m2 = R(10, 50) / 10,
      vv = round(R(20, 60) / 10, 1);
    if (m1 === m2) return gMomX();
    const v1 = ((m1 - m2) / (m1 + m2)) * vv,
      v2 = ((2 * m1) / (m1 + m2)) * vv;
    const ask = Math.random() < 0.5;
    return pn(
      `A ${m1} kg ball moving at +${vv} m/s collides elastically head-on with a ${m2} kg ball at rest. What is the velocity of the ${ask ? `${m1} kg` : `${m2} kg`} ball afterward?`,
      ask ? v1 : v2,
      'm/s',
      ask ? [-v1, v2, 0, vv] : [v1, vv, -v2, (m1 * vv) / (m1 + m2)],
      [
        `Momentum and kinetic energy are both conserved. For a target at rest: v₁′ = (m₁ − m₂)v/(m₁ + m₂), v₂′ = 2m₁v/(m₁ + m₂).`,
        `v₁′ = ${sig(v1, 3)} m/s, v₂′ = ${sig(v2, 3)} m/s.`
      ],
      'Elastic, target at rest: use the two standard results, and keep the sign.'
    );
  }
  if (v === 3) {
    const m = round(R(5, 50) / 100, 2),
      vi = R(8, 25),
      vo = R(2, vi - 1);
    const bounce = Math.random() < 0.6;
    const J = bounce ? m * (vi + vo) : m * vi;
    return pn(
      bounce
        ? `A ${m} kg ball moving horizontally at ${vi} m/s hits a wall and bounces straight back at ${vo} m/s. What is the magnitude of the impulse from the wall on the ball?`
        : `A ${m} kg ball moving horizontally at ${vi} m/s is caught and brought to rest. What is the magnitude of the impulse on the ball?`,
      J,
      'N·s',
      bounce ? [m * (vi - vo), m * vi, m * vo, (m * (vi + vo)) / 2] : [m * vi * 2, (m * vi) / 2, m * G],
      [
        `Impulse = Δp = m(v<sub>f</sub> − v<sub>i</sub>). Take the incoming direction as +.`,
        bounce
          ? `Δp = ${m}(−${vo} − ${vi}) = −${sig(J, 3)} N·s, magnitude ${sig(J, 3)} N·s.`
          : `Δp = ${m}(0 − ${vi}) = −${sig(J, 3)} N·s.`
      ],
      'A bounce reverses the velocity, so Δp is bigger than for a catch.'
    );
  }
  const same = pick(['distance', 'time']);
  const right = same === 'distance' ? 'Both have the same final kinetic energy.' : 'Both have the same final momentum.';
  return mc(
    `Two carts of different mass start from rest on a frictionless track. The same constant horizontal force pushes each one over the same <b>${same}</b>. Which one is correct?`,
    right,
    [
      same === 'distance' ? 'Both have the same final momentum.' : 'Both have the same final kinetic energy.',
      'Both have the same final speed.',
      'The heavier cart ends with more kinetic energy.',
      'The lighter cart ends with less momentum.'
    ].filter(x => x !== right),
    [
      same === 'distance'
        ? 'Same force over the same distance: W = FΔx is the same, so ΔK is the same (work–energy theorem).'
        : 'Same force for the same time: impulse FΔt is the same, so Δp is the same (impulse–momentum theorem).',
      'The lighter cart ends up faster either way.'
    ],
    'Force × distance is work (changes K). Force × time is impulse (changes p).'
  );
}
function gWorkX() {
  const v = R(0, 2);
  if (v === 0) {
    const m = round(R(5, 30) / 100, 2),
      t = round(R(5, 30) / 10, 1);
    const P = m * G * G * t;
    return pn(
      `A ${m} kg coin is dropped from rest (no air resistance). What power does gravity deliver to it ${t} s after release?`,
      P,
      'W',
      [m * G * t, (m * G * G * t) / 2, (m * G * G * t * t) / 2, m * G],
      [
        `P = F·v = mg·(gt) since force and velocity are both downward.`,
        `P = ${m}·9.81²·${t} = ${sig(P, 3)} W. It's positive and grows with time.`
      ]
    );
  }
  if (v === 1) {
    const m = R(2, 20),
      th = pick([20, 25, 30, 35, 40]),
      mu = round(R(10, 40) / 100, 2),
      d = round(R(10, 50) / 10, 1);
    const W = -mu * m * G * Math.cos(th * D2R) * d;
    return pn(
      `A ${m} kg box slides ${d} m down a ${th}° incline with μ<sub>k</sub> = ${mu}. What work does friction do on the box?`,
      W,
      'J',
      [-W, -mu * m * G * d, -mu * m * G * Math.sin(th * D2R) * d, m * G * Math.sin(th * D2R) * d],
      [
        `f<sub>k</sub> = μ<sub>k</sub>N = μ<sub>k</sub>mg cos θ = ${sig(mu * m * G * Math.cos(th * D2R), 3)} N, pointing up the slope.`,
        `It is opposite the displacement: W = −f<sub>k</sub>d = ${sig(W, 3)} J.`
      ],
      'Work by kinetic friction is negative: it points against the motion.'
    );
  }
  const P = R(20, 120) * 1000,
    m = R(800, 2000),
    vv = R(10, 30);
  const a = P / (m * vv);
  return pn(
    `A ${m} kg car's engine delivers a constant ${P / 1000} kW to the wheels. Ignoring friction and air drag, what is its acceleration when it is moving at ${vv} m/s?`,
    a,
    'm/s²',
    [P / m, P / (m * vv * vv), (P * vv) / m, a / 2],
    [
      `P = Fv, so the driving force is F = P/v = ${sig(P / vv, 3)} N.`,
      `a = F/m = ${sig(a, 3)} m/s². At constant power, the force drops as the car speeds up.`
    ]
  );
}
function gForceX(v) {
  if (v === undefined) v = R(0, 3);
  if (v === 0) {
    const m1 = R(10, 50) / 10,
      m2 = R(10, 50) / 10,
      M = R(10, 50) / 10;
    if (m1 === m2) return gForceX(0);
    const [lo, hi] = m1 < m2 ? [m1, m2] : [m2, m1];
    const a = ((hi - lo) * G) / (lo + hi + M / 2);
    return pn(
      `Two blocks, ${lo} kg and ${hi} kg, hang from a light rope over a pulley that is a uniform disk of mass ${M} kg. The rope does not slip. What is the magnitude of the blocks' acceleration?`,
      a,
      'm/s²',
      [((hi - lo) * G) / (lo + hi), ((hi - lo) * G) / (lo + hi + M), ((hi - lo) * G) / (lo + hi + 2 * M), G],
      [
        `Blocks: m₂g − T₂ = m₂a and T₁ − m₁g = m₁a. Pulley: (T₂ − T₁)R = (½MR²)(a/R).`,
        `Add them: (m₂ − m₁)g = (m₁ + m₂ + M/2)a.`,
        `a = ${sig(a, 3)} m/s². The two tensions are not equal, because the pulley needs a net torque.`
      ],
      'A heavy pulley acts like extra mass M/2 in the denominator.'
    );
  }
  if (v === 1) {
    const m1 = R(10, 50) / 10,
      m2 = R(10, 50) / 10,
      mu = round(R(20, 60) / 100, 2);
    const F = mu * (m1 + m2) * G;
    return pn(
      `A ${m1} kg block sits on top of a ${m2} kg block on a frictionless floor. The coefficient of static friction between the blocks is ${mu}. What is the largest horizontal force on the bottom block that moves them together without slipping?`,
      F,
      'N',
      [mu * m1 * G, mu * m2 * G, (mu * (m1 + m2) * G) / 2, (m1 + m2) * G],
      [
        `Only friction accelerates the top block, so its largest acceleration is a = μ<sub>s</sub>g = ${sig(mu * G, 3)} m/s².`,
        `Both move together: F = (m₁ + m₂)a = ${sig(F, 3)} N.`
      ],
      "Find the top block's maximum acceleration first."
    );
  }
  if (v === 2) {
    const r = R(30, 200),
      th = pick([10, 12, 15, 18, 20, 25]);
    const vv = Math.sqrt(r * G * Math.tan(th * D2R));
    return pn(
      `A curve of radius ${r} m is banked at ${th}°. At what speed can a car go around it with no friction needed?`,
      vv,
      'm/s',
      [
        Math.sqrt(r * G * Math.sin(th * D2R)),
        Math.sqrt((r * G) / Math.tan(th * D2R)),
        Math.sqrt(r * G),
        (r * G * Math.tan(th * D2R)) / 10
      ],
      [
        `Vertical: N cos θ = mg. Horizontal (toward center): N sin θ = mv²/r.`,
        `Divide: tan θ = v²/(rg), so v = √(rg tan θ) = ${sig(vv, 3)} m/s.`
      ]
    );
  }
  const L = round(R(5, 25) / 10, 1),
    th = pick([20, 30, 40, 45, 50, 60]);
  const r = L * Math.sin(th * D2R),
    vv = Math.sqrt(G * r * Math.tan(th * D2R));
  return pn(
    `A ball on a string of length ${L} m moves in a horizontal circle with the string making ${th}° with the vertical (a conical pendulum). What is the ball's speed?`,
    vv,
    'm/s',
    [
      Math.sqrt(G * L * Math.tan(th * D2R)),
      Math.sqrt(G * r),
      Math.sqrt((G * r) / Math.tan(th * D2R)),
      Math.sqrt(G * L)
    ],
    [
      `Radius r = L sin θ = ${sig(r, 3)} m.`,
      `T cos θ = mg and T sin θ = mv²/r, so tan θ = v²/(rg).`,
      `v = √(gr tan θ) = ${sig(vv, 3)} m/s.`
    ]
  );
}
function gProjX() {
  const v = R(0, 2);
  if (v === 0) {
    const v0 = R(10, 30),
      th = pick([20, 30, 37, 45, 53, 60, 70]);
    const Rg2 = (v0 * v0 * Math.sin(2 * th * D2R)) / G,
      H = (v0 * Math.sin(th * D2R)) ** 2 / (2 * G),
      T = (2 * v0 * Math.sin(th * D2R)) / G;
    const which = R(0, 2);
    const val = [Rg2, H, T][which],
      unit = ['m', 'm', 's'][which],
      name = ['horizontal range', 'maximum height', 'time of flight'][which];
    return pn(
      `A ball is launched from level ground at ${v0} m/s, ${th}° above the horizontal. What is its ${name}? (g = 9.81 m/s², no air resistance)`,
      val,
      unit,
      which === 0
        ? [(v0 * v0) / G, Rg2 / 2, (v0 * v0 * Math.sin(th * D2R)) / G]
        : which === 1
          ? [H * 2, (v0 * v0) / (2 * G), (v0 * Math.cos(th * D2R)) ** 2 / (2 * G)]
          : [T / 2, v0 / G, (2 * v0 * Math.cos(th * D2R)) / G],
      [
        `v<sub>x</sub> = v₀ cos θ = ${sig(v0 * Math.cos(th * D2R), 3)} m/s, v<sub>y0</sub> = v₀ sin θ = ${sig(v0 * Math.sin(th * D2R), 3)} m/s.`,
        `Time of flight T = 2v<sub>y0</sub>/g = ${sig(T, 3)} s; max height v<sub>y0</sub>²/(2g) = ${sig(H, 3)} m; range v<sub>x</sub>T = ${sig(Rg2, 3)} m.`
      ]
    );
  }
  if (v === 1) {
    const vb = round(R(20, 50) / 10, 1),
      u = round(R(5, Math.floor(vb * 10) - 5) / 10, 1),
      w = R(30, 200);
    const straight = Math.random() < 0.5;
    if (straight) {
      const th = Math.asin(u / vb) / D2R;
      return pn(
        `A boat moves at ${vb} m/s relative to the water. The river flows at ${u} m/s. At what angle upstream (from straight across) must the boat head to land directly opposite its starting point?`,
        th,
        '°',
        [Math.atan(u / vb) / D2R, 90 - th, Math.acos(u / vb) / D2R, th * 2],
        [
          `The upstream component of the boat's velocity must cancel the current: v<sub>b</sub> sin θ = u.`,
          `θ = sin⁻¹(${u}/${vb}) = ${sig(th, 3)}°.`
        ]
      );
    }
    const t = w / vb,
      drift = u * t;
    return pn(
      `A boat moves at ${vb} m/s relative to the water and heads straight across a ${w} m wide river flowing at ${u} m/s. How far downstream does it land?`,
      drift,
      'm',
      [(w * vb) / u, (w * u) / Math.sqrt(vb * vb + u * u), (u * w) / (vb - u), w],
      [
        `Crossing time uses only the across component: t = ${w}/${vb} = ${sig(t, 3)} s.`,
        `Drift = u·t = ${sig(drift, 3)} m.`
      ],
      'Treat across and along the river separately.'
    );
  }
  const th = pick([15, 20, 25, 30, 35, 40]);
  return mc(
    `Two balls are launched from level ground at the same speed, one at ${th}° and one at ${90 - th}° above the horizontal. Ignoring air resistance, which one is correct?`,
    'They land at the same distance, but the steeper one stays in the air longer.',
    [
      'The steeper one lands farther away.',
      'They land at the same time.',
      'The shallower one reaches a greater height.',
      'The steeper one hits the ground faster.'
    ],
    [
      'Range = v₀² sin 2θ/g, and sin 2θ is the same for complementary angles. Time of flight = 2v₀ sin θ/g, which is bigger for the larger angle.',
      'Both land with the same speed (energy conservation).'
    ],
    'Compare R = v₀² sin 2θ/g and T = 2v₀ sin θ/g.'
  );
}
function gRotX() {
  const v = R(0, 2);
  if (v === 0) {
    const M = R(10, 50) / 10,
      m = R(5, 30) / 10;
    const a = G / (1 + M / (2 * m));
    const ask = Math.random() < 0.5;
    const T = m * (G - a);
    return pn(
      `A light string is wound around a uniform solid disk pulley (mass ${M} kg) that turns freely on a fixed axle. A ${m} kg block hangs from the string. What is the ${ask ? 'acceleration of the block' : 'tension in the string'}?`,
      ask ? a : T,
      ask ? 'm/s²' : 'N',
      ask ? [G, (G * m) / (m + M), G / (1 + M / m), G / 2] : [m * G, (M * G) / 2, (m * G) / 2, (m + M) * G],
      [
        `Block: mg − T = ma. Disk: TR = (½MR²)(a/R), so T = ½Ma.`,
        `mg = (m + M/2)a, a = g/(1 + M/(2m)) = ${sig(a, 3)} m/s².`,
        `T = ½Ma = ${sig(T, 3)} N (less than mg = ${sig(m * G, 3)} N).`
      ]
    );
  }
  if (v === 1) {
    const M = R(5, 30) / 10,
      L = round(R(5, 20) / 10, 1);
    const kind = R(0, 2);
    const Ic = (M * L * L) / 12,
      I = [Ic, Ic + M * (L / 2) ** 2, Ic + M * (L / 4) ** 2][kind];
    return pn(
      `What is the moment of inertia of a uniform thin rod (mass ${M} kg, length ${L} m) about an axis perpendicular to the rod through ${['its center', 'one end', 'a point L/4 from its center'][kind]}?`,
      I,
      'kg·m²',
      [Ic, (M * L * L) / 3, M * L * L, (M * L * L) / 2, Ic + M * (L / 4) ** 2].filter(x => Math.abs(x - I) > 1e-9),
      [
        `About the center: I<sub>cm</sub> = (1/12)ML² = ${sig(Ic, 3)} kg·m².`,
        kind
          ? `Parallel-axis theorem: I = I<sub>cm</sub> + Md², with d = ${kind === 1 ? 'L/2' : 'L/4'}: I = ${sig(I, 3)} kg·m².`
          : 'The axis goes through the center, so no shift is needed.'
      ],
      'Start from (1/12)ML² about the center and use I = I_cm + Md².'
    );
  }
  const F = R(10, 60),
    Rr = round(R(10, 50) / 100, 2),
    M = R(2, 20);
  const al = (F * Rr) / (0.5 * M * Rr * Rr);
  return pn(
    `A constant ${F} N force is applied tangentially to the rim of a uniform disk (mass ${M} kg, radius ${Rr} m) that turns freely on a fixed axle. What is its angular acceleration?`,
    al,
    'rad/s²',
    [F / (M * Rr), (F * Rr) / (M * Rr * Rr), F / M, al / 2],
    [
      `τ = FR = ${sig(F * Rr, 3)} N·m. I = ½MR² = ${sig(0.5 * M * Rr * Rr, 3)} kg·m².`,
      `α = τ/I = ${sig(al, 3)} rad/s².`
    ]
  );
}
xAdd('phys', 'energy', 0.5, gEnergyX);
xAdd('phys', 'work', 0.45, gWorkX, gESign);
xAdd('phys', 'mom', 0.5, gMomX);
const gPulleyX = () => gForceX(R(0, 1)),
  gBankX = () => gForceX(R(2, 3));
xAdd('phys', 'atwood', 0.45, gPulleyX);
xAdd('phys', 'incline', 0.3, () => gForceX(1));
xAdd('phys', 'bank', 0.5, gBankX);
xAdd('phys', 'proj', 0.5, gProjX);
xAdd('phys', 'rel', 0.4, gProjX);
xAdd('phys', 'rot', 0.5, gRotX);
xAdd('phys', 'rotb', 0.4, gRotX, xBank(ROLL_MC), xBank(ANG_MC));

// ======================================================================
// MATH 137
// ======================================================================
const sup2 = s => `<sup>${s}</sup>`;
function gRecLim() {
  const L = R(2, 6);
  const r = R(1, L + 4);
  if (r === L) return gRecLim();
  const p = L * r,
    q = L - r;
  const rhs = q === 0 ? `√${p}` : `√(${p} ${q > 0 ? '+' : '−'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}a<sub>n</sub>)`;
  const a1 = q < 0 ? L : R(0, L + 3);
  return mc(
    `A sequence is defined by a<sub>1</sub> = ${a1} and a<sub>n+1</sub> = ${rhs} for n ≥ 1. It converges. What is its limit?`,
    String(L),
    [String(-r), 'The sequence diverges.', String(L + r), String(p)],
    [
      `If a<sub>n</sub> → L then a<sub>n+1</sub> → L too, so L = ${rhs.replace(/a<sub>n<\/sub>/g, 'L')}.`,
      `Squaring: L² ${q > 0 ? '−' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}L − ${p} = 0, i.e. (L − ${L})(L + ${r}) = 0.`,
      `Every term is a square root, so a<sub>n</sub> ≥ 0 and L ≥ 0. Reject L = −${r}: the limit is ${L}.`
    ],
    'Take the limit of both sides, solve, then use the sign of the terms to pick a root.'
  );
}
const MCT_MC = [
  {
    q: 'Suppose {a<sub>n</sub>} is increasing. Which extra condition guarantees that it converges?',
    a: '{a<sub>n</sub>} is bounded above.',
    w: [
      '{a<sub>n</sub>} is bounded below.',
      '{a<sub>n</sub>} has a greatest lower bound.',
      '{a<sub>n</sub>} is monotonic.'
    ],
    e: 'Monotone Convergence Theorem: increasing and bounded above ⇒ converges (to its least upper bound). An increasing sequence is automatically bounded below by a₁, so that adds nothing.'
  },
  {
    q: 'Which statement is true for every sequence?',
    a: 'If it converges, then it is bounded.',
    w: [
      'If it is bounded, then it converges.',
      'If it is increasing, then it diverges to ∞.',
      'If it is bounded below, then it has a limit.'
    ],
    e: 'Convergent ⇒ bounded is a theorem. The converse fails: (−1)ⁿ is bounded but diverges.'
  },
  {
    q: 'To use the MCT on a recursively defined increasing sequence, the part students most often skip is…',
    a: 'proving it is bounded above, with a specific bound U and an induction.',
    w: ['proving it is increasing.', 'finding a₁.', 'showing the limit is positive.'],
    e: 'You need both monotone and bounded. The bound must be a specific number, proved for all n by induction: base case a₁ ≤ U, then a<sub>k</sub> ≤ U ⇒ a<sub>k+1</sub> ≤ U.'
  },
  {
    q: 'A decreasing sequence with every term positive…',
    a: 'converges, but its limit could be any number ≥ 0.',
    w: ['converges to 0.', 'might diverge to −∞.', 'converges to its first term.'],
    e: 'Decreasing and bounded below by 0 ⇒ converges to its greatest lower bound, which is ≥ 0 but need not be 0 (e.g. 1 + 1/n → 1).'
  }
];
const DEFS = [
  [
    'lim<sub>x→a</sub> f(x) = ∞',
    'For every M ∈ ℝ there is δ &gt; 0 such that if 0 &lt; |x − a| &lt; δ, then f(x) &gt; M.',
    [
      'There is M ∈ ℝ such that for every δ &gt; 0, if 0 &lt; |x − a| &lt; δ, then f(x) &gt; M.',
      'For every δ &gt; 0 there is M ∈ ℝ such that if 0 &lt; |x − a| &lt; δ, then f(x) &gt; M.',
      'For every ε &gt; 0 there is M ∈ ℝ such that if x &gt; M, then |f(x)| &lt; ε.',
      'For every M ∈ ℝ there is δ &gt; 0 such that if |x − a| &lt; δ, then |f(x)| &lt; M.'
    ]
  ],
  [
    'lim<sub>x→∞</sub> f(x) = L',
    'For every ε &gt; 0 there is N ∈ ℝ such that if x &gt; N, then |f(x) − L| &lt; ε.',
    [
      'There is ε &gt; 0 such that for every N, if x &gt; N, then |f(x) − L| &lt; ε.',
      'For every ε &gt; 0 there is δ &gt; 0 such that if 0 &lt; |x| &lt; δ, then |f(x) − L| &lt; ε.',
      'For every N there is ε &gt; 0 such that if x &gt; N, then |f(x) − L| &lt; ε.',
      'For every ε &gt; 0 there is N such that if |f(x) − L| &lt; ε, then x &gt; N.'
    ]
  ],
  [
    'lim<sub>x→a</sub> f(x) = L',
    'For every ε &gt; 0 there is δ &gt; 0 such that if 0 &lt; |x − a| &lt; δ, then |f(x) − L| &lt; ε.',
    [
      'For every δ &gt; 0 there is ε &gt; 0 such that if 0 &lt; |x − a| &lt; δ, then |f(x) − L| &lt; ε.',
      'There is δ &gt; 0 such that for every ε &gt; 0, if 0 &lt; |x − a| &lt; δ, then |f(x) − L| &lt; ε.',
      'For every ε &gt; 0 there is δ &gt; 0 such that if |f(x) − L| &lt; ε, then 0 &lt; |x − a| &lt; δ.',
      'For every ε &gt; 0 there is δ &gt; 0 such that if |x − a| &lt; ε, then |f(x) − L| &lt; δ.'
    ]
  ],
  [
    'lim<sub>x→−∞</sub> f(x) = −∞',
    'For every M ∈ ℝ there is N ∈ ℝ such that if x &lt; N, then f(x) &lt; M.',
    [
      'For every M there is N such that if x &gt; N, then f(x) &lt; M.',
      'There is M such that for every N, if x &lt; N, then f(x) &lt; M.',
      'For every M there is N such that if x &lt; N, then f(x) &gt; M.',
      'For every ε &gt; 0 there is N such that if x &lt; N, then |f(x)| &lt; ε.'
    ]
  ]
];
function gDefs() {
  const [lim, right, wrong] = pick(DEFS);
  return mc(
    `Which of the following is equivalent to ${lim}?`,
    right,
    wrong,
    [
      `${right}`,
      'Check three things: the order of the quantifiers (the challenge ε or M comes first, the response δ or N second), which variable is near what, and the direction of the final inequality.'
    ],
    'The "for every" quantity is the target you must hit; the "there is" quantity is what you get to choose.'
  );
}
function gSeqChar() {
  const c = R(1, 5);
  const fs = [
    [`ln(x − ${c})`, 'diverges to −∞'],
    [`1/(x − ${c})`, 'diverges to +∞']
  ];
  const [f, beh] = pick(fs);
  const right = pick([
    `x<sub>n</sub> = ${c} + e<sup>−n</sup>`,
    `x<sub>n</sub> = ${c} + 1/n`,
    `x<sub>n</sub> = ${c} + 1/n²`
  ]);
  return mc(
    `Which sequence {x<sub>n</sub>} lets you prove, using sequences, that lim<sub>x→${c}<sup>+</sup></sub> ${f} is not a real number?`,
    right,
    [`x<sub>n</sub> = ${c} − 1/n`, `x<sub>n</sub> = ${c} + n`, `x<sub>n</sub> = 1/n`, `x<sub>n</sub> = ${c}`],
    [
      `You need x<sub>n</sub> → ${c} with x<sub>n</sub> &gt; ${c} (inside the domain, approaching from the right) and x<sub>n</sub> ≠ ${c}.`,
      `For ${right.replace('x<sub>n</sub> = ', '')}, f(x<sub>n</sub>) ${beh}, so the limit can't be a real number.`,
      `${c} − 1/n approaches from the wrong side (outside the domain); ${c} + n doesn't approach ${c}.`
    ],
    'The sequence must approach the point from the side the limit is taken on, and never equal it.'
  );
}
function gChainT() {
  const k = R(2, 5),
    m = R(2, 4);
  const right = `${k}e<sup>${k}t</sup>/(1 + e<sup>${k * m}t</sup>)`;
  return mc(
    `f is a differentiable function of x, and x = e<sup>${k}t</sup>. If df/dx = 1/(1 + x<sup>${m}</sup>), what is df/dt?`,
    right,
    [
      `e<sup>${k}t</sup>/(1 + e<sup>${k * m}t</sup>)`,
      `${k}e<sup>${k}t</sup>/(1 + e<sup>${k + m}t</sup>)`,
      `−${m}x<sup>${m - 1}</sup>/(1 + x<sup>${m}</sup>)²`,
      `1/(1 + e<sup>${k * m}t</sup>)`
    ],
    [
      `Chain rule: df/dt = (df/dx)(dx/dt).`,
      `dx/dt = ${k}e<sup>${k}t</sup>, and x<sup>${m}</sup> = e<sup>${k * m}t</sup>.`,
      `df/dt = ${right}.`
    ],
    'df/dt = (df/dx)·(dx/dt), then write everything in t.'
  );
}
function gIndet() {
  const IND = ['0/0', '∞/∞', '0·∞', '∞ − ∞', '0<sup>0</sup>', '1<sup>∞</sup>', '∞<sup>0</sup>'],
    NOT = [
      ['0<sup>∞</sup>', 'it tends to 0'],
      ['∞·∞', 'it tends to ∞'],
      ['∞ + ∞', 'it tends to ∞'],
      ['0/∞', 'it tends to 0'],
      ['∞<sup>∞</sup>', 'it tends to ∞'],
      ['1/0<sup>+</sup>', 'it tends to +∞']
    ];
  const [n, why] = pick(NOT);
  return mc(
    'Which of the following is <b>not</b> an indeterminate form?',
    n,
    shuffle(IND).slice(0, 4),
    [
      `${n} is not indeterminate: ${why}, whatever functions produce it.`,
      'The seven indeterminate forms are 0/0, ∞/∞, 0·∞, ∞ − ∞, 0⁰, 1^∞ and ∞⁰.'
    ],
    "Indeterminate means the form alone doesn't decide the limit."
  );
}
function gSDT() {
  const FAIL = [
      ['x<sup>6/7</sup>', 'f′(0) does not exist, so f″(0) does not exist'],
      ['x<sup>4/3</sup>', 'f″(x) = (4/9)x<sup>−2/3</sup> is undefined at 0'],
      ['x<sup>7/3</sup>', 'f″(0) = 0, so the test is inconclusive'],
      ['x<sup>4</sup>', 'f″(0) = 0, so the test is inconclusive'],
      ['x<sup>3</sup>', 'f″(0) = 0, so the test is inconclusive'],
      ['x<sup>5/3</sup>', 'f″(x) = (10/9)x<sup>−1/3</sup> is undefined at 0']
    ],
    OK = [
      ['x<sup>2</sup> + x<sup>4</sup>', 'f″(0) = 2 &gt; 0, a local min'],
      ['cos x', 'f″(0) = −1 &lt; 0, a local max'],
      ['x<sup>2</sup> − x<sup>3</sup>', 'f″(0) = 2 &gt; 0, a local min'],
      ['e<sup>x²</sup>', 'f″(0) = 2 &gt; 0, a local min']
    ];
  const none = Math.random() < 0.35;
  const fails = shuffle(FAIL).slice(0, 3);
  if (none)
    return mc(
      'For which function is x = 0 a critical point that the Second Derivative Test can classify as a local max or min?',
      'None of the above',
      fails.map(f => `f(x) = ${f[0]}`),
      [...fails.map(f => `${f[0]}: ${f[1]}.`), 'The test needs f′(0) = 0 and f″(0) to exist and be nonzero.'],
      'Compute f″(0) for each. The test only works when it exists and is not zero.',
      { n: 4, keep: false }
    );
  const ok = pick(OK);
  return mc(
    'For which function is x = 0 a critical point that the Second Derivative Test can classify as a local max or min?',
    `f(x) = ${ok[0]}`,
    fails.map(f => `f(x) = ${f[0]}`),
    [`${ok[0]}: f′(0) = 0 and ${ok[1]}.`, ...fails.map(f => `${f[0]}: ${f[1]}.`)],
    'The test needs f′(0) = 0 and f″(0) to exist and be nonzero.'
  );
}
function gCritDNE() {
  const a = pick([5, 10, 15]),
    c = (2 * a) / 5;
  return mc(
    `What are all the critical numbers of f(x) = x<sup>2/3</sup>(x − ${a})?`,
    `x = 0 and x = ${c}`,
    [`x = ${c} only`, `x = 0 only`, `x = 0 and x = ${a}`, `x = ${a} and x = ${c}`],
    [
      `f′(x) = (2/3)x<sup>−1/3</sup>(x − ${a}) + x<sup>2/3</sup> = (5x − ${2 * a})/(3x<sup>1/3</sup>).`,
      `f′(x) = 0 at x = ${c}. f′ does not exist at x = 0, which is in the domain of f.`,
      'Both are critical numbers. Forgetting where f′ does not exist is the classic slip.'
    ],
    'Critical numbers: f′ = 0, or f′ does not exist while f does.'
  );
}
function gAbsExt() {
  const k = pick([1, 2]),
    b = pick(k === 1 ? [2, 3] : [3, 4]);
  const f = x => x ** 3 - 3 * k * k * x;
  const vals = [
    [0, f(0)],
    [k, f(k)],
    [b, f(b)]
  ];
  const mx = vals.reduce((a, c) => (c[1] > a[1] ? c : a)),
    mn = vals.reduce((a, c) => (c[1] < a[1] ? c : a));
  const askMax = Math.random() < 0.5;
  const ans = askMax ? mx : mn;
  return mc(
    `What is the absolute ${askMax ? 'maximum' : 'minimum'} value of f(x) = x<sup>3</sup> − ${3 * k * k}x on [0, ${b}]?`,
    String(ans[1]),
    uniq([String(f(-k)), String(askMax ? mn[1] : mx[1]), String(f(k)), String(f(b)), '0', String(-f(b))]).filter(
      x => x !== String(ans[1])
    ),
    [
      `f′(x) = 3x² − ${3 * k * k} = 0 at x = ±${k}. Only x = ${k} is in [0, ${b}]: x = −${k} must be ignored.`,
      `Check: f(0) = 0, f(${k}) = ${f(k)}, f(${b}) = ${f(b)}.`,
      `Absolute ${askMax ? 'max' : 'min'} = ${ans[1]}.`
    ],
    'Closed interval method: critical points inside the interval plus the endpoints.'
  );
}
function gLinErr() {
  const a = pick([4, 9, 16, 25]),
    h = pick([0.1, 0.2, 0.3, 0.5]);
  const s = Math.sqrt(a);
  const M = 1 / (4 * s ** 3),
    B = (M / 2) * h * h;
  return nq(
    `Use the linear approximation of f(x) = √x at a = ${a} to estimate √${a + h}. Using |f″(x)| ≤ M on [${a}, ${a + h}], what is the best error bound from |error| ≤ (M/2)(x − a)²?`,
    B,
    {
      s: 3,
      pos: true,
      wrong: [(1 / (2 * s) / 2) * h * h, M * h * h, (M / 2) * h, B * 4],
      steps: [
        `f″(x) = −1/(4x<sup>3/2</sup>). On [${a}, ${a + h}], |f″| is largest at x = ${a}: M = 1/(4·${s ** 3}) = ${sig(M, 3)}.`,
        `|error| ≤ (${sig(M, 3)}/2)(${h})² = ${sig(B, 3)}.`,
        'Use f″, not f′, and square (x − a).'
      ],
      hint: 'Find the largest value of |f″| on the interval between a and x.'
    }
  );
}
function gDelta() {
  const a = R(1, 5),
    K = 2 * a + 1;
  const right = `δ = min{1, ε/${K}}`;
  return mc(
    `To prove lim<sub>x→${a}</sub> x² = ${a * a} from the definition, you write |x² − ${a * a}| = |x − ${a}||x + ${a}|. Which choice of δ works?`,
    right,
    [`δ = ε/${K}`, `δ = ε/(x + ${a})`, `δ = min{1, ε}`, `δ = ${K}ε`],
    [
      `First restrict |x − ${a}| &lt; 1, so ${a - 1} &lt; x &lt; ${a + 1} and |x + ${a}| &lt; ${K}.`,
      `Then |x² − ${a * a}| &lt; ${K}|x − ${a}| &lt; ε when |x − ${a}| &lt; ε/${K}.`,
      `Both conditions are needed, so δ = min{1, ε/${K}}. δ can't depend on x, and without the min the bound |x + ${a}| &lt; ${K} isn't justified.`
    ],
    'Bound the "other" factor by first forcing δ ≤ 1.'
  );
}
function gSqrtAsym() {
  const a = R(1, 5),
    c = pick([1, 4, 9, 16]),
    b = R(1, 9),
    d = R(1, 9);
  const s = Math.sqrt(c);
  const L = frt(a, s);
  const Lm = frt(-a, s);
  return mc(
    `Find lim<sub>x→∞</sub> and lim<sub>x→−∞</sub> of f(x) = (${a === 1 ? '' : a}x + ${b})/√(${c === 1 ? '' : c}x² + ${d}).`,
    `${L} and ${Lm}`,
    [`${L} and ${L}`, `${Lm} and ${L}`, `${frt(a, c)} and ${frt(-a, c)}`, `0 and 0`],
    [
      `Divide by √(x²) = |x|, not x.`,
      `As x → ∞, |x| = x: limit ${a}/√${c} = ${L}.`,
      `As x → −∞, |x| = −x, so the top becomes −(${a} + ${b}/x): limit ${Lm}.`
    ],
    '√(x²) = |x|. For x &lt; 0 that is −x.'
  );
}
const ROOT1 = [
  {
    q: 'To prove that x³ + x + c = 0 has exactly one real root, which combination is needed?',
    a: "The IVT to show a root exists, and Rolle's Theorem (or the MVT) to show there can't be two.",
    w: ['The IVT alone.', "Rolle's Theorem alone.", 'The EVT to show a root exists.'],
    e: '"Exactly one" is two claims. Existence: IVT on a sign change. Uniqueness: two roots would give f′(c) = 0 by Rolle, but f′(x) = 3x² + 1 &gt; 0.'
  },
  {
    q: 'Before applying the MVT to f on [a, b], you must check that…',
    a: 'f is continuous on [a, b] and differentiable on (a, b).',
    w: [
      'f is differentiable on [a, b] and f(a) = f(b).',
      'f is continuous on (a, b) only.',
      'f is increasing on [a, b].'
    ],
    e: 'Those are the MVT hypotheses. Rolle adds f(a) = f(b). Not stating them costs marks.'
  },
  {
    q: 'f is continuous on [1, 3] with f(1) = −2 and f(3) = 5. Which conclusion is justified?',
    a: 'f(c) = 0 for some c in (1, 3).',
    w: ['f′(c) = 7/2 for some c in (1, 3).', 'f is increasing on [1, 3].', 'f has exactly one root in (1, 3).'],
    e: "IVT needs only continuity on the closed interval and a sign change. The MVT conclusion needs differentiability, which isn't given."
  }
];
xAdd('m137', 'sup', 0.45, gRecLim, xBank(MCT_MC));
xAdd('m137', 'rec', 0.35, gRecLim);
xAdd('m137', 'liminf', 0.4, gSqrtAsym, gDefs);
xAdd('m137', 'onesided', 0.3, gDefs);
xAdd('m137', 'seqchar', 0.5, gSeqChar);
xAdd('m137', 'rules', 0.25, gChainT);
xAdd('m137', 'related', 0.25, gChainT);
xAdd('m137', 'lhop', 0.35, gIndet);
xAdd('m137', 'crit', 0.5, gCritDNE, gSDT);
xAdd('m137', 'absext', 0.4, gAbsExt);
xAdd('m137', 'linerr', 0.4, gLinErr);
xAdd('m137', 'mvtb', 0.45, xBank(ROOT1));
xAdd('m137', 'evt', 0.4, xBank(ROOT1));
xNode('m137', 'lim', { id: 'epsd', name: 'ε–δ Proofs', icon: '🎯', gen: mix(gDelta, gDefs) }, 'limalg');

// ======================================================================
// MATH 135
// ======================================================================
const THM = {
  TD: 'Transitivity of Divisibility (TD)',
  DIC: 'Divisibility of Integer Combinations (DIC)',
  BBD: 'Bounds By Divisibility (BBD)',
  GCDWR: 'GCD With Remainders (GCD WR)',
  GCDCT: 'GCD Characterization Theorem (GCD CT)',
  BL: "Bézout's Lemma (BL)",
  CAD: 'Coprimeness and Divisibility (CAD)',
  EL: "Euclid's Lemma (EL)",
  CD: 'Congruence Divide (CD)',
  CP: 'Congruence Power (CP)',
  FLT: "Fermat's Little Theorem (FℓT)",
  SMT: 'Splitting the Modulus Theorem (SMT)',
  CRT: 'Chinese Remainder Theorem (CRT)',
  LCT: 'Linear Congruence Theorem (LCT)',
  DMT: "De Moivre's Theorem (DMT)",
  TIQ: 'Triangle Inequality (TIQ)',
  CCT: 'Coprimeness Characterization Theorem (CCT)'
};
const STEPS = [
  () => {
    const a = pick([2, 3, 4, 5, 6, 7]),
      b = a * R(2, 6),
      c = b * R(2, 5);
    return [`Since ${a} | ${b} and ${b} | ${c}, we get ${a} | ${c}.`, 'TD'];
  },
  () => {
    const d = pick([3, 5, 7, 9, 11]),
      x = R(2, 7),
      y = R(2, 7);
    return [`Since ${d} | a and ${d} | b, we get ${d} | (${x}a − ${y}b).`, 'DIC'];
  },
  () => {
    const n = R(5, 40);
    return [`Since b | ${n} and ${n} ≠ 0, we get b ≤ ${n}.`, 'BBD'];
  },
  () => {
    const p = pick([5, 7, 11, 13]);
    return [`p = ${p} is prime, ${p} | ab and ${p} ∤ a. Therefore ${p} | b.`, 'EL'];
  },
  () => {
    const c = pick([8, 9, 10, 14, 15]);
    return [`${c} | 7k and gcd(7, ${c}) = 1. Therefore ${c} | k.`, 'CAD'];
  },
  () => {
    const a = R(10, 40),
      b = R(5, 9);
    return [`Since ${a} = ${Math.floor(a / b)}·${b} + ${a % b}, gcd(${a}, ${b}) = gcd(${b}, ${a % b}).`, 'GCDWR'];
  },
  () => {
    const d = pick([2, 3, 4]);
    return [
      `${d} is a common divisor of ${6 * d} and ${5 * d}, and ${6 * d}(1) + ${5 * d}(−1) = ${d}. Therefore gcd(${6 * d}, ${5 * d}) = ${d}.`,
      'GCDCT'
    ];
  },
  () => [`gcd(a, b) = 1, so there are integers s and t with as + bt = 1.`, pick(['CCT', 'BL'])],
  () => {
    const m = pick([9, 12, 14, 16, 20]),
      c = pick([5, 7, 11].filter(c => gcd(c, m) === 1));
    return [`${c}x ≡ ${c}y (mod ${m}) and gcd(${c}, ${m}) = 1, so x ≡ y (mod ${m}).`, 'CD'];
  },
  () => {
    const m = pick([7, 9, 11]),
      r = R(2, 4),
      e = R(3, 6);
    return [`Since a ≡ ${r} (mod ${m}), a<sup>${e}</sup> ≡ ${r}<sup>${e}</sup> (mod ${m}).`, 'CP'];
  },
  () => {
    const p = pick([7, 11, 13, 17]);
    return [`${p} is prime and ${p} ∤ a, so a<sup>${p - 1}</sup> ≡ 1 (mod ${p}).`, 'FLT'];
  },
  () => {
    const [p, q] = pick([
        [5, 7],
        [3, 8],
        [4, 9],
        [7, 11]
      ]),
      r = R(1, 3);
    return [
      `Since x ≡ ${r} (mod ${p}) and x ≡ ${r} (mod ${q}) with gcd(${p}, ${q}) = 1, x ≡ ${r} (mod ${p * q}).`,
      'SMT'
    ];
  },
  () => {
    const m = pick([12, 15, 18, 20]),
      a = pick([4, 6, 9, 10].filter(a => gcd(a, m) > 1));
    const d = gcd(a, m);
    return [
      `gcd(${a}, ${m}) = ${d}, and ${d} ∤ ${d * R(1, 3) + 1}, so ${a}x ≡ ${d * R(1, 3) + 1} (mod ${m}) has no solution.`,
      'LCT'
    ];
  },
  () => {
    const n = R(3, 8);
    return [`(cos θ + i sin θ)<sup>${n}</sup> = cos ${n}θ + i sin ${n}θ.`, 'DMT'];
  },
  () => [`|z + w| ≤ |z| + |w|.`, 'TIQ']
];
function gThm() {
  const [step, key] = pick(STEPS)();
  const wrong = shuffle(
    Object.keys(THM).filter(k => k !== key && !(key === 'CCT' && k === 'BL') && !(key === 'BL' && k === 'CCT'))
  )
    .slice(0, 3)
    .map(k => THM[k]);
  return mc(
    `In a proof, which result justifies this step?<div class="sys">${step}</div>`,
    THM[key],
    wrong,
    [
      `This is ${THM[key]}.`,
      'On the final, every step that uses a proposition should name it. The reference sheet lists these names, but you have to recognize when each one applies.'
    ],
    'Look at the hypotheses the step uses (divides, prime, gcd = 1, congruence, modulus) and match them to a theorem.'
  );
}
function gLctCount() {
  const m = pick([12, 14, 15, 18, 20, 21, 24, 28, 30]);
  let a;
  do {
    a = R(2, m - 1);
  } while (gcd(a, m) === 1 && Math.random() < 0.6);
  const d = gcd(a, m);
  const c = Math.random() < 0.7 ? d * R(1, Math.floor((m - 1) / d)) : R(1, m - 1);
  const n = c % d === 0 ? d : 0;
  return nq(`How many solutions does ${a}x ≡ ${c} (mod ${m}) have, counted as residues 0 ≤ x &lt; ${m}?`, n, {
    int: true,
    nonneg: true,
    wrong: [1, d, 0, m / d, n + 1].filter(x => x !== n),
    steps: [
      `d = gcd(${a}, ${m}) = ${d}.`,
      c % d === 0
        ? `${d} | ${c}, so by LCT there are solutions, and they form one class mod ${m / d}. That is ${d} residues mod ${m}.`
        : `${d} ∤ ${c}, so by LCT there are no solutions.`
    ],
    hint: 'LCT: solvable iff d | c, and then there are exactly d solutions mod m.'
  });
}
function gDivCount() {
  const ps = shuffle([2, 3, 5, 7])
    .slice(0, R(2, 3))
    .sort((a, b) => a - b);
  const es = ps.map(() => R(1, 4));
  const n = ps.reduce((a, p, i) => a * p ** es[i], 1);
  const cnt = es.reduce((a, e) => a * (e + 1), 1);
  return nq(
    `How many positive divisors does n = ${ps.map((p, i) => `${p}<sup>${es[i]}</sup>`).join(' · ')} have?`,
    cnt,
    {
      int: true,
      pos: true,
      wrong: [es.reduce((a, e) => a * e, 1), es.reduce((a, e) => a + e, 0) + 1, cnt * 2, cnt - 1],
      steps: [
        'By DFPF, a positive divisor is ∏ p<sup>β</sup> with 0 ≤ β ≤ α for each prime.',
        `Each exponent has α + 1 choices: ${es.map(e => e + 1).join(' × ')} = ${cnt}.`
      ],
      hint: 'Count the choices for each exponent, including 0.'
    }
  );
}
xNode('m135', 'proofs', { id: 'thm', name: 'Name That Theorem', icon: '📜', gen: gThm }, 'prooflab');
xAdd('m135', 'lct', 0.35, gLctCount);
xAdd('m135', 'ufc', 0.4, gDivCount);
xAdd('m135', 'gcdprops', 0.3, gThm);
xAdd('m135', 'err', 0.25, gThm);
function gCircK() {
  const v = R(0, 2);
  const r = round(R(5, 60) / 10, 1);
  if (v === 0) {
    const rpm = R(20, 300);
    const w = (rpm * 2 * Math.PI) / 60,
      a = w * w * r;
    return pn(
      `A point ${r} m from the axis of a wheel turning at a steady ${rpm} rev/min. What is its centripetal acceleration?`,
      a,
      'm/s²',
      [rpm * rpm * r, w * r, a / (2 * Math.PI), a * 2],
      [`ω = ${rpm} × 2π/60 = ${sig(w, 3)} rad/s.`, `a<sub>c</sub> = ω²r = v²/r = ${sig(a, 3)} m/s².`],
      'Convert rev/min to rad/s first.'
    );
  }
  if (v === 1) {
    const T = round(R(5, 60) / 10, 1);
    const vv = (2 * Math.PI * r) / T;
    return pn(
      `An object moves at constant speed around a circle of radius ${r} m, taking ${T} s per lap. What is its speed?`,
      vv,
      'm/s',
      [r / T, (Math.PI * r) / T, (2 * Math.PI * T) / r, (vv * vv) / r],
      [`One lap is 2πr = ${sig(2 * Math.PI * r, 3)} m.`, `v = 2πr/T = ${sig(vv, 3)} m/s.`]
    );
  }
  const vv = R(5, 30),
    k = pick([2, 3]),
    R1 = R(20, 120) * k,
    R2 = R1 / k;
  return pn(
    `A car takes a curve of radius ${R1} m at ${vv} m/s, then a curve of radius ${R2} m at the same speed. What is its centripetal acceleration on the second curve?`,
    (vv * vv) / R2,
    'm/s²',
    [(vv * vv) / R1, ((vv * vv) / R1) * k * k, vv / R2, (vv * vv * R2) / 100],
    [
      `a = v²/r. Same v, radius divided by ${k}: a is multiplied by ${k}.`,
      `a = ${vv}²/${R2} = ${sig((vv * vv) / R2, 3)} m/s².`
    ]
  );
}
xAdd('phys', 'circ', 0.5, gCircK);
