// ================= MARGIN — app layer =================
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fixM = h =>
  String(h)
    .split(/(<svg[\s\S]*?<\/svg>)/)
    .map((p, i) => (i % 2 ? p : p.replace(/(^|[\s(\[,=+:;>·×/])-(?=\d)/g, '$1−')))
    .join('');
const REG = {},
  CREG = {},
  WREG = {};
const CODE = { m135: '135', m137: '137', chem: '120', phys: '121', chlab: '120L', phlab: '121L' };
for (const c of COURSES) {
  CREG[c.id] = c;
  c.worlds.forEach((w, wi) => {
    w.key = c.id + '_' + w.id;
    w.course = c;
    w.i = wi;
    const sp = w.name.split(' · ');
    w.chap = sp.length > 1 ? sp[0] : '';
    w.title = sp.length > 1 ? sp.slice(1).join(' · ') : w.name;
    WREG[w.key] = w;
    for (const n of w.nodes) {
      n.key = c.id + '_' + n.id;
      n.course = c;
      n.world = w;
      REG[n.key] = n;
    }
  });
}
const allNodes = cid => CREG[cid].worlds.flatMap(w => w.nodes);
const MARKS = {
  m137_epsd: 'δ',
  m135_thm: '∴',
  chem_empf: 'CₓHᵧ',
  chem_soln: 'cV',
  phys_roll: 'ωR',
  phys_angmom: 'L⃗',
  phys_equil: 'Στ',
  chlab_safety: '🥽',
  chlab_glass: 'TD',
  chlab_sig: 's.f.',
  chlab_tech: 'Δm',
  chlab_cuseq: 'Cu',
  chlab_cucalc: '%',
  chlab_titcalc: 'cV',
  chlab_titth: 'H⁺',
  chlab_chrcalc: 'Cu²⁺',
  chlab_chrth: 'H⁺',
  chlab_accalc: '%',
  chlab_acpur: 'm.p.',
  chlab_emcalc: '1/λ',
  chlab_emth: 'hν',
  phlab_unc: '±',
  phlab_stats: 'σ',
  phlab_tprime: 't′',
  phlab_prop: 'δ',
  phlab_linfit: 'y=mx',
  phlab_nonlin: 'ln',
  phlab_expts: 'T²',
  m135_neg: '¬',
  m135_truth: 'T F',
  m135_impl: '⇒',
  m135_div: 'a|b',
  m135_quant: '∀∃',
  m135_method: '∴',
  m135_err: '≠',
  m135_rec: 'Σ',
  m135_ind: 'n+1',
  m135_setops: '∪',
  m135_setlogic: '⊆',
  m135_divalg: 'q, r',
  m135_gcd: 'gcd',
  m135_eea: 'ax+by',
  m135_gcdprops: 'd | c',
  m135_ufc: 'p<sup>e</sup>',
  m135_lde: 'x, y',
  m135_cong: '≡',
  m135_prooflab: '∎',
  m135_split: 'm₁m₂',
  chem_bond: 'BE',
  m135_lct: 'ax≡c',
  m135_warm: '[a]',
  m135_inv: 'a<sup>−1</sup>',
  m135_mat: '[a][x]',
  m135_sys: '{ }',
  m135_flt: 'a<sup>p−1</sup>',
  m135_poly: 'x<sup>p</sup>',
  m135_trap: '?',
  m135_crt2: 'CRT',
  m135_crt3: 'm<sub>i</sub>',
  m135_crtd: 'bx+k',
  m135_rsa: 'RSA',
  m135_rsac: 'e, d',
  m135_cstd: 'a+bi',
  m135_cpolar: 're<sup>iθ</sup>',
  m135_dm: 'z<sup>n</sup>',
  m135_roots: 'ⁿ√z',
  m135_cpoly: 'z̄',
  m137_abs: '|x|',
  m137_tri: '≤',
  m137_rec: 'a<sub>n+1</sub>',
  m137_seqlim: 'lim',
  m137_epsN: 'ε',
  m137_sup: 'sup',
  m137_geo: 'Σr<sup>n</sup>',
  m137_series: 'Σa<sub>n</sub>',
  m137_limalg: '0/0',
  m137_limtrig: 'sin θ',
  m137_liminf: '∞',
  m137_onesided: 'a<sup>+</sup>',
  m137_seqchar: 'x<sub>n</sub>',
  m137_contk: 'k',
  m137_disc: 'f(a)',
  m137_ivt: 'IVT',
  m137_bisect: '½',
  m137_evt: 'max',
  m137_defn: 'f′',
  m137_rules: '(fg)′',
  m137_trig: 'tan′',
  m137_ift: 'f<sup>−1</sup>',
  m137_implicit: 'dy/dx',
  m137_lin: 'L(x)',
  m137_linerr: 'M/2',
  m137_newton: 'x<sub>n</sub>',
  m137_related: 'd/dt',
  m137_crit: 'f″',
  m137_absext: '[a,b]',
  m137_mvtc: 'c',
  m137_mvtb: 'MVT',
  m137_lhop: 'L′H',
  m137_taylor: 'T<sub>n</sub>',
  m137_rem: 'R<sub>n</sub>',
  m137_bigO: 'O',
  chem_mole: 'mol',
  chem_balance: '⇌',
  chem_limiting: 'LR',
  chem_precip: '↓',
  chem_green: 'AE',
  chem_light: 'hν',
  chem_bohr: 'ΔE',
  chem_debroglie: 'λ',
  chem_qn: 'n, ℓ',
  chem_nodes: 'ψ',
  chem_config: '1s²',
  chem_trend: 'Z<sub>eff</sub>',
  chem_vsepr: 'AX₄',
  chem_formal: '±',
  chem_hybrid: 'sp³',
  chem_mo: 'σ*',
  chem_vbmo: 'π',
  chem_gas: 'PV',
  chem_kmt: 'u<sub>rms</sub>',
  chem_imf: 'δ±',
  phys_vec: 'A<sub>x</sub>',
  phys_units: 'SI',
  phys_kin: 'v₀',
  phys_graph: 'x(t)',
  phys_proj: 'θ',
  phys_rel: 'v<sub>AB</sub>',
  phys_circ: 'v²/r',
  phys_incline: 'μ',
  phys_atwood: 'T',
  phys_newton: 'ΣF',
  phys_bank: 'tan θ',
  phys_work: 'W',
  phys_energy: 'K+U',
  phys_mom: 'p',
  phys_rot: 'τ',
  phys_rotb: 'I',
  phys_lab: 'δ'
};
const markOf = k => MARKS[k] || REG[k].name.slice(0, 2);
const markCls = m => {
  const t = m.replace(/<[^>]+>/g, '');
  return t.length >= 5 ? 'xs' : t.length >= 4 ? 'sm' : '';
};
const markEl = (k, stripe = true) =>
  `<span class="mark ${markCls(markOf(k))}" aria-hidden="true">${stripe ? '<span class="stripe"></span>' : ''}<span class="mg">${markOf(k)}</span></span>`;

// ---- icons ----
const I = {
  today:
    '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  courses:
    '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H19v14H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H19v-3"/><path d="M8 8h7"/>',
  stats: '<path d="M4 20h16"/><path d="M7 16v-5M12 16V7M17 16v-8"/>',
  library:
    '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
  flame:
    '<path d="M12 21c3.9 0 7-2.8 7-6.6 0-3.1-2-5.3-3.6-7.1-.4 1.9-1.4 3-2.7 3.4.4-3-1-5.9-3.4-7.7.1 3.1-1.6 5-3.2 6.9C4.8 11.4 5 12.6 5 14.4 5 18.2 8.1 21 12 21z"/>',
  gem: '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16 3-16"/>',
  check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  review: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.7 7 9 4-1.3 7-4.5 7-9V6z"/>',
  skip: '<path d="M5 6l8 6-8 6zM15 6v12"/>',
  half: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/>',
  hint: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  focus:
    '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="12" r="2.5"/>',
  trophy:
    '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 21h6M10 17h4"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2"/>',
  book: '<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  ask: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5z"/><path d="M9.5 8.2a2.5 2.5 0 1 1 3.2 2.4c-.5.2-.7.6-.7 1.1M12 13.6v.1"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>',
  clip: '<path d="M20 11.5l-8.1 8.1a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:
    '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  seal: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  speak: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
  cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>'
};
const ic = (n, s = 18, sw = 1.6) =>
  `<svg class="ico" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const BRAND = `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" fill="var(--ink)"/><path d="M8 6.5v11M8 6.5h7" stroke="var(--bg)" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M11.5 10.5h4.5M11.5 14h3" stroke="var(--gold)" stroke-width="1.8" stroke-linecap="round"/></svg>`;

// ---- collectibles ----
const RAR = {
  C: { n: 'Common', d: 5 },
  R: { n: 'Rare', d: 10 },
  E: { n: 'Epic', d: 25 },
  L: { n: 'Legendary', d: 60 }
};
const INKS = [
  { id: 'graphite', n: 'Graphite', r: 'C', c: 'var(--ink)' },
  { id: 'ochre', n: 'Ochre', r: 'C', c: '#B8850F' },
  { id: 'spruce', n: 'Spruce', r: 'R', c: '#2F6B55' },
  { id: 'cobalt', n: 'Cobalt', r: 'R', c: '#2F55B7' },
  { id: 'vermilion', n: 'Vermilion', r: 'E', c: '#C4442B' },
  { id: 'plum', n: 'Plum', r: 'E', c: '#7A3E78' },
  { id: 'gilt', n: 'Gilt', r: 'L', c: 'url(#gilt)' },
  { id: 'spectrum', n: 'Spectrum', r: 'L', c: 'url(#spec)' }
];
const APPEAR = [
  { id: 'night', n: 'Night Shift', r: 'C', lv: 0, bg: '#0E131D', fg: '#EEF1F6' },
  { id: 'paper', n: 'Paper', r: 'C', lv: 3, bg: '#F5F5F2', fg: '#16171A' },
  { id: 'fog', n: 'Fog', r: 'R', lv: 6, bg: '#ECEEF0', fg: '#1B2026' },
  { id: 'graphite', n: 'Graphite', r: 'R', lv: 9, bg: '#111214', fg: '#ECECE8' },
  { id: 'chalk', n: 'Chalk', r: 'E', lv: 13, bg: '#FFFFFF', fg: '#000000' },
  { id: 'midnight', n: 'Midnight', r: 'L', lv: 17, bg: '#0D1117', fg: '#E6EAF0' },
  { id: 'blueprint', n: 'Blueprint', r: 'L', lv: 25, bg: '#0E2A47', fg: '#EAF2FC' }
];
const DARK_THEMES = ['night', 'graphite', 'midnight', 'blueprint'];
const CARDS = [
  [
    'euclid',
    'Euclid',
    'Ec',
    'C',
    'm135',
    'c. 300 BCE',
    'His Elements described the method we now call the Euclidean Algorithm.'
  ],
  [
    'sunzi',
    'Sun Zi',
    'Sz',
    'R',
    'm135',
    '3rd–5th c.',
    'A Chinese text attributed to him poses the remainder puzzle behind the Chinese Remainder Theorem.'
  ],
  [
    'fermat',
    'Pierre de Fermat',
    'Fm',
    'R',
    'm135',
    '1640',
    'A lawyer by day. His little theorem powers fast modular exponents and RSA.'
  ],
  [
    'euler',
    'Leonhard Euler',
    'Eu',
    'E',
    'm135',
    '1707',
    "Generalized Fermat's Little Theorem and popularized the notation f(x), e and i."
  ],
  [
    'gauss',
    'Carl Friedrich Gauss',
    'Ga',
    'E',
    'm135',
    '1801',
    'Introduced the ≡ symbol for congruences in his Disquisitiones Arithmeticae.'
  ],
  [
    'noether',
    'Emmy Noether',
    'No',
    'L',
    'm135',
    '1882',
    'A founder of modern abstract algebra; Einstein praised her as a mathematical genius.'
  ],
  [
    'hypatia',
    'Hypatia',
    'Hy',
    'R',
    'm135',
    'c. 400',
    'One of the earliest recorded women mathematicians, teaching in Alexandria.'
  ],
  [
    'khwarizmi',
    'al-Khwarizmi',
    'Kw',
    'R',
    'm135',
    'c. 820',
    'His name gave us the word "algorithm"; his book\'s title gave us "algebra".'
  ],
  [
    'ramanujan',
    'Srinivasa Ramanujan',
    'Rm',
    'L',
    'm137',
    '1887',
    'Largely self-taught, he produced thousands of results on series and partitions.'
  ],
  [
    'newton',
    'Isaac Newton',
    'Nw',
    'E',
    'phys',
    '1687',
    'Co-invented calculus and wrote the three laws behind every free-body diagram.'
  ],
  [
    'leibniz',
    'Gottfried Leibniz',
    'Lb',
    'E',
    'm137',
    '1684',
    'Invented calculus independently and gave us the dy/dx and ∫ notation.'
  ],
  [
    'cauchy',
    'Augustin-Louis Cauchy',
    'Cy',
    'R',
    'm137',
    '1821',
    'Pushed calculus onto rigorous foundations built on limits.'
  ],
  ['bolzano', 'Bernard Bolzano', 'Bz', 'C', 'm137', '1817', 'Proved a version of the Intermediate Value Theorem.'],
  [
    'lhopital',
    "Guillaume de l'Hôpital",
    'Lh',
    'C',
    'm137',
    '1696',
    'His textbook published the rule named after him, discovered by Johann Bernoulli.'
  ],
  ['taylor', 'Brook Taylor', 'Ty', 'C', 'm137', '1715', 'Introduced the series that bear his name.'],
  [
    'riemann',
    'Bernhard Riemann',
    'Ri',
    'L',
    'm137',
    '1859',
    'Made integration rigorous; his hypothesis about the primes is still unsolved.'
  ],
  [
    'galileo',
    'Galileo Galilei',
    'Gl',
    'R',
    'phys',
    '1638',
    'Showed that, without air resistance, falling objects accelerate equally.'
  ],
  ['kepler', 'Johannes Kepler', 'Kp', 'R', 'phys', '1609', 'Discovered that planets travel in ellipses.'],
  [
    'chatelet',
    'Émilie du Châtelet',
    'Ct',
    'E',
    'phys',
    '1749',
    "Translated Newton's Principia into French and argued energy depends on v²."
  ],
  ['planck', 'Max Planck', 'Pl', 'E', 'chem', '1900', 'Proposed E = hν, starting quantum theory.'],
  ['bohr', 'Niels Bohr', 'Bh', 'R', 'chem', '1913', 'His model of hydrogen explained its line spectrum.'],
  ['debroglie', 'Louis de Broglie', 'dB', 'R', 'chem', '1924', 'Proposed that matter has a wavelength λ = h/mv.'],
  [
    'schrodinger',
    'Erwin Schrödinger',
    'Sr',
    'E',
    'chem',
    '1926',
    'His wave equation produces the orbitals of Module 2.'
  ],
  ['curie', 'Marie Curie', 'Cu', 'L', 'chem', '1911', 'First person to win Nobel Prizes in two sciences.'],
  [
    'mendeleev',
    'Dmitri Mendeleev',
    'Md',
    'R',
    'chem',
    '1869',
    'Arranged the periodic table and left gaps for undiscovered elements.'
  ],
  [
    'pauling',
    'Linus Pauling',
    'Pa',
    'E',
    'chem',
    '1932',
    'Created the electronegativity scale and explained hybridization.'
  ],
  [
    'lewis',
    'Gilbert N. Lewis',
    'Lw',
    'C',
    'chem',
    '1916',
    'Introduced the shared electron-pair bond and dot structures.'
  ],
  [
    'dalton',
    'John Dalton',
    'Dl',
    'C',
    'chem',
    '1808',
    'Revived atomic theory and described the law of partial pressures.'
  ],
  [
    'avogadro',
    'Amedeo Avogadro',
    'Av',
    'C',
    'chem',
    '1811',
    'Proposed that equal gas volumes hold equal numbers of molecules.'
  ],
  ['boyle', 'Robert Boyle', 'By', 'C', 'chem', '1662', "Found that at fixed temperature a gas's P·V stays constant."]
].map(([id, n, sym, r, c, yr, f], i) => ({ id, n, sym, r, c, yr, f, no: i + 1 }));
const STAGES = [
  [1, 'First form'],
  [5, 'Second form'],
  [10, 'Third form'],
  [15, 'Fourth form'],
  [22, 'Final form']
];
const stageOf = lv => {
  let s = 0;
  STAGES.forEach(([l], i) => {
    if (lv >= l) s = i;
  });
  return s;
};
const QUESTS = {
  xp: { t: 'Earn 100 XP', goal: 100, get: d => d.xp },
  rounds: { t: 'Finish 3 rounds', goal: 3, get: d => d.rounds },
  combo: { t: 'Answer 6 in a row correctly', goal: 6, get: d => d.maxCombo },
  perfect: { t: 'Finish a round without a mistake', goal: 1, get: d => d.perfect },
  review: { t: 'Complete a review session', goal: 1, get: d => d.review },
  blitz: { t: 'Score 8 or more in a sprint', goal: 8, get: d => d.blitzBest },
  lesson: { t: 'Read 2 lessons', goal: 2, get: d => d.lesson },
  boss: { t: 'Pass a chapter test', goal: 1, get: d => d.boss },
  chest: { t: 'Open 3 rewards', goal: 3, get: d => d.chests },
  m135: { t: 'Answer 8 MATH 135 questions correctly', goal: 8, get: d => d.c.m135 || 0 },
  m137: { t: 'Answer 8 MATH 137 questions correctly', goal: 8, get: d => d.c.m137 || 0 },
  chem: { t: 'Answer 8 CHEM 120 questions correctly', goal: 8, get: d => d.c.chem || 0 },
  phys: { t: 'Answer 8 PHYS 121 questions correctly', goal: 8, get: d => d.c.phys || 0 },
  fix: { t: 'Correct 3 past mistakes', goal: 3, get: d => d.fixed },
  hard: { t: 'Type 5 correct answers', goal: 5, get: d => d.hard }
};
const ACH = [
  { id: 'first', m: '1', n: 'First answer', d: 'Answer a question correctly', f: () => S.stats.cor >= 1 },
  { id: 'c5', m: '5', n: 'In rhythm', d: '5 correct in a row', f: () => S.stats.bestCombo >= 5 },
  { id: 'c10', m: '10', n: 'Locked in', d: '10 correct in a row', f: () => S.stats.bestCombo >= 10 },
  { id: 'c20', m: '20', n: 'Unbroken', d: '20 correct in a row', f: () => S.stats.bestCombo >= 20 },
  { id: 'perfect', m: '6/6', n: 'Clean sheet', d: 'Finish a round without a mistake', f: () => S.stats.perfects >= 1 },
  { id: 'boss', m: 'Ch', n: 'Chapter test', d: 'Pass any chapter test', f: () => S.stats.bossWins >= 1 },
  {
    id: 'final',
    m: 'Ex',
    n: 'Course exam',
    d: 'Pass a course exam',
    f: () => Object.values(S.finals).some(x => x > 0)
  },
  {
    id: 'poly',
    m: '4',
    n: 'Breadth',
    d: 'Earn progress in all four courses',
    f: () => COURSES.every(c => allNodes(c.id).some(n => (S.stars[n.key] || 0) > 0))
  },
  {
    id: 'blitz10',
    m: '10',
    n: 'Quick study',
    d: 'Score 10 in a sprint',
    f: () => Object.values(S.blitz).some(b => b.best >= 10)
  },
  {
    id: 'blitz20',
    m: '20',
    n: 'Fluent',
    d: 'Score 20 in a sprint',
    f: () => Object.values(S.blitz).some(b => b.best >= 20)
  },
  { id: 'review5', m: 'R5', n: 'Spaced out', d: 'Complete 5 review sessions', f: () => S.stats.reviews >= 5 },
  { id: 'lesson10', m: 'L10', n: 'Reader', d: 'Read 10 lessons', f: () => S.stats.lessons >= 10 },
  { id: 's3', m: '3d', n: 'Three days', d: 'Study 3 days in a row', f: () => S.streak >= 3 },
  { id: 's7', m: '7d', n: 'A full week', d: 'Study 7 days in a row', f: () => S.streak >= 7 },
  { id: 'hard', m: 'Aa', n: 'No options', d: 'Type 20 correct answers', f: () => S.stats.hardCor >= 20 },
  { id: 'crit', m: '×2', n: 'Fortunate', d: 'Receive 10 bonus multipliers', f: () => S.stats.crits >= 10 },
  { id: 'fix', m: '↺', n: 'Second chances', d: 'Correct 10 past mistakes', f: () => S.stats.fixed >= 10 },
  { id: 'evo', m: 'II', n: 'Second form', d: 'Reach level 5', f: () => stageOf(lvlInfo(S.xp).n) >= 1 },
  { id: 'evo3', m: 'IV', n: 'Fourth form', d: 'Reach level 15', f: () => stageOf(lvlInfo(S.xp).n) >= 3 },
  { id: 'coll10', m: '10', n: 'Collector', d: 'Own 10 collectibles', f: () => collCount() >= 10 },
  { id: 'coll30', m: '30', n: 'Curator', d: 'Own 30 collectibles', f: () => collCount() >= 30 },
  {
    id: 'leg',
    m: 'L',
    n: 'Rare find',
    d: 'Find a Legendary item',
    f: () => [...CARDS, ...INKS].some(x => x.r === 'L' && owns(x.id))
  },
  { id: 'q100', m: '100', n: 'Hundred', d: 'Answer 100 questions', f: () => S.stats.ans >= 100 },
  { id: 'q500', m: '500', n: 'Five hundred', d: 'Answer 500 questions', f: () => S.stats.ans >= 500 },
  {
    id: 'master',
    m: '90',
    n: 'Mastery',
    d: 'Reach 90% mastery on 10 topics',
    f: () => Object.keys(S.srs).filter(k => mastery(k) >= 90).length >= 10
  }
];
function passReward(lv) {
  const theme = APPEAR.find(a => a.lv === lv);
  if (theme) return { t: 'theme', id: theme.id };
  if (lv % 10 === 0) return { t: 'skin' };
  if (lv % 5 === 0) return { t: 'chest', r: 'E' };
  if (lv % 3 === 0) return { t: 'chest', r: 'R' };
  if (lv % 2 === 0) return { t: 'gems', n: 15 };
  return { t: 'pup', k: ['fifty', 'shield', 'skip'][lv % 3] };
}
const rewardText = r =>
  r.t === 'theme'
    ? `${APPEAR.find(a => a.id === r.id).n} theme`
    : r.t === 'skin'
    ? 'New ink'
    : r.t === 'chest'
      ? `${RAR[r.r].n} reward`
      : r.t === 'gems'
        ? `${r.n} gems`
        : { fifty: 'Remove-two assist', shield: 'Shield assist', skip: 'Skip assist' }[r.k];
const PASS_MAX = 40,
  SRS_INT = [0, 1, 2, 4, 7, 14, 30];

