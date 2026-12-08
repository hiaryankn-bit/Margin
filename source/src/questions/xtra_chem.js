// ===== Extra question generators and bank items for CHEM 120 (course id 'chem') =====
// Owner: the CHEM 120 squad. This file also covers chlab (CHEM 120L) and phlab (PHYS 121L).
// Loads after every course file and before questions/examfmt, so topics extended here still get the course's
// real test format applied. Use xAdd(cid, nodeId, weight, ...generators) and xNode(cid, worldId, node, after)
// from questions/examx.js to extend topics; never edit other files.

// ======================================================================
// Shared helpers for this file (all names start with xc / XC)
// ======================================================================
const xcCo = n => (n > 1 ? n + ' ' : '');
const xcPairs = (a, b) => `${a} and ${b}`;
// "Which one statement is correct / incorrect" from pools of [text, why]
function xcStmts(T, F, ask) {
  const askT = ask == null ? Math.random() < 0.5 : ask;
  const key = pick(askT ? T : F);
  const oth = shuffle((askT ? F : T).slice()).slice(0, 4);
  return mc(
    `Which <b>one</b> of the following statements is <b>${askT ? 'correct' : 'incorrect'}</b>?`,
    key[0],
    oth.map(s => s[0]),
    [
      `<b>${askT ? 'Correct' : 'Incorrect'}:</b> ${key[0]} ${key[1]}`,
      ...oth.map(s => `<b>${askT ? 'Incorrect' : 'Correct'}:</b> ${s[0]} ${s[1]}`)
    ],
    'Judge each statement on its own, then pick the one that stands apart.'
  );
}

// ======================================================================
// 1. Precipitation & net ionic equations (solubility-rule engine)
// ======================================================================
const XC_CAT = [
  { id: 'Na', f: 'Na', q: 1 },
  { id: 'K', f: 'K', q: 1 },
  { id: 'NH4', f: 'NH4', q: 1, poly: true },
  { id: 'Ag', f: 'Ag', q: 1 },
  { id: 'Pb', f: 'Pb', q: 2 },
  { id: 'Ba', f: 'Ba', q: 2 },
  { id: 'Ca', f: 'Ca', q: 2 },
  { id: 'Cu', f: 'Cu', q: 2 },
  { id: 'Mg', f: 'Mg', q: 2 },
  { id: 'Zn', f: 'Zn', q: 2 },
  { id: 'Fe2', f: 'Fe', q: 2 },
  { id: 'Fe3', f: 'Fe', q: 3 },
  { id: 'Al', f: 'Al', q: 3 }
];
const XC_AN = [
  { id: 'NO3', f: 'NO3', q: 1, poly: true },
  { id: 'Cl', f: 'Cl', q: 1 },
  { id: 'Br', f: 'Br', q: 1 },
  { id: 'I', f: 'I', q: 1 },
  { id: 'SO4', f: 'SO4', q: 2, poly: true },
  { id: 'CO3', f: 'CO3', q: 2, poly: true },
  { id: 'PO4', f: 'PO4', q: 3, poly: true },
  { id: 'OH', f: 'OH', q: 1, poly: true },
  { id: 'S', f: 'S', q: 2 },
  { id: 'CH3COO', f: 'CH3COO', q: 1, poly: true }
];
const xcC = id => XC_CAT.find(c => c.id === id);
const xcA = id => XC_AN.find(a => a.id === id);
// combinations we never use: ambiguous solubility, redox, hydrolysis or gas formation
const XC_BAD = new Set(
  (
    'Ag|SO4 Ag|CH3COO Ag|OH Ca|SO4 Ca|OH Fe3|I Fe3|S Fe3|CO3 Fe3|CH3COO Cu|I Al|CO3 Al|S Al|CH3COO NH4|OH Mg|S Ca|S Ba|S ' +
    'Cu|CO3'
  ).split(' ')
);
const xcOk = (c, a) => !XC_BAD.has(c.id + '|' + a.id);
const xcG1 = c => c.id === 'Na' || c.id === 'K' || c.id === 'NH4';
function xcSol(c, a) {
  if (xcG1(c)) return true;
  if (a.id === 'NO3' || a.id === 'CH3COO') return true;
  if (['Cl', 'Br', 'I'].includes(a.id)) return !['Ag', 'Pb'].includes(c.id);
  if (a.id === 'SO4') return !['Ba', 'Pb', 'Ca'].includes(c.id);
  if (a.id === 'OH') return c.id === 'Ba';
  return false; // CO3, PO4, S: soluble only with group 1 / NH4 (handled above)
}
function xcRule(c, a) {
  const sol = xcSol(c, a);
  if (xcG1(c)) return 'Salts of Na⁺, K⁺ and NH₄⁺ are always soluble.';
  if (a.id === 'NO3' || a.id === 'CH3COO') return 'All nitrates and acetates are soluble.';
  if (['Cl', 'Br', 'I'].includes(a.id))
    return `Chlorides, bromides and iodides are soluble except with Ag⁺ and Pb²⁺, so this one is ${sol ? 'soluble' : 'insoluble'}.`;
  if (a.id === 'SO4')
    return `Sulfates are soluble except with Ba²⁺ and Pb²⁺ (and Sr²⁺, Ca²⁺), so this one is ${sol ? 'soluble' : 'insoluble'}.`;
  if (a.id === 'OH')
    return `Hydroxides are insoluble except with Group 1, NH₄⁺ and Ba²⁺, so this one is ${sol ? 'soluble' : 'insoluble'}.`;
  return 'Carbonates, phosphates and sulfides are insoluble except with Group 1 and NH₄⁺.';
}
const xcCnt = (c, a) => {
  const g = gcd(c.q, a.q);
  return { nc: a.q / g, na: c.q / g };
};
function xcF(c, a) {
  const { nc, na } = xcCnt(c, a);
  const cs = c.poly && nc > 1 ? `(${c.f})${nc}` : c.f + (nc > 1 ? nc : '');
  const as = a.poly && na > 1 ? `(${a.f})${na}` : a.f + (na > 1 ? na : '');
  return cs + as;
}
const xcSalt = (c, a) => CF(xcF(c, a));
const xcIon = (i, cat) => sp(i.f, cat ? i.q : -i.q);
const xcIonT = (i, cat, n) => `${xcCo(n)}${xcIon(i, cat)}(aq)`;
const xcName = (c, a) => xcSalt(c, a);
// random mixing of two soluble salts A-X and B-Y; want = exact number of insoluble products (undefined = any)
function xcMix(want) {
  for (let t = 0; t < 20000; t++) {
    const A = pick(XC_CAT),
      B = pick(XC_CAT),
      X = pick(XC_AN),
      Y = pick(XC_AN);
    if (A.f === B.f || X.id === Y.id) continue;
    if (!xcOk(A, X) || !xcOk(B, Y) || !xcOk(A, Y) || !xcOk(B, X)) continue;
    if (!xcSol(A, X) || !xcSol(B, Y)) continue;
    if ((A.id === 'NH4' && (X.id === 'OH' || Y.id === 'OH')) || (B.id === 'NH4' && (X.id === 'OH' || Y.id === 'OH')))
      continue;
    const s1 = xcSol(A, Y),
      s2 = xcSol(B, X);
    const np = (s1 ? 0 : 1) + (s2 ? 0 : 1);
    if (want !== undefined && np !== want) continue;
    return { A, B, X, Y, solAY: s1, solBX: s2, np };
  }
  return want === 1 ? xcMix(undefined) : xcMix(1);
}
const xcMixOne = () => xcMix(1) || xcMix(1);
// balanced molecular equation coefficients for AX + BY -> AY + BX
function xcBal(m) {
  const { A, B, X, Y } = m;
  const s1 = xcCnt(A, X),
    s2 = xcCnt(B, Y),
    p1 = xcCnt(A, Y),
    p2 = xcCnt(B, X);
  let best = null;
  for (let a1 = 1; a1 <= 12; a1++)
    for (let a2 = 1; a2 <= 12; a2++)
      for (let b1 = 1; b1 <= 12; b1++)
        for (let b2 = 1; b2 <= 12; b2++) {
          if (a1 * s1.nc !== b1 * p1.nc) continue;
          if (a1 * s1.na !== b2 * p2.na) continue;
          if (a2 * s2.nc !== b2 * p2.nc) continue;
          if (a2 * s2.na !== b1 * p1.na) continue;
          const t = a1 + a2 + b1 + b2;
          if (!best || t < best.t) best = { a1, a2, b1, b2, t };
        }
  return best;
}
const xcMol = (m, bal) =>
  `${xcCo(bal.a1)}${xcSalt(m.A, m.X)}(aq) + ${xcCo(bal.a2)}${xcSalt(m.B, m.Y)}(aq) → ` +
  `${xcCo(bal.b1)}${xcSalt(m.A, m.Y)}(${m.solAY ? 'aq' : 's'}) + ${xcCo(bal.b2)}${xcSalt(m.B, m.X)}(${m.solBX ? 'aq' : 's'})`;
// the single precipitate of a one-precipitate mix: {c, a, formula, other}
function xcPpt(m) {
  return m.solAY
    ? { c: m.B, a: m.X, soluble: [m.A, m.Y], spect: [m.A, m.Y], ppIsAY: false }
    : { c: m.A, a: m.Y, soluble: [m.B, m.X], spect: [m.B, m.X], ppIsAY: true };
}
const xcNet = (c, a, state) => {
  const { nc, na } = xcCnt(c, a);
  return `${xcIonT(c, true, nc)} + ${xcIonT(a, false, na)} → ${xcSalt(c, a)}(${state || 's'})`;
};
const xcIonsLeft = (m, bal) => {
  const s1 = xcCnt(m.A, m.X),
    s2 = xcCnt(m.B, m.Y);
  return [
    xcIonT(m.A, true, bal.a1 * s1.nc),
    xcIonT(m.X, false, bal.a1 * s1.na),
    xcIonT(m.B, true, bal.a2 * s2.nc),
    xcIonT(m.Y, false, bal.a2 * s2.na)
  ];
};
const xcSolP = (m, bal, bump) => {
  // right side of the total ionic equation for a one-precipitate mix
  const p = xcPpt(m);
  const cat = p.soluble[0].q !== undefined && XC_CAT.includes(p.soluble[0]) ? p.soluble[0] : p.soluble[1];
  const an = XC_AN.includes(p.soluble[0]) ? p.soluble[0] : p.soluble[1];
  const b = p.ppIsAY ? bal.b2 : bal.b1;
  const bp = p.ppIsAY ? bal.b1 : bal.b2;
  const cn = xcCnt(cat, an);
  const parts = [
    `${xcCo(bp)}${xcSalt(p.c, p.a)}(s)`,
    xcIonT(cat, true, b * cn.nc + (bump === 'c' ? 1 : 0)),
    xcIonT(an, false, b * cn.na + (bump === 'a' ? 1 : 0))
  ];
  return parts.join(' + ');
};
function xcRuleSteps(m) {
  return [`Swap partners: ${xcSalt(m.A, m.Y)} (${xcRule(m.A, m.Y)}) and ${xcSalt(m.B, m.X)} (${xcRule(m.B, m.X)})`];
}
const xcMixText = m => `${xcSalt(m.A, m.X)}(aq) and ${xcSalt(m.B, m.Y)}(aq)`;

// 1a: what happens / what precipitates
function xcPrecWhat() {
  const r = Math.random();
  const m = r < 0.62 ? xcMix(1) : r < 0.8 ? xcMix(0) : xcMix(2);
  const stem = `Equal volumes of ${xcMixText(m)} are mixed. Which statement is correct?`;
  const AY = xcSalt(m.A, m.Y),
    BX = xcSalt(m.B, m.X),
    S1 = xcSalt(m.A, m.X),
    S2 = xcSalt(m.B, m.Y);
  const steps = [
    `Exchange partners: the possible products are ${AY} and ${BX}.`,
    `${AY}: ${xcRule(m.A, m.Y)}`,
    `${BX}: ${xcRule(m.B, m.X)}`
  ];
  if (m.np === 0)
    return mc(
      stem,
      'No precipitate forms; all ions stay dissolved',
      [`${AY} precipitates`, `${BX} precipitates`, `${AY} and ${BX} both precipitate`, `${S1} precipitates`],
      [...steps, 'Both possible products are soluble, so there is no net reaction.'],
      'Swap partners and check each new compound against the solubility rules.'
    );
  if (m.np === 2)
    return mc(
      stem,
      `Both ${AY} and ${BX} precipitate`,
      [`Only ${AY} precipitates`, `Only ${BX} precipitates`, 'No precipitate forms', `${S2} precipitates`],
      [...steps, 'Both possible products are insoluble, so two solids form.'],
      'Swap partners and check each new compound against the solubility rules.'
    );
  const P = m.solAY ? BX : AY,
    Sx = m.solAY ? AY : BX;
  return mc(
    stem,
    `${P} precipitates`,
    [`${Sx} precipitates`, `${AY} and ${BX} both precipitate`, 'No precipitate forms', `${S1} precipitates`],
    [...steps, `${P} is insoluble and ${Sx} stays dissolved.`],
    'Swap partners and check each new compound against the solubility rules.'
  );
}
// 1b: net ionic equation
function xcPrecNet() {
  const m = xcMixOne();
  const p = xcPpt(m),
    bal = xcBal(m);
  const { nc, na } = xcCnt(p.c, p.a);
  const sc = p.soluble.find(i => XC_CAT.includes(i)),
    sa = p.soluble.find(i => XC_AN.includes(i));
  const right = xcNet(p.c, p.a);
  const wrongs = [
    xcNet(sc, sa),
    xcMol(m, bal),
    `${xcIonsLeft(m, bal).join(' + ')} → ${xcSolP(m, bal)}`,
    xcNet(p.c, p.a, 'aq')
  ];
  if (nc !== na) wrongs.push(`${xcIonT(p.c, true, na)} + ${xcIonT(p.a, false, nc)} → ${xcSalt(p.c, p.a)}(s)`);
  if (nc > 1 || na > 1) wrongs.push(`${xcIonT(p.c, true, 1)} + ${xcIonT(p.a, false, 1)} → ${xcSalt(p.c, p.a)}(s)`);
  return mc(
    `Aqueous ${xcSalt(m.A, m.X)} is mixed with aqueous ${xcSalt(m.B, m.Y)}. What is the balanced <b>net ionic</b> equation?`,
    right,
    shuffle(wrongs),
    [
      ...xcRuleSteps(m),
      `Only ${xcSalt(p.c, p.a)} is insoluble, so it is the solid.`,
      `${xcSalt(p.c, p.a)} contains ${nc} ${xcIon(p.c, true)} and ${na} ${xcIon(p.a, false)} per formula unit (charges balance), so the ions need coefficients ${nc} and ${na}.`,
      `The ${sc.id === 'NH4' ? 'ammonium' : 'other'} ions ${xcIon(sc, true)} and ${xcIon(sa, false)} are spectators and are left out.`
    ],
    'Write the insoluble product, then only the ions that form it; balance atoms and charge.'
  );
}
// 1c: spectator ions
function xcPrecSpect() {
  const m = xcMixOne();
  const p = xcPpt(m);
  const ions = [
    [m.A, true],
    [m.X, false],
    [m.B, true],
    [m.Y, false]
  ];
  const key = ([i]) => i.id;
  const sp2 = p.soluble;
  const txt = ([i1, c1], [i2, c2]) => xcPairs(xcIon(i1, c1), xcIon(i2, c2));
  const isSp = x => sp2.some(s => s.id === key(x));
  const correct = ions.filter(isSp);
  const wrong = [];
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++) {
      if (isSp(ions[i]) && isSp(ions[j])) continue;
      wrong.push(txt(ions[i], ions[j]));
    }
  return mc(
    `Aqueous ${xcSalt(m.A, m.X)} and aqueous ${xcSalt(m.B, m.Y)} are mixed and a precipitate of ${xcSalt(p.c, p.a)} forms. Which two ions are the <b>spectator ions</b>?`,
    txt(correct[0], correct[1]),
    shuffle(wrong).slice(0, 5),
    [
      `The solid is ${xcSalt(p.c, p.a)}, so ${xcIon(p.c, true)} and ${xcIon(p.a, false)} take part in the reaction.`,
      `The ions that stay dissolved and unchanged are ${xcIon(correct[0][0], correct[0][1])} and ${xcIon(correct[1][0], correct[1][1])}: these are the spectators.`
    ],
    'Spectators are the ions that appear unchanged on both sides.'
  );
}
// 1d: total ionic equation
function xcPrecTotal() {
  const m = xcMixOne();
  const bal = xcBal(m);
  const left = xcIonsLeft(m, bal).join(' + ');
  const p = xcPpt(m);
  const allAq = (() => {
    const l1 = xcCnt(m.A, m.Y),
      l2 = xcCnt(m.B, m.X);
    return [
      xcIonT(m.A, true, bal.b1 * l1.nc),
      xcIonT(m.Y, false, bal.b1 * l1.na),
      xcIonT(m.B, true, bal.b2 * l2.nc),
      xcIonT(m.X, false, bal.b2 * l2.na)
    ].join(' + ');
  })();
  return mc(
    `Aqueous ${xcSalt(m.A, m.X)} is mixed with aqueous ${xcSalt(m.B, m.Y)}. Which is the balanced <b>total (complete) ionic</b> equation?`,
    `${left} → ${xcSolP(m, bal)}`,
    shuffle([
      xcNet(p.c, p.a),
      xcMol(m, bal),
      `${left} → ${allAq}`,
      `${left} → ${xcSolP(m, bal, 'c')}`,
      `${left} → ${xcSolP(m, bal, 'a')}`
    ]),
    [
      ...xcRuleSteps(m),
      `Write every soluble ionic compound as separate ions and keep the solid (${xcSalt(p.c, p.a)}) together.`,
      'Check atoms and charge on both sides; the spectator ions appear identically on both sides.'
    ],
    'Dissociate everything soluble, keep the solid whole.'
  );
}
// 1e: sum of coefficients
function xcPrecSum() {
  const m = xcMixOne();
  const p = xcPpt(m);
  const { nc, na } = xcCnt(p.c, p.a);
  const bal = xcBal(m);
  const molSum = bal.t;
  if (Math.random() < 0.5)
    return nq(
      `What is the sum of all coefficients (including 1s) in the balanced <b>net ionic</b> equation for mixing aqueous ${xcSalt(m.A, m.X)} and aqueous ${xcSalt(m.B, m.Y)}?`,
      nc + na + 1,
      {
        int: true,
        wrong: [nc + na, molSum, nc + na + 2, Math.max(1, nc + na - 1)],
        steps: [
          ...xcRuleSteps(m),
          `Net ionic: ${xcNet(p.c, p.a)}`,
          `Coefficients: ${nc} + ${na} + 1 = ${nc + na + 1}.`
        ],
        hint: 'Write the net ionic equation first, then add the coefficients.'
      }
    );
  return nq(
    `What is the sum of all coefficients (including 1s) in the balanced <b>molecular</b> equation for mixing aqueous ${xcSalt(m.A, m.X)} and aqueous ${xcSalt(m.B, m.Y)}?`,
    molSum,
    {
      int: true,
      wrong: [nc + na + 1, molSum + 1, molSum - 1, molSum + 2],
      steps: [`Balanced: ${xcMol(m, bal)}`, `Sum = ${bal.a1} + ${bal.a2} + ${bal.b1} + ${bal.b2} = ${molSum}.`],
      hint: 'Swap partners, then balance each ion.'
    }
  );
}
// 1f: moles / mass of precipitate, and leftover ion concentration
function xcPrecQuant() {
  const m = xcMixOne();
  const p = xcPpt(m);
  const s1 = { c: m.A, a: m.X, C: R(2, 10) / 20, V: R(2, 12) * 5 };
  const s2 = { c: m.B, a: m.Y, C: R(2, 10) / 20, V: R(2, 12) * 5 };
  const srcC = p.c === m.A ? s1 : s2,
    srcA = p.a === m.Y ? s2 : s1;
  const nCi = srcC.C * (srcC.V / 1000) * xcCnt(srcC.c, srcC.a).nc;
  const nAi = srcA.C * (srcA.V / 1000) * xcCnt(srcA.c, srcA.a).na;
  const { nc, na } = xcCnt(p.c, p.a);
  const eC = nCi / nc,
    eA = nAi / na;
  if (Math.abs(eC - eA) / Math.max(eC, eA) < 0.03) return xcPrecQuant();
  const ext = Math.min(eC, eA),
    limIsC = eC < eA;
  const P = xcF(p.c, p.a),
    mm = MM(P);
  const f = x => x.toFixed(3);
  const info =
    `${xcCo(1)}${s1.V} mL of ${f(s1.C)} M ${xcSalt(m.A, m.X)} is mixed with ${s2.V} mL of ${f(s2.C)} M ${xcSalt(m.B, m.Y)}.`.replace(
      /^/,
      ''
    );
  const steps0 = [
    ...xcRuleSteps(m),
    `The solid is ${xcSalt(p.c, p.a)}; net ionic: ${xcNet(p.c, p.a)}`,
    `Moles of ${xcIon(p.c, true)} = ${f(srcC.C)} M × ${srcC.V / 1000} L × ${xcCnt(srcC.c, srcC.a).nc} = ${sig(nCi, 3)} mol; moles of ${xcIon(p.a, false)} = ${f(srcA.C)} M × ${srcA.V / 1000} L × ${xcCnt(srcA.c, srcA.a).na} = ${sig(nAi, 3)} mol.`,
    `Extent from ${xcIon(p.c, true)}: ${sig(nCi, 3)}/${nc} = ${sig(eC, 3)} mol; from ${xcIon(p.a, false)}: ${sig(nAi, 3)}/${na} = ${sig(eA, 3)} mol. The smaller one limits: ${limIsC ? xcIon(p.c, true) : xcIon(p.a, false)}.`
  ];
  const kind = pick(['mol', 'g', 'conc']);
  if (kind === 'mol')
    return nq(`${info} How many moles of ${xcSalt(p.c, p.a)} precipitate (assume complete precipitation)?`, ext, {
      s: 3,
      unit: 'mol',
      pos: true,
      wrong: [Math.max(eC, eA), Math.min(nCi, nAi), nCi + nAi, (eC + eA) / 2, Math.max(eC, eA) * 2],
      steps: [...steps0, `Moles of solid = ${sig(ext, 3)} mol.`],
      hint: 'Find the limiting ion using the net ionic ratio.'
    });
  if (kind === 'g')
    return nq(`${info} What mass of ${xcSalt(p.c, p.a)} precipitates (assume complete precipitation)?`, ext * mm, {
      s: 3,
      unit: 'g',
      pos: true,
      wrong: [Math.max(eC, eA) * mm, Math.min(nCi, nAi) * mm, ext * mm * nc, ext * mm * na, ext],
      steps: [
        ...steps0,
        `Molar mass of ${xcSalt(p.c, p.a)} = ${sig(mm, 4)} g/mol.`,
        `Mass = ${sig(ext, 3)} mol × ${sig(mm, 4)} g/mol = ${sig(ext * mm, 3)} g.`
      ],
      hint: 'Limiting ion → moles of solid → grams.'
    });
  // concentration of the excess ion after mixing (volumes additive)
  const left = limIsC ? nAi - ext * na : nCi - ext * nc;
  const ion = limIsC ? xcIon(p.a, false) : xcIon(p.c, true);
  const Vt = (s1.V + s2.V) / 1000;
  return nq(`${info} Assuming volumes add, what is [${ion}] remaining in solution after precipitation?`, left / Vt, {
    s: 3,
    unit: 'M',
    pos: true,
    wrong: [(limIsC ? nAi : nCi) / Vt, (left / (limIsC ? srcA.V : srcC.V)) * 1000, left, left / Vt / 2],
    steps: [
      ...steps0,
      `${ion} is in excess: ${sig(limIsC ? nAi : nCi, 3)} − ${sig(limIsC ? ext * na : ext * nc, 3)} = ${sig(left, 3)} mol remain.`,
      `Total volume = ${(s1.V + s2.V) / 1000} L, so [${ion}] = ${sig(left, 3)}/${Vt} = ${sig(left / Vt, 3)} M.`
    ],
    hint: 'Excess moles divided by the total (mixed) volume.'
  });
}
// 1g: spectator concentration after mixing
function xcPrecSpectConc() {
  const m = xcMixOne();
  const p = xcPpt(m);
  const s1 = { C: R(2, 10) / 20, V: R(2, 12) * 5 };
  const s2 = { C: R(2, 10) / 20, V: R(2, 12) * 5 };
  const pickIon = Math.random() < 0.5 ? 'cat' : 'an';
  const sc = p.soluble.find(i => XC_CAT.includes(i)),
    sa = p.soluble.find(i => XC_AN.includes(i));
  const ion = pickIon === 'cat' ? sc : sa;
  // which salt it came from
  const fromS1 = pickIon === 'cat' ? sc === m.A : sa === m.X;
  const src = fromS1 ? s1 : s2;
  const srcSalt = fromS1 ? xcCnt(m.A, m.X) : xcCnt(m.B, m.Y);
  const n = pickIon === 'cat' ? srcSalt.nc : srcSalt.na;
  const Vt = s1.V + s2.V;
  const val = (src.C * src.V * n) / Vt;
  const f = x => x.toFixed(3);
  return nq(
    `${s1.V} mL of ${f(s1.C)} M ${xcSalt(m.A, m.X)} is mixed with ${s2.V} mL of ${f(s2.C)} M ${xcSalt(m.B, m.Y)}. The precipitate ${xcSalt(p.c, p.a)} forms. What is the concentration of the spectator ion ${xcIon(ion, pickIon === 'cat')} after mixing (volumes add)?`,
    val,
    {
      s: 3,
      unit: 'M',
      pos: true,
      wrong: [src.C * n, (src.C * src.V) / Vt, (src.C * src.V * n) / src.V, (src.C * n) / 2],
      steps: [
        `${xcIon(ion, pickIon === 'cat')} does not react, so its moles stay the same: ${f(src.C)} M × ${src.V / 1000} L × ${n} = ${sig(src.C * (src.V / 1000) * n, 3)} mol.`,
        `The solution volume becomes ${Vt / 1000} L, so [${xcIon(ion, pickIon === 'cat')}] = ${sig(val, 3)} M.`
      ],
      hint: 'A spectator is only diluted: moles ÷ total volume.'
    }
  );
}
// 1h: which salt is insoluble / soluble
function xcPrecSalts() {
  const askIns = Math.random() < 0.55;
  const all = [];
  for (const c of XC_CAT) for (const a of XC_AN) if (xcOk(c, a)) all.push([c, a, xcSol(c, a)]);
  const key = pick(all.filter(x => x[2] !== askIns));
  const pool = shuffle(all.filter(x => x[2] === askIns && xcF(x[0], x[1]) !== xcF(key[0], key[1])));
  const wrong = [];
  const seen = new Set();
  for (const x of pool) {
    const f = xcF(x[0], x[1]);
    if (seen.has(f)) continue;
    seen.add(f);
    wrong.push(x);
    if (wrong.length === 4) break;
  }
  return mc(
    `Which of these compounds is <b>${askIns ? 'insoluble' : 'soluble'}</b> in water?`,
    xcSalt(key[0], key[1]),
    wrong.map(x => xcSalt(x[0], x[1])),
    [
      `${xcSalt(key[0], key[1])}: ${xcRule(key[0], key[1])} → ${askIns ? 'insoluble' : 'soluble'}.`,
      ...wrong.map(x => `${xcSalt(x[0], x[1])}: ${xcRule(x[0], x[1])} → ${askIns ? 'soluble' : 'insoluble'}.`)
    ],
    'Apply the solubility rules one compound at a time.'
  );
}
// 1i: which pair of solutions gives a precipitate
function xcPrecPair() {
  const yes = xcMix(1);
  const seen = new Set([xcMixText(yes)]);
  const no = [];
  for (let t = 0; t < 60 && no.length < 4; t++) {
    const n = xcMix(0);
    if (!n) continue;
    const s = xcMixText(n);
    if (seen.has(s)) continue;
    seen.add(s);
    no.push(n);
  }
  if (no.length < 4) return xcPrecPair();
  const line = m => `${xcSalt(m.A, m.X)}(aq) + ${xcSalt(m.B, m.Y)}(aq)`;
  return mc(
    'Which of these pairs of aqueous solutions forms a precipitate when mixed?',
    line(yes),
    no.map(line),
    [
      `${line(yes)}: ${xcSalt(xcPpt(yes).c, xcPpt(yes).a)} is insoluble (${xcRule(xcPpt(yes).c, xcPpt(yes).a)}).`,
      ...no.map(m => `${line(m)}: both new combinations, ${xcSalt(m.A, m.Y)} and ${xcSalt(m.B, m.X)}, are soluble.`)
    ],
    'For each pair, swap partners and test the two new compounds.'
  );
}
// 1j: reagent that precipitates a given ion
function xcPrecReagent() {
  for (let t = 0; t < 80; t++) {
    const dirCat = Math.random() < 0.5;
    if (dirCat) {
      const c = pick(XC_CAT.filter(x => !xcG1(x)));
      const no3 = xcA('NO3');
      const ins = XC_AN.filter(a => a.id !== 'NO3' && xcOk(c, a) && !xcSol(c, a));
      const sol = XC_AN.filter(a => a.id !== 'NO3' && xcOk(c, a) && xcSol(c, a) && xcOk(xcC('Na'), a));
      if (!ins.length || sol.length < 4) continue;
      const k = pick(ins);
      const sodium = a => xcSalt(xcC('Na'), a);
      const w = shuffle(sol).slice(0, 4);
      return mc(
        `A solution contains dissolved ${xcSalt(c, no3)}. Adding which of these aqueous solutions would produce a precipitate?`,
        `${sodium(k)}(aq)`,
        w.map(a => `${sodium(a)}(aq)`),
        [
          `${xcSalt(c, k)}: ${xcRule(c, k)} → precipitate.`,
          ...w.map(a => `${xcSalt(c, a)}: ${xcRule(c, a)} → no precipitate.`)
        ],
        `Check whether ${xcIon(c, true)} forms an insoluble salt with each anion.`
      );
    }
    const a = pick(XC_AN.filter(x => x.id !== 'NO3' && x.id !== 'CH3COO'));
    const na = xcC('Na');
    if (!xcOk(na, a)) continue;
    const ins = XC_CAT.filter(c => !xcG1(c) && xcOk(c, a) && !xcSol(c, a));
    const sol = XC_CAT.filter(c => !xcG1(c) && xcOk(c, a) && xcSol(c, a));
    if (!ins.length || sol.length < 4) continue;
    const k = pick(ins),
      w = shuffle(sol).slice(0, 4);
    const no3 = xcA('NO3');
    const nitr = c => `${xcSalt(c, no3)}(aq)`;
    return mc(
      `Aqueous ${xcSalt(na, a)} is added to separate solutions of metal nitrates. Which nitrate solution gives a precipitate?`,
      nitr(k),
      w.map(nitr),
      [
        `${xcSalt(k, a)}: ${xcRule(k, a)} → precipitate.`,
        ...w.map(c => `${xcSalt(c, a)}: ${xcRule(c, a)} → no precipitate.`)
      ],
      `Check whether ${xcIon(a, false)} forms an insoluble salt with each cation.`
    );
  }
  return xcPrecSalts();
}
// 1k: how many solids / how many spectators
function xcPrecCount() {
  const m = xcMix(pick([0, 1, 1, 2]));
  const AY = xcSalt(m.A, m.Y),
    BX = xcSalt(m.B, m.X);
  const nSpect = m.np === 1 ? 2 : m.np === 0 ? 4 : 0;
  if (Math.random() < 0.5)
    return nq(
      `How many different <b>solids</b> form when aqueous ${xcSalt(m.A, m.X)} and aqueous ${xcSalt(m.B, m.Y)} are mixed?`,
      m.np,
      {
        int: true,
        nonneg: true,
        wrong: [m.np + 1, m.np + 2, 3, m.np === 0 ? 1 : 0, 4].filter(v => v !== m.np),
        steps: [
          `Possible products: ${AY} (${xcRule(m.A, m.Y)}) and ${BX} (${xcRule(m.B, m.X)}).`,
          `Number insoluble = ${m.np}.`
        ],
        hint: 'Test each new compound against the rules.'
      }
    );
  return nq(
    `After mixing aqueous ${xcSalt(m.A, m.X)} and aqueous ${xcSalt(m.B, m.Y)}, how many of the four ions (${xcIon(m.A, true)}, ${xcIon(m.X, false)}, ${xcIon(m.B, true)}, ${xcIon(m.Y, false)}) are spectator ions?`,
    nSpect,
    {
      int: true,
      nonneg: true,
      wrong: [0, 1, 2, 3, 4].filter(v => v !== nSpect),
      steps: [
        `${AY}: ${xcRule(m.A, m.Y)}`,
        `${BX}: ${xcRule(m.B, m.X)}`,
        m.np === 1
          ? 'One solid forms, which removes one cation and one anion; the other two ions are spectators.'
          : m.np === 0
            ? 'No solid forms, so no ion reacts: all four are spectators.'
            : 'Two solids form, so every ion is used up and none is a spectator.'
      ],
      hint: 'Spectators are ions that do not end up in a solid.'
    }
  );
}
xAdd(
  'chem',
  'precip',
  0.92,
  xcPrecWhat,
  xcPrecWhat,
  xcPrecNet,
  xcPrecNet,
  xcPrecSpect,
  xcPrecTotal,
  xcPrecSum,
  xcPrecQuant,
  xcPrecQuant,
  xcPrecQuant,
  xcPrecSpectConc,
  xcPrecSalts,
  xcPrecPair,
  xcPrecReagent,
  xcPrecCount
);

// ======================================================================
// 2. Hybridization & sigma/pi
// ======================================================================
// [name, condensed formula, sigma, pi, sp C, sp2 C, sp3 C]
const XC_ORG = [
  ['ethene', 'CH₂=CH₂', 5, 1, 0, 2, 0],
  ['ethyne', 'HC≡CH', 3, 2, 2, 0, 0],
  ['propene', 'CH₃–CH=CH₂', 8, 1, 0, 2, 1],
  ['propyne', 'CH₃–C≡CH', 6, 2, 2, 0, 1],
  ['acetaldehyde', 'CH₃–CHO', 6, 1, 0, 1, 1],
  ['acetone', '(CH₃)₂C=O', 9, 1, 0, 1, 2],
  ['acetonitrile', 'CH₃–C≡N', 5, 2, 1, 0, 1],
  ['acrylonitrile', 'CH₂=CH–C≡N', 6, 3, 1, 2, 0],
  ['1,3-butadiene', 'CH₂=CH–CH=CH₂', 9, 2, 0, 4, 0],
  ['allene', 'CH₂=C=CH₂', 6, 2, 1, 2, 0],
  ['ethanol', 'CH₃CH₂OH', 8, 0, 0, 0, 2],
  ['acrolein', 'CH₂=CH–CHO', 7, 2, 0, 3, 0],
  ['acetic acid', 'CH₃COOH', 7, 1, 0, 1, 1],
  ['cyclohexene', 'C₆H₁₀ (ring with one C=C)', 16, 1, 0, 2, 4],
  ['toluene', 'C₆H₅–CH₃', 15, 3, 0, 6, 1],
  ['methanol', 'CH₃OH', 5, 0, 0, 0, 1],
  ['methyl acetate', 'CH₃COOCH₃', 10, 1, 0, 1, 2],
  ['1-butyne', 'HC≡C–CH₂CH₃', 9, 2, 2, 0, 2],
  ['1-butene', 'CH₂=CH–CH₂CH₃', 11, 1, 0, 2, 2],
  ['benzene', 'C₆H₆', 12, 3, 0, 6, 0]
];
function xcHybOrg() {
  const o = pick(XC_ORG);
  const [nm, f, s, p, nsp, nsp2, nsp3] = o;
  const kind = pick(['sigma', 'pi', 'sp', 'sp2', 'sp3', 'sigma', 'pi']);
  const lab = `<b>${nm}</b>, ${f}`;
  const around = (v, lo) => {
    const w = [v + 1, v - 1, v + 2, v - 2, v + 3].filter(x => x >= lo && x !== v);
    return w.map(String);
  };
  if (kind === 'sigma')
    return mc(
      `How many σ bonds are in ${lab}?`,
      String(s),
      around(s, 1),
      [
        `Count every bond once as σ: all single bonds, plus one σ in each double or triple bond.`,
        `${nm}: ${s} σ bonds and ${p} π bonds (π only from the second and third bonds of multiple bonds).`
      ],
      'Every bond contains exactly one σ.'
    );
  if (kind === 'pi')
    return mc(
      `How many π bonds are in ${lab}?`,
      String(p),
      around(p, 0).concat(['6']),
      [
        `A double bond has 1 π, a triple bond has 2 π; single bonds have none.`,
        `${nm}: ${p} π bonds (and ${s} σ bonds).`
      ],
      'Only multiple bonds contain π bonds.'
    );
  const hy = { sp: ['sp', nsp], sp2: ['sp²', nsp2], sp3: ['sp³', nsp3] }[kind];
  return mc(
    `How many carbon atoms in ${lab} are ${hy[0]} hybridized?`,
    String(hy[1]),
    around(hy[1], 0).concat(['7']),
    [
      'A carbon with 4 σ-bonded groups is sp³; with a double bond (3 groups) is sp²; with a triple bond or two double bonds (2 groups) is sp.',
      `${nm}: ${nsp} sp, ${nsp2} sp², ${nsp3} sp³ carbons.`
    ],
    'Count electron domains on each carbon.'
  );
}
const XC_HYB = ['sp', 'sp²', 'sp³', 'sp³d', 'sp³d²'];
function xcHybDomains() {
  const sg = R(1, 6),
    lp = R(0, 3),
    dom = sg + lp;
  if (dom < 2 || dom > 6) return xcHybDomains();
  const hy = XC_HYB[dom - 2];
  const kind = pick(['hyb', 'hyb', 'p']);
  if (kind === 'hyb')
    return mc(
      `${sg > 1 ? 'A central atom' : 'An atom'} has ${sg} σ-bonded atom${sg > 1 ? 's' : ''} and ${lp} lone pair${lp === 1 ? '' : 's'}. What is its hybridization?`,
      hy,
      XC_HYB.filter(h => h !== hy),
      [`Electron domains = ${sg} + ${lp} = ${dom}.`, `${dom} domains ⇒ ${hy} (2 sp, 3 sp², 4 sp³, 5 sp³d, 6 sp³d²).`],
      'Hybridization depends on the number of electron domains (σ bonds plus lone pairs).'
    );
  const pc = { sp: 2, 'sp²': 1, 'sp³': 0, 'sp³d': 0, 'sp³d²': 0 }[hy];
  return mc(
    `A central atom with ${sg} σ-bonded atom${sg > 1 ? 's' : ''} and ${lp} lone pair${lp === 1 ? '' : 's'} is hybridized. How many unhybridized <i>p</i> orbitals does it keep?`,
    String(pc),
    ['0', '1', '2', '3', '4'].filter(x => x !== String(pc)),
    [
      `${dom} domains ⇒ ${hy}.`,
      `${hy} uses ${hy === 'sp' ? '1 s + 1 p' : hy === 'sp²' ? '1 s + 2 p' : hy === 'sp³' ? '1 s + 3 p' : 'all three p orbitals'}, leaving ${pc} unhybridized p orbital${pc === 1 ? '' : 's'} (available for π bonding).`
    ],
    'sp leaves 2 p orbitals, sp² leaves 1, sp³ leaves none.'
  );
}
const xcHybOverlap = bank([
  {
    q: 'Which orbitals overlap to form the σ C–C bond in ethene, H₂C=CH₂?',
    a: 'sp² (C) with sp² (C)',
    w: ['sp³ (C) with sp³ (C)', '2p (C) with 2p (C)', 'sp (C) with sp (C)', 'sp² (C) with 1s (H)'],
    e: 'Each carbon is sp² (3 domains); the σ component of C=C is sp²–sp² head-on overlap, and the π component is 2p–2p side-on.'
  },
  {
    q: 'The π bond in ethene is formed by…',
    a: 'side-on overlap of unhybridized 2p orbitals on the two carbons',
    w: [
      'head-on overlap of sp² orbitals',
      'head-on overlap of 2p orbitals',
      'overlap of two 1s orbitals',
      'side-on overlap of sp² orbitals'
    ],
    e: 'The unhybridized p orbitals are perpendicular to the molecular plane and overlap above and below it.'
  },
  {
    q: 'The C–H σ bonds in ethyne, HC≡CH, form by overlap of…',
    a: 'carbon sp with hydrogen 1s',
    w: [
      'carbon sp² with hydrogen 1s',
      'carbon sp³ with hydrogen 1s',
      'carbon 2p with hydrogen 1s',
      'carbon sp with hydrogen sp'
    ],
    e: 'Each carbon has 2 domains, so it is sp; the H uses its 1s orbital.'
  },
  {
    q: 'What is the C–C σ bond in ethane, H₃C–CH₃, formed from?',
    a: 'sp³–sp³ overlap',
    w: ['sp²–sp² overlap', 'sp–sp overlap', 'p–p side-on overlap', 'sp³–1s overlap'],
    e: 'Each carbon has 4 σ domains, so it is sp³.'
  },
  {
    q: 'In propene, CH₃–CH=CH₂, the C–C single bond joining CH₃ to the rest is formed by overlap of…',
    a: 'sp³ (CH₃ carbon) with sp² (CH carbon)',
    w: ['sp³ with sp³', 'sp² with sp²', 'sp with sp²', 'sp³ with unhybridized p'],
    e: 'The CH₃ carbon is sp³; the =CH– carbon is sp².'
  },
  {
    q: 'In HCN, the σ bond between C and N is formed by overlap of…',
    a: 'sp (C) with sp (N)',
    w: ['sp² (C) with sp² (N)', 'sp³ (C) with sp³ (N)', '2p (C) with 2p (N)', 'sp (C) with 1s (N)'],
    e: 'Both C and N have 2 domains (one σ bond/one lone pair on N) so both are sp; the two π bonds use the unhybridized p orbitals.'
  },
  {
    q: 'How many π bonds does a carbon atom in an sp-hybridized state typically form?',
    a: 'two (it has two unhybridized p orbitals)',
    w: ['none', 'one', 'three', 'four'],
    e: 'sp leaves two p orbitals, each able to make a π bond: a triple bond or two double bonds.'
  },
  {
    q: 'The N–H bonds in NH₃ are formed by overlap of…',
    a: 'nitrogen sp³ with hydrogen 1s',
    w: [
      'nitrogen sp² with hydrogen 1s',
      'nitrogen 2p with hydrogen 2p',
      'nitrogen sp with hydrogen 1s',
      'nitrogen 2s with hydrogen 1s only'
    ],
    e: 'N has 3 bonds + 1 lone pair = 4 domains ⇒ sp³.'
  },
  {
    q: 'Rotation about the C=C bond in ethene is restricted because…',
    a: 'rotating would pull apart the side-on overlap of the π bond',
    w: [
      'the σ bond would break',
      'the carbons are sp³',
      'the C–H bonds repel the π bond',
      'the π bond is stronger than the σ bond'
    ],
    e: 'The π overlap requires the p orbitals to stay parallel; the σ bond itself is cylindrically symmetric.'
  },
  {
    q: 'Which statement about the bonds in benzene, C₆H₆, is correct?',
    a: 'Each C is sp² and has one unhybridized p orbital contributing to the delocalized π system',
    w: [
      'Each C is sp³ and the ring is puckered',
      'Each C is sp and there are six π bonds',
      'There are 6 σ and 12 π bonds in total',
      'Each C uses all of its p orbitals in hybrids'
    ],
    e: 'Benzene has 12 σ bonds and 3 π bonds (delocalized over six p orbitals).'
  }
]);
xAdd('chem', 'hybrid', 0.6, xcHybOrg, xcHybOrg, xcHybDomains, xcHybDomains, xcHybOverlap);

// ======================================================================
// 3. VB vs MO concepts
// ======================================================================
const XC_ZV = { Li: 1, Be: 2, B: 3, C: 4, N: 5, O: 6, F: 7, Ne: 8 };
function xcMOfill(el, q) {
  const e = 2 * XC_ZV[el] - q;
  const low = ['Li', 'Be', 'B', 'C', 'N'].includes(el);
  const lv = low
    ? [
        ['σ2s', 1, 1],
        ['σ*2s', 1, -1],
        ['π2p', 2, 1],
        ['σ2p', 1, 1],
        ['π*2p', 2, -1],
        ['σ*2p', 1, -1]
      ]
    : [
        ['σ2s', 1, 1],
        ['σ*2s', 1, -1],
        ['σ2p', 1, 1],
        ['π2p', 2, 1],
        ['π*2p', 2, -1],
        ['σ*2p', 1, -1]
      ];
  let left = e,
    b = 0,
    a = 0,
    unp = 0,
    homo = null;
  for (const [nm, n, t] of lv) {
    const k = Math.min(left, 2 * n);
    left -= k;
    if (k > 0) {
      homo = nm;
      unp += k <= n ? k : 2 * n - k;
    }
    if (t > 0) b += k;
    else a += k;
  }
  return { e, bo: (b - a) / 2, unp, homo };
}
const xcSpName = (el, q) => `${CF(el + '2')}${chg(q)}`;
const XC_SPECIES = [];
for (const el of ['Li', 'B', 'C', 'N', 'O', 'F'])
  for (const q of [-2, -1, 0, 1, 2]) {
    const r = xcMOfill(el, q);
    if (r.bo > 0) XC_SPECIES.push({ el, q, ...r, name: xcSpName(el, q) });
  }
const xcBoS = v => (Number.isInteger(v) ? String(v) : v.toFixed(1));
function xcVbmoPara() {
  const askPara = Math.random() < 0.5;
  for (let t = 0; t < 400; t++) {
    const set = shuffle(XC_SPECIES).slice(0, 5);
    const hits = set.filter(s => s.unp > 0 === askPara);
    if (hits.length !== 1) continue;
    const key = hits[0];
    return mc(
      `Using MO theory, which one of these species is <b>${askPara ? 'paramagnetic' : 'diamagnetic'}</b>?`,
      key.name,
      set.filter(s => s !== key).map(s => s.name),
      set.map(s => `${s.name}: ${s.e} valence e⁻, ${s.unp} unpaired ⇒ ${s.unp > 0 ? 'paramagnetic' : 'diamagnetic'}.`),
      'Fill the MO diagram (π2p below σ2p for Li₂–N₂, above for O₂, F₂) and look for unpaired electrons.'
    );
  }
  return xcVbmoBO();
}
function xcVbmoBO() {
  const s = pick(XC_SPECIES);
  const v = s.bo;
  return mc(
    `What is the bond order of ${s.name} according to MO theory?`,
    xcBoS(v),
    [v + 0.5, v - 0.5, v + 1, v - 1, v + 1.5, v - 1.5].filter(x => x >= 0 && x !== v).map(xcBoS),
    [
      `Valence electrons: 2 × ${XC_ZV[s.el]} ${s.q ? (s.q > 0 ? '− ' + s.q : '+ ' + -s.q) : ''} = ${s.e}.`,
      `Bond order = ½(bonding − antibonding) = ${xcBoS(v)}.`
    ],
    'Bond order = ½(bonding e⁻ − antibonding e⁻).'
  );
}
function xcVbmoLong() {
  const lng = Math.random() < 0.5;
  for (let t = 0; t < 400; t++) {
    const set = shuffle(XC_SPECIES).slice(0, 5);
    const ext = lng ? Math.min(...set.map(s => s.bo)) : Math.max(...set.map(s => s.bo));
    const hit = set.filter(s => s.bo === ext);
    if (hit.length !== 1) continue;
    return mc(
      `Which of these species has the <b>${lng ? 'longest, weakest' : 'shortest, strongest'}</b> bond?`,
      hit[0].name,
      set.filter(s => s !== hit[0]).map(s => s.name),
      set
        .map(s => `${s.name}: bond order ${xcBoS(s.bo)}.`)
        .concat([lng ? 'Lowest bond order ⇒ longest, weakest.' : 'Highest bond order ⇒ shortest, strongest.']),
      'Higher bond order means a shorter, stronger bond.'
    );
  }
  return xcVbmoBO();
}
function xcVbmoHomo() {
  const s = pick(XC_SPECIES);
  const names = ['σ2s', 'σ*2s', 'π2p', 'σ2p', 'π*2p', 'σ*2p'];
  return mc(
    `Which is the highest-energy <b>occupied</b> molecular orbital (HOMO) of ${s.name}?`,
    s.homo,
    names.filter(n => n !== s.homo),
    [
      `${s.e} valence electrons fill in order ${['Li', 'Be', 'B', 'C', 'N'].includes(s.el) ? 'σ2s, σ*2s, π2p, σ2p, π*2p, σ*2p' : 'σ2s, σ*2s, σ2p, π2p, π*2p, σ*2p'}.`,
      `The last occupied level is ${s.homo}.`
    ],
    'Fill from the bottom; Li₂–N₂ have π2p below σ2p, O₂ and F₂ the reverse.'
  );
}
function xcVbmoUnp() {
  const s = pick(XC_SPECIES);
  return mc(
    `How many unpaired electrons does ${s.name} have in its ground state?`,
    String(s.unp),
    ['0', '1', '2', '3', '4'].filter(x => x !== String(s.unp)),
    [
      `${s.e} valence electrons; Hund's rule puts one electron in each degenerate π orbital before pairing.`,
      `${s.unp} unpaired ⇒ ${s.unp ? 'paramagnetic' : 'diamagnetic'}.`
    ],
    'Degenerate orbitals fill singly first.'
  );
}
function xcVbmoIon() {
  for (let t = 0; t < 100; t++) {
    const s = pick(XC_SPECIES);
    const r = XC_SPECIES.find(x => x.el === s.el && x.q === s.q + 1);
    if (!r) continue;
    const dir = r.bo > s.bo ? 'increases' : r.bo < s.bo ? 'decreases' : 'stays the same';
    return mc(
      `When ${s.name} loses one electron to form ${r.name}, the bond order…`,
      `${dir}, from ${xcBoS(s.bo)} to ${xcBoS(r.bo)}`,
      [
        `increases, from ${xcBoS(s.bo)} to ${xcBoS(s.bo + 0.5)}`,
        `decreases, from ${xcBoS(s.bo)} to ${xcBoS(s.bo - 0.5)}`,
        `stays the same, at ${xcBoS(s.bo)}`,
        `increases, from ${xcBoS(s.bo)} to ${xcBoS(s.bo + 1)}`,
        `decreases, from ${xcBoS(s.bo)} to ${xcBoS(Math.max(0, s.bo - 1))}`
      ].filter(x => x !== `${dir}, from ${xcBoS(s.bo)} to ${xcBoS(r.bo)}`),
      [
        `${s.name}: ${s.e} e⁻, BO ${xcBoS(s.bo)}; HOMO is ${s.homo}.`,
        `Removing an electron from a ${['σ*2s', 'π*2p', 'σ*2p'].includes(s.homo) ? 'antibonding' : 'bonding'} orbital gives ${r.name} with BO ${xcBoS(r.bo)}.`
      ],
      'Remove the electron from the HOMO and recompute the bond order.'
    );
  }
  return xcVbmoBO();
}
const xcVbmoBank = bank([
  {
    q: 'The number of molecular orbitals formed when atomic orbitals combine equals…',
    a: 'the number of atomic orbitals combined',
    w: [
      'the number of valence electrons',
      'half the number of atomic orbitals',
      'twice the number of atomic orbitals',
      'the number of bonds in the Lewis structure'
    ],
    e: 'Orbitals are conserved: n AOs give n MOs.'
  },
  {
    q: 'Compared with the atomic orbitals it came from, an antibonding MO…',
    a: 'is higher in energy and has a node between the nuclei',
    w: [
      'is lower in energy and has no nodes',
      'has the same energy as the atomic orbitals',
      'concentrates electron density between the nuclei',
      'is always empty'
    ],
    e: 'Out-of-phase combination cancels density between the nuclei.'
  },
  {
    q: 'Which species is predicted by MO theory to exist with bond order ½?',
    a: 'He₂⁺',
    w: ['He₂', 'Ne₂', 'Be₂', 'Ar₂'],
    e: 'He₂⁺ has 3 electrons: (σ1s)²(σ*1s)¹, BO = ½(2 − 1). The neutral dimers have BO 0.'
  },
  {
    q: 'Combining two 1s orbitals in phase gives…',
    a: 'a σ1s bonding MO with density between the nuclei',
    w: ['a σ*1s antibonding MO', 'a π bond', 'two nonbonding sp hybrids', 'a hybrid orbital on each atom'],
    e: 'In-phase overlap adds amplitudes between the nuclei.'
  },
  {
    q: 'Which statement about the π bond in ethene (VB picture) is correct?',
    a: 'its electron density lies above and below the molecular plane',
    w: [
      'its electron density lies along the C–C axis',
      'it is formed by head-on sp² overlap',
      'it allows free rotation about the C–C axis',
      'it is stronger than the σ bond'
    ],
    e: 'π overlap is side-on between unhybridized p orbitals; it is weaker than the σ bond.'
  },
  {
    q: 'Which observation is most easily explained by MO theory but not by a simple Lewis/VB picture?',
    a: 'O₂ is attracted into a magnetic field',
    w: ['CH₄ has four equivalent C–H bonds', 'Ethene is planar', 'NH₃ is trigonal pyramidal', 'CO₂ is linear'],
    e: 'Two unpaired electrons in π*2p (paramagnetism) come out of the MO diagram.'
  },
  {
    q: 'Why is B₂ paramagnetic?',
    a: 'its last two electrons occupy the two degenerate π2p orbitals with parallel spins',
    w: [
      'it has a bond order of 3',
      'its σ2p orbital holds one unpaired electron',
      'it has an odd number of valence electrons',
      'its last electrons fill π*2p orbitals'
    ],
    e: "B₂ has 6 valence electrons; π2p lies below σ2p, so Hund's rule leaves two unpaired electrons, BO = 1."
  },
  {
    q: 'Mixing of 2s and 2p orbitals in the lighter diatomics (B₂, C₂, N₂) causes…',
    a: 'σ2p to lie above π2p',
    w: ['σ2p to lie below π2p', 'π*2p to disappear', 'all MOs to become degenerate', 'the bond order to be zero'],
    e: 'This reverses the O₂/F₂ ordering, in which σ2p is below π2p.'
  },
  {
    q: 'Adding an electron to an antibonding MO generally…',
    a: 'lowers the bond order and weakens the bond',
    w: ['raises the bond order', 'has no effect on bond order', 'shortens the bond', 'makes the molecule diamagnetic'],
    e: 'Each antibonding electron cancels the effect of a bonding electron.'
  },
  {
    q: 'In valence bond theory, a σ bond is a bond whose electron density…',
    a: 'is concentrated along the line joining the two nuclei',
    w: [
      'lies above and below the bond axis',
      'has a node along the bond axis',
      'forms only from p orbitals',
      'is always delocalized over three atoms'
    ],
    e: 'σ bonds come from head-on overlap and are cylindrically symmetric about the axis.'
  },
  {
    q: 'The key difference between a VB and an MO description of the H₂ molecule is that…',
    a: 'VB pairs electrons in a bond between two atoms, while MO places them in an orbital spread over both nuclei',
    w: [
      'VB predicts H₂ is unstable',
      'MO theory uses hybrid orbitals',
      'MO theory requires a lone pair on each H',
      'VB uses antibonding orbitals'
    ],
    e: 'Both give a stable H₂ with a bond order of 1.'
  },
  {
    q: 'Delocalized π bonding in benzene is described in MO theory as…',
    a: 'π MOs spread over all six carbons',
    w: [
      'three isolated C=C bonds',
      'six separate σ bonds',
      'sp³ orbitals shared around the ring',
      'lone pairs on each carbon'
    ],
    e: 'Six p orbitals combine into six π MOs; the three bonding ones are filled.'
  }
]);
xAdd('chem', 'vbmo', 0.5, xcVbmoPara, xcVbmoBO, xcVbmoLong, xcVbmoHomo, xcVbmoUnp, xcVbmoIon, xcVbmoBank);

// ======================================================================
// 4. Green chemistry
// ======================================================================
const XC_GREEN = [
  ['CaCO₃ → CaO + CO₂', [[1, 'CaCO3']], [1, 'CaO'], 'CaO'],
  ['2 KClO₃ → 2 KCl + 3 O₂', [[2, 'KClO3']], [3, 'O2'], 'O₂'],
  [
    'Zn + 2 HCl → ZnCl₂ + H₂',
    [
      [1, 'Zn'],
      [2, 'HCl']
    ],
    [1, 'ZnCl2'],
    'ZnCl₂'
  ],
  [
    'Zn + 2 HCl → ZnCl₂ + H₂',
    [
      [1, 'Zn'],
      [2, 'HCl']
    ],
    [1, 'H2'],
    'H₂'
  ],
  [
    'Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂',
    [
      [1, 'Fe2O3'],
      [3, 'CO']
    ],
    [2, 'Fe'],
    'Fe'
  ],
  [
    'CH₃COOH + C₂H₅OH → CH₃COOC₂H₅ + H₂O',
    [
      [1, 'C2H4O2'],
      [1, 'C2H6O']
    ],
    [1, 'C4H8O2'],
    'ethyl acetate, CH₃COOC₂H₅'
  ],
  [
    'Mg + 2 HCl → MgCl₂ + H₂',
    [
      [1, 'Mg'],
      [2, 'HCl']
    ],
    [1, 'MgCl2'],
    'MgCl₂'
  ],
  [
    '2 Al + 3 Cl₂ → 2 AlCl₃',
    [
      [2, 'Al'],
      [3, 'Cl2']
    ],
    [2, 'AlCl3'],
    'AlCl₃'
  ],
  [
    'NaOH + HCl → NaCl + H₂O',
    [
      [1, 'NaOH'],
      [1, 'HCl']
    ],
    [1, 'NaCl'],
    'NaCl'
  ],
  ['2 H₂O₂ → 2 H₂O + O₂', [[2, 'H2O2']], [1, 'O2'], 'O₂'],
  [
    'CaO + H₂O → Ca(OH)₂',
    [
      [1, 'CaO'],
      [1, 'H2O']
    ],
    [1, 'Ca(OH)2'],
    'Ca(OH)₂'
  ],
  [
    '2 Na + 2 H₂O → 2 NaOH + H₂',
    [
      [2, 'Na'],
      [2, 'H2O']
    ],
    [2, 'NaOH'],
    'NaOH'
  ],
  [
    'C₆H₆ + Br₂ → C₆H₅Br + HBr',
    [
      [1, 'C6H6'],
      [1, 'Br2']
    ],
    [1, 'C6H5Br'],
    'bromobenzene, C₆H₅Br'
  ],
  [
    'C₆H₆ + Br₂ → C₆H₅Br + HBr',
    [
      [1, 'C6H6'],
      [1, 'Br2']
    ],
    [1, 'HBr'],
    'HBr'
  ],
  ['2 NaHCO₃ → Na₂CO₃ + H₂O + CO₂', [[2, 'NaHCO3']], [1, 'Na2CO3'], 'Na₂CO₃']
];
function xcGreenAE() {
  const [eq, r, d, nm] = pick(XC_GREEN);
  const top = d[0] * MM(d[1]),
    bot = r.reduce((s, [c, f]) => s + c * MM(f), 0);
  const ae = (top / bot) * 100;
  return nq(`Calculate the % atom economy for making ${nm} in:<div class="sys">${eq}</div>`, ae, {
    s: 3,
    unit: '%',
    tol: 0.01,
    pos: true,
    wrong: [(MM(d[1]) / bot) * 100, 100 - ae, (top / MM(r[0][1])) * 100, (top / (bot - top)) * 100].filter(
      v => v > 0 && v <= 100.0001
    ),
    steps: [
      'Atom economy = (mass of desired product from the balanced equation) / (total mass of all reactants) × 100.',
      `Desired: ${d[0]} × ${sig(MM(d[1]), 4)} = ${sig(top, 4)} g/mol. Reactants: ${r.map(([c, f]) => `${c} × ${sig(MM(f), 4)}`).join(' + ')} = ${sig(bot, 4)} g/mol.`,
      `% AE = ${sig(top, 4)}/${sig(bot, 4)} × 100 = ${sig(ae, 3)}%.`
    ],
    hint: 'Use coefficients × molar masses from the balanced equation.'
  });
}
function xcGreenE() {
  const k = R(0, 3);
  if (k === 0) {
    const [eq, r, d, nm] = pick(XC_GREEN);
    // Course convention: water is not counted as waste, so this all-by-products-are-waste form skips water by-products.
    if (/→.*H₂O/.test(eq)) return xcGreenE();
    const ae = ((d[0] * MM(d[1])) / r.reduce((s, [c, f]) => s + c * MM(f), 0)) * 100;
    if (ae > 99.9) return xcGreenE();
    const E = (100 - ae) / ae;
    return nq(
      `A reaction <div class="sys">${eq}</div> gives a 100% yield of ${nm} with no solvent. Its atom economy is ${sig(ae, 3)}%. What is the E-factor (mass of waste per mass of product)?`,
      E,
      {
        s: 3,
        pos: true,
        wrong: [(100 - ae) / 100, ae / (100 - ae), 1 - ae / 100 + 1, E * 10],
        steps: [
          `Per 100 g of reactants, ${sig(ae, 3)} g is product and ${sig(100 - ae, 3)} g is waste.`,
          `E = waste/product = ${sig(100 - ae, 3)}/${sig(ae, 3)} = ${sig(E, 3)}.`
        ],
        hint: 'E = waste ÷ product, not ÷ reactants.'
      }
    );
  }
  if (k === 1) {
    const p = R(5, 60),
      rg = p + R(10, 300),
      sv = R(20, 400),
      w = R(50, 900);
    const E = (rg + sv - p) / p;
    return nq(
      `A synthesis uses ${rg} kg of reagents, ${sv} kg of organic solvent and ${w} kg of water, and gives ${p} kg of product. What is the E-factor? (Course convention: water is not counted as waste.)`,
      E,
      {
        s: 3,
        wrong: [(rg + sv + w - p) / p, (rg - p) / p, (rg + sv) / p, (sv + w) / p],
        steps: [
          'Waste = everything put in (except water) minus the product.',
          `Waste = ${rg} + ${sv} − ${p} = ${rg + sv - p} kg.`,
          `E = ${rg + sv - p}/${p} = ${sig(E, 3)}.`
        ],
        hint: 'Leave water out of the waste; keep the organic solvent in.'
      }
    );
  }
  if (k === 2) {
    const E = R(5, 120) / 10,
      p = R(2, 40);
    return nq(
      `A process has an E-factor of ${E.toFixed(1)}. How many kg of waste (water excluded) are made along with ${p} kg of product?`,
      E * p,
      {
        s: 3,
        pos: true,
        wrong: [p / E, E + p, (E + 1) * p, E * p - p],
        steps: ['E = waste/product, so waste = E × product.', `Waste = ${E.toFixed(1)} × ${p} = ${sig(E * p, 3)} kg.`],
        hint: 'Rearrange E = waste/product.'
      }
    );
  }
  const pa = R(5, 30),
    pb = R(5, 30);
  const ia = pa + R(10, 200),
    ib = pb + R(10, 200);
  const Ea = (ia - pa) / pa,
    Eb = (ib - pb) / pb;
  if (Math.abs(Ea - Eb) < 0.3) return xcGreenE();
  return nq(
    `Process A turns ${ia} kg of inputs (no water) into ${pa} kg of product; process B turns ${ib} kg into ${pb} kg. How much larger is the E-factor of the less green process than that of the greener one?`,
    Math.abs(Ea - Eb),
    {
      s: 3,
      pos: true,
      wrong: [Ea + Eb, Math.abs(ia - ib), Math.abs(pa - pb), Math.abs(ia / pa - ib / pb)].filter(v => v > 0),
      steps: [
        `E(A) = (${ia} − ${pa})/${pa} = ${sig(Ea, 3)}; E(B) = (${ib} − ${pb})/${pb} = ${sig(Eb, 3)}.`,
        `Difference = ${sig(Math.abs(Ea - Eb), 3)}; ${Ea < Eb ? 'A' : 'B'} is greener (less waste per kg product).`
      ],
      hint: 'Compute E for each and subtract.'
    }
  );
}
xAdd('chem', 'green', 0.4, xcGreenAE, xcGreenAE, xcGreenE, xcGreenE);

// ======================================================================
// 5. CHEM 120L: glassware & accuracy
// ======================================================================
const XC_GT = [
  [
    'A volumetric flask is calibrated to contain its marked volume at the stated temperature (TC).',
    'TC means "to contain".'
  ],
  ['A pipette marked TD is calibrated to deliver its stated volume when it drains freely.', 'TD means "to deliver".'],
  [
    'The volume of water in a graduated cylinder is read at the bottom of the meniscus with the eye level with it.',
    'Reading from above or below causes parallax error.'
  ],
  [
    'A burette does not have to start at exactly 0.00 mL; the initial and final readings are both recorded and subtracted.',
    'The delivered volume is final − initial.'
  ],
  [
    'Air bubbles in a burette tip are removed before the initial reading is taken.',
    'A bubble that later leaves would be counted as delivered liquid.'
  ],
  [
    'A volumetric flask is filled until the bottom of the meniscus rests on the calibration line, with the last bit added by dropper or wash bottle.',
    'This gives the calibrated volume.'
  ],
  [
    'Beakers and Erlenmeyer flasks have approximate markings and are not used for accurate volume measurements.',
    'Their graduations are only rough guides.'
  ],
  ['Volumetric glassware should not be dried in a hot oven.', 'Heating can change the calibrated volume.'],
  [
    'A burette is rinsed with a little of the solution it will hold before it is filled.',
    'Water left on the walls would dilute the titrant.'
  ],
  [
    'A volumetric pipette is rinsed with the solution it will deliver before use.',
    'Residual water would dilute the solution.'
  ],
  ['The doors of an analytical balance are closed while the mass is read.', 'Air currents disturb the reading.'],
  [
    'Hot objects are cooled to room temperature before they are weighed.',
    'Convection currents make a warm object appear lighter.'
  ],
  [
    'A volumetric flask is inverted several times after filling to the line so the solution is mixed.',
    'Otherwise the concentration is not uniform.'
  ],
  [
    'Accuracy is how close a measurement is to the true value; precision is how close repeated measurements are to each other.',
    'These are different ideas.'
  ],
  [
    'A systematic error shifts all results in the same direction, while random error scatters them.',
    'Averaging reduces random but not systematic error.'
  ],
  [
    'A volume delivered from a burette is the difference of two readings, so it carries somewhat more uncertainty than one reading.',
    'Both readings contribute uncertainty.'
  ],
  [
    'Mass by difference is used when the exact mass of sample transferred must be known.',
    'It subtracts the container mass before and after transfer.'
  ],
  [
    'A graduated cylinder is more precise than a beaker but less precise than a burette.',
    'Precision of glassware improves in that order.'
  ],
  [
    'Rinsing a volumetric flask with water before preparing a solution does not change the final concentration.',
    'The amount of solute is fixed and the solution is made up to the line.'
  ]
];
const XC_GF = [
  [
    'A volumetric flask can be heated to speed up dissolving a solid.',
    'Heating changes the glass volume and calibration; dissolve in a beaker and transfer.'
  ],
  ['A 250 mL beaker is a suitable way to measure exactly 25.00 mL.', 'Beaker markings are only approximate.'],
  ['The water meniscus in a burette is read at the top edge of the curve.', 'Read the bottom of the meniscus.'],
  [
    'A 10 mL graduated cylinder is as accurate as a 10 mL volumetric pipette.',
    'A volumetric pipette is calibrated to a much tighter tolerance.'
  ],
  [
    'If a volumetric flask is overfilled, taking out some liquid with a pipette restores a correct solution.',
    'The amount of solute is wrong for the volume; the solution must be remade.'
  ],
  [
    'A burette must be filled to exactly the 0.00 mL mark before each titration.',
    'Any starting reading may be used if it is recorded.'
  ],
  [
    'The graduations on an Erlenmeyer flask are accurate enough for measuring a titration volume.',
    'They are only approximate.'
  ],
  [
    'A burette should be rinsed only with deionized water so the titrant is not contaminated.',
    'Rinse with the titrant, otherwise leftover water dilutes it.'
  ],
  [
    'A warm crucible may be weighed quickly if the reading is taken straight away.',
    'Convection currents still cause an error; cool it first.'
  ],
  [
    'Reading a graduated cylinder from above the meniscus gives the correct volume.',
    'This causes parallax error; read at eye level.'
  ],
  [
    'Precision describes how close a measurement is to the true value.',
    'That is accuracy; precision is reproducibility.'
  ],
  [
    'A graduated (measuring) pipette is calibrated more tightly than a volumetric pipette.',
    'Volumetric pipettes are the more accurate.'
  ],
  ['Averaging many trials removes a systematic error.', 'Averaging only reduces random error.'],
  [
    'A 100 mL graduated cylinder is the best choice for measuring 5.00 mL accurately.',
    'A much smaller (or volumetric) device gives smaller uncertainty at that volume.'
  ],
  [
    'A hygroscopic solid is weighed by leaving it open on the pan until the reading stops changing.',
    'It absorbs water and the reading keeps rising; weigh it covered and quickly.'
  ],
  [
    'A pipette rinsed with water instead of the solution still delivers the exact concentration.',
    'Residual water dilutes the solution.'
  ],
  ['A wet burette interior has no effect on the titrant concentration.', 'The water dilutes the titrant.']
];
function xcGlassData() {
  const T = pick(['true', 'prec']);
  const trueV = R(100, 500) / 10;
  const good = Math.random() < 0.5; // accurate?
  const tight = Math.random() < 0.5; // precise?
  const spread = tight ? 0.2 : 4;
  const off = good ? 0 : ((trueV < 12 || Math.random() < 0.5 ? 1 : -1) * R(60, 100)) / 10;
  const raw = [0, 1, 2, 3].map(() => (R(-10, 10) / 10) * spread * 0.5);
  const data = raw.map(r => Math.round((trueV + off + r) * 100) / 100);
  const mean = data.reduce((a, b) => a + b, 0) / 4;
  const range = Math.max(...data) - Math.min(...data);
  const dm = Math.abs(mean - trueV);
  if ((dm > 0.5 && dm < 2) || (range > 0.5 && range < 2)) return xcGlassData();
  const acc = dm < 1;
  const pre = range < 1;
  const cls = acc ? (pre ? 'both' : 'acc') : pre ? 'pre' : 'none';
  const txt = {
    both: 'Both accurate and precise: the readings agree closely and their mean is close to the true value',
    acc: 'Accurate but not precise: the mean is close to the true value, but the readings are widely scattered',
    pre: 'Precise but not accurate: the readings agree closely, but their mean is far from the true value',
    none: 'Neither accurate nor precise: the readings are scattered and their mean is far from the true value'
  };
  const extra = 'Accuracy cannot be judged here because the true value is not known';
  return mc(
    `A student measures a solution known to have a true value of ${trueV.toFixed(1)} mL four times and gets ${data.map(d => d.toFixed(2)).join(', ')} mL. Which description fits?`,
    txt[cls],
    Object.keys(txt)
      .filter(k => k !== cls)
      .map(k => txt[k])
      .concat([extra]),
    [
      `Mean = ${mean.toFixed(2)} mL, which is ${Math.abs(mean - trueV).toFixed(2)} mL from the true value, so it is ${acc ? '' : 'not '}accurate.`,
      `The readings span ${range.toFixed(2)} mL, so they are ${pre ? '' : 'not '}precise.`
    ],
    'Accuracy: mean vs true value. Precision: spread of the readings.'
  );
}
function xcGlassNum() {
  const k = R(0, 4);
  if (k === 0) {
    const a = R(0, 150) / 10,
      v = R(100, 400) / 10;
    const aa = a.toFixed(2),
      bb = (a + v).toFixed(2);
    return nq(
      `A burette reads ${aa} mL before a titration and ${bb} mL at the end point. What volume of titrant was delivered?`,
      v,
      {
        s: 4,
        fmt: x => x.toFixed(2),
        unit: 'mL',
        pos: true,
        wrong: [a + v + a, v + 0.1, v - 0.1, v + 1, v - 1],
        steps: [
          'Delivered volume = final reading − initial reading.',
          `${bb} − ${aa} = ${v.toFixed(2)} mL (two decimals, as a burette is read to ±0.01 mL).`
        ],
        hint: 'Final minus initial.'
      }
    );
  }
  if (k === 1) {
    const c1 = pick([0.25, 0.5, 1.0, 2.0, 0.8]),
      v1 = pick([5, 10, 20, 25]),
      v2 = pick([100, 250, 500]);
    const c2 = (c1 * v1) / v2;
    return nq(
      `${v1.toFixed(2)} mL of ${c1.toFixed(3)} M stock is delivered by volumetric pipette into a ${v2.toFixed(2)} mL volumetric flask and diluted to the line. What is the new concentration?`,
      c2,
      {
        s: 3,
        unit: 'M',
        pos: true,
        wrong: [(c1 * v2) / v1, c1 * v1, c1 / v2, (c1 * v1) / (v2 - v1)],
        steps: [
          'Moles of solute are unchanged: C₁V₁ = C₂V₂.',
          `C₂ = (${c1.toFixed(3)} × ${v1})/${v2} = ${sig(c2, 3)} M.`
        ],
        hint: 'C₁V₁ = C₂V₂.'
      }
    );
  }
  if (k === 2) {
    const u = pick([0.01, 0.02, 0.05, 0.1]),
      v = R(20, 400) / 10;
    const pc = (u / v) * 100;
    return nq(
      `A volume of ${v.toFixed(1)} mL is measured with an uncertainty of ±${u} mL. What is the percent uncertainty?`,
      pc,
      {
        s: 2,
        unit: '%',
        pos: true,
        wrong: [(v / u) * 100, u * 100, u / v, pc * 10],
        steps: [
          '% uncertainty = (absolute uncertainty / measured value) × 100.',
          `= ${u}/${v.toFixed(1)} × 100 = ${sig(pc, 2)}%.`
        ],
        hint: 'Uncertainty ÷ value × 100.'
      }
    );
  }
  if (k === 3) {
    const m1 = R(8000, 20000) / 10000,
      m2 = m1 + R(3000, 15000) / 10000;
    return nq(
      `Using mass by difference, a weighing boat holds a sample and reads ${m2.toFixed(4)} g on the analytical balance; after the sample is tipped out, the boat reads ${m1.toFixed(4)} g. What mass was transferred?`,
      m2 - m1,
      {
        s: 4,
        fmt: x => x.toFixed(4),
        unit: 'g',
        pos: true,
        wrong: [m2 + m1, m2 - m1 + 0.001, m2 - m1 - 0.001, m2 - m1 + 0.01],
        steps: [
          'Mass transferred = mass before − mass after.',
          `${m2.toFixed(4)} − ${m1.toFixed(4)} = ${(m2 - m1).toFixed(4)} g (four decimals, matching the balance).`
        ],
        hint: 'Subtract the two readings.'
      }
    );
  }
  const acc = R(100, 400) / 10,
    err = (R(1, 30) / 10) * (Math.random() < 0.5 ? 1 : -1);
  const meas = acc + err;
  const pe = (Math.abs(err) / acc) * 100;
  return nq(
    `A student measures ${meas.toFixed(1)} mL when the accepted value is ${acc.toFixed(1)} mL. What is the percent error?`,
    pe,
    {
      s: 2,
      unit: '%',
      pos: true,
      wrong: [(Math.abs(err) / meas) * 100, Math.abs(err), (acc / Math.abs(err)) * 100, pe * 10],
      steps: [
        '% error = |measured − accepted| / accepted × 100.',
        `= ${Math.abs(err).toFixed(1)}/${acc.toFixed(1)} × 100 = ${sig(pe, 2)}%.`
      ],
      hint: 'Divide by the accepted value.'
    }
  );
}
function xcGlassMeniscus() {
  const d = pick([0.1, 0.2, 0.5, 1]);
  const dec = d === 1 ? 0 : 1;
  const lo = (R(10, 40) * d + (d === 0.1 ? 0 : 0)).toFixed(dec);
  const lov = Number(lo);
  const hi = lov + d;
  const mid = lov + d / 2;
  const f = x => x.toFixed(dec + 1);
  const g = x => x.toFixed(dec);
  return mc(
    `The bottom of the meniscus in a burette (or cylinder) with graduations every ${d} mL sits exactly halfway between the ${g(lov)} mL and ${g(hi)} mL marks. Which reading should be recorded (one digit beyond the markings)?`,
    f(mid),
    [g(lov), g(hi), f(lov), f(hi), f(mid) + '0'],
    [
      `Halfway between ${g(lov)} and ${g(hi)} is ${f(mid)}.`,
      'Glassware is read to one estimated digit beyond the smallest marked division, so that estimated digit is shown.'
    ],
    'Estimate one digit beyond the markings.'
  );
}
xAdd(
  'chlab',
  'glass',
  0.6,
  () => xcStmts(XC_GT, XC_GF),
  () => xcStmts(XC_GT, XC_GF),
  xcGlassData,
  xcGlassNum,
  xcGlassNum,
  xcGlassMeniscus
);

// ======================================================================
// 6. CHEM 120L: safety
// ======================================================================
const XC_ST = [
  [
    'Safety goggles are worn at all times in the lab, even when only your neighbour is working with chemicals.',
    'Splashes travel.'
  ],
  [
    'Long hair is tied back and loose sleeves are secured before working near flames or hot plates.',
    'They can catch fire or knock over glassware.'
  ],
  [
    'Closed-toe shoes and long pants are worn to protect the skin from spills and broken glass.',
    'Bare skin has no protection.'
  ],
  ['Pipetting is never done by mouth; a bulb or filler is used.', 'Liquids can be swallowed or inhaled.'],
  [
    'When diluting a concentrated acid, the acid is added slowly to the water.',
    'Adding water to acid can boil and spatter.'
  ],
  [
    'Any spill or accident, however small, is reported to the instructor.',
    'Others may need to be warned and it may need special clean-up.'
  ],
  [
    'Eyes splashed with a chemical are flushed at the eyewash station for at least 15 minutes.',
    'Thorough, continuous flushing limits damage.'
  ],
  [
    'Vapours are smelled by gently wafting a little toward the nose, not by sniffing directly from the container.',
    'Direct sniffing can overdose the nose and lungs.'
  ],
  ['A test tube being heated is pointed away from yourself and others.', 'Contents can bump and shoot out.'],
  ['Unused chemicals are never returned to the stock bottle.', 'They may contaminate the stock.'],
  ['Broken glass goes into a designated glass-disposal container.', 'Ordinary trash can injure whoever empties it.'],
  [
    'Every container holding a chemical or solution is labelled with its contents.',
    'Unlabelled containers are a hazard.'
  ],
  ['Volatile or toxic substances are used in a fume hood.', 'The hood draws vapours away from the user.'],
  ['Flammable solvents are kept away from flames and hot surfaces.', 'Their vapours can ignite.'],
  ['Hands are washed before leaving the lab, even if gloves were worn.', 'Traces of chemicals can remain.'],
  [
    'Hot glass and hot plates can look like cool ones, so they are treated as hot until known to be cool.',
    'Burns happen from objects that look normal.'
  ],
  [
    'You should know where the eyewash, safety shower, fire extinguisher and exits are before starting work.',
    'Seconds count in an emergency.'
  ],
  ['Food and drink are kept out of the lab and nothing is tasted.', 'Chemicals can contaminate food.'],
  ['A heated reaction or open flame is never left unattended.', 'Fires and boil-overs happen quickly.'],
  [
    'The safety data sheet (SDS) of a chemical lists its hazards and first-aid measures.',
    'It is the standard hazard reference.'
  ],
  [
    'Chemical waste goes into the correctly labelled waste container unless told it may go down the drain.',
    'Many wastes are hazardous to people and the environment.'
  ],
  ['Only the experiments assigned by the instructor are carried out in the lab.', 'Unauthorized work may be unsafe.']
];
const XC_SF = [
  ['Ordinary prescription glasses protect the eyes as well as safety goggles.', 'They do not seal against splashes.'],
  ['Water is poured quickly into concentrated acid so that it mixes well.', 'Add the acid slowly to the water.'],
  ['It is safe to taste a tiny amount of an unknown white solid to identify it.', 'Never taste chemicals.'],
  [
    'A spill of a clear, harmless-looking liquid can be wiped up without telling anyone.',
    'Clear liquids can be corrosive or toxic; report spills.'
  ],
  [
    'After a splash in the eye, rinse for about 30 seconds and then carry on with the experiment.',
    'Flush for at least 15 minutes and get help.'
  ],
  ['Sandals are fine in the lab if thick socks are worn.', 'Open shoes leave the skin exposed to spills and glass.'],
  ['Leftover reagent can be returned to the stock bottle to avoid waste.', 'It risks contaminating the stock.'],
  [
    'When heating a test tube, look straight into its opening to watch the liquid.',
    'It may spit out; point it away and do not look into it.'
  ],
  ['Any non-flammable liquid can be poured down the sink.', 'Many hazardous liquids are not flammable.'],
  ['Hot glass looks different from cool glass, so you can tell by sight if it is safe to touch.', 'It does not.'],
  [
    'A heating mixture can be left for a few minutes while you work across the room.',
    'Never leave heating unattended.'
  ],
  ['Any type of glove protects against every chemical equally.', 'Glove materials differ in what they resist.'],
  ['An unlabelled clear liquid can be assumed to be water.', 'Treat unknowns as hazardous.'],
  ['Eating at the bench is fine if the food is kept away from the chemicals.', 'Food is not allowed in the lab.'],
  [
    'Broken glass can be picked up by hand and put in the regular trash.',
    'Use a brush and dustpan and the glass-disposal container.'
  ],
  ['Mouth pipetting is acceptable for dilute, harmless-looking solutions.', 'It is never acceptable.'],
  ['A fume hood is needed only for chemicals that smell strongly.', 'Some toxic vapours have no odour.'],
  [
    'A Bunsen burner may be lit while an open bottle of acetone sits on the same bench.',
    'Acetone vapour is highly flammable.'
  ],
  ['Containers need no label if the contents will be used within the same lab period.', 'Always label containers.'],
  [
    'After a chemical splash on the skin, wait until the end of the lab to rinse it.',
    'Rinse immediately with plenty of water.'
  ],
  ['Hand-washing is unnecessary when gloves were worn.', 'Gloves can leak and be contaminated; wash anyway.'],
  [
    'An unfamiliar procedure may be tried out alone after hours if it seems straightforward.',
    'Do not work unsupervised or perform unauthorized experiments.'
  ]
];
const xcSafeScn = bank([
  {
    q: 'Concentrated acid splashes on your forearm. What is the best immediate action?',
    a: 'Rinse the area under running water or the safety shower for at least 15 minutes and tell the instructor',
    w: [
      'Wipe it off with a paper towel and keep working',
      'Neutralize it by pouring a base on the skin',
      'Wait to see whether it hurts before doing anything',
      'Cover it with a bandage and finish the experiment'
    ],
    e: 'Fast, prolonged flushing removes the chemical; adding a base can create heat and more damage.'
  },
  {
    q: 'A small fire starts in a beaker on the bench. What is the best response?',
    a: 'Remove the heat source if safe, smother the fire with a non-flammable cover, and alert the instructor',
    w: ['Pour water on it', 'Carry the beaker to the sink', 'Blow it out', 'Ignore it until it burns itself out'],
    e: 'Cutting off oxygen puts out a small fire; water can spread burning solvent and moving a burning beaker is dangerous.'
  },
  {
    q: 'You notice a strong, irritating smell from a reaction in your fume hood. What should you do?',
    a: 'Make sure the sash is lowered, alert the instructor, and follow their instructions',
    w: [
      'Lean in to find the source',
      'Open the sash fully for ventilation',
      'Continue as normal because the hood protects you',
      'Leave quietly without telling anyone'
    ],
    e: 'Report it; do not breathe the vapours or ignore it.'
  },
  {
    q: 'You break a glass thermometer or beaker on the floor. What is the proper way to clean up?',
    a: 'Tell the instructor, then sweep the pieces with a brush and dustpan into the glass-disposal container',
    w: [
      'Pick them up with bare hands and put them in the trash',
      'Leave them for the cleaning staff',
      'Push them under the bench',
      'Wipe them up with a wet paper towel and bin it'
    ],
    e: 'Glass goes in a designated container, and spills must be reported.'
  },
  {
    q: 'Your lab partner gets a chemical in an eye. What do you do first?',
    a: 'Help them to the eyewash station and call for the instructor immediately',
    w: [
      'Let them rub the eye with a clean tissue',
      'Have them wait until the end of class',
      'Put eye drops in the eye',
      'Give them water to drink'
    ],
    e: 'Immediate, prolonged flushing is essential.'
  },
  {
    q: 'You are about to leave the lab after finishing your experiment. Which step is required?',
    a: 'Clean the bench, put away equipment, dispose of waste correctly and wash your hands',
    w: [
      'Leave the waste on the bench for the next class',
      'Pour all solutions down the sink',
      'Keep your goggles on and skip hand-washing',
      'Return unused chemicals to the stock bottles'
    ],
    e: 'Proper clean-up and disposal protect others.'
  }
]);
xAdd(
  'chlab',
  'safety',
  0.55,
  () => xcStmts(XC_ST, XC_SF),
  () => xcStmts(XC_ST, XC_SF),
  xcSafeScn
);

// ======================================================================
// 7. PHYS 121L: linear fits & residuals
// ======================================================================
function xcLinResid() {
  const m = pick([1.5, 2.0, 2.5, 3.0, 0.8, 4.2, 0.5, 1.2]),
    b = pick([-1.0, 0.5, 1.0, 2.0, -0.4, 3.0]);
  const x0 = R(2, 12),
    d = R(-9, 9) / 10;
  if (d === 0) return xcLinResid();
  const fit = m * x0 + b,
    y0 = fit + d;
  const sg = x => (x < 0 ? '−' + Math.abs(x).toFixed(1) : x.toFixed(1));
  return nq(
    `A least-squares line through a data set is y = ${m}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}. At x = ${x0} the measured value is y = ${y0.toFixed(2)}. What is the residual (measured − fitted) at this point?`,
    y0 - fit,
    {
      s: 2,
      fmt: v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(2),
      wrong: [fit - y0 - 0.0, fit, y0, d * 2, d / 2],
      steps: [
        `Fitted value: ${m}(${x0}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fit.toFixed(2)}.`,
        `Residual = ${y0.toFixed(2)} − ${fit.toFixed(2)} = ${(y0 - fit).toFixed(2)}${y0 < fit ? ' (the point is below the line)' : ' (the point is above the line)'}.`
      ],
      hint: 'Residual = measured − predicted.'
    }
  );
}
function xcLinLS() {
  const m = R(2, 9) / 2,
    b = R(-3, 6);
  const ys = [1, 2, 3, 4, 5].map(x => Math.round(m * x + b + R(-6, 6) / 4));
  const s = (-2 * ys[0] - ys[1] + ys[3] + 2 * ys[4]) / 10;
  const mean = ys.reduce((a, c) => a + c, 0) / 5;
  const ic = mean - 3 * s;
  const k = pick(['slope', 'intercept', 'resid']);
  const table = `x: 1, 2, 3, 4, 5; y: ${ys.join(', ')}`;
  const base = `A least-squares line y = mx + c is fitted to these data (${table}). `;
  const st = [
    `Here x̄ = 3 and Σ(x − x̄)² = 10, so m = Σ(x − x̄)y / 10 = (−2·${ys[0]} − ${ys[1]} + ${ys[3]} + 2·${ys[4]})/10 = ${s.toFixed(2)}.`,
    `ȳ = ${mean.toFixed(2)}, so c = ȳ − m x̄ = ${mean.toFixed(2)} − 3(${s.toFixed(2)}) = ${ic.toFixed(2)}.`.replace(
      /-/g,
      '−'
    )
  ];
  const fmt = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  if (k === 'slope')
    return nq(base + 'What is the slope m?', s, {
      fmt,
      wrong: [(ys[4] - ys[0]) / 4, ys[1] - ys[0], s + 0.5, s - 0.5, -s],
      steps: st,
      hint: 'Use m = Σ(x − x̄)y / Σ(x − x̄)².'
    });
  if (k === 'intercept')
    return nq(base + 'What is the intercept c?', ic, {
      fmt,
      wrong: [mean, ys[0] - s, ic + 1, ic - 1, -ic],
      steps: st,
      hint: 'The line passes through (x̄, ȳ).'
    });
  const x = pick([1, 2, 4, 5]);
  const r = ys[x - 1] - (ic + s * x);
  return nq(base + `What is the residual (measured − fitted) at x = ${x}?`, r, {
    fmt,
    wrong: [-r, ys[x - 1] - mean, ic + s * x, r + 0.5, r - 0.5],
    steps: [
      ...st,
      `Fitted at x = ${x}: ${ic.toFixed(2)} + ${s.toFixed(2)}(${x}) = ${(ic + s * x).toFixed(2)}; residual = ${ys[x - 1]} − ${(ic + s * x).toFixed(2)} = ${r.toFixed(2)}.`
    ],
    hint: 'Fitted value first, then measured − fitted.'
  });
}
function xcLinPhys() {
  const k = R(0, 2);
  if (k === 0) {
    const g = R(965, 995) / 100,
      n = (4 * Math.PI ** 2) / g;
    const s = Math.round(n * 100) / 100;
    return nq(
      `A student plots T (s) against √L (m<sup>1/2</sup>) for a simple pendulum and finds a slope of ${s.toFixed(2)} s/m<sup>1/2</sup>. What value of g does this imply?`,
      (4 * Math.PI ** 2) / (s * s),
      {
        s: 3,
        unit: 'm/s²',
        pos: true,
        wrong: [(2 * Math.PI) / s, (4 * Math.PI ** 2) / s, s * s * 4 * Math.PI ** 2, 2 * Math.PI * s],
        steps: [
          'T = 2π√(L/g) = (2π/√g)√L, so the slope is 2π/√g.',
          `g = (2π/slope)² = (${sig(2 * Math.PI, 4)}/${s.toFixed(2)})² = ${sig(((2 * Math.PI) / s) ** 2, 3)} m/s².`
        ],
        hint: 'Slope = 2π/√g.'
      }
    );
  }
  if (k === 1) {
    const kk = R(10, 90),
      s = Math.round(((4 * Math.PI ** 2) / kk) * 1000) / 1000;
    return nq(
      `A mass–spring student plots T² (s²) against mass m (kg) and finds a slope of ${s.toFixed(3)} s²/kg. What is the spring constant k?`,
      (4 * Math.PI ** 2) / s,
      {
        s: 3,
        unit: 'N/m',
        pos: true,
        wrong: [s * 4 * Math.PI ** 2, (2 * Math.PI) / s, s, (4 * Math.PI) / s],
        steps: [
          'T = 2π√(m/k) ⇒ T² = (4π²/k) m, so slope = 4π²/k.',
          `k = 4π²/slope = ${sig(4 * Math.PI ** 2, 4)}/${s.toFixed(3)} = ${sig((4 * Math.PI ** 2) / s, 3)} N/m.`
        ],
        hint: 'Square the period equation to get a straight line.'
      }
    );
  }
  const kk = R(15, 90),
    s = Math.round(kk * 10) / 10;
  const dx = R(3, 12) / 100;
  return nq(
    `A spring has a force–extension graph (F in N against x in m) with a best-fit slope of ${s.toFixed(1)} N/m. What force does the fit predict at x = ${dx.toFixed(2)} m (intercept taken as zero)?`,
    s * dx,
    {
      s: 3,
      unit: 'N',
      pos: true,
      wrong: [s / dx, dx / s, s * dx * 9.81, s + dx],
      steps: [
        'The slope of F vs x is the spring constant, F = kx.',
        `F = ${s.toFixed(1)} × ${dx.toFixed(2)} = ${sig(s * dx, 3)} N.`
      ],
      hint: 'F = kx.'
    }
  );
}
const xcLinBank = bank([
  {
    q: 'The residuals of a straight-line fit are random, about equally above and below zero, with no pattern. This suggests…',
    a: 'a straight line is a reasonable model for the data',
    w: [
      'the data have no uncertainty',
      'a quadratic model is required',
      'the slope must be zero',
      'there is a systematic error in every point'
    ],
    e: 'Structureless scatter means the line captures the trend.'
  },
  {
    q: 'The residuals of a straight-line fit form a smooth U-shaped (curved) pattern against x. This suggests…',
    a: 'the relationship is curved, so a straight line is not the right model',
    w: [
      'the data are perfectly linear',
      'the uncertainties are too large to see a trend',
      'the slope is exactly zero',
      'the fit should be forced through the origin'
    ],
    e: 'A systematic curve in the residuals means the model is wrong, not just noisy.'
  },
  {
    q: 'For a least-squares line that includes an intercept, the sum of the residuals is…',
    a: 'zero',
    w: ['the slope', 'the intercept', 'always positive', 'equal to the number of points'],
    e: 'The fit passes through (x̄, ȳ), so positive and negative residuals cancel.'
  },
  {
    q: 'A point lies below the best-fit line. Its residual (measured − fitted) is…',
    a: 'negative',
    w: ['positive', 'zero', 'equal to the slope', 'undefined'],
    e: 'The measured value is smaller than the fitted value.'
  },
  {
    q: 'Residuals that fan out, growing larger as x increases, suggest…',
    a: 'the uncertainty is not constant across the data',
    w: [
      'the slope is too small',
      'the data are perfectly accurate',
      'the fit has zero intercept',
      'the points are all random in sign'
    ],
    e: 'Growing scatter means unequal uncertainties (a weighted fit may be appropriate).'
  },
  {
    q: 'Why does least-squares fitting minimize the sum of the <i>squares</i> of residuals rather than the sum of the residuals?',
    a: 'positive and negative residuals would otherwise cancel',
    w: [
      'squares are always smaller than residuals',
      'it forces the line through the origin',
      'it makes the slope equal to 1',
      'it removes the need for uncertainties'
    ],
    e: 'Residuals sum to zero for many lines, so squares give a unique best line.'
  },
  {
    q: 'Two fits to the same data have R² = 0.998 and R² = 0.93. Which statement is justified?',
    a: 'The first line follows the data more closely, but the residual plot should still be checked for patterns',
    w: [
      'The second is more accurate in every case',
      'R² proves the first model is physically correct',
      'R² has no connection to the scatter',
      'The first must have the larger slope'
    ],
    e: 'R² measures fraction of variance explained, not physical correctness.'
  },
  {
    q: 'On a plot of y against x, the best-fit line has an intercept of 0.3 even though theory says the line should pass through the origin. A reasonable interpretation is…',
    a: 'the intercept may be consistent with zero within its uncertainty, or there may be a systematic offset',
    w: [
      'the theory is wrong whatever the uncertainty is',
      'the slope must be 0.3',
      'the data are invalid',
      'the residuals must all be positive'
    ],
    e: 'Compare the intercept with its uncertainty before concluding anything.'
  }
]);
xAdd('phlab', 'linfit', 0.5, xcLinResid, xcLinLS, xcLinLS, xcLinPhys, xcLinBank);
