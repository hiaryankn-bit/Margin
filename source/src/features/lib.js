// =====================================================================
// Formula & concept library, outside resources, guided sessions, analytics,
// memory (retention) view, focus sessions, calendar, sharing & challenges,
// document intelligence, error log.
// =====================================================================

// ---------- Formula & concept library ----------
let LIBQ = '',
  LIBC = null;
function libModal(cid) {
  LIBC = cid || LIBC || S.course;
  modal(
    `<div class="box-h"><span class="mark">${ic('book', 18)}</span><div><div class="t-label">All four courses</div><h2 class="t-title">Formula and concept library</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <div class="seg" role="group" aria-label="Course">${readyCourses()
   .map(c => `<button data-act="libc" data-id="${c.id}" aria-pressed="${c.id === LIBC}">${c.name}</button>`)
   .join('')}<button data-act="libc" data-id="all" aria-pressed="${LIBC === 'all'}">All</button></div>
 <input class="textin" id="libq" value="${esc(LIBQ)}" placeholder="Search formulas, definitions, theorems" style="margin-top:12px" autocomplete="off" aria-label="Search the library">
 <div id="libout">${libList()}</div>`,
    true
  );
  setTimeout(() => {
    const i = $('#libq');
    if (i)
      i.oninput = () => {
        LIBQ = i.value;
        $('#libout').innerHTML = libList();
      };
  }, 20);
}
function libList() {
  const q = strip(LIBQ).toLowerCase().trim();
  const cs = LIBC === 'all' ? COURSES : [CREG[LIBC]];
  let out = '',
    n = 0;
  for (const C of cs)
    for (const nd of allNodes(C.id)) {
      const x = LX[nd.key];
      if (!x || !x.keys) continue;
      const hay = strip([nd.name, x.why || '', ...x.keys.flat(), ...(x.idea || [])].join(' ')).toLowerCase();
      if (q && !q.split(/\s+/).every(w => hay.includes(w))) continue;
      n++;
      if (n > 60) continue;
      const rel = [...(PRE()[nd.key] || []), ...dependents(nd.key)].filter(k => REG[k]).slice(0, 5);
      const ex = (x.ex || [])[0];
      out += `<details class="libt"${q ? ' open' : ''}><summary><span class="mark sm ${markCls(markOf(nd.key))}">${markOf(nd.key)}</span><span><b>${nd.name}</b><small>${LIBC === 'all' ? C.name + ', ' : ''}${esc(nd.world.title)}</small></span></summary>
  ${x.why ? `<p class="libwhy">${x.why}</p>` : ''}<dl class="libkeys">${x.keys.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
  ${ex ? `<div class="libex"><div class="t-label">Example</div><p>${ex.q}</p><ol>${ex.s.map(s => `<li>${s}</li>`).join('')}</ol><p><b>Answer:</b> ${ex.a}</p></div>` : ''}
  ${(x.traps || []).length ? `<p class="libtrap"><b>Common mistakes:</b> ${x.traps.join(' ')}</p>` : ''}
  ${rel.length ? `<div class="tlinks"><div class="t-label">Related topics</div>${rel.map(k => `<button class="tchip st-${statusOf(k)}" data-act="topic" data-id="${k}">${REG[k].name}</button>`).join('')}</div>` : ''}
  <div class="gbtns"><button class="btn btn-secondary btn-sm" data-act="topic" data-id="${nd.key}">Your progress</button><button class="btn btn-ghost btn-sm" data-act="lesson" data-id="${nd.key}">Full lesson</button></div></details>`;
    }
  return n
    ? out + (n > 60 ? `<p class="t-sub">Showing 60 of ${n}. Search to narrow it down.</p>` : '')
    : `<p class="t-sub" style="margin-top:16px">Nothing matches “${esc(LIBQ)}”.</p>`;
}

// ---------- Outside resources (free, stable sources) ----------
const RES_BOOK = {
  m135: ['Book of Proof (Hammack), free online', 'https://richardhammack.github.io/BookOfProof/'],
  m137: ['Paul’s Online Notes: Calculus I', 'https://tutorial.math.lamar.edu/Classes/CalcI/CalcI.aspx'],
  chem: ['OpenStax Chemistry 2e, free textbook', 'https://openstax.org/details/books/chemistry-2e'],
  phys: [
    'OpenStax University Physics Volume 1, free textbook',
    'https://openstax.org/details/books/university-physics-volume-1'
  ]
};
function resHtml(k) {
  const n = REG[k];
  if (!n) return '';
  const b = RES_BOOK[n.course.id];
  const qn = encodeURIComponent(strip(n.name));
  return `<div class="tlinks"><div class="t-label">Learn more elsewhere</div><a class="tchip" href="https://www.khanacademy.org/search?page_search_query=${qn}" target="_blank" rel="noopener">Khan Academy: ${n.name}</a>${b ? `<a class="tchip" href="${b[1]}" target="_blank" rel="noopener">${b[0]}</a>` : ''}</div>`;
}

// ---------- Guided session: prerequisites first, then guided practice, then an unseen problem ----------
function guidedQueue(k) {
  const q = [];
  const wp = weakPrereqs(k, 1)
    .filter(p => REG[p])
    .slice(0, 1);
  for (const p of wp) for (let i = 0; i < 2; i++) q.push({ ...single(p), gtag: `Background: ${REG[p].name}` });
  let t = 0;
  while (q.filter(x => x.nk === k).length < 5 && t++ < 20)
    for (const x of mk(k)) if (q.filter(y => y.nk === k).length < 5) q.push({ ...x, gtag: 'Guided practice' });
  let hard = single(k);
  for (let i = 0; i < 8 && !(hard.multi || hard.sel || hard.num); i++) hard = single(k);
  q.push({ ...hard, gtag: 'Unseen problem', nohint: true });
  return q;
}

// ---------- Analytics additions ----------
function courseSummary(cid) {
  const ns = allNodes(cid);
  const pr = ns.filter(n => S.lp && S.lp[n.key] && S.lp[n.key].n);
  const ms = pr.map(n => lpMastery(n.key));
  const rs = pr
    .filter(n => S.lp[n.key].n >= 3)
    .map(n => recallShown(n.key))
    .filter(r => r != null);
  const a = pr.reduce((s, n) => [s[0] + S.lp[n.key].c, s[1] + S.lp[n.key].n], [0, 0]);
  const ms_ = pr.reduce((s, n) => s + (S.lp[n.key].ms || 0), 0);
  const st = { mastered: 0, developing: 0, weak: 0, new: 0 };
  ns.forEach(n => {
    const s = statusOf(n.key);
    st[s in st ? s : 'new'] = (st[s in st ? s : 'new'] || 0) + 1;
  });
  return {
    n: ns.length,
    pr: pr.length,
    mast: ms.length ? Math.round(ms.reduce((s, m) => s + m.pct, 0) / ms.length) : null,
    ret: rs.length ? Math.round((rs.reduce((s, r) => s + r, 0) / rs.length) * 100) : null,
    rN: rs.length,
    acc: a[1] ? Math.round((a[0] / a[1]) * 100) : null,
    ans: a[1],
    mins: Math.round(ms_ / 60000),
    st
  };
}
function analyticsHtml() {
  const days = [...Array(14)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return S.hist[dayStr(d)] || { q: 0, c: 0, ms: 0 };
  });
  const wk = days.slice(0, 7),
    pw = days.slice(7);
  const sum = (a, k) => a.reduce((s, d) => s + (d[k] || 0), 0);
  const accW = sum(wk, 'q') ? Math.round((sum(wk, 'c') / sum(wk, 'q')) * 100) : null,
    accP = sum(pw, 'q') ? Math.round((sum(pw, 'c') / sum(pw, 'q')) * 100) : null;
  const active = days.filter(d => d.q > 0).length;
  const minsW = Math.round(sum(wk, 'ms') / 60000);
  const C = CREG[S.course],
    cs = courseSummary(C.id);
  let o = `<div class="sec"><div class="sec-h"><h2 class="t-sec">${C.name} at a glance</h2><span class="link">Estimates, from your answers</span></div><div class="glance">
  <div><div class="t-label">Mastery</div><div class="num big">${cs.mast == null ? '–' : cs.mast + '%'}</div><div class="s">average of ${cs.pr} practised topic${cs.pr === 1 ? '' : 's'} (${cs.n} in the course)</div></div>
  <div><div class="t-label">Predicted retention</div><div class="num big">${cs.ret == null ? '–' : cs.ret + '%'}</div><div class="s">${cs.rN ? `memory model, ${cs.rN} topic${cs.rN === 1 ? '' : 's'} with 3+ answers and 50%+ mastery` : 'shown once a topic has 3+ answers and 50% mastery'}</div></div>
  <div><div class="t-label">Coverage</div><div class="num big">${Math.round((cs.pr / cs.n) * 100)}%</div><div class="s">${cs.st.mastered || 0} strong, ${cs.st.developing || 0} developing, ${cs.st.weak || 0} weak, ${cs.n - cs.pr} untouched</div></div>
  <div><div class="t-label">This week</div><div class="num big">${minsW}<small> min</small></div><div class="s">${accW == null ? 'no answers yet' : `${accW}% right${accP != null ? `, ${accW >= accP ? 'up' : 'down'} from ${accP}% the week before` : ''}`}. Studied ${active} of the last 14 days</div></div></div></div>`;
  const rows = readyCourses().map(c => ({ c, s: courseSummary(c.id) }));
  if (rows.filter(r => r.s.ans).length > 1)
    o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Compare courses</h2></div><div class="ttab" role="table"><div class="tr th" role="row"><span role="columnheader">Course</span><span role="columnheader">Right</span><span role="columnheader">Mastery</span><span role="columnheader">Retention</span></div>${rows.map(({ c, s }) => `<button class="tr" role="row" data-act="course" data-id="${c.id}"><span role="cell" class="tn">${c.name}<small> ${s.pr}/${s.n} topics, ${s.mins} min</small></span><span role="cell" class="num">${s.acc == null ? '–' : s.acc + '%'}</span><span role="cell" class="num">${s.mast == null ? '–' : s.mast + '%'}</span><span role="cell" class="num">${s.ret == null ? '–' : s.ret + '%'}</span></button>`).join('')}</div></div>`;
  return o + memoryHtml(C.id);
}
function memoryHtml(cid) {
  const t = today();
  const ks = allNodes(cid)
    .map(n => n.key)
    .filter(k => S.lp && S.lp[k] && S.lp[k].fs && S.lp[k].n >= 3 && lpMastery(k).pct >= 50);
  const items = ks
    .map(k => {
      const f = S.lp[k].fs;
      const due = f.t + Math.max(1, Math.round(f.S));
      return { k, R: recall(k), due };
    })
    .sort((a, b) => a.due - b.due);
  const over = items.filter(i => i.due < t),
    now = items.filter(i => i.due === t),
    soon = items.filter(i => i.due > t && i.due <= t + 7);
  const fc = Object.entries(S.fc || {}).filter(
    ([id]) => id.startsWith('k:') || id.startsWith('m:') || id.startsWith('d:')
  );
  const hardC = fc.filter(([, s]) => s.D >= 7).length,
    fcDueN = fc.filter(([, s]) => s.due <= t).length;
  return `<div class="sec"><div class="sec-h"><h2 class="t-sec">Memory</h2><span class="link">${over.length} overdue, ${now.length} due today, ${soon.length} this week</span></div>${
    items.length
      ? `<div class="group">${items
          .slice(0, 8)
          .map(
            i =>
              `<button class="row" data-act="topic" data-id="${i.k}"><span class="main-t"><span class="t">${REG[i.k].name}</span><span class="s">${i.due < t ? `Overdue by ${t - i.due} day${t - i.due === 1 ? '' : 's'}` : i.due === t ? 'Review today' : `Review in ${i.due - t} day${i.due - t === 1 ? '' : 's'}`}</span></span><span class="end"><span class="num">${Math.round(i.R * 100)}%</span><small class="muted">&nbsp;recall</small></span></button>`
          )
          .join('')}</div>`
      : `<p class="t-sub" style="margin:0">Topics join this list once you have 3 or more answers and 50% mastery. The memory model then predicts when you'll forget each one.</p>`
  }
 ${fc.length ? `<p class="t-sub" style="font-size:13px">Flashcards: ${fc.length} in rotation, ${fcDueN} due, ${hardC} marked difficult by your ratings.${fcDueN ? ` <button class="link" data-act="fc" data-id="${cid}">Review cards</button>` : ''}</p>` : ''}</div>`;
}

// ---------- Focus sessions (Pomodoro) ----------
const FS = { on: false };
function focusModal() {
  const p = S.fsPref || { w: 25, b: 5, n: 4 };
  const hist = (S.fsLog || []).slice(-30);
  const wk = hist.filter(x => Date.now() - x.at < 7 * 864e5);
  modal(`<div class="box-h"><span class="mark">${ic('focus', 18)}</span><div><div class="t-label">Study</div><h2 class="t-title">Focus session</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <p style="margin:0;color:var(--ink-2);line-height:1.5">Set what you'll get done, then work in timed blocks with short breaks. Margin hides streaks and rewards while the session runs.</p>
 <label class="fs-l">Objective<input class="textin" id="fsobj" placeholder="e.g. Finish CRT practice and 2 proofs" value="${esc(p.obj || '')}"></label>
 <div class="fbd-set"><label>Focus (min)<input class="textin num" id="fsw" inputmode="numeric" value="${p.w}"></label><label>Break (min)<input class="textin num" id="fsb" inputmode="numeric" value="${p.b}"></label><label>Blocks<input class="textin num" id="fsn" inputmode="numeric" value="${p.n}"></label></div>
 ${fsLockHtml(p)}
 <button class="btn btn-primary btn-lg btn-block" data-act="fsstart">Start session</button>
 ${
   hist.length
     ? `<div class="sec"><div class="sec-h"><h2 class="t-sec">Your sessions</h2><span class="link">${wk.reduce((s, x) => s + x.mins, 0)} min this week</span></div><div class="group">${hist
         .slice(-5)
         .reverse()
         .map(
           x =>
             `<div class="row"><span class="main-t"><span class="t">${esc(x.obj || 'Focus session')}</span><span class="s">${new Date(x.at).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' })}: ${x.mins} min focused, ${x.blocks} block${x.blocks === 1 ? '' : 's'}, ${x.q} questions answered${x.done ? '. Objective met' : ''}</span></span></div>`
         )
         .join('')}</div></div>`
     : ''
 }`);
}
async function fsStart() {
  const w = Math.max(1, Math.min(120, +$('#fsw').value || 25)),
    b = Math.max(1, Math.min(60, +$('#fsb').value || 5)),
    n = Math.max(1, Math.min(12, +$('#fsn').value || 4)),
    obj = $('#fsobj').value.trim(),
    lock = !!($('#fslock') && $('#fslock').checked);
  if (lock && !S.lockPw) {
    const p1 = $('#fsp1').value,
      p2 = $('#fsp2').value;
    if (p1.length < 4) {
      $('#fspwmsg').textContent = 'Use at least 4 characters.';
      $('#fsp1').focus();
      return;
    }
    if (p1 !== p2) {
      $('#fspwmsg').textContent = 'The two passwords don\u2019t match.';
      $('#fsp2').focus();
      return;
    }
    // full screen needs the click that started this, so ask before the async hashing
    if (lock && !IS_IOS && !macBridge()) fsFull();
    S.lockPw = await pwMake(p1);
  } else if (lock && !IS_IOS && !macBridge()) fsFull();
  S.fsPref = { w, b, n, obj, lock };
  Object.assign(FS, {
    on: true,
    obj,
    w,
    b,
    n,
    lock,
    blk: 1,
    phase: 'work',
    end: Date.now() + w * 60e3,
    start: Date.now(),
    finish: Date.now() + (w * n + b * (n - 1)) * 60e3,
    q0: S.stats.ans,
    focusMins: 0,
    leaves: 0,
    awayMs: 0,
    prevFocus: S.focus
  });
  S.focus = true;
  fsPersist();
  closeModal(true);
  fsBar();
  clearInterval(FS.iv);
  FS.iv = setInterval(fsTick, 1000);
  if (lock) {
    const mb = macBridge();
    if (mb)
      try {
        mb.postMessage({
          action: 'start',
          minutes: Math.ceil((FS.finish - Date.now()) / 60e3),
          salt: S.lockPw.salt,
          hash: S.lockPw.hash
        });
      } catch (e) {}
    if (IS_IOS) return gaPrompt();
  }
  toast(`Focus: ${w} minute${w === 1 ? '' : 's'}${lock ? '. Locked' : ''}`, 'focus');
}
const IS_IOS =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 && !window.MARGIN_MAC);
function macBridge() {
  try {
    return (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.marginFocus) || null;
  } catch (e) {
    return null;
  }
}
async function pwHash(salt, pw) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function pwMake(pw) {
  const salt = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
  return { salt, hash: await pwHash(salt, pw) };
}
async function pwCheck(pw) {
  return !!(S.lockPw && pw && (await pwHash(S.lockPw.salt, pw)) === S.lockPw.hash);
}
function fsFull() {
  try {
    const r = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    if (r && r.catch) r.catch(() => {});
  } catch (e) {}
}
function fsLockHtml(p) {
  const where = macBridge()
    ? 'Margin fills your Mac\u2019s screen and blocks other apps, quitting and force quit.'
    : IS_IOS
      ? 'On iPhone, Guided Access keeps the phone in Margin. Margin will show you how when you start.'
      : 'Margin goes full screen and asks before you close it.';
  return `<label class="fs-lock"><input type="checkbox" id="fslock"${p.lock ? ' checked' : ''}><span><b>Lock me in</b><small>Ending early needs your focus password. ${where}</small></span></label>
 ${S.lockPw ? `<p class="help" style="margin:0">Uses your focus password, the same on all your devices. <button class="linkbtn" data-act="fspwchange">Change it</button></p>` : `<div class="fs-pw"><input class="textin" type="password" id="fsp1" autocomplete="new-password" placeholder="Choose a focus password"><input class="textin" type="password" id="fsp2" autocomplete="new-password" placeholder="Type it again"><small id="fspwmsg" class="help" role="alert"></small></div>`}`;
}
function fsUnlockModal() {
  modal(`<div class="box-h"><span class="mark">${ic('focus', 18)}</span><div><div class="t-label">Focus lock</div><h2 class="t-title">End the session early?</h2></div></div>
 <p style="margin:0;color:var(--ink-2)">${Math.max(1, Math.ceil((FS.finish - Date.now()) / 60e3))} minutes to go. Enter your focus password to stop now.</p>
 <form id="fsunform" class="stack"><input class="textin" type="password" id="fsunpw" autocomplete="current-password" placeholder="Focus password" aria-label="Focus password"><small id="fsunmsg" class="help" role="alert"></small>
 <div class="stack" style="flex-direction:row;gap:8px"><button type="button" class="btn btn-primary" data-act="close">Keep studying</button><button type="submit" class="btn btn-secondary">End session</button></div></form>`);
  setTimeout(() => {
    const f = $('#fsunpw');
    f && f.focus();
  }, 50);
}
async function fsUnlock() {
  const pw = $('#fsunpw').value;
  if (!(await pwCheck(pw))) {
    $('#fsunmsg').textContent = 'That isn\u2019t your focus password.';
    $('#fsunpw').value = '';
    $('#fsunpw').focus();
    return;
  }
  const mb = macBridge();
  if (mb)
    try {
      mb.postMessage({ action: 'end', password: pw });
    } catch (e) {}
  closeModal(true);
  fsStop(false, true);
  if (IS_IOS) toast('Triple-click the side button and enter your Guided Access passcode to leave Margin', 'focus');
}
function fsPwChangeModal() {
  if (FS.on && FS.lock) return toast('You can\u2019t change the password during a locked session');
  modal(`<div class="box-h"><h2 class="t-title">Change focus password</h2><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <form id="fspwform" class="stack"><input class="textin" type="password" id="fpc" autocomplete="current-password" placeholder="Current password"><input class="textin" type="password" id="fpn1" autocomplete="new-password" placeholder="New password"><input class="textin" type="password" id="fpn2" autocomplete="new-password" placeholder="Type it again"><small id="fpmsg" class="help" role="alert"></small><button type="submit" class="btn btn-primary">Save</button></form>`);
}
async function fsPwChange() {
  if (!(await pwCheck($('#fpc').value))) {
    $('#fpmsg').textContent = 'That isn\u2019t your current password.';
    return;
  }
  const a = $('#fpn1').value;
  if (a.length < 4 || a !== $('#fpn2').value) {
    $('#fpmsg').textContent = 'Use at least 4 characters, typed the same twice.';
    return;
  }
  S.lockPw = await pwMake(a);
  save();
  closeModal(true);
  toast('Focus password changed', 'check');
}
// iPhone: no web app can block other apps, so hand over to Guided Access, which can
function gaPrompt() {
  modal(`<div class="box-h"><span class="mark">${ic('focus', 18)}</span><div><div class="t-label">Focus lock</div><h2 class="t-title">Lock your iPhone to Margin</h2></div></div>
 <p style="margin:0;color:var(--ink-2);line-height:1.5">Triple-click the side button now (the Home button on older iPhones), then tap Start. Your iPhone stays in Margin until you triple-click again and enter your passcode.</p>
 <details class="ga"><summary>First time? Turn on Guided Access</summary><ol><li>Open Settings, then Accessibility, then Guided Access, and turn it on.</li><li>Tap Passcode Settings, then Set Guided Access Passcode. Use your focus password if it\u2019s all digits, or any passcode you\u2019ll remember.</li><li>Turn on Accessibility Shortcut for Guided Access if it asks.</li><li>Come back to Margin and triple-click the side button.</li></ol></details>
 <button class="btn btn-primary btn-block" data-act="close">I\u2019ve turned it on</button>`);
}
// While locked: notice when you leave, and ask before the page closes
document.addEventListener('visibilitychange', () => {
  if (!FS.on || !FS.lock) return;
  if (document.hidden) {
    FS.leftAt = Date.now();
  } else if (FS.leftAt) {
    const ms = Date.now() - FS.leftAt;
    FS.leftAt = 0;
    if (ms > 3000) {
      FS.leaves = (FS.leaves || 0) + 1;
      FS.awayMs = (FS.awayMs || 0) + ms;
      fsPersist();
      toast(
        `You were away for ${ms < 60e3 ? Math.round(ms / 1e3) + ' seconds' : Math.round(ms / 60e3) + ' min'}. Back to it`,
        'focus'
      );
    }
  }
});
window.addEventListener('beforeunload', e => {
  if (FS.on && FS.lock) {
    e.preventDefault();
    e.returnValue = '';
  }
});
// The Mac app ended the lock itself (time up, or its own password prompt)
window.addEventListener('marginFocusEnded', () => {
  if (FS.on && FS.lock && Date.now() < FS.finish - 5e3) fsStop(false, true);
});
function fsPersist() {
  const { on, iv, ...r } = FS;
  S.fsRun = r;
  save();
}
// after a reload: carry on with the running session, or close it if it ran out while the app was shut
setTimeout(() => {
  try {
    const r = S.fsRun;
    if (!r || FS.on) return;
    if (Date.now() < r.end) {
      Object.assign(FS, r, { on: true });
      fsBar();
      clearInterval(FS.iv);
      FS.iv = setInterval(fsTick, 1000);
      return;
    }
    if (r.phase === 'work') r.focusMins += r.w;
    S.fsLog = (S.fsLog || [])
      .concat({ at: r.start, obj: r.obj, mins: r.focusMins, blocks: r.blk, q: S.stats.ans - r.q0 })
      .slice(-200);
    S.focus = r.prevFocus;
    delete S.fsRun;
    save();
  } catch (e) {}
}, 0);
function fsBar() {
  let el = $('#fsbar');
  if (!FS.on) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('div');
    el.id = 'fsbar';
    el.className = 'fsbar';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  const left = Math.max(0, FS.end - Date.now()),
    m = Math.floor(left / 60e3),
    s = Math.floor((left % 60e3) / 1e3);
  el.innerHTML = `<span>${FS.phase === 'work' ? `Focus ${FS.blk}/${FS.n}` : 'Break'}</span><b class="num">${m}:${String(s).padStart(2, '0')}</b>${FS.obj ? `<small>${esc(FS.obj)}</small>` : ''}<button class="btn btn-ghost btn-sm" data-act="fsstop">${FS.lock ? ic('lock', 14) + ' End' : 'End'}</button>`;
}
function fsTick() {
  if (!FS.on) return clearInterval(FS.iv);
  if (Date.now() >= FS.end) {
    sfx && sfx('good');
    if (FS.phase === 'work') {
      FS.focusMins += FS.w;
      if (FS.blk >= FS.n) return fsStop(true);
      FS.phase = 'break';
      FS.end = Date.now() + FS.b * 60e3;
      toast(`Break: ${FS.b} minutes. Step away from the screen.`, 'check');
      fsPersist();
    } else {
      FS.phase = 'work';
      FS.blk++;
      FS.end = Date.now() + FS.w * 60e3;
      toast(`Focus block ${FS.blk} of ${FS.n}`, 'focus');
      fsPersist();
    }
  }
  fsBar();
}
function fsStop(done, unlocked) {
  if (!FS.on) return;
  if (FS.lock && !done && !unlocked) return fsUnlockModal();
  if (FS.lock && document.fullscreenElement)
    try {
      document.exitFullscreen();
    } catch (e) {}
  clearInterval(FS.iv);
  if (FS.phase === 'work') FS.focusMins += Math.round((FS.w * 60e3 - (FS.end - Date.now())) / 60e3);
  FS.on = false;
  S.focus = FS.prevFocus;
  delete S.fsRun;
  fsBar();
  const rec = {
    at: FS.start,
    obj: FS.obj,
    mins: Math.max(0, FS.focusMins),
    blocks: FS.blk,
    q: S.stats.ans - FS.q0,
    lock: !!FS.lock,
    leaves: FS.leaves || 0,
    away: Math.round((FS.awayMs || 0) / 60e3)
  };
  S.fsLog = (S.fsLog || []).concat(rec).slice(-200);
  save();
  modal(
    `<div class="box-h"><h2 class="t-title">Session ${done ? 'complete' : 'ended'}</h2></div><p style="margin:0;color:var(--ink-2)">${rec.mins} minutes focused across ${rec.blocks} block${rec.blocks === 1 ? '' : 's'}, ${rec.q} questions answered${rec.lock ? `. You left Margin ${rec.leaves === 0 ? 'zero times' : rec.leaves === 1 ? 'once' : rec.leaves + ' times'}${rec.away ? `, for ${rec.away} min in total` : ''}` : ''}.</p>${rec.obj ? `<p style="color:var(--ink-2)">Did you finish “${esc(rec.obj)}”?</p><div class="stack" style="flex-direction:row;gap:8px"><button class="btn btn-secondary" data-act="fsobj" data-id="0">Not yet</button><button class="btn btn-primary" data-act="fsobj" data-id="1">Yes, done</button></div>` : `<button class="btn btn-primary" data-act="close">Done</button>`}`
  );
}

// ---------- Calendar: month view + export of tests, assignments and study blocks ----------
let CALM = null;
function calModal() {
  const now = new Date();
  CALM = CALM || { y: now.getFullYear(), m: now.getMonth() };
  const { y, m } = CALM;
  const first = new Date(y, m, 1),
    start = (first.getDay() + 6) % 7,
    dim = new Date(y, m + 1, 0).getDate();
  const ex = S.exams || [];
  const byDay = {};
  ex.forEach(e => {
    (byDay[e.date] = byDay[e.date] || []).push({ t: e.title, c: e.course, kind: e.kind || 'test' });
  });
  Object.entries(S.hist || {}).forEach(([d, h]) => {
    if (h.q) {
      (byDay[d] = byDay[d] || []).push({ study: Math.round((h.ms || 0) / 60000), q: h.q });
    }
  });
  let cells = '';
  for (let i = 0; i < start; i++) cells += '<span></span>';
  for (let d = 1; d <= dim; d++) {
    const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const it = byDay[ds] || [];
    const isT = ds === dayStr();
    cells += `<span class="cal-d${isT ? ' today' : ''}"><b class="num">${d}</b>${it
      .filter(x => x.t)
      .map(x => `<i class="cal-e" style="--course:var(--c-${x.c})" title="${esc(x.t)}">${esc(x.t)}</i>`)
      .join(
        ''
      )}${it.find(x => x.study != null) ? `<i class="cal-s" title="Studied">${it.find(x => x.study != null).q} q</i>` : ''}</span>`;
  }
  modal(
    `<div class="box-h"><span class="mark">${ic('clock', 18)}</span><div><div class="t-label">Plan</div><h2 class="t-title">Calendar</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <div class="cal-h"><button class="icon-btn" data-act="calm" data-id="-1" aria-label="Previous month">${ic('back', 16)}</button><b>${first.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' })}</b><button class="icon-btn" data-act="calm" data-id="1" aria-label="Next month">${ic('chev', 16)}</button></div>
 <div class="cal-g">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span class="cal-w">${x}</span>`).join('')}${cells}</div>
 <p class="t-sub" style="font-size:12px">Tests and assignments come from Coming up. Grey marks are days you studied, with questions answered.</p>
 <div class="gbtns"><button class="btn btn-secondary" data-act="exams">Add a test or assignment</button><button class="btn btn-primary" data-act="calics">Export to your calendar</button></div>`,
    true
  );
}
const icsEsc = t => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
function calIcs() {
  const ex = (S.exams || []).filter(e => daysUntil(e.date) >= 0);
  if (!ex.length) return toast('Add a test first');
  const pad = n => String(n).padStart(2, '0');
  const st = d => d.replace(/-/g, '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const ev = [];
  for (const e of ex) {
    const C = CREG[e.course];
    ev.push(
      `BEGIN:VEVENT\r\nUID:${e.id}@margin\r\nDTSTAMP:${stamp}\r\nDTSTART;VALUE=DATE:${st(e.date)}\r\nSUMMARY:${icsEsc((e.kind === 'assignment' ? 'Due: ' : '') + e.title)}\r\nDESCRIPTION:${icsEsc(`${C ? C.name : ''}. Margin readiness ${examReady(e)}% when exported.`)}\r\nBEGIN:VALARM\r\nTRIGGER:-P1D\r\nACTION:DISPLAY\r\nDESCRIPTION:${icsEsc(e.title + ' tomorrow')}\r\nEND:VALARM\r\nEND:VEVENT`
    );
    // study blocks for the 3 days before, at 7 pm
    for (let k = 3; k >= 1; k--) {
      const d = new Date(e.date + 'T19:00:00');
      d.setDate(d.getDate() - k);
      if (d < new Date()) continue;
      const ds = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T190000`;
      ev.push(
        `BEGIN:VEVENT\r\nUID:${e.id}-s${k}@margin\r\nDTSTAMP:${stamp}\r\nDTSTART:${ds}\r\nDURATION:PT${S.dailyMin || 45}M\r\nSUMMARY:${icsEsc('Study for ' + e.title)}\r\nDESCRIPTION:Open Margin and follow Today's plan.\r\nEND:VEVENT`
      );
    }
  }
  const ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Margin//EN\r\nCALSCALE:GREGORIAN\r\n${ev.join('\r\n')}\r\nEND:VCALENDAR\r\n`;
  dlFile('margin-tests.ics', ics, 'text/calendar');
}
async function dlFile(name, text, type) {
  const blob = new Blob([text], { type });
  if (IN_CLAUDE) {
    try {
      const d = await window.claude.use('downloads');
      if (d) {
        await d.save({ filename: name, data: blob });
        return;
      }
    } catch (e) {
      if (e && /declin|cancel|reject/i.test(String(e.code || e.message))) return;
    }
  }
  try {
    const f = new File([blob], name, { type });
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      await navigator.share({ files: [f], title: name });
      return;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 500);
  toast('Saved ' + name, 'check');
}

// ---------- Sharing: challenge a friend with the same questions, share workspace and notes ----------
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function withSeed(seed, fn) {
  const r = Math.random;
  Math.random = seededRandom(seed);
  SEEDED = true;
  try {
    return fn();
  } finally {
    Math.random = r;
    SEEDED = false;
  }
}
const b64e = o =>
  btoa(unescape(encodeURIComponent(JSON.stringify(o))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const b64d = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
function chModal(cid) {
  cid = cid || S.course;
  const C = CREG[cid];
  modal(`<div class="box-h"><span class="mark">${ic('trophy', 18)}</span><div><div class="t-label">Study with friends</div><h2 class="t-title">Challenge a friend</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <p style="margin:0;color:var(--ink-2);line-height:1.5">Pick a chapter. You and your friend get exactly the same 10 questions, timed at 15 minutes, and see each other's score when you share it back. Works without accounts: the link carries the questions' recipe, not your data.</p>
 <div class="group" style="margin-top:12px">${C.worlds.map(w => `<button class="row" data-act="chgo" data-id="${w.key}" data-c="${cid}"><span class="main-t"><span class="t">${esc(w.title)}</span><span class="s">${w.nodes.length} topics</span></span><span class="end">${ic('chev', 16)}</span></button>`).join('')}<button class="row" data-act="chgo" data-id="all" data-c="${cid}"><span class="main-t"><span class="t">Whole course</span><span class="s">Mixed</span></span><span class="end">${ic('chev', 16)}</span></button></div>
 <div class="sec"><div class="sec-h"><h2 class="t-sec">Got a challenge code?</h2></div><form id="chform" class="keyrow"><input class="textin" id="chin" placeholder="Paste a link or code" autocomplete="off" aria-label="Challenge code"><button class="btn btn-primary" type="submit">Open</button></form><p class="xerr" id="cherr"></p></div>`);
}
function chSpec(o) {
  const C = CREG[o.c];
  if (!C) throw new Error('Unknown course');
  const pool = o.w === 'all' ? allNodes(o.c).map(n => n.key) : WREG[o.w] ? WREG[o.w].nodes.map(n => n.key) : null;
  if (!pool) throw new Error('That chapter isn’t in this version of Margin');
  return {
    mode: 'friend',
    cid: o.c,
    pool,
    n: 10,
    mins: 15,
    title: `Challenge: ${o.w === 'all' ? C.name : WREG[o.w].title}`,
    ch: o
  };
}
function chStart(o) {
  closeModal(true);
  ac();
  stopSprint();
  const sp = chSpec(o);
  S.course = o.c;
  const queue = withSeed(o.s, () => {
    const ks = shuffle(sp.pool.slice());
    const q = [];
    for (let i = 0; i < sp.n; i++) q.push(single(ks[i % ks.length]));
    return q;
  });
  RD = {
    type: 'mock',
    id: 'friend',
    queue,
    i: 0,
    base: queue.length,
    correct: 0,
    combo: 0,
    best: 0,
    xp: 0,
    retries: 0,
    hearts: 0,
    hp: 0,
    hpMax: 0,
    boss: false,
    test: true,
    mock: sp,
    log: [],
    freeHint: false,
    shield: false,
    touched: {},
    t0: Date.now(),
    before: {},
    deadline: Date.now() + sp.mins * 60e3
  };
  queue.forEach(q => {
    if (!(q.nk in RD.before)) RD.before[q.nk] = mastery(q.nk);
  });
  clearInterval(MOCKT);
  MOCKT = setInterval(mockTick, 1000);
  renderQ();
}
function chLink(o) {
  return location.origin + location.pathname + '#ch=' + b64e(o);
}
function chOpen(s) {
  try {
    s = String(s || '').trim();
    const m = s.match(/#ch=([\w-]+)/);
    const o = b64d(m ? m[1] : s);
    chSpec(o);
    modal(`<div class="box-h"><span class="mark">${ic('trophy', 18)}</span><div><div class="t-label">Challenge</div><h2 class="t-title">${esc(o.by || 'A friend')} challenged you</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <p style="margin:0;color:var(--ink-2);line-height:1.5">10 questions from ${esc(chSpec(o).title.replace('Challenge: ', ''))}, 15 minutes.${o.sc != null && Number.isInteger(+o.sc) && +o.sc >= 0 && +o.sc <= 10 ? ` Their score: <b>${+o.sc}/10</b>.` : ''}${o.v && o.v !== APP_VER ? ' They used a different version of Margin, so a few questions may differ.' : ''}</p>
 <button class="btn btn-primary btn-lg btn-block" data-act="chplay" data-id="${esc(b64e(o))}" style="margin-top:16px">Start</button>`);
  } catch (e) {
    const er = $('#cherr');
    if (er) er.textContent = 'That code couldn’t be read. Copy the whole link.';
    else toast('That challenge link couldn’t be read');
  }
}
async function chShare(o) {
  const url = chLink(o);
  const text =
    o.sc != null
      ? `I got ${o.sc}/10 on this Margin challenge. Can you beat it?`
      : 'Try this Margin challenge: 10 questions, 15 minutes.';
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Margin challenge', text, url });
      return;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  try {
    await navigator.clipboard.writeText(text + ' ' + url);
    toast('Challenge link copied', 'check');
  } catch (e) {
    modal(
      `<div class="box-h"><h2 class="t-title">Challenge link</h2><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div><textarea class="textin" style="height:120px" readonly>${esc(text + ' ' + url)}</textarea>`
    );
  }
}
function wsShare() {
  const w = wsState();
  const o = { l: w.lines.filter(s => s && s.trim()) };
  if (!o.l.length) return toast('Nothing to share yet');
  const url = location.origin + location.pathname + '#ws=' + b64e(o);
  navigator.share
    ? navigator
        .share({
          title: 'My working in Margin',
          text: 'Here’s my working. Open it, check my steps, add yours and send it back.',
          url
        })
        .catch(() => {})
    : navigator.clipboard
        .writeText(url)
        .then(() => toast('Link copied', 'check'))
        .catch(() => {});
}
function hashOpen() {
  const h = location.hash;
  if (h.startsWith('#ch=')) {
    chOpen(h);
    history.replaceState(null, '', location.pathname);
  } else if (h.startsWith('#ws=')) {
    try {
      const o = b64d(h.slice(4));
      if (Array.isArray(o.l)) {
        wsState();
        S.ws.lines = o.l.map(String).slice(0, 60);
        save();
        WS.tab = 'steps';
        wsOpen('steps');
        toast('Opened shared working', 'check');
      }
    } catch (e) {}
    history.replaceState(null, '', location.pathname);
  }
}

// ---------- Error log (reliability) ----------
const ERRKEY = 'margin_errlog_v1',
  ERRMAX = 20;
function errLoad() {
  try {
    const a = JSON.parse(localStorage.getItem(ERRKEY));
    return Array.isArray(a) ? a : [];
  } catch (e) {
    return [];
  }
}
function errSave(a) {
  try {
    localStorage.setItem(ERRKEY, JSON.stringify(a.slice(-ERRMAX)));
  } catch (e) {}
}
function logErr(where, e) {
  let ctx = '';
  try {
    ctx = RD ? `${RD.type || ''} ${RD.id || ''} q${(RD.i || 0) + 1}/${RD.base || 0}` : '';
  } catch (_) {}
  const a = errLoad();
  a.push({
    t: Date.now(),
    w: String(where || '').slice(0, 40),
    m: String((e && (e.message || e)) || '').slice(0, 200),
    v: typeof APP_VER === 'string' ? APP_VER : '',
    c: ctx
  });
  errSave(a);
}
function errClear() {
  try {
    localStorage.removeItem(ERRKEY);
  } catch (e) {}
  try {
    diagModal();
  } catch (e) {}
}
addEventListener('error', e => logErr('error', e.message || e.error || ''));
addEventListener('unhandledrejection', e => logErr('promise', (e.reason && e.reason.message) || e.reason));
function diagModal() {
  const a = errLoad().slice().reverse();
  modal(`<div class="box-h"><h2 class="t-title">Diagnostics</h2><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div><p style="margin:0;color:var(--ink-2)">Version ${APP_VER}. ${navigator.onLine ? 'Online' : 'Offline'}. ${'serviceWorker' in navigator && navigator.serviceWorker.controller ? 'Works offline: yes' : 'Offline copy: not installed yet (open once while online)'}.</p>
 ${a.length ? `<div class="group" style="margin-top:12px">${a.map(x => `<div class="row"><span class="main-t"><span class="t" style="white-space:normal;font-weight:400">${esc(x.m)}</span><span class="s">${new Date(x.t).toLocaleString()}${x.v ? ` · version ${esc(x.v)}` : ''}${x.w ? ` · ${esc(x.w)}` : ''}${x.c ? ` · ${esc(x.c)}` : ''}</span></span></div>`).join('')}</div><button class="btn btn-ghost btn-block" data-act="errclear" style="margin-top:12px">Clear the log</button>` : '<p class="t-sub">No errors saved on this device.</p>'}`);
}

// ---------- Tools hub (Courses) ----------
function toolsHtml(C) {
  const lastM = (S.mocks || []).filter(m => m.c === C.id).slice(-1)[0];
  const row = (act, id, icn, t, sub) =>
    `<button class="row" data-act="${act}"${id != null ? ` data-id="${id}"` : ''}><span class="mark">${ic(icn, 18)}</span><span class="main-t"><span class="t">${t}</span><span class="s">${sub}</span></span><span class="end">${ic('chev', 16)}</span></button>`;
  const study = [
    row(
      'learnpick',
      C.id,
      'seal',
      'Learn mode',
      'Finds where your understanding ends, plans a path to your goal, and teaches it step by step'
    ),
    row(
      'mocks',
      C.id,
      'clock',
      'Mock exams',
      `Practice, mixed, diagnostic, weakness-focused, midterm, final and challenge exams, with a full report${lastM ? `. Last: ${lastM.score}/${lastM.n}` : ''}`
    ),
    row(
      'fc',
      C.id,
      'cards',
      'Flashcards',
      `${fcDeck(C.id).length} cards from lesson key facts, your mistakes and your documents`
    ),
    row(
      'lib',
      C.id,
      'book',
      'Formula and concept library',
      'Every formula, definition and theorem, with examples and related topics'
    ),
    row(
      'reader',
      null,
      'book',
      'Read a PDF',
      'Slides, notes and textbook chapters. Highlight, ask the tutor about a passage, make flashcards'
    ) +
      row(
        'notes',
        null,
        'file',
        'Your notes and documents',
        'Lecture notes, slides and past exams: revision notes, flashcards and questions from them'
      ),
    row('ch', C.id, 'trophy', 'Challenge a friend', 'The same 10 questions for both of you. Compare scores'),
    row('focus', null, 'focus', 'Focus session', 'Timed focus blocks with breaks and an objective'),
    row('cal', null, 'clock', 'Calendar', 'Tests, assignments and study days. Export to your calendar app')
  ];
  const work = [
    row('ws', 'steps', 'seal', 'Workspace', 'Solve step by step with each step checked, calculator and LaTeX'),
    row('ws', 'graph', 'stats', 'Graph', 'Plot functions, find roots and turning points, see f′'),
    row('ws', 'draw', 'image', 'Handwrite', 'Write a solution by hand and have the tutor check it')
  ];
  const sci =
    C.id === 'chem'
      ? [
          row('pt', null, 'flask', 'Periodic table', 'Element details, electron configurations and molar mass'),
          row(
            'balancer',
            null,
            'flask',
            'Equation balancer',
            'Balance equations, then find the limiting reactant and yields'
          ),
          row('vs', null, 'flask', 'Molecular shapes', 'VSEPR geometry, bond angles and polarity'),
          row('ed', null, 'flask', 'Reaction energy diagram', 'Activation energy, ΔH and catalysts'),
          row('units', null, 'bolt', 'Units and dimensions', 'Convert units and check dimensions')
        ]
      : C.id === 'phys'
        ? [
            row('fbd', null, 'bolt', 'Free-body diagram', 'Draw forces, get components, net force and acceleration'),
            row('pj', null, 'bolt', 'Projectile simulator', 'Trajectory, x–t, y–t and v–t graphs you can scrub'),
            row('tri', null, 'bolt', 'Triangle and vector solver', 'Law of sines and cosines, with a diagram'),
            row('units', null, 'bolt', 'Units and dimensions', 'Convert units and catch dimension errors')
          ]
        : C.id === 'm137'
          ? [row('tri', null, 'bolt', 'Triangle solver', 'Law of sines and cosines, with a diagram')]
          : [];
  return `<section class="chapter"><div class="chapter-h"><h2 class="t-sec">Study tools</h2></div><div class="group">${study.join('')}</div></section><section class="chapter"><div class="chapter-h"><h2 class="t-sec">Workspace</h2></div><div class="group">${work.join('')}${sci.join('')}</div></section>`;
}
function syncSave() {
  const data = JSON.stringify({ margin: 1, at: Date.now(), v: APP_VER, state: S });
  dlFile(`Margin progress ${dayStr()}.json`, data, 'application/json');
  S.lastBackup = Date.now();
  save();
}
document.addEventListener('change', async e => {
  if (e.target.id !== 'syncfile' || !e.target.files.length) return;
  try {
    const o = JSON.parse(await e.target.files[0].text());
    if (!o || o.margin !== 1 || !o.state) throw new Error('This isn’t a Margin progress file.');
    XFER = o.state;
    transfer('confirm');
  } catch (er) {
    toast(er.message || 'That file couldn’t be read');
  }
  e.target.value = '';
});

document.addEventListener('submit', e => {
  const h = {
    balform: () => balRun(),
    mmform: () => mmRun(),
    uform: () => uRun(),
    chform: () => chOpen($('#chin').value),
    fsunform: () => fsUnlock(),
    fspwform: () => fsPwChange()
  }[e.target.id];
  if (h) {
    e.preventDefault();
    h();
  }
});
