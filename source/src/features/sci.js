// =====================================================================
// Science tools: periodic table, molar mass + stoichiometry, units and dimensional
// analysis, free-body diagrams, projectile simulator, triangle solver,
// molecular shapes (VSEPR), reaction energy diagrams.
// =====================================================================
// Z, symbol, name, standard atomic weight (string in [] = mass number of most stable isotope), Pauling EN, category
const PT_RAW = `1 H Hydrogen 1.008 2.20 n|2 He Helium 4.0026 - g|3 Li Lithium 6.94 0.98 a|4 Be Beryllium 9.0122 1.57 e|5 B Boron 10.81 2.04 m|6 C Carbon 12.011 2.55 n|7 N Nitrogen 14.007 3.04 n|8 O Oxygen 15.999 3.44 n|9 F Fluorine 18.998 3.98 h|10 Ne Neon 20.180 - g|11 Na Sodium 22.990 0.93 a|12 Mg Magnesium 24.305 1.31 e|13 Al Aluminium 26.982 1.61 p|14 Si Silicon 28.085 1.90 m|15 P Phosphorus 30.974 2.19 n|16 S Sulfur 32.06 2.58 n|17 Cl Chlorine 35.45 3.16 h|18 Ar Argon 39.948 - g|19 K Potassium 39.098 0.82 a|20 Ca Calcium 40.078 1.00 e|21 Sc Scandium 44.956 1.36 t|22 Ti Titanium 47.867 1.54 t|23 V Vanadium 50.942 1.63 t|24 Cr Chromium 51.996 1.66 t|25 Mn Manganese 54.938 1.55 t|26 Fe Iron 55.845 1.83 t|27 Co Cobalt 58.933 1.88 t|28 Ni Nickel 58.693 1.91 t|29 Cu Copper 63.546 1.90 t|30 Zn Zinc 65.38 1.65 t|31 Ga Gallium 69.723 1.81 p|32 Ge Germanium 72.630 2.01 m|33 As Arsenic 74.922 2.18 m|34 Se Selenium 78.971 2.55 n|35 Br Bromine 79.904 2.96 h|36 Kr Krypton 83.798 3.00 g|37 Rb Rubidium 85.468 0.82 a|38 Sr Strontium 87.62 0.95 e|39 Y Yttrium 88.906 1.22 t|40 Zr Zirconium 91.224 1.33 t|41 Nb Niobium 92.906 1.6 t|42 Mo Molybdenum 95.95 2.16 t|43 Tc Technetium [98] 1.9 t|44 Ru Ruthenium 101.07 2.2 t|45 Rh Rhodium 102.91 2.28 t|46 Pd Palladium 106.42 2.20 t|47 Ag Silver 107.87 1.93 t|48 Cd Cadmium 112.41 1.69 t|49 In Indium 114.82 1.78 p|50 Sn Tin 118.71 1.96 p|51 Sb Antimony 121.76 2.05 m|52 Te Tellurium 127.60 2.1 m|53 I Iodine 126.90 2.66 h|54 Xe Xenon 131.29 2.6 g|55 Cs Caesium 132.91 0.79 a|56 Ba Barium 137.33 0.89 e|57 La Lanthanum 138.91 1.10 l|58 Ce Cerium 140.12 1.12 l|59 Pr Praseodymium 140.91 1.13 l|60 Nd Neodymium 144.24 1.14 l|61 Pm Promethium [145] - l|62 Sm Samarium 150.36 1.17 l|63 Eu Europium 151.96 - l|64 Gd Gadolinium 157.25 1.20 l|65 Tb Terbium 158.93 - l|66 Dy Dysprosium 162.50 1.22 l|67 Ho Holmium 164.93 1.23 l|68 Er Erbium 167.26 1.24 l|69 Tm Thulium 168.93 1.25 l|70 Yb Ytterbium 173.05 - l|71 Lu Lutetium 174.97 1.27 l|72 Hf Hafnium 178.49 1.3 t|73 Ta Tantalum 180.95 1.5 t|74 W Tungsten 183.84 2.36 t|75 Re Rhenium 186.21 1.9 t|76 Os Osmium 190.23 2.2 t|77 Ir Iridium 192.22 2.20 t|78 Pt Platinum 195.08 2.28 t|79 Au Gold 196.97 2.54 t|80 Hg Mercury 200.59 2.00 t|81 Tl Thallium 204.38 1.62 p|82 Pb Lead 207.2 2.33 p|83 Bi Bismuth 208.98 2.02 p|84 Po Polonium [209] 2.0 p|85 At Astatine [210] 2.2 h|86 Rn Radon [222] 2.2 g|87 Fr Francium [223] 0.7 a|88 Ra Radium [226] 0.9 e|89 Ac Actinium [227] 1.1 c|90 Th Thorium 232.04 1.3 c|91 Pa Protactinium 231.04 1.5 c|92 U Uranium 238.03 1.38 c|93 Np Neptunium [237] 1.36 c|94 Pu Plutonium [244] 1.28 c|95 Am Americium [243] 1.13 c|96 Cm Curium [247] 1.28 c|97 Bk Berkelium [247] 1.3 c|98 Cf Californium [251] 1.3 c|99 Es Einsteinium [252] 1.3 c|100 Fm Fermium [257] 1.3 c|101 Md Mendelevium [258] 1.3 c|102 No Nobelium [259] 1.3 c|103 Lr Lawrencium [266] - c|104 Rf Rutherfordium [267] - t|105 Db Dubnium [268] - t|106 Sg Seaborgium [269] - t|107 Bh Bohrium [270] - t|108 Hs Hassium [269] - t|109 Mt Meitnerium [278] - t|110 Ds Darmstadtium [281] - t|111 Rg Roentgenium [282] - t|112 Cn Copernicium [285] - t|113 Nh Nihonium [286] - p|114 Fl Flerovium [289] - p|115 Mc Moscovium [290] - p|116 Lv Livermorium [293] - p|117 Ts Tennessine [294] - h|118 Og Oganesson [294] - g`;
const PT = PT_RAW.split('|').map(r => {
  const [z, s, n, m, en, c] = r.split(' ');
  const rad = m[0] === '[';
  return { z: +z, s, n, m: rad ? +m.slice(1, -1) : +m, rad, en: en === '-' ? null : +en, c };
});
const PTS = Object.fromEntries(PT.map(e => [e.s, e]));
const PT_CAT = {
  a: 'Alkali metal',
  e: 'Alkaline earth metal',
  t: 'Transition metal',
  p: 'Post-transition metal',
  m: 'Metalloid',
  n: 'Nonmetal',
  h: 'Halogen',
  g: 'Noble gas',
  l: 'Lanthanide',
  c: 'Actinide'
};
function ptPos(z) {
  if (z === 1) return [1, 1];
  if (z === 2) return [1, 18];
  const P = [
    [3, 10, 2],
    [11, 18, 3],
    [19, 36, 4],
    [37, 54, 5],
    [55, 86, 6],
    [87, 118, 7]
  ];
  for (const [a, b, p] of P)
    if (z >= a && z <= b) {
      const i = z - a;
      if (p <= 3) return [p, i < 2 ? i + 1 : i + 11];
      if (p <= 5) return [p, i + 1];
      if (i < 2) return [p, i + 1];
      if (i < 17) return [p + 3, i + 1];
      return [p, i - 14 + 1];
    }
}
// electron configuration (Madelung order, with the common exceptions)
const PT_ORB = [
  '1s',
  '2s',
  '2p',
  '3s',
  '3p',
  '4s',
  '3d',
  '4p',
  '5s',
  '4d',
  '5p',
  '6s',
  '4f',
  '5d',
  '6p',
  '7s',
  '5f',
  '6d',
  '7p'
];
const PT_EXC = {
  24: '[Ar] 3d⁵ 4s¹',
  29: '[Ar] 3d¹⁰ 4s¹',
  41: '[Kr] 4d⁴ 5s¹',
  42: '[Kr] 4d⁵ 5s¹',
  44: '[Kr] 4d⁷ 5s¹',
  45: '[Kr] 4d⁸ 5s¹',
  46: '[Kr] 4d¹⁰',
  47: '[Kr] 4d¹⁰ 5s¹',
  57: '[Xe] 5d¹ 6s²',
  58: '[Xe] 4f¹ 5d¹ 6s²',
  64: '[Xe] 4f⁷ 5d¹ 6s²',
  78: '[Xe] 4f¹⁴ 5d⁹ 6s¹',
  79: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹',
  89: '[Rn] 6d¹ 7s²',
  90: '[Rn] 6d² 7s²',
  91: '[Rn] 5f² 6d¹ 7s²',
  92: '[Rn] 5f³ 6d¹ 7s²',
  93: '[Rn] 5f⁴ 6d¹ 7s²',
  96: '[Rn] 5f⁷ 6d¹ 7s²',
  103: '[Rn] 5f¹⁴ 7s² 7p¹'
};
const supN = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
function ptConfig(z) {
  if (PT_EXC[z]) return PT_EXC[z];
  if (z > 103) return null;
  const cores = [
    [86, 'Rn'],
    [54, 'Xe'],
    [36, 'Kr'],
    [18, 'Ar'],
    [10, 'Ne'],
    [2, 'He']
  ];
  const core = cores.find(c => c[0] < z);
  let left = z,
    out = [];
  for (const o of PT_ORB) {
    const cap = { s: 2, p: 6, d: 10, f: 14 }[o[1]];
    const k = Math.min(cap, left);
    if (k > 0) out.push([o, k]);
    left -= k;
    if (!left) break;
  }
  if (core) {
    let skip = core[0];
    const kept = [];
    for (const [o, k] of out) {
      if (skip >= k) {
        skip -= k;
        continue;
      }
      kept.push([o, k - skip]);
      skip = 0;
    }
    out = kept;
  }
  out.sort((a, b) => +a[0][0] - +b[0][0] || 'spdf'.indexOf(a[0][1]) - 'spdf'.indexOf(b[0][1]));
  return (core ? `[${core[1]}] ` : '') + out.map(([o, k]) => o + supN(k)).join(' ');
}
function ptValence(e) {
  const [p, g] = ptPos(e.z);
  if (e.z === 2) return 2;
  if (e.c === 'l' || e.c === 'c' || e.c === 't') return null;
  return g <= 2 ? g : g - 10;
}

let PTSEL = null;
function ptModal(sel) {
  PTSEL = sel || PTSEL || 'C';
  const cells = PT.map(e => {
    const [r, c] = ptPos(e.z);
    return `<button class="pt-c ptk-${e.c}${e.s === PTSEL ? ' on' : ''}" style="grid-row:${r};grid-column:${c}" data-act="ptsel" data-id="${e.s}" aria-label="${e.n}"><small>${e.z}</small><b>${e.s}</b></button>`;
  }).join('');
  modal(
    `<div class="box-h"><span class="mark">${ic('flask', 18)}</span><div><div class="t-label">CHEM 120 tools</div><h2 class="t-title">Periodic table</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <div id="ptinfo">${ptInfo(PTS[PTSEL])}</div>
 <div class="pt-wrap"><div class="pt-grid">${cells}<span class="pt-gap" style="grid-row:6;grid-column:3">57–71</span><span class="pt-gap" style="grid-row:7;grid-column:3">89–103</span></div></div>
 <div class="pt-leg">${Object.entries(PT_CAT)
   .map(([k, v]) => `<span><i class="ptk-${k}"></i>${v}</span>`)
   .join('')}</div>
 <div class="sec"><div class="sec-h"><h2 class="t-sec">Molar mass</h2></div><form id="mmform" class="keyrow"><input id="mmin" class="textin" placeholder="Ca(NO3)2 or CuSO4·5H2O" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Formula"><button class="btn btn-primary" type="submit">Calculate</button></form><div id="mmout" aria-live="polite"></div></div>`,
    true
  );
}
function ptInfo(e) {
  if (!e) return '';
  const [p, g] = ptPos(e.z);
  const cfg = ptConfig(e.z),
    val = ptValence(e);
  return `<div class="pt-info ptk-${e.c}"><div class="pt-big"><small>${e.z}</small><b>${e.s}</b></div><div class="pt-kv"><div class="t">${e.n}</div><div class="s">${PT_CAT[e.c]}. Period ${p}${e.c === 'l' || e.c === 'c' ? '' : `, group ${g}`}</div>
 <dl><dt>Molar mass</dt><dd class="num">${e.rad ? `[${e.m}] (most stable isotope)` : e.m + ' g/mol'}</dd><dt>Electronegativity</dt><dd class="num">${e.en ?? 'not defined'}</dd>${cfg ? `<dt>Configuration</dt><dd>${cfg}</dd>` : ''}${val != null ? `<dt>Valence electrons</dt><dd class="num">${val}</dd>` : ''}</dl></div></div>`;
}
function molarMass(f) {
  const P = chemParse(f);
  let tot = 0;
  const rows = [];
  for (const [s, n] of Object.entries(P.el)) {
    const e = PTS[s];
    if (!e) throw new Error(`Unknown element ${s}`);
    if (e.rad) throw new Error(`${e.n} has no standard atomic weight`);
    tot += e.m * n;
    rows.push([s, n, e.m, e.m * n]);
  }
  return { tot, rows };
}
function mmRun() {
  const v = ($('#mmin') || {}).value || '';
  const o = $('#mmout');
  try {
    const r = molarMass(v.trim());
    o.innerHTML = `<p class="beq num">${fmtFormula(v.trim())} = ${r.tot.toFixed(3)} g/mol</p><table class="baltab"><tr><th>Element</th><th>Atoms</th><th>g/mol each</th><th>Total</th></tr>${r.rows.map(([s, n, m, t]) => `<tr><td>${s}</td><td class="num">${n}</td><td class="num">${m}</td><td class="num">${t.toFixed(3)}</td></tr>`).join('')}</table>`;
  } catch (e) {
    o.innerHTML = `<p class="xerr">${esc(e.message)}</p>`;
  }
}
const fmtFormula = s => esc(s).replace(/([A-Za-z\)\]])(\d+)/g, '$1<sub>$2</sub>');

// ---------- Stoichiometry on a balanced equation ----------
function stoichHtml(b) {
  return `<div class="sec"><div class="sec-h"><h2 class="t-sec">Amounts</h2></div><p class="t-sub" style="font-size:13px">Enter grams of one or more reactants. Margin finds the limiting reactant and the theoretical yield of every product.</p>
 <div class="stq">${b.sp
   .slice(0, b.L)
   .map(
     (s, j) =>
       `<label class="stq-r"><span>${fmtFormula(s)}</span><input class="textin num" inputmode="decimal" data-st="${j}" placeholder="g" aria-label="Grams of ${esc(s)}"></label>`
   )
   .join(
     ''
   )}</div><button class="btn btn-primary btn-sm" data-act="stoich" style="margin-top:8px">Calculate yields</button><div id="stout" aria-live="polite"></div></div>`;
}
function stoichRun() {
  const b = BAL_LAST;
  if (!b) return;
  const o = $('#stout');
  try {
    const M = b.sp.map(s => molarMass(s).tot);
    const given = [...document.querySelectorAll('[data-st]')]
      .map(i => ({ j: +i.dataset.st, g: parseFloat(i.value) }))
      .filter(x => isFinite(x.g) && x.g > 0);
    if (!given.length) throw new Error('Enter the mass of at least one reactant');
    const ext = given.map(x => ({ ...x, mol: x.g / M[x.j], xi: x.g / M[x.j] / b.co[x.j] }));
    const lim = ext.reduce((a, c) => (c.xi < a.xi ? c : a));
    const xi = lim.xi;
    o.innerHTML = `<p style="margin:12px 0 4px">${given.length > 1 ? `Limiting reactant: <b>${fmtFormula(b.sp[lim.j])}</b>. ` : ''}Reaction extent: ${xi.toPrecision(4)} mol.</p><table class="baltab"><tr><th>Species</th><th>g/mol</th><th>mol</th><th>grams</th></tr>${b.sp
      .map((s, j) => {
        const isR = j < b.L;
        const mol = b.co[j] * xi;
        const gv = ext.find(x => x.j === j);
        return `<tr><td>${fmtFormula(s)}${isR ? ' <small class="muted">used</small>' : ' <small class="muted">made</small>'}</td><td class="num">${M[j].toFixed(2)}</td><td class="num">${mol.toPrecision(4)}</td><td class="num">${(mol * M[j]).toPrecision(4)}${gv && gv.j !== lim.j ? ` <small class="muted">(${(gv.g - mol * M[j]).toPrecision(3)} g left over)</small>` : ''}</td></tr>`;
      })
      .join('')}</table>`;
  } catch (e) {
    o.innerHTML = `<p class="xerr">${esc(e.message)}</p>`;
  }
}

// ---------- Units and dimensional analysis ----------
// dims: [m, kg, s, A, K, mol]
const U = {};
const du = (names, f, d, off) => names.split(' ').forEach(n => (U[n] = { f, d, off: off || 0 }));
du('m', 1, [1, 0, 0, 0, 0, 0]);
du('g', 1e-3, [0, 1, 0, 0, 0, 0]);
du('s sec', 1, [0, 0, 1, 0, 0, 0]);
du('A', 1, [0, 0, 0, 1, 0, 0]);
du('K', 1, [0, 0, 0, 0, 1, 0]);
du('mol', 1, [0, 0, 0, 0, 0, 1]);
du('in inch', 0.0254, [1, 0, 0, 0, 0, 0]);
du('ft', 0.3048, [1, 0, 0, 0, 0, 0]);
du('yd', 0.9144, [1, 0, 0, 0, 0, 0]);
du('mi mile', 1609.344, [1, 0, 0, 0, 0, 0]);
du('Ang Å', 1e-10, [1, 0, 0, 0, 0, 0]);
du('t tonne', 1000, [0, 1, 0, 0, 0, 0]);
du('lb', 0.45359237, [0, 1, 0, 0, 0, 0]);
du('u amu Da', 1.6605390666e-27, [0, 1, 0, 0, 0, 0]);
du('min', 60, [0, 0, 1, 0, 0, 0]);
du('mph', 0.44704, [1, 0, -1, 0, 0, 0]);
du('knot kn', 0.514444, [1, 0, -1, 0, 0, 0]);
du('h hr', 3600, [0, 0, 1, 0, 0, 0]);
du('day d', 86400, [0, 0, 1, 0, 0, 0]);
du('yr', 31557600, [0, 0, 1, 0, 0, 0]);
du('L l', 1e-3, [3, 0, 0, 0, 0, 0]);
du('mL', 1e-6, [3, 0, 0, 0, 0, 0]);
du('N', 1, [1, 1, -2, 0, 0, 0]);
du('lbf', 4.4482216152605, [1, 1, -2, 0, 0, 0]);
du('J', 1, [2, 1, -2, 0, 0, 0]);
du('cal', 4.184, [2, 1, -2, 0, 0, 0]);
du('eV', 1.602176634e-19, [2, 1, -2, 0, 0, 0]);
du('Wh', 3600, [2, 1, -2, 0, 0, 0]);
du('W', 1, [2, 1, -3, 0, 0, 0]);
du('hp', 745.69987, [2, 1, -3, 0, 0, 0]);
du('Pa', 1, [-1, 1, -2, 0, 0, 0]);
du('atm', 101325, [-1, 1, -2, 0, 0, 0]);
du('bar', 1e5, [-1, 1, -2, 0, 0, 0]);
du('mmHg torr Torr', 133.322368, [-1, 1, -2, 0, 0, 0]);
du('psi', 6894.757293, [-1, 1, -2, 0, 0, 0]);
du('C', 1, [0, 0, 1, 1, 0, 0]);
du('V', 1, [2, 1, -3, -1, 0, 0]);
du('ohm Ω', 1, [2, 1, -3, -2, 0, 0]);
du('Hz', 1, [0, 0, -1, 0, 0, 0]);
du('rad', 1, [0, 0, 0, 0, 0, 0]);
du('deg °', Math.PI / 180, [0, 0, 0, 0, 0, 0]);
du('rev', 2 * Math.PI, [0, 0, 0, 0, 0, 0]);
du('rpm', (2 * Math.PI) / 60, [0, 0, -1, 0, 0, 0]);
du('M', 1000, [-3, 0, 0, 0, 0, 1]);
du('degC °C', 1, [0, 0, 0, 0, 1, 0], 273.15);
du('degF °F', 5 / 9, [0, 0, 0, 0, 1, 0], (459.67 * 5) / 9);
const UPRE = {
  T: 1e12,
  G: 1e9,
  M: 1e6,
  k: 1e3,
  h: 1e2,
  d: 1e-1,
  c: 1e-2,
  m: 1e-3,
  u: 1e-6,
  'µ': 1e-6,
  n: 1e-9,
  p: 1e-12
};
const UNAMED = [
  ['N', [1, 1, -2, 0, 0, 0]],
  ['J', [2, 1, -2, 0, 0, 0]],
  ['W', [2, 1, -3, 0, 0, 0]],
  ['Pa', [-1, 1, -2, 0, 0, 0]],
  ['C', [0, 0, 1, 1, 0, 0]],
  ['V', [2, 1, -3, -1, 0, 0]],
  ['Ω', [2, 1, -3, -2, 0, 0]],
  ['Hz', [0, 0, -1, 0, 0, 0]],
  ['M (mol/L)', [-3, 0, 0, 0, 0, 1]]
];
const UBASE = ['m', 'kg', 's', 'A', 'K', 'mol'];
function uLook(n) {
  if (U[n]) return U[n];
  if (n === 'kg') return { f: 1, d: U.g.d, off: 0 };
  for (const p of Object.keys(UPRE)) {
    if (n.startsWith(p) && U[n.slice(p.length)] && n.length > p.length) {
      const b = U[n.slice(p.length)];
      if (b.off) break;
      return { f: b.f * UPRE[p], d: b.d, off: 0 };
    }
  }
  return null;
}
function uParse(src) {
  const t = [];
  const re = /\s*(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|°[CF]|[A-Za-zµΩÅ°]+|\^|\*|\/|\(|\)|-|·)/gy;
  let m,
    i = 0;
  src = src.replace(/×/g, '*').replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3');
  while (i < src.length) {
    re.lastIndex = i;
    m = re.exec(src);
    if (!m) {
      if (/\s/.test(src.slice(i))) break;
      throw new Error(`Can’t read “${src[i]}”`);
    }
    t.push(m[1]);
    i = re.lastIndex;
  }
  let p = 0;
  const pk = () => t[p];
  const mul = (a, b, s = 1) => ({ v: s > 0 ? a.v * b.v : a.v / b.v, d: a.d.map((x, k) => x + s * b.d[k]), off: 0 });
  function expr() {
    let a = qty();
    for (;;) {
      const k = pk();
      if (k === '*' || k === '·') {
        p++;
        a = mul(a, qty());
      } else if (k === '/') {
        p++;
        a = mul(a, qty(), -1);
      } else break;
    }
    return a;
  }
  function qty() {
    let a = fac();
    while (pk() && !['*', '·', '/', ')', '^'].includes(pk())) a = mul(a, fac());
    return a;
  }
  function fac() {
    let a = atom();
    if (pk() === '^') {
      p++;
      let sg = 1;
      if (pk() === '-') {
        sg = -1;
        p++;
      }
      const e = sg * parseFloat(t[p++]);
      if (!isFinite(e)) throw new Error('Exponent must be a number');
      a = { v: Math.pow(a.v, e), d: a.d.map(x => x * e), off: 0 };
    }
    return a;
  }
  function atom() {
    const k = t[p++];
    if (k == null) throw new Error('Incomplete expression');
    if (k === '(') {
      const a = expr();
      if (t[p++] !== ')') throw new Error('A bracket isn’t closed');
      return a;
    }
    if (k === '-') {
      const a = atom();
      return { ...a, v: -a.v };
    }
    if (/^[\d.]/.test(k)) return { v: parseFloat(k), d: [0, 0, 0, 0, 0, 0], off: 0 };
    const u = uLook(k);
    if (!u) throw new Error(`Unknown unit “${k}”`);
    return { v: u.f, d: u.d.slice(), off: u.off, unit: k };
  }
  const r = expr();
  if (p < t.length) throw new Error(`Unexpected “${t[p]}”`);
  return { r, toks: t };
}
const dimStr = d => {
  const top = [],
    bot = [];
  [1, 0, 2, 3, 4, 5].forEach(k => {
    const x = d[k];
    if (!x) return;
    const s = UBASE[k] + (Math.abs(x) !== 1 ? supN(Math.abs(x)) : '');
    (x > 0 ? top : bot).push(s);
  });
  return (top.join('·') || '1') + (bot.length ? '/' + (bot.length > 1 ? '(' + bot.join('·') + ')' : bot[0]) : '');
};
function uConvert(q) {
  // "1 m in" with nothing after it is an unfinished conversion, not metres times inches.
  // "5 in" on its own (a number, then in) is still five inches.
  const mm = q.match(/^(.*\S)\s+(?:in|to|->|→)\s+(\S.*)$/);
  const dg =
    !mm && (q.match(/^(.*\S)\s*(->|→)$/) || q.match(/^(.*\S)\s+(to)$/) || q.match(/^(.*[^\d.\s])\s+(in)$/));
  if (dg)
    throw new Error(
      `Nothing after “${dg[2]}”: add the unit to convert to, like “72 km/h ${dg[2]} m/s”.` +
        (dg[2] === 'in' ? ` To multiply by inches, write “${dg[1]} * 1 in”.` : '')
    );
  const sp = mm ? [mm[1], mm[2]] : [q];
  // temperature special case: a single temperature value
  const tm = sp[0].match(/^\s*(-?\d+\.?\d*)\s*(°?[CFK]|degC|degF)\s*$/);
  if (tm && sp[1]) {
    const v = +tm[1],
      from = tm[2].replace('°', '').replace('deg', ''),
      to = sp[1].trim().replace('°', '').replace('deg', '');
    const K = from === 'C' ? v + 273.15 : from === 'F' ? ((v + 459.67) * 5) / 9 : v;
    const out = to === 'C' ? K - 273.15 : to === 'F' ? (K * 9) / 5 - 459.67 : to === 'K' ? K : NaN;
    if (isFinite(out))
      return {
        html: `${v} ${esc(tm[2])} = <b>${+out.toFixed(4)} ${to === 'K' ? 'K' : '°' + to}</b>`,
        note: K < 0 ? 'Below absolute zero: check your value.' : ''
      };
  }
  if (tm && !sp[1] && /^(°[CF]|deg[CF]|K)$/.test(tm[2])) {
    const v = +tm[1],
      from = tm[2].replace('°', '').replace('deg', '');
    const K = from === 'C' ? v + 273.15 : from === 'F' ? ((v + 459.67) * 5) / 9 : v;
    return {
      html: `${v} ${esc(tm[2])} = <b>${+K.toFixed(4)} K</b> = ${+(K - 273.15).toFixed(4)} °C = ${+((K * 9) / 5 - 459.67).toFixed(4)} °F`,
      note:
        K < 0
          ? 'Below absolute zero: check your value.'
          : 'A temperature reading. Inside a longer expression, °C and °F count as temperature differences (1 °C = 1 K).'
    };
  }
  const A = uParse(sp[0]).r;
  if (!isFinite(A.v)) throw new Error('The value isn’t a finite number (dividing by 0, or too large)');
  let html,
    note = '';
  const si = A.v,
    dimA = dimStr(A.d);
  const named = UNAMED.find(([, d]) => d.every((x, k) => x === A.d[k]));
  if (sp[1]) {
    const T = uParse(sp[1]).r;
    if (!A.d.every((x, k) => Math.abs(x - T.d[k]) < 1e-9))
      throw new Error(
        `Dimensions don’t match: the left is ${dimA}, “${sp[1].trim()}” is ${dimStr(T.d)}. You can’t convert between them.`
      );
    html = `${esc(sp[0])} = <b>${+(si / T.v).toPrecision(6)} ${esc(sp[1].trim())}</b>`;
  } else
    html = `= <b>${+si.toPrecision(6)} ${dimA === '1' ? '(no units)' : dimA}</b>${named ? ` = ${+si.toPrecision(6)} ${named[0]}` : ''}`;
  return {
    html,
    note: `Dimensions: ${dimA === '1' ? 'dimensionless' : dimA}${named ? ` (same as ${named[0]})` : ''}.`
  };
}
function unitsModal(prev) {
  modal(`<div class="box-h"><span class="mark">${ic('bolt', 18)}</span><div><div class="t-label">Tools</div><h2 class="t-title">Units and dimensions</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <p style="margin:0;color:var(--ink-2);line-height:1.5">Convert units, or multiply quantities and see what units come out. If the dimensions of the two sides don't match, Margin says so: that's how you catch a wrong formula.</p>
 <form id="uform" class="keyrow" style="margin-top:12px"><input id="uin" class="textin" value="${esc(prev || '')}" placeholder="72 km/h in m/s" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Quantity"><button class="btn btn-primary" type="submit">Go</button></form><div id="uout" aria-live="polite"></div>
 <div class="ws-ex" style="margin-top:12px">${['72 km/h in m/s', '2 kg * 9.81 m/s^2 in N', '1 atm in kPa', '0.5 mol / 250 mL in M', '25 °C in K', '0.5 * 3 kg * (4 m/s)^2 in J', '60 mph in m/s'].map(x => `<button class="chip" data-act="uex">${esc(x)}</button>`).join('')}</div>
 <p class="t-sub" style="font-size:12px;margin-top:12px">Units: m, g, s, A, K, mol with prefixes (km, mg, µs, kPa…), plus in, ft, mi, lb, min, h, L, mL, N, J, cal, eV, W, Pa, atm, bar, mmHg, C, V, Ω, Hz, M, °C, °F.</p>`);
}
function uRun() {
  const v = ($('#uin') || {}).value || '';
  const o = $('#uout');
  try {
    const r = uConvert(v.trim());
    o.innerHTML = `<div class="balres"><div class="beq num">${r.html}</div><p class="t-sub" style="font-size:13px">${esc(r.note)}</p></div>`;
  } catch (e) {
    o.innerHTML = `<p class="xerr">${esc(e.message)}</p>`;
  }
}

// ---------- Free-body diagram ----------
const FBD_G = 9.81;
function fbdState() {
  S.fbd = S.fbd || {
    m: 5,
    th: 30,
    tilt: true,
    F: [
      ['Weight', 49.05, -90],
      ['Normal', 42.48, 120]
    ]
  };
  return S.fbd;
}
function fbdPreset(k) {
  const f = fbdState(),
    th = (f.th * Math.PI) / 180;
  const W = f.m * FBD_G;
  const P = {
    w: ['Weight', W, -90],
    n: ['Normal', +(W * Math.cos(th)).toFixed(2), 90 + f.th],
    fu: ['Friction', +(0.2 * W * Math.cos(th)).toFixed(2), f.th],
    fd: ['Friction', +(0.2 * W * Math.cos(th)).toFixed(2), f.th + 180],
    t: ['Tension', 20, f.th],
    a: ['Applied', 10, 0]
  };
  f.F.push(P[k]);
  save();
  fbdModal();
}
function fbdModal() {
  const f = fbdState();
  const th = (f.th * Math.PI) / 180;
  const ax = f.tilt ? th : 0;
  const comp = ([n, M, a]) => {
    const r = (a * Math.PI) / 180 - ax;
    return [M * Math.cos(r), M * Math.sin(r)];
  };
  const C = f.F.map(comp);
  const net = C.reduce((s, c) => [s[0] + c[0], s[1] + c[1]], [0, 0]);
  const nm = Math.hypot(...net);
  const W = 300,
    H = 240,
    cx = 150,
    cy = 130;
  const maxF = Math.max(1, ...f.F.map(x => Math.abs(x[1])));
  const sc = 90 / maxF;
  const col = ['var(--c-phys)', 'var(--c-m137)', 'var(--c-m135)', 'var(--c-chem)', 'var(--gold)', 'var(--ink-2)'];
  const arr = (a, M, c, lbl, i) => {
    const r = (a * Math.PI) / 180,
      L = Math.max(14, Math.abs(M) * sc),
      x2 = cx + L * Math.cos(r) * Math.sign(M || 1),
      y2 = cy - L * Math.sin(r) * Math.sign(M || 1),
      hx = Math.atan2(y2 - cy, x2 - cx);
    return `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2.5"/><path d="M${x2} ${y2} L${x2 - 9 * Math.cos(hx - 0.4)} ${y2 - 9 * Math.sin(hx - 0.4)} L${x2 - 9 * Math.cos(hx + 0.4)} ${y2 - 9 * Math.sin(hx + 0.4)}Z" fill="${c}"/><text x="${x2 + 10 * Math.cos(hx)}" y="${y2 + 10 * Math.sin(hx) + 4}" class="gt" text-anchor="middle" fill="${c}">${esc(lbl)}</text>`;
  };
  const box = `<g transform="rotate(${-f.th} ${cx} ${cy})"><line x1="${cx - 140}" y1="${cy + 16}" x2="${cx + 140}" y2="${cy + 16}" class="ax"/><rect x="${cx - 22}" y="${cy - 16}" width="44" height="32" rx="3" fill="var(--surface-2)" stroke="var(--ink-2)"/></g>`;
  const axes = `<g transform="rotate(${-(f.tilt ? f.th : 0)} ${cx} ${cy})" opacity=".45"><line x1="${cx - 120}" y1="${cy}" x2="${cx + 120}" y2="${cy}" stroke="var(--ink-2)" stroke-dasharray="3 4"/><line x1="${cx}" y1="${cy + 110}" x2="${cx}" y2="${cy - 110}" stroke="var(--ink-2)" stroke-dasharray="3 4"/><text x="${cx + 116}" y="${cy - 4}" class="gt">x</text><text x="${cx + 4}" y="${cy - 100}" class="gt">y</text></g>`;
  modal(
    `<div class="box-h"><span class="mark">${ic('bolt', 18)}</span><div><div class="t-label">PHYS 121 tools</div><h2 class="t-title">Free-body diagram</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <svg viewBox="0 0 ${W} ${H}" class="plot fbd" role="img" aria-label="Free-body diagram with ${f.F.length} forces">${box}${axes}${f.F.map((F, i) => arr(F[2], F[1], col[i % col.length], F[0], i)).join('')}${nm > 1e-9 ? arr((Math.atan2(...[net[1], net[0]]) * 180) / Math.PI + (f.tilt ? f.th : 0), nm, 'var(--ink)', 'net', 99).replace(/stroke-width="2.5"/, 'stroke-width="1.5" stroke-dasharray="4 3"') : ''}</svg>
 <div class="fbd-set"><label>Mass (kg)<input class="textin num" id="fbdm" inputmode="decimal" value="${f.m}"></label><label>Incline (°)<input class="textin num" id="fbdth" inputmode="decimal" value="${f.th}"></label><button class="btn btn-${f.tilt ? 'primary' : 'secondary'} btn-sm" data-act="fbdtilt" aria-pressed="${f.tilt}">Axes along incline</button></div>
 <table class="baltab fbd-t"><tr><th>Force</th><th>Size (N)</th><th>Angle (°)</th><th>F<sub>x</sub></th><th>F<sub>y</sub></th><th></th></tr>${f.F.map((F, i) => `<tr><td><input class="textin" data-fbd="${i},0" value="${esc(F[0])}" aria-label="Name"></td><td><input class="textin num" data-fbd="${i},1" inputmode="decimal" value="${F[1]}" aria-label="Size of ${esc(F[0])}"></td><td><input class="textin num" data-fbd="${i},2" inputmode="decimal" value="${F[2]}" aria-label="Angle of ${esc(F[0])}"></td><td class="num">${C[i][0].toFixed(2)}</td><td class="num">${C[i][1].toFixed(2)}</td><td><button class="icon-btn" data-act="fbddel" data-id="${i}" aria-label="Remove ${esc(F[0])}">${ic('x', 14)}</button></td></tr>`).join('')}
 <tr><td><b>Net</b></td><td class="num"><b>${nm.toFixed(2)}</b></td><td></td><td class="num"><b>${net[0].toFixed(2)}</b></td><td class="num"><b>${net[1].toFixed(2)}</b></td><td></td></tr></table>
 <p class="t-sub" style="font-size:13px">Angles are measured counter-clockwise from the horizontal. Acceleration a = F<sub>net</sub>/m = <b class="num">${(nm / (+f.m || 1)).toFixed(3)} m/s²</b>${f.tilt ? ` (a<sub>x</sub> along the incline = ${(net[0] / (+f.m || 1)).toFixed(3)} m/s²)` : ''}.</p>
 <div class="ws-ex">${[
   ['w', '+ Weight'],
   ['n', '+ Normal'],
   ['fu', '+ Friction up slope'],
   ['fd', '+ Friction down slope'],
   ['t', '+ Tension'],
   ['a', '+ Applied']
 ]
   .map(([k, l]) => `<button class="chip" data-act="fbdadd" data-id="${k}">${l}</button>`)
   .join('')}</div>
 <p class="t-sub" style="font-size:12px">Presets use g = 9.81 m/s², N = mg cos θ and μ = 0.2. Edit any number to match your problem.</p>`,
    true
  );
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.fbd) {
    const [i, k] = t.dataset.fbd.split(',').map(Number);
    const f = fbdState();
    f.F[i][k] = k ? parseFloat(t.value) || 0 : t.value;
    save();
    fbdModal();
  }
  if (t.id === 'fbdm' || t.id === 'fbdth') {
    const f = fbdState();
    const v = parseFloat(t.value);
    if (isFinite(v)) {
      if (t.id === 'fbdm') {
        if (v > 0) f.m = v;
      } else f.th = Math.max(0, Math.min(89, v));
    }
    save();
    fbdModal();
  }
  if (t.id && t.id.startsWith('pj') && t.id !== 'pjt') {
    const p = pjState();
    const v = parseFloat(t.value);
    if (isFinite(v)) {
      const k = t.id.slice(2);
      p[k] = k === 'g' ? Math.abs(v) || 9.81 : k === 'h' ? Math.max(0, v) : v;
    }
    p.t = 0;
    save();
    pjModal();
  }
});

// ---------- Projectile simulator with motion graphs ----------
function pjState() {
  S.pj = S.pj || { v: 20, a: 45, h: 0, g: 9.81, t: 0 };
  return S.pj;
}
function pjView() {
  const p = pjState();
  const r = (p.a * Math.PI) / 180,
    vx = p.v * Math.cos(r),
    vy = p.v * Math.sin(r),
    g = Math.abs(p.g) || 9.81,
    h0 = Math.max(0, +p.h || 0);
  const T = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g;
  const R = vx * T,
    Hm = h0 + (vy > 0 ? (vy * vy) / (2 * g) : 0);
  const Tg = T || 1;
  const t = Math.min(T, Math.max(0, p.t || 0));
  const x = vx * t,
    y = h0 + vy * t - (g * t * t) / 2,
    vyt = vy - g * t;
  const W = 320,
    Hh = 180,
    M = 14;
  const sx = (W - 2 * M) / Math.max(R, 1e-9),
    sy = (Hh - 2 * M) / Math.max(Hm, 1e-9),
    s = Math.min(sx, sy);
  const X = v => M + v * s,
    Y = v => Hh - M - v * s;
  let d = '';
  for (let i = 0; i <= 80; i++) {
    const ti = (T * i) / 80;
    d += (i ? 'L' : 'M') + X(vx * ti).toFixed(1) + ' ' + Y(h0 + vy * ti - (g * ti * ti) / 2).toFixed(1);
  }
  const small = (f, lab, lo, hi) => {
    const w = 150,
      h = 90,
      m = 10;
    let pd = '';
    for (let i = 0; i <= 40; i++) {
      const ti = (T * i) / 40;
      pd +=
        (i ? 'L' : 'M') +
        (m + (ti / Tg) * (w - 2 * m)).toFixed(1) +
        ' ' +
        (h - m - ((f(ti) - lo) / (hi - lo || 1)) * (h - 2 * m)).toFixed(1);
    }
    const z = h - m - ((0 - lo) / (hi - lo || 1)) * (h - 2 * m);
    return `<figure class="pj-g"><svg viewBox="0 0 ${w} ${h}" class="plot" role="img" aria-label="${lab} against time"><line x1="${m}" x2="${w - m}" y1="${Math.max(m, Math.min(h - m, z))}" y2="${Math.max(m, Math.min(h - m, z))}" class="ax"/><line x1="${m}" x2="${m}" y1="${m}" y2="${h - m}" class="ax"/><path d="${pd}" fill="none" stroke="var(--c-phys)" stroke-width="2"/><line x1="${m + (t / Tg) * (w - 2 * m)}" x2="${m + (t / Tg) * (w - 2 * m)}" y1="${m}" y2="${h - m}" class="rd"/></svg><figcaption>${lab}</figcaption></figure>`;
  };
  return `<p class="pj-t">Time: <b class="num">${t.toFixed(2)} s</b> of ${T.toFixed(2)} s</p><svg viewBox="0 0 ${W} ${Hh}" class="plot" role="img" aria-label="Trajectory"><line x1="${M}" x2="${W - M}" y1="${Y(0)}" y2="${Y(0)}" class="ax"/><path d="${d}" fill="none" stroke="var(--c-phys)" stroke-width="2" stroke-dasharray="1 0"/><circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="var(--ink)"/>
  <line x1="${X(x)}" y1="${Y(y)}" x2="${X(x) + vx * 2}" y2="${Y(y)}" stroke="var(--c-m137)" stroke-width="2"/><line x1="${X(x)}" y1="${Y(y)}" x2="${X(x)}" y2="${Y(y) - vyt * 2}" stroke="var(--c-m135)" stroke-width="2"/></svg>

 <div class="pj-kv num"><span>x = ${x.toFixed(2)} m</span><span>y = ${y.toFixed(2)} m</span><span>v<sub>x</sub> = ${vx.toFixed(2)} m/s</span><span>v<sub>y</sub> = ${vyt.toFixed(2)} m/s</span></div>
 <div class="group" style="margin:12px 0"><div class="row"><span class="main-t"><span class="t">Time of flight</span><span class="s num">${T.toFixed(3)} s = (v₀ sin θ + √(v₀² sin²θ + 2gh)) / g</span></span></div><div class="row"><span class="main-t"><span class="t">Range</span><span class="s num">${R.toFixed(3)} m = v₀ cos θ · t</span></span></div><div class="row"><span class="main-t"><span class="t">Maximum height</span><span class="s num">${Hm.toFixed(3)} m = h + v₀² sin²θ / 2g</span></span></div></div>
 <div class="pj-graphs">${small(ti => vx * ti, 'x–t', 0, R)}${small(ti => h0 + vy * ti - (g * ti * ti) / 2, 'y–t', 0, Hm)}${small(ti => vy - g * ti, 'v<sub>y</sub>–t', vy - g * T, Math.max(vy, 0))}${small(() => vx, 'v<sub>x</sub>–t', 0, Math.max(vx, 1))}</div>`;
}

function pjModal() {
  const p = pjState();
  const r = (p.a * Math.PI) / 180,
    vy = p.v * Math.sin(r),
    g = Math.abs(p.g) || 9.81;
  const T = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, +p.h || 0))) / g;
  modal(
    `<div class="box-h"><span class="mark">${ic('bolt', 18)}</span><div><div class="t-label">PHYS 121 tools</div><h2 class="t-title">Projectile simulator</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <div class="fbd-set"><label>v₀ (m/s)<input class="textin num" id="pjv" inputmode="decimal" value="${p.v}"></label><label>Angle (°)<input class="textin num" id="pja" inputmode="decimal" value="${p.a}"></label><label>Height (m)<input class="textin num" id="pjh" inputmode="decimal" value="${p.h}"></label><label>g (m/s²)<input class="textin num" id="pjg" inputmode="decimal" value="${g}"></label></div>
 <input type="range" id="pjt" class="pj-sl" min="0" max="${T}" step="${T / 200 || 0.01}" value="${Math.min(T, p.t || 0)}" aria-label="Time"><div id="pjview">${pjView()}</div>`,
    true
  );
  setTimeout(() => {
    const sl = $('#pjt');
    if (sl)
      sl.oninput = () => {
        p.t = +sl.value;
        $('#pjview').innerHTML = pjView();
      };
  }, 20);
}
// ---------- Triangle solver ----------
function triSolve(v) {
  const D = Math.PI / 180;
  let { a, b, c, A, B, C } = v;
  const known = [a, b, c].filter(x => x > 0).length,
    ang = [A, B, C].filter(x => x > 0).length;
  const sols = [];
  if (known + ang !== 3) throw new Error('Enter exactly three values');
  if ([A, B, C].some(x => x >= 180)) throw new Error('Each angle must be less than 180°');
  if (!known) throw new Error('At least one side is needed');
  if (ang === 2) {
    if (!A) A = 180 - B - C;
    else if (!B) B = 180 - A - C;
    else C = 180 - A - B;
    if (A <= 0 || B <= 0 || C <= 0) throw new Error('The angles add to 180° or more');
    const k = a ? a / Math.sin(A * D) : b ? b / Math.sin(B * D) : c / Math.sin(C * D);
    sols.push({
      a: k * Math.sin(A * D),
      b: k * Math.sin(B * D),
      c: k * Math.sin(C * D),
      A,
      B,
      C,
      how: 'Angles add to 180°, then the law of sines'
    });
  } else if (known === 3) {
    const ac = (x, y, z) => Math.acos((y * y + z * z - x * x) / (2 * y * z)) / D;
    if (a + b <= c || a + c <= b || b + c <= a)
      throw new Error('These sides can’t make a triangle (triangle inequality)');
    sols.push({ a, b, c, A: ac(a, b, c), B: ac(b, a, c), C: ac(c, a, b), how: 'Law of cosines for each angle' });
  } else {
    const sides = { a, b, c },
      angs = { A, B, C };
    const opp = { A: 'a', B: 'b', C: 'c' };
    const K = Object.keys(angs).find(k => angs[k] > 0),
      s = opp[K];
    if (sides[s] > 0) {
      // SSA: known angle and its opposite side, plus one other side
      const o = ['a', 'b', 'c'].find(x => x !== s && sides[x] > 0),
        O = o.toUpperCase();
      let sinO = (sides[o] * Math.sin(angs[K] * D)) / sides[s];
      if (Math.abs(sinO - 1) < 1e-9) sinO = 1;
      if (sinO > 1 + 1e-12) throw new Error('No triangle has these values');
      for (const cand of [Math.asin(Math.min(1, sinO)) / D, 180 - Math.asin(Math.min(1, sinO)) / D]) {
        const third = 180 - angs[K] - cand;
        if (third <= 1e-9) continue;
        const T = ['A', 'B', 'C'].find(x => x !== K && x !== O),
          t = T.toLowerCase();
        const r = { ...sides, ...angs, [O]: cand, [T]: third };
        r[t] = (sides[s] * Math.sin(third * D)) / Math.sin(angs[K] * D);
        r.how = 'Law of sines (side-side-angle' + (sols.length ? ', second solution' : '') + ')';
        if (!sols.some(q => Math.abs(q[O] - cand) < 1e-6)) sols.push(r);
      }
      if (sols.length === 2) sols[0].how = 'Law of sines (side-side-angle: this case is ambiguous, two triangles fit)';
    } else {
      // SAS: angle between two sides
      const [x, y] = ['a', 'b', 'c'].filter(q => q !== s);
      const L = Math.sqrt(sides[x] ** 2 + sides[y] ** 2 - 2 * sides[x] * sides[y] * Math.cos(angs[K] * D));
      const r = { ...sides, ...angs, [s]: L };
      const ac = (p, q, z) => Math.acos((q * q + z * z - p * p) / (2 * q * z)) / D;
      r.A = r.A || ac(r.a, r.b, r.c);
      r.B = r.B || ac(r.b, r.a, r.c);
      r.C = r.C || 180 - r.A - r.B;
      r.how = 'Law of cosines for the third side, then the angles';
      sols.push(r);
    }
  }
  if (!sols.length) throw new Error('No triangle has these values');
  if (sols.some(r => ['a', 'b', 'c', 'A', 'B', 'C'].some(k => !isFinite(r[k]))))
    throw new Error('These values are out of range');
  return sols.map(r => ({ ...r, area: 0.5 * r.b * r.c * Math.sin(r.A * D) }));
}
function triModal() {
  const v = S.tri || {};
  modal(
    `<div class="box-h"><span class="mark">${ic('bolt', 18)}</span><div><div class="t-label">Tools</div><h2 class="t-title">Triangle and vector solver</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <p style="margin:0;color:var(--ink-2);line-height:1.5">Enter any three values including a side. Side a is opposite angle A. Use it for vector addition: two vectors are two sides and the angle between them.</p>
 <div class="fbd-set tri-in">${['a', 'b', 'c', 'A', 'B', 'C'].map(k => `<label>${k === k.toUpperCase() ? `Angle ${k} (°)` : `Side ${k}`}<input class="textin num" id="tri${k}" inputmode="decimal" value="${v[k] ?? ''}"></label>`).join('')}</div>
 <button class="btn btn-primary" data-act="trigo">Solve</button><div id="triout" aria-live="polite"></div>`,
    true
  );
}
function triRun() {
  const v = {};
  ['a', 'b', 'c', 'A', 'B', 'C'].forEach(k => {
    const x = parseFloat(($('#tri' + k) || {}).value);
    v[k] = isFinite(x) && x > 0 ? x : 0;
  });
  S.tri = v;
  save();
  const o = $('#triout');
  try {
    const sols = triSolve(v);
    o.innerHTML = sols
      .map((r, i) => {
        const D = Math.PI / 180,
          W = 280,
          H = 170;
        const P = [
          [0, 0],
          [r.c, 0],
          [r.b * Math.cos(r.A * D), r.b * Math.sin(r.A * D)]
        ];
        const xs = P.map(p => p[0]),
          ys = P.map(p => p[1]);
        const mnx = Math.min(...xs),
          mxx = Math.max(...xs),
          mxy = Math.max(...ys);
        const k = Math.min((W - 50) / (mxx - mnx || 1), (H - 40) / (mxy || 1));
        const T = p => [25 + (p[0] - mnx) * k, H - 20 - p[1] * k];
        const Q = P.map(T);
        const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        const lab = (pt, t, dx = 0, dy = 0) =>
          `<text x="${pt[0] + dx}" y="${pt[1] + dy}" class="gt" text-anchor="middle">${t}</text>`;
        return `${sols.length > 1 ? `<h3 class="t-sec" style="margin-top:16px">Triangle ${i + 1}</h3>` : ''}<svg viewBox="0 0 ${W} ${H}" class="plot" role="img" aria-label="Triangle"><path d="M${Q[0]}L${Q[1]}L${Q[2]}Z" fill="var(--surface-2)" stroke="var(--c-m137)" stroke-width="2"/>${lab(Q[0], 'A', -10, 4)}${lab(Q[1], 'B', 10, 4)}${lab(Q[2], 'C', 0, -8)}${lab(mid(Q[0], Q[1]), 'c', 0, 14)}${lab(mid(Q[1], Q[2]), 'a', 10, 0)}${lab(mid(Q[0], Q[2]), 'b', -10, 0)}</svg>
  <table class="baltab"><tr><th>Side</th><th>Length</th><th>Angle</th><th>Degrees</th></tr>${['a', 'b', 'c'].map(k => `<tr><td>${k}</td><td class="num">${r[k].toFixed(4)}</td><td>${k.toUpperCase()}</td><td class="num">${r[k.toUpperCase()].toFixed(3)}°</td></tr>`).join('')}</table><p class="t-sub" style="font-size:13px">Area ${r.area.toFixed(4)}. Method: ${r.how}.</p>`;
      })
      .join('');
  } catch (e) {
    o.innerHTML = `<p class="xerr">${esc(e.message)}</p>`;
  }
}

// ---------- Molecular shapes (VSEPR) ----------
const VS = {
  '2,0': ['Linear', 'Linear', [180]],
  '3,0': ['Trigonal planar', 'Trigonal planar', [120]],
  '2,1': ['Trigonal planar', 'Bent', ['<120']],
  '4,0': ['Tetrahedral', 'Tetrahedral', [109.5]],
  '3,1': ['Tetrahedral', 'Trigonal pyramidal', ['<109.5 (107 in NH₃)']],
  '2,2': ['Tetrahedral', 'Bent', ['<109.5 (104.5 in H₂O)']],
  '5,0': ['Trigonal bipyramidal', 'Trigonal bipyramidal', [90, 120]],
  '4,1': ['Trigonal bipyramidal', 'Seesaw', ['<90', '<120']],
  '3,2': ['Trigonal bipyramidal', 'T-shaped', ['<90']],
  '2,3': ['Trigonal bipyramidal', 'Linear', [180]],
  '6,0': ['Octahedral', 'Octahedral', [90]],
  '5,1': ['Octahedral', 'Square pyramidal', ['<90']],
  '4,2': ['Octahedral', 'Square planar', [90]]
};
const VS_MOL = {
  CH4: [4, 0],
  NH3: [3, 1],
  H2O: [2, 2],
  CO2: [2, 0],
  BF3: [3, 0],
  SO2: [2, 1],
  SO3: [3, 0],
  PCl5: [5, 0],
  SF4: [4, 1],
  ClF3: [3, 2],
  XeF2: [2, 3],
  SF6: [6, 0],
  BrF5: [5, 1],
  XeF4: [4, 2],
  CH2O: [3, 0],
  HCN: [2, 0],
  O3: [2, 1],
  'NH4+': [4, 0],
  'NO3-': [3, 0],
  'CO3^2-': [3, 0],
  'ICl4-': [4, 2],
  'I3-': [2, 3],
  BeCl2: [2, 0],
  PCl3: [3, 1],
  H2S: [2, 2],
  CCl4: [4, 0],
  'SO4^2-': [4, 0],
  NO2: [2, 1],
  'ClO3-': [3, 1],
  IF5: [5, 1]
};
const VS_POS = {
  2: [
    [1, 0, 0],
    [-1, 0, 0]
  ],
  3: [
    [0, 1, 0],
    [0.866, -0.5, 0],
    [-0.866, -0.5, 0]
  ],
  4: [
    [0, 1, 0],
    [0.943, -0.333, 0],
    [-0.471, -0.333, 0.816],
    [-0.471, -0.333, -0.816]
  ],
  5: [
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, 0],
    [-0.5, 0, 0.866],
    [-0.5, 0, -0.866]
  ],
  6: [
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, 0],
    [-1, 0, 0],
    [0, 0, 1],
    [0, 0, -1]
  ]
};
function vsLonePos(n, lp) {
  // which domain slots get lone pairs
  if (n === 5) return [2, 3, 4, 0, 1].slice(0, lp);
  if (n === 6) return lp === 2 ? [4, 5] : [5].slice(0, lp);
  if (n === 3) return [0].slice(0, lp);
  if (n === 4) return [0, 1].slice(0, lp);
  return [];
}
function vsModal(sel) {
  S.vs = S.vs || { b: 4, l: 0 };
  if (sel && VS_MOL[sel]) {
    S.vs = { b: VS_MOL[sel][0], l: VS_MOL[sel][1], mol: sel };
  }
  const { b, l, mol } = S.vs;
  const key = `${b},${l}`,
    info = VS[key];
  const n = b + l;
  let svg = '';
  if (info && VS_POS[n]) {
    const L = new Set(vsLonePos(n, l));
    const P = VS_POS[n];
    const pr = p => [150 + p[0] * 80 + p[2] * -28, 110 - p[1] * 80 + p[2] * 18];
    const order = P.map((p, i) => ({ p, i })).sort((x, y) => x.p[2] - y.p[2]);
    for (const { p, i } of order) {
      const [x, y] = pr(p);
      if (L.has(i)) {
        const ang = (Math.atan2(y - 110, x - 150) * 180) / Math.PI;
        svg += `<ellipse cx="${150 + (x - 150) * 0.55}" cy="${110 + (y - 110) * 0.55}" rx="26" ry="14" transform="rotate(${ang} ${150 + (x - 150) * 0.55} ${110 + (y - 110) * 0.55})" fill="var(--surface-2)" stroke="var(--ink-2)" stroke-dasharray="3 3"/><text x="${150 + (x - 150) * 0.55}" y="${110 + (y - 110) * 0.55 + 4}" class="gt" text-anchor="middle">··</text>`;
      } else {
        const back = p[2] < -0.1,
          front = p[2] > 0.1;
        svg += front
          ? `<path d="M150 110 L${x - 5} ${y} L${x + 5} ${y}Z" fill="var(--ink)"/>`
          : `<line x1="150" y1="110" x2="${x}" y2="${y}" stroke="var(--ink)" stroke-width="3" ${back ? 'stroke-dasharray="3 3"' : ''}/>`;
        svg += `<circle cx="${x}" cy="${y}" r="14" fill="var(--c-chem)" opacity="${back ? 0.6 : 1}"/><text x="${x}" y="${y + 4}" class="gt" text-anchor="middle" fill="#fff">X</text>`;
      }
    }
    svg = `<svg viewBox="0 0 300 220" class="plot" role="img" aria-label="${info[1]} shape">${svg}<circle cx="150" cy="110" r="17" fill="var(--ink)"/><text x="150" y="115" class="gt" text-anchor="middle" fill="var(--surface)">A</text></svg>`;
  }
  modal(
    `<div class="box-h"><span class="mark">${ic('flask', 18)}</span><div><div class="t-label">CHEM 120 tools</div><h2 class="t-title">Molecular shapes</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <div class="fbd-set"><label>Bonding domains<select class="textin" id="vsb">${[2, 3, 4, 5, 6].map(x => `<option ${x === b ? 'selected' : ''}>${x}</option>`).join('')}</select></label><label>Lone pairs on A<select class="textin" id="vsl">${[0, 1, 2, 3].map(x => `<option ${x === l ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
 ${
   info
     ? `${svg}<div class="group"><div class="row"><span class="main-t"><span class="t">${info[1]}${
         mol
           ? ` (${fmtFormula(mol)
               .replace(/\^(\d)([+-])/, '<sup>$1$2</sup>')
               .replace(/([+-])$/, '<sup>$1</sup>')})`
           : ''
       }</span><span class="s">Electron-domain geometry: ${info[0]}. AX<sub>${b}</sub>${l ? `E<sub>${l}</sub>` : ''}</span></span></div><div class="row"><span class="main-t"><span class="t">Bond angles</span><span class="s">${info[2].map(a => (typeof a === 'number' ? a + '°' : a.replace(/^</, 'less than ') + '°')).join(', ')}</span></span></div><div class="row"><span class="main-t"><span class="t">Polarity (if all X are the same)</span><span class="s">${['Linear', 'Trigonal planar', 'Tetrahedral', 'Trigonal bipyramidal', 'Octahedral', 'Square planar'].includes(info[1]) ? 'Nonpolar: the bond dipoles cancel' : 'Polar: the bond dipoles don’t cancel'}</span></span></div></div>`
     : `<p class="xerr">AX${b}E${l} isn’t a standard VSEPR shape${n > 6 ? ' (more than 6 electron domains)' : ''}.</p>`
 }
 <div class="sec"><div class="sec-h"><h2 class="t-sec">Common molecules</h2></div><div class="ws-ex">${Object.keys(
   VS_MOL
 )
   .map(
     m =>
       `<button class="chip${m === mol ? ' on' : ''}" data-act="vsmol" data-id="${esc(m)}">${fmtFormula(m)
         .replace(/\^(\d)([+-])/, '<sup>$1$2</sup>')
         .replace(/([+-])$/, '<sup>$1</sup>')}</button>`
   )
   .join('')}</div></div>
 <p class="t-sub" style="font-size:12px">Wedges point toward you, dashes away. Lone pairs are placed where VSEPR puts them (equatorial in trigonal bipyramidal, opposite each other in octahedral).</p>`,
    true
  );
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'vsb' || t.id === 'vsl') {
    S.vs = { b: +$('#vsb').value, l: +$('#vsl').value };
    save();
    vsModal();
  }
});

// ---------- Reaction energy diagram ----------
function edModal() {
  S.ed = S.ed || { dh: -50, ea: 80, cat: 0 };
  const { dh, ea, cat } = S.ed;
  const W = 320,
    H = 220,
    M = 24;
  const lo = Math.min(0, dh),
    hi = Math.max(ea, dh, 0) + 10;
  const Y = v => H - M - ((v - lo + 10) / (hi - lo + 20)) * (H - 2 * M);
  const X = t => M + t * (W - 2 * M);
  const sm = u => u * u * (3 - 2 * u);
  const curve = E => {
    let d = '';
    for (let i = 0; i <= 120; i++) {
      const t = i / 120;
      const v = t < 0.2 ? 0 : t > 0.8 ? dh : t < 0.5 ? E * sm((t - 0.2) / 0.3) : E + (dh - E) * sm((t - 0.5) / 0.3);
      d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(v).toFixed(1);
    }
    return d;
  };
  const e1 = ea,
    e2 = cat > Math.max(0, dh) && cat < ea ? cat : null;
  modal(
    `<div class="box-h"><span class="mark">${ic('flask', 18)}</span><div><div class="t-label">CHEM 120 tools</div><h2 class="t-title">Reaction energy diagram</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <div class="fbd-set"><label>ΔH (kJ/mol)<input class="textin num" id="edh" inputmode="decimal" value="${dh}"></label><label>E<sub>a</sub> forward (kJ/mol)<input class="textin num" id="eda" inputmode="decimal" value="${ea}"></label><label>E<sub>a</sub> with catalyst<input class="textin num" id="edc" inputmode="decimal" value="${cat || ''}" placeholder="optional"></label></div>
 ${
   ea <= Math.max(0, dh)
     ? `<p class="xerr">E<sub>a</sub> must be higher than both the reactant and product energies (above ${Math.max(0, dh)} kJ/mol here).</p>`
     : `<svg viewBox="0 0 ${W} ${H}" class="plot" role="img" aria-label="Energy diagram"><line x1="${M}" x2="${M}" y1="${M}" y2="${H - M}" class="ax"/><line x1="${M}" x2="${W - M}" y1="${H - M}" y2="${H - M}" class="ax"/><text x="8" y="${M - 6}" class="gt">E</text><text x="${W - M}" y="${H - 6}" class="gt" text-anchor="end">reaction progress</text>
  <line x1="${X(0)}" x2="${X(0.35)}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line-2)" stroke-dasharray="3 3"/><line x1="${X(0.5)}" x2="${X(1)}" y1="${Y(dh)}" y2="${Y(dh)}" stroke="var(--line-2)" stroke-dasharray="3 3"/><line x1="${X(0.32)}" x2="${X(0.6)}" y1="${Y(ea)}" y2="${Y(ea)}" stroke="var(--line-2)" stroke-dasharray="3 3"/>
  <path d="${curve(e1)}" fill="none" stroke="var(--c-chem)" stroke-width="2.5"/>${e2 != null ? `<path d="${curve(e2)}" fill="none" stroke="var(--c-m137)" stroke-width="2" stroke-dasharray="6 4"/>` : ''}
  <line x1="${X(0.3)}" x2="${X(0.3)}" y1="${Y(0)}" y2="${Y(ea)}" stroke="var(--ink-2)"/><text x="${X(0.3) - 4}" y="${(Y(0) + Y(ea)) / 2}" class="gt" text-anchor="end">Eₐ</text><line x1="${X(0.9)}" x2="${X(0.9)}" y1="${Y(0)}" y2="${Y(dh)}" stroke="var(--ink-2)"/><text x="${X(0.9) + 4}" y="${(Y(0) + Y(dh)) / 2}" class="gt">ΔH</text>
  <text x="${X(0.02)}" y="${Y(0) - 6}" class="gt">reactants</text><text x="${X(0.98)}" y="${Y(dh) - 6}" class="gt" text-anchor="end">products</text></svg>
 <div class="group"><div class="row"><span class="main-t"><span class="t">${dh < 0 ? 'Exothermic' : dh > 0 ? 'Endothermic' : 'Thermoneutral'}</span><span class="s">${dh < 0 ? 'Products are lower in energy: heat is released' : dh > 0 ? 'Products are higher in energy: heat is absorbed' : 'No net energy change'}</span></span></div>
 <div class="row"><span class="main-t"><span class="t">Reverse activation energy</span><span class="s num">E<sub>a,rev</sub> = E<sub>a</sub> − ΔH = ${ea} − (${dh}) = ${+(ea - dh).toFixed(3)} kJ/mol</span></span></div>${e2 != null ? `<div class="row"><span class="main-t"><span class="t">Catalyst (dashed)</span><span class="s">Lowers E<sub>a</sub> to ${cat} kJ/mol for both directions; ΔH is unchanged</span></span></div>` : ''}</div>`
 }`,
    true
  );
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'edh' || t.id === 'eda' || t.id === 'edc') {
    const v = parseFloat(t.value);
    S.ed = S.ed || {};
    if (t.id === 'edh' && isFinite(v)) S.ed.dh = v;
    if (t.id === 'eda' && isFinite(v)) S.ed.ea = v;
    if (t.id === 'edc') S.ed.cat = isFinite(v) ? v : 0;
    save();
    edModal();
  }
});
