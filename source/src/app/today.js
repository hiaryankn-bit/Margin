// ================= TODAY =================
// Today answers one question: what should I study next, and why?
// todayNext() picks a single action from real planner data; viewToday() puts it above the fold
// and leaves every other prompt (plan, reviews, corrections, rewards) below without repeating it.

// Average seconds per question from the student's own timed answers, or null if there are too few.
function todaySecPerQ() {
  let ms = 0,
    n = 0;
  for (const k in S.lp || {}) {
    const a = S.lp[k];
    if (a && a.msN) {
      ms += a.ms || 0;
      n += a.msN;
    }
  }
  return n >= 5 ? ms / n / 1000 : null;
}
// Minutes for a round of nQ questions, estimated from the student's pace; null when unknown.
function todayEstMin(nQ) {
  const s = todaySecPerQ();
  return s == null ? null : Math.max(1, Math.round((s * nQ) / 60));
}
const todayCap = s => (s ? s[0].toUpperCase() + s.slice(1) : '');
const todayWhen = dl => (dl === 0 ? 'today' : dl === 1 ? 'tomorrow' : `in ${dl} days`);
// Corrections the student can act on now vs ones that only open later (delayed recheck).
function todayCorrections(cid) {
  if (typeof mistakeQueue === 'function') return mistakeQueue(cid);
  const all = S.mistakes.filter(m => REG[m.nk] && REG[m.nk].course.id === cid);
  return { due: [], open: all, waiting: [], ready: all };
}
function todayCorrectionText(cq) {
  const a = [];
  if (cq.open.length) a.push(`${cq.open.length} to correct`);
  if (cq.due.length) a.push(`${cq.due.length} ready for a delayed recheck`);
  return a.join(' · ');
}
// The single next action. Ordered by what would cost the student most to leave:
// an exam clock already running, an exam within 3 days, a high-priority plan item,
// corrections, the rest of the plan, due reviews, then a first topic or the next topic.
function todayNext(C) {
  const d = ensureDaily(),
    goal = S.goal;
  const answered = S.stats.ans || 0;
  const mk = typeof mockSaved === 'function' ? mockSaved() : null;
  if (mk) {
    const left = mk.deadline ? mk.deadline - Date.now() : null;
    const n = Math.max(0, mk.base - mk.log.length);
    return {
      key: 'mock',
      attrs: 'data-act="mockresume"',
      title: `Resume ${esc(mk.sp.title)}`,
      course: CREG[mk.sp.cid].name,
      min: left != null && left > 0 ? Math.ceil(left / 60e3) : null,
      minLbl: 'left on the clock',
      why:
        left == null
          ? `You stopped with ${n} question${n === 1 ? '' : 's'} unanswered. Finish it to get the full report.`
          : left <= 0
            ? 'Time ran out. Open it to see your report.'
            : `${mk.log.length} of ${mk.base} answered, and the clock kept running, like the real exam.`,
      extra: `<button class="btn btn-ghost btn-sm" data-act="mockdiscard">${ic('x', 16)} Discard this exam</button>`
    };
  }
  const ex = upcoming().find(e => daysUntil(e.date) <= 3 && examReady(e) < 80);
  if (ex) {
    const dl = daysUntil(ex.date),
      R = readiness(ex);
    return {
      key: 'exam',
      attrs: `data-act="start" data-type="exam" data-id="${esc(ex.id)}"`,
      title: `Prepare for ${esc(ex.title)}`,
      course: CREG[ex.course] ? CREG[ex.course].name : '',
      min: todayEstMin(10),
      why: R.tried
        ? `It's ${todayWhen(dl)} and you're about ${R.pct}% ready. This round targets its weakest and least-practised topics.`
        : `It's ${todayWhen(dl)} and you haven't practised any of its topics yet. This round starts with them.`,
      extra: `<button class="btn btn-ghost btn-sm" data-act="guide" data-id="${esc(ex.id)}">${ic('book', 16)} Read the quiz guide first</button>`
    };
  }
  const P = planToday();
  const todo = P.items.filter(i => !i.done);
  const planAct = it => {
    const n = REG[it.k];
    return {
      key: 'plan:' + it.k,
      planKey: it.k,
      attrs: `data-act="plango" data-id="${it.k}" data-t="${it.kind}"`,
      title: `${KIND_LBL[it.kind]}: ${esc(n.name)}`,
      course: n.course.name,
      min: it.min,
      why: `${esc(todayCap(it.why[0]))}${it.why[1] ? `, and ${esc(it.why[1])}` : ''}. ${esc(it.out)}.`
    };
  };
  if (todo[0] && todo[0].pri === 'High') return planAct(todo[0]);
  const cq = todayCorrections(C.id);
  if (cq.ready.length) {
    const nQ = Math.min(6, cq.ready.length);
    return {
      key: 'fix',
      attrs: 'data-act="fix"',
      title: cq.open.length ? 'Correct past mistakes' : 'Recheck corrected mistakes',
      course: C.name,
      min: todayEstMin(nQ),
      why: cq.open.length
        ? `${todayCorrectionText(cq)}. Fixing a mistake while it's recent stops it from repeating on a test.`
        : `${cq.due.length} correction${cq.due.length === 1 ? ' is' : 's are'} due for a delayed recheck on a fresh problem, which shows whether the fix stuck.`
    };
  }
  if (todo[0]) return planAct(todo[0]);
  const due = allNodes(C.id).filter(n => isDue(n.key)).length;
  if (due)
    return {
      key: 'review',
      attrs: 'data-act="review"',
      title: 'Smart review',
      course: C.name,
      min: todayEstMin(8),
      why: `${due} topic${due === 1 ? ' is' : 's are'} due for review, weakest first. Reviewing on time keeps them from fading.`
    };
  const rec = recommended(C.id),
    rn = REG[rec];
  if (!answered)
    return {
      key: 'first',
      attrs: `data-act="plango" data-id="${rec}" data-t="learn"`,
      title: `Start ${esc(rn.name)}`,
      course: C.name,
      min: 12,
      why: `It's the first topic in ${esc(rn.world.title)}. Your first answers give the plan something to work from.`
    };
  const caught = d.xp >= goal;
  const M = lpMastery(rec);
  const lead = caught ? 'Optional. ' : 'Nothing is due. ';
  return {
    key: caught ? 'done' : 'next',
    attrs: `data-act="plango" data-id="${rec}" data-t="${S.stars[rec] ? 'practice' : 'learn'}"`,
    title: `${S.stars[rec] ? 'Practise' : 'Continue with'} ${esc(rn.name)}`,
    course: C.name,
    min: 10,
    why: M.n
      ? `${lead}It's your lowest-mastery topic in ${C.name}: about ${M.pct}% from ${M.n} answer${M.n === 1 ? '' : 's'}.`
      : `${lead}It's the next topic on your ${C.name} path.`
  };
}
function todayNextHtml(nx, cq) {
  const meta = [nx.course, nx.min ? `about ${nx.min} min${nx.minLbl ? ' ' + nx.minLbl : ''}` : ''].filter(Boolean);
  const css = `<style>.nextup{margin-top:var(--s5);padding:var(--s4) var(--s5) var(--s5)}.nextup .btn-primary{width:100%;height:auto;min-height:48px;padding:10px 18px;justify-content:space-between;gap:12px;text-align:left}.nextup .cta-t span{white-space:normal;overflow-wrap:anywhere}.nextup .nx-why{margin:10px 2px 0;color:var(--ink-2);line-height:1.5;overflow-wrap:anywhere}.nextup .nx-x{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.nextup .nx-done{display:flex;gap:12px;align-items:flex-start;margin-bottom:14px}</style>`;
  if (nx.key === 'done') {
    const wait = cq.waiting.length
      ? ` ${cq.waiting.length} corrected mistake${cq.waiting.length === 1 ? '' : 's'} will be ready for a recheck later.`
      : '';
    return `${css}<section class="nextup group" aria-labelledby="nx-h"><div class="nx-done"><span class="mark" style="background:var(--good-soft);color:var(--good)">${ic('check', 18, 2)}</span><div><h2 class="t-sec" id="nx-h" style="margin:0">You're done for today</h2><p class="nx-why" style="margin-top:4px">Daily goal reached and nothing is due.${wait} Come back tomorrow, or keep going if you like.</p></div></div><button class="btn btn-secondary btn-block" ${nx.attrs} aria-describedby="nx-why">${nx.title}</button><p class="t-label nx-why" id="nx-why" style="margin-top:8px">${nx.why}</p></section>`;
  }
  return `${css}<section class="nextup group" aria-labelledby="nx-h"><h2 class="t-label" id="nx-h" style="margin:0 2px 10px">Study next</h2><button class="btn btn-primary btn-lg" ${nx.attrs} aria-describedby="nx-why"><span class="cta-t"><span>${nx.title}</span><small>${esc(meta.join(' · '))}</small></span>${ic('chev')}</button><p class="nx-why" id="nx-why"><b style="font-weight:500">Why:</b> ${nx.why}</p>${nx.extra ? `<div class="nx-x">${nx.extra}</div>` : ''}</section>`;
}
// Today's plan, minus the item already offered as the next action. Keeps the time-budget control.
function todayPlanHtml(nx) {
  const P = planToday();
  const dm = S.dailyMin || 45;
  if (!P.items.length)
    return `<div class="sec"><div class="sec-h"><h2 class="t-sec">Today's plan</h2><button class="link" data-act="dmin" aria-label="Study time a day: ${dm} minutes. Change">${dm} min a day</button></div><p class="t-sub" style="margin:0">Nothing urgent in the plan. Add a test under Coming up so the plan can work toward it.</p></div>`;
  const left = P.items.filter(i => !i.done).reduce((a, i) => a + i.min, 0);
  const rest = P.items.filter(i => i.k !== nx.planKey);
  const rows = rest
    .map(it => {
      const n = REG[it.k];
      return `<button class="row prow${it.done ? ' done' : ''}" data-act="plango" data-id="${it.k}" data-t="${it.kind}" style="--course:var(--c-${n.course.id})">${markEl(it.k)}<span class="main-t"><span class="t">${KIND_LBL[it.kind]}: ${esc(n.name)}</span><span class="s">${esc(todayCap(it.why[0]))}${it.why[1] ? `, and ${esc(it.why[1])}` : ''}.</span><span class="s pmeta">${n.course.name} · ${it.min} min · ${it.pri} priority${it.done ? ' · Done today' : ''}</span></span><span class="end">${it.done ? ic('check', 16, 2.4) : ic('chev', 16)}</span></button>`;
    })
    .join('');
  return `<div class="sec plan"><div class="sec-h"><h2 class="t-sec">Today's plan</h2><button class="link" data-act="dmin" aria-label="${left ? `${left} minutes left. ` : ''}Study time a day: ${dm} minutes. Change">${left ? `${left} min left` : 'All done'} · ${dm} min a day</button></div>${rows ? `<div class="group">${rows}</div>` : `<p class="t-sub" style="margin:0">The next action above is the whole plan for today.</p>`}<p class="t-sub pnote">${nx.planKey ? 'Your next action above is the top item. ' : ''}The plan updates every time you practise. Missed a day? It reshuffles around what's due and what's coming up.</p></div>`;
}
function todayRecheckWhen(t) {
  const dd = Math.floor(new Date(t).setHours(0, 0, 0, 0) / 864e5) - Math.floor(new Date().setHours(0, 0, 0, 0) / 864e5);
  const tm = new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return dd <= 0
    ? `later today, ${tm}`
    : dd === 1
      ? `tomorrow, ${tm}`
      : new Date(t).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' });
}
function viewToday() {
  const d = ensureDaily(),
    h = hist(),
    L = lvlInfo(S.xp),
    stk = liveStreak(),
    C = CREG[S.course],
    ns = allNodes(C.id);
  const due = ns.filter(n => isDue(n.key)).length;
  const cq = todayCorrections(C.id);
  const goal = S.goal;
  const acc = h.q ? Math.round((h.c / h.q) * 100) : null;
  const nx = todayNext(C);
  let o = `<div class="hello"><div><h1 class="t-title">${greet()}${S.name ? `, ${esc(S.name)}` : ''}</h1><p class="t-sub">${fmtDate(new Date())}</p></div><button class="icon-btn mob-only" data-act="settings" aria-label="Settings">${ic('settings', 22)}</button></div>`;
  if (location.protocol === 'file:' && window.MARGIN_MAC && !S.xp)
    o += '<p class="tip">Local build · Your existing study history is available under View → Use GitHub Pages Build. Use Move progress to copy it here.</p>';
  if (S.lastDay && S.lastDay !== dayStr() && stk > 0)
    o += `<div style="margin-top:16px" class="badge gold">${ic('flame', 14)} Study today to keep your ${stk}-day streak</div>`;
  o += todayNextHtml(nx, cq);
  o += `<section class="hero" aria-label="Today's progress"><button class="emblem" data-act="level" aria-label="Level ${L.n}, ${Math.min(100, Math.round((d.xp / goal) * 100))}% of today's goal">${emblem(168, d.xp / goal, { draw: true })}</button>
   <div class="stats"><div class="kv"><div class="k">Daily goal</div><div class="v num">${Math.min(d.xp, goal)}<small> / ${goal} XP</small></div></div><div class="kv"><div class="k">Streak</div><div class="v num">${stk}<small> ${stk === 1 ? 'day' : 'days'}</small></div></div>
   <div class="kv"><div class="k">Level ${L.n}</div><div class="bar gold" style="margin-top:12px"><i style="width:${(L.into / L.need) * 100}%"></i></div><div class="muted num" style="font-size:12px;margin-top:6px">${L.need - L.into} XP to level ${L.n + 1}</div></div><div class="kv"><div class="k">Accuracy today</div><div class="v num">${acc == null ? '—' : acc + '%'}<small>${h.q ? ` · ${h.q} answered` : ''}</small></div></div></div></section>`;
  if (S.pendingChests.length) {
    const top = S.pendingChests.slice().sort((a, b) => 'CREL'.indexOf(b) - 'CREL'.indexOf(a))[0];
    o += `<div class="sec" style="margin-top:16px"><button class="reward pulse" data-act="openpending"><span class="seal" style="--rc:var(--rc-${top})">${ic('seal', 20)}</span><span class="main-t"><span class="t" style="font-weight:500">${S.pendingChests.length === 1 ? 'A reward is waiting' : `${S.pendingChests.length} rewards are waiting`}</span><span class="s muted" style="display:block;font-size:13px">Next: ${RAR[top].n}. Open to add to your library.</span></span>${ic('chev')}</button></div>`;
  }
  const bb = (S.blitz[C.id] || {}).best || 0;
  if (nx.key !== 'mock') o += mockResumeHtml();
  o += finalsCardHtml();
  o += todayPlanHtml(nx);
  {
    const up = upcoming().filter(e => daysUntil(e.date) <= 30);
    if (up.length)
      o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Coming up</h2><button class="link" data-act="exams">Edit</button></div><div class="group">${up
        .map(e => {
          const dl = daysUntil(e.date),
            R = readiness(e);
          return `<button class="row" data-act="guide" data-id="${esc(e.id)}"><span class="cd num"><b>${dl}</b><small>${dl === 1 ? 'day' : 'days'}</small></span><span class="main-t"><span class="t">${esc(e.title)}</span><span class="s">${CREG[e.course] ? CREG[e.course].name : ''}, ${dl === 0 ? 'today' : dl === 1 ? 'tomorrow' : exDate(e.date)}. ${R.tried ? `Ready: ${R.pct}%` : 'Not practised yet'}</span></span><span class="end"><span class="btn btn-secondary btn-sm" aria-hidden="true">Quiz guide</span></span></button>`;
        })
        .join('')}</div></div>`;
  }
  const fixRow =
    cq.ready.length && nx.key !== 'fix'
      ? `<button class="row" data-act="fix"><span class="mark">${ic('undo', 18)}</span><span class="main-t"><span class="t">${cq.open.length ? 'Correct past mistakes' : 'Recheck corrected mistakes'}</span><span class="s">${todayCorrectionText(cq)}</span></span><span class="end"><span class="badge num">${cq.ready.length}</span>${ic('chev', 16)}</span></button>`
      : '';
  const waitRow = cq.waiting.length
    ? `<div class="row" role="note"><span class="mark">${ic('clock', 18)}</span><span class="main-t"><span class="t">${cq.waiting.length} corrected, recheck later</span><span class="s">Not due yet. The next delayed recheck opens ${todayRecheckWhen(Math.min(...cq.waiting.map(m => m.recheckAt)))}</span></span></div>`
    : '';
  o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Practice ${C.name}</h2><button class="link" data-act="nav" data-id="courses">All topics</button></div><div class="group">
   ${nx.key === 'review' ? '' : `<button class="row" data-act="review"><span class="mark">${ic('review', 18)}</span><span class="main-t"><span class="t">Smart review</span><span class="s">${due ? `${due} topic${due > 1 ? 's' : ''} due, weakest first` : "Mixed questions from topics you've started"}</span></span><span class="end">${due ? `<span class="badge due num">${due}</span>` : ''}${ic('chev', 16)}</span></button>`}
   <button class="row" data-act="sprint"><span class="mark">${ic('bolt', 18)}</span><span class="main-t"><span class="t">Sprint</span><span class="s">60 seconds. ${bb ? `Your best is ${bb}.` : 'Answer as many as you can.'}</span></span><span class="end">${ic('chev', 16)}</span></button>
   ${learnPracticeDueHtml()}
   ${(() => {
     const f = fcDue(C.id);
     const n = f.due.length + f.fresh.length;
     return `<button class="row" data-act="fc" data-id="${C.id}"><span class="mark">${ic('cards', 18)}</span><span class="main-t"><span class="t">Flashcards</span><span class="s">${n ? `${f.due.length ? `${f.due.length} due` : ''}${f.due.length && f.fresh.length ? ', ' : ''}${f.fresh.length ? `${f.fresh.length} new` : ''}. Definitions and your mistakes` : 'All caught up. New cards unlock tomorrow'}</span></span><span class="end">${f.due.length ? `<span class="badge due num">${f.due.length}</span>` : ''}${ic('chev', 16)}</span></button>`;
   })()}
   ${fixRow}${waitRow}</div></div>`;
  o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Today's goals</h2><span class="link">${Object.keys(d.claimed).length} of ${d.quests.length}</span></div><div class="group">${d.quests
    .map(k => {
      const Q = QUESTS[k];
      if (!Q) return '';
      const v = Math.min(Q.get(d), Q.goal),
        done = d.claimed[k];
      return `<div class="row"><span class="mark" style="${done ? 'background:var(--good-soft);color:var(--good)' : ''}">${done ? ic('check', 18, 2) : `<span class="num" style="font-family:var(--font-sans);font-size:13px">${v}/${Q.goal}</span>`}</span><span class="main-t"><span class="t">${Q.t}</span><span class="bar" style="margin-top:8px;max-width:260px"><i style="width:${(v / Q.goal) * 100}%"></i></span></span><span class="end">${ic('gem', 14)}<span class="num">5</span></span></div>`;
    })
    .join('')}</div>
   <p class="t-label" style="margin:10px 2px 0">${d.bonus ? 'All goals complete for today.' : 'Complete all three for an Epic reward.'}</p></div>`;
  {
    const days = S.lastBackup ? Math.floor((Date.now() - S.lastBackup) / 864e5) : null;
    if ((S.xp || 0) >= 100 && (days === null || days >= 7) && !(typeof sbActive === 'function' && sbActive()) && !dbRef)
      o += `<div class="sec"><div class="group"><button class="row" data-act="xfer" data-id="out"><span class="mark">${ic('undo', 17)}</span><span class="main-t"><span class="t">Back up your progress</span><span class="s">${days === null ? 'Not backed up yet' : `Last backup ${days} days ago`}. Your progress is only stored on this device. Sign in under Settings to sync and back it up automatically.</span></span><span class="end">${ic('chev', 16)}</span></button></div></div>`;
  }
  o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">This week</h2><button class="link" data-act="nav" data-id="stats">Statistics</button></div><div class="group" style="padding:16px">${weekBars()}</div></div>`;
  return o;
}
function weekBars() {
  const days = [...Array(7)].map((_, i) => dayOffset(i - 6));
  const vals = days.map(d => (S.hist[dayStr(d)] || {}).q || 0);
  const mx = Math.max(10, ...vals);
  return `<div class="week" role="img" aria-label="Questions answered over the last 7 days">${days.map((d, i) => `<div class="d"><span class="muted num" style="font-size:11px">${vals[i] || ''}</span><div class="col ${i === 6 ? 'today' : vals[i] ? 'on' : ''}" style="height:${Math.max(3, (vals[i] / mx) * 56)}px"></div><span class="lbl">${d.toLocaleDateString(undefined, { weekday: 'narrow' })}</span></div>`).join('')}</div>`;
}
