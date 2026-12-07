// ================= SPRINT =================
let BZ = null;
function stopSprint() {
  if (BZ && BZ.timer) clearInterval(BZ.timer);
  BZ = null;
}
function startSprint() {
  closeModal(true);
  ac();
  stopSprint();
  RD = null;
  const C = CREG[S.course];
  let pool = allNodes(C.id).filter(n => (S.stars[n.key] || 0) > 0 || (S.srs[n.key] && S.srs[n.key].h.length));
  if (pool.length < 3) pool = allNodes(C.id);
  const best = S.blitz[C.id] || { best: 0, times: [] };
  BZ = {
    c: C.id,
    pool: pool.map(n => n.key),
    score: 0,
    t0: Date.now(),
    end: Date.now() + 60000,
    times: [],
    best,
    q: null,
    lock: false,
    wrong: 0
  };
  BZ.timer = setInterval(sTick, 200);
  sNext();
}
function sNext() {
  let q,
    t = 0;
  do {
    q = single(pick(BZ.pool));
  } while (q.sel && t++ < 8);
  BZ.q = q;
  BZ.lock = false;
  sRender();
}
function ghostAt() {
  return BZ.best.times ? BZ.best.times.filter(t => t <= Date.now() - BZ.t0).length : 0;
}
function sRender() {
  const q = BZ.q,
    n = REG[q.nk];
  focusView(`<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="home" aria-label="End sprint">${ic('x')}</button><div class="bar gold"><i id="sbar" style="width:${Math.max(0, (BZ.end - Date.now()) / 600)}%;transition:width .2s linear"></i></div><span class="meta num" id="stime">${Math.ceil(Math.max(0, BZ.end - Date.now()) / 1000)} s</span></div></div>
   <div class="qwrap" style="--course:var(--c-${BZ.c})"><div class="qmeta">${markEl(q.nk)}<span><span style="color:var(--ink);font-weight:500">${n.name}</span><br><span>Sprint</span></span><span class="tag num" style="text-align:right"><span style="font-size:22px;font-weight:600;color:var(--ink)" id="sme">${BZ.score}</span><br><span style="font-size:12px">${BZ.best.best ? `your best, at this point: <span id="sg">${ghostAt()}</span>` : 'first sprint'}</span></span></div>
   <div class="prompt">${q.prompt}</div><div class="opts ${q.options.length === 2 ? 'two' : ''} ${q.grid ? 'grid' : ''}">${q.options.map((o, i) => `<button class="opt" data-act="sopt" data-k="${o.key}">${i < 9 ? `<span class="kbd k">${i + 1}</span>` : ''}<span>${o.html}</span><span class="ic">${ic('check', 18, 2)}</span></button>`).join('')}</div><p class="t-label" style="margin-top:16px">Each correct answer scores a point. A wrong answer costs three seconds and is saved to your mistakes.</p></div>`);
}
function sTick() {
  if (!BZ) return;
  const left = BZ.end - Date.now();
  const b = $('#sbar'),
    t = $('#stime'),
    g = $('#sg');
  if (b) b.style.width = Math.max(0, left / 600) + '%';
  if (t) t.textContent = Math.ceil(Math.max(0, left) / 1000) + ' s';
  if (g) g.textContent = ghostAt();
  if (left <= 5000 && left > 0 && Math.floor(left / 1000) !== BZ.lt) {
    BZ.lt = Math.floor(left / 1000);
    sfx('tick');
  }
  if (left <= 0) sEnd();
}
function sAnswer(k) {
  if (!BZ || BZ.lock) return;
  BZ.lock = true;
  const q = BZ.q;
  const ok = k === q.answer;
  S.stats.ans++;
  srsPush(q.nk, ok);
  try {
    lpRecord(q, ok, { rt: 'sprint', ms: Date.now() - (BZ.qt0 || Date.now()) });
  } catch (e) {}
  document.querySelectorAll('.opt').forEach(o => {
    o.disabled = true;
    if (o.dataset.k === q.answer) o.classList.add('right');
    else if (o.dataset.k === k) {
      o.classList.add('wrong');
      o.querySelector('.ic').innerHTML = ic('x', 18, 2);
    }
  });
  if (ok) {
    BZ.score++;
    BZ.times.push(Date.now() - BZ.t0);
    S.stats.cor++;
    const d = ensureDaily();
    d.c[REG[q.nk].course.id] = (d.c[REG[q.nk].course.id] || 0) + 1;
    sfx('good');
  } else {
    BZ.end -= 3000;
    BZ.wrong++;
    addMistake(q);
    sfx('bad');
  }
  const me = $('#sme');
  if (me) me.textContent = BZ.score;
  setTimeout(
    () => {
      if (BZ && Date.now() < BZ.end) sNext();
    },
    ok ? 260 : 900
  );
}
function sEnd() {
  if (!BZ) return;
  clearInterval(BZ.timer);
  const C = CREG[BZ.c];
  const prev = BZ.best.best || 0;
  const rec = BZ.score > prev;
  if (rec) S.blitz[BZ.c] = { best: BZ.score, times: BZ.times };
  const d = ensureDaily();
  d.blitzBest = Math.max(d.blitzBest, BZ.score);
  d.rounds++;
  S.stats.rounds++;
  hist().ms += 60000;
  const streakUp = touchStreak();
  const xp = BZ.score * 4 + 10;
  addXp(xp);
  const chest = rec && BZ.score > 0 ? rollChest('R') : BZ.score >= 5 ? rollChest() : null;
  if (chest) S.pendingChests.push(chest);
  checkQuests();
  checkAch();
  save();
  const sc = BZ.score,
    w = BZ.wrong;
  BZ = null;
  RD = { done: true, type: 'sprint' };
  focusView(`<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="home" aria-label="Close">${ic('x')}</button></div></div><div class="read"><div class="result-h"><h1 class="t-title">${rec ? 'New personal best' : 'Time’s up'}</h1><p class="t-sub">${C.name} sprint</p><div class="score num">${sc}</div><p class="muted">${rec && prev ? `Previous best: ${prev}` : prev ? `Your best is ${prev}` : 'Your first sprint is your baseline.'}</p></div>
   <div class="kpis" style="margin-top:24px;grid-template-columns:repeat(3,1fr)"><div><div class="t-label">XP earned</div><div class="num" style="font-size:22px;font-weight:600;margin-top:4px;color:var(--gold)">+${xp}</div></div><div><div class="t-label">Mistakes</div><div class="num" style="font-size:22px;font-weight:600;margin-top:4px">${w}</div></div><div><div class="t-label">Streak</div><div class="num" style="font-size:22px;font-weight:600;margin-top:4px">${S.streak} days</div></div></div>
   ${chest ? `<div class="sec" style="margin-top:20px"><button class="reward pulse" data-act="openpending"><span class="seal" style="--rc:var(--rc-${chest})">${ic('seal', 20)}</span><span class="main-t"><span class="t" style="font-weight:500;display:block">${RAR[chest].n} reward earned</span><span class="muted" style="font-size:13px">Open it now, or later from Today.</span></span>${ic('chev')}</button></div>` : ''}
   <div class="endbar"><button class="btn btn-secondary btn-lg" data-act="home">Back to Today</button><button class="btn btn-primary btn-lg" data-act="sprint">Sprint again</button></div></div>`);
  if (rec && sc > 0) {
    sparkle(60);
    sfx('done');
  }
  if (QUEUE.length) setTimeout(flushQueue, 700);
}

