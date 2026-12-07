// =====================================================================
// Learn mode. A teaching loop inspired by the method LearnHarness describes
// (measure, then plan, then teach, then practise separately), written for Margin
// from scratch on top of Margin's own topic map, verified questions and tutor.
//   Measure: probe the goal and, wherever you slip, the ideas under it, until the
//            edge of what you understand is found. Confidence and your own reasoning count.
//   Plan:    a visible dependency path from that edge to the goal. It changes if
//            teaching shows an assumption was wrong.
//   Teach:   each step starts with a prediction, gets an explanation built on what you
//            already hold, and must pass a check. Confusions are repaired before moving on.
//   Practice: later, unlabeled questions that make you recall which idea applies.
// =====================================================================
let LN = null;
const LN_ST = {
  held: 'You have this',
  shaky: 'Shaky',
  missing: 'Not yet',
  known: 'Known from your history',
  unprobed: 'Not checked'
};
function lnStore() {
  S.learn = S.learn || { sessions: [], props: {} };
  return S.learn;
}
function lnAI() {
  return !!(IN_CLAUDE || aiCfg());
}
// ancestors of a topic through the prerequisite map, nearest first
function lnAncestors(k, depth = 3) {
  const P = PRE();
  const out = [],
    seen = new Set([k]);
  let front = [k];
  for (let d = 0; d < depth; d++) {
    const nx = [];
    for (const x of front)
      for (const p of P[x] || [])
        if (REG[p] && !seen.has(p)) {
          seen.add(p);
          out.push(p);
          nx.push(p);
        }
    front = nx;
  }
  return out;
}
function lnKnown(k) {
  const a = S.lp && S.lp[k];
  if (!a || a.n < 6) return false;
  const m = lpMastery(k);
  const R = recallShown(k);
  return m.pct >= 85 && (R == null || R >= 0.8);
}

// ---------- entry ----------
function learnPick(cid) {
  cid = cid || S.course;
  const C = CREG[cid];
  const cur = S.learnCur;
  modal(
    `<div class="box-h"><span class="mark">${ic('seal', 18)}</span><div><div class="t-label">Learn mode</div><h2 class="t-title">What do you want to understand?</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <p style="margin:0;color:var(--ink-2);line-height:1.5">Margin first finds where your understanding of the ideas underneath ends, then plans a path to your goal and teaches it one step at a time. Each step starts with a prediction and has to pass a check. ${lnAI() ? '' : "Connect the AI tutor in Ask for explanations written around your own reasoning; without it, Learn mode uses Margin's lessons."}</p>
 ${cur && REG[cur.goal] ? `<button class="row" data-act="lnresume" style="margin-top:12px"><span class="main-t"><span class="t">Resume: ${REG[cur.goal].name}</span><span class="s">${cur.phase === 'teach' ? `Step ${Math.min(cur.step + 1, cur.plan.length)} of ${cur.plan.length}` : cur.phase}</span></span><span class="end">${ic('chev', 16)}</span></button>` : ''}
 <div class="seg" role="group" aria-label="Course" style="margin-top:12px">${readyCourses()
   .map(c => `<button data-act="lnpick" data-id="${c.id}" aria-pressed="${c.id === cid}">${c.name}</button>`)
   .join('')}</div>
 ${C.worlds.map(w => `<h3 class="t-label" style="margin:14px 0 6px">${esc(w.title)}</h3><div class="group">${w.nodes.map(n => `<button class="row" data-act="learn" data-id="${n.key}"><span class="main-t"><span class="t">${n.name}</span><span class="s">${lnAncestors(n.key).length} idea${lnAncestors(n.key).length === 1 ? '' : 's'} underneath · ${statusOf(n.key) === 'new' ? 'not started' : lpMastery(n.key).pct + '% mastery'}</span></span><span class="end">${ic('chev', 16)}</span></button>`).join('')}</div>`).join('')}`,
    true
  );
}
function learnStart(k) {
  if (!REG[k]) return;
  closeModal(true);
  S.course = REG[k].course.id;
  LN = {
    id: Date.now().toString(36),
    goal: k,
    cid: S.course,
    phase: 'measure',
    probes: {},
    queue: [k],
    visited: [k],
    plan: [],
    step: 0,
    sp: 'predict',
    tries: 0,
    log: [],
    t0: Date.now(),
    repaired: 0
  };
  learnNextProbe();
}
function learnResume() {
  if (!S.learnCur) return;
  LN = S.learnCur;
  closeModal(true);
  S.course = LN.cid;
  if (LN.phase === 'measure') learnNextProbe();
  else if (LN.phase === 'plan') learnPlanView();
  else learnTeach();
}
function lnSave() {
  S.learnCur = LN;
  save();
}
function lnExit() {
  LN = null;
  go('today');
}

// ---------- shared question card: options, confidence, thinking ----------
function lnQ(q, head, sub) {
  LN.q = q;
  LN.qt0 = Date.now();
  LN.pick = q.sel ? [] : null;
  LN.conf = null;
  return `<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="lnexit" aria-label="Leave Learn mode">${ic('x')}</button><div class="ln-crumb">${head}</div></div></div>
 <div class="read ln" style="--course:var(--c-${LN.cid})"><p class="ln-sub">${sub}</p><div class="prompt">${q.prompt}</div>
 <div class="opts${q.sel ? ' sel' : ''}" role="${q.sel ? 'group' : 'radiogroup'}">${q.options.map(o => `<button class="opt" data-act="lnopt" data-id="${o.key}" role="${q.sel ? 'checkbox' : 'radio'}" aria-checked="false">${q.sel ? '<span class="box"></span>' : ''}<span>${o.html}</span></button>`).join('')}</div>
 <div class="ln-conf"><span class="t-label">How sure are you?</span><div class="chips">${CONF.map(([c, l]) => `<button class="chip" data-act="lnconf" data-id="${c}" aria-pressed="false">${l}</button>`).join('')}</div></div>
 <label class="ln-think"><span class="t-label">Your thinking (optional)</span><div class="ln-tw"><textarea id="lnthink" rows="3" placeholder="Why do you think so? What are you unsure about?"></textarea>${SR ? `<button type="button" class="attbtn mic" data-act="lnmic" aria-label="Dictate your thinking">${ic('mic', 18)}</button>` : ''}</div></label>
 <button class="btn btn-primary btn-lg btn-block" data-act="lnsubmit" id="lnsubmit" disabled>Submit</button></div>`;
}
function lnPick(key) {
  const q = LN.q;
  if (q.sel) {
    const i = LN.pick.indexOf(key);
    if (i >= 0) LN.pick.splice(i, 1);
    else LN.pick.push(key);
  } else LN.pick = key;
  document.querySelectorAll('.ln .opt').forEach(b => {
    const on = q.sel ? LN.pick.includes(b.dataset.id) : LN.pick === b.dataset.id;
    b.classList.toggle('on', on);
    b.setAttribute('aria-checked', on);
  });
  lnReady();
}
function lnConf(c) {
  LN.conf = c;
  document.querySelectorAll('[data-act=lnconf]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === c));
  lnReady();
}
function lnReady() {
  const b = $('#lnsubmit');
  if (b) b.disabled = !(LN.conf && (LN.q.sel ? true : LN.pick));
}
function lnMic() {
  if (!SR) return;
  const r = new SR();
  r.lang = 'en-CA';
  r.interimResults = true;
  const box = $('#lnthink');
  const base = box.value;
  let fin = '';
  r.onresult = e => {
    let t = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const x = e.results[i];
      if (x.isFinal) fin += x[0].transcript + ' ';
      else t += x[0].transcript;
    }
    box.value = (base + ' ' + fin + t).trim();
  };
  r.onerror = () => toast('Didn’t catch that');
  try {
    r.start();
    toast('Listening… speak your reasoning');
  } catch (e) {}
}
// grade with the question's own verified answer, and record it like any practice answer
function lnGrade() {
  const q = LN.q;
  const key = q.sel ? LN.pick.join(',') : LN.pick;
  const ok = q.sel ? selKey(key) === selKey(q.answer) : key === q.answer;
  const think = (($('#lnthink') || {}).value || '').trim().slice(0, 1200);
  S.stats.ans++;
  srsPush(q.nk, ok);
  try {
    lpRecord(q, ok, { ms: Date.now() - LN.qt0, hard: !!q.sel, rt: 'learn' });
    lpConf(q.nk, LN.conf, ok);
  } catch (e) {}
  if (!ok) addMistake(q);
  save();
  const pickedHtml = q.sel
    ? LN.pick.map(k => (q.options.find(o => o.key === k) || {}).html).join('; ') || 'none'
    : (q.options.find(o => o.key === LN.pick) || {}).html || '';
  const right = q.sel
    ? selKey(q.answer)
        .split(',')
        .map(k => (q.options.find(o => o.key === k) || {}).html)
        .join('; ')
    : (q.options.find(o => o.key === q.answer) || {}).html;
  const r = {
    k: q.nk,
    ok,
    conf: LN.conf,
    think,
    picked: strip(pickedHtml),
    right: strip(right || ''),
    prompt: strip(q.prompt).slice(0, 400),
    steps: q.steps || [],
    at: Date.now()
  };
  LN.log.push({ ...r, phase: LN.phase, step: LN.step, sp: LN.sp });
  return r;
}

// ---------- 1. measure ----------
function learnNextProbe() {
  LN.phase = 'measure';
  lnSave();
  const cap = 8;
  while (LN.queue.length) {
    const k = LN.queue.shift();
    if (LN.probes[k]) continue;
    if (lnKnown(k)) {
      LN.probes[k] = { st: 'known' };
      continue;
    }
    if (Object.values(LN.probes).filter(p => p.st !== 'known').length >= cap) break;
    const q = { ...single(k) };
    LN.cur = k;
    focusView(
      lnQ(
        q,
        `Learn: ${REG[LN.goal].name}`,
        `Finding where your understanding ends · checking <b>${REG[k].name}</b>${k === LN.goal ? ' (your goal)' : ''}`
      )
    );
    return;
  }
  learnPlan();
}
function learnProbeDone() {
  const r = lnGrade();
  const k = LN.cur;
  const st = r.ok ? (r.conf !== 'guess' ? 'held' : 'shaky') : 'missing';
  LN.probes[k] = {
    st,
    ok: r.ok,
    conf: r.conf,
    think: r.think,
    picked: r.picked,
    right: r.right,
    misconception: !r.ok && r.conf === 'sure'
  };
  // only look underneath ideas that slipped
  if (st !== 'held')
    for (const p of PRE()[k] || [])
      if (REG[p] && !LN.visited.includes(p) && lnAncestors(LN.goal).includes(p)) {
        LN.visited.push(p);
        LN.queue.push(p);
      }
  const msg = r.ok
    ? st === 'held'
      ? 'Right. Moving on.'
      : 'Right, but you weren’t sure, so this goes in the plan.'
    : `Not quite. The answer was <b>${esc(r.right)}</b>. No need to fix it now: it goes into your plan.`;
  focusView(
    `<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="lnexit" aria-label="Leave">${ic('x')}</button><div class="ln-crumb">Learn: ${REG[LN.goal].name}</div></div></div><div class="read ln"><div class="ln-fb ${r.ok ? 'good' : 'bad'}">${msg}</div><p class="ln-sub">${LN.queue.length ? 'Next, checking an idea this one depends on.' : "That's enough to plan."}</p><button class="btn btn-primary btn-lg btn-block" data-act="lnnext">Continue</button></div>`
  );
  lnSave();
}

// ---------- 2. plan ----------
function learnPlan() {
  LN.phase = 'plan';
  const anc = lnAncestors(LN.goal);
  const P = PRE();
  const need = k => {
    const p = LN.probes[k];
    return p && (p.st === 'missing' || p.st === 'shaky');
  };
  // topological order inside the goal's subgraph: prerequisites before what builds on them
  const nodes = [...anc.filter(need)];
  if (!LN.probes[LN.goal] || (LN.probes[LN.goal].st !== 'held' && LN.probes[LN.goal].st !== 'known'))
    nodes.push(LN.goal);
  const order = [],
    seen = new Set();
  const visit = k => {
    if (seen.has(k)) return;
    seen.add(k);
    for (const p of P[k] || []) if (nodes.includes(p)) visit(p);
    order.push(k);
  };
  nodes.forEach(visit);
  LN.plan = order;
  LN.step = 0;
  LN.sp = 'predict';
  lnSave();
  learnPlanView();
}
function lnWhy(k) {
  const p = LN.probes[k];
  if (!p) return k === LN.goal ? 'Your goal' : 'Added while teaching';
  if (p.st === 'known') return LN_ST.known;
  if (p.misconception) return 'You were sure, but the answer was wrong: likely a misconception. Fixed first.';
  if (p.st === 'shaky') return 'Right, but you guessed';
  if (p.inserted) return 'Added: a later step showed this needs work';
  return p.conf === 'guess' ? 'You guessed and missed the check' : 'You missed the check';
}
function learnPlanView() {
  const held = Object.entries(LN.probes).filter(([, p]) => p.st === 'held' || p.st === 'known');
  if (!LN.plan.length) {
    focusView(
      `<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="lnexit" aria-label="Leave">${ic('x')}</button><div class="ln-crumb">Learn: ${REG[LN.goal].name}</div></div></div><div class="read ln"><h1 class="t-title">You already understand this</h1><p class="ln-sub">You answered the goal and everything checked under it confidently. The best next step is retrieval practice on mixed, unlabeled questions.</p><button class="btn btn-primary btn-lg btn-block" data-act="lnpractice">Practise without labels</button><button class="btn btn-ghost btn-block" data-act="lnexit">Done</button></div>`
    );
    lnFinish(true);
    return;
  }
  focusView(`<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="lnexit" aria-label="Leave">${ic('x')}</button><div class="ln-crumb">Learn: ${REG[LN.goal].name}</div></div></div>
 <div class="read ln"><h1 class="t-title">Your path</h1><p class="ln-sub">${held.length ? `You already hold ${held.length} idea${held.length === 1 ? '' : 's'} this builds on, so those are skipped. ` : ''}${LN.plan.length} step${LN.plan.length === 1 ? '' : 's'}, each building on the one before. Tap × on a step you're sure you know.</p>
 <ol class="ln-path">${LN.plan.map((k, i) => `<li class="${i < LN.step ? 'done' : i === LN.step ? 'now' : ''}"><span class="n">${i + 1}</span><div><b>${REG[k].name}</b><small>${lnWhy(k)}</small></div>${i >= LN.step && k !== LN.goal ? `<button class="icon-btn" data-act="lnskip" data-id="${k}" aria-label="I know ${esc(strip(REG[k].name))}">${ic('x', 14)}</button>` : ''}</li>`).join('')}</ol>
 ${held.length ? `<details class="ln-held"><summary>Already solid (${held.length})</summary><ul>${held.map(([k, p]) => `<li>${REG[k].name}<small> · ${LN_ST[p.st]}</small></li>`).join('')}</ul></details>` : ''}
 <button class="btn btn-primary btn-lg btn-block" data-act="lnteach">${LN.step ? 'Continue teaching' : 'Start teaching'}</button></div>`);
}
function lnSkip(k) {
  const i = LN.plan.indexOf(k);
  if (i < LN.step) return;
  LN.plan.splice(i, 1);
  LN.probes[k] = { ...(LN.probes[k] || {}), st: 'held', claimed: true };
  lnSave();
  learnPlanView();
}

// ---------- 3. teach: predict → explain → check (→ repair) ----------
function learnTeach() {
  LN.phase = 'teach';
  if (LN.sp === 'explain') LN.sp = 'check';
  lnSave();
  if (LN.step >= LN.plan.length) return learnDone();
  const k = LN.plan[LN.step];
  if (LN.sp === 'predict') {
    const q = { ...single(k) };
    focusView(
      lnQ(
        q,
        `Step ${LN.step + 1} of ${LN.plan.length} · ${REG[k].name}`,
        "<b>Predict first.</b> Don't look anything up: commit to an answer and say how you got it. Being wrong here is useful."
      )
    );
    return;
  }
  if (LN.sp === 'check') {
    const q = { ...single(k) };
    focusView(
      lnQ(
        q,
        `Step ${LN.step + 1} of ${LN.plan.length} · ${REG[k].name}`,
        LN.tries
          ? `<b>Check again.</b> A fresh question on the same idea.`
          : `<b>Check.</b> Show the idea works for you on a new question.`
      )
    );
    return;
  }
}
function learnTeachDone() {
  const r = lnGrade();
  const k = LN.plan[LN.step];
  if (LN.sp === 'predict') {
    LN.lastPred = r;
    LN.sp = 'explain';
    lnSave();
    return learnExplain(k, r, 'explain');
  }
  // check
  if (r.ok && r.conf !== 'guess') {
    lnProps(k, r);
    LN.step++;
    LN.sp = 'predict';
    LN.tries = 0;
    lnSave();
    return lnStepDone(k, r);
  }
  LN.tries++;
  if (r.ok) {
    LN.sp = 'check';
    lnSave();
    return lnFeedback(`Right, but you guessed. One more, to be sure it's understanding and not luck.`, true);
  }
  if (LN.tries >= 3) {
    // the plan was wrong about what you hold underneath: add the weakest prerequisite before this step
    const under = (PRE()[k] || []).filter(p => REG[p] && !LN.plan.includes(p));
    const add = under.sort((a, b) => lpMastery(a).pct - lpMastery(b).pct)[0];
    if (add) {
      LN.plan.splice(LN.step, 0, add);
      LN.probes[add] = { ...(LN.probes[add] || {}), st: 'missing', inserted: true };
      LN.sp = 'predict';
      LN.tries = 0;
      lnSave();
      return lnFeedback(
        `This keeps slipping, which usually means an idea underneath isn't solid. I've added <b>${REG[add].name}</b> to your path first, then we'll come back.`,
        false,
        true
      );
    }
    LN.step++;
    LN.sp = 'predict';
    LN.tries = 0;
    (LN.stuck = LN.stuck || []).push(k);
    lnSave();
    return lnFeedback(`We'll leave this for now and come back to it in practice. It's marked for review.`, false, true);
  }
  LN.sp = 'check';
  LN.repaired++;
  lnSave();
  learnExplain(k, r, 'repair');
}
function lnFeedback(msg, good, planChanged) {
  focusView(
    `<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="lnexit" aria-label="Leave">${ic('x')}</button><div class="ln-crumb">Learn: ${REG[LN.goal].name}</div></div></div><div class="read ln"><div class="ln-fb ${good ? 'good' : 'warn'}">${msg}</div><button class="btn btn-primary btn-lg btn-block" data-act="${planChanged ? 'lnplanview' : 'lnteach'}">${planChanged ? 'See the updated path' : 'Continue'}</button></div>`
  );
}
function lnStepDone(k, r) {
  const last = LN.step >= LN.plan.length;
  focusView(
    `<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="lnexit" aria-label="Leave">${ic('x')}</button><div class="ln-crumb">Learn: ${REG[LN.goal].name}</div></div></div><div class="read ln"><div class="ln-fb good"><b>${REG[k].name}</b>: understood.${r.think ? ' Your reasoning is saved with it.' : ''}</div><ol class="ln-path mini">${LN.plan.map((x, i) => `<li class="${i < LN.step ? 'done' : i === LN.step ? 'now' : ''}"><span class="n">${i < LN.step ? '✓' : i + 1}</span><div><b>${REG[x].name}</b></div></li>`).join('')}</ol><button class="btn btn-primary btn-lg btn-block" data-act="lnteach">${last ? 'Finish' : 'Next step'}</button></div>`
  );
}

// explanation built on what the learner already holds, around their own answer and reasoning
async function learnExplain(k, r, mode) {
  const n = REG[k],
    x = LX[k] || {};
  const held = Object.entries(LN.probes)
    .filter(([, p]) => p.st === 'held' || p.st === 'known')
    .map(([h]) => h)
    .concat(LN.plan.slice(0, LN.step));
  const lessonTxt = x.idea
    ? `${x.why || ''}\n${(x.idea || []).join('\n')}\nKey facts: ${(x.keys || []).map(([a, b]) => `${a}: ${b}`).join('; ')}\n${x.ex && x.ex[0] ? `Worked example: ${x.ex[0].q} ${x.ex[0].s.join(' ')} ${x.ex[0].a}` : ''}\nCommon mistakes: ${(x.traps || []).join(' ')}`
    : '';
  const fallback = `${mode === 'repair' ? `<div class="ln-fb bad">You chose <b>${esc(r.picked)}</b>; the answer is <b>${esc(r.right)}</b>.</div>` : r.ok ? `<div class="ln-fb good">Your prediction was right.</div>` : `<div class="ln-fb warn">Your prediction: <b>${esc(r.picked)}</b>. The answer: <b>${esc(r.right)}</b>.</div>`}
  ${r.steps.length ? `<h3 class="t-sec">Why</h3><ol class="ln-steps">${r.steps.map(s => `<li>${s}</li>`).join('')}</ol>` : ''}
  ${x.idea ? `<h3 class="t-sec">The idea</h3>${x.why ? `<p>${x.why}</p>` : ''}${x.idea.map(p => `<p>${p}</p>`).join('')}<dl class="libkeys">${(x.keys || []).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>${(x.traps || []).length ? `<p class="libtrap"><b>Watch out:</b> ${x.traps.join(' ')}</p>` : ''}` : ''}`;
  focusView(`<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="lnexit" aria-label="Leave">${ic('x')}</button><div class="ln-crumb">Step ${LN.step + 1} of ${LN.plan.length} · ${n.name}</div></div></div>
 <div class="read ln"><p class="ln-sub">${mode === 'repair' ? '<b>Fixing the confusion</b> before building on it.' : '<b>Explanation</b>, starting from what you already know.'}</p>
 <div id="lnexp" class="ln-exp">${lnAI() ? `${mode === 'repair' ? `<div class="ln-fb bad">You chose <b>${esc(r.picked)}</b>; the answer is <b>${esc(r.right)}</b>.</div>` : ''}<p class="typing">Writing an explanation around your answer…</p>` : fallback}</div>
 <form id="lnask" class="ln-ask"><input class="textin" id="lnaskin" placeholder="Ask about this step" autocomplete="off" aria-label="Ask about this step"><button class="btn btn-secondary" type="submit">Ask</button></form><div id="lnaskout"></div>
 <button class="btn btn-primary btn-lg btn-block" data-act="lnteach" style="margin-top:16px">${mode === 'repair' ? 'Try another check' : "I'm ready for the check"}</button></div>`);
  if (!lnAI()) return;
  const sys = `You are teaching a first-year University of Waterloo student taking ${n.course.name}, one idea at a time. Build the explanation from ideas the student already understands, and connect each new piece to them explicitly. Respond to the student's actual answer and reasoning: if their thinking contains a specific wrong assumption, name it and show exactly where it breaks, ideally with the smallest counterexample. Keep it under ${mode === 'repair' ? 150 : 200} words, in short paragraphs, plain text with Unicode math (≡, ⁻¹, √, ², ≤). Define any term before using it. Do not reveal answers to questions the student hasn't seen. End with one sentence the student should be able to say in their own words after reading.`;
  const user = `IDEA TO TEACH: ${strip(n.name)}\n${strip(lessonTxt).slice(0, 2500)}\n\nIDEAS THE STUDENT ALREADY HOLDS: ${held.map(h => strip(REG[h].name)).join(', ') || 'none recorded'}\n\n${mode === 'repair' ? 'CHECK QUESTION THEY GOT WRONG' : 'PREDICTION QUESTION'}: ${r.prompt}\nThey chose: ${r.picked} (confidence: ${r.conf})\nCorrect answer: ${r.right}\nTheir reasoning, in their words: ${r.think || '(none given)'}\nWorked solution: ${strip(r.steps.join(' ')).slice(0, 800)}\n\n${mode === 'repair' ? 'Find the exact confusion and fix it.' : 'Explain the idea so the answer feels inevitable from what they know.'}`;
  const box = $('#lnexp');
  const head =
    mode === 'repair'
      ? `<div class="ln-fb bad">You chose <b>${esc(r.picked)}</b>; the answer is <b>${esc(r.right)}</b>.</div>`
      : r.ok
        ? `<div class="ln-fb good">Your prediction was right. Here's why it works.</div>`
        : `<div class="ln-fb warn">Your prediction: <b>${esc(r.picked)}</b>. The answer: <b>${esc(r.right)}</b>.</div>`;
  try {
    await callAI(
      sys,
      [{ role: 'user', content: user }],
      t => {
        if ($('#lnexp') === box) box.innerHTML = head + md(t);
      },
      null
    );
    LN.log.push({ phase: 'teach', k, explained: mode, at: Date.now() });
    lnSave();
  } catch (e) {
    if ($('#lnexp') === box)
      box.innerHTML =
        `<p class="xerr">The tutor couldn't answer (${esc(e.message || 'error')}), so here is Margin's lesson instead.</p>` +
        fallback;
  }
}
async function lnAsk() {
  const inp = $('#lnaskin'),
    out = $('#lnaskout');
  const q = (inp.value || '').trim();
  if (!q) return;
  if (!lnAI()) {
    out.innerHTML = '<p class="t-sub">Connect the AI tutor in Ask to ask questions here.</p>';
    return;
  }
  inp.value = '';
  const k = LN.plan[LN.step];
  const exp = ($('#lnexp') || {}).textContent || '';
  const el = document.createElement('div');
  el.className = 'ln-qa';
  el.innerHTML = `<p class="me">${esc(q)}</p><div class="md"><p class="typing">Thinking…</p></div>`;
  out.appendChild(el);
  try {
    await callAI(
      `Answer a student's follow-up about ${strip(REG[k].name)} (${REG[k].course.name}) in under 120 words, plain text with Unicode math. Build on what was just explained. If they're asking for the answer to an upcoming check, give a hint instead.`,
      [{ role: 'user', content: `What was just explained:\n${exp.slice(0, 2500)}\n\nTheir question: ${q}` }],
      t => {
        el.querySelector('.md').innerHTML = md(t);
      },
      null
    );
  } catch (e) {
    el.querySelector('.md').innerHTML = `<p class="xerr">${esc(e.message || 'error')}</p>`;
  }
}

// ---------- the knowledge record: what was understood, with its source session ----------
function lnProps(k, r) {
  const st = lnStore();
  const x = LX[k] || {};
  const list = (st.props[k] = st.props[k] || []);
  const facts = (x.keys || []).map(([a, b]) => `${strip(a)}: ${strip(b)}`).slice(0, 4);
  for (const t of facts.length ? facts : [strip(REG[k].name)])
    if (!list.some(p => p.t === t))
      list.push({ t, sid: LN.id, at: Date.now(), why: r.think ? r.think.slice(0, 240) : '' });
  save();
}
function lnPropsHtml(k) {
  const p = (S.learn && S.learn.props[k]) || [];
  if (!p.length) return '';
  const ses = new Map((S.learn.sessions || []).map(s => [s.id, s]));
  return `<div class="tlinks"><div class="t-label">Understood in Learn mode</div><ul class="ln-props">${p
    .slice(0, 6)
    .map(
      x =>
        `<li>${esc(x.t)}<small> · ${new Date(x.at).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })}${ses.get(x.sid) ? `, learning ${ses.get(x.sid).goalName}` : ''}</small>${x.why ? `<small class="why">In your words: “${esc(x.why)}”</small>` : ''}</li>`
    )
    .join('')}</ul></div>`;
}

// ---------- finish, then separate practice ----------
function learnDone() {
  lnFinish(false);
  const learned = LN.plan.filter(k => !(LN.stuck || []).includes(k));
  const g = REG[LN.goal];
  focusView(`<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="lnexit" aria-label="Close">${ic('x')}</button><div class="ln-crumb">Learn: ${g.name}</div></div></div>
 <div class="read ln"><h1 class="t-title">${(LN.stuck || []).includes(LN.goal) ? 'Most of the way there' : 'You reached the goal'}</h1>
 <p class="ln-sub">${learned.length} step${learned.length === 1 ? '' : 's'} understood${LN.repaired ? `, ${LN.repaired} confusion${LN.repaired === 1 ? '' : 's'} fixed along the way` : ''}.${(LN.stuck || []).length ? ` Still shaky: ${LN.stuck.map(k => REG[k].name).join(', ')}.` : ''}</p>
 <div class="tip">${ic('hint', 17)}<div><div class="lbl">Practise in a separate session</div>Understanding fades unless you recall it. Come back tomorrow for questions that don't say which idea they need: picking the right idea yourself is what locks it in. They're also scheduled in Today.</div></div>
 <div class="stack" style="margin-top:16px"><button class="btn btn-primary btn-lg btn-block" data-act="lnpractice">Practise now anyway</button><button class="btn btn-ghost btn-block" data-act="lnexit">Done for now</button></div></div>`);
}
function lnFinish(already) {
  const st = lnStore();
  const g = REG[LN.goal];
  if (st.sessions.some(s => s.id === LN.id)) return;
  st.sessions.push({
    id: LN.id,
    goal: LN.goal,
    goalName: strip(g.name),
    at: Date.now(),
    ms: Date.now() - LN.t0,
    plan: LN.plan.slice(),
    probes: Object.fromEntries(Object.entries(LN.probes).map(([k, p]) => [k, p.st])),
    repaired: LN.repaired,
    stuck: LN.stuck || [],
    already: !!already,
    answers: LN.log.filter(l => l.k).map(l => ({ k: l.k, ok: l.ok, conf: l.conf, think: l.think, phase: l.phase }))
  });
  if (st.sessions.length > 60) st.sessions.shift();
  st.practice = [...new Set([...(st.practice || []), ...LN.plan, LN.goal])].slice(-40);
  S.learnCur = null;
  // practice is due tomorrow: it should be a separate session, after some forgetting
  st.practiceDue = today() + 1;
  save();
}
function learnPracticeQueue() {
  const st = lnStore();
  const base = (st.practice || []).filter(k => REG[k]);
  if (!base.length) return [];
  const P = PRE();
  // interleave: learned ideas plus their neighbours, so the label can't be guessed from the session
  const pool = [
    ...new Set([
      ...base,
      ...base.flatMap(k => (P[k] || []).filter(p => REG[p] && S.lp && S.lp[p] && S.lp[p].n)),
      ...base.flatMap(k => dependents(k).filter(d => REG[d] && S.lp && S.lp[d] && S.lp[d].n))
    ])
  ];
  const q = [];
  const ks = shuffle(pool.slice());
  for (let i = 0; i < Math.min(10, Math.max(6, ks.length)); i++) q.push({ ...single(ks[i % ks.length]), blind: true });
  return q;
}
function learnPracticeDueHtml() {
  const st = S.learn;
  if (!st || !(st.practice || []).length || !st.practiceDue || st.practiceDue > today()) return '';
  return `<button class="row" data-act="lnpractice"><span class="mark">${ic('seal', 18)}</span><span class="main-t"><span class="t">Practise what you learned</span><span class="s">Unlabeled questions on ${st.practice.length} idea${st.practice.length === 1 ? '' : 's'} from Learn mode</span></span><span class="end">${ic('chev', 16)}</span></button>`;
}
document.addEventListener('submit', e => {
  if (e.target.id === 'lnask') {
    e.preventDefault();
    lnAsk();
  }
});
