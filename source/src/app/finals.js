// ================= FINALS: one countdown plan for every exam =================
// Fall 2026 dates the course pages give (check Quest: sections can differ); the rest the student types in (the exam schedule needs a login).
const KNOWN_FINALS = {
  chlab: { date: '2026-12-16', time: '12:30', title: 'CHEM 120L lab exam' },
  m135: { date: '2026-12-17', time: '16:00', title: 'MATH 135 final' }
};
const FIN_TITLE = { chlab: 'CHEM 120L lab exam', phlab: 'PHYS 121L lab exam' };
const finTitle = cid => FIN_TITLE[cid] || `${CREG[cid].name} final`;
const finMins = cid => (FINALS[cid] ? FINALS[cid].mins : 60);
// Exam seasons at Waterloo: late Nov to Dec 23, late Mar to Apr 27, late Jul to Aug 16
function finalsSeason(d = new Date()) {
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  return (md >= 1125 && md <= 1223) || (md >= 328 && md <= 427) || (md >= 720 && md <= 816);
}
const finals = () => upcoming().filter(e => e.kind === 'final');
const finOf = cid => finals().find(e => e.course === cid);
const fmtTime = t => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};

function finalsCardHtml() {
  const fs = finals();
  if (fs.length) {
    const f = fs[0],
      dl = daysUntil(f.date);
    return `<div class="sec"><div class="group"><button class="row" data-act="finals"><span class="cd num"><b>${dl}</b><small>${dl === 1 ? 'day' : 'days'}</small></span><span class="main-t"><span class="t">Finals plan</span><span class="s">${fs.length} exam${fs.length > 1 ? 's' : ''}. Next: ${esc(f.title)}, ${dl === 0 ? 'today' : dl === 1 ? 'tomorrow' : exDate(f.date)}</span></span><span class="end">${ic('chev', 16)}</span></button></div></div>`;
  }
  if (!finalsSeason()) return '';
  return `<div class="sec"><div class="group"><button class="row" data-act="finals"><span class="mark">${ic('clock', 18)}</span><span class="main-t"><span class="t">Set up your finals</span><span class="s">Add your exam dates and get a day-by-day plan to each one</span></span><span class="end">${ic('chev', 16)}</span></button></div></div>`;
}

// ---------- the schedule ----------
// Ranks an exam's topics: least mastered first, untried before tried-and-fine.
function finTopics(e) {
  const ks = e.worlds.flatMap(w => (WREG[w] ? WREG[w].nodes.map(n => n.key) : []));
  return ks
    .map(k => {
      const M = lpMastery(k),
        R = recall(k);
      const m = M.n ? M.pct * (R == null ? 1 : 0.6 + 0.4 * R) : 35;
      return { k, sc: m };
    })
    .sort((a, b) => a.sc - b.sc)
    .map(x => x.k);
}
function finPlan(budget) {
  const fs = finals();
  if (!fs.length) return [];
  const t0 = todayNum();
  const last = Math.max(...fs.map(e => dateNum(e.date)));
  const days = [];
  for (let n = t0; n <= last; n++) days.push({ n, blocks: [], used: 0 });
  const at = n => days[n - t0];
  // 1. Full simulations: the latest day at least two days before (else one day before, else today) with room
  for (const e of fs) {
    const ed = dateNum(e.date),
      len = finMins(e.course) + 20;
    const cands = [ed - 2, ed - 3, ed - 4, ed - 1, t0].filter(n => n >= t0 && n < ed);
    const done = (S.mocks || []).some(m => m.c === e.course && m.mode === 'final' && Date.now() - m.at < 5 * 864e5);
    if (done) continue;
    const busy = n => fs.some(x => dateNum(x.date) === n);
    const n =
      cands.find(n => !busy(n) && at(n).used + len <= budget) ??
      cands.find(n => at(n).used + len <= budget) ??
      cands[0];
    if (n == null) continue;
    at(n).blocks.push({ kind: 'sim', e, min: len });
    at(n).used += len;
  }
  // 2. The day of each exam: the exam itself, and a short warm-up if it's after noon
  for (const e of fs) {
    const D = at(dateNum(e.date));
    if (e.time && e.time >= '12:00') {
      D.blocks.push({ kind: 'warm', e, min: 20 });
      D.used += 20;
    }
    D.blocks.push({ kind: 'exam', e, min: 0 });
  }
  // 3. Fill the rest of each day, weighted by how close and how unready each exam is
  const queue = {};
  for (const e of fs) queue[e.id] = { ks: finTopics(e), i: 0 };
  for (const D of days) {
    const live = fs.filter(e => dateNum(e.date) > D.n);
    let left = Math.floor((budget - D.used) / 15) * 15;
    if (!live.length || left < 30) continue;
    const w = live.map(e => {
      const r = readiness(e).pct;
      return (1.15 - r / 100) / Math.pow(dateNum(e.date) - D.n, 0.8);
    });
    const tot = w.reduce((a, b) => a + b, 0);
    let alloc = live.map((e, i) => ({ e, min: Math.floor((left * w[i]) / tot / 15) * 15 }));
    alloc = alloc.filter(a => a.min >= 30);
    if (!alloc.length) alloc = [{ e: live[w.indexOf(Math.max(...w))], min: left }];
    const spare = left - alloc.reduce((a, b) => a + b.min, 0);
    alloc.sort((a, b) => b.min - a.min)[0].min += Math.floor(spare / 15) * 15;
    for (const a of alloc) {
      let m = a.min;
      if (dateNum(a.e.date) - D.n === 1 && m >= 30) {
        D.blocks.push({ kind: 'weak', e: a.e, min: 30 });
        m -= 30;
      }
      const Q = queue[a.e.id];
      let lastB = null;
      while (m >= 30 && Q.ks.length) {
        lastB = { kind: 'topic', e: a.e, k: Q.ks[Q.i++ % Q.ks.length], min: 30 };
        D.blocks.push(lastB);
        m -= 30;
      }
      if (lastB && m > 0) {
        lastB.min += m;
        m = 0;
      }
      D.used += a.min - m;
    }
  }
  return days;
}

function finBlockHtml(b, isToday) {
  const c = `<span class="fdot" style="background:var(--c-${b.e.course},var(--ink-3))"></span>`;
  const d = ensureDaily();
  let t, s, act;
  if (b.kind === 'exam') {
    t = `${esc(b.e.title)}${b.e.time ? ` at ${fmtTime(b.e.time)}` : ''}`;
    s = 'Exam day';
  } else if (b.kind === 'sim') {
    t = `Full simulation: ${esc(b.e.title)}`;
    s = `${fmtMin(finMins(b.e.course) * 60e3)} under exam conditions, then 20 min on the report`;
    act = `data-act="mockgo" data-id="final" data-c="${b.e.course}" data-e="${b.e.id}"`;
  } else if (b.kind === 'weak') {
    t = `Weakest topics drill: ${CREG[b.e.course].name}`;
    s = '10 questions from your weakest topics and what they build on';
    act = `data-act="mockgo" data-id="weak" data-c="${b.e.course}"`;
  } else if (b.kind === 'warm') {
    t = `Warm-up: ${CREG[b.e.course].name}`;
    s = 'Flashcards and past mistakes. Nothing new today';
    act = `data-act="fc" data-id="${b.e.course}"`;
  } else {
    const M = lpMastery(b.k);
    t = REG[b.k].name;
    s = `${CREG[b.e.course].name}, ${M.n ? `${Math.round(M.pct)}% mastery` : 'not started yet'}`;
    act = `data-act="start" data-type="node" data-id="${b.k}"`;
  }
  const done =
    isToday &&
    ((b.kind === 'topic' && d.pd && d.pd[b.k]) ||
      (b.kind === 'sim' &&
        (S.mocks || []).some(m => m.c === b.e.course && m.mode === 'final' && m.at > Date.now() - 864e5)));
  const inner = `${c}<span class="main-t"><span class="t">${t}</span><span class="s">${s}</span></span><span class="end">${b.min ? `<span class="num">${b.min} min</span>` : ''}${done ? ic('check', 16, 2.2) : act && isToday ? ic('chev', 16) : ''}</span>`;
  return act && isToday
    ? `<button class="row${done ? ' fdone' : ''}" ${act}>${inner}</button>`
    : `<div class="row${done ? ' fdone' : ''}">${inner}</div>`;
}

function viewFinals() {
  const cs = readyCourses();
  const budget = S.finMin || 180;
  let o = `<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="home" aria-label="Close">${ic('x')}</button><span class="t-label" style="flex:1">Finals</span></div></div><article class="read finals">`;
  o += `<h1 class="t-title">Finals plan</h1><p class="t-sub">A schedule from today to your last exam, built from your mastery estimates. It's rebuilt every time you open it, so it adjusts as you practise.</p>`;
  // exams
  o += `<section class="rs"><h2 class="rs-h"><span class="rs-n">Your exams</span></h2><div class="group">`;
  for (const c of cs) {
    const e = finOf(c.id);
    if (e) {
      const dl = daysUntil(e.date),
        R = readiness(e);
      o += `<div class="row frow"><span class="cd num"><b>${dl}</b><small>${dl === 1 ? 'day' : 'days'}</small></span><span class="main-t"><span class="t">${esc(e.title)}</span><span class="s">${exDate(e.date)}${e.time ? `, ${fmtTime(e.time)}` : ''}. ${R.tried ? `Ready: about ${R.pct}% (${R.conf === 'high' ? 'high' : R.conf === 'medium' ? 'medium' : 'low'} confidence, ${R.tried} of ${R.ks.length} topics tried)` : `No answers yet on its ${R.ks.length} topics, so no readiness estimate`}</span>
       <span class="fbtns"><button class="btn btn-secondary btn-sm" data-act="mockgo" data-id="final" data-c="${c.id}" data-e="${e.id}">Simulate</button><button class="btn btn-ghost btn-sm" data-act="mockgo" data-id="weak" data-c="${c.id}">Weakest topics</button><button class="btn btn-ghost btn-sm" data-act="guide" data-id="${e.id}">Study guide</button></span></span><button class="icon-btn" data-act="findel" data-id="${e.id}" aria-label="Remove ${esc(e.title)}">${ic('x', 16)}</button></div>`;
    } else {
      const K = KNOWN_FINALS[c.id];
      o += `<div class="row frow"><span class="mark">${ic('clock', 18)}</span><span class="main-t"><span class="t">${esc(finTitle(c.id))}</span><span class="s">${K ? `From the Fall 2026 course page: ${exDate(K.date)}, ${fmtTime(K.time)}. Check yours in Quest` : 'Date not set. It’s on the Final Examination Schedule in Quest'}</span>
       <span class="fform"><input class="textin" type="date" id="fd-${c.id}" value="${K ? K.date : ''}" aria-label="${esc(finTitle(c.id))} date"><input class="textin" type="time" id="ft-${c.id}" value="${K ? K.time : ''}" aria-label="${esc(finTitle(c.id))} start time"><button class="btn btn-primary btn-sm" data-act="finadd" data-c="${c.id}">Add</button></span></span></div>`;
    }
  }
  o += `</div><p class="xerr" id="finerr" role="alert"></p></section>`;
  // plan
  const days = finPlan(budget);
  o += `<section class="rs"><h2 class="rs-h"><span class="rs-n">Day by day</span></h2>
   <div class="seg" role="group" aria-label="Study time a day" style="margin-bottom:12px">${[90, 120, 180, 240].map(m => `<button data-act="finmin" data-id="${m}" aria-pressed="${budget === m}" class="${budget === m ? 'on' : ''}">${m / 60} h</button>`).join('')}</div>`;
  if (!days.length) o += `<p class="t-sub">Add at least one exam date above to get a plan.</p>`;
  const t0 = todayNum();
  for (const D of days) {
    if (!D.blocks.length) continue;
    const dt = new Date();
    dt.setDate(dt.getDate() + (D.n - t0));
    const lab =
      D.n === t0
        ? 'Today'
        : D.n === t0 + 1
          ? 'Tomorrow'
          : dt.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
    const tot = D.blocks.reduce((a, b) => a + b.min, 0);
    o += `<div class="fday${D.n === t0 ? ' now' : ''}"><div class="fday-h"><span class="t-sec">${lab}</span><span class="t-label num">${fmtMin(tot * 60e3)}</span></div><div class="group">${D.blocks.map(b => finBlockHtml(b, D.n === t0)).join('')}</div></div>`;
  }
  o += `<p class="help">How it's built: each exam gets one full simulation two days before when there's room, a weakest-topics drill the day before, and a short warm-up on the day if the exam is in the afternoon. The rest of each day is split between exams by how close they are and how ready you are, weakest topics first. Readiness is an estimate from your answers so far.</p></section></article>`;
  return o;
}
function openFinals() {
  focusView(viewFinals());
}
function finAdd(cid) {
  const d = ($('#fd-' + cid) || {}).value || '',
    t = ($('#ft-' + cid) || {}).value || '';
  const err = !d ? 'Pick a date for that exam.' : daysUntil(d) < 0 ? 'That date has passed.' : '';
  if (err) {
    $('#finerr').textContent = err;
    return;
  }
  S.exams = (S.exams || []).concat({
    id: Date.now().toString(36),
    course: cid,
    title: finTitle(cid),
    date: d,
    time: t || '',
    worlds: CREG[cid].worlds.filter(w => w.nodes.length).map(w => w.key),
    kind: 'final'
  });
  save();
  toast(`Added ${finTitle(cid)}`, 'check');
  openFinals();
}
