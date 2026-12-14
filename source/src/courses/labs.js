// ===== CHEM 120L and PHYS 121L: lab courses built from the Fall 2026 LEARN materials =====
// Topics follow the lab manuals, technique documents and exam overviews. All questions are original,
// with new numbers each time; no course text is copied.
// CHEM 120L exam: 50 MC (A–E), Wednesday Dec 16, 12:30–2:30; a favourite type is "pick the one statement that doesn't match".
// PHYS 121L exam: 50 MC, about 10 per experiment, formula sheet provided, quick calculations only.
function oddOne(bank, stem) {
  const T = shuffle(bank.filter(s => s[1])),
    F = shuffle(bank.filter(s => !s[1]));
  let majT = Math.random() < 0.5;
  if ((majT ? T : F).length < 4) majT = !majT;
  const maj = majT ? T : F,
    min = majT ? F : T;
  if (maj.length < 4 || !min.length) return null;
  const odd = min[0],
    rest = maj.slice(0, 4);
  return mc(
    `${stem ? stem + ' ' : ''}Choose the one statement that does not match the others. (Either four are correct and one is incorrect, or four are incorrect and one is correct.)`,
    odd[0],
    rest.map(s => s[0]),
    [
      `Four of these are ${majT ? 'correct' : 'incorrect'}, so the answer is the one ${majT ? 'incorrect' : 'correct'} statement: “${odd[0]}” ${odd[2] || ''}`,
      ...rest.map(s => `${s[1] ? 'Correct' : 'Incorrect'}: ${s[0]} ${s[2] || ''}`)
    ],
    'Mark each statement true or false first, then find the one that is different.',
    { n: 5 }
  );
}
const oneOf = bank => () => {
  const it = pick(bank);
  return typeof it === 'function' ? it() : mc(it.q, it.a, shuffle(it.w.slice()), [it.e], it.h || '');
};
const mixW = pairs => () => {
  let r = Math.random() * pairs.reduce((a, p) => a + p[0], 0);
  for (const [w, g] of pairs) {
    if ((r -= w) < 0) {
      const q = g();
      if (q) return q;
    }
  }
  return pairs[0][1]();
};

// ---------------- CHEM 120L ----------------
const CL_SAFE = [
  ['Splash-proof safety goggles must be worn in the lab; ordinary glasses are not enough.', true, ''],
  [
    'Water may be added quickly to concentrated strong acid.',
    false,
    'Always add acid to water, slowly, never the reverse: the heat released can make the mixture boil and spatter.'
  ],
  ['A damaged item signed out from the storeroom should be reported and replaced, not used.', true, ''],
  ['Deionized (DI) water, not tap water, is used for solutions in the first-year lab.', true, ''],
  ['Strong acids such as concentrated HNO₃ are dispensed in the fume hood.', true, ''],
  [
    'A snorkel exhaust is only needed when a gas is toxic at any concentration.',
    false,
    'It is also used for irritating sprays and mists, such as the acidic fizz when zinc reacts with acid.'
  ],
  [
    'Read the bottle label carefully before taking a reagent, even for familiar acids.',
    true,
    'Several similar acids sit side by side in the hood; grabbing the wrong one ruins the step.'
  ],
  [
    'Hot glassware can be cooled quickly in an ice bath before weighing.',
    false,
    'Sudden cooling can crack it, and a cold item gathers condensation. Let it cool on the bench.'
  ],
  ['Benches are wiped with soapy water before leaving the lab.', true, ''],
  [
    'Glassware markings are best removed with acetone.',
    false,
    'Use a damp paper towel with glassware soap; solvents are not needed.'
  ]
];
const CL_GLASS = [
  ['A volumetric flask is marked TC ("to contain") and is used to prepare solutions of an exact volume.', true, ''],
  ['A volumetric pipette is marked TD ("to deliver") and delivers one fixed volume very accurately.', true, ''],
  [
    'A burette is used to deliver variable volumes accurately, read to ±0.01 mL estimated.',
    true,
    'Read to the second decimal place by estimating between the 0.1 mL marks.'
  ],
  [
    'A Griffin beaker is a good choice for measuring 10.00 mL of solution.',
    false,
    'Beakers are only rated to about ±5 %. Use a pipette or burette for 10.00 mL.'
  ],
  [
    'A 10 mL graduated cylinder can measure 8.00 mL to the stated precision.',
    false,
    'It measures to about ±0.1 mL, so it can give 8.0 mL, not 8.00 mL.'
  ],
  ['An analytical balance reads to ±0.0001 g; a top-loading balance reads to about ±0.01 g.', true, ''],
  [
    'An Erlenmeyer flask is ideal when you want a gas to escape quickly from a reaction.',
    false,
    'Its sloped walls and narrow neck keep material in. A beaker lets gas escape much faster.'
  ],
  [
    'Rough amounts of a reagent in excess can be weighed on the top-loading balance.',
    true,
    'Only quantities used in calculations need the analytical balance.'
  ],
  ['A Büchner funnel and vacuum flask are used together for vacuum filtration.', true, ''],
  [
    'The last drop left in the tip of a TD volumetric pipette should be blown out.',
    false,
    'It is calibrated to leave that drop; touch the tip to the wall instead.'
  ]
];
const CL_TECH = [
  ['Weighing by difference means weighing the container before and after removing a sample.', true, ''],
  [
    'When weighing by difference, all the samples must have exactly the same mass.',
    false,
    'They only need to be close to the target; each mass is known accurately from the difference.'
  ],
  [
    'A burette is rinsed with a small portion of the titrant before it is filled.',
    true,
    'Rinsing with water would dilute the titrant.'
  ],
  [
    'An air bubble in the burette tip that disappears during a titration makes the recorded volume too large.',
    true,
    "The bubble's volume is counted as delivered titrant but no liquid left."
  ],
  ['In recrystallization, the impure solid is dissolved in the minimum amount of hot solvent.', true, ''],
  [
    'Cooling a recrystallization quickly in ice gives the purest crystals.',
    false,
    'Slow cooling gives purer crystals; fast cooling traps impurities.'
  ],
  ['Filter paper should be wetted with solvent to seal it to the Büchner funnel before filtering.', true, ''],
  [
    'Refluxing lets a mixture be heated for a long time without losing solvent.',
    true,
    'The condenser returns vapour to the flask.'
  ],
  ['Quantitative transfer means rinsing the container several times and adding all the rinses.', true, ''],
  ['Decanting separates a liquid from a settled solid by pouring off the liquid.', true, ''],
  [
    'The filtrate is the solid left on the filter paper.',
    false,
    'The filtrate is the liquid that passes through. The solid on the paper is the residue.'
  ],
  ['Bumping is the violent boiling that can throw material out of a beaker; stirring helps prevent it.', true, '']
];
const CL_CU = [
  ['Copper metal dissolves in nitric acid, giving a blue-green solution and a brown gas (NO₂).', true, ''],
  ['Adding NaOH to Cu(NO₃)₂ gives a blue precipitate of Cu(OH)₂.', true, ''],
  ['Heating Cu(OH)₂ converts it to black CuO.', true, ''],
  ['CuO dissolves in sulfuric acid to give a blue CuSO₄ solution.', true, ''],
  [
    'Zinc recovers copper from CuSO₄(aq) because copper is more reactive than zinc.',
    false,
    'Zinc is more reactive; it is oxidized and reduces Cu²⁺ to Cu.'
  ],
  ['Excess zinc is removed with HCl, which dissolves Zn but not Cu.', true, ''],
  ['The reaction of Cu with HNO₃ is a redox reaction.', true, 'Cu goes from 0 to +2.'],
  [
    'Cu(NO₃)₂ + 2 NaOH → Cu(OH)₂ + 2 NaNO₃ is a redox reaction.',
    false,
    'No oxidation numbers change: it is a precipitation (double displacement).'
  ],
  ['A percent recovery above 100 % usually means the copper was not fully dried or zinc remained.', true, ''],
  [
    'Using HCl instead of H₂SO₄ to dissolve CuO gives a bright green solution.',
    true,
    'Chloride complexes of copper are green; the step should give blue CuSO₄.'
  ],
  [
    'The nitric acid volume must be measured to ±0.01 mL because it is used in the yield calculation.',
    false,
    'HNO₃ is in excess, so a rough measurement is fine.'
  ],
  [
    'The copper wire is weighed on the analytical balance because its mass is used to find the percent recovery.',
    true,
    ''
  ]
];
const CL_TIT = [
  ['A primary standard is a very pure, stable solid whose mass gives an accurate number of moles.', true, ''],
  [
    'NaOH is a good primary standard.',
    false,
    'Solid NaOH absorbs water and CO₂ from the air, so its mass is unreliable. It is standardized against a primary standard.'
  ],
  ['Oxalic acid is diprotic: one mole reacts with two moles of NaOH.', true, ''],
  ['The molar mass of oxalic acid dihydrate includes the two waters of hydration.', true, 'H₂C₂O₄·2H₂O, 126.07 g/mol.'],
  ['Phenolphthalein is colourless in acid and turns pink at the endpoint with NaOH.', true, ''],
  [
    '"Good agreement" between titration trials means all three volumes are identical.',
    false,
    'It means the volumes fall within an agreed tolerance of each other.'
  ],
  ['If the endpoint is overshot, the recorded NaOH volume is too large.', true, ''],
  ["Three trials are done so that a mistake in one shows up as a value that doesn't match.", true, ''],
  ['A monoprotic acid gives one H⁺ per molecule; a triprotic acid gives three.', true, ''],
  [
    'Adding extra DI water to dissolve an acid sample changes the volume of NaOH needed.',
    false,
    'The moles of acid are unchanged, so the NaOH volume is the same.'
  ]
];
const CL_CHR = [
  ['In the ion-exchange column, each Cu²⁺ that binds releases two H⁺ ions.', true, ''],
  [
    'The eluent is the solution collected from the bottom of the column.',
    false,
    'That is the eluate. The eluent is the mobile phase poured through (here DI water).'
  ],
  ['The resin is the stationary phase; DI water is the mobile phase.', true, ''],
  [
    'If some H⁺ was not rinsed out before the sample was loaded, the calculated [Cu²⁺] would be too high.',
    true,
    'Extra H⁺ ends up in the eluate and gets titrated.'
  ],
  [
    'If some binding sites were empty (not holding H⁺), the calculated [Cu²⁺] would be too high.',
    false,
    'Cu²⁺ would bind without releasing H⁺, so the result is too low.'
  ],
  ['The column is regenerated by flushing it with strong acid, which puts H⁺ back on the sites.', true, ''],
  [
    'The pH of the drop at the column tip, not the flask, shows whether rinsing is complete.',
    true,
    'The flask always contains the released acid.'
  ],
  [
    'The rinse is added all at once to save time.',
    false,
    'Small portions push the sample through as a narrow band; a large volume would just dilute it.'
  ],
  ['Ions with a larger charge generally bind more strongly to a cation-exchange resin.', true, ''],
  ['The H⁺ in the eluate is measured by titration with standardized NaOH.', true, '']
];
const CL_AC = [
  ['Acetaminophen is made by acetylating the amine group of 4-aminophenol, forming an amide.', true, ''],
  ['Acetic anhydride is the product of the synthesis.', false, 'It is a reagent; acetic acid is the by-product.'],
  ['A pure solid melts over a narrow range; impurities lower and broaden the melting range.', true, ''],
  ['A percent yield over 100 % after drying usually means the product is still wet or impure.', true, ''],
  ['Recrystallization works because the product is more soluble in hot solvent than in cold solvent.', true, ''],
  ['A supersaturated solution holds more dissolved solute than it can at equilibrium.', true, ''],
  [
    'Using too much solvent in recrystallization increases the yield.',
    false,
    'More product stays dissolved when cold, so the yield drops.'
  ],
  ['Vacuum filtration is used to collect the crystals quickly and pull off the solvent.', true, ''],
  [
    'Synthesis, isolation and purification are the same step.',
    false,
    'Synthesis makes the product, isolation separates it from the mixture, purification removes impurities.'
  ],
  ['Scratching the flask or adding a seed crystal can start crystallization.', true, '']
];
const CL_EM = [
  ['An emission spectrum shows bright lines where excited atoms release photons.', true, ''],
  ['An incandescent bulb gives a line spectrum.', false, 'A hot filament gives a continuous spectrum.'],
  ['A fluorescent lamp shows mercury emission lines on top of a broad glow from its phosphor coating.', true, ''],
  ['An absorption spectrum shows dark lines at the wavelengths the atoms absorb.', true, ''],
  ['Lines in the visible hydrogen spectrum (Balmer series) end at n = 2.', true, ''],
  [
    'A larger wavenumber means a longer wavelength.',
    false,
    'Wavenumber = 1/λ, so a larger wavenumber means a shorter wavelength.'
  ],
  ['Each element has its own characteristic set of emission lines.', true, ''],
  [
    'The Rydberg constant can be found from the slope of 1/λ plotted against (1/n<sub>f</sub>² − 1/n<sub>i</sub>²).',
    true,
    ''
  ],
  [
    'Transitions to n = 1 from higher levels produce visible light.',
    false,
    'They are in the ultraviolet (Lyman series).'
  ],
  ['A higher-energy photon has a higher frequency.', true, 'E = hν.']
];
const AMX = { Cu: 63.55, O: 16.0, H: 1.008, S: 32.06, N: 14.01, C: 12.01, Zn: 65.38 };
function clCuCalc() {
  const v = R(0, 2);
  const m0 = round(R(400, 650) / 1000, 4);
  if (v === 0) {
    const f = R(80, 108) / 100,
      m1 = round(m0 * f, 4);
    return nq(
      `A student starts with ${m0.toFixed(4)} g of copper wire and recovers ${m1.toFixed(4)} g of copper at the end of the reaction series. What is the percent recovery?`,
      (m1 / m0) * 100,
      {
        s: 3,
        unit: '%',
        pos: true,
        wrong: [(m0 / m1) * 100, (m1 / m0) * 100 + (f < 1 ? -6 : 6), 100 - (m1 / m0) * 100],
        steps: [
          '% recovery = (mass recovered / mass started) × 100.',
          `${m1.toFixed(4)}/${m0.toFixed(4)} × 100 = ${sig((m1 / m0) * 100, 4)} %.`,
          m1 > m0
            ? 'Above 100 %: likely water left in the copper, or unreacted zinc.'
            : 'Below 100 %: copper lost in transfers, filtration or bumping.'
        ],
        hint: 'Copper is conserved through the whole series, so the ideal recovery is 100 %.'
      }
    );
  }
  if (v === 1) {
    const [nm, f, M] = pick([
      ['Cu(OH)₂', 'Cu(OH)2', 63.55 + 2 * 17.008],
      ['CuO', 'CuO', 79.55],
      ['CuSO₄', 'CuSO4', 159.61],
      ['Cu(NO₃)₂', 'Cu(NO3)2', 187.57]
    ]);
    const t = (m0 / 63.55) * M;
    return nq(
      `Starting from ${m0.toFixed(4)} g of Cu, what is the theoretical mass of ${nm} in the copper reaction series?`,
      t,
      {
        s: 4,
        unit: 'g',
        pos: true,
        wrong: [m0, (m0 * 63.55) / M, t * 2, m0 / M],
        steps: [
          `n(Cu) = ${m0.toFixed(4)}/63.55 = ${sig(m0 / 63.55, 4)} mol.`,
          `Every copper compound in the series has one Cu, so n(${nm}) = n(Cu).`,
          `mass = ${sig(m0 / 63.55, 4)} × ${sig(M, 5)} = ${sig(t, 4)} g.`
        ],
        hint: 'One Cu per formula unit all the way through.'
      }
    );
  }
  const [eq, des, dM, rM] = pick([
    ['Cu(OH)₂(s) → CuO(s) + H₂O(l)', 'CuO', 79.55, 97.56],
    ['CuO(s) + H₂SO₄(aq) → CuSO₄(aq) + H₂O(l)', 'CuSO₄', 159.61, 79.55 + 98.08],
    ['Cu(NO₃)₂ + 2 NaOH → Cu(OH)₂ + 2 NaNO₃', 'Cu(OH)₂', 97.56, 187.57 + 2 * 40.0],
    ['CuSO₄ + Zn → ZnSO₄ + Cu', 'Cu', 63.55, 159.61 + 65.38]
  ]);
  const ae = (dM / rM) * 100;
  return nq(
    `What is the percent atom economy for this step, with ${des} as the desired product?<div class="sys">${eq}</div>`,
    ae,
    {
      s: 3,
      unit: '%',
      pos: true,
      wrong: [100 - ae, (rM / dM) * 100 > 100 ? ae / 2 : (rM / dM) * 100, ae * 1.2],
      steps: [
        '% AE = (molar mass of desired product)/(total molar mass of reactants, with coefficients) × 100.',
        `= ${sig(dM, 5)}/${sig(rM, 5)} × 100 = ${sig(ae, 3)} %.`
      ],
      hint: 'Atom economy uses the balanced equation, not experimental masses.'
    }
  );
}
function clTitCalc() {
  const v = R(0, 2);
  if (v === 0) {
    const m = round(R(600, 700) / 1000, 4),
      V = round(R(900, 1300) / 100, 2);
    const n = ((m / 126.07) * 10) / 100,
      c = (2 * n) / (V / 1000);
    return nq(
      `${m.toFixed(4)} g of oxalic acid dihydrate (H₂C₂O₄·2H₂O, 126.07 g/mol) is dissolved and diluted to 100.00 mL. A 10.00 mL portion needs ${V.toFixed(2)} mL of NaOH to reach the phenolphthalein endpoint. What is the concentration of the NaOH?`,
      c,
      {
        s: 4,
        unit: 'mol L<sup>−1</sup>',
        pos: true,
        wrong: [c / 2, c * 10, m / 126.07 / (V / 1000), ((((m / 90.04) * 10) / 100) * 2) / (V / 1000)],
        steps: [
          `n(oxalic acid) in 10.00 mL = ${m.toFixed(4)}/126.07 × (10.00/100.00) = ${sig(n, 4)} mol.`,
          'Oxalic acid is diprotic: n(NaOH) = 2 × n(acid).',
          `c = ${sig(2 * n, 4)} mol / ${(V / 1000).toFixed(5)} L = ${sig(c, 4)} mol L⁻¹.`
        ],
        hint: 'Only one tenth of the standard is titrated, and each acid molecule takes two OH⁻.'
      }
    );
  }
  if (v === 1) {
    const k = pick([1, 1, 2, 3]),
      M = pick([122.12, 134.09, 150.09, 192.12, 204.22, 176.12, 118.09, 90.04]),
      c = round(R(950, 1100) / 10000, 4),
      m = round(R(150, 350) / 1000, 4);
    const V = ((k * m) / M / c) * 1000;
    return nq(
      `A ${m.toFixed(4)} g sample of an unknown ${['', 'mono', 'di', 'tri'][k]}protic acid needs ${V.toFixed(2)} mL of ${c.toFixed(4)} mol L<sup>−1</sup> NaOH to reach the endpoint. What is the molar mass of the acid?`,
      M,
      {
        s: 4,
        unit: 'g mol<sup>−1</sup>',
        pos: true,
        wrong: [M / k === M ? M * 2 : M / k, M * k === M ? M / 2 : M * k, m / (c * V), M * 1.1],
        steps: [
          `n(NaOH) = ${c.toFixed(4)} × ${(V / 1000).toFixed(5)} = ${sig((c * V) / 1000, 4)} mol.`,
          `The acid gives ${k} H⁺ per molecule: n(acid) = ${sig((c * V) / 1000 / k, 4)} mol.`,
          `M = ${m.toFixed(4)} g / ${sig((c * V) / 1000 / k, 4)} mol = ${sig(M, 4)} g/mol.`
        ],
        hint: 'Moles of acid = moles of NaOH ÷ number of acidic protons.'
      }
    );
  }
  const err = pick([
    [
      'The burette was rinsed with DI water but not with NaOH before filling, during the standardization of NaOH.',
      'lower',
      'The NaOH is diluted, more volume is needed, so the calculated concentration comes out lower than its true value.'
    ],
    [
      'An air bubble in the burette tip disappeared during the standardization titration.',
      'lower',
      'The recorded volume is too large, so c(NaOH) = n/V comes out too low.'
    ],
    [
      'The endpoint was overshot when titrating the unknown acid (with correctly standardized NaOH).',
      'lower',
      'Too much NaOH volume → too many moles of acid calculated → molar mass = mass/moles comes out too low.'
    ],
    [
      'Some of the unknown acid sample was spilled after weighing but before titrating.',
      'higher',
      'Fewer moles are titrated, so the calculated moles are too small and the molar mass comes out too high.'
    ],
    [
      'Extra DI water was used to dissolve the unknown acid sample.',
      'unchanged',
      "The moles of acid don't change, so the volume of NaOH and the result are unchanged."
    ]
  ]);
  return mc(
    `${err[0]} How does this affect the ${/standardization/.test(err[0]) ? 'calculated NaOH concentration' : 'calculated molar mass of the unknown acid'}?`,
    `It is ${err[1]}.`,
    ['It is higher.', 'It is lower.', 'It is unchanged.', 'The effect cannot be predicted.'].filter(
      x => x !== `It is ${err[1]}.`
    ),
    [err[2]],
    'Follow the error through: which measured number changes, and which way does it push the calculation?'
  );
}
function clChrCalc() {
  const c = round(R(950, 1100) / 10000, 4),
    Vs = 10.0,
    cu = round(R(40, 110) / 1000, 4);
  const V = (2 * cu * Vs) / c;
  const v = R(0, 1);
  if (v === 0)
    return nq(
      `A 10.00 mL sample containing Cu²⁺ is passed through an H⁺-form ion-exchange column. The eluate needs ${V.toFixed(2)} mL of ${c.toFixed(4)} mol L<sup>−1</sup> NaOH to reach the endpoint. What is [Cu²⁺] in the sample?`,
      cu,
      {
        s: 3,
        unit: 'mol L<sup>−1</sup>',
        pos: true,
        wrong: [cu * 2, cu / 2, ((c * V) / Vs) * 10, (c * V) / 1000],
        steps: [
          `n(H⁺) = n(NaOH) = ${c.toFixed(4)} × ${(V / 1000).toFixed(5)} = ${sig((c * V) / 1000, 4)} mol.`,
          'Each Cu²⁺ releases 2 H⁺: n(Cu²⁺) = n(H⁺)/2.',
          `[Cu²⁺] = ${sig((c * V) / 2000, 4)} mol / 0.01000 L = ${sig(cu, 3)} mol L⁻¹.`
        ],
        hint: 'Cu²⁺ : H⁺ is 1 : 2.'
      }
    );
  const ppm = cu * 63.55 * 1000;
  return nq(
    `The eluate from a 10.00 mL Cu²⁺ sample needs ${V.toFixed(2)} mL of ${c.toFixed(4)} mol L<sup>−1</sup> NaOH. What is the copper concentration in mg/L?`,
    ppm,
    {
      s: 3,
      unit: 'mg L<sup>−1</sup>',
      pos: true,
      wrong: [ppm * 2, ppm / 2, cu * 1000, ((ppm / 63.55) * 1000) / 1000],
      steps: [
        `[Cu²⁺] = (${c.toFixed(4)} × ${(V / 1000).toFixed(5)}/2)/0.01000 = ${sig(cu, 3)} mol/L.`,
        `× 63.55 g/mol × 1000 mg/g = ${sig(ppm, 3)} mg/L.`
      ]
    }
  );
}
function clAcCalc() {
  const m = round(R(200, 350) / 100, 2),
    Vaa = round(R(25, 45) / 10, 1);
  const nA = m / 109.13,
    nB = (Vaa * 1.08) / 102.09;
  const lim = nA < nB ? '4-aminophenol' : 'acetic anhydride';
  const th = Math.min(nA, nB) * 151.16;
  const v = R(0, 1);
  if (v === 0)
    return nq(
      `4-Aminophenol (109.13 g/mol) reacts 1 : 1 with acetic anhydride (102.09 g/mol, density 1.08 g/mL) to give acetaminophen (151.16 g/mol). Using ${m.toFixed(2)} g of 4-aminophenol and ${Vaa} mL of acetic anhydride, what is the theoretical yield of acetaminophen?`,
      th,
      {
        s: 3,
        unit: 'g',
        pos: true,
        wrong: [
          Math.max(nA, nB) * 151.16,
          (m * 151.16) / 109.13 === th ? (Vaa * 1.08 * 151.16) / 102.09 : (m * 151.16) / 109.13,
          m,
          (Vaa * 151.16) / 102.09
        ],
        steps: [
          `n(4-aminophenol) = ${m.toFixed(2)}/109.13 = ${sig(nA, 3)} mol.`,
          `n(acetic anhydride) = ${Vaa} × 1.08/102.09 = ${sig(nB, 3)} mol.`,
          `The limiting reagent is ${lim}. Theoretical yield = ${sig(Math.min(nA, nB), 3)} × 151.16 = ${sig(th, 3)} g.`
        ],
        hint: 'Convert the liquid with density first, then find the limiting reagent.'
      }
    );
  const act = round((th * R(45, 85)) / 100, 2);
  // Work from the printed (3 s.f.) theoretical yield, so the answer matches what the student can compute.
  const thS = sig(th, 3),
    thD = Number(thS);
  return nq(
    `The theoretical yield of acetaminophen is ${thS} g and ${act.toFixed(2)} g of dry, pure product is recovered. What is the percent yield?`,
    (act / thD) * 100,
    {
      s: 3,
      unit: '%',
      pos: true,
      wrong: [(thD / act) * 100, 100 - (act / thD) * 100, (act / m) * 100],
      steps: [`% yield = actual/theoretical × 100 = ${act.toFixed(2)}/${thS} × 100 = ${sig((act / thD) * 100, 3)} %.`]
    }
  );
}
const RINF = 1.097e7;
function clEmCalc() {
  const v = R(0, 2);
  if (v === 0) {
    const ni = R(3, 6);
    const inv = RINF * (1 / 4 - 1 / ni ** 2),
      lam = (1 / inv) * 1e9;
    return nq(
      `Using 1/λ = R<sub>H</sub>(1/n<sub>f</sub>² − 1/n<sub>i</sub>²) with R<sub>H</sub> = 1.097 × 10⁷ m⁻¹, what wavelength is emitted when a hydrogen electron falls from n = ${ni} to n = 2?`,
      lam,
      {
        s: 4,
        unit: 'nm',
        pos: true,
        wrong: [(1 / (RINF * (1 - 1 / ni ** 2))) * 1e9, lam * 0.8, lam * 1.25, lam * 2],
        steps: [
          `1/λ = 1.097 × 10⁷ × (1/4 − 1/${ni * ni}) = ${sig(inv, 4)} m⁻¹.`,
          `λ = ${sig(1 / inv, 4)} m = ${sig(lam, 4)} nm.`
        ],
        hint: 'Balmer lines end at n = 2.'
      }
    );
  }
  if (v === 1) {
    const lam = R(380, 700),
      toW = Math.random() < 0.6;
    const wn = 1e7 / lam;
    return toW
      ? nq(`Convert a wavelength of ${lam} nm to a wavenumber in cm⁻¹.`, wn, {
          s: 4,
          unit: 'cm⁻¹',
          pos: true,
          wrong: [1e9 / lam, 1e5 / lam, lam * 1e-7, wn / 100],
          steps: [
            'Wavenumber = 1/λ. With λ in cm: λ = ' + lam + ' × 10⁻⁷ cm.',
            `1/λ = ${sig(wn, 4)} cm⁻¹ (shortcut: 10⁷/λ in nm).`
          ]
        })
      : nq(`A line has a wavenumber of ${sig(wn, 4)} cm⁻¹. What is its wavelength in nm?`, lam, {
          s: 3,
          unit: 'nm',
          pos: true,
          wrong: [1e9 / wn, 1e5 / wn, lam * 10],
          steps: [`λ (nm) = 10⁷/(wavenumber in cm⁻¹) = 10⁷/${sig(wn, 4)} = ${sig(lam, 3)} nm.`]
        });
  }
  const ni = R(3, 5),
    Rexp = (RINF * R(97, 103)) / 100;
  const lam = (1 / (Rexp * (1 / 4 - 1 / ni ** 2))) * 1e9;
  return nq(
    `A student measures the hydrogen line from n = ${ni} to n = 2 at ${sig(lam, 4)} nm. What experimental value of R<sub>H</sub> does this give?`,
    Rexp,
    {
      s: 4,
      unit: 'm⁻¹',
      pos: true,
      wrong: [Rexp * 1e-2, (Rexp / (1 / 4 - 1 / ni ** 2)) * 1e-9, RINF, Rexp * 2],
      steps: [
        `R<sub>H</sub> = (1/λ)/(1/4 − 1/${ni * ni}).`,
        `1/λ = ${sig(1e9 / lam, 4)} m⁻¹; (1/4 − 1/${ni * ni}) = ${sig(1 / 4 - 1 / ni ** 2, 4)}.`,
        `R<sub>H</sub> = ${sig(Rexp, 4)} m⁻¹ (accepted: 1.097 × 10⁷ m⁻¹).`
      ]
    }
  );
}
function clSig() {
  const v = R(0, 2);
  if (v === 0) {
    const set = [
      ['0.0456', 3],
      ['17.8349', 6],
      ['6.60 × 10²', 3],
      ['6.6 × 10²', 2],
      ['100.00', 5],
      ['0.00250', 3],
      ['2.050', 4],
      ['1.0070', 5],
      ['40.0', 3],
      ['0.10', 2],
      ['3.0 × 10⁻⁴', 2],
      ['250.', 3]
    ];
    const [x, n] = pick(set);
    return nq(`How many significant figures are in ${x}?`, n, {
      int: true,
      pos: true,
      wrong: [n + 1, n - 1, n + 2].filter(k => k > 0),
      steps: [
        'Leading zeros only locate the decimal and are not significant. Zeros after a decimal point (trailing) and zeros between digits are significant.',
        `${x} has ${n}.`
      ]
    });
  }
  if (v === 1) {
    const a = round(R(1000, 9999) / 1000, 3),
      b = round(R(10, 99) / 10, 1);
    const p = a * b;
    return mc(
      `A student multiplies ${a.toFixed(3)} by ${b.toFixed(1)}. How should the result be reported?`,
      sig(p, 2),
      [sig(p, 3), sig(p, 4), p.toFixed(3), sig(p, 1)].filter(x => x !== sig(p, 2)),
      [
        `Multiplication: keep the fewest significant figures of the inputs. ${b.toFixed(1)} has 2.`,
        `${sig(p, 5)} → ${sig(p, 2)}.`
      ],
      '× and ÷: fewest significant figures. + and −: fewest decimal places.'
    );
  }
  const a = round(R(100000, 999999) / 10000, 4),
    b = R(150, 250);
  return mc(
    `A student adds ${a.toFixed(4)} g and ${b} g (measured to ±1 g). How should the total be reported?`,
    String(Math.round(a + b)),
    [(a + b).toFixed(4), (a + b).toFixed(1), (a + b).toFixed(2)],
    [
      'Addition: the result keeps the decimal places of the least precise value. ±1 g means no decimals.',
      `${(a + b).toFixed(4)} → ${Math.round(a + b)} g.`
    ],
    '+ and −: limited by the least precise absolute uncertainty.'
  );
}
const glassQ = oneOf([
  {
    q: 'Which item should be used to measure exactly 10.00 mL of a standard solution?',
    a: 'A 10 mL volumetric pipette',
    w: ['A 10 mL graduated cylinder', 'A 50 mL Griffin beaker', 'A 125 mL Erlenmeyer flask'],
    e: 'Only a pipette (or burette) gives a volume to ±0.01–0.02 mL, matching 10.00 mL.'
  },
  {
    q: 'Which item is used to prepare 100.00 mL of a primary standard solution?',
    a: 'A 100 mL volumetric flask',
    w: ['A 100 mL graduated cylinder', 'A 100 mL beaker', 'A 100 mL Erlenmeyer flask'],
    e: 'A volumetric flask is marked TC and holds exactly 100.00 mL at the line.'
  },
  {
    q: '"About 2 g" of zinc in excess is needed. Where should it be weighed?',
    a: 'On the top-loading balance, to about ±0.1 g',
    w: ['On the analytical balance to ±0.0001 g', 'In a graduated cylinder', "It doesn't need to be weighed at all"],
    e: 'It is in excess and not used in a calculation, so a rough mass is enough.'
  },
  {
    q: 'What does the marking TD on a pipette mean?',
    a: 'It is calibrated to deliver the stated volume.',
    w: [
      'It is calibrated to contain the stated volume.',
      'It must be used only with toxic liquids.',
      'It is accurate to ±5 %.'
    ],
    e: 'TD = to deliver; TC = to contain.'
  }
]);
const CHEMLAB = {
  id: 'chlab',
  name: 'CHEM 120L',
  full: 'Chemistry Lab',
  icon: '🧪',
  color: '#0d9488',
  dark: '#0f766e',
  worlds: [
    {
      id: 'safe',
      name: 'Lab Basics · Safety, Glassware & Techniques',
      nodes: [
        { id: 'safety', name: 'Lab Safety', icon: '🥽', gen: mixW([[3, () => oddOne(CL_SAFE)]]) },
        {
          id: 'glass',
          name: 'Glassware & Accuracy',
          icon: '⚗️',
          gen: mixW([
            [2, () => oddOne(CL_GLASS)],
            [2, glassQ]
          ])
        },
        { id: 'sig', name: 'Significant Digits', icon: '🔢', gen: clSig },
        { id: 'tech', name: 'Lab Techniques', icon: '🧫', gen: mixW([[3, () => oddOne(CL_TECH)]]) }
      ]
    },
    {
      id: 'cu',
      name: 'Exp 1 · Reactions of Copper',
      nodes: [
        {
          id: 'cuseq',
          name: 'The Copper Cycle',
          icon: '🟠',
          gen: mixW([
            [3, () => oddOne(CL_CU)],
            [
              1,
              oneOf([
                {
                  q: 'Which copper compound is a black solid?',
                  a: 'CuO',
                  w: ['Cu(OH)₂', 'CuSO₄', 'Cu(NO₃)₂'],
                  e: 'Cu(OH)₂ is a blue precipitate; CuSO₄ and Cu(NO₃)₂ form blue solutions; CuO is black.'
                },
                {
                  q: 'What type of reaction converts Cu(OH)₂ to CuO on heating?',
                  a: 'Decomposition (dehydration)',
                  w: ['Redox', 'Precipitation', 'Single displacement'],
                  e: 'Cu(OH)₂ → CuO + H₂O: one compound breaks into two.'
                },
                {
                  q: 'What type of reaction is CuSO₄(aq) + Zn(s) → ZnSO₄(aq) + Cu(s)?',
                  a: 'Single displacement (redox)',
                  w: ['Precipitation', 'Acid–base', 'Decomposition'],
                  e: 'Zn is oxidized to Zn²⁺ and Cu²⁺ is reduced to Cu.'
                },
                {
                  q: 'What is the liquid that sits above a settled solid called?',
                  a: 'The supernatant',
                  w: ['The filtrate', 'The eluate', 'The residue'],
                  e: 'Supernatant = liquid above a settled solid; filtrate = liquid that passed through a filter.'
                }
              ])
            ]
          ])
        },
        { id: 'cucalc', name: 'Yield & Atom Economy', icon: '📈', gen: clCuCalc }
      ]
    },
    {
      id: 'tit',
      name: 'Exp 2 · Titration of an Unknown Acid',
      nodes: [
        { id: 'titcalc', name: 'Titration Calculations', icon: '🧮', gen: clTitCalc },
        { id: 'titth', name: 'Standards & Indicators', icon: '💧', gen: mixW([[3, () => oddOne(CL_TIT)]]) }
      ]
    },
    {
      id: 'chr',
      name: 'Exp 3 · Ion-Exchange Chromatography',
      nodes: [
        { id: 'chrcalc', name: 'Copper by Ion Exchange', icon: '🧮', gen: clChrCalc },
        { id: 'chrth', name: 'How the Column Works', icon: '🧲', gen: mixW([[3, () => oddOne(CL_CHR)]]) }
      ]
    },
    {
      id: 'ac',
      name: 'Exp 4 · Synthesis of Acetaminophen',
      nodes: [
        { id: 'accalc', name: 'Theoretical & Percent Yield', icon: '💊', gen: clAcCalc },
        { id: 'acpur', name: 'Purification & Melting Point', icon: '❄️', gen: mixW([[3, () => oddOne(CL_AC)]]) }
      ]
    },
    {
      id: 'em',
      name: 'Exp 5 · Emission Spectra',
      nodes: [
        { id: 'emcalc', name: 'Rydberg & Wavenumbers', icon: '🌈', gen: clEmCalc },
        { id: 'emth', name: 'Types of Spectra', icon: '💡', gen: mixW([[3, () => oddOne(CL_EM)]]) }
      ]
    }
  ]
};
COURSES.push(CHEMLAB);

// ---------------- PHYS 121L ----------------
const PL_UNC = [
  {
    q: 'A length is measured with a ruler marked in millimetres, read carefully. What is the smallest acceptable uncertainty?',
    a: '0.5 mm (half the smallest division)',
    w: ['1 mm', '0.1 mm', '0.05 mm'],
    e: 'For an analog scale, the minimum is half the smallest increment; use more if the reading is harder.'
  },
  {
    q: 'A digital stopwatch reads 2.37 s. What uncertainty should be assigned from the device alone?',
    a: '0.01 s (one unit of the last digit)',
    w: ['0.005 s', '0.1 s', '0 s, digital readings are exact'],
    e: 'For a digital display, take one unit of the smallest displayed digit. Reaction time usually adds more.'
  },
  {
    q: 'Which is the correct way to report a measurement?',
    a: '9.81 ± 0.03 m/s²',
    w: ['9.8132 ± 0.03 m/s²', '9.81 ± 0.0312 m/s²', '9.8 ± 0.03 m/s²'],
    e: 'The uncertainty gets 1 significant figure, and the value is rounded to the same decimal place.'
  },
  {
    q: 'Repeating a measurement many more times mainly reduces…',
    a: 'the uncertainty in the mean, δx̄ = σ/√N.',
    w: ['the standard deviation σ.', 'systematic error.', 'the true value of the quantity.'],
    e: 'σ describes the spread of single readings and stays about the same. The mean gets more precise as 1/√N.'
  },
  {
    q: 'Your measured value of g disagrees with 9.81 m/s² by much more than its uncertainty, every trial. The most likely cause is…',
    a: 'a systematic error (or a missing piece of the model).',
    w: [
      'random error, so more trials will fix it.',
      'too many significant figures.',
      'that g varies from trial to trial.'
    ],
    e: 'Random error scatters both ways and averages out; a consistent offset points to a systematic effect.'
  },
  {
    q: 'Which variable should go on the y-axis of a plot for a least-squares fit?',
    a: 'The one with the larger uncertainty.',
    w: ['The one you control.', 'Always time.', 'The one with the smaller uncertainty.'],
    e: 'Standard least-squares fits assume the uncertainty is in y.'
  }
];
// Round decimal ties half up, allowing for binary error in the preceding calculation.
const u1 = v => {
  if (!v) return '0';
  const place = Math.floor(Math.log10(Math.abs(v)));
  const digit = Math.round(Math.abs(v) / 10 ** place + 1e-12);
  return minus(String(Math.sign(v) * Number(digit + 'e' + place)));
};
function plStats() {
  const v = R(0, 2);
  const N = pick([4, 5, 6]);
  const base = R(150, 250) / 100;
  const xs = Array.from({ length: N }, () => round(base + R(-12, 12) / 100, 2));
  const m = xs.reduce((a, b) => a + b, 0) / N;
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (N - 1));
  const data = xs.map(x => x.toFixed(2)).join(', ');
  if (v === 0)
    return nq(`For these ${N} readings of a period (s): ${data}, what is the standard deviation σ?`, sd, {
      s: 2,
      unit: 's',
      pos: true,
      wrong: [sd * Math.sqrt((N - 1) / N), sd / Math.sqrt(N), sd * sd, sd * 2],
      steps: [`Mean x̄ = ${sig(m, 4)} s.`, `σ = √[Σ(xᵢ − x̄)²/(N − 1)] = ${sig(sd, 2)} s.`],
      hint: 'Divide by N − 1, not N.'
    });
  if (v === 1)
    return nq(
      `For these ${N} readings of a period (s): ${data}, σ = ${sig(sd, 2)} s. What is the uncertainty in the mean?`,
      sd / Math.sqrt(N),
      {
        fmt: u1,
        unit: 's',
        pos: true,
        wrong: [sd, sd / N, sd * Math.sqrt(N), sd / Math.sqrt(N - 1)],
        steps: [`δx̄ = σ/√N = ${sig(sd, 2)}/√${N} = ${sig(sd / Math.sqrt(N), 2)} s.`]
      }
    );
  return nq(`What is the mean of these ${N} readings (s): ${data}?`, m, {
    s: 4,
    unit: 's',
    pos: true,
    wrong: [
      m + 0.01,
      m - 0.01,
      xs[0],
      (Math.max(...xs) + Math.min(...xs)) / 2 === m ? m + 0.02 : (Math.max(...xs) + Math.min(...xs)) / 2
    ],
    steps: [`x̄ = (${xs.map(x => x.toFixed(2)).join(' + ')})/${N} = ${sig(m, 4)} s.`]
  });
}
function plReport() {
  const e = R(-3, 0),
    dig = R(1, 9),
    uRaw = (dig + R(1, 40) / 100) * 10 ** e,
    u = dig * 10 ** e,
    dp = Math.max(0, -e);
  const val = (R(1000001, 9999999) / 1000000) * 10 ** (e + R(1, 3));
  const unit = pick(['m', 's', 'm/s²', 'N', 'kg']);
  const f = (x, d) => x.toFixed(Math.max(0, d));
  const right = `${f(val, dp)} ± ${f(u, dp)} ${unit}`;
  const wr = [
    `${f(val, dp + 2)} ± ${f(u, dp)} ${unit}`,
    `${f(val, dp)} ± ${f(uRaw, dp + 1)} ${unit}`,
    `${f(val, dp + 2)} ± ${f(uRaw, dp + 2)} ${unit}`,
    `${f(val, dp - 1)} ± ${f(u, dp)} ${unit}`
  ].filter(w => w !== right);
  return mc(
    `A result is calculated as ${f(val, dp + 3)} ${unit} with an uncertainty of ${f(uRaw, dp + 2)} ${unit}. How should it be reported?`,
    right,
    wr,
    [
      `Uncertainty to 1 significant figure: ${f(uRaw, dp + 2)} → ${f(u, dp)}.`,
      `Round the value to the same decimal place: ${f(val, dp)}.`
    ],
    'Uncertainty first (1 sig fig), then the value to the same decimal place.'
  );
}
function plTprime() {
  const v = R(0, 1);
  const A = round(R(950, 1000) / 100, 2),
    dA = round(R(2, 9) / 100, 2),
    B = round(A + (pick([-1, 1]) * R(1, 30)) / 100, 2),
    dB = round(R(2, 9) / 100, 2);
  const t = Math.abs(A - B) / Math.hypot(dA, dB);
  if (v === 0)
    return nq(
      `Compare A = ${A.toFixed(2)} ± ${dA.toFixed(2)} m/s² and B = ${B.toFixed(2)} ± ${dB.toFixed(2)} m/s². What is t′?`,
      t,
      {
        s: 2,
        pos: true,
        nonneg: true,
        wrong: [Math.abs(A - B) / (dA + dB), Math.abs(A - B) / Math.max(dA, dB), Math.abs(A - B), t * 2].filter(
          x => x > 0
        ),
        steps: [
          `t′ = |A − B|/√(δA² + δB²) = ${Math.abs(A - B).toFixed(2)}/${sig(Math.hypot(dA, dB), 3)} = ${sig(t, 2)}.`
        ],
        hint: 'Uncertainties add in quadrature.'
      }
    );
  const tv = pick([0.6, 1.8, 2.5, 4.2, 7.0]);
  const ans =
    tv <= 1
      ? 'They are indistinguishable at this level of uncertainty.'
      : tv <= 3
        ? 'It is unclear: they might be the same, but they are not clearly indistinguishable.'
        : 'They are very unlikely to be the same.';
  return mc(
    `Two measurements give t′ = ${tv}. What can you conclude?`,
    ans,
    [
      'They are indistinguishable at this level of uncertainty.',
      'It is unclear: they might be the same, but they are not clearly indistinguishable.',
      'They are very unlikely to be the same.',
      'The data are bad and must be retaken.'
    ].filter(x => x !== ans),
    [
      '|t′| ≤ 1: indistinguishable. 1 &lt; |t′| ≤ 3: unclear. |t′| &gt; 3: very likely different.',
      't′ says how well two values agree, not how good the data are. Aim to reduce uncertainty, not t′.'
    ],
    'Remember the three ranges: ≤ 1, 1 to 3, > 3.'
  );
}
function plProp() {
  const v = R(0, 3);
  if (v === 0) {
    const a = round(R(100, 500) / 10, 1),
      da = round(R(1, 9) / 10, 1),
      b = round(R(100, 500) / 10, 1),
      db = round(R(1, 9) / 10, 1);
    const d = Math.hypot(da, db);
    return nq(`L = a + b with a = ${a} ± ${da} cm and b = ${b} ± ${db} cm. What is δL?`, d, {
      fmt: u1,
      unit: 'cm',
      pos: true,
      wrong: [da + db, Math.abs(da - db) || da / 2, d * 2],
      steps: [
        `For sums and differences, absolute uncertainties add in quadrature: δL = √(${da}² + ${db}²) = ${sig(d, 2)} cm.`
      ]
    });
  }
  if (v === 1) {
    const m = round(R(100, 500) / 100, 2),
      dm = round(R(1, 5) / 100, 2),
      V = round(R(100, 400) / 100, 2),
      dV = round(R(1, 5) / 100, 2);
    const rho = m / V,
      dr = rho * Math.hypot(dm / m, dV / V);
    return nq(
      `ρ = m/V with m = ${m.toFixed(2)} ± ${dm.toFixed(2)} kg and V = ${V.toFixed(2)} ± ${dV.toFixed(2)} m³. What is δρ?`,
      dr,
      {
        fmt: u1,
        unit: 'kg/m³',
        pos: true,
        wrong: [dm / dV, Math.hypot(dm, dV), rho * (dm / m + dV / V) * 1.5, dr * 3],
        steps: [
          `ρ = ${sig(rho, 3)} kg/m³.`,
          `Fractional uncertainties add in quadrature: δρ/ρ = √((${dm}/${m})² + (${dV}/${V})²) = ${sig(dr / rho, 2)}.`,
          `δρ = ${sig(dr, 2)} kg/m³.`
        ]
      }
    );
  }
  if (v === 2) {
    const n = pick([2, 3, 0.5]),
      x = round(R(100, 900) / 100, 2),
      dx = round(R(1, 9) / 100, 2);
    const f = x ** n,
      df = ((Math.abs(n) * dx) / x) * f;
    return nq(
      `f = x${n === 0.5 ? '<sup>1/2</sup>' : `<sup>${n}</sup>`} with x = ${x.toFixed(2)} ± ${dx.toFixed(2)}. What is δf?`,
      df,
      {
        fmt: u1,
        pos: true,
        wrong: [(dx * f) / x, Math.abs(n) * dx, dx ** n, df * 2],
        steps: [
          `For a power, δf/|f| = |n|·δx/|x| = ${n}·${dx}/${x} = ${sig((Math.abs(n) * dx) / x, 2)}.`,
          `f = ${sig(f, 3)}, so δf = ${sig(df, 2)}.`
        ]
      }
    );
  }
  const L = round(R(50, 150) / 100, 2),
    T = round(2 * Math.PI * Math.sqrt(L / 9.81) * (1 + R(-15, 15) / 1000), 2),
    dT = round(R(1, 4) / 100, 2);
  const g = (4 * Math.PI ** 2 * L) / T ** 2,
    dg = (g * 2 * dT) / T;
  return nq(
    `A pendulum of length ${L.toFixed(2)} m (negligible uncertainty) has period T = ${T.toFixed(2)} ± ${dT.toFixed(2)} s. Using g = 4π²L/T², what is δg?`,
    dg,
    {
      fmt: u1,
      unit: 'm/s²',
      pos: true,
      wrong: [(g * dT) / T, dT * 4 * Math.PI ** 2 * L, dg * 2, dg / 2],
      steps: [
        `g = ${sig(g, 3)} m/s².`,
        `T appears squared, so δg/g = 2·δT/T = ${sig((2 * dT) / T, 2)}.`,
        `δg = ${sig(dg, 2)} m/s².`
      ]
    }
  );
}
const PL_FIT = [
  {
    q: 'A residuals plot shows a clear curved pattern. This means…',
    a: "the model (e.g. a straight line) doesn't describe the data well.",
    w: ['the fit is excellent.', 'the uncertainties are too small.', 'there were too many data points.'],
    e: 'Good residuals scatter randomly about zero; a pattern means the model is wrong.'
  },
  {
    q: 'A linear fit has R² = 0.96 but its residuals curve systematically. What should you conclude?',
    a: 'A different model is needed despite the high R².',
    w: [
      'The fit is good because R² is close to 1.',
      "Remove the points that don't fit.",
      'The uncertainties must be larger.'
    ],
    e: 'R² can be high for the wrong model. Residuals reveal the mismatch.'
  },
  {
    q: 'Ideally, the error bars on a residuals plot…',
    a: 'overlap zero, with no pattern.',
    w: ['all lie above zero.', 'grow steadily with x.', 'are as large as possible.'],
    e: 'That means the data agree with the model within their uncertainties.'
  },
  {
    q: 'For a spring, F = kx. If you plot F (y) against x (x-axis), the slope is…',
    a: 'k, the spring constant.',
    w: ['1/k.', 'the mass on the spring.', 'zero if the spring is ideal.'],
    e: 'y = mx + b with y = F and x = x gives slope k and intercept 0 (ideally).'
  },
  {
    q: 'Masses m hang from a spring and stretch it by x. Plotting m (y) against x gives a slope of…',
    a: 'k/g',
    w: ['k', 'g/k', 'kg'],
    e: 'mg = kx, so m = (k/g)x.'
  },
  {
    q: 'For a pendulum, T = 2π√(L/g). Which plot is linear, and what is its slope?',
    a: 'T² against L, slope 4π²/g.',
    w: ['T against L, slope 2π/g.', 'T against √L, slope g.', 'T² against L, slope g/4π².'],
    e: 'Square both sides: T² = (4π²/g)L.'
  }
];
const PL_NL = [
  {
    q: 'Data follow y = Ae<sup>bx</sup>. Which plot is a straight line?',
    a: 'ln y against x (semi-log), slope b, intercept ln A.',
    w: ['ln y against ln x, slope b.', 'y against ln x, slope A.', 'y against x², slope b.'],
    e: 'ln y = ln A + bx.'
  },
  {
    q: 'Data follow y = Ax<sup>n</sup>. Which plot is a straight line?',
    a: 'ln y against ln x (log-log), slope n, intercept ln A.',
    w: ['ln y against x, slope n.', 'y against ln x, slope n.', 'y against x, slope An.'],
    e: 'ln y = ln A + n ln x.'
  },
  {
    q: 'A log-log plot of the data has slope 2.0. The relationship is…',
    a: 'y ∝ x².',
    w: ['y ∝ e<sup>2x</sup>.', 'y ∝ 2x.', 'y ∝ √x.'],
    e: 'On a log-log plot the slope is the power.'
  },
  {
    q: "A semi-log plot (ln A against t) of a damped oscillation's amplitude is a straight line with negative slope. This means…",
    a: 'the amplitude decays exponentially with time.',
    w: ['the amplitude decreases linearly.', 'the period decreases with time.', 'there is no damping.'],
    e: 'ln A = ln A₀ − t/τ means A = A₀e<sup>−t/τ</sup>.'
  },
  {
    q: 'χ² compares data with a model, weighting each residual by its uncertainty. A reduced χ² much larger than 1 suggests…',
    a: "the model doesn't fit, or the uncertainties were underestimated.",
    w: ['an excellent fit.', 'the uncertainties were overestimated.', 'too few data points were taken.'],
    e: 'A reduced χ² near 1 means the residuals are about the size of the uncertainties.'
  },
  {
    q: 'Why do weighted fits (χ²) give better results than ordinary least squares when uncertainties differ?',
    a: 'Points with small uncertainty count more than points with large uncertainty.',
    w: [
      'They always give a slope of exactly 1.',
      'They ignore outliers automatically.',
      "They don't need uncertainties."
    ],
    e: 'Each squared residual is divided by δy², so precise points pull harder.'
  }
];
const PL_EXP = [
  {
    q: 'For a simple pendulum at small angles, the period…',
    a: 'depends on length and g, but not on mass or (small) amplitude.',
    w: ['increases with the mass of the bob.', 'doubles when the amplitude doubles.', 'depends only on the mass.'],
    e: 'T = 2π√(L/g).'
  },
  {
    q: 'To reduce the uncertainty in a pendulum period, a good method is to…',
    a: 'time many swings at once and divide by the number of swings.',
    w: ['time one swing as carefully as possible.', 'use a heavier bob.', 'start timing at the highest point only.'],
    e: 'Reaction-time uncertainty is spread over many periods.'
  },
  {
    q: 'A ball is thrown straight up and air drag matters. While it rises, its acceleration magnitude is…',
    a: 'greater than g.',
    w: ['less than g.', 'exactly g.', 'zero.'],
    e: 'Gravity and drag both point down while it rises.'
  },
  {
    q: 'With air drag, while a ball falls, its acceleration magnitude is…',
    a: 'less than g.',
    w: ['greater than g.', 'exactly g.', 'zero at all times.'],
    e: 'Drag points up against gravity while it falls.'
  },
  {
    q: 'Which comparison best distinguishes the "gravity only" model from the "gravity + drag" model?',
    a: 'The acceleration on the way up compared with on the way down.',
    w: ['The mass of the ball.', 'The starting height only.', 'The colour of the ball.'],
    e: 'Gravity only predicts equal accelerations (g); drag predicts |a<sub>up</sub>| &gt; g &gt; |a<sub>down</sub>|.'
  },
  {
    q: 'Velocity is found from position data taken at equal time steps by…',
    a: 'the slope (finite difference) of position against time.',
    w: ['the area under the position graph.', 'multiplying position by time.', 'the intercept of the position graph.'],
    e: 'v = dx/dt ≈ Δx/Δt; a = dv/dt the same way.'
  },
  {
    q: 'A spring stretched past its elastic limit will show…',
    a: 'residuals that depart from a pattern-free scatter at large extensions.',
    w: ['a perfectly linear F against x.', 'a negative spring constant.', 'no change at all.'],
    e: "Hooke's law holds only within the elastic range; the residuals reveal where it fails."
  }
];
function plFitNum() {
  const v = R(0, 1);
  if (v === 0) {
    const g = R(970, 990) / 100;
    const slope = (4 * Math.PI ** 2) / g;
    const s = round(slope, 3);
    return nq(
      `A plot of T² (s²) against L (m) for a pendulum gives a slope of ${s.toFixed(3)} s²/m. What value of g does this give?`,
      (4 * Math.PI ** 2) / s,
      {
        s: 3,
        unit: 'm/s²',
        pos: true,
        wrong: [s, (s / (4 * Math.PI ** 2)) * 100, ((2 * Math.PI) / s) * 10, Math.sqrt(s) * 2],
        steps: ['T² = (4π²/g)L, so slope = 4π²/g.', `g = 4π²/slope = ${sig((4 * Math.PI ** 2) / s, 3)} m/s².`]
      }
    );
  }
  const k = R(15, 80);
  const s = round(k / 9.81, 3);
  return nq(
    `Hanging masses m (kg) are plotted against spring extension x (m). The slope is ${s.toFixed(3)} kg/m. What is the spring constant k?`,
    s * 9.81,
    {
      s: 3,
      unit: 'N/m',
      pos: true,
      wrong: [s, s / 9.81, 9.81 / s],
      steps: [
        'mg = kx, so m = (k/g)x and the slope is k/g.',
        `k = slope × g = ${s.toFixed(3)} × 9.81 = ${sig(s * 9.81, 3)} N/m.`
      ]
    }
  );
}
function plNlNum() {
  const v = R(0, 1);
  if (v === 0) {
    const b = -round(R(5, 40) / 100, 2),
      A = round(R(10, 90) / 10, 1);
    return mc(
      `A plot of ln y against x is a straight line with slope ${b} and intercept ${sig(Math.log(A), 3)}. Which model fits?`,
      `y = ${A}e<sup>${b}x</sup>`,
      [`y = ${sig(Math.log(A), 3)}e<sup>${b}x</sup>`, `y = ${A}x<sup>${b}</sup>`, `y = ${b}x + ${sig(Math.log(A), 3)}`],
      [`ln y = ln A + bx, so b = ${b} and A = e<sup>${sig(Math.log(A), 3)}</sup> = ${A}.`],
      'Undo the logarithm on the intercept.'
    );
  }
  const n = pick([0.5, 1.5, 2, 3, -1, -2]),
    A = round(R(10, 50) / 10, 1);
  return mc(
    `A log-log plot (ln y against ln x) is linear with slope ${n} and intercept ${sig(Math.log(A), 3)}. Which model fits?`,
    `y = ${A}x<sup>${n}</sup>`,
    [`y = ${A}e<sup>${n}x</sup>`, `y = ${n}x<sup>${A}</sup>`, `y = ${sig(Math.log(A), 3)}x<sup>${n}</sup>`],
    [`ln y = ln A + n ln x, so n = ${n} and A = e<sup>${sig(Math.log(A), 3)}</sup> = ${A}.`],
    'On a log-log plot the slope is the exponent.'
  );
}
const PHYSLAB = {
  id: 'phlab',
  name: 'PHYS 121L',
  full: 'Physics Lab',
  icon: '📏',
  color: '#d97706',
  dark: '#b45309',
  worlds: [
    {
      id: 'meas',
      name: 'Measurement & Uncertainty',
      nodes: [
        {
          id: 'unc',
          name: 'Assigning Uncertainty',
          icon: '📏',
          gen: mixW([
            [2, oneOf(PL_UNC)],
            [1, plReport]
          ])
        },
        { id: 'stats', name: 'Mean, σ and δx̄', icon: '📊', gen: plStats }
      ]
    },
    {
      id: 'cmp',
      name: 'Comparing & Propagating',
      nodes: [
        { id: 'tprime', name: 'Comparing with t′', icon: '⚖️', gen: plTprime },
        { id: 'prop', name: 'Propagating Uncertainty', icon: '🔗', gen: plProp }
      ]
    },
    {
      id: 'fit',
      name: 'Fitting & Models',
      nodes: [
        {
          id: 'linfit',
          name: 'Linear Fits & Residuals',
          icon: '📈',
          gen: mixW([
            [2, oneOf(PL_FIT)],
            [1, plFitNum]
          ])
        },
        {
          id: 'nonlin',
          name: 'Non-Linear Models & χ²',
          icon: '〰️',
          gen: mixW([
            [2, oneOf(PL_NL)],
            [1, plNlNum]
          ])
        }
      ]
    },
    {
      id: 'exps',
      name: 'The Experiments',
      nodes: [{ id: 'expts', name: "Pendulum, Hooke's Law & Free Fall", icon: '🔬', gen: oneOf(PL_EXP) }]
    }
  ]
};
COURSES.push(PHYSLAB);
