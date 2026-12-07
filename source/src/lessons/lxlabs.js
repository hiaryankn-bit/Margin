// ===== Lessons: CHEM 120L and PHYS 121L (paraphrased from the lab manuals, technique documents and exam overviews) =====
const CL_EXAM =
  "Final lab exam: Wednesday, December 16, 12:30–2:30 PM. 50 multiple-choice questions, a non-programmable calculator, no data sheet (any constants and equations you need are given in the question). Every calculation type from your pre-lab and post-lab work shows up again. A very common format: pick the one statement that doesn't match the other four.";
const PL_EXAM =
  'Final lab exam: 2 hours, 50 multiple-choice questions, about 10 per experiment, roughly 2.4 minutes each, so calculations are short. You get a formula sheet (mean, σ, δx̄, t′, residuals, percent uncertainty, propagation rules, log rules, basic derivatives, SI prefixes), but basic physics is not on it. The post-lab quizzes are the closest match to the exam. You need at least 50 % on the exam to pass.';
X('chlab_safety', {
  why: 'Safety questions are free marks on the lab exam, and the rules exist for real reasons.',
  idea: [
    'Splash-proof goggles at all times, closed shoes and long clothing. Strong acids and anything that fumes are handled in the fume hood; a snorkel exhaust takes care of irritating mists and sprays at the bench.',
    'Always add acid to water, slowly: the heat of mixing can make water added to concentrated acid boil and spatter. Report and replace damaged equipment, read every bottle label (similar acids sit side by side), use deionized water for solutions, and clean up properly: return items, wipe the bench with soapy water.'
  ],
  keys: [
    ['Eyes', 'splash-proof goggles, not glasses'],
    ['Dilution', 'acid into water, never water into acid'],
    ['Fume hood', 'concentrated acids, fuming or smelly reagents'],
    ['Snorkel', 'local exhaust for mists and minor fumes'],
    ['Water', 'deionized (DI) for all solutions'],
    ['Clean-up', 'return items, rinse glassware, wipe bench']
  ],
  ex: [
    {
      q: "Why is a snorkel exhaust used when zinc is added to an acidic CuSO₄ solution, if the H₂ gas isn't dangerous at that amount?",
      s: [
        'The fizzing carries tiny droplets of acidic solution into the air.',
        'Those droplets are an irritant, so local exhaust removes them.'
      ],
      a: 'To remove the acidic spray, not the gas itself'
    }
  ],
  traps: ['Thinking water can be poured into concentrated acid.', 'Assuming the fume hood is only for toxic gases.'],
  exam: ['Safety information from the lab manual introduction is explicitly on the exam.', CL_EXAM]
});
X('chlab_glass', {
  why: 'You must choose the right glassware for the precision a measurement needs, and the exam asks about it directly.',
  idea: [
    'TD ("to deliver") glassware such as volumetric pipettes and burettes is calibrated to deliver a volume accurately. TC ("to contain") glassware such as volumetric flasks holds an exact volume, which is how you make a standard solution. Beakers and Erlenmeyer flasks are only rated to a few percent (Griffin beakers about ±5 %) and are for holding and mixing, not measuring.',
    'Match the tool to the digits: 10.00 mL needs a pipette or burette; 10 mL can come from a graduated cylinder. Masses used in calculations go on the analytical balance (±0.0001 g); rough amounts of reagents in excess go on the top-loading balance.'
  ],
  keys: [
    ['TD', 'to deliver: pipettes, burettes'],
    ['TC', 'to contain: volumetric flasks'],
    ['Burette', 'read to ±0.01 mL (estimate the last digit)'],
    ['Graduated cylinder', 'about ±0.1 mL for 10 mL'],
    ['Beaker', 'about ±5 %, never for measuring'],
    ['Balances', 'analytical ±0.0001 g; top-loading ±0.01 g']
  ],
  ex: [
    {
      q: 'A procedure asks for 8.00 mL of a solution. Which tool do you use?',
      s: [
        '8.00 mL has its uncertainty in the hundredths place.',
        'A 10 mL graduated cylinder only gives ±0.1 mL (8.0 mL).',
        'Use a pipette or a burette.'
      ],
      a: 'A pipette or burette'
    }
  ],
  traps: ['Measuring a stated 10.00 mL with a graduated cylinder.', 'Blowing out the last drop from a TD pipette.'],
  exam: ['Expect "which item gives this accuracy?" and the meaning of TD and TC.', CL_EXAM]
});
X('chlab_sig', {
  why: 'Every calculated answer on the exam is graded with appropriate significant digits.',
  idea: [
    'Significant digits are the digits you actually know, plus one estimated digit. Leading zeros only place the decimal; zeros between digits and trailing zeros after a decimal point count. A number like 660 is ambiguous, so write 6.6 × 10² or 6.60 × 10².',
    'When multiplying or dividing, keep the fewest significant figures of any input. When adding or subtracting, keep the decimal places of the least precise value. Every value in the lab procedure is written so all its digits are significant: 8.00 mL means a pipette, 8 mL means a cylinder.'
  ],
  keys: [
    ['Leading zeros', 'never significant (0.0456 → 3)'],
    ['Trailing zeros after a decimal', 'significant (2.050 → 4)'],
    ['× and ÷', 'fewest significant figures'],
    ['+ and −', 'fewest decimal places'],
    ['Ambiguous', '660: use scientific notation'],
    ['Recording', 'certain digits plus one estimated']
  ],
  ex: [
    {
      q: 'Report 10.4257 g + 201 g (±1 g).',
      s: ['The least precise value has no decimal places.', '10.4257 + 201 = 211.4257.'],
      a: '211 g'
    }
  ],
  traps: [
    'Using significant figures (not decimal places) for addition.',
    'Rounding before the end of a multi-step calculation.'
  ],
  exam: [CL_EXAM]
});
X('chlab_tech', {
  why: 'The exam asks about every technique you were told to review, including what goes wrong.',
  idea: [
    "Weighing by difference: weigh the container with sample, remove some, weigh again; the difference is the sample mass. Samples don't need identical masses, only accurately known ones. Quantitative transfer means rinsing the original container several times and adding every rinse, so nothing is left behind.",
    "Burettes are rinsed with the titrant, filled, and bubbles cleared from the tip. Vacuum filtration uses a Büchner funnel and flask with paper wetted to seal it; the liquid that passes is the filtrate. Decanting pours off a liquid from a settled solid. Recrystallization dissolves a solid in the minimum hot solvent and cools slowly. Refluxing heats a mixture with a condenser so solvent isn't lost."
  ],
  keys: [
    ['Weighing by difference', 'mass removed = before − after'],
    ['Quantitative transfer', 'rinse 3+ times, add all rinses'],
    ['Burette prep', 'rinse with titrant, clear the tip bubble'],
    ['Filtrate', 'liquid that passes through'],
    ['Supernatant / decant', 'liquid above a solid; pour it off'],
    ['Recrystallization', 'minimum hot solvent, cool slowly'],
    ['Reflux', 'heat with a condenser returning vapour']
  ],
  ex: [
    {
      q: 'A bubble in the burette tip vanishes during a titration. Effect on the recorded volume?',
      s: [
        "The bubble's space is counted as titrant delivered.",
        'So the recorded volume is larger than what really reacted.'
      ],
      a: 'Recorded volume too large'
    }
  ],
  traps: [
    'Rinsing a burette with water just before filling it.',
    'Calling the solid on the filter paper the filtrate.'
  ],
  exam: ['Anything in Appendix C or a technique video you were asked to review can appear.', CL_EXAM]
});
X('chlab_cuseq', {
  why: 'Experiment 1 takes copper through a cycle of compounds and back to metal: know each step, its observations and its reaction type.',
  idea: [
    'Cu + HNO₃ gives blue-green Cu(NO₃)₂ and brown NO₂ gas (redox; do it in a beaker, not a flask, so gas escapes). NaOH then precipitates blue Cu(OH)₂ (precipitation). Heating with stirring turns it into black CuO (decomposition); without stirring the mixture bumps. CuO dissolves in H₂SO₄ to give blue CuSO₄ (acid–base). Zinc then reduces Cu²⁺ to red-brown copper (single displacement / redox), and HCl removes leftover zinc.',
    'Copper is conserved, so the ideal recovery is 100 %. Losses (bumping, filtration leaks, decanting) lower it; water left in the copper or leftover zinc raise it above 100 %. Nitric acid is in excess, so its volume only needs to be rough; the copper mass is weighed accurately because it goes into the calculation.'
  ],
  keys: [
    ['Step 1', 'Cu → Cu(NO₃)₂ + NO₂(g): redox'],
    ['Step 2', '→ Cu(OH)₂ blue ppt: precipitation'],
    ['Step 3', '→ CuO black, on heating: decomposition'],
    ['Step 4', '→ CuSO₄ blue (with H₂SO₄): acid–base'],
    ['Step 5', '→ Cu with Zn: single displacement'],
    ['Clean-up', 'HCl dissolves excess Zn'],
    ['Terms', 'filtrate, decant, supernatant, bumping']
  ],
  ex: [
    {
      q: 'A student recovers 108 % of the copper. Name two likely causes.',
      s: [
        'More mass than started means something extra is being weighed.',
        'Water not fully removed, or zinc not fully dissolved.'
      ],
      a: 'Wet copper; leftover zinc'
    }
  ],
  traps: [
    'Using HCl instead of H₂SO₄ to dissolve CuO (gives a green solution).',
    'Thinking copper is more reactive than zinc.'
  ],
  exam: [
    'Expect the equations, colours, reaction types, % recovery and % atom economy, and the effect of common errors.',
    CL_EXAM
  ]
});
X('chlab_cucalc', {
  why: 'Experiment 1 calculations: theoretical masses through the cycle, percent recovery and atom economy.',
  idea: [
    'Every copper compound in the cycle has one Cu, so moles of each compound equal moles of the starting copper. Theoretical mass = n(Cu) × molar mass of the compound.',
    "Percent recovery = mass of Cu recovered / mass started × 100. Percent atom economy for a step = molar mass of the desired product / total molar mass of the reactants (with coefficients) × 100. It measures how much of the reactants' mass could end up in the product, regardless of what actually happened in the lab."
  ],
  keys: [
    ['n(Cu)', 'm/63.55'],
    ['Any Cu compound', 'n = n(Cu)'],
    ['% recovery', 'm(recovered)/m(start) × 100'],
    ['% atom economy', 'M(product)/ΣM(reactants) × 100']
  ],
  ex: [
    {
      q: 'Theoretical mass of CuO from 0.5000 g Cu?',
      s: ['n = 0.5000/63.55 = 7.868 × 10⁻³ mol.', '× 79.55 g/mol.'],
      a: '0.6259 g'
    }
  ],
  traps: ['Forgetting the coefficients when adding reactant masses for atom economy.'],
  exam: [CL_EXAM]
});
X('chlab_titcalc', {
  why: 'Experiment 2 has more calculation questions than theory: standardizing NaOH and identifying an unknown acid.',
  idea: [
    'Oxalic acid dihydrate (H₂C₂O₄·2H₂O, 126.07 g/mol) is the primary standard. It is weighed accurately and made up to 100.00 mL; a 10.00 mL portion is titrated, so only one tenth of it reacts. It is diprotic, so n(NaOH) = 2 × n(oxalic acid), and c(NaOH) = n(NaOH)/V.',
    "For the unknown acid, n(acid) = n(NaOH)/(number of acidic protons), and molar mass = sample mass / n(acid). To predict an error's effect, follow which measured value changes and how it moves the final result."
  ],
  keys: [
    ['Standard', 'H₂C₂O₄·2H₂O, 126.07 g/mol, diprotic'],
    ['Portion', '10.00 of 100.00 mL → ×1/10'],
    ['c(NaOH)', '2·n(acid)/V(NaOH)'],
    ['Unknown acid', 'M = m / [n(NaOH)/k]'],
    ['k', '1 mono-, 2 di-, 3 triprotic']
  ],
  ex: [
    {
      q: '0.6305 g of oxalic acid dihydrate in 100.00 mL; 10.00 mL needs 10.21 mL NaOH. c(NaOH)?',
      s: [
        'n(acid) = 0.6305/126.07 × 0.1000 = 5.001 × 10⁻⁴ mol.',
        'n(NaOH) = 1.0002 × 10⁻³ mol.',
        'c = 1.0002 × 10⁻³/0.01021 L.'
      ],
      a: '0.09797 mol/L'
    }
  ],
  traps: [
    'Forgetting the waters of hydration in the molar mass.',
    'Forgetting that only 10.00 mL of the 100.00 mL standard is titrated.',
    'Using the rough (top-loader) mass in the calculation.'
  ],
  exam: [
    'Expect every calculation from the pre-lab and post-lab work, and "how would this error change the result?"',
    CL_EXAM
  ]
});
X('chlab_titth', {
  why: 'The theory behind Experiment 2: what makes a good standard and how a titration works.',
  idea: [
    "A primary standard is a very pure, stable, non-hygroscopic solid with a known formula, so its mass gives an exact number of moles. NaOH can't be one (it absorbs water and CO₂), so it is a secondary standard, standardized against oxalic acid.",
    'At the endpoint, phenolphthalein turns from colourless to faint pink. Three trials are done so a mistake shows up as a value that doesn\'t agree; "good agreement" means within a set tolerance, not identical.'
  ],
  keys: [
    ['Primary standard', 'pure, stable, known formula, weighable'],
    ['Secondary standard', 'standardized against a primary one'],
    ['Indicator', 'phenolphthalein: colourless → pink'],
    ['Protic', 'mono-, di-, triprotic = 1, 2, 3 H⁺'],
    ['Trials', '3, within tolerance']
  ],
  ex: [
    {
      q: "Why can't solid NaOH be weighed out to make a standard solution?",
      s: ['It absorbs water and CO₂ from the air while you weigh it.', "So its mass doesn't equal the mass of NaOH."],
      a: "Its mass isn't reliable"
    }
  ],
  traps: ['Calling NaOH a primary standard.', 'Thinking extra water in the flask changes the titration volume.'],
  exam: [CL_EXAM]
});
X('chlab_chrcalc', {
  why: 'Experiment 3 turns copper into an acid you can titrate.',
  idea: [
    'The cation-exchange resin starts with H⁺ on every site. Each Cu²⁺ that binds pushes off two H⁺, which are rinsed into the eluate. Titrating that acid with standardized NaOH gives n(H⁺), so n(Cu²⁺) = n(H⁺)/2.',
    'Concentration = n(Cu²⁺)/V(sample), usually 10.00 mL. To get mg/L, multiply mol/L by 63.55 g/mol and 1000 mg/g.'
  ],
  keys: [
    ['Exchange', 'Cu²⁺ + 2 H⁺-resin → Cu-resin + 2 H⁺'],
    ['n(H⁺)', 'c(NaOH) × V(NaOH)'],
    ['n(Cu²⁺)', 'n(H⁺)/2'],
    ['[Cu²⁺]', 'n/V(sample)'],
    ['mg/L', 'mol/L × 63.55 × 1000']
  ],
  ex: [
    {
      q: '10.00 mL of sample; eluate needs 14.62 mL of 0.1004 M NaOH. [Cu²⁺]?',
      s: ['n(H⁺) = 1.468 × 10⁻³ mol.', 'n(Cu²⁺) = 7.339 × 10⁻⁴ mol.', '÷ 0.01000 L.'],
      a: '0.0734 mol/L'
    }
  ],
  traps: ['Forgetting the factor of 2.', 'Dividing by the eluate volume instead of the sample volume.'],
  exam: [CL_EXAM]
});
X('chlab_chrth', {
  why: 'How ion-exchange chromatography works, and what each error does to the result.',
  idea: [
    'A chromatographic system has a stationary phase (here the resin, held in a column on glass wool) and a mobile phase (the eluent, DI water) that carries the sample through. What comes out is the eluate. Cations with higher charge bind more strongly, and a table of relative binding affinities tells you which ion displaces which.',
    'Before loading, every site must hold H⁺ (flush with strong acid) and every free H⁺ must be rinsed out (until the drop at the tip is neutral). Empty sites make the Cu²⁺ result too low; leftover free H⁺ makes it too high. Rinse in small portions so the sample moves as a narrow band; regenerate by flushing with strong acid again.'
  ],
  keys: [
    ['Stationary phase', 'resin'],
    ['Mobile phase / eluent', 'DI water'],
    ['Eluate', 'solution collected'],
    ['Elute', 'wash off the column'],
    ['Empty sites', 'result too low'],
    ['Unrinsed H⁺', 'result too high'],
    ['Regenerate', 'flush with strong acid']
  ],
  ex: [
    {
      q: 'Why test the drop at the column tip rather than the flask?',
      s: [
        "The flask holds all the released H⁺, so it's always acidic.",
        'The tip drop shows what is coming off the column now.'
      ],
      a: 'The tip shows the current eluate'
    }
  ],
  traps: ['Mixing up eluent and eluate.', 'Adding the rinse all at once.'],
  exam: [
    'Know the 5 components of a chromatographic system from your manual, and how to read a binding-affinity table.',
    CL_EXAM
  ]
});
X('chlab_accalc', {
  why: 'Experiment 4 calculations: limiting reagent, theoretical yield and percent yield.',
  idea: [
    '4-Aminophenol (109.13 g/mol) reacts 1:1 with acetic anhydride (102.09 g/mol, a liquid, density about 1.08 g/mL) to give acetaminophen (151.16 g/mol) and acetic acid. Convert the liquid volume to mass with density, then to moles.',
    'The reagent with fewer moles limits. Theoretical yield = n(limiting) × 151.16. Percent yield = actual/theoretical × 100; over 100 % means the product is wet or impure.'
  ],
  keys: [
    ['Reaction', 'amine + acetic anhydride → amide + acetic acid'],
    ['Liquid', 'mass = volume × density'],
    ['Theoretical', 'n(limiting) × M(product)'],
    ['% yield', 'actual/theoretical × 100']
  ],
  ex: [
    {
      q: '3.00 g 4-aminophenol, 4.0 mL acetic anhydride. Theoretical yield?',
      s: [
        'n(amine) = 0.02749 mol.',
        'n(anhydride) = 4.0 × 1.08/102.09 = 0.0423 mol.',
        'The amine limits: 0.02749 × 151.16.'
      ],
      a: '4.16 g'
    }
  ],
  traps: ['Using the volume of acetic anhydride as if it were a mass.'],
  exam: ['Fewer calculations than theory for this experiment.', CL_EXAM]
});
X('chlab_acpur', {
  why: 'Experiment 4 is mostly theory: synthesis, isolation and purification.',
  idea: [
    'Synthesis makes the product (here an amide from an amine), isolation separates it from the reaction mixture (vacuum filtration), and purification removes impurities (recrystallization). Recrystallization works because the product is much more soluble hot than cold: dissolve in the minimum hot solvent, cool slowly, collect the crystals; impurities stay in solution.',
    'A pure solid melts sharply; impurities lower and broaden the melting range, so the melting point is a purity check. Too much solvent lowers the yield; cooling too fast traps impurities; a wet product inflates the yield. A supersaturated solution may need scratching or a seed crystal to start crystallizing.'
  ],
  keys: [
    ['Amine → amide', 'acetylation of the NH₂ group'],
    ['Recrystallize', 'minimum hot solvent, cool slowly'],
    ['Melting point', 'pure: sharp; impure: low and broad'],
    ['Supersaturated', 'more dissolved than equilibrium allows'],
    ['Too much solvent', 'lower yield']
  ],
  ex: [
    {
      q: 'A product melts over 158–164 °C, while the pure compound melts sharply near 169 °C. What does this suggest?',
      s: ['The range is low and broad.'],
      a: 'The product is impure'
    }
  ],
  traps: ['Thinking more solvent gives more product.', 'Confusing isolation with purification.'],
  exam: [CL_EXAM]
});
X('chlab_emcalc', {
  why: 'Experiment 5 has more calculations than theory: Rydberg, wavelengths and wavenumbers.',
  idea: [
    'For hydrogen, 1/λ = R<sub>H</sub>(1/n<sub>f</sub>² − 1/n<sub>i</sub>²), with R<sub>H</sub> = 1.097 × 10⁷ m⁻¹ (given on the exam). Visible lines (Balmer series) end at n<sub>f</sub> = 2: 656, 486, 434 and 410 nm.',
    'Wavenumber is 1/λ; in cm⁻¹ it is 10⁷/λ(nm). An experimental R<sub>H</sub> comes from one line, R<sub>H</sub> = (1/λ)/(1/4 − 1/n<sub>i</sub>²), or from the slope of 1/λ plotted against (1/4 − 1/n<sub>i</sub>²).'
  ],
  keys: [
    ['Rydberg', '1/λ = R<sub>H</sub>(1/n<sub>f</sub>² − 1/n<sub>i</sub>²)'],
    ['R<sub>H</sub>', '1.097 × 10⁷ m⁻¹'],
    ['Balmer', 'n<sub>f</sub> = 2, visible'],
    ['Wavenumber', 'ν̃ (cm⁻¹) = 10⁷/λ (nm)'],
    ['From a plot', 'slope of 1/λ vs (1/n<sub>f</sub>² − 1/n<sub>i</sub>²) = R<sub>H</sub>']
  ],
  ex: [
    {
      q: 'Wavelength of the n = 4 → 2 line?',
      s: ['1/λ = 1.097 × 10⁷ (1/4 − 1/16) = 2.057 × 10⁶ m⁻¹.', 'λ = 4.86 × 10⁻⁷ m.'],
      a: '486 nm'
    }
  ],
  traps: ['Mixing up wavenumber in m⁻¹ and cm⁻¹.', 'Using n<sub>f</sub> = 1 for visible lines.'],
  exam: [CL_EXAM]
});
X('chlab_emth', {
  why: 'The theory behind atomic spectra in Experiment 5.',
  idea: [
    'Excited atoms drop to lower energy levels and emit photons with E = hν = hc/λ, so each element gives its own set of bright lines (an emission spectrum). Atoms in front of a continuous source absorb the same wavelengths, giving dark lines (an absorption spectrum).',
    "A hot filament (incandescent bulb) gives a continuous spectrum. A fluorescent lamp shows mercury's lines on top of a broad glow from its phosphor coating. Use an energy level diagram to match lines to transitions."
  ],
  keys: [
    ['Emission', 'bright lines'],
    ['Absorption', 'dark lines'],
    ['Incandescent', 'continuous'],
    ['Fluorescent', 'Hg lines + phosphor glow'],
    ['Energy', 'E = hν = hc/λ']
  ],
  ex: [
    {
      q: 'Why does each gas tube show a different pattern of lines?',
      s: [
        'Each element has its own energy levels.',
        'Line wavelengths match the energy differences between those levels.'
      ],
      a: 'Unique energy levels'
    }
  ],
  traps: ['Calling an incandescent spectrum a line spectrum.'],
  exam: [CL_EXAM]
});
X('phlab_unc', {
  why: 'Every measurement in the physics lab needs an assigned uncertainty, and the exam tests the rules.',
  idea: [
    'For an analog scale, the smallest acceptable uncertainty is half the smallest division; for a digital display, one unit of the last digit. Increase it whenever the reading is harder than that (reaction time, a wobbling pendulum).',
    "Write results as x<sub>best</sub> ± δx with the uncertainty to 1 significant figure and the value rounded to the same decimal place. Random errors scatter and average out; systematic errors shift every result the same way and don't shrink with more trials."
  ],
  keys: [
    ['Analog', 'half the smallest division (minimum)'],
    ['Digital', 'one unit of the last digit'],
    ['Format', 'δx to 1 sig fig; value to the same place'],
    ['Random error', 'scatter; reduced by averaging'],
    ['Systematic error', 'consistent offset; not reduced by averaging']
  ],
  ex: [
    {
      q: 'Report 9.8132 m/s² with uncertainty 0.0312 m/s².',
      s: ['Uncertainty to 1 sig fig: 0.03.', 'Round the value to the hundredths.'],
      a: '9.81 ± 0.03 m/s²'
    }
  ],
  traps: [
    'Giving the uncertainty more than 1 significant figure.',
    'Expecting more trials to remove a systematic error.'
  ],
  exam: [PL_EXAM]
});
X('phlab_stats', {
  why: 'Most lab results are a mean with its uncertainty.',
  idea: [
    'With repeated readings, the best value is the mean x̄ = (Σxᵢ)/N. The standard deviation σ = √[Σ(xᵢ − x̄)²/(N − 1)] is the uncertainty of a single reading.',
    'The uncertainty in the mean is δx̄ = σ/√N. Taking more readings barely changes σ but shrinks δx̄. This is the main way the lab reduces uncertainty.'
  ],
  keys: [
    ['Mean', 'x̄ = Σxᵢ/N'],
    ['Std deviation', 'σ = √[Σ(xᵢ − x̄)²/(N − 1)]'],
    ['Std uncertainty', 'δx̄ = σ/√N'],
    ['More readings', 'σ about the same, δx̄ smaller']
  ],
  ex: [
    {
      q: 'Periods 2.01, 1.97, 2.03, 1.99 s. Mean and δx̄?',
      s: ['x̄ = 2.000 s.', 'σ = √[(0.01² + 0.03² + 0.03² + 0.01²)/3] = 0.026 s.', 'δx̄ = 0.026/2 = 0.013 s.'],
      a: '2.00 ± 0.01 s'
    }
  ],
  traps: ['Dividing by N instead of N − 1 for σ.', 'Using σ as the uncertainty of the mean.'],
  exam: [PL_EXAM]
});
X('phlab_tprime', {
  why: 't′ is how the lab decides whether two measured values agree.',
  idea: [
    't′ = |A − B|/√(δA² + δB²) measures the difference in units of the combined uncertainty.',
    "|t′| ≤ 1: indistinguishable at this precision. 1 &lt; |t′| ≤ 3: unclear. |t′| &gt; 3: very unlikely to be the same. t′ doesn't say how good the data are; better precision can reveal a real difference that a large uncertainty was hiding, so the goal is smaller uncertainty, not smaller t′."
  ],
  keys: [
    ['t′', '|A − B|/√(δA² + δB²)'],
    ['≤ 1', 'indistinguishable'],
    ['1 to 3', 'unclear'],
    ['&gt; 3', 'different'],
    ['Goal', 'reduce uncertainty, not t′']
  ],
  ex: [
    {
      q: 'A = 9.72 ± 0.05, B = 9.81 ± 0.01. t′?',
      s: ['|A − B| = 0.09.', '√(0.05² + 0.01²) = 0.051.'],
      a: 't′ ≈ 1.8: unclear'
    }
  ],
  traps: ['Adding uncertainties directly instead of in quadrature.', 'Inflating uncertainties to make t′ smaller.'],
  exam: [PL_EXAM]
});
X('phlab_prop', {
  why: 'Calculated results inherit the uncertainties of the measurements behind them.',
  idea: [
    'For sums and differences, absolute uncertainties add in quadrature: δq = √(δa² + δb² + …). For products and quotients, fractional uncertainties add in quadrature: δq/|q| = √((δa/a)² + (δb/b)² + …).',
    'For a power q = xⁿ, δq/|q| = |n|·δx/|x|. For any function of one variable, δf = |df/dx|·δx. Percent uncertainty is δq/|q| × 100 %; the lab aims for under 1 %.'
  ],
  keys: [
    ['Sum / difference', 'δq = √(δa² + δb²)'],
    ['Product / quotient', 'δq/q = √((δa/a)² + (δb/b)²)'],
    ['Power', 'δq/q = |n|·δx/x'],
    ['Function', 'δf = |df/dx|·δx'],
    ['Percent', 'δq/|q| × 100 %']
  ],
  ex: [
    {
      q: 'g = 4π²L/T² with T = 2.00 ± 0.02 s (L exact). Fractional uncertainty in g?',
      s: ['T is squared: δg/g = 2 × (0.02/2.00).'],
      a: '2 %'
    }
  ],
  traps: ['Adding absolute uncertainties for a product.', 'Forgetting the power when a quantity is squared.'],
  exam: [PL_EXAM]
});
X('phlab_linfit', {
  why: 'Fitting a line to data and judging it with residuals is the core skill of the course.',
  idea: [
    "Arrange the model as y = mx + b so the slope and intercept mean something physical: Hooke's law F = kx gives slope k; hanging masses (mg = kx) give slope k/g; a pendulum (T² = 4π²L/g) gives slope 4π²/g. Put the variable with the larger uncertainty on the y-axis.",
    'Always plot residuals, yᵢ − f(xᵢ). A good fit has residuals scattered randomly about zero, ideally with error bars that reach zero. A pattern means the model is wrong, even if R² is high.'
  ],
  keys: [
    ['Residual', 'rᵢ = yᵢ − f(xᵢ)'],
    ['Good fit', 'no pattern, error bars overlap zero'],
    ['Hooke', 'F vs x: slope k'],
    ['Masses', 'm vs x: slope k/g'],
    ['Pendulum', 'T² vs L: slope 4π²/g'],
    ['y-axis', 'the variable with larger uncertainty']
  ],
  ex: [{ q: 'T² vs L slope = 4.05 s²/m. g?', s: ['g = 4π²/slope.'], a: '9.75 m/s²' }],
  traps: ['Trusting R² over the residuals.', 'Reading the slope as k when you plotted mass, not force.'],
  exam: [PL_EXAM]
});
X('phlab_nonlin', {
  why: 'Experiment 5 linearizes power-law and exponential models and judges fits with χ².',
  idea: [
    "For y = Ae<sup>bx</sup>, plot ln y against x (semi-log): slope b, intercept ln A. For y = Axⁿ, plot ln y against ln x (log-log): slope n, intercept ln A. A damped oscillation's amplitude decays exponentially, so ln(amplitude) against time is a straight line.",
    'χ² = Σ[(yᵢ − f(xᵢ))/δyᵢ]² weights each residual by its uncertainty, so precise points count more. A reduced χ² near 1 means the residuals match the uncertainties; much larger means a poor model or underestimated uncertainties; much smaller suggests overestimated uncertainties.'
  ],
  keys: [
    ['Exponential', 'ln y vs x: slope b, intercept ln A'],
    ['Power law', 'ln y vs ln x: slope n, intercept ln A'],
    ['Back-transform', 'A = e<sup>intercept</sup>'],
    ['χ²', 'Σ[(yᵢ − f(xᵢ))/δyᵢ]²'],
    ['Reduced χ² ≈ 1', 'good fit']
  ],
  ex: [
    {
      q: 'ln y vs ln x is linear with slope 1.50 and intercept 0.693. Model?',
      s: ['n = 1.50; A = e<sup>0.693</sup> = 2.00.'],
      a: 'y = 2.00 x<sup>1.5</sup>'
    }
  ],
  traps: ['Using a semi-log plot for a power law.', 'Forgetting to exponentiate the intercept.'],
  exam: ['Log rules and basic derivatives are on the formula sheet.', PL_EXAM]
});
X('phlab_expts', {
  why: 'About 10 exam questions come from each experiment, focused on reasoning, not equipment details.',
  idea: [
    "Pendulum: T = 2π√(L/g) at small angles, independent of mass and (small) amplitude. Timing many swings and dividing cuts the reaction-time uncertainty. Hooke's law: F = kx inside the elastic range; residuals show where it fails. Free fall: velocity and acceleration come from finite differences of position data.",
    'Testing models: with gravity only, the acceleration is g both up and down. With air drag, it is larger than g while rising (gravity and drag both down) and smaller than g while falling (drag up), so comparing the two halves of the motion tells the models apart.'
  ],
  keys: [
    ['Pendulum', 'T = 2π√(L/g)'],
    ['Reduce δT', 'time many periods'],
    ['Hooke', 'F = kx, elastic range only'],
    ['Velocity from data', 'Δx/Δt'],
    ['Drag, rising', '|a| &gt; g'],
    ['Drag, falling', '|a| &lt; g']
  ],
  ex: [
    {
      q: "A ball's measured acceleration is 10.3 m/s² going up and 9.4 m/s² coming down. Which model fits?",
      s: ['Gravity only predicts 9.81 both ways.', 'Up larger and down smaller than g is the drag signature.'],
      a: 'Gravity + air drag'
    }
  ],
  traps: ['Thinking a heavier bob changes the period.', 'Expecting drag to act downward while the ball falls.'],
  exam: [
    'You will not be tested on PASCO sensors or software, or Excel formulas, but you must be able to do every calculation Excel did for you.',
    PL_EXAM
  ]
});
