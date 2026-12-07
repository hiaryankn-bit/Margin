// ================= STATS =================
function viewStats() {
  const tot = S.stats.ans,
    acc = tot ? Math.round((S.stats.cor / tot) * 100) : 0;
  const ms = Object.values(S.hist).reduce((a, h) => a + (h.ms || 0), 0);
  let o = `<h1 class="t-title">Statistics</h1><p class="t-sub">Everything you've practised, all four courses.</p>${intelHtml()}<h2 class="t-sec" style="margin-top:32px">All courses</h2>
   <div class="kpis sec" style="margin-top:24px"><div><div class="t-label">Questions</div><div class="t-big num" style="font-size:28px;margin-top:6px">${tot}</div></div><div><div class="t-label">Accuracy</div><div class="t-big num" style="font-size:28px;margin-top:6px">${acc}%</div></div><div><div class="t-label">Time studied</div><div class="t-big num" style="font-size:28px;margin-top:6px">${ms < 36e5 ? fmtMin(ms) : `${Math.floor(ms / 36e5)}<small> h</small> ${Math.round((ms % 36e5) / 6e4)}<small> min</small>`}</div></div><div><div class="t-label">Best streak</div><div class="t-big num" style="font-size:28px;margin-top:6px">${S.bestStreak || S.streak} <span style="font-size:15px;color:var(--muted)">${(S.bestStreak || S.streak) === 1 ? 'day' : 'days'}</span></div></div></div>`;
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
  o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Activity</h2><span class="link">Last ${W} weeks</span></div><div class="group" style="padding:16px"><div class="heat" id="heat" role="img" aria-label="Study activity heatmap">${cells}</div><div class="legend"><span>Less</span><span><i style="background:var(--surface-3)"></i></span><span><i class="" style="background:color-mix(in srgb,var(--gold) 30%,var(--surface-3))"></i></span><span><i style="background:color-mix(in srgb,var(--gold) 60%,var(--surface-3))"></i></span><span><i style="background:var(--gold)"></i></span><span>More</span></div></div></div>`;
  const days = [...Array(14)].map((_, i) => dayOffset(i - 13));
  const hs = days.map(d => S.hist[dayStr(d)] || { q: 0, c: 0 });
  const mx = Math.max(10, ...hs.map(h => h.q));
  o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Last 14 days</h2><span class="link num">${hs.reduce((a, h) => a + h.q, 0)} answered</span></div><div class="group" style="padding:16px"><div class="chart" role="img" aria-label="Questions answered per day, correct and incorrect">${hs.map(h => `<div class="c" title="${h.c} of ${h.q} correct"><i style="height:${((h.q - h.c) / mx) * 100}%"></i><i class="ok" style="height:${(h.c / mx) * 100}%;border-radius:${h.q - h.c ? 0 : '3px 3px 0 0'}"></i></div>`).join('')}</div><div class="chart-x">${days.map((d, i) => `<span>${i % 2 ? '' : d.getDate()}</span>`).join('')}</div><div class="legend"><span><i style="background:var(--ink)"></i>Correct</span><span><i style="background:var(--surface-3)"></i>Incorrect</span></div></div></div>`;
  o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Mastery by course</h2></div><div class="group">${readyCourses()
    .map(c => {
      const ns = allNodes(c.id),
        m = Math.round(ns.reduce((a, n) => a + mastery(n.key), 0) / ns.length),
        st = ns.filter(n => mastery(n.key) >= 80).length;
      return `<button class="row" data-act="course" data-id="${c.id}" data-then="courses" style="--course:var(--c-${c.id})"><span class="dotc"></span><span class="main-t"><span class="t">${c.name} <span class="muted" style="font-weight:400">${c.full}</span></span><span class="bar course" style="margin-top:8px"><i style="width:${m}%"></i></span></span><span class="end"><span class="num" style="color:var(--ink);font-weight:500">${m}%</span><span class="num">${st}/${ns.length} mastered</span></span></button>`;
    })
    .join('')}</div></div>`;
  const weak = Object.keys(S.srs)
    .filter(k => REG[k] && S.srs[k].h.length >= 3)
    .sort((a, b) => mastery(a) - mastery(b))
    .slice(0, 5);
  if (weak.length)
    o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Needs work</h2></div><div class="group">${weak.map(k => `<button class="row" data-act="node" data-id="${k}" style="--course:var(--c-${REG[k].course.id})">${markEl(k)}<span class="main-t"><span class="t">${REG[k].name}</span><span class="s">${REG[k].course.name}, ${esc(REG[k].world.title)}</span></span><span class="end"><span class="num">${mastery(k)}%</span>${ic('chev', 16)}</span></button>`).join('')}</div></div>`;
  const bestRows = COURSES.filter(c => (S.blitz[c.id] || {}).best).map(c => [
    `Best sprint, ${c.name}`,
    S.blitz[c.id].best
  ]);
  o += `<div class="sec"><div class="sec-h"><h2 class="t-sec">Records</h2></div><div class="group">${[['Longest run of correct answers', S.stats.bestCombo], ['Rounds completed', S.stats.rounds], ['Perfect rounds', S.stats.perfects], ['Tests and exams passed', S.stats.bossWins], ['Past mistakes corrected', S.stats.fixed], ...(bestRows.length ? bestRows : [['Best sprint', 'None yet']])].map(([a, b]) => `<div class="row" style="min-height:48px"><span class="main-t"><span class="t" style="font-weight:400">${a}</span></span><span class="end num" style="color:var(--ink)">${b}</span></div>`).join('')}</div></div>`;
  return o;
}

