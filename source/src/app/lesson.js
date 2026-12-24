// ================= LESSON =================
let LSN = null;
const lxOf = k => {
  if (LX[k]) return LX[k];
  const L_ = REG[k].L || { p: [] };
  return { idea: [], keys: L_.p.map(p => ['', p]), ex: L_.ex ? [{ q: L_.ex.q, s: L_.ex.s }] : [], traps: [] };
};
function lessonPages(k) {
  const x = lxOf(k),
    p = [{ id: 'idea', t: 'The idea' }];
  if (x.keys && x.keys.length) p.push({ id: 'keys', t: 'Key facts' });
  (x.ex || []).forEach((e, i) => p.push({ id: 'ex', i, t: x.ex.length > 1 ? `Example ${i + 1}` : 'Worked example' }));
  if ((x.traps && x.traps.length) || x.tip) p.push({ id: 'traps', t: 'Watch out' });
  if (x.exam && x.exam.length) p.push({ id: 'exam', t: 'On your test' });
  p.push({ id: 'check', t: 'Quick check' });
  return p;
}
function lesson(k, thenPlay, page = 0) {
  const n = REG[k],
    C = n.course;
  document.documentElement.style.setProperty('--course', `var(--c-${C.id})`);
  LSN = { k, thenPlay, page, pages: lessonPages(k), steps: {}, chk: null };
  renderLesson();
}
function lkey(t, d) {
  return `<div class="kf">${t ? `<div class="kf-t">${t}</div>` : ''}<div class="kf-d">${d}</div></div>`;
}
function renderLesson() {
  const L = LSN,
    k = L.k,
    n = REG[k],
    C = n.course,
    x = lxOf(k),
    pg = L.pages[L.page],
    last = L.page === L.pages.length - 1;
  const segs = L.pages
    .map(
      (p, i) =>
        `<button class="lseg ${i < L.page ? 'done' : ''} ${i === L.page ? 'on' : ''}" data-act="lgo" data-id="${i}" aria-label="${p.t}${i === L.page ? ' (current)' : ''}"><i></i></button>`
    )
    .join('');
  let body = '';
  if (pg.id === 'idea')
    body = `<div class="lede">${C.name}, ${esc(n.world.title)}</div><h1>${markEl(k)}<span>${n.name}</span></h1>${x.why ? `<p class="why">${x.why}</p>` : ''}${(x.idea || []).map(p => `<p class="para">${p}</p>`).join('')}${FIG[k] ? `<figure class="fig">${FIG[k].svg}<figcaption>${FIG[k].cap}</figcaption></figure>` : ''}<button class="btn btn-secondary btn-sm askbtn" data-act="lessonask" data-id="${k}">${ic('ask', 16)} Ask about this topic</button>${!(x.idea || []).length ? `<ul class="points">${x.keys.map(q => `<li>${q[1]}</li>`).join('')}</ul>` : ''}`;
  else if (pg.id === 'keys')
    body = `<h2 class="lh">Key facts</h2><p class="lsub">The definitions, theorems and formulas this topic runs on. They're also in the chapter review sheet.</p><div class="kfs">${x.keys.map(q => lkey(q[0], q[1])).join('')}</div>`;
  else if (pg.id === 'ex') {
    const e = x.ex[pg.i],
      sh = L.steps[pg.i] || 0,
      done = sh >= e.s.length;
    body = `<h2 class="lh">${pg.t}</h2><p class="lsub">Try it on paper first. Then reveal the solution one step at a time and compare.</p><section class="example"><div class="q">${e.q}</div><div id="exsteps">${e.s
      .slice(0, sh)
      .map((t, i) => `<div class="st${i === sh - 1 && L.fresh ? ' new' : ''}"><b class="num">${i + 1}</b>${t}</div>`)
      .join(
        ''
      )}</div>${done && e.a ? `<div class="exa${L.fresh || L.allNow ? ' new' : ''}">${ic('check', 16, 2.2)}<span>${e.a}</span></div>` : ''}${!done ? `<div class="exbtns"><button class="btn btn-secondary btn-sm" data-act="exstep">Show step ${sh + 1} of ${e.s.length}</button>${sh === 0 && e.s.length > 1 ? `<button class="btn btn-ghost btn-sm" data-act="exall">Show all</button>` : ''}</div>` : ''}</section>`;
  } else if (pg.id === 'traps')
    body = `<h2 class="lh">Watch out</h2><p class="lsub">Where marks usually go missing on this topic.</p><ul class="traps">${(x.traps || []).map(t => `<li><span class="tx">${ic('x', 13, 2.4)}</span><span>${t}</span></li>`).join('')}</ul>${x.tip ? `<div class="tip">${ic('hint', 17)}<div><div class="lbl">Tip</div>${x.tip}</div></div>` : ''}`;
  else if (pg.id === 'exam')
    body = `<h2 class="lh">On your test</h2><p class="lsub">How this topic shows up on your real tests, from your course's past papers and reference sheets.</p><ul class="examnotes">${x.exam.map(t => `<li>${t}</li>`).join('')}</ul>`;
  else if (pg.id === 'check') body = checkHtml();
  const nextLbl = last
    ? L.chk && L.chk.done
      ? L.thenPlay
        ? 'Start practice'
        : 'Finish lesson'
      : ''
    : L.page === L.pages.length - 2
      ? 'Quick check'
      : 'Next';
  focusView(`<div class="qtop lq"><div class="qtop-in"><button class="icon-btn" data-act="lclose" aria-label="Close lesson">${ic('x')}</button><div class="lsegs" role="group" aria-label="Lesson progress: ${pg.t}, ${L.page + 1} of ${L.pages.length}">${segs}</div><span class="meta">${pg.t}</span>${L.thenPlay && !last ? `<button class="btn btn-ghost btn-sm lskip" data-act="lessondone" data-id="${k}">Skip to practice</button>` : ''}</div></div>
   <article class="read lesson" style="--course:var(--c-${C.id})">${body}
   <div class="lnav">${L.page > 0 ? `<button class="btn btn-secondary" data-act="lprev">${ic('back', 16)} Back</button>` : '<span></span>'}${nextLbl ? `<button class="btn btn-primary btn-lg" data-act="${last ? 'lessondone' : 'lnext'}" data-id="${k}" id="lnext">${nextLbl} <span class="kbd" style="background:transparent;color:inherit;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)">${last ? '↵' : '→'}</span></button>` : ''}</div></article>`);
}
let SW = null;
document.addEventListener(
  'touchstart',
  e => {
    if (!LSN || e.touches.length !== 1 || e.target.closest('.opts,.example,textarea,input')) return;
    SW = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
  },
  { passive: true }
);
document.addEventListener(
  'touchend',
  e => {
    if (!SW || !LSN) return;
    const t = e.changedTouches[0],
      dx = t.clientX - SW.x,
      dy = t.clientY - SW.y,
      dt = Date.now() - SW.t;
    SW = null;
    if (dt < 600 && Math.abs(dx) > 70 && Math.abs(dy) < 45) {
      const last = LSN.page === LSN.pages.length - 1;
      if (dx < 0 && !last) lgo(LSN.page + 1);
      else if (dx > 0 && LSN.page > 0) lgo(LSN.page - 1);
    }
  },
  { passive: true }
);
function lgo(i) {
  if (i < 0 || i >= LSN.pages.length) return;
  LSN.page = i;
  renderLesson();
}
function exStep(all) {
  const pg = LSN.pages[LSN.page];
  if (pg.id !== 'ex') return;
  const e = lxOf(LSN.k).ex[pg.i];
  LSN.steps[pg.i] = all ? e.s.length : Math.min(e.s.length, (LSN.steps[pg.i] || 0) + 1);
  LSN.fresh = !all;
  const y = scrollY;
  renderLesson();
  LSN.fresh = false;
  scrollTo(0, y);
  const f = document.querySelector('[data-act=exstep]') || $('#lnext');
  if (f) f.focus({ preventScroll: true });
}
// Quick check: two fresh questions from the topic's own generator. Doesn't touch mastery.
function checkHtml() {
  const L = LSN;
  if (!L.chk) {
    const qs = [];
    let g = 0;
    while (qs.length < 2 && g++ < 20) {
      const q = single(L.k);
      if (q && q.options && q.options.length && !qs.some(o => o.prompt === q.prompt)) qs.push(q);
    }
    L.chk = { qs, i: 0, picked: null, score: 0, done: !qs.length };
  }
  const c = L.chk;
  if (c.done) {
    const all = c.qs.length,
      ok = c.score;
    const x = lxOf(L.k);
    return `<h2 class="lh">${all ? (ok === all ? 'Ready to practise' : ok ? 'Nearly there' : 'Worth another look') : 'Lesson complete'}</h2>${all ? `<p class="lsub">You got ${ok} of ${all} on the quick check.${ok < all ? ' The key facts below are what those questions test.' : ''} Quick checks don't affect your mastery.</p>` : ''}
     <div class="sumcard"><div class="t-label">Remember</div><div class="kfs">${x.keys
       .slice(0, 4)
       .map(q => lkey(q[0], q[1]))
       .join(
         ''
       )}</div></div>${ok < all ? `<button class="btn btn-secondary btn-sm" data-act="lretry" style="margin-top:12px">${ic('undo', 15)} Try two more</button>` : ''}`;
  }
  const q = c.qs[c.i],
    pk = c.picked;
  return `<h2 class="lh">Quick check</h2><p class="lsub">Question ${c.i + 1} of ${c.qs.length}. This is practice, so it doesn't count toward mastery.</p><div class="prompt">${q.prompt}</div>
   <div class="opts ${q.options.length === 2 ? 'two' : ''}" role="group" aria-label="Answers">${q.options
     .map((o, i) => {
       const cls = pk == null ? '' : o.key === q.answer ? 'right' : o.key === pk ? 'wrong' : 'dim';
       return `<button class="opt ${cls}" data-act="lopt" data-k="${o.key}" ${pk != null ? 'disabled' : ''}><span class="kbd k">${i + 1}</span><span>${o.html}</span><span class="ic">${pk != null && o.key === pk && pk !== q.answer ? ic('x', 18, 2) : ic('check', 18, 2)}</span></button>`;
     })
     .join('')}</div>
   ${
     pk != null
       ? `<div class="chkfb ${pk === q.answer ? 'good' : 'bad'}"><div class="fb"><span class="ic">${ic(pk === q.answer ? 'check' : 'x', 15, 2.4)}</span><span>${pk === q.answer ? 'Correct' : 'Not quite'}</span></div><ol class="steps">${(
           q.steps || []
         )
           .filter(Boolean)
           .map(s => `<li>${s}</li>`)
           .join(
             ''
           )}</ol><button class="btn btn-secondary btn-sm" data-act="lchk" id="lchk">${c.i + 1 < c.qs.length ? 'Next question' : 'See summary'}</button></div>`
       : ''
   }`;
}
function lAnswer(key) {
  const c = LSN.chk;
  if (!c || c.picked != null) return;
  c.picked = key;
  const ok = key === c.qs[c.i].answer;
  if (ok) c.score++;
  sfx(ok ? 'good' : 'bad');
  const y = scrollY;
  renderLesson();
  scrollTo(0, y);
  const b = $('#lchk');
  if (b) {
    b.focus({ preventScroll: true });
    b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}
function lChkNext() {
  const c = LSN.chk;
  if (c.i + 1 < c.qs.length) {
    c.i++;
    c.picked = null;
  } else c.done = true;
  renderLesson();
}
function lessonDone(k) {
  if (!S.lessonSeen[k]) {
    S.lessonSeen[k] = dayStr();
    S.stats.lessons++;
    ensureDaily().lesson++;
    addXp(10);
    checkQuests();
    checkAch();
    save();
  }
  const play = LSN && LSN.thenPlay;
  LSN = null;
  if (play) startRound('node', k);
  else go('courses');
}
// Chapter review sheet: every key fact and trap in one place.
const TESTFMT = {
  m135: [
    'True/false with no justification (divisibility, quantifiers, sums, sets).',
    'Multiple choice with 4 options (A–D).',
    'Truth tables, and the hypothesis, conclusion, contrapositive and negation of an open sentence.',
    'Written proofs: cases, divisibility, induction, set equality, existence, prove or disprove. Justify every step.'
  ],
  m137: [
    'Short answers: an exact value or an example (full marks for a correct answer).',
    'Long answers: show all work; exact answers, no decimals.',
    'Multiple choice with 4 options, often including "None of the above".',
    'True/false on facts about sequences, limits and continuity.'
  ],
  chem: [
    'Every question is multiple choice with 5 options (A–E).',
    'Calculations say "choose the closest answer". Bring a scientific calculator.',
    'About 1 in 5 questions is "Select all that apply" (any number can be true, even none).',
    'You get a data sheet: periodic table, constants and key equations.'
  ],
  phys: [
    'Multiple choice with 5 options; the last is usually "None of the above is correct".',
    'Mostly conceptual: signs of energy changes, work–energy, momentum, directions of forces.',
    'Some questions are "Choose all correct answers"; you need every one for any credit.',
    'Long problems are solved in symbols: free-body diagram, equations, solve, then check units and special cases. Box your answers.'
  ]
};
const COUNTDOWN_READY = 70;
function examCountdown(e) {
  const dl = daysUntil(e.date);
  if (dl < 0) return null;
  const keys = e.worlds
    .map(w => WREG[w])
    .filter(Boolean)
    .flatMap(w => w.nodes.map(n => n.key));
  const byWeakest = keys.slice().sort((a, b) => mastery(a) - mastery(b));
  const left = byWeakest.filter(k => mastery(k) < COUNTDOWN_READY);
  const days = [];
  if (dl === 0) {
    days.push({ off: 0, kind: 'exam', keys: byWeakest.slice(0, 3) });
  } else {
    const studyDays = dl >= 2 ? dl - 1 : dl;
    const cut = i => Math.round((i * left.length) / studyDays);
    for (let i = 0; i < studyDays; i++) {
      const chunk = left.slice(cut(i), cut(i + 1));
      days.push(chunk.length ? { off: i, kind: 'learn', keys: chunk } : { off: i, kind: 'mixed', keys: byWeakest.slice(0, 3) });
    }
    if (dl >= 2) days.push({ off: dl - 1, kind: 'review', keys: byWeakest.slice(0, 3) });
    days.push({ off: dl, kind: 'exam', keys: [] });
  }
  return { dl, total: keys.length, ready: keys.length - left.length, days };
}
const COUNTDOWN_LBL = { learn: 'Learn', mixed: 'Mixed practice', review: 'Final review and simulation', exam: 'Exam day' };
function countdownDate(off) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + off);
  return d;
}
function countdownPlanHtml(e) {
  const P = examCountdown(e);
  if (!P) return '';
  return `<section class="rs cd-plan"><h2 class="rs-h"><span class="rs-n">Countdown plan</span><span class="gm num">${P.ready}/${P.total} ready</span></h2>
   <p class="lsub">Topics under ${COUNTDOWN_READY}% mastery are spread across the days you have left, weakest first. The plan updates as you practise.</p>
   <ol class="cd-days">${P.days
     .map(d => {
       const dt = countdownDate(d.off);
       const when = d.off === 0 ? 'Today' : d.off === 1 ? 'Tomorrow' : dt.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' });
       return `<li class="cd-day cd-${d.kind}${d.off === 0 ? ' cd-now' : ''}"><span class="cd-when">${when}</span><span class="cd-what"><b>${COUNTDOWN_LBL[d.kind]}</b>${d.keys.length ? `<small>${d.keys.map(k => esc(REG[k].name)).join(', ')}</small>` : ''}</span></li>`;
     })
     .join('')}</ol></section>`;
}
// A study day counts as done with any answered question or five minutes of study.
const studiedOn = ds => {
  const h = S.hist && S.hist[ds];
  return !!(h && (h.q > 0 || h.ms >= 5 * 60000));
};
function countdownTrack(e) {
  if (!S.cdTrack || typeof S.cdTrack !== 'object') S.cdTrack = {};
  let t = S.cdTrack[e.id];
  if (!t || typeof t !== 'object') {
    t = S.cdTrack[e.id] = { from: dayStr(), ack: '', note: '', nudge: '' };
    save();
  }
  return t;
}
// Past days of this exam's countdown with no study, newest first. Looks back at most two weeks.
function missedStudyDays(e) {
  if (!e || daysUntil(e.date) < 0) return [];
  const t = countdownTrack(e);
  const from = dayNum(t.from || dayStr());
  const ack = t.ack ? dayNum(t.ack) : -Infinity;
  const out = [];
  for (let k = 1; k <= 14; k++) {
    const ds = dayStr(dayOffset(-k));
    const n = dayNum(ds);
    if (n < from) break;
    if (n <= ack) break;
    if (!studiedOn(ds)) out.push(ds);
  }
  return out;
}
function countdownExam() {
  return typeof upcoming === 'function' ? upcoming().find(x => daysUntil(x.date) <= 60 && daysUntil(x.date) > 0) : null;
}
function missedLabel(days) {
  if (days.length !== 1) return `${days.length} study days`;
  const [y, m, d] = days[0].split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12);
  return dayNum(days[0]) === today() - 1 ? "yesterday's study day" : `${dt.toLocaleDateString('en', { weekday: 'long' })}'s study day`;
}
async function cdNotify(title, body, tag) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  const opts = { body, tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png' };
  try {
    const reg = 'serviceWorker' in navigator && (await navigator.serviceWorker.getRegistration());
    if (reg && reg.showNotification) await reg.showNotification(title, opts);
    else new Notification(title, opts);
    return true;
  } catch (_) {
    return false;
  }
}
// No server sends these, so they fire while Margin is open, in a background tab, or when it comes back to the front.
async function cdReminderCheck() {
  if (typeof S === 'undefined' || !S) return;
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const e = countdownExam();
  if (!e) return;
  const t = countdownTrack(e);
  const now = dayStr();
  const missed = missedStudyDays(e);
  if (missed.length && !studiedOn(now) && t.note !== now) {
    const sent = await cdNotify('You missed a study day', `You missed ${missedLabel(missed)} for ${e.title}. Today's plan picks up the topics you skipped.`, 'margin-missed');
    if (sent) {
      t.note = now;
      save();
    }
  }
  const [hh, mm] = String(S.remindAt || '19:00').split(':').map(Number);
  const d = new Date();
  if (!studiedOn(now) && t.nudge !== now && d.getHours() * 60 + d.getMinutes() >= hh * 60 + mm) {
    const dl = daysUntil(e.date);
    const sent = await cdNotify("Today's study day isn't done", `${e.title} is in ${dl} day${dl === 1 ? '' : 's'}. A short session keeps the plan on track.`, 'margin-nudge');
    if (sent) {
      t.nudge = now;
      save();
    }
  }
}
async function cdEnableReminders() {
  if (!('Notification' in window)) return toast('This browser can’t show notifications');
  const p = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
  if (p === 'granted') {
    toast('Reminders on', 'check');
    cdReminderCheck();
  } else toast('Notifications are blocked in your browser settings');
  go('today');
}
window.addEventListener('load', () => {
  setTimeout(cdReminderCheck, 3000);
  setInterval(cdReminderCheck, 60e3);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) cdReminderCheck();
  });
});
function examGuide(id) {
  const e = (S.exams || []).find(x => x.id === id);
  if (!e) return go('today');
  LSN = null;
  const C = CREG[e.course];
  document.documentElement.style.setProperty('--course', `var(--c-${C.id})`);
  const ws = e.worlds.map(w => WREG[w]).filter(Boolean);
  const nodes = ws.flatMap(w => w.nodes).sort((a, b) => mastery(a.key) - mastery(b.key));
  const dl = daysUntil(e.date),
    r = examReady(e);
  const when = dl === 0 ? 'today' : dl === 1 ? 'tomorrow' : `in ${dl} days (${exDate(e.date)})`;
  focusView(`<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="home" aria-label="Back to Today">${ic('back')}</button><span class="t-label" style="flex:1">Quiz guide</span><button class="btn btn-ghost btn-sm lskip" data-act="print">Print</button></div></div>
   <article class="read sheetv guide" style="--course:var(--c-${C.id})"><div class="lede">${C.name}</div><h1 style="display:block">${esc(e.title)}</h1><p class="lsub">It's ${when}. Estimated readiness: <b>${r}%</b>.</p>${(() => {
     const R = readiness(e);
     return `<p class="lsub rdy">Based on ${R.tried} of ${R.ks.length} topics practised, predicted recall on the day${R.mock ? `, and your last simulation (${R.mock.score}/${R.mock.n})` : ''}. ${confLbl[R.conf] || ''}. It's an estimate, not a prediction of your mark.</p>`;
   })()}
   <div class="cta" style="margin:16px 0 8px"><button class="btn btn-primary btn-lg" data-act="start" data-type="exam" data-id="${e.id}"><span class="cta-t"><span>Start test prep</span><small>10 questions from these chapters, weakest topics first</small></span>${ic('chev')}</button></div>
   ${countdownPlanHtml(e)}
   <section class="rs"><h2 class="rs-h"><span class="rs-n">What's on it</span></h2><ul class="gl">${ws.map(w => `<li>${esc(w.chap ? w.chap + '. ' : '')}${esc(w.title)}: ${w.nodes.map(n => esc(n.name)).join(', ')}</li>`).join('')}</ul></section>
   ${TESTFMT[C.id] ? `<section class="rs"><h2 class="rs-h"><span class="rs-n">What the questions look like</span></h2><ul class="gl">${TESTFMT[C.id].map(t => `<li>${t}</li>`).join('')}</ul><p class="lsub" style="margin-top:6px">Based on your own ${C.name} tests this term. Practice in Margin uses the same formats.</p></section>` : ''}
   <section class="rs"><h2 class="rs-h"><span class="rs-n">Study in this order</span></h2><p class="lsub">Weakest first. Each topic has the idea, the key facts, one worked example and the traps that cost marks.</p></section>
   ${nodes
     .map((n, i) => {
       const x = lxOf(n.key),
         m = mastery(n.key),
         ex = (x.ex || [])[0];
       return `<section class="rs"><h2 class="rs-h">${markEl(n.key)}<span class="rs-n">${i + 1}. ${n.name}</span><span class="gm num">${m}%</span></h2>
     ${(x.idea || [])[0] ? `<p>${x.idea[0]}</p>` : ''}${FIG[n.key] ? `<figure class="fig sm">${FIG[n.key].svg}</figure>` : ''}
     ${(x.keys || []).length ? `<div class="kfs">${x.keys.map(q => lkey(q[0], q[1])).join('')}</div>` : ''}
     ${ex ? `<details class="gex"><summary>Worked example: ${ex.q}</summary><ol class="steps">${(ex.s || []).map(t => `<li>${t}</li>`).join('')}</ol>${ex.a ? `<p><b>Answer:</b> ${ex.a}</p>` : ''}</details>` : ''}
     ${(x.traps || []).length ? `<ul class="traps sm">${x.traps.map(t => `<li><span class="tx">${ic('x', 12, 2.4)}</span><span>${t}</span></li>`).join('')}</ul>` : ''}
     <div class="gbtns"><button class="btn btn-ghost btn-sm" data-act="lesson" data-id="${n.key}">Full lesson</button><button class="btn btn-secondary btn-sm" data-act="start" data-type="node" data-id="${n.key}">Practise this</button></div></section>`;
     })
     .join('')}
   <div class="cta" style="margin:24px 0 0"><button class="btn btn-secondary btn-lg btn-block" data-act="mockgo" data-id="mid" data-c="${e.course}" data-e="${e.id}">Take a timed simulation of this test</button></div><div class="cta" style="margin:24px 0"><button class="btn btn-primary btn-lg" data-act="start" data-type="exam" data-id="${e.id}"><span class="cta-t"><span>Start test prep</span><small>${C.name}, ${esc(e.title)}</small></span>${ic('chev')}</button></div></article>`);
}
function reviewSheet(wk) {
  LSN = null;
  const w = WREG[wk],
    C = w.course;
  document.documentElement.style.setProperty('--course', `var(--c-${C.id})`);
  focusView(`<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="home2" aria-label="Back to courses">${ic('back')}</button><span class="t-label" style="flex:1">Review sheet</span><button class="btn btn-ghost btn-sm lskip" data-act="print">Print</button></div></div>
   <article class="read sheetv" style="--course:var(--c-${C.id})"><div class="lede">${C.name}</div><h1 style="display:block">${esc(w.chap ? w.chap + '. ' : '')}${esc(w.title)}</h1><p class="lsub">The key facts and common traps for every topic in this chapter.</p>
   ${w.nodes
     .map(n => {
       const x = lxOf(n.key);
       return `<section class="rs">${`<h2 class="rs-h">${markEl(n.key)}<span class="rs-n">${n.name}</span><button class="btn btn-ghost btn-sm" data-act="lesson" data-id="${n.key}">Open lesson</button></h2>`}${FIG[n.key] ? `<figure class="fig sm">${FIG[n.key].svg}</figure>` : ''}<div class="kfs">${x.keys.map(q => lkey(q[0], q[1])).join('')}</div>${(x.traps || []).length ? `<ul class="traps sm">${x.traps.map(t => `<li><span class="tx">${ic('x', 12, 2.4)}</span><span>${t}</span></li>`).join('')}</ul>` : ''}</section>`;
     })
     .join('')}</article>`);
}

