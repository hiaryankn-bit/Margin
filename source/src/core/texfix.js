// ===== Math display: turn LaTeX and caret notation into real symbols, everywhere =====
// Handles $…$, \( \), \[ \], \frac, \sqrt, ^{…}, ^(…), _{…}, Greek letters, relations, \mathbb, \text, \ce{…}
// and the app's own a^(p−1) style. Runs on text nodes as they appear, so AI answers, lessons, questions,
// notes and the reader all get the same treatment. Code, inputs and editors are left alone.
const TX_SYM = {
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  varepsilon: 'ε',
  zeta: 'ζ',
  eta: 'η',
  theta: 'θ',
  vartheta: 'ϑ',
  iota: 'ι',
  kappa: 'κ',
  lambda: 'λ',
  mu: 'μ',
  nu: 'ν',
  xi: 'ξ',
  pi: 'π',
  varpi: 'ϖ',
  rho: 'ρ',
  varrho: 'ϱ',
  sigma: 'σ',
  varsigma: 'ς',
  tau: 'τ',
  upsilon: 'υ',
  phi: 'φ',
  varphi: 'φ',
  chi: 'χ',
  psi: 'ψ',
  omega: 'ω',
  Gamma: 'Γ',
  Delta: 'Δ',
  Theta: 'Θ',
  Lambda: 'Λ',
  Xi: 'Ξ',
  Pi: 'Π',
  Sigma: 'Σ',
  Upsilon: 'Υ',
  Phi: 'Φ',
  Psi: 'Ψ',
  Omega: 'Ω',
  hbar: 'ħ',
  ell: 'ℓ',
  cdot: '·',
  times: '×',
  div: '÷',
  pm: '±',
  mp: '∓',
  ast: '∗',
  star: '⋆',
  circ: '∘',
  bullet: '•',
  cdots: '⋯',
  ldots: '…',
  dots: '…',
  vdots: '⋮',
  ddots: '⋱',
  le: '≤',
  leq: '≤',
  leqslant: '≤',
  ge: '≥',
  geq: '≥',
  geqslant: '≥',
  ne: '≠',
  neq: '≠',
  approx: '≈',
  simeq: '≃',
  cong: '≅',
  equiv: '≡',
  sim: '∼',
  propto: '∝',
  ll: '≪',
  gg: '≫',
  mid: '|',
  nmid: '∤',
  parallel: '∥',
  perp: '⊥',
  angle: '∠',
  degree: '°',
  in: '∈',
  notin: '∉',
  ni: '∋',
  subset: '⊂',
  subseteq: '⊆',
  supset: '⊃',
  supseteq: '⊇',
  cup: '∪',
  cap: '∩',
  setminus: '∖',
  emptyset: '∅',
  varnothing: '∅',
  forall: '∀',
  exists: '∃',
  nexists: '∄',
  neg: '¬',
  lnot: '¬',
  land: '∧',
  wedge: '∧',
  lor: '∨',
  vee: '∨',
  to: '→',
  rightarrow: '→',
  leftarrow: '←',
  gets: '←',
  Rightarrow: '⇒',
  implies: '⇒',
  Leftarrow: '⇐',
  impliedby: '⇐',
  Leftrightarrow: '⇔',
  iff: '⇔',
  leftrightarrow: '↔',
  mapsto: '↦',
  uparrow: '↑',
  downarrow: '↓',
  longrightarrow: '⟶',
  rightleftharpoons: '⇌',
  infty: '∞',
  partial: '∂',
  nabla: '∇',
  sum: 'Σ',
  prod: '∏',
  int: '∫',
  iint: '∬',
  oint: '∮',
  lfloor: '⌊',
  rfloor: '⌋',
  lceil: '⌈',
  rceil: '⌉',
  langle: '⟨',
  rangle: '⟩',
  lvert: '|',
  rvert: '|',
  vert: '|',
  Vert: '‖',
  quad: '  ',
  qquad: '    ',
  prime: '′',
  therefore: '∴',
  because: '∵',
  checkmark: '✓',
  lim: 'lim',
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  sec: 'sec',
  csc: 'csc',
  cot: 'cot',
  arcsin: 'arcsin',
  arccos: 'arccos',
  arctan: 'arctan',
  sinh: 'sinh',
  cosh: 'cosh',
  tanh: 'tanh',
  ln: 'ln',
  log: 'log',
  exp: 'exp',
  max: 'max',
  min: 'min',
  sup: 'sup',
  inf: 'inf',
  gcd: 'gcd',
  lcm: 'lcm',
  det: 'det',
  arg: 'arg',
  deg: 'deg',
  limsup: 'lim sup',
  liminf: 'lim inf',
  bmod: 'mod'
};
const TX_BB = { R: 'ℝ', Z: 'ℤ', N: 'ℕ', Q: 'ℚ', C: 'ℂ', P: 'ℙ' };
const TX_SUP = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '−': '⁻',
  '-': '⁻',
  'n': 'ⁿ',
  'i': 'ⁱ'
};
const txEsc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Parse a TeX-ish string into HTML. p = position object.
function txParse(s, p, stop) {
  let out = '';
  while (p.i < s.length) {
    const c = s[p.i];
    if (stop && stop.includes(c)) break;
    if (c === '{') {
      p.i++;
      out += txParse(s, p, '}');
      p.i++;
      continue;
    }
    if (c === '}') {
      p.i++;
      continue;
    }
    if (c === '\\') {
      out += txCmd(s, p);
      continue;
    }
    if ((c === '^' || c === '_') && p.i > 0) {
      p.i++;
      const arg = txArg(s, p, c === '^');
      if (arg == null) {
        out += txEsc(c);
        continue;
      }
      if (c === '^' && /^(∘|°|\\circ)$/.test(arg.raw)) {
        out += '°';
        continue;
      }
      out += `<${c === '^' ? 'sup' : 'sub'}>${arg.html}</${c === '^' ? 'sup' : 'sub'}>`;
      continue;
    }
    if (c === '-' && s[p.i + 1] === '>') {
      out += '→';
      p.i += 2;
      continue;
    }
    if (c === '<' && s.startsWith('<=>', p.i)) {
      out += '⇌';
      p.i += 3;
      continue;
    }
    if (c === '~') {
      out += ' ';
      p.i++;
      continue;
    }
    if (c === '&') {
      out += ' ';
      p.i++;
      continue;
    }
    out += txEsc(c);
    p.i++;
  }
  return out;
}
function txGroup(s, p) {
  // after '{'
  p.i++;
  const st = p.i;
  const h = txParse(s, p, '}');
  const raw = s.slice(st, p.i);
  p.i++;
  return { html: h, raw };
}
function txArg(s, p, isSup) {
  const c = s[p.i];
  if (c == null) return null;
  if (c === '{') return txGroup(s, p);
  if (c === '(' && isSup) {
    let d = 0,
      j = p.i;
    for (; j < s.length; j++) {
      if (s[j] === '(') d++;
      else if (s[j] === ')') {
        d--;
        if (d === 0) break;
      }
    }
    if (j >= s.length) return null;
    const inner = s.slice(p.i + 1, j);
    p.i = j + 1;
    return { html: txParse(inner, { i: 0 }), raw: inner };
  }
  if (c === '\\') {
    const st = p.i;
    const h = txCmd(s, p);
    return { html: h, raw: s.slice(st, p.i) };
  }
  let m = s
    .slice(p.i)
    .match(isSup ? /^[−-]?(\d+(\.\d+)?|[A-Za-zα-ωΑ-Ω∞∗*′'+−-])/ : /^(\d+|[A-Za-zα-ωΑ-Ω])(?![A-Za-z])/);
  if (!m) return null;
  p.i += m[0].length;
  return { html: txEsc(m[0].replace(/^-/, '−')), raw: m[0] };
}
function txCmd(s, p) {
  p.i++;
  const m = s.slice(p.i).match(/^([A-Za-z]+|.)/);
  if (!m) return '';
  const n = m[1];
  p.i += n.length;
  const arg = () => {
    while (s[p.i] === ' ') p.i++;
    return s[p.i] === '{' ? txGroup(s, p) : txArg(s, p, false) || { html: '', raw: '' };
  };
  if (n === 'frac' || n === 'dfrac' || n === 'tfrac' || n === 'cfrac') {
    const a = arg(),
      b = arg();
    return `<span class="fr"><span>${a.html}</span><span>${b.html}</span></span>`;
  }
  if (n === 'sqrt') {
    let idx = '';
    if (s[p.i] === '[') {
      const j = s.indexOf(']', p.i);
      idx = s.slice(p.i + 1, j);
      p.i = j + 1;
    }
    const a = arg();
    return `${idx ? `<sup>${txEsc(idx)}</sup>` : ''}√<span class="ovl">${a.html}</span>`;
  }
  if (n === 'mathbb' || n === 'Bbb') {
    const a = arg();
    return TX_BB[a.raw.trim()] || a.html;
  }
  if (
    [
      'text',
      'mathrm',
      'textrm',
      'operatorname',
      'mbox',
      'textnormal',
      'mathit',
      'textit',
      'mathsf',
      'mathcal'
    ].includes(n)
  ) {
    const a = arg();
    return a.html;
  }
  if (['mathbf', 'textbf', 'boldsymbol', 'bm'].includes(n)) {
    const a = arg();
    return `<b>${a.html}</b>`;
  }
  if (n === 'vec' || n === 'overrightarrow') {
    const a = arg();
    return `${a.html}⃗`;
  }
  if (n === 'hat' || n === 'widehat') {
    const a = arg();
    return `${a.html}̂`;
  }
  if (n === 'bar' || n === 'overline') {
    const a = arg();
    return `<span class="ovl">${a.html}</span>`;
  }
  if (n === 'dot') {
    const a = arg();
    return `${a.html}̇`;
  }
  if (n === 'ddot') {
    const a = arg();
    return `${a.html}̈`;
  }
  if (n === 'tilde') {
    const a = arg();
    return `${a.html}̃`;
  }
  if (n === 'pmod') {
    const a = arg();
    return `${/\s$/.test(s.slice(0, p.i - 5)) ? '' : ' '}(mod ${a.html})`;
  }
  if (n === 'ce') {
    const a = arg();
    return txCe(a.raw);
  }
  if (
    n === 'left' ||
    n === 'right' ||
    n === 'big' ||
    n === 'Big' ||
    n === 'bigg' ||
    n === 'Bigg' ||
    n === 'bigl' ||
    n === 'bigr' ||
    n === 'Bigl' ||
    n === 'Bigr'
  ) {
    if (s[p.i] === '.') p.i++;
    return '';
  }
  if (n === 'displaystyle' || n === 'textstyle' || n === 'limits' || n === 'nolimits' || n === 'begin' || n === 'end') {
    if ((n === 'begin' || n === 'end') && s[p.i] === '{') txGroup(s, p);
    return '';
  }
  if (n === ',' || n === ';' || n === ':' || n === '!' || n === ' ') return n === '!' ? '' : ' ';
  if (n === '\\') return ' ';
  if ('{}$%&#_|'.includes(n)) return txEsc(n === '|' ? '‖' : n);
  if (n in TX_SYM) {
    const v = TX_SYM[n];
    return /^[a-z]/.test(v) && /[A-Za-z]/.test(s[p.i] || '') ? v + ' ' : v;
  }
  return txEsc(n);
}
function txCe(raw) {
  return txEsc(raw)
    .replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>')
    .replace(/\^\{?([0-9]*[+\-−])\}?/g, '<sup>$1</sup>')
    .replace(/&lt;=&gt;/g, '⇌')
    .replace(/-&gt;/g, '→');
}
// Does a plain-text chunk contain anything worth converting?
const TX_TRIG = /\\[A-Za-z(\[]|\$[^$]|[A-Za-z0-9)\]}′'αβγθπωμλσφ]\^[({\w\-−∗*]|[A-Za-z)}][_][{A-Za-z0-9]|\^\{/;
function texText(t) {
  if (!TX_TRIG.test(t)) return null;
  // Delimiters: keep money like "$20 and $30" untouched
  const mm = a => '\u0002' + mm0(a) + '\u0003';
  const mm0 = a => a.replace(/(^|[\w)}\]\s])-(?=[\s\w(\\{])/g, '$1−').replace(/([A-Za-z)])'/g, '$1′');
  let s = t
    .replace(/\$\$([\s\S]+?)\$\$/g, (m, a) => mm(a))
    .replace(/\\\[([\s\S]+?)\\\]/g, (m, a) => mm(a))
    .replace(/\\\(([\s\S]+?)\\\)/g, (m, a) => mm(a))
    .replace(/\$([^$\n]{1,300}?)\$/g, (m, a) => (/[\\^_{}=]|^[A-Za-z]$|^[A-Za-z][\s,]/.test(a) ? mm(a) : m));
  // single-letter subscripts only before a non-letter, so file_names stay as they are
  s = s
    .replace(/[\w.-]*_[\w.-]*\.(pdf|png|jpe?g|gif|txt|docx?|pptx?|xlsx?|csv|md|html?|mp4|mov)\b/gi, m =>
      m.replace(/_/g, '\u0000')
    )
    .replace(/\w+_\w+_[\w_]+/g, m => m.replace(/_/g, '\u0000'))
    .replace(/https?:\/\/\S+|\S+@\S+\.\w+/g, m => m.replace(/[_^]/g, c => (c === '_' ? '\u0000' : '\u0001')));
  s = s
    .replace(/([A-Za-z)}])_([A-Za-z])(?=[A-Za-z])/g, '$1\u0000$2')
    .replace(/([A-Za-z)}])_(\d+)(?=[A-Za-z])/g, '$1\u0000$2');
  const h = txParse(s, { i: 0 })
    .replace(/\u0000/g, '_').replace(/\u0002/g, '<span class="tx">').replace(/\u0003/g, '</span>')
    .replace(/\u0001/g, '^');
  return h === txEsc(t) ? null : h;
}
const TX_SKIP = new Set([
  'SCRIPT',
  'STYLE',
  'TEXTAREA',
  'INPUT',
  'CODE',
  'PRE',
  'KBD',
  'SVG',
  'svg',
  'TEXT',
  'TITLE',
  'OPTION',
  'SELECT'
]);
function texNode(n) {
  const t = n.nodeValue;
  if (!t || t.length > 20000) return;
  const h = texText(t);
  if (h == null) return;
  const tpl = document.createElement('template');
  tpl.innerHTML = h;
  n.parentNode.replaceChild(tpl.content, n);
}
function texWalk(root) {
  if (!root) return;
  if (root.nodeType === 3) {
    const pe = root.parentElement;
    if (pe && !texSkip(pe)) texNode(root);
    return;
  }
  if (root.nodeType !== 1 || texSkip(root)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: x =>
      texSkip(x.parentElement)
        ? NodeFilter.FILTER_REJECT
        : TX_TRIG.test(x.nodeValue)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_SKIP
  });
  const list = [];
  while (w.nextNode()) list.push(w.currentNode);
  list.forEach(texNode);
}
function texSkip(el) {
  for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
    if (TX_SKIP.has(e.tagName) || e.isContentEditable || e.classList.contains('notex')) return true;
  }
  return false;
}
let TX_OBS = null;
function texInit() {
  if (TX_OBS || typeof MutationObserver === 'undefined' || !document.body) return;
  texWalk(document.body);
  TX_OBS = new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === 'characterData') texWalk(m.target);
      else m.addedNodes.forEach(texWalk);
    }
  });
  TX_OBS.observe(document.body, { childList: true, subtree: true, characterData: true });
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', texInit);
  else setTimeout(texInit, 0);
}
