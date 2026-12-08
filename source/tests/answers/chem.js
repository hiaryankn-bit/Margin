// Independent answer checks for CHEM 120 (chem_*) and CHEM 120L (chlab_*). Owner: the CHEM 120 squad.
// Format: see README.md. Register checks with check('chem_<nodeId>', q => true | 'reason' | null).
// Recompute answers from the prompt; never call generator code.
// phlab_* (PHYS 121L) checks are owned by the PHYS squad and live in phys.js.
// "On your test" notes for chem topics that had none: LXA('<cid>_<nodeId>', { exam: [...] }). Owned by the chem squad writer.

// Everything shared lives in this block so it can't collide with the other check files (one shared global scope).
{
  // ---------- my own constants (IUPAC standard atomic weights, g/mol) ----------
  const AM = {
    H: 1.008,
    He: 4.0026,
    Li: 6.94,
    Be: 9.0122,
    B: 10.81,
    C: 12.011,
    N: 14.007,
    O: 15.999,
    F: 18.998,
    Ne: 20.18,
    Na: 22.99,
    Mg: 24.305,
    Al: 26.982,
    Si: 28.085,
    P: 30.974,
    S: 32.06,
    Cl: 35.45,
    Ar: 39.948,
    K: 39.098,
    Ca: 40.078,
    Sc: 44.956,
    Ti: 47.867,
    V: 50.942,
    Cr: 51.996,
    Mn: 54.938,
    Fe: 55.845,
    Co: 58.933,
    Ni: 58.693,
    Cu: 63.546,
    Zn: 65.38,
    Ga: 69.723,
    Ge: 72.63,
    As: 74.922,
    Se: 78.971,
    Br: 79.904,
    Kr: 83.798,
    Ag: 107.868,
    I: 126.904,
    Ba: 137.327,
    Pb: 207.2
  };
  const H = 6.626e-34,
    C = 2.998e8,
    R = 8.314,
    RY = 1.097e7,
    NA = 6.022e23;
  const SUB = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };
  const SUPCH = {
    '⁰': '0',
    '¹': '1',
    '²': '2',
    '³': '3',
    '⁴': '4',
    '⁵': '5',
    '⁶': '6',
    '⁷': '7',
    '⁸': '8',
    '⁹': '9',
    '⁻': '-'
  };
  const desub = s => s.replace(/[₀-₉]/g, c => SUB[c]);
  // Formula text → { element: count }. Handles ( ), unicode subscripts, state labels and hydrates (·2H2O).
  const parseF = raw => {
    let s = desub(String(raw))
      .replace(/\((?:s|l|g|aq)\)/g, '')
      .replace(/\s+/g, '');
    const hyd = s.split('·');
    const total = {};
    for (const part of hyd) {
      let k = 1;
      const m0 = part.match(/^(\d+)(.*)$/);
      let body = part;
      if (hyd.length > 1 && m0) {
        k = +m0[1];
        body = m0[2];
      }
      let i = 0;
      const walk = () => {
        const out = {};
        while (i < body.length) {
          const ch = body[i];
          if (ch === '(') {
            i++;
            const inner = walk();
            let n = '';
            while (/\d/.test(body[i] || '')) n += body[i++];
            for (const e in inner) out[e] = (out[e] || 0) + inner[e] * (n ? +n : 1);
          } else if (ch === ')') {
            i++;
            return out;
          } else if (/[A-Z]/.test(ch)) {
            let e = ch;
            i++;
            if (/[a-z]/.test(body[i] || '')) e += body[i++];
            let n = '';
            while (/\d/.test(body[i] || '')) n += body[i++];
            out[e] = (out[e] || 0) + (n ? +n : 1);
          } else i++;
        }
        return out;
      };
      const r = walk();
      for (const e in r) total[e] = (total[e] || 0) + r[e] * k;
    }
    return total;
  };
  const mm = f => {
    const c = typeof f === 'string' ? parseF(f) : f;
    let t = 0;
    for (const e in c) {
      if (!(e in AM)) return NaN;
      t += AM[e] * c[e];
    }
    return t;
  };
  const sameF = (a, b) => {
    const x = typeof a === 'string' ? parseF(a) : a,
      y = typeof b === 'string' ? parseF(b) : b;
    const ks = new Set([...Object.keys(x), ...Object.keys(y)]);
    for (const k of ks) if ((x[k] || 0) !== (y[k] || 0)) return false;
    return ks.size > 0;
  };
  // "2 H₂ + O₂ → 2 H₂O"  →  { re: [{c, f, s}], pr: [...] }   (c = coefficient, f = counts, s = text)
  const parseEq = txt => {
    const sides = txt.split(/→|->/);
    if (sides.length !== 2) return null;
    const side = t =>
      t
        .split(/\s\+\s/)
        .map(x => x.trim())
        .filter(Boolean)
        .map(x => {
          const m = x.match(/^(\d+)\s+(.+)$/);
          const s = (m ? m[2] : x).trim();
          return { c: m ? +m[1] : 1, f: parseF(s), s };
        });
    const re = side(sides[0]),
      pr = side(sides[1]);
    return re.length && pr.length ? { re, pr } : null;
  };
  const findSp = (eq, name) => [...eq.re, ...eq.pr].find(x => sameF(x.f, parseF(name)));
  const sci = t => {
    // number text with optional ×10^e (already through strip) → value
    const m = t.replace(/−/g, '-').match(/^(-?[\d.]+)\s*[×x]\s*10\^\(?(-?\d+)\)?$/);
    return m ? +m[1] * Math.pow(10, +m[2]) : +t;
  };
  const fnum = s => +String(s).replace(/−/g, '-');

  // ---------- generic multiple-choice helpers ----------
  // Marked option must equal this formula (as element counts); no other option may; when "None of the above" is
  // marked, no option may.
  const checkFormula = (q, want) => {
    const os = options(q).filter(o => o.key !== 'nota');
    const hits = os.filter(o => sameF(o.text.replace(/\s/g, ''), want));
    const wantTxt = Object.entries(want)
      .map(([e, n]) => e + (n > 1 ? n : ''))
      .join('');
    if (isNota(q))
      return hits.length ? `"None of the above" is marked but "${hits[0].text}" is right (${wantTxt})` : true;
    const mk = os.find(o => o.correct);
    if (!mk) return 'no option marked';
    if (!sameF(mk.text.replace(/\s/g, ''), want)) return `marked ${mk.text}, expected ${wantTxt}`;
    if (hits.length > 1) return `more than one option is ${wantTxt}: ${hits.map(o => o.text).join(' | ')}`;
    return true;
  };
  // Like checkNum, but an option shows the value when it is within rel (relative) or within its own display rounding,
  // because the generator uses slightly different atomic masses (e.g. Cu = 63.55). Two options that both show the value
  // (a near-duplicate pair of distractors) are a failure: the student can't tell which one is meant.
  const cn = (q, x, rel = 0.003, unit = '') => {
    if (!Number.isFinite(x)) return `expected value is ${x}`;
    const os = options(q).filter(o => o.key !== 'nota');
    // (the generator's value can differ by rel from ours and then be rounded, so the two allowances add up)
    const sh = o =>
      Number.isFinite(o.value) &&
      Math.abs(o.value - x) <= Math.max(rel * Math.abs(x), halfUnit(o.text) * 1.02 + 0.001 * Math.abs(x));
    const hits = os.filter(sh),
      e = +x.toPrecision(4);
    if (isNota(q))
      return hits.length ? `"None of the above" is marked but option "${hits[0].text}" is ${e}${unit}` : true;
    const mk = os.find(o => o.correct);
    if (!mk) return `no numeric option is marked (answer ${q.answer})`;
    if (!sh(mk)) return `marked ${mk.text}, expected ${e}${unit}`;
    if (hits.length > 1) return `more than one option shows ${e}${unit}: ${hits.map(o => o.text).join(' | ')}`;
    return true;
  };
  // The marked option's text must satisfy the regexp (conceptual forms). When "None of the above" is marked, no option may.
  const markedMatches = (q, re, what) => {
    if (isNota(q)) {
      const hit = options(q).find(o => o.key !== 'nota' && re.test(o.text));
      return hit ? `"None of the above" is marked, but "${hit.text}" is right (${what})` : true;
    }
    const t = correctText(q);
    return typeof t === 'string' && re.test(t) ? true : `marked "${t}", expected ${what}`;
  };

  // ---------- electron configurations (aufbau with the Cr/Cu family exceptions) ----------
  const SYM =
    'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe'.split(
      ' '
    );
  const ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p'];
  const LV = { s: 0, p: 1, d: 2, f: 3 };
  const cap = sh => 2 * (2 * LV[sh[1]] + 1);
  const EXC = {
    Cr: { '4s': 1, '3d': 5 },
    Cu: { '4s': 1, '3d': 10 },
    Nb: { '5s': 1, '4d': 4 },
    Mo: { '5s': 1, '4d': 5 },
    Ru: { '5s': 1, '4d': 7 },
    Rh: { '5s': 1, '4d': 8 },
    Pd: { '5s': 0, '4d': 10 },
    Ag: { '5s': 1, '4d': 10 }
  };
  const atomConfig = sym => {
    let z = SYM.indexOf(sym) + 1;
    if (!z) return null;
    const occ = {};
    for (const sh of ORDER) {
      const e = Math.min(z, cap(sh));
      if (e > 0) occ[sh] = e;
      z -= e;
      if (z <= 0) break;
    }
    if (EXC[sym]) Object.assign(occ, EXC[sym]);
    return occ;
  };
  // ion: remove from the highest n first, then the highest ℓ; anions add to the next empty orbitals
  const ionConfig = (sym, charge) => {
    if (charge <= 0) {
      if (charge === 0) return atomConfig(sym);
      // anion: build the configuration for Z + |charge| with plain aufbau
      let z = SYM.indexOf(sym) + 1 - charge;
      const occ = {};
      for (const sh of ORDER) {
        const e = Math.min(z, cap(sh));
        if (e > 0) occ[sh] = e;
        z -= e;
        if (z <= 0) break;
      }
      return occ;
    }
    const occ = Object.assign({}, atomConfig(sym));
    let rem = charge;
    const shells = Object.keys(occ).sort((a, b) => +b[0] - +a[0] || LV[b[1]] - LV[a[1]]);
    for (const sh of shells) {
      const t = Math.min(rem, occ[sh]);
      occ[sh] -= t;
      rem -= t;
      if (!rem) break;
    }
    for (const k of Object.keys(occ)) if (!occ[k]) delete occ[k];
    return occ;
  };
  const CORE = {
    '[He]': { '1s': 2 },
    '[Ne]': { '1s': 2, '2s': 2, '2p': 6 },
    '[Ar]': { '1s': 2, '2s': 2, '2p': 6, '3s': 2, '3p': 6 }
  };
  CORE['[Kr]'] = Object.assign({}, CORE['[Ar]'], { '4s': 2, '3d': 10, '4p': 6 });
  // Text such as "[Ar] 3d^10 4s^1" → occupancy map (null when it can't be read)
  const readConfig = txt => {
    const occ = {};
    let t = txt.trim();
    const core = t.match(/^\[(He|Ne|Ar|Kr)\]/);
    if (core) {
      Object.assign(occ, CORE[core[0]]);
      t = t.slice(core[0].length);
    }
    for (const p of t.split(/\s+/).filter(Boolean)) {
      const m = p.match(/^(\d[spdf])(?:\^(\d+))?$/);
      if (!m) return null;
      occ[m[1]] = (occ[m[1]] || 0) + (m[2] ? +m[2] : 1);
    }
    return occ;
  };
  const sameOcc = (a, b) => {
    const ks = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of ks) if ((a[k] || 0) !== (b[k] || 0)) return false;
    return true;
  };
  const unpaired = occ => {
    let u = 0;
    for (const sh in occ) {
      const o = 2 * LV[sh[1]] + 1,
        e = occ[sh];
      u += e <= o ? e : 2 * o - e;
    }
    return u;
  };
  // "Fe^2+" / "N^3−" / "Zn" → { sym, ch }
  const species = t => {
    const m = t.trim().match(/^([A-Z][a-z]?)(?:\^(\d*)([+−-]))?$/);
    if (!m) return null;
    const ch = m[3] ? (m[2] ? +m[2] : 1) * (m[3] === '+' ? 1 : -1) : 0;
    return { sym: m[1], ch };
  };

  // ---------- light / spectrum ----------
  const SPEC = {
    'radio waves': 0,
    microwaves: 1,
    'infrared radiation': 2,
    'red light': 3,
    'green light': 4,
    'blue light': 5,
    'violet light': 6,
    'UV radiation': 7,
    'X-rays': 8,
    'gamma rays': 9
  };
  // Spectrum ordering question → marked option must be the extreme one
  const checkSpectrum = (q, t) => {
    const m = t.match(
      /Which of the following has the (highest frequency|shortest wavelength|longest wavelength|highest energy per photon|lowest energy per photon)\?/
    );
    if (!m) return undefined;
    const os = options(q).filter(o => o.key !== 'nota');
    const rk = os.map(o => SPEC[o.text]);
    if (rk.some(r => r === undefined)) return null;
    const high = /highest|shortest/.test(m[1]);
    const best = high ? Math.max(...rk) : Math.min(...rk);
    // "None of the above" can't be right here: the best of the listed options answers "which of the following".
    if (isNota(q)) return '"None of the above" is marked, but the best listed option answers the question';
    const mk = os.find(o => o.correct);
    return SPEC[mk.text] === best
      ? true
      : `marked ${mk.text}, but the ${m[1]} is ${Object.keys(SPEC).find(k => SPEC[k] === best)}`;
  };
  // Shared light / Bohr / photoelectric forms (used by chem_light and chem_bohr)
  const lightForms = (q, t) => {
    let m;
    if ((m = t.match(/frequency of light with λ = ([\d.]+) nm/))) return cn(q, C / (+m[1] * 1e-9), undefined, ' s^-1');
    if ((m = t.match(/energy of ONE photon with λ = ([\d.]+) nm/)))
      return cn(q, (H * C) / (+m[1] * 1e-9), undefined, ' J');
    if ((m = t.match(/energy of one MOLE of photons with λ = ([\d.]+) nm/)))
      return cn(q, (((H * C) / (+m[1] * 1e-9)) * NA) / 1000, undefined, ' kJ/mol');
    if (
      (m = t.match(
        /minimum energy needed to eject an electron from a metal surface is ([\d.]+) × 10\^(−?\d+) J\. What is the longest wavelength/
      ))
    )
      return cn(q, ((H * C) / (+m[1] * Math.pow(10, fnum(m[2])))) * 1e9, undefined, ' nm');
    if (
      (m = t.match(
        /Light of wavelength ([\d.]+) nm shines on a metal whose minimum energy for electron emission is ([\d.]+) × 10\^(−?\d+) J\. What is the maximum kinetic energy/
      ))
    ) {
      const ke = (H * C) / (+m[1] * 1e-9) - +m[2] * Math.pow(10, fnum(m[3]));
      return ke > 0 ? cn(q, ke, undefined, ' J') : null;
    }
    if (
      (m = t.match(/work function Φ = ([\d.]+)×10\^(−?\d+) J\. Light of λ = ([\d.]+) nm hits it\. Max kinetic energy/))
    ) {
      const ke = (H * C) / (+m[3] * 1e-9) - +m[1] * Math.pow(10, fnum(m[2]));
      return ke > 0 ? cn(q, ke, undefined, ' J') : null;
    }
    if ((m = t.match(/starts in n = (\d+) and emits a photon of wavelength ([\d.]+) nm\. What is n after/))) {
      const ni = +m[1],
        x = 1 / (ni * ni) + 1 / (RY * +m[2] * 1e-9);
      const nf = 1 / Math.sqrt(x);
      if (Math.abs(nf - Math.round(nf)) > 0.05) return `n after = ${nf.toFixed(3)} is not a whole number`;
      return cn(q, Math.round(nf), 1e-9, '');
    }
    return undefined;
  };

  // ---------- topics ----------
  check('chem_mole', q => {
    const t = strip(q.prompt);
    let m;
    if ((m = t.match(/How many moles are in ([\d.]+) g of (\S+)\?/))) return cn(q, +m[1] / mm(m[2]), undefined, ' mol');
    if ((m = t.match(/What is the mass of ([\d.]+) mol of (\S+)\?/))) return cn(q, +m[1] * mm(m[2]), undefined, ' g');
    if ((m = t.match(/How many molecules \(formula units\) are in ([\d.]+) g of (\S+)\?/)))
      return cn(q, (+m[1] / mm(m[2])) * NA, undefined);
    if ((m = t.match(/mass percent of (\w+) in (\S+)\?/))) {
      const f = parseF(m[2]);
      return cn(q, ((f[m[1]] * AM[m[1]]) / mm(f)) * 100, undefined, ' %');
    }
    return null;
  });

  check('chem_empf', q => {
    const t = strip(q.prompt);
    let m;
    // empirical formula + molar mass → molecular formula
    if (
      (m = t.match(/empirical formula (\S+) and a molar mass of ([\d.]+) g mol\^−1\. What is its molecular formula/))
    ) {
      const ef = parseF(m[1]),
        k = Math.round(+m[2] / mm(ef));
      if (k < 1) return null;
      const want = {};
      for (const e in ef) want[e] = ef[e] * k;
      return checkFormula(q, want);
    }
    // percent composition → empirical formula
    if ((m = t.match(/mass composition ([^?]+?)\. What is its empirical formula/))) {
      const parts = m[1].split(/,\s*/).map(x => x.match(/^([\d.]+)% (\w+)$/));
      if (parts.some(p => !p)) return null;
      const mol = parts.map(p => +p[1] / AM[p[2]]);
      const lo = Math.min(...mol);
      const ratio = mol.map(x => x / lo);
      for (let k = 1; k <= 12; k++) {
        if (ratio.every(r => Math.abs(r * k - Math.round(r * k)) < 0.08)) {
          const want = {};
          parts.forEach((p, i) => (want[p[2]] = (want[p[2]] || 0) + Math.round(ratio[i] * k)));
          return checkFormula(q, want);
        }
      }
      return null;
    }
    // combustion analysis
    if (
      (m = t.match(
        /combustion of ([\d.]+) g of a compound containing only (C, H(?: and O)?) gives ([\d.]+) g CO2 and ([\d.]+) g H2O\. What is the empirical formula/
      ))
    ) {
      const mC = (+m[3] / mm('CO2')) * AM.C,
        mH = (+m[4] / mm('H2O')) * 2 * AM.H;
      const want = { C: mC / AM.C, H: mH / AM.H };
      if (/O/.test(m[2])) want.O = (+m[1] - mC - mH) / AM.O;
      const lo = Math.min(...Object.values(want));
      const ks = Object.keys(want);
      const ratio = ks.map(e => want[e] / lo);
      for (let k = 1; k <= 12; k++) {
        if (ratio.every(r => Math.abs(r * k - Math.round(r * k)) < 0.08)) {
          const f = {};
          ks.forEach((e, i) => (f[e] = Math.round(ratio[i] * k)));
          return checkFormula(q, f);
        }
      }
      return null;
    }
    return null;
  });

  check('chem_limiting', q => {
    const t = strip(q.prompt);
    const m = t.match(/^(.+?→.+?) You react ([\d.]+) g (\S+) with ([\d.]+) g (\S+)\.\s*Part ([abc])\)(.*)$/);
    if (!m) return null;
    const eq = parseEq(m[1]);
    if (!eq) return null;
    const A = findSp(eq, m[3]),
      B = findSp(eq, m[5]);
    if (!A || !B) return null;
    const rA = +m[2] / mm(A.f) / A.c,
      rB = +m[4] / mm(B.f) / B.c;
    const rest = m[7];
    const lim = Math.abs(rA - rB) / Math.max(rA, rB) < 0.0005 ? null : rA < rB ? A : B;
    const yieldOf = (p, r) => r * p.c * mm(p.f);
    if (m[6] === 'a') {
      const want = lim ? lim.s : 'Neither (exact ratio)';
      const os = options(q);
      const mk = os.find(o => o.correct);
      if (isNota(q)) return os.some(o => o.text === want) ? `"None of the above" marked but "${want}" is listed` : true;
      return (mk && sameF(mk.text, parseF(want))) || (mk && mk.text === want)
        ? true
        : `marked ${mk && mk.text}, expected ${want}`;
    }
    const pm = rest.match(/Theoretical yield of (\S+) \(g\)\?/);
    if (m[6] === 'b' && pm) {
      const P = findSp(eq, pm[1]);
      if (!P) return null;
      return cn(q, yieldOf(P, Math.min(rA, rB)), undefined, ' g');
    }
    const pc = rest.match(/If ([\d.]+) g of (\S+) is actually collected, what is the percent yield/);
    if (m[6] === 'c' && pc) {
      const P = findSp(eq, pc[2]);
      if (!P) return null;
      return cn(q, (+pc[1] / yieldOf(P, Math.min(rA, rB))) * 100, undefined, ' %');
    }
    return null;
  });

  check('chem_soln', q => {
    const t = strip(q.prompt);
    let m;
    // salt dissolved: concentration of one ion
    if (
      (m = t.match(
        /^([\d.]+) g of (\S+) is dissolved in water to make ([\d.]+) mL of solution\. What is the concentration of (\w+?)[⁺⁻+−]/
      ))
    ) {
      const f = parseF(m[2]);
      if (!f[m[4]]) return null;
      return cn(q, ((+m[1] / mm(f)) * f[m[4]]) / (+m[3] / 1000), undefined, ' mol/L');
    }
    // neutralization
    if (
      (m = t.match(
        /What volume of ([\d.]+) mol L\^−1 (\S+)\(aq\) is needed to neutralize ([\d.]+) mL of ([\d.]+) mol L\^−1 (\S+)\(aq\)\?/
      ))
    ) {
      const nH = parseF(m[2]).H,
        nOH = parseF(m[5]).O;
      if (!nH || !nOH) return null;
      return cn(q, (+m[4] * +m[3] * nOH) / (+m[1] * nH), undefined, ' mL');
    }
    // dilution
    if (
      (m = t.match(
        /What volume of ([\d.]+) mol L\^−1 stock solution is needed to make ([\d.]+) mL of ([\d.]+) mol L\^−1 solution/
      ))
    )
      return cn(q, (+m[3] * +m[2]) / +m[1], undefined, ' mL');
    // precipitation (limiting reagent)
    if (
      (m = t.match(
        /^([\d.]+) mL of ([\d.]+) mol L\^−1 (\S+)\(aq\) is mixed with ([\d.]+) mL of ([\d.]+) mol L\^−1 (\S+)\(aq\)\. What mass of (\S+)\(s\) can form/
      ))
    ) {
      const P = parseF(m[7]);
      const metal = Object.keys(P)[0];
      const anion = Object.keys(P).find(e => e !== metal && e !== 'O');
      const r1 = { n: (+m[1] * +m[2]) / 1000, f: parseF(m[3]) },
        r2 = { n: (+m[4] * +m[5]) / 1000, f: parseF(m[6]) };
      const cat = r1.f[metal] ? r1 : r2,
        an = r1.f[metal] ? r2 : r1;
      if (!cat.f[metal] || !an.f[anion]) return null;
      const units = Math.min((cat.n * cat.f[metal]) / P[metal], (an.n * an.f[anion]) / P[anion]);
      return cn(q, units * mm(P), undefined, ' g');
    }
    // two chlorides + excess AgNO3: solve for the mass of the first salt
    if (
      (m = t.match(
        /A ([\d.]+) g sample of a mixture of (\S+) and (\S+) reacts completely with excess AgNO3\(aq\)\. The AgCl that forms has a mass of ([\d.]+) g\. What is the percent by mass of (\S+) in the mixture/
      ))
    ) {
      const tot = +m[1],
        f1 = parseF(m[2]),
        f2 = parseF(m[3]),
        nCl = +m[4] / mm('AgCl');
      // x/M1·c1 + (tot − x)/M2·c2 = nCl
      const a = f1.Cl / mm(f1),
        b = f2.Cl / mm(f2);
      const pctOf = (T, AG) => {
        const x = (AG / mm('AgCl') - T * b) / (a - b);
        const p = (x / T) * 100;
        return m[5] === m[3] ? 100 - p : p;
      };
      if (m[5] !== m[2] && m[5] !== m[3]) return null;
      const pct = pctOf(tot, +m[4]);
      if (pct < 0 || pct > 100) return `data give ${pct.toFixed(1)} % (impossible mixture)`;
      // The masses are rounded in the prompt (last digit shown), so allow the spread that rounding causes
      const d = 0.5 * Math.pow(10, -(m[1].split('.')[1] || '').length),
        d2 = 0.5 * Math.pow(10, -(m[4].split('.')[1] || '').length);
      const spread = Math.max(
        ...[-1, 1].flatMap(i => [-1, 1].map(j => Math.abs(pctOf(tot + i * d, +m[4] + j * d2) - pct)))
      );
      // Data this coarse (e.g. a 1.3 g sample) would leave the answer undetermined.
      if (spread > 4) return `rounded data only fix the answer to ±${spread.toFixed(1)} %`;
      return cn(q, pct, Math.max(0.003, (spread + 0.5) / pct), ' %');
    }
    return null;
  });

  check('chem_green', q => {
    const t = strip(q.prompt);
    let m;
    if ((m = t.match(/% atom economy for making (\S+?):(.+?) Choose/))) {
      const eq = parseEq(m[2]);
      if (!eq) return null;
      const P = findSp(eq, m[1]);
      if (!P) return null;
      const re = eq.re.reduce((s, x) => s + x.c * mm(x.f), 0);
      return cn(q, ((P.c * mm(P.f)) / re) * 100, undefined, ' %');
    }
    if (
      (m = t.match(
        /process uses ([\d.]+) kg of reactants, reagents and solvents, plus ([\d.]+) kg of water, and makes ([\d.]+) kg of product/
      ))
    ) {
      return cn(q, (+m[1] - +m[3]) / +m[3], undefined);
    }
    if ((m = t.match(/Route A: AE ([\d.]+)%\. Route B: AE ([\d.]+)%/))) {
      if (+m[1] === +m[2]) return null;
      return markedMatches(
        q,
        new RegExp('^Route ' + (+m[1] > +m[2] ? 'A' : 'B') + '$'),
        'the route with the higher atom economy'
      );
    }
    if (/An addition reaction with 100% yield and no solvent has E-factor/.test(t)) return markedMatches(q, /^0$/, '0');
    if (/A larger E-factor means/.test(t)) return markedMatches(q, /more waste/, 'more waste per kg of product');
    if (/Atom economy can be calculated from/.test(t))
      return markedMatches(q, /balanced equation/, 'the balanced equation alone');
    return null;
  });

  check('chem_light', q => {
    const t = strip(q.prompt);
    const s = checkSpectrum(q, t);
    if (s !== undefined) return s;
    const r = lightForms(q, t);
    return r === undefined ? null : r;
  });

  const bohrForms = (q, t) => {
    let m;
    if ((m = t.match(/drops from n = (\d+) to n = (\d+)\. What is the wavelength of the emitted photon \(nm\)/))) {
      const ni = +m[1],
        nf = +m[2];
      return cn(q, 1e9 / (RY * (1 / (nf * nf) - 1 / (ni * ni))), undefined, ' nm');
    }
    if ((m = t.match(/Energy of the photon emitted when H goes from n = (\d+) to n = (\d+)\?/))) {
      const ni = +m[1],
        nf = +m[2];
      return cn(q, H * C * RY * (1 / (nf * nf) - 1 / (ni * ni)), undefined, ' J');
    }
    if ((m = t.match(/energy is needed to ionize an H atom from n = (\d+)\?/)))
      return cn(q, (H * C * RY) / (+m[1] * +m[1]), undefined, ' J');
    if ((m = t.match(/transition n = (\d+) → n = (\d+) belongs to which series/))) {
      const nf = Math.min(+m[1], +m[2]);
      const name = { 1: 'Lyman', 2: 'Balmer', 3: 'Paschen', 4: 'Brackett', 5: 'Pfund' }[nf];
      return name ? markedMatches(q, new RegExp('^' + name), name) : null;
    }
    return undefined;
  };
  check('chem_bohr', q => {
    const t = strip(q.prompt);
    for (const f of [checkSpectrum, lightForms, bohrForms]) {
      const r = f(q, t);
      if (r !== undefined) return r;
    }
    return null;
  });

  // ---------- quantum-number statements (shared by chem_qn and chem_debroglie) ----------
  const qnOK = txt => {
    const m = txt.match(/^\(n, ℓ, mℓ, mₛ\) = \((\d+), (\d+), (−?\d+), ([+−]?(?:\d|½))\) is an allowed set/);
    if (!m) return null;
    const n = +m[1],
      l = +m[2],
      ml = fnum(m[3]),
      ms = m[4].replace('−', '-').replace('½', '.5');
    return n >= 1 && l >= 0 && l < n && Math.abs(ml) <= l && (+ms === 0.5 || +ms === -0.5);
  };
  // true / false for a statement option, or undefined when I can't judge it
  const stmtTruth = txt => {
    const v = qnOK(txt);
    if (v !== null) return v;
    if (/uncertainty principle only applies because our measuring instruments are imperfect/.test(txt)) return false;
    return undefined;
  };
  const checkStatements = (q, t) => {
    const m = t.match(/^Which (one of the following statements is (true|false)|of the following statements are true)/);
    if (!m) return undefined;
    const want = m[2] === 'false' ? false : true;
    const os = options(q).filter(o => o.key !== 'nota');
    const tv = os.map(o => stmtTruth(o.text));
    if (tv.some(x => x === undefined)) return null;
    const good = os.filter((o, i) => tv[i] === want);
    if (q.sel) {
      const marked = os
        .filter(o => o.correct)
        .map(o => o.key)
        .sort()
        .join(',');
      const exp = good
        .map(o => o.key)
        .sort()
        .join(',');
      return marked === exp
        ? true
        : `marked ${marked || '(none)'}, but the ${want ? 'true' : 'false'} statements are ${exp || '(none)'}`;
    }
    if (isNota(q)) return good.length ? `"None of the above" marked but "${good[0].text}" is ${want}` : true;
    const mk = os.find(o => o.correct);
    if (!mk) return 'no option marked';
    if (stmtTruth(mk.text) !== want) return `marked statement is ${!want}: "${mk.text}"`;
    return good.length > 1 ? `${good.length} options are ${want}: ${good.map(o => o.text).join(' | ')}` : true;
  };
  check('chem_qn', q => {
    const t = strip(q.prompt);
    let m;
    const s = checkStatements(q, t);
    if (s !== undefined) return s;
    if ((m = t.match(/How many orbitals are in the n = (\d+) shell\?/))) return cn(q, +m[1] * +m[1], 1e-9);
    if ((m = t.match(/How many orbitals are in a subshell with ℓ = (\d+)/))) return cn(q, 2 * +m[1] + 1, 1e-9);
    if ((m = t.match(/Maximum number of electrons with n = (\d+)\?/))) return cn(q, 2 * +m[1] * +m[1], 1e-9);
    return null;
  });

  check('chem_debroglie', q => {
    const t = strip(q.prompt);
    let m;
    const s = checkStatements(q, t);
    if (s !== undefined) return s;
    if ((m = t.match(/de Broglie wavelength of a ([\d.]+) g ball moving at ([\d.]+) m\/s/)))
      return cn(q, H / ((+m[1] / 1000) * +m[2]), undefined, ' m');
    if (
      (m = t.match(/de Broglie wavelength of an electron \(m = ([\d.]+)×10⁻³¹ kg\) moving at ([\d.]+)×10\^(\d+) m\/s/))
    )
      return cn(q, H / (+m[1] * 1e-31 * +m[2] * Math.pow(10, +m[3])), undefined, ' m');
    if (
      (m = t.match(
        /Δv = ([\d.]+)(?:×10\^(\d+))? m\/s\. What is the minimum uncertainty in its position\? \(m = ([\d.]+) × 10⁻³¹ kg\)/
      ))
    ) {
      const dv = +m[1] * (m[2] ? Math.pow(10, +m[2]) : 1);
      return cn(q, H / (4 * Math.PI) / (+m[3] * 1e-31 * dv), undefined, ' m');
    }
    if (/Why can't an electron move in a fixed circular orbit/.test(t))
      return markedMatches(q, /position and momentum cannot both be known/, 'the uncertainty principle');
    return null;
  });

  // ---------- gases ----------
  const GAS_GENERIC = (q, t) => {
    let m;
    if ((m = t.match(/Graham's law: rate of effusion of (\S+) relative to (\S+) \(rate₁\/rate₂\)\?/)))
      return cn(q, Math.sqrt(mm(m[2]) / mm(m[1])), undefined);
    if ((m = t.match(/Root-mean-square speed of (\S+) at ([\d.]+) K\?/)))
      return cn(q, Math.sqrt((3 * R * +m[2]) / (mm(m[1]) / 1000)), undefined, ' m/s');
    if (
      (m = t.match(
        /n = ([\d.]+) mol, T = ([\d.]+) K, V = ([\d.]+) L and P = ([\d.]+) kPa\. What is its compressibility factor/
      ))
    )
      return cn(q, (+m[4] * +m[3]) / (+m[1] * R * +m[2]), undefined);
    if (/Which statement about an ideal gas is correct\?/.test(t))
      return markedMatches(q, /no attractions.*negligible volume/, 'no attractions and negligible volume');
    if (/constant b corrects for/.test(t))
      return markedMatches(q, /volume occupied by the gas molecules themselves/, "the molecules' own volume");
    if (/behave most (like an ideal gas|ideally)\?/.test(t))
      return markedMatches(q, /^High temperature and low pressure\.?$/, 'high T and low P');
    if (/measured volume of a real gas is larger than the ideal-gas prediction/.test(t))
      return markedMatches(q, /molecules' own volume/, "the molecules' own volume");
    if (/measured molar volume of a gas is a little smaller than the ideal-gas value/.test(t))
      return markedMatches(q, /attractions between molecules/, 'attractions between molecules');
    if (/Two different gases are at the same temperature\. Which quantity must be the same/.test(t))
      return markedMatches(q, /average kinetic energy/, 'the average kinetic energy');
    if (/Z > 1\. Which van der Waals correction/.test(t)) return markedMatches(q, /^b, /, 'b (molecular volume)');
    return undefined;
  };
  check('chem_kmt', q => {
    const r = GAS_GENERIC(q, strip(q.prompt));
    return r === undefined ? null : r;
  });

  const GASES = ['O2', 'CO2', 'H2', 'N2', 'NH3', 'Cl2', 'NO', 'NO2', 'CH4', 'SO2'];
  check('chem_gas', q => {
    const t = strip(q.prompt);
    const g = GAS_GENERIC(q, t);
    if (g !== undefined) return g;
    let m;
    // ideal gas law
    if ((m = t.match(/^Volume of ([\d.]+) mol of an ideal gas at ([\d.]+) °C and ([\d.]+) kPa\?/)))
      return cn(q, (+m[1] * R * (+m[2] + 273.15)) / +m[3], undefined, ' L');
    if ((m = t.match(/A ([\d.]+) g gas sample occupies ([\d.]+) L at ([\d.]+) °C and ([\d.]+) kPa\. Molar mass\?/)))
      return cn(q, (+m[1] * R * (+m[3] + 273.15)) / (+m[4] * +m[2]), 0.01, ' g/mol');
    if (
      (m = t.match(
        /A gas occupies ([\d.]+) L at ([\d.]+) °C and ([\d.]+) kPa\. Volume at ([\d.]+) °C and ([\d.]+) kPa\?/
      ))
    )
      return cn(q, (+m[3] * +m[1] * (+m[4] + 273.15)) / ((+m[2] + 273.15) * +m[5]), undefined, ' L');
    // volume ratios at constant T and P
    if (
      (m = t.match(
        /^(.+?→.+?) At constant temperature and pressure, how many litres of (\S+) are involved for every litre of (\S+)\?/
      ))
    ) {
      const eq = parseEq(m[1]);
      if (!eq) return null;
      const X = findSp(eq, m[2]),
        Y = findSp(eq, m[3]);
      if (!X || !Y) return null;
      return cn(q, X.c / Y.c, undefined, ' L');
    }
    // maximum volume from two gases
    if (
      (m = t.match(
        /^(.+?→.+?) What is the maximum volume of (\S+) that can form from ([\d.]+) L of (\S+) and ([\d.]+) L of (\S+)\?/
      ))
    ) {
      const eq = parseEq(m[1]);
      if (!eq) return null;
      const P = findSp(eq, m[2]),
        A = eq.re.find(x => sameF(x.f, parseF(m[4]))),
        B = eq.re.find(x => sameF(x.f, parseF(m[6])));
      if (!P) return null;
      if (!A || !B) return `${!A ? m[4] : m[6]} is not a reactant, so the question has no answer`;
      return cn(q, Math.min(+m[3] / A.c, +m[5] / B.c) * P.c, undefined, ' L');
    }
    // gas collected from a reaction of a solid, at stated P and T
    if (
      (m = t.match(
        /^(.+?→.+?) What volume of (\S+), measured at ([\d.]+) kPa and ([\d.]+) °C, is produced from ([\d.]+) g of (\S+)\?/
      ))
    ) {
      const eq = parseEq(m[1]);
      if (!eq) return null;
      const P = findSp(eq, m[2]),
        S = eq.re.find(x => sameF(x.f, parseF(m[6])));
      if (!P || !S) return null;
      const n = ((+m[5] / mm(S.f)) * P.c) / S.c;
      return cn(q, (n * R * (+m[4] + 273.15)) / +m[3], undefined, ' L');
    }
    if (
      (m = t.match(/^(.+?→.+?)\. What volume of gas forms from ([\d.]+) g of (\S+) at ([\d.]+) °C and ([\d.]+) kPa\?/))
    ) {
      const eq = parseEq(m[1]);
      if (!eq) return null;
      const gases = eq.pr.filter(x => GASES.some(gn => sameF(x.f, parseF(gn))));
      const S = eq.re.find(x => sameF(x.f, parseF(m[3])));
      if (gases.length !== 1 || !S) return null;
      const n = ((+m[2] / mm(S.f)) * gases[0].c) / S.c;
      return cn(q, (n * R * (+m[4] + 273.15)) / +m[5], undefined, ' L');
    }
    return null;
  });

  // ---------- electron configurations ----------
  check('chem_config', q => {
    const t = strip(q.prompt);
    let m;
    if (
      (m = t.match(
        /(?:What is the ground-state e|E|e)lectron configuration of ([A-Z][a-z]?)(?: \(Z = \d+\))?(?:\^(\d*)([+−-]))?\?/
      ))
    ) {
      const ch = m[3] ? (m[2] ? +m[2] : 1) * (m[3] === '+' ? 1 : -1) : 0;
      const want = ionConfig(m[1], ch);
      if (!want) return null;
      const os = options(q).filter(o => o.key !== 'nota');
      const occs = os.map(o => readConfig(o.text));
      if (occs.some(x => !x)) return null;
      const hits = os.filter((o, i) => sameOcc(occs[i], want));
      const show = Object.entries(want)
        .map(([k, v]) => k + '^' + v)
        .join(' ');
      if (isNota(q))
        return hits.length ? `"None of the above" is marked but "${hits[0].text}" is right (${show})` : true;
      const mk = os.find(o => o.correct);
      if (!mk) return 'no option marked';
      if (!sameOcc(readConfig(mk.text), want)) return `marked ${mk.text}, expected ${show}`;
      return hits.length > 1 ? `more than one option is ${show}: ${hits.map(o => o.text).join(' | ')}` : true;
    }
    if ((m = t.match(/In a ground-state (\w+) atom, how many electrons have n = (\d+)\?/))) {
      const occ = atomConfig(m[1]);
      if (!occ) return null;
      let c = 0;
      for (const sh in occ) if (+sh[0] === +m[2]) c += occ[sh];
      return cn(q, c, 1e-9);
    }
    if ((m = t.match(/In a ground-state (\w+) atom, how many electrons have mℓ = (−?\d+)\?/))) {
      const occ = atomConfig(m[1]);
      if (!occ) return null;
      const ml = fnum(m[2]);
      let c = 0;
      for (const sh in occ) {
        const l = LV[sh[1]],
          o = 2 * l + 1,
          e = occ[sh];
        if (Math.abs(ml) > l) continue;
        // a part-filled subshell has no single right answer (which orbitals the electrons use is a convention)
        if (e !== o && e !== 2 * o && e !== 0 && l > 0) return null;
        c += e === 2 * o ? 2 : e >= 1 ? (l === 0 ? e : 1) : 0;
      }
      return cn(q, c, 1e-9);
    }
    if ((m = t.match(/How many unpaired electrons does a ground-state (\w+) atom have\?/))) {
      const occ = atomConfig(m[1]);
      return occ ? cn(q, unpaired(occ), 1e-9) : null;
    }
    if ((m = t.match(/Which one of the following is (paramagnetic|diamagnetic) in its ground state\?/))) {
      const os = options(q).filter(o => o.key !== 'nota');
      const flags = os.map(o => {
        const s = species(o.text);
        if (!s) return null;
        const occ = ionConfig(s.sym, s.ch);
        return occ ? unpaired(occ) > 0 : null;
      });
      if (flags.some(f => f === null)) return null;
      const want = m[1] === 'paramagnetic';
      const good = os.filter((o, i) => flags[i] === want);
      if (isNota(q)) return good.length ? `"None of the above" marked but ${good[0].text} is ${m[1]}` : true;
      const mk = os.find(o => o.correct);
      if (!mk) return 'no option marked';
      if (!good.includes(mk)) return `marked ${mk.text}, which is not ${m[1]}`;
      return good.length > 1 ? `more than one option is ${m[1]}: ${good.map(o => o.text).join(' | ')}` : true;
    }
    if (
      /In which ionic compound do the cation and the anion have the same ground-state electron configuration\?/.test(t)
    ) {
      const CAT = { Li: 1, Na: 1, K: 1, Rb: 1, Mg: 2, Ca: 2, Sr: 2, Ba: 2, Al: 3 };
      const AN = { F: 1, Cl: 1, Br: 1, I: 1, O: 2, S: 2, Se: 2, N: 3, P: 3 };
      const os = options(q).filter(o => o.key !== 'nota');
      const iso = os.map(o => {
        const f = parseF(o.text);
        const ce = Object.keys(f).find(e => e in CAT),
          ae = Object.keys(f).find(e => e in AN);
        if (!ce || !ae || Object.keys(f).length !== 2) return null;
        return SYM.indexOf(ce) + 1 - CAT[ce] === SYM.indexOf(ae) + 1 + AN[ae];
      });
      if (iso.some(x => x === null)) return null;
      const good = os.filter((o, i) => iso[i]);
      if (isNota(q)) return good.length ? `"None of the above" marked but ${good[0].text} works` : true;
      const mk = os.find(o => o.correct);
      if (!mk || !good.includes(mk)) return `marked ${mk && mk.text}, which is not isoelectronic`;
      return good.length > 1 ? `more than one option works: ${good.map(o => o.text).join(' | ')}` : true;
    }
    return null;
  });

  // ---------- CHEM 120L ----------
  const supVal = s => s.replace(/[⁰¹²³⁴-⁹⁻]/g, c => SUPCH[c]);
  const sigFigs = txt => {
    let s = supVal(txt).replace(/−/g, '-').replace(/\s/g, '');
    const m = s.match(/^(-?[\d.]+)×10\^?(-?\d+)$/);
    if (m) s = m[1];
    s = s.replace(/^[−-]/, '');
    const digits = s.replace('.', '');
    const lead = digits.match(/^0*/)[0].length;
    let core = digits.slice(lead);
    if (!s.includes('.')) core = core.replace(/0+$/, '');
    return core.length;
  };
  // The marked option must read exactly this text (so 8.0 and 8 differ); no other option may
  const exactText = (q, want) => {
    const os = options(q);
    const mk = os.find(o => o.correct);
    if (!mk) return 'no option marked';
    if (mk.text !== want) return `marked ${mk.text}, expected ${want}`;
    return os.filter(o => o.text === want).length > 1 ? `more than one option reads ${want}` : true;
  };
  const decimalsOf = u => Math.max(0, Math.round(-Math.log10(u)));
  check('chlab_sig', q => {
    const t = strip(q.prompt);
    let m;
    if ((m = t.match(/How many significant figures are in (.+?)\?$/))) return cn(q, sigFigs(m[1]), 1e-9);
    if ((m = t.match(/A student multiplies ([\d.]+) by ([\d.]+)\. How should the result be reported/))) {
      const sf = Math.min(sigFigs(m[1]), sigFigs(m[2]));
      return exactText(q, (+m[1] * +m[2]).toPrecision(sf));
    }
    if (
      (m = t.match(
        /A student adds ([\d.]+) g and ([\d.]+) g \(measured to ±([\d.]+) g\)\. How should the total be reported/
      ))
    )
      return exactText(q, (+m[1] + +m[2]).toFixed(decimalsOf(+m[3])));
    return null;
  });

  const CU_SERIES = { 'Cu(NO₃)₂': 'Cu(NO3)2', 'Cu(OH)₂': 'Cu(OH)2', CuO: 'CuO', 'CuSO₄': 'CuSO4' };
  check('chlab_cucalc', q => {
    const t = strip(q.prompt);
    let m;
    if ((m = t.match(/starts with ([\d.]+) g of copper wire and recovers ([\d.]+) g of copper.*percent recovery/)))
      return cn(q, (+m[2] / +m[1]) * 100, undefined, ' %');
    if (
      (m = t.match(
        /Starting from ([\d.]+) g of Cu, what is the theoretical mass of (\S+) in the copper reaction series/
      ))
    ) {
      const f = CU_SERIES[m[2]];
      if (!f) return null;
      return cn(q, (+m[1] / AM.Cu) * mm(f), undefined, ' g');
    }
    if ((m = t.match(/percent atom economy for this step, with (\S+) as the desired product\?(.+?) Choose/))) {
      const eq = parseEq(m[2]);
      if (!eq) return null;
      const P = findSp(eq, m[1]);
      if (!P) return null;
      return cn(q, ((P.c * mm(P.f)) / eq.re.reduce((s, x) => s + x.c * mm(x.f), 0)) * 100, undefined, ' %');
    }
    return null;
  });

  // The direction a procedural slip pushes a calculated result: [pattern, target, effect]
  const SLIPS = [
    [/spilled after weighing but before titrating/, /molar mass of the unknown acid/, 'higher'],
    [/Extra DI water was used to dissolve the unknown acid/, /molar mass of the unknown acid/, 'unchanged'],
    [/endpoint was overshot when titrating the unknown acid/, /molar mass of the unknown acid/, 'lower'],
    [/burette was rinsed with DI water but not with NaOH/, /calculated NaOH concentration/, 'lower'],
    [/air bubble in the burette tip disappeared/, /calculated NaOH concentration/, 'lower']
  ];
  check('chlab_titcalc', q => {
    const t = strip(q.prompt);
    let m;
    if (
      (m = t.match(
        /A ([\d.]+) g sample of an unknown (mono|di|tri)protic acid needs ([\d.]+) mL of ([\d.]+) mol L\^−1 NaOH/
      ))
    ) {
      const n = { mono: 1, di: 2, tri: 3 }[m[2]];
      return cn(q, (+m[1] * n) / ((+m[3] / 1000) * +m[4]), undefined, ' g/mol');
    }
    if (
      (m = t.match(
        /([\d.]+) g of oxalic acid dihydrate \(H₂C₂O₄·2H₂O, ([\d.]+) g\/mol\) is dissolved and diluted to ([\d.]+) mL\. A ([\d.]+) mL portion needs ([\d.]+) mL of NaOH/
      ))
    ) {
      const molOx = ((+m[1] / +m[2]) * +m[4]) / +m[3];
      return cn(q, (2 * molOx) / (+m[5] / 1000), undefined, ' mol/L');
    }
    for (const [p, target, effect] of SLIPS) {
      if (p.test(t) && target.test(t)) {
        const want = { higher: 'It is higher.', lower: 'It is lower.', unchanged: 'It is unchanged.' }[effect];
        return markedMatches(q, new RegExp('^' + want.replace('.', '\\.') + '$'), want);
      }
    }
    return null;
  });

  check('chlab_chrcalc', q => {
    const t = strip(q.prompt);
    let m;
    const calc = (vs, vn, cn) => ((vn / 1000) * cn) / 2 / (vs / 1000); // mol/L of Cu²⁺ (each releases 2 H⁺)
    if (
      (m = t.match(
        /A ([\d.]+) mL sample containing Cu²⁺.*eluate needs ([\d.]+) mL of ([\d.]+) mol L\^−1 NaOH.*What is \[Cu²⁺\]/
      ))
    )
      return cn(q, calc(+m[1], +m[2], +m[3]), undefined, ' mol/L');
    if (
      (m = t.match(
        /eluate from a ([\d.]+) mL Cu²⁺ sample needs ([\d.]+) mL of ([\d.]+) mol L\^−1 NaOH\. What is the copper concentration in mg\/L/
      ))
    )
      return cn(q, calc(+m[1], +m[2], +m[3]) * AM.Cu * 1000, undefined, ' mg/L');
    return null;
  });

  check('chlab_accalc', q => {
    const t = strip(q.prompt);
    let m;
    if (
      (m = t.match(
        /theoretical yield of acetaminophen is ([\d.]+) g and ([\d.]+) g of dry, pure product is recovered\. What is the percent yield/
      ))
    )
      return cn(q, (+m[2] / +m[1]) * 100, undefined, ' %');
    if (
      (m = t.match(
        /\(([\d.]+) g\/mol\) reacts 1 : 1 with acetic anhydride \(([\d.]+) g\/mol, density ([\d.]+) g\/mL\) to give acetaminophen \(([\d.]+) g\/mol\)\. Using ([\d.]+) g of \S+ and ([\d.]+) mL of acetic anhydride/
      ))
    ) {
      const n1 = +m[5] / +m[1],
        n2 = (+m[6] * +m[3]) / +m[2];
      return cn(q, Math.min(n1, n2) * +m[4], undefined, ' g');
    }
    return null;
  });

  check('chlab_emcalc', q => {
    const t = strip(q.prompt);
    let m;
    if (
      (m = t.match(
        /RH = ([\d.]+) × 10⁷ m⁻¹, what wavelength is emitted when a hydrogen electron falls from n = (\d+) to n = (\d+)/
      ))
    ) {
      const ni = +m[2],
        nf = +m[3];
      return cn(q, 1e9 / (RY * (1 / (nf * nf) - 1 / (ni * ni))), undefined, ' nm');
    }
    if ((m = t.match(/A line has a wavenumber of ([\d.]+) cm⁻¹\. What is its wavelength in nm/)))
      return cn(q, 1e7 / +m[1], undefined, ' nm');
    if ((m = t.match(/Convert a wavelength of ([\d.]+) nm to a wavenumber in cm⁻¹/)))
      return cn(q, 1e7 / +m[1], undefined, ' cm^-1');
    if ((m = t.match(/hydrogen line from n = (\d+) to n = (\d+) at ([\d.]+) nm\. What experimental value of RH/))) {
      const ni = +m[1],
        nf = +m[2];
      return cn(q, 1e9 / (+m[3] * (1 / (nf * nf) - 1 / (ni * ni))), undefined, ' m^-1');
    }
    return null;
  });
}
