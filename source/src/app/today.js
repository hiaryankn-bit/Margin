// ================= TODAY =================
function viewToday() {
  const d = ensureDaily(),
    h = hist(),
    L = lvlInfo(S.xp),
    stk = liveStreak(),
    C = CREG[S.course],
    ns = allNodes(C.id),
    rec = recommended(C.id),
    rn = REG[rec];
  const due = ns.filter(n => isDue(n.key)).length;
  const myM = S.mistakes.filter(m => REG[m.nk] && REG[m.nk].course.id === C.id);
  const goal = S.goal;
  const acc = h.q ? Math.round((h.c / h.q) * 100) : null;
  let o = `<div class="hello"><div><h1 class="t-title">${greet()}${S.name ? `, ${esc(S.name)}` : ''}</h1><p class="t-sub">${fmtDate(new Date())}</p></div><button class="icon-btn mob-only" data-act="settings" aria-label="Settings">${ic('settings', 22)}</button></div>`;
  if (S.lastDay && S.lastDay !== dayStr() && stk > 0)
    o += `<div style="margin-top:16px" class="badge gold">${ic('flame', 14)} Study today to keep your ${stk}-day streak</div>`;
  o += `<section class="hero" aria-label="Today"><button class="emblem" data-act="level" aria-label="Level ${L.n}, ${Math.min(100, Math.round((d.xp / goal) * 100))}% of today's goal">${emblem(168, d.xp / goal, { draw: true })}</button>
   <div class="stats"><div class="kv"><div class="k">Daily goal</div><div class="v num">${Math.min(d.xp, goal)}<small> / ${goal} XP</small></div></div><div class="kv"><div class="k">Streak</div><div class="v num">${stk}<small> ${stk === 1 ? 'day' : 'days'}</small></div></div>
   <div class="kv"><div class="k">Level ${L.n}</div><div class="bar gold" style="margin-top:12px"><i style="width:${(L.into / L.need) * 100}%"></i></div><div class="muted num" style="font-size:12px;margin-top:6px">${L.need - L.into} XP to level ${L.n + 1}</div></div><div class="kv"><div class="k">Accuracy today</div><div class="v num">${acc == null ? '—' : acc + '%'}<small>${h.q ? ` · ${h.q} answered` : ''}</small></div></div></div>
   <div class="cta">${(() => {
     const ex = upcoming().find(e => daysUntil(e.date) <= 3 && examReady(e) < 80);
     if (ex) {
       const dl = daysUntil(ex.date);
       return `<button class="btn btn-primary btn-lg" data-act="start" data-type="exam" data-id="${ex.id}"><span class="cta-t"><span>Prepare for ${esc(ex.title)}</span><small>${dl === 0 ? 'Today' : dl === 1 ? 'Tomorrow' : `In ${dl} days`}. Ready: ${examReady(ex)}%</small></span>${ic('chev')}</button><button class="btn btn-ghost btn-sm" data-act="guide" data-id="${ex.id}" style="margin-top:8px">${ic('book', 16)} Read the quiz guide first</button>`;
     }
     return `<button class="btn btn-primary btn-lg" data-act="node" data-id="${rec}"><span class="cta-t"><span>${S.stars[rec] ? 'Practice' : 'Continue with'} ${esc(rn.name)}</span><small>${C.name}, ${esc(rn.world.title)}</small></span>${ic('chev')}</button>`;
   })()}${due ? `<button class="btn btn-secondary btn-lg" data-act="review">${ic('review')} Review <span class="badge due num">${due}</span></button>` : ''}</div></section>`;
  if (S.pendingChests.length) {
    const top = S.pendingChests.slice().sort((a, b) => 'CREL'.indexOf(b) - 'CREL'.indexOf(a))[0];
    o += `<div class="sec" style="margin-top:16px"><button class="reward pulse" data-act="openpending"><span class="seal" style="--rc:var(--rc-${top})">${ic('seal', 20)}</span><span class="main-t"><span class="t" style="font-weight:500">${S.pendingChests.length === 1 ? 'A reward is waiting' : `${S.pendingChests.length} rewards are waiting`}</span><span class="s muted" style="display:block;font-size:13px">Next: ${RAR[top].n}. Open to add to your library.</span></span>${ic('chev')}</button></div>`;
  }
  const bb = (S.blitz[C.id] || {}).best || 0;
  o += mockResumeHtml();
  o += finalsCardHtml();
  o += planHtml();
  {
    const up = upcoming().filter(e => daysUntil(e.date) <= 30);
    if (up.length)
      o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Coming up</h2><button class="link" data-act="exams">Edit</button></div><div class="group">${up
        .map(e => {
          const dl = daysUntil(e.date),
            r = examReady(e);
          return `<button class="row" data-act="guide" data-id="${e.id}"><span class="cd num"><b>${dl}</b><small>${dl === 1 ? 'day' : 'days'}</small></span><span class="main-t"><span class="t">${esc(e.title)}</span><span class="s">${CREG[e.course].name}, ${dl === 0 ? 'today' : dl === 1 ? 'tomorrow' : exDate(e.date)}. Ready: ${r}%</span></span><span class="end"><span class="btn btn-secondary btn-sm" aria-hidden="true">Quiz guide</span></span></button>`;
        })
        .join('')}</div></div>`;
  }
  o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Practice ${C.name}</h2><button class="link" data-act="nav" data-id="courses">All topics</button></div><div class="group">
   <button class="row" data-act="review"><span class="mark">${ic('review', 18)}</span><span class="main-t"><span class="t">Smart review</span><span class="s">${due ? `${due} topic${due > 1 ? 's' : ''} due, weakest first` : "Mixed questions from topics you've started"}</span></span><span class="end">${due ? `<span class="badge due num">${due}</span>` : ''}${ic('chev', 16)}</span></button>
   <button class="row" data-act="sprint"><span class="mark">${ic('bolt', 18)}</span><span class="main-t"><span class="t">Sprint</span><span class="s">60 seconds. ${bb ? `Your best is ${bb}.` : 'Answer as many as you can.'}</span></span><span class="end">${ic('chev', 16)}</span></button>
   ${learnPracticeDueHtml()}
   ${(() => {
     const f = fcDue(C.id);
     const n = f.due.length + f.fresh.length;
     return `<button class="row" data-act="fc" data-id="${C.id}"><span class="mark">${ic('cards', 18)}</span><span class="main-t"><span class="t">Flashcards</span><span class="s">${n ? `${f.due.length ? `${f.due.length} due` : ''}${f.due.length && f.fresh.length ? ', ' : ''}${f.fresh.length ? `${f.fresh.length} new` : ''}. Definitions and your mistakes` : 'All caught up. New cards unlock tomorrow'}</span></span><span class="end">${f.due.length ? `<span class="badge due num">${f.due.length}</span>` : ''}${ic('chev', 16)}</span></button>`;
   })()}
   ${myM.length ? `<button class="row" data-act="fix"><span class="mark">${ic('undo', 18)}</span><span class="main-t"><span class="t">Correct past mistakes</span><span class="s">${myM.length} saved from earlier rounds</span></span><span class="end"><span class="badge num">${myM.length}</span>${ic('chev', 16)}</span></button>` : ''}</div></div>`;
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
