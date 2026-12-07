// ===== Lessons for the new topics, plus "On your test" notes and course-specific traps =====
// Drawn from the Fall 2026 LEARN materials: reference/data/formula sheets, past tests, sample finals and
// the instructors' "Common Errors" notes. Everything is paraphrased; nothing is copied word for word.
const LXA = (k, o) => {
  const x = LX[k];
  if (!x) return;
  if (o.traps) x.traps = (x.traps || []).concat(o.traps);
  if (o.exam) x.exam = (x.exam || []).concat(o.exam);
};

// ---------------- New topics ----------------
X('chem_empf', {
  why: 'Past CHEM 120 tests and the sample final ask you to turn mass percentages or combustion data into a formula.',
  idea: [
    'The empirical formula is the simplest whole-number ratio of atoms. From mass percentages: assume 100 g so each percent becomes grams, convert each to moles, divide by the smallest, then round. If a ratio ends in .25, .33, .5 or .75, multiply everything by 4, 3, 2 or 4 before rounding.',
    'The molecular formula is a whole-number multiple of the empirical formula: k = (molar mass)/(empirical formula mass). In combustion analysis, all the carbon ends up in CO₂ and all the hydrogen in H₂O. Any oxygen in the sample is found by mass difference, never from the CO₂ and H₂O.'
  ],
  keys: [
    ['Assume 100 g', '% → grams → moles'],
    ['Ratio', 'divide every mole amount by the smallest'],
    ['Near-fractions', '×2 for .5, ×3 for .33/.67, ×4 for .25/.75'],
    ['Molecular formula', 'k = M / M(empirical), multiply all subscripts by k'],
    ['Combustion', 'n(C) = n(CO₂), n(H) = 2n(H₂O)'],
    ['Oxygen', 'm(O) = m(sample) − m(C) − m(H)']
  ],
  ex: [
    {
      q: 'A compound is 40.0% C, 6.71% H and 53.3% O, with M = 180 g/mol. Find the empirical and molecular formulas.',
      s: [
        'Moles in 100 g: C 3.33, H 6.66, O 3.33.',
        'Divide by 3.33: C 1, H 2, O 1, so CH₂O (30.0 g/mol).',
        'k = 180/30.0 = 6.'
      ],
      a: 'CH₂O; C₆H₁₂O₆'
    },
    {
      q: 'Burning 0.580 g of a hydrocarbon gives 1.76 g CO₂ and 0.900 g H₂O. Empirical formula?',
      s: [
        'n(C) = 1.76/44.01 = 0.0400 mol.',
        'n(H) = 2 × 0.900/18.02 = 0.0999 mol.',
        'Ratio 0.0400 : 0.0999 = 1 : 2.5 = 2 : 5.'
      ],
      a: 'C₂H₅'
    }
  ],
  traps: [
    'Rounding 1.5 to 2: multiply by 2 instead.',
    'Using n(H) = n(H₂O). Each H₂O has two H.',
    'Finding oxygen from the CO₂ and H₂O: it comes from the air too, so use mass difference.'
  ]
});

X('chem_soln', {
  why: 'Solution stoichiometry (titrations, dilutions, precipitates from mixtures) shows up on every CHEM 120 test.',
  idea: [
    'Moles in solution are n = cV, with V in litres. Then it is ordinary stoichiometry: convert to moles, use the balanced equation, convert back. Dilution keeps moles fixed, so C₁V₁ = C₂V₂.',
    'For neutralization, match moles of H⁺ to moles of OH⁻. H₂SO₄ gives two H⁺; Ca(OH)₂ and Ba(OH)₂ give two OH⁻. For a mixture analysed by precipitation (for example chlorides with excess AgNO₃), every chloride ends up in the precipitate: write moles of Cl⁻ in terms of one unknown mass and solve.'
  ],
  keys: [
    ['Moles', 'n = c × V (L)'],
    ['Dilution', 'C₁V₁ = C₂V₂'],
    ['Neutralization', 'n(H⁺) = n(OH⁻)'],
    ['Ion concentration', '[ion] = c(salt) × ions per formula unit'],
    ['Mixtures', 'total precipitate moles = sum from each component'],
    ['Limiting reagent', 'divide moles by coefficients; smallest runs out first']
  ],
  ex: [
    {
      q: 'What volume of 0.200 M HCl neutralizes 25.0 mL of 0.150 M Ba(OH)₂?',
      s: [
        'n(OH⁻) = 0.150 × 0.0250 × 2 = 7.50 × 10⁻³ mol.',
        'n(HCl) = 7.50 × 10⁻³ mol.',
        'V = 7.50 × 10⁻³/0.200 = 0.0375 L.'
      ],
      a: '37.5 mL'
    }
  ],
  traps: [
    'Forgetting the 2 in H₂SO₄ or Ca(OH)₂.',
    'Leaving V in mL in n = cV.',
    'Assuming 1 Cl per formula unit for MgCl₂ or CaCl₂.'
  ]
});

X('phys_roll', {
  why: 'Rolling ties together translation, rotation and energy, and it is on the PHYS 121 final.',
  idea: [
    'Rolling without slipping means the contact point is momentarily at rest: v<sub>cm</sub> = ωR and a<sub>cm</sub> = αR. The total kinetic energy is ½Mv² + ½Iω². With I = cMR², that is ½Mv²(1 + c).',
    "Down an incline, static friction supplies the torque that spins the object up, but it does no work because the contact point doesn't slide. Energy gives v = √(2gh/(1 + c)) and dynamics gives a = g sin θ/(1 + c). Smaller c wins the race: solid ball (2/5), then disk (1/2), then hoop (1). Mass and radius cancel."
  ],
  keys: [
    ['Condition', 'v = ωR, a = αR'],
    ['Kinetic energy', 'K = ½Mv²(1 + c) for I = cMR²'],
    ['Formula sheet', 'c = 1 (hoop), ½ (solid disk), ⅖ (solid ball)'],
    ['Speed after drop h', 'v = √(2gh/(1 + c))'],
    ['Incline', 'a = g sin θ/(1 + c)'],
    ['Rotational share', 'K_rot/K = c/(1 + c)'],
    ['Skid to roll', 'L about the contact point is conserved: v = v₀/(1 + c)']
  ],
  ex: [
    {
      q: 'A solid disk rolls from rest down a ramp of height 1.5 m. Speed at the bottom?',
      s: ['c = ½, so mgh = ½mv²(1 + ½) = ¾mv².', 'v = √(4gh/3) = √(4 × 9.81 × 1.5/3).'],
      a: '4.4 m/s'
    },
    {
      q: 'A bowling ball (solid ball) is thrown sliding at 6.0 m/s with no spin. Its speed once it rolls?',
      s: [
        'Friction acts at the contact point, so L about that point is conserved.',
        'Mv₀R = MvR(1 + ⅖).',
        'v = v₀/(7/5) = 5v₀/7.'
      ],
      a: '4.3 m/s'
    }
  ],
  traps: [
    'Leaving out ½Iω² for a rolling object.',
    'Saying static friction does work on a rolling object.',
    'Thinking a heavier or bigger ball rolls down faster: only c matters.'
  ]
});

X('phys_angmom', {
  why: 'Angular momentum is the rotational version of momentum, with the same "conserved when isolated" logic.',
  idea: [
    'For a rigid body turning about a symmetry axis, L = Iω. For a particle, |L| = mvd, where d is the perpendicular distance from the reference point to its line of motion: a particle moving in a straight line can still have angular momentum.',
    'If the net external torque about an axis is zero, L about that axis is conserved, however big the internal forces are. A skater pulling in her arms keeps L, but her kinetic energy K = L²/(2I) goes up (her muscles do work). When two rotating objects lock together, L is conserved but kinetic energy is lost, just like a perfectly inelastic collision.'
  ],
  keys: [
    ['Rigid body', 'L = Iω'],
    ['Particle', '|L| = mvd = |r × p|'],
    ['2nd law', 'Στ<sub>ext</sub> = dL/dt'],
    ['Conservation', 'Στ<sub>ext</sub> = 0 ⇒ I₁ω₁ = I₂ω₂'],
    ['Energy', 'K = ½Iω² = L²/(2I)'],
    ['Locking disks', 'ω<sub>f</sub> = I₁ω₁/(I₁ + I₂), KE fraction lost = I₂/(I₁ + I₂)']
  ],
  ex: [
    {
      q: 'A 40 kg child runs at 4.0 m/s tangent to the rim of a stationary merry-go-round (solid disk, 160 kg, R = 2.0 m) and jumps on. Angular speed after?',
      s: [
        'L before = mvR = 40 × 4.0 × 2.0 = 320 kg·m²/s.',
        'I after = ½(160)(2.0)² + 40(2.0)² = 480 kg·m².',
        'ω = 320/480.'
      ],
      a: '0.67 rad/s'
    }
  ],
  traps: [
    'Assuming kinetic energy is conserved when L is.',
    'Conserving linear momentum when an axle is pushing on the system.',
    'Forgetting that a point mass at radius r adds mr² to I.'
  ]
});

X('phys_equil', {
  why: 'Static equilibrium problems (beams, signs, ladders) are a standard long-answer type at the end of PHYS 121.',
  idea: [
    'An object in static equilibrium has ΣF = 0 (each component) and Στ = 0. If the torques balance about one point, they balance about every point, so put the pivot where an unknown force acts and it drops out of the torque equation.',
    'Gravity on a uniform object acts at its center. Draw the free-body diagram with each force at the point where it acts, then write ΣF<sub>x</sub> = 0, ΣF<sub>y</sub> = 0 and one torque equation. Three equations, up to three unknowns.'
  ],
  keys: [
    ['Conditions', 'ΣF = 0 and Στ = 0'],
    ['Torque', 'τ = rF sin φ (force × lever arm)'],
    ['Smart pivot', 'at an unknown force, to remove it'],
    ['Uniform object', 'weight acts at the center'],
    ['Ladder on smooth wall', 'μ<sub>s</sub> ≥ 1/(2 tan θ)'],
    ['Hinged beam + cable', 'T sin θ·L = Mg·L/2 + mg·L']
  ],
  ex: [
    {
      q: 'A 6.0 m uniform beam (20 kg) rests on supports at its ends. A 50 kg load is 2.0 m from the left. Find both support forces.',
      s: [
        'Torques about the left end: F<sub>R</sub>(6.0) = 20g(3.0) + 50g(2.0), so F<sub>R</sub> = 261 N.',
        'F<sub>L</sub> + F<sub>R</sub> = 70g = 687 N, so F<sub>L</sub> = 425 N.'
      ],
      a: '425 N (left), 261 N (right)'
    }
  ],
  traps: [
    'Mixing up the lever arm with the distance along the beam when the force is at an angle (use r sin φ).',
    "Forgetting the object's own weight.",
    'Writing ΣF = 0 but no torque equation.'
  ]
});

X('m137_epsd', {
  why: 'Quizzes and the final include an ε–δ proof, and most lost marks come from the same few slips.',
  idea: [
    'To prove lim<sub>x→a</sub> f(x) = L: for every ε &gt; 0 you must produce a δ &gt; 0 (depending only on ε, never on x) such that 0 &lt; |x − a| &lt; δ forces |f(x) − L| &lt; ε. Do rough work backwards to find δ, then write the proof forwards.',
    'For a product like |x − a||x + a|, first restrict δ ≤ 1 so the second factor has a constant bound K, then take δ = min{1, ε/K}. The final proof starts from |f(x) − L|, uses |x − a| &lt; δ, and ends with &lt; ε.'
  ],
  keys: [
    ['Definition', '∀ε &gt; 0 ∃δ &gt; 0: 0 &lt; |x − a| &lt; δ ⇒ |f(x) − L| &lt; ε'],
    ['Order', 'ε is given; you choose δ'],
    ['δ', 'depends on ε only, and must be &gt; 0'],
    ['Quadratic trick', 'δ = min{1, ε/K}, K bounds the other factor'],
    ['Proof direction', 'start at |f(x) − L|, end at &lt; ε']
  ],
  ex: [
    {
      q: 'Prove lim<sub>x→2</sub> (x² + x) = 6.',
      s: [
        '|x² + x − 6| = |x − 2||x + 3|.',
        'If |x − 2| &lt; 1 then 1 &lt; x &lt; 3, so |x + 3| &lt; 6.',
        'Let δ = min{1, ε/6}. If 0 &lt; |x − 2| &lt; δ, then |x² + x − 6| &lt; 6|x − 2| &lt; 6 · ε/6 = ε.'
      ],
      a: 'δ = min{1, ε/6}'
    }
  ],
  traps: [
    'A δ that depends on x, such as ε/(x + 3).',
    'Taking δ = ε/6 without the min, so the bound |x + 3| &lt; 6 is never justified.',
    'Stopping after the backwards rough work instead of writing the forward proof.',
    'Leaving out "0 &lt;" in 0 &lt; |x − a| &lt; δ.'
  ]
});

X('m135_thm', {
  why: 'Final exam proofs are marked on justification: every step that uses a proposition should name it.',
  idea: [
    'The final comes with a reference sheet that lists the main propositions and theorems by name (TD, DIC, BBD, GCD WR, GCD CT, BL, CAD, EL, LDET, CD, CP, FℓT, CRT, SMT, DMT, CNRT and more). What it does not give you is when each one applies: you have to match the hypotheses.',
    'Quick guide: a chain of divisibility is TD; dividing a combination is DIC; "divides, so not bigger" is BBD; a prime dividing a product is EL; dividing by something coprime is CAD (for divisibility) or CD (for congruences); raising a congruence to a power is CP; a<sup>p−1</sup> with p prime is FℓT; same remainder for coprime moduli is SMT; finding gcd from a combination plus a common divisor is GCD CT.'
  ],
  keys: [
    ['TD', 'a | b and b | c ⇒ a | c'],
    ['DIC', 'a | b and a | c ⇒ a | (bx + cy)'],
    ['EL', 'p prime, p | ab ⇒ p | a or p | b'],
    ['CAD', 'c | ab and gcd(a, c) = 1 ⇒ c | b'],
    ['CD', 'ac ≡ bc (mod m), gcd(c, m) = 1 ⇒ a ≡ b'],
    ['FℓT', 'p prime, p ∤ a ⇒ a<sup>p−1</sup> ≡ 1 (mod p)'],
    ['SMT', 'coprime m, n: x ≡ a (mod m) and (mod n) ⇔ x ≡ a (mod mn)']
  ],
  ex: [
    {
      q: 'Justify: "Since 6 | 4k and gcd(4, 6) = 2 … " — why can\'t you conclude 6 | k with CAD?',
      s: ["CAD needs gcd(4, 6) = 1. It's 2, so CAD doesn't apply.", 'In fact 6 | 4·3 but 6 ∤ 3.'],
      a: 'The coprime hypothesis fails'
    }
  ],
  traps: [
    "Using CAD or CD when the gcd isn't 1.",
    "Using EL with a number that isn't prime.",
    'Citing a theorem without checking its hypotheses in the proof.'
  ]
});

// ---------------- "On your test" notes ----------------
const CHEM_DATA =
  'The sample final has 60 multiple-choice questions with options A–E in 150 minutes, and numerical answers say "choose the closest". You get a data sheet with the periodic table (molar masses), the constants (R, N<sub>A</sub>, R<sub>H</sub>, h, c, mₑ, e), unit conversions, and key equations: PV = nRT, the van der Waals equation, v<sub>avg</sub> and v<sub>rms</sub>, c = λν, λ = h/p, E = hν, Eₙ = −R<sub>H</sub>/n², ΔE for H-atom transitions, and bond order.';
const CHEMX = {
  mole: ['Molar masses come from the periodic table on the data sheet. Keep 4 sig figs until the end.'],
  balance: [
    'Expect "what is the coefficient of X?" for equations that have H₂O or redox pairs on both sides. Balance fully, then read one coefficient.'
  ],
  empf: [
    'Expect a percent-composition question (often a drug or natural product) and molecular formulas from molar mass.'
  ],
  limiting: [
    'Typical: the maximum mass of product from two reactant masses, then the percent yield. Choose the closest answer.'
  ],
  soln: [
    'Expect neutralization volumes with diprotic acids or Ca(OH)₂/Ba(OH)₂, and mixture problems with excess AgNO₃.'
  ],
  precip: [
    'Solubility rules are not on the data sheet. Memorize them: you will be asked which pair of solutions forms a precipitate.'
  ],
  green: [
    'Atom economy can be asked for a multi-step process: add up the reactants of all steps, cancel intermediates, and compare with the desired product.'
  ],
  light: [
    'Expect the photoelectric threshold (λ = hc/Φ) and ordering the EM spectrum. E = hν and c = λν are on the data sheet.'
  ],
  bohr: [
    'Eₙ = −R<sub>H</sub>/n² and the ΔE formula are on the data sheet. Expect "the electron drops from n = … emitting λ = …; what is the final n?"'
  ],
  nodes: [
    'Expect radial probability graphs (count the peaks: n − ℓ), node counts for orbitals like 5d, and where the probability is zero (nodal planes of p and d orbitals).'
  ],
  qn: ['Expect counting questions, such as how many electrons in an atom have n = 3 or m<sub>ℓ</sub> = 0.'],
  config: [
    'Expect transition-metal ion configurations (remove 4s first), diamagnetic vs paramagnetic species, and ionic compounds whose ions share a noble-gas configuration.'
  ],
  trend: ['First ionization energy anomalies (Be &gt; B, N &gt; O) come up often.'],
  vsepr: [
    'Expect shapes with lone pairs (seesaw, T-shaped, linear XeF₂, square planar), "which is polar", and "which central atom has an expanded octet". Shapes are not on the data sheet.'
  ],
  formal: [
    'Formal charges decide the best Lewis structure. For oxoacids like H₂SO₄, the best structure gives S a formal charge of zero with an expanded octet.'
  ],
  bond: [
    'Expect select-all statements comparing bond lengths, bond strengths and ionic bond strengths, plus "which bond is most polar".'
  ],
  hybrid: [
    'Expect counting σ and π bonds in a drawn drug molecule, the hybridization of a labelled atom, and bond angles in a skeleton structure you complete yourself.'
  ],
  mo: [
    'Expect writing the MO configuration of a diatomic (B₂ is a favourite), ordering bond orders of ions like C₂⁺, C₂, C₂⁻, and true/false statements about MO theory. Bond order is on the data sheet.'
  ],
  vbmo: ['A typical statement to judge: which orbital overlaps can make a π bond (side-by-side p orbitals only).'],
  gas: [
    'Expect gas stoichiometry: litres of gas per litre at the same T and P, and volumes from masses using PV = nRT. Use R in units that match P.'
  ],
  kmt: ['Know which conditions make a gas ideal (high T, low P) and what a and b mean in the van der Waals equation.'],
  imf: [
    'Expect ranking boiling points and naming which forces act in a given liquid (for example an amine with no N–H).'
  ]
};

const M135_SHEET =
  'The final (Thursday, December 17, 4:00–6:30 PM) covers Course Notes Chapters 1–10, with no calculators. You get a reference sheet listing the main propositions and theorems by name, but not the definitions: you must know exactly what a | b, a ≡ b (mod m), gcd and |z| mean.';
const M135X = {
  neg: ['Nothing from Chapters 1–2 is on the reference sheet: negation rules and quantifier order must be memorized.'],
  truth: ['Not on the reference sheet. Truth tables and equivalences are yours to know.'],
  impl: ['Not on the reference sheet. Know the contrapositive, converse and the negation of an implication cold.'],
  div: ['TD and DIC are on the reference sheet. The definition of a | b is not.'],
  quant: ['Not on the sheet: know how to prove or disprove ∀ and ∃ statements.'],
  method: [
    'The sheet has no proof templates. Practise choosing between direct, contrapositive, contradiction and cases.'
  ],
  err: ["Markers look for each step's justification. Name the proposition you use."],
  prooflab: [
    'Write a full proof the way the final expects: state what you assume, name each proposition, and end with the claim.'
  ],
  rec: [
    'Chapter 4 (induction) has nothing on the reference sheet. Know the structure of POMI and POSI, including the base case(s).'
  ],
  ind: ['Not on the sheet: memorize how POMI and POSI work and what the inductive hypothesis is.'],
  setops: ['Chapter 5 has nothing on the sheet. Know set-builder notation and the operations.'],
  setlogic: ['Not on the sheet: to prove S = T, show S ⊆ T and T ⊆ S (mutual inclusion).'],
  divalg: ['DA is on the reference sheet (0 ≤ r &lt; b).'],
  gcd: ['GCD WR is on the sheet; it is what makes the Euclidean Algorithm work.'],
  eea: ['BL is on the sheet. The EEA table method is not, so practise it.'],
  gcdprops: [
    'GCD CT, CDD GCD, CCT, CAD, DB GCD and EL are all on the sheet. Check the coprime and prime hypotheses before you use them.'
  ],
  ufc: ['UFT, DFPF and GCD PF are on the sheet.'],
  lde: ['LDET 1 (solvable iff d | c) and LDET 2 (the general solution) are on the sheet.'],
  cong: ['CAM, CP, CD, CISR and CTR are on the sheet. The definition of a ≡ b (mod m) is not.'],
  lct: ['LCT is on the sheet, including the count of solutions.'],
  flt: ['FℓT and its corollary are on the sheet.'],
  crt2: ['CRT is on the sheet.'],
  crt3: ['CRT is on the sheet.'],
  crtd: ['CRT is on the sheet. You still have to spot the system in a word problem.'],
  split: ['SMT is on the sheet.'],
  rsa: ['The RSA result is on the sheet. You do the arithmetic by hand, with no calculator.'],
  rsac: ['The RSA result is on the sheet.'],
  cstd: ['Properties of conjugate and modulus are on the sheet. The definition of |z| is not.'],
  cpolar: ['Polar multiplication is on the sheet.'],
  dm: ['DMT is on the sheet.'],
  roots: ['CNRT (complex nth roots) is on the sheet.']
};

const PHYS_SHEET =
  'Tests are 10 multiple-choice questions (options a–e, e is "None of the above is correct") plus long-answer problems solved in symbols. You get a formula sheet covering kinematics, circular and relative motion, dynamics with friction and springs, energy and work (ΔE<sub>tot</sub> = 0, W<sub>net</sub> = ΔK, power), momentum and impulse, and rotation (I = cMR² with c = 1, ½, ⅖, the thin rod, the parallel-axis theorem, rolling v = ωR, angular momentum). The final is worth 50 of the 100 test marks.';
const PHYSX = {
  energy: [
    'Long answers ask you to write ΔE<sub>tot</sub> = 0 as a sum of changes (ΔK, ΔU<sub>g</sub>, ΔU<sub>s</sub>, ΔE<sub>th</sub>) and mark each +, − or 0, then solve in symbols, check the dimensions, and box the answer.',
    'Expect the same answer two ways: once from ΔE<sub>tot</sub> = 0 and once from W<sub>net</sub> = ΔK with a free-body diagram for each stretch of track.'
  ],
  work: [
    'Expect sign questions: is the work by friction, the spring or gravity positive, negative or zero over a given time period? Power P = F·v is on the sheet.'
  ],
  mom: [
    'Expect hit-and-stick and elastic collisions, spring "explosions" (v/V = M/m), and comparing impulse for a ball that is caught vs one that bounces back.'
  ],
  bank: ['Expect a banked curve or a tethered airplane / conical pendulum solved with a free-body diagram in symbols.'],
  incline: ['Expect a block on an incline with friction, solved in symbols, with i along the slope.'],
  atwood: ['A heavy pulley (a disk with mass) means the two tensions differ. That is a classic long answer.'],
  proj: ['Projectiles on an incline and river crossings appear as long-answer problems.'],
  rel: [
    'River crossings: decide whether the question wants the shortest time (head straight across) or the shortest path (head upstream).'
  ],
  rot: ['I = cMR², the thin rod and the parallel-axis theorem are on the formula sheet.'],
  rotb: ['Concept MC questions often compare objects with different I.'],
  roll: ['Expect rolling races down an incline and the slip-then-roll problem (conserve L about the contact point).'],
  angmom: ['Expect a merry-go-round, a person walking inward, or two disks locking together.'],
  equil: ['Expect a beam, sign or ladder with a free-body diagram and one smart torque equation.']
};

const M137_FMT =
  'The final mixes multiple choice (options a–d, sometimes "None of the above"), true/false, and short and long answers. Unless the question says otherwise, give exact simplified answers, not decimals.';
const M137T = {
  tri: [
    'For "largest possible value of |…|", the triangle inequality gives a bound that might not be reachable. Check that some allowed x, y actually reach it. An absolute value is never negative.'
  ],
  sup: [
    "Showing a sequence is increasing doesn't show it's bounded above. Pick a specific bound U and prove a<sub>n</sub> ≤ U by induction: base case a₁ ≤ U, then a<sub>k</sub> ≤ U ⇒ a<sub>k+1</sub> ≤ U."
  ],
  rec: ['After solving L = g(L), say why you drop the other root (for example, every term is positive, so L ≥ 0).'],
  epsN: [
    'N (or δ) must work for every ε &gt; 0 and must not depend on n (or x).',
    'Write the proof forwards, starting from |a<sub>n</sub> − L|. Rough work done backwards is not the proof.'
  ],
  limtrig: [
    'A squared denominator is positive on both sides, so don\'t conclude "does not exist" from mismatched signs.',
    '0/0 is not 0: use the Fundamental Trig Limit.'
  ],
  onesided: [
    'If a one-sided limit must be finite where the denominator is 0, the numerator must also be 0 there. Solve for the parameter, then evaluate both sides.'
  ],
  contk: [
    'To make f continuous at a join, compute both one-sided limits and set them equal to each other and to f(a).'
  ],
  liminf: ['√(x²) = |x|. As x → −∞ that is −x, so the two horizontal asymptotes can differ.'],
  rules: [
    'd/dx cos²x = −2 sin x cos x (chain rule), not −sin²x.',
    "d/dx aˣ = aˣ ln a. The power rule doesn't apply.",
    'If asked for a tangent line, write the equation of the line, not just f′(a).'
  ],
  defn: ['Average velocity over [1, 1 + h] is a difference quotient with no limit. Divide the change in height by h.'],
  ivt: ['Read every requirement, such as "an interval of length 1", and check the sign change at both endpoints.'],
  lin: ['After the quotient rule, evaluate f′(a) carefully. The answer is L(x) = f(a) + f′(a)(x − a).'],
  linerr: [
    'Use f″ in the error bound (not f′), take its maximum over the whole interval between a and x, and square (x − a).'
  ],
  implicit: [
    'If y′ = 0 gives a relation like y = 2x, substitute it back into the original equation to find the points, and reject any point not on the curve.'
  ],
  related: ['Differentiate with respect to t: every changing variable gets its own d/dt. Include units.'],
  crit: ['Critical numbers include points where f′ does not exist, such as x = 0 for x<sup>1/3</sup>.'],
  mvtb: [
    '"Exactly one root" is two claims: existence (IVT) and uniqueness (Rolle or the MVT). State the hypotheses before you use either theorem.'
  ],
  evt: ['State continuity on the closed interval before using the EVT or IVT.'],
  absext: ['Only critical points inside the given interval count. A critical point outside it must be ignored.'],
  lhop: ["Check the form is really indeterminate before using L'Hôpital. 0<sup>∞</sup> and ∞·∞ are not indeterminate."]
};

for (const [k, v] of Object.entries(CHEMX)) LXA('chem_' + k, { exam: [...v, CHEM_DATA] });
for (const [k, v] of Object.entries(M135X)) LXA('m135_' + k, { exam: [...v, M135_SHEET] });
LXA('m135_thm', { exam: [M135_SHEET] });
for (const [k, v] of Object.entries(PHYSX)) LXA('phys_' + k, { exam: [...v, PHYS_SHEET] });
for (const [k, v] of Object.entries(M137T))
  LXA('m137_' + k, {
    traps: v.map(t => t + ' <span class="src">From the instructors\' common-errors notes.</span>'),
    exam: [M137_FMT]
  });
LXA('m137_epsd', { exam: [M137_FMT] });
