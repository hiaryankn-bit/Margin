// ================= Written section of a final simulation =================
// Work on paper under the same clock, photograph it, and the tutor marks each problem with the course rubric.
// Problems are original and generated from parameters. ref = a reference answer given to the marker only.
const lcm2 = (a, b) => (a / gcd(a, b)) * b;
const g9 = () => R(2, 9);
const WBANK = {
  m135: [
    () => {
      const x = g9(),
        y = g9();
      return { q: `Prove that for all integers a, b and c, if a ∣ b and a ∣ c, then a ∣ (${x}b − ${y}c).`, pts: 4 };
    },
    () =>
      pick([
        { q: 'Prove by induction that 1 + 3 + 5 + ⋯ + (2n − 1) = n² for every n ∈ ℕ.', pts: 6 },
        { q: 'Prove by induction that 1² + 2² + ⋯ + n² = n(n + 1)(2n + 1)/6 for every n ∈ ℕ.', pts: 6 },
        (() => {
          const a = R(3, 9);
          return { q: `Prove by induction that ${a - 1} ∣ (${a}ⁿ − 1) for every n ∈ ℕ.`, pts: 6 };
        })()
      ]),
    () => {
      let a, b, c;
      do {
        a = R(6, 40);
        b = R(6, 40);
      } while (gcd(a, b) === 1 || gcd(a, b) === Math.min(a, b));
      c = gcd(a, b) * R(2, 9);
      const [g, x0, y0] = egcd(a, b),
        k = c / g;
      return {
        q: `Find all integer solutions to ${a}x + ${b}y = ${c}. Justify each step.`,
        pts: 6,
        ref: `gcd = ${g}; one solution x = ${x0 * k}, y = ${y0 * k}; all solutions x = ${x0 * k} + ${b / g}n, y = ${y0 * k} − ${a / g}n, n ∈ ℤ.`
      };
    },
    () => {
      const P = [3, 5, 7, 11],
        [m1, m2] = shuffle(P).slice(0, 2),
        r1 = R(1, m1 - 1),
        r2 = R(1, m2 - 1);
      let x = 0;
      while (x % m1 !== r1 || x % m2 !== r2) x++;
      return {
        q: `Find all integers x with x ≡ ${r1} (mod ${m1}) and x ≡ ${r2} (mod ${m2}). Justify your answer.`,
        pts: 5,
        ref: `x ≡ ${x} (mod ${m1 * m2}) by the Chinese Remainder Theorem.`
      };
    },
    () => ({ q: 'Prove that if p is prime, a ∈ ℤ and p ∣ a², then p ∣ a.', pts: 4 }),
    () => {
      const p = pick([2, 3, 5, 7]);
      return { q: `Prove that √${p} is irrational.`, pts: 5 };
    },
    () =>
      pick([
        { q: 'Prove that for all sets A, B and C, A ∖ (B ∪ C) = (A ∖ B) ∩ (A ∖ C).', pts: 5 },
        { q: 'Prove or disprove: for all sets A, B and C, if A ∩ B ⊆ C, then A ⊆ C.', pts: 4 },
        { q: 'Prove that for all sets A and B, A ⊆ B if and only if A ∩ B = A.', pts: 5 }
      ]),
    () => {
      const n = pick([3, 4, 6]),
        r = pick([1, 8, 16, 27]);
      return {
        q: `Find all z ∈ ℂ with z${n === 3 ? '³' : n === 4 ? '⁴' : '⁶'} = −${r}. Give your answers in polar form and justify.`,
        pts: 6
      };
    },
    () => {
      const p = pick([7, 11, 13, 17]),
        a = R(2, p - 1),
        e = R(200, 999);
      return {
        q: `Use Fermat’s Little Theorem to find the remainder when ${a}<sup>${e}</sup> is divided by ${p}.`,
        pts: 5,
        ref: `${powmod(a, e, p)}`
      };
    },
    () => {
      const [m, r] = pick([
        [3, 2],
        [4, 2],
        [4, 3],
        [5, 2],
        [5, 3],
        [8, 5]
      ]);
      return { q: `Prove that there is no integer x with x² ≡ ${r} (mod ${m}).`, pts: 4 };
    },
    () => {
      const [p, q] = shuffle([5, 7, 11, 13]).slice(0, 2),
        f = (p - 1) * (q - 1);
      let e;
      do e = R(3, f - 1);
      while (gcd(e, f) !== 1);
      const d = inv(e, f),
        M = R(2, p * q - 1),
        C = powmod(M, e, p * q);
      return {
        q: `In RSA with p = ${p}, q = ${q} and e = ${e}: find d, then decrypt the ciphertext C = ${C}. Show your work.`,
        pts: 6,
        ref: `n = ${p * q}, φ(n) = ${f}, d = ${d}, M = ${M}.`
      };
    }
  ],
  m137: [
    () => {
      const a = R(1, 7),
        b = R(1, 9),
        c = R(1, 7),
        d = R(1, 9);
      return {
        q: `Prove directly from the definition that lim<sub>n→∞</sub> (${a}n + ${b})/(${c}n + ${d}) = ${frac2(a, c)}.`,
        pts: 6
      };
    },
    () => {
      const a = R(1, 5);
      return { q: `Prove from the ε–δ definition that lim<sub>x→${a}</sub> x² = ${a * a}.`, pts: 6 };
    },
    () =>
      pick([
        {
          q: 'Use the Squeeze Theorem to evaluate lim<sub>x→0</sub> x² cos(1/x). Justify each inequality.',
          pts: 4,
          ref: '0'
        },
        {
          q: 'Use the Squeeze Theorem to evaluate lim<sub>x→∞</sub> (sin x + 2)/x. Justify each inequality.',
          pts: 4,
          ref: '0'
        }
      ]),
    () => {
      const a = R(1, 6),
        b = R(2, 9);
      return {
        q: `Show that x³ + ${a}x − ${b} = 0 has a solution in the interval [0, 2]. Name the theorem you use and check its hypotheses.`,
        pts: 5
      };
    },
    () => {
      const a = R(1, 9);
      return pick([
        {
          q: `Use the limit definition of the derivative to find f′(x) for f(x) = 1/(x + ${a}).`,
          pts: 5,
          ref: `−1/(x + ${a})²`
        },
        {
          q: `Use the limit definition of the derivative to find f′(x) for f(x) = √(x + ${a}).`,
          pts: 5,
          ref: `1/(2√(x + ${a}))`
        }
      ]);
    },
    () => {
      const a = R(1, 4),
        b = R(1, 6);
      return {
        q: `Find all values of k that make f continuous everywhere, where f(x) = kx + ${b} for x &lt; ${a} and f(x) = x² − k for x ≥ ${a}. Justify.`,
        pts: 5,
        ref: `k = ${frac2(a * a - b, a + 1)}`
      };
    },
    () => {
      const s = pick([4, 9, 16, 25, 36, 49]),
        dx = pick([1, 2, -1]);
      return {
        q: `Find the linear approximation L(x) of f(x) = √x at a = ${s}, and use it to estimate √${s + dx}.`,
        pts: 4,
        ref: `L(x) = ${Math.sqrt(s)} + (x − ${s})/${2 * Math.sqrt(s)}; estimate ${Math.sqrt(s)} ${dx > 0 ? '+' : '−'} ${frac2(Math.abs(dx), 2 * Math.sqrt(s))}`
      };
    },
    () => {
      const c = pick([2, 6, 12, 20]),
        L = (1 + Math.sqrt(1 + 4 * c)) / 2;
      return {
        q: `Let a₁ = 1 and a<sub>n+1</sub> = √(${c} + a<sub>n</sub>). Prove that the sequence is increasing and bounded above, and find its limit.`,
        pts: 8,
        ref: `limit ${L}`
      };
    },
    () => ({ q: 'Use the Mean Value Theorem to prove that |sin a − sin b| ≤ |a − b| for all real a and b.', pts: 5 }),
    () => {
      const a = R(1, 3),
        lo = -R(1, 3),
        hi = R(2, 4);
      return {
        q: `Find the absolute maximum and minimum of f(x) = x³ − ${3 * a * a}x on [${minus(lo)}, ${hi}]. Justify.`,
        pts: 6
      };
    }
  ],
  phys: [
    () => {
      const h = R(10, 40),
        v = R(10, 25),
        th = pick([20, 30, 40, 50]);
      return {
        q: `A ball is launched from the top of a ${h} m cliff at ${v} m/s, ${th}° above the horizontal. Ignore air resistance. Find (a) the time until it lands on the flat ground below, (b) how far from the base of the cliff it lands, and (c) its speed just before landing.`,
        pts: 15,
        ref: (() => {
          const vx = v * Math.cos((th * Math.PI) / 180),
            vy = v * Math.sin((th * Math.PI) / 180),
            t = (vy + Math.sqrt(vy * vy + 2 * 9.8 * h)) / 9.8;
          return `t = ${sig(t, 3)} s, x = ${sig(vx * t, 3)} m, speed = ${sig(Math.sqrt(v * v + 2 * 9.8 * h), 3)} m/s (g = 9.8 m/s²)`;
        })()
      };
    },
    () => {
      const th = pick([20, 25, 30, 35]),
        mu = R(10, 30) / 100,
        d = R(2, 8);
      const a = 9.8 * (Math.sin((th * Math.PI) / 180) - mu * Math.cos((th * Math.PI) / 180));
      return {
        q: `A block is released from rest on a ${th}° ramp with coefficient of kinetic friction ${mu}. Draw a free-body diagram, then find (a) its acceleration and (b) its speed after sliding ${d} m.`,
        pts: 15,
        ref: `a = ${sig(a, 3)} m/s², v = ${sig(Math.sqrt(2 * a * d), 3)} m/s`
      };
    },
    () => {
      const m1 = R(2, 6),
        m2 = m1 + R(1, 5);
      const a = ((m2 - m1) * 9.8) / (m1 + m2),
        T = (2 * m1 * m2 * 9.8) / (m1 + m2);
      return {
        q: `Masses of ${m1} kg and ${m2} kg hang on either side of a light, frictionless pulley. Draw free-body diagrams and find (a) the acceleration of the masses and (b) the tension in the string.`,
        pts: 15,
        ref: `a = ${sig(a, 3)} m/s², T = ${sig(T, 3)} N`
      };
    },
    () => {
      const m = R(1, 5) / 2,
        k = R(200, 900),
        h = R(5, 30) / 10;
      return {
        q: `A ${m} kg block is pressed against a spring (k = ${k} N/m) on a frictionless track. When released, it slides up a ramp and reaches a maximum height of ${h} m. How far was the spring compressed? State the system and the energy principle you use.`,
        pts: 15,
        ref: `x = ${sig(Math.sqrt((2 * m * 9.8 * h) / k), 3)} m`
      };
    },
    () => {
      const m1 = R(5, 20) / 10,
        m2 = R(5, 30) / 10,
        v = R(3, 12),
        mu = R(20, 50) / 100;
      const vf = (m1 * v) / (m1 + m2);
      return {
        q: `A ${m1} kg puck moving at ${v} m/s hits a ${m2} kg puck at rest, and they stick together. They then slide across a rough floor (μₖ = ${mu}). Find (a) their speed right after the collision and (b) how far they slide before stopping.`,
        pts: 15,
        ref: `v = ${sig(vf, 3)} m/s, d = ${sig((vf * vf) / (2 * mu * 9.8), 3)} m`
      };
    },
    () => {
      const r = R(10, 60),
        th = pick([10, 15, 20, 25]);
      return {
        q: `A car goes around a frictionless curve of radius ${r} m banked at ${th}°. Draw a free-body diagram and find the speed at which no friction is needed.`,
        pts: 15,
        ref: `v = ${sig(Math.sqrt(9.8 * r * Math.tan((th * Math.PI) / 180)), 3)} m/s`
      };
    },
    () => {
      const h = R(10, 50) / 10;
      return {
        q: `A solid sphere (I = ⅖MR²) rolls without slipping from rest down a ramp, dropping a height of ${h} m. Find its speed at the bottom, and compare it with a block sliding down a frictionless ramp of the same height.`,
        pts: 15,
        ref: `rolling v = ${sig(Math.sqrt((10 / 7) * 9.8 * h), 3)} m/s, sliding v = ${sig(Math.sqrt(2 * 9.8 * h), 3)} m/s`
      };
    },
    () => {
      const L = R(2, 6),
        M = R(10, 40),
        W = R(20, 80),
        th = pick([30, 40, 50]);
      const T = ((M * 9.8 * L) / 2 + W * 9.8 * L) / (L * Math.sin((th * Math.PI) / 180));
      return {
        q: `A uniform ${M} kg beam, ${L} m long, is hinged to a wall and held horizontal by a cable from its far end to the wall, at ${th}° to the beam. A ${W} kg sign hangs from the far end. Find the tension in the cable.`,
        pts: 15,
        ref: `T = ${sig(T, 3)} N`
      };
    }
  ]
};
const WSPEC = { m135: { n: 4, mins: 90 }, m137: { n: 4, mins: 80 }, phys: { n: 2, mins: 60 } };
// Share of the total marks that's written, for the combined estimate
const WSHARE = { m135: 0.65, m137: 0.6, phys: 0.7 };
function pickWritten(cid) {
  const W = WSPEC[cid];
  if (!W || !WBANK[cid]) return null;
  return shuffle(WBANK[cid].slice())
    .slice(0, W.n)
    .map(g => g());
}

// ---------- stages ----------
function writtenStage() {
  if (RD.wstage !== 'photo' && (!RD.deadline || Date.now() < RD.deadline)) RD.wstage = 'write';
  else RD.wstage = 'photo';
  if (RD.wstage === 'photo') clearInterval(MOCKT);
  RD.wimgs = RD.wimgs || {};
  mockPersist();
  focusView(writtenHtml());
  return true;
}
function writtenHtml() {
  const sp = RD.mock,
    W = sp.wq;
  const top = `<div class="qtop"><div class="qtop-in"><span class="t-label" style="flex:1">${esc(sp.title)}: written</span>${RD.wstage === 'write' ? mockTimerHtml() : ''}</div></div>`;
  const probs = W.map(
    (w, i) =>
      `<div class="wprob"><div class="wprob-h"><span class="t-sec">Question ${i + 1}</span><span class="t-label num">${w.pts} marks</span></div><div class="wq">${w.q}</div>${
        RD.wstage === 'photo'
          ? `<div class="wph">${(RD.wimgs[i] || []).map((a, j) => `<span class="wthumb"><img src="${a.thumb}" alt="Photo ${j + 1} of question ${i + 1}"><button class="icon-btn" data-act="wrm" data-id="${i}" data-j="${j}" aria-label="Remove photo">${ic('x', 14)}</button></span>`).join('')}<label class="btn btn-secondary btn-sm filebtn">${ic('image', 16)} ${(RD.wimgs[i] || []).length ? 'Add another page' : 'Photograph your answer'}<input type="file" class="wfile" data-wi="${i}" accept="image/*" capture="environment" multiple aria-label="Photo of your answer to question ${i + 1}"></label></div>`
          : ''
      }</div>`
  ).join('');
  if (RD.wstage === 'write')
    return `${top}<article class="read wsec"><h1 class="t-title">Written questions</h1><p class="t-sub">Answer these on paper. Show all your work, the way you would on the real exam. The clock is still running. When you finish, or time runs out, you’ll photograph each answer and it gets marked.</p>${probs}<div class="cta" style="margin:20px 0"><button class="btn btn-primary btn-lg btn-block" data-act="wdone">I’m done writing</button></div></article>`;
  const ready = !!(IN_CLAUDE || aiCfg());
  const any = Object.values(RD.wimgs).some(a => a && a.length);
  return `${top}<article class="read wsec"><h1 class="t-title">Photograph your answers</h1><p class="t-sub">Take one or more clear photos for each question, in good light, with the whole page in frame. Each answer is marked with the ${CREG[sp.cid].name} rubric, the way a TA would.</p>${ready ? '' : `<div class="tnote">Marking needs the tutor. Add an API key under Ask, or skip marking and see the multiple-choice report.</div>`}${probs}
   <div class="stack" style="margin:20px 0"><button class="btn btn-primary btn-lg btn-block" data-act="wmark"${ready && any ? '' : ' disabled'}>Mark my written answers</button><button class="btn btn-ghost btn-block" data-act="wskip">Skip marking</button></div></article>`;
}
async function wAddFiles(i, files) {
  RD.wimgs[i] = RD.wimgs[i] || [];
  for (const f of files) {
    const a = { kind: 'image', name: f.name || 'answer.jpg' };
    try {
      await prepImage(f, a);
      RD.wimgs[i].push(a);
    } catch (e) {
      toast(e.message || 'That photo couldn’t be read', 'x');
    }
  }
  focusView(writtenHtml());
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.classList && t.classList.contains('wfile') && t.files.length && RD && RD.wimgs) {
    wAddFiles(Number(t.dataset.wi), [...t.files]);
    t.value = '';
  }
});
async function wMark() {
  const sp = RD.mock;
  RD.wres = sp.wq.map(() => null);
  for (let i = 0; i < sp.wq.length; i++) {
    const w = sp.wq[i],
      imgs = RD.wimgs[i] || [];
    const box = document.querySelector('[data-act="wmark"]');
    if (box) box.textContent = `Marking question ${i + 1} of ${sp.wq.length}…`;
    if (!imgs.length) {
      RD.wres[i] = { s: 0, t: w.pts, text: '**Verdict:** No photo was added for this question, so it gets 0.' };
      continue;
    }
    const content = `QUESTION: ${strip(w.q)}\nOUT OF: ${w.pts}\n${w.ref ? `REFERENCE ANSWER (for the marker only; the student hasn't seen it): ${strip(w.ref)}\n` : ''}(${imgs.length} photo${imgs.length > 1 ? 's' : ''} of the student's work attached.) This was written under timed exam conditions.\n\nMark this work now, in the required format.`;
    try {
      let text = '';
      await callAI(
        GRADE_SYS(sp.cid, false),
        [{ role: 'user', content, imgs: imgs.map(a => ({ mime: a.mime, b64: a.b64 })), blobs: imgs.map(a => a.blob) }],
        t => (text = t)
      );
      const sc = parseScore(text);
      RD.wres[i] = { s: sc ? Math.min(sc.s, w.pts) : null, t: w.pts, text };
    } catch (e) {
      RD.wres[i] = { s: null, t: w.pts, text: '', err: e.message || 'Marking failed' };
    }
  }
  const got = RD.wres.filter(r => r && r.s != null);
  S.graded = [
    ...RD.wres.map((r, i) => ({
      at: Date.now(),
      c: sp.cid,
      q: strip(sp.wq[i].q).slice(0, 90),
      s: r ? r.s : null,
      t: sp.wq[i].pts
    })),
    ...(S.graded || [])
  ].slice(0, 30);
  if (got.length) toast('Written answers marked', 'check');
  RD.wdone = true;
  mockEnd();
}
// Section added to the mock report
function writtenReportHtml(mcPct) {
  const sp = RD.mock;
  if (!sp.wq) return '';
  if (!RD.wres)
    return `<section class="rs"><h2 class="rs-h"><span class="rs-n">Written questions</span></h2><p>Not marked. ${sp.wq.length} questions, ${sp.wq.reduce((a, w) => a + w.pts, 0)} marks. You can still photograph them in Ask → Grade my work.</p></section>`;
  const s = RD.wres.reduce((a, r) => a + (r && r.s != null ? r.s : 0), 0),
    t = sp.wq.reduce((a, w) => a + w.pts, 0);
  const unk = RD.wres.some(r => !r || r.s == null);
  const share = WSHARE[sp.cid] || 0.6;
  const comb = Math.round((1 - share) * mcPct + share * ((100 * s) / t));
  return `<section class="rs"><h2 class="rs-h"><span class="rs-n">Written questions</span></h2>
   <p>Written: <b class="num">${Math.round(s * 10) / 10} / ${t}</b>${unk ? ' (some answers couldn’t be marked)' : ''}. Combined estimate for the whole exam: <b class="num">about ${comb}%</b>, weighting the written part at about ${Math.round(share * 100)}% of the marks, as on past papers. The marks come from the tutor, so treat them as a TA’s estimate.</p>
   ${sp.wq
     .map((w, i) => {
       const r = RD.wres[i] || {};
       return `<details class="gex mq ${r.s != null && r.s >= w.pts * 0.7 ? 'ok' : 'no'}"><summary><span class="mqn">W${i + 1}</span> <span class="num">${r.s != null ? `${r.s}/${w.pts}` : `–/${w.pts}`}</span> · ${strip(w.q).slice(0, 70)}${strip(w.q).length > 70 ? '…' : ''}</summary><div class="mqp">${w.q}</div><div class="mdx">${r.err ? esc(r.err) : md(String(r.text || '').replace(/^\*\*Score:\*\*[^\n]*\n?/, ''))}</div></details>`;
     })
     .join('')}</section>`;
}
