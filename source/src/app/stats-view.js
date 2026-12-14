// ================= STATS =================
// Statistics answers: what improved, and what needs work?
// Rules: accuracy (what happened) is kept apart from mastery (an estimate); every figure carries its
// sample size; untested topics are never called weak; trends, unaided performance and retention appear
// only when stored data supports them; answers recorded before help tracking are never counted as unaided.

// A topic's recent attempts (the last 12 kept in S.srs), with what we can honestly say about each.
// An attempt is "tracked" only if it has its own attempt id and assistance flags (recorded after help
// tracking began). Legacy attempts have neither, so they can't be called unaided.
function stAttempts(k) {
  const s = S.srs[k];
  if (!s || !Array.isArray(s.h) || !s.h.length) return [];
  const h = s.h,
    m = Array.isArray(s.m) ? s.m : [],
    off = h.length - m.length,
    ids = Array.isArray(s.attemptIds) && s.attemptIds.length === h.length ? s.attemptIds : null;
  return h.map((ok, i) => {
    const f = i >= off ? m[i - off] : null,
      id = ids ? String(ids[i]) : '';
    const tracked = f != null && !!id && !id.startsWith('legacy-');
    const t = tracked ? parseInt(id, 10) || null : null;
    return { ok: !!ok, tracked, unaided: tracked && (f & 5) === 0, t };
  });
}
// Unaided results and measured delayed recall for a set of topics.
function stEvidence(ks) {
  let un = 0,
    unOk = 0,
    legacy = 0,
    pairs = 0,
    kept = 0;
  for (const k of ks) {
    const at = stAttempts(k);
    for (const a of at) {
      if (!a.tracked) legacy++;
      else if (a.unaided) {
        un++;
        if (a.ok) unOk++;
      }
    }
    // Delayed recall: a correct answer, then the next tracked unaided answer on the topic 20+ hours later.
    for (let i = 1; i < at.length; i++) {
      const p = at[i - 1],
        c = at[i];
      if (!p.ok || !p.tracked || !c.unaided || !p.t || !c.t || c.t - p.t < 20 * 36e5) continue;
      pairs++;
      if (c.ok) kept++;
    }
  }
  return { un, unOk, legacy, pairs, kept };
}
const stPct = (a, b) => (b ? Math.round((a / b) * 100) : null);
const stPl = (n, w, p) => `${n} ${n === 1 ? w : p || w + 's'}`;
// Earlier-vs-latest change on one topic; only with 10+ recorded answers and a 2-of-5 difference.
function stTrend(k) {
  const h = (S.srs[k] || {}).h || [];
  if (h.length < 10) return null;
  const a = h.slice(0, 5).reduce((x, y) => x + y, 0),
    b = h.slice(-5).reduce((x, y) => x + y, 0);
  return b - a >= 2 ? { k, dir: 'up', a, b, n: h.length } : a - b >= 2 ? { k, dir: 'down', a, b, n: h.length } : null;
}
function stCorrections(cid) {
  if (typeof mistakeQueue === 'function') return mistakeQueue(cid);
  const all = S.mistakes.filter(m => REG[m.nk] && REG[m.nk].course.id === cid);
  return { due: [], open: all, waiting: [], ready: all };
}
// Practice actions for a topic that needs work. Reuses existing actions only.
function stActions(k) {
  const wp = typeof weakPrereqs === 'function' ? weakPrereqs(k, 1) : [];
  const nm = esc(REG[k].name);
  return `<span class="st-acts"><button class="btn btn-secondary btn-sm" data-act="practise" data-id="${k}" aria-label="Practise ${nm}">Practise</button>${wp.length ? `<button class="btn btn-ghost btn-sm" data-act="guided" data-id="${k}" aria-label="Guided session on ${nm}, starting with ${esc(REG[wp[0]].name)}">Guided</button>` : ''}<button class="btn btn-ghost btn-sm" data-act="topic" data-id="${k}" aria-label="Details for ${nm}">Details</button></span>`;
}
function viewStats() {
  const C = CREG[S.course],
    ns = allNodes(C.id),
    keys = ns.map(n => n.key);
  const practised = keys.filter(k => S.lp && S.lp[k] && S.lp[k].n);
  const untested = keys.filter(k => !lpMastery(k).n && !(S.lp && S.lp[k] && S.lp[k].n));
  const ans = practised.reduce((s, k) => s + S.lp[k].n, 0),
    cor = practised.reduce((s, k) => s + S.lp[k].c, 0);
  const ms = practised.map(k => lpMastery(k)).filter(M => M.n);
  const mast = ms.length ? Math.round(ms.reduce((s, M) => s + M.pct, 0) / ms.length) : null;
  const ev = stEvidence(practised);
  const css = `<style>.stv .glance .s b{font-weight:500;color:var(--ink-2)}.stv .st-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:12px var(--s4);border-top:1px solid var(--line)}.stv .group>.st-row:first-child{border-top:0}.stv .st-row .main-t{display:flex;flex-direction:column;flex:1 1 180px;min-width:0}.stv .st-row .t{white-space:normal;overflow-wrap:anywhere}.stv .st-row .s{white-space:normal}.stv .st-acts{display:flex;flex-wrap:wrap;gap:6px}.stv .st-acts .btn{min-height:36px}.stv .st-tag{display:inline-block;font-size:var(--fs-micro);padding:1px 6px;border-radius:6px;background:var(--surface-2);color:var(--muted);margin-left:6px;vertical-align:1px}.stv .ttab .tn{white-space:normal;overflow-wrap:break-word;hyphens:auto}.stv .note{font-size:12px;margin:8px 2px 0}</style>`;
  let o = `${css}<div class="stv"><h1 class="t-title">Statistics</h1><p class="t-sub">What improved and what needs work, from your own answers. Estimates are labelled as estimates.</p>`;
  o += `<div class="seg" role="group" aria-label="Course" style="margin-top:20px">${readyCourses()
    .map(c => `<button data-stats-course="${c.id}" aria-pressed="${c.id === C.id}">${c.name}</button>`)
    .join('')}</div>`;

  // ---- course at a glance: measured vs estimated, each with its sample ----
  const unAcc = ev.un >= 5 ? stPct(ev.unOk, ev.un) : null;
  o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">${C.name} at a glance</h2></div><div class="glance">
  <div><div class="t-label">Accuracy</div><div class="num big">${ans ? stPct(cor, ans) + '%' : '–'}</div><div class="s">${ans ? `<b>Measured.</b> ${cor} of ${stPl(ans, 'answer')}, including ones with hints` : 'No answers yet'}</div></div>
  <div><div class="t-label">On your own</div><div class="num big">${unAcc == null ? '–' : unAcc + '%'}</div><div class="s">${unAcc != null ? `<b>Measured.</b> ${ev.unOk} of ${ev.un} recent answers with no hint, retry or correction` : ev.un ? `Only ${ev.un} recent unaided ${ev.un === 1 ? 'answer' : 'answers'} so far. Shown from 5` : 'No unaided answers recorded yet'}${ev.legacy ? `. ${ev.legacy} earlier ${ev.legacy === 1 ? 'answer was' : 'answers were'} recorded before help tracking and ${ev.legacy === 1 ? "isn't" : "aren't"} counted` : ''}</div></div>
  <div><div class="t-label">Mastery</div><div class="num big">${mast == null ? '–' : mast + '%'}</div><div class="s">${mast == null ? 'Appears after your first answers' : `<b>Estimate.</b> Average of ${stPl(ms.length, 'practised topic')}. Untested topics aren't counted`}</div></div>
  <div><div class="t-label">Coverage</div><div class="num big">${practised.length}<small> / ${keys.length}</small></div><div class="s">topics practised. ${stPl(untested.length, 'topic')} not started yet</div></div></div></div>`;

  // ---- what improved: only evidence-backed statements ----
  const trends = practised.map(stTrend).filter(Boolean);
  const up = trends.filter(t => t.dir === 'up'),
    down = trends.filter(t => t.dir === 'down');
  const cq = stCorrections(C.id);
  const imp = [];
  for (const t of up.slice(0, 3))
    imp.push(
      `<button class="row" data-act="topic" data-id="${t.k}"><span class="mark" style="color:var(--good)">${ic('check', 16, 2)}</span><span class="main-t"><span class="t" style="white-space:normal">${esc(REG[t.k].name)}</span><span class="s">${t.a}/5 on your earliest recorded answers, ${t.b}/5 on your latest five (${t.n} answers)</span></span><span class="end">${ic('chev', 16)}</span></button>`
    );
  if (ev.pairs >= 5)
    imp.push(
      `<div class="row"><span class="mark">${ic('review', 16)}</span><span class="main-t"><span class="t" style="white-space:normal">Remembered after a day or more: ${stPct(ev.kept, ev.pairs)}%</span><span class="s">Measured. ${ev.kept} of ${ev.pairs} times you came back to a topic you'd got right 20+ hours earlier and answered on your own</span></span></div>`
    );
  if (S.stats.fixed)
    imp.push(
      `<div class="row"><span class="mark">${ic('undo', 16)}</span><span class="main-t"><span class="t">${stPl(S.stats.fixed, 'past mistake')} corrected</span><span class="s">All courses, since you started</span></span></div>`
    );
  o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">What improved</h2></div>${
    imp.length
      ? `<div class="group">${imp.join('')}</div>`
      : `<p class="t-sub" style="margin:0">${ans ? 'No trend yet. A topic shows a trend after 10 answers, and delayed recall appears after 5 returns to topics a day or more later.' : 'Nothing to compare yet. Answer some questions and this fills in.'}</p>`
  }${ev.pairs && ev.pairs < 5 ? `<p class="t-sub note">Delayed recall: ${ev.pairs} of the 5 returns needed so far.</p>` : ''}</div>`;

  // ---- what needs work: weak (measured low), slipping (trend), fading (memory estimate) ----
  const weak = practised.filter(k => statusOf(k) === 'weak').sort((a, b) => lpMastery(a).pct - lpMastery(b).pct);
  const fading = practised.filter(k => {
    if (weak.includes(k)) return false;
    const R = recallShown(k);
    return R != null && R < 0.7;
  });
  const slip = down.map(t => t.k).filter(k => !weak.includes(k) && !fading.includes(k));
  const needRow = (k, label, why) => {
    const a = S.lp[k],
      M = lpMastery(k);
    return `<div class="st-row" style="--course:var(--c-${C.id})">${markEl(k)}<span class="main-t"><span class="t">${esc(REG[k].name)}<span class="st-tag">${label}</span>${M.conf === 'low' ? '<span class="st-tag">few answers</span>' : ''}</span><span class="s">${why} Right ${a.c} of ${a.n}. Mastery estimate ${M.pct}% (likely ${M.lo}–${M.hi}%).</span></span>${stActions(k)}</div>`;
  };
  const rows = [
    ...weak.slice(0, 5).map(k => needRow(k, 'Weak', '')),
    ...slip.slice(0, 2).map(k => {
      const t = down.find(x => x.k === k);
      return needRow(k, 'Slipping', `${t.a}/5 earlier, ${t.b}/5 on your latest five.`);
    }),
    ...fading.slice(0, 3).map(k => needRow(k, 'Fading', `Memory model estimates recall at ${Math.round(recallShown(k) * 100)}%.`))
  ];
  o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Needs work</h2>${cq.ready.length ? `<button class="link" data-act="fix">Review ${stPl(cq.ready.length, 'mistake')}</button>` : ''}</div>${
    rows.length
      ? `<div class="group">${rows.join('')}</div>`
      : `<p class="t-sub" style="margin:0">${practised.length ? 'Nothing you have practised is weak, slipping or fading right now.' : 'No weak topics, because nothing has been tested yet.'}</p>`
  }${cq.waiting.length ? `<p class="t-sub note">${stPl(cq.waiting.length, 'corrected mistake')} ${cq.waiting.length === 1 ? 'is' : 'are'} waiting for a delayed recheck. ${cq.waiting.length === 1 ? 'It opens' : 'They open'} on Today when due.</p>` : ''}</div>`;

  // ---- not started: untested, not weak ----
  if (untested.length) {
    const first = untested[0];
    o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Not started</h2><span class="link">${untested.length} of ${keys.length}</span></div><div class="group"><div class="st-row"><span class="main-t"><span class="t">${stPl(untested.length, 'topic')} with no answers yet</span><span class="s">Untested, not weak: there is no data on ${untested.length === 1 ? 'it' : 'them'} yet. ${untested
      .slice(0, 3)
      .map(k => esc(REG[k].name))
      .join(', ')}${untested.length > 3 ? ` and ${untested.length - 3} more` : ''}.</span></span><span class="st-acts"><button class="btn btn-secondary btn-sm" data-act="plango" data-t="learn" data-id="${first}" aria-label="Start ${esc(REG[first].name)}">Start ${esc(REG[first].name)}</button></span></div></div></div>`;
  }

  // ---- per-topic table: right (measured, with n) vs mastery (estimate) vs recall (estimate) ----
  if (practised.length)
    o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Topics</h2><span class="link">${practised.length} of ${keys.length} practised</span></div><div class="ttab" role="table" aria-label="${C.name} topics"><div class="tr th" role="row"><span role="columnheader">Topic</span><span role="columnheader">Right</span><span role="columnheader">Mastery</span><span role="columnheader">Recall</span></div>${practised
      .map(k => {
        const a = S.lp[k],
          M = lpMastery(k),
          R = recallShown(k);
        return `<button class="tr" role="row" data-act="topic" data-id="${k}"><span role="cell" class="tn">${esc(REG[k].name)}</span><span role="cell" class="num">${a.c}/${a.n}</span><span role="cell" class="num" title="likely ${M.lo}–${M.hi}%">${M.n ? `${M.pct}%<small> ±${Math.round((M.hi - M.lo) / 2)}</small>` : '–'}</span><span role="cell" class="num">${R == null ? '–' : Math.round(R * 100) + '%'}</span></button>`;
      })
      .join(
        ''
      )}</div><p class="t-sub note">Right = what you actually did, all answers. Mastery and recall are estimates; ± shows how unsure the estimate still is. Recall appears once a topic reaches 50% mastery.</p></div>`;

  // ---- insights and memory model from the engine (both evidence-gated there) ----
  {
    const ins = insights(C.id);
    if (ins.length)
      o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Insights</h2><span class="link">From your own answers</span></div><div class="group">${ins.map(i => `<${i.a ? 'button' : 'div'} class="row ins"${i.a ? ` data-act="topic" data-id="${i.a.k}"` : ''}><span class="main-t"><span class="t" style="white-space:normal;font-weight:400;line-height:1.5">${esc(i.t)}</span><span class="s">Based on: ${esc(i.b)}</span></span>${i.a ? `<span class="end">${ic('chev', 16)}</span>` : ''}</${i.a ? 'button' : 'div'}>`).join('')}</div></div>`;
  }
  if (practised.length) o += memoryHtml(C.id);

  // ---- all courses ----
  const tot = S.stats.ans,
    msT = Object.values(S.hist).reduce((a, h) => a + (h.ms || 0), 0);
  const best = S.bestStreak || S.streak;
  o += `<h2 class="t-sec" style="margin-top:32px">All courses</h2>
   <div class="kpis sec" style="margin-top:16px"><div><div class="t-label">Questions</div><div class="t-big num" style="font-size:28px;margin-top:6px">${tot}</div></div><div><div class="t-label">Accuracy</div><div class="t-big num" style="font-size:28px;margin-top:6px">${tot ? stPct(S.stats.cor, tot) + '%' : '–'}</div><div class="muted" style="font-size:12px;margin-top:4px">${tot ? `${S.stats.cor} of ${tot}, all answers` : 'No answers yet'}</div></div><div><div class="t-label">Time studied</div><div class="t-big num" style="font-size:28px;margin-top:6px">${msT < 36e5 ? fmtMin(msT) : `${Math.floor(msT / 36e5)}<small> h</small> ${Math.round((msT % 36e5) / 6e4)}<small> min</small>`}</div></div><div><div class="t-label">Best streak</div><div class="t-big num" style="font-size:28px;margin-top:6px">${best} <span style="font-size:15px;color:var(--muted)">${best === 1 ? 'day' : 'days'}</span></div></div></div>`;
  {
    const rows2 = readyCourses().map(c => ({ c, s: courseSummary(c.id) }));
    if (rows2.filter(r => r.s.ans).length > 1)
      o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Compare courses</h2></div><div class="ttab" role="table" aria-label="Compare courses"><div class="tr th" role="row"><span role="columnheader">Course</span><span role="columnheader">Right</span><span role="columnheader">Mastery</span><span role="columnheader">Tested</span></div>${rows2.map(({ c, s }) => `<button class="tr" role="row" data-stats-course="${c.id}"><span role="cell" class="tn">${c.name}<small> ${s.ans ? stPl(s.ans, 'answer') : 'not started'}</small></span><span role="cell" class="num">${s.acc == null ? '–' : s.acc + '%'}</span><span role="cell" class="num">${s.mast == null ? '–' : s.mast + '%'}</span><span role="cell" class="num">${s.pr}/${s.n}</span></button>`).join('')}</div><p class="t-sub note">Mastery averages practised topics only, so a course you've barely started isn't shown as weak. Tested = topics with at least one answer.</p></div>`;
  }
  // week-over-week, only with enough answers in both weeks
  {
    const day = i => S.hist[dayStr(dayOffset(-i))] || { q: 0, c: 0 };
    const sum = (from, to, f) => [...Array(to - from)].reduce((a, _, i) => a + (day(from + i)[f] || 0), 0);
    const q1 = sum(0, 7, 'q'),
      c1 = sum(0, 7, 'c'),
      q2 = sum(7, 14, 'q'),
      c2 = sum(7, 14, 'c');
    const MIN = 20;
    const line =
      q1 >= MIN && q2 >= MIN
        ? `Last 7 days: ${stPct(c1, q1)}% right of ${q1}. The 7 days before: ${stPct(c2, q2)}% of ${q2}. ${Math.abs(stPct(c1, q1) - stPct(c2, q2)) < 5 ? 'About the same.' : stPct(c1, q1) > stPct(c2, q2) ? 'Up.' : 'Down.'} All answers, including hints.`
        : `A weekly comparison appears once both of the last two weeks have ${MIN}+ answers (now ${q1} and ${q2}).`;
    const days = [...Array(14)].map((_, i) => dayOffset(i - 13));
    const hs = days.map(d => S.hist[dayStr(d)] || { q: 0, c: 0 });
    const mx = Math.max(10, ...hs.map(h => h.q));
    o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Last 14 days</h2><span class="link num">${hs.reduce((a, h) => a + h.q, 0)} answered</span></div><div class="group" style="padding:16px"><div class="chart" role="img" aria-label="Questions answered per day, correct and incorrect, last 14 days">${hs.map(h => `<div class="c" title="${h.c} of ${h.q} correct"><i style="height:${((h.q - h.c) / mx) * 100}%"></i><i class="ok" style="height:${(h.c / mx) * 100}%;border-radius:${h.q - h.c ? 0 : '3px 3px 0 0'}"></i></div>`).join('')}</div><div class="chart-x">${days.map((d, i) => `<span>${i % 2 ? '' : d.getDate()}</span>`).join('')}</div><div class="legend"><span><i style="background:var(--ink)"></i>Correct</span><span><i style="background:var(--surface-3)"></i>Incorrect</span></div></div><p class="t-sub note">${line}</p></div>`;
  }
  {
    const W = 18,
      start = dayOffset(-(W * 7 - 1) - new Date().getDay() + 6);
    let cells = '';
    for (let i = 0; i < W * 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const ds = dayStr(d);
      const q = (S.hist[ds] || {}).q || 0;
      const fut = d > new Date();
      cells += `<i class="${fut ? '' : q >= 30 ? 'l3' : q >= 12 ? 'l2' : q > 0 ? 'l1' : ''} ${ds === dayStr() ? 'today' : ''}" title="${ds}: ${q} questions" style="${fut ? 'visibility:hidden' : ''}"></i>`;
    }
    o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Activity</h2><span class="link">Last ${W} weeks</span></div><div class="group" style="padding:16px"><div class="heat" id="heat" role="img" aria-label="Study activity heatmap, last ${W} weeks">${cells}</div><div class="legend"><span>Less</span><span><i style="background:var(--surface-3)"></i></span><span><i style="background:color-mix(in srgb,var(--gold) 30%,var(--surface-3))"></i></span><span><i style="background:color-mix(in srgb,var(--gold) 60%,var(--surface-3))"></i></span><span><i style="background:var(--gold)"></i></span><span>More</span></div></div></div>`;
  }
  const bestRows = COURSES.filter(c => (S.blitz[c.id] || {}).best).map(c => [`Best sprint, ${c.name}`, S.blitz[c.id].best]);
  o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Records</h2></div><div class="group">${[['Longest run of correct answers', S.stats.bestCombo], ['Rounds completed', S.stats.rounds], ['Perfect rounds', S.stats.perfects], ['Tests and exams passed', S.stats.bossWins], ['Past mistakes corrected', S.stats.fixed], ...(bestRows.length ? bestRows : [['Best sprint', 'None yet']])].map(([a, b]) => `<div class="row" style="min-height:48px"><span class="main-t"><span class="t" style="font-weight:400">${a}</span></span><span class="end num" style="color:var(--ink)">${b}</span></div>`).join('')}</div></div></div>`;
  return o;
}
// Course switch inside Statistics stays on Statistics (the shared 'course' action opens Courses).
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-stats-course]');
  if (!b || !CREG[b.dataset.statsCourse]) return;
  S.course = b.dataset.statsCourse;
  save();
  go('stats');
  const nb = document.querySelector(`.seg [data-stats-course="${S.course}"]`);
  if (nb) nb.focus();
});
