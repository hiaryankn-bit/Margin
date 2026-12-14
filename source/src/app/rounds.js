// ================= ROUNDS =================
let RD = null;
function adaptLv(k) {
  const a = S.lp && S.lp[k];
  if (SEEDED || !a || a.n < 4 || (RD && RD.mock)) return 0;
  const m = lpMastery(k).pct;
  return m >= 75 ? 1 : m < 40 ? -1 : 0;
}
function mk(k, extra = {}) {
  let q = REG[k].gen();
  const lv = adaptLv(k);
  if (lv)
    for (let t = 0; t < 4; t++) {
      const hard = !!(q.multi || q.sel || q.num);
      if (lv > 0 ? hard : !hard) break;
      q = REG[k].gen();
    }
  if (q.multi) return q.multi.map(p => ({ ...p, nk: k, ...extra }));
  return [{ ...q, nk: k, ...extra }];
}
const single = (k, extra) => {
  const a = mk(k, extra);
  return a.length > 1 ? a[Math.floor(Math.random() * a.length)] : a[0];
};
function mistakeQueue(cid, now = Date.now()) {
  const all = S.mistakes.filter(m => REG[m.nk] && REG[m.nk].course.id === cid && qUsable(m));
  const due = all.filter(m => m.recheckAt && m.recheckAt <= now).sort((a,b) => a.recheckAt - b.recheckAt);
  const open = all.filter(m => !m.recheckAt);
  const waiting = all.filter(m => m.recheckAt > now);
  return { due, open, waiting, ready: [...due, ...open] };
}
function recheckQuestion(m) {
  if (!m.recheckAt) return { ...m, fromMistake: true };
  for (let i = 0; i < 8; i++) {
    const fresh = single(m.nk);
    if (qUsable(fresh) && fresh.prompt !== m.prompt)
      return { ...fresh, recheckId: m.mid, gtag: 'Delayed check' };
  }
  // Single-prompt topics can demonstrate delayed recall, but not transfer.
  return { ...m, recheckId: m.mid, recallOnly: true, gtag: 'Delayed recall' };
}
function startRound(type, id, skipLesson) {
  closeModal(true);
  ac();
  stopSprint();
  if (type === 'node' && !skipLesson && !S.lessonSeen[id] && REG[id].L) return lesson(id, true);
  const C = CREG[S.course];
  let queue = [],
    cfg = {};
  if (type === 'node') {
    while (queue.length < 6) queue.push(...mk(id));
  }
  // practise a whole chapter: two questions from every topic in it, mixed
  else if (type === 'wprac') {
    const ns = WREG[id].nodes.map(n => n.key);
    const per = ns.length <= 3 ? 3 : 2;
    for (const k of ns) for (let i = 0; i < per; i++) queue.push(single(k));
    queue = shuffle(queue).slice(0, 24);
  } else if (type === 'wboss') {
    const ns = WREG[id].nodes.map(n => n.key);
    const per = ctPer(WREG[id]);
    for (const k of ns) for (let i = 0; i < per; i++) queue.push(single(k));
    queue = shuffle(queue);
    cfg = { test: true };
  } else if (type === 'final') {
    const ns = shuffle(allNodes(C.id).map(n => n.key));
    for (let i = 0; i < 12; i++) queue.push(single(ns[i % ns.length]));
    cfg = { hp: 10, hearts: 3 };
  } else if (type === 'review') {
    const ns = allNodes(C.id).filter(n => S.srs[n.key] && S.srs[n.key].h.length);
    const pool =
      ns.length < 2
        ? allNodes(C.id)
            .slice(0, 4)
            .map(n => n.key)
        : ns
            .map(n => ({ k: n.key, w: (isDue(n.key) ? 3 : 0) + (100 - mastery(n.key)) / 25 + Math.random() }))
            .sort((a, b) => b.w - a.w)
            .slice(0, 6)
            .map(x => x.k);
    for (let i = 0; i < 8; i++) queue.push(single(pool[i % pool.length]));
    queue = shuffle(queue);
  } else if (type === 'exam') {
    const e = (S.exams || []).find(x => x.id === id);
    if (!e) return go('today');
    const ns = e.worlds.flatMap(w => (WREG[w] ? WREG[w].nodes : []));
    const pool = ns
      .map(n => ({
        k: n.key,
        w: (isDue(n.key) ? 2 : 0) + (100 - mastery(n.key)) / 20 + (S.srs[n.key] ? 0 : 1.5) + Math.random()
      }))
      .sort((a, b) => b.w - a.w)
      .slice(0, 6)
      .map(x => x.k);
    if (!pool.length) return go('today');
    for (let i = 0; i < 10; i++) queue.push(single(pool[i % pool.length]));
    queue = shuffle(queue);
  } else if (type === 'guided') {
    queue = guidedQueue(id);
  } else if (type === 'blind') {
    queue = learnPracticeQueue();
    if (!queue.length) {
      toast('Learn something first');
      return go('today');
    }
  } else if (type === 'docq') {
    queue = DOCQ.qs.map(q => ({ ...q }));
    if (!queue.length) return go('today');
  } else if (type === 'fix') {
    queue = mistakeQueue(C.id).ready.slice(0, 6).map(recheckQuestion);
    if (!queue.length) {
      toast('No corrections due yet');
      return go('today');
    }
  }
  queue = queue.filter(qUsable);
  if (!queue.length) {
    toast('No questions for that yet');
    return go('today');
  }
  RD = {
    type,
    id,
    queue,
    i: 0,
    base: queue.length,
    correct: 0,
    combo: 0,
    best: 0,
    xp: 0,
    retries: 0,
    hearts: cfg.hearts || 0,
    hp: cfg.hp || 0,
    hpMax: cfg.hp || 0,
    boss: !!cfg.hp,
    test: !!cfg.test,
    freeHint: !cfg.test,
    shield: false,
    touched: {},
    t0: Date.now(),
    before: {}
  };
  queue.forEach(q => {
    if (!(q.nk in RD.before)) RD.before[q.nk] = mastery(q.nk);
  });
  renderQ();
}
const roundLabel = () =>
  RD.type === 'blind'
    ? 'Practice without labels'
    : RD.type === 'docq'
      ? 'From your notes'
      : RD.type === 'guided'
        ? 'Guided session'
        : RD.type === 'mock'
          ? RD.mock && RD.mock.mode === 'friend'
            ? 'Challenge'
            : 'Mock exam'
          : RD.type === 'exam'
            ? 'Test prep'
            : RD.type === 'wboss'
              ? 'Chapter test'
              : RD.type === 'wprac'
                ? 'Chapter practice'
                : RD.type === 'final'
                  ? 'Course exam'
                  : RD.type === 'review'
                    ? 'Review'
                    : RD.type === 'fix'
                      ? 'Past mistakes'
                      : 'Practice';
function renderQ() {
  const q = RD.queue[RD.i];
  RD.locked = false;
  RD.hinted = false;
  RD.reduced = false;
  RD.qt0 = Date.now();
  if (RD.mock) mockPersist();
  const n = REG[q.nk],
    C = n.course;
  const typed = !!(S.hard && q.num);
  const pct = (RD.i / RD.queue.length) * 100;
  const tag = q.gtag
    ? esc(q.gtag)
    : q.retry
      ? 'Similar question'
      : q.fromMistake
        ? (q.recheckAt ? 'Corrected · awaiting a fresh problem' : 'From your mistakes')
        : q.partOf
          ? `Part ${q.partOf[0]} of ${q.partOf[1]}`
          : '';
  const right = RD.mock
    ? `${mockTimerHtml()}<button class="btn btn-ghost btn-sm" data-act="mockfinish">Finish</button>`
    : RD.boss
      ? `<span class="lives" aria-label="${RD.hearts} of 3 lives left">${[0, 1, 2].map(i => `<i class="${i < RD.hearts ? '' : 'off'}"></i>`).join('')}</span>`
      : !S.focus && RD.combo >= 3
        ? `<span class="streakchip num">${RD.combo} in a row</span>`
        : '';
  let h = `<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="quit" aria-label="End round">${ic('x')}</button><div class="bar" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><span class="meta num">${Math.min(RD.i + 1, RD.base)} of ${RD.base}</span>${right}<button class="icon-btn" data-act="togglefocus" aria-label="Focus mode" aria-pressed="${!!S.focus}" title="Focus mode (F)" style="${S.focus ? 'color:var(--ink);background:var(--surface-2)' : ''}">${ic('focus')}</button></div></div>
   <div class="qwrap" style="--course:var(--c-${C.id})"><div class="qmeta">${q.blind ? '<span class="mark">?</span>' : markEl(q.nk)}<span><span style="color:var(--ink);font-weight:500">${q.blind ? 'Which idea does this need?' : n.name}</span><br><span>${roundLabel()}${RD.type !== 'node' ? `, ${C.name}` : ''}</span></span>${tag ? `<span class="badge tag">${tag}</span>` : ''}</div><div class="prompt">${q.prompt}</div>`;
  if (typed)
    h += `<div class="typed"><span>${q.num.pre || ''}</span><input id="tin" inputmode="decimal" autocomplete="off" aria-label="Your answer" placeholder="Type your answer"><span>${q.num.post || ''}</span></div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px"><span class="t-label">Fractions like 3/4 and forms like 2.1e-5 work</span><button class="btn btn-primary" data-act="typed">Check <span class="kbd" style="background:transparent;color:inherit;box-shadow:inset 0 0 0 1px rgba(127,127,127,.5)">↵</span></button></div>`;
  else if (q.sel)
    h += `<div class="opts sel" role="group" aria-label="Select every true answer">${q.options.map((o, i) => `<button class="opt" data-act="selopt" data-k="${o.key}" aria-pressed="false">${i < 9 ? `<span class="kbd k">${i + 1}</span>` : ''}<span class="box" aria-hidden="true"></span><span>${o.html}</span><span class="ic">${ic('check', 18, 2)}</span></button>`).join('')}</div><div class="selbar"><span class="t-label" id="selcount">None selected. That can be the answer.</span><button class="btn btn-primary" data-act="selcheck">Check <span class="kbd" style="background:transparent;color:inherit;box-shadow:inset 0 0 0 1px rgba(127,127,127,.5)">↵</span></button></div>`;
  else
    h += `<div class="opts ${q.options.length === 2 ? 'two' : ''} ${q.grid ? 'grid' : ''}" role="group" aria-label="Answers">${q.options.map((o, i) => `<button class="opt" data-act="opt" data-k="${o.key}">${i < 9 ? `<span class="kbd k">${i + 1}</span>` : ''}<span>${o.html}</span><span class="ic">${ic('check', 18, 2)}</span></button>`).join('')}</div>`;
  const can50 = !typed && !q.sel && q.options.length >= 4;
  if (RD.test || q.nohint)
    h += `<div class="tools"><span class="t-label">${q.nohint ? 'On your own: no hints for this one' : RD.mock ? 'Exam conditions: answers and solutions come at the end' : 'Chapter test: no hints or power-ups'}</span></div><div id="hintbox"></div></div>`;
  else
    h += `<div class="tools" ${S.focus ? 'style="opacity:.6"' : ''}><button class="tool" data-act="hint" id="hintbtn">${ic('hint', 16)} Hint <span class="c">free</span></button><button class="tool" data-act="fifty" ${S.inv.fifty && can50 ? '' : 'disabled'}>${ic('half', 16)} Remove two <span class="c num">${S.inv.fifty}</span></button><button class="tool ${RD.shield ? 'on' : ''}" data-act="shield" ${S.inv.shield || RD.shield ? '' : 'disabled'} aria-pressed="${RD.shield}">${ic('shield', 16)} Shield <span class="c num">${RD.shield ? 'on' : S.inv.shield}</span></button><button class="tool" data-act="skip" ${S.inv.skip ? '' : 'disabled'}>${ic('skip', 16)} Skip <span class="c num">${S.inv.skip}</span></button></div><div id="hintbox"></div></div>`;
  focusView(h);
  if (typed) {
    const t = $('#tin');
    setTimeout(() => t.focus(), 60);
    t.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitTyped();
      }
    });
  }
}
function useHint() {
  if (RD.locked || RD.hinted) return;
  const q = RD.queue[RD.i];
  if (RD.test || q.nohint) return;
  RD.hinted = true;
  $('#hintbox').innerHTML = fixM(
    `<div class="hintbox">${q.hint || 'Which definition or theorem does this question depend on?'}</div>`
  );
  $('#hintbtn').disabled = true;
  save();
}
function usePup(kind) {
  if (!RD || RD.locked) return;
  const q = RD.queue[RD.i];
  if (kind === 'fifty') {
    if (!S.inv.fifty || q.options.length < 4) return;
    S.inv.fifty--;
    RD.reduced = true;
    const wrong = shuffle([...document.querySelectorAll('.opt')].filter(o => o.dataset.k !== q.answer)).slice(
      0,
      q.options.length - 2
    );
    wrong.forEach(o => {
      o.disabled = true;
      o.style.transition = 'opacity .2s';
      o.style.opacity = '.25';
    });
    save();
    document.querySelector('[data-act=fifty]').disabled = true;
  } else if (kind === 'shield') {
    if (RD.shield || !S.inv.shield) return;
    S.inv.shield--;
    RD.shield = true;
    save();
    const b = document.querySelector('[data-act=shield]');
    b.classList.add('on');
    b.querySelector('.c').textContent = 'on';
  } else if (kind === 'skip') {
    if (!S.inv.skip) return;
    S.inv.skip--;
    RD.queue[RD.i] = single(q.nk, { retry: q.retry });
    save();
    renderQ();
  }
}
function parseNum(s) {
  s = s.trim().replace(/−/g, '-').replace(/\s/g, '').replace(/,/g, '');
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(s)) {
    const [a, b] = s.split('/').map(Number);
    return b ? a / b : NaN;
  }
  if (/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(s)) return Number(s);
  const m = s.match(/^(-?\d+\.?\d*)[x×*]10\^?(-?\d+)$/);
  if (m) return Number(m[1]) * 10 ** Number(m[2]);
  return NaN;
}
function submitTyped() {
  if (RD.locked) return;
  const q = RD.queue[RD.i];
  const raw = $('#tin').value;
  const v = parseNum(raw);
  if (!isFinite(v)) {
    toast('Enter a number, for example 12, −3.5, 3/4 or 2.1e-5');
    return;
  }
  const N = q.num;
  let ok;
  if (N.mod) ok = Number.isInteger(v) && mod(v, N.mod) === mod(N.value, N.mod);
  else if (N.int) ok = Math.abs(v - N.value) < 1e-9;
  else {
    const tol = Math.max(N.abs || 0, Math.abs(N.value) * (N.tol || 0.02), 1e-12);
    ok = Math.abs(v - N.value) <= tol;
  }
  RD.typedVal = raw;
  answer(ok ? q.answer : '__wrong__', true);
}
function addMistake(q) {
  if (S.mistakes.some(m => m.nk === q.nk && m.prompt === q.prompt)) return;
  S.mistakes.push({
    mid: Date.now() + '-' + Math.floor(Math.random() * 1e6),
    nk: q.nk,
    prompt: q.prompt,
    options: q.options,
    answer: q.answer,
    steps: q.steps,
    hint: q.hint,
    num: q.num || null,
    grid: q.grid || false,
    sel: !!q.sel
  });

}
function srsPush(k, ok, assisted = false) {
  const s = srs(k);
  if (!Array.isArray(s.attemptIds) || s.attemptIds.length !== s.h.length)
    s.attemptIds = s.h.map((v, i) => 'legacy-' + i + '-' + v);
  s.attemptIds.push(Date.now() + '-' + Math.random().toString(36).slice(2));
  if (s.attemptIds.length > 12) s.attemptIds.shift();
  s.h.push(ok ? 1 : 0);
  if (s.h.length > 12) s.h.shift();
  if (RD && RD.touched && !(assisted && ok)) (RD.touched[k] = RD.touched[k] || []).push(ok ? 1 : 0);
  const h = hist();
  h.q++;
  if (ok) h.c++;
}
const selKey = k =>
  String(k || '')
    .split(',')
    .filter(Boolean)
    .sort()
    .join(',');
function selToggle(b) {
  if (RD.locked) return;
  const on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', on);
  b.classList.toggle('on', on);
  const n = document.querySelectorAll('.opt.on').length;
  const c = $('#selcount');
  if (c) c.textContent = n ? `${n} selected` : 'None selected. That can be the answer.';
}
function selCheck() {
  if (RD.locked) return;
  answer(selKey([...document.querySelectorAll('.opt.on')].map(o => o.dataset.k).join(',')));
}
function answer(key, typed = false) {
  if (RD.locked) return;
  RD.locked = true;
  const q = RD.queue[RD.i];
  const ok = q.sel ? selKey(key) === selKey(q.answer) : key === q.answer;
  const d = ensureDaily();
  const C = REG[q.nk].course;
  if (q.sel) {
    const want = new Set(selKey(q.answer).split(',')),
      got = new Set(selKey(key).split(','));
    document.querySelectorAll('.opt').forEach(o => {
      o.disabled = true;
      const k = o.dataset.k;
      if (want.has(k)) {
        o.classList.add('right');
        if (!got.has(k)) o.classList.add('missed');
      } else if (got.has(k)) {
        o.classList.add('wrong');
        o.querySelector('.ic').innerHTML = ic('x', 18, 2);
      } else o.classList.add('dim');
    });
    const sb = document.querySelector('[data-act=selcheck]');
    if (sb) sb.disabled = true;
  } else
    document.querySelectorAll('.opt').forEach(o => {
      o.disabled = true;
      if (o.dataset.k === q.answer) o.classList.add('right');
      else if (o.dataset.k === key) {
        o.classList.add('wrong');
        o.querySelector('.ic').innerHTML = ic('x', 18, 2);
      } else o.classList.add('dim');
    });
  S.stats.ans++;
  const assisted = !!(RD.hinted || RD.reduced || q.retry || q.fromMistake);
  if (!q.aiq) srsPush(q.nk, ok, assisted);
  RD.lastOk = ok;
  RD.lastQ = q;
  if (!q.aiq)
    try {
      lpRecord(q, ok, {
        ms: Date.now() - (RD.qt0 || Date.now()),
        hint: RD.hinted,
        assisted,
        hard: typed || !!q.sel,
        rt: RD.type
      });
    } catch (e) {}
  let gained = 0,
    notes = [],
    requeued = false,
    shielded = false;
  try {
    if (ok) {
      if (!q.retry) RD.correct++;
      RD.combo++;
      RD.best = Math.max(RD.best, RD.combo);
      S.stats.cor++;
      S.stats.bestCombo = Math.max(S.stats.bestCombo, RD.combo);
      d.maxCombo = Math.max(d.maxCombo, RD.combo);
      d.c[C.id] = (d.c[C.id] || 0) + 1;
      const mult = RD.combo >= 10 ? 3 : RD.combo >= 6 ? 2 : RD.combo >= 3 ? 1.5 : 1;
      let base = q.retry ? 6 : 10;
      if (RD.boss) base = 12;
      if (typed) {
        base *= 1.5;
        S.stats.hardCor++;
        d.hard++;
        notes.push('typed ×1.5');
      }
      if (RD.hinted) {
        base *= 0.5;
        notes.push('hint used');
      }
      let x = Math.round(base * mult);
      if (mult > 1) notes.push(`${RD.combo} in a row ×${mult}`);
      if (Math.random() < 0.12) {
        x *= 2;
        S.stats.crits++;
        notes.push('bonus ×2');
      }
      gained = x;
      RD.xp += x;
      addXp(x);
      const pending = S.mistakes.find(m => m.mid === q.mid && q.fromMistake);
      if (pending && !RD.hinted && !RD.reduced && !pending.recheckAt) {
        pending.recheckAt = Date.now() + 48 * 3600000;
        notes.push('Corrected · confirm on a different problem in 2 days');
      }
      const verified = !assisted && !q.aiq && S.mistakes.find(m =>
        m.nk === q.nk && (q.recheckId ? q.recheckId === m.mid : m.prompt !== q.prompt) &&
        m.recheckAt && m.recheckAt <= Date.now());
      if (verified) {
        S.mistakes = S.mistakes.filter(m => m.mid !== verified.mid);
        notes.push(q.recallOnly ? 'Delayed recall confirmed' : 'Past mistake verified');
        S.stats.fixed++;
        d.fixed++;
      }
      if (RD.boss) RD.hp--;
      sfx('good');
    } else {
      if (RD.shield) {
        RD.shield = false;
        shielded = true;
        notes.push('Shield used: your run and lives are safe');
      } else RD.combo = 0;
      if (!q.fromMistake && !q.recheckId) addMistake(q);
      const missed = S.mistakes.find(m => q.recheckId ? m.mid === q.recheckId : m.nk === q.nk && m.prompt === q.prompt);
      if (missed) delete missed.recheckAt;
      if (RD.boss && !shielded) RD.hearts--;
      else if (RD.type === 'node' && RD.retries < 2) {
        RD.retries++;
        RD.queue.push(single(q.nk, { retry: true }));
        requeued = true;
      }
      sfx('bad');
    }
  } catch (e) {
    console.warn('answer', e);
    logErr('answer', e);
  }
  if (RD.mock) {
    RD.log.push({ q, key: typed ? RD.typedVal : key, ok, typed, ms: Date.now() - (RD.qt0 || Date.now()) });
    save();
    setTimeout(() => {
      if (RD && RD.mock) next();
    }, 180);
    return;
  }
  showFeedback(ok, q, gained, notes, requeued, typed);
  checkQuests();
  checkAch();
  save();
}
function showFeedback(ok, q, gained, notes, requeued, typed) {
  const last = RD.i + 1 >= RD.queue.length || (RD.boss && (RD.hp <= 0 || RD.hearts <= 0));
  let body = '';
  try {
    body = fbBody(ok, q, gained, notes, requeued, typed, last);
  } catch (e) {
    console.warn('feedback could not be built', e);
    logErr('feedback', e);
  }
  showSheet(
    body ||
      `<div class="fb"><span class="ic">${ic(ok ? 'check' : 'x', 15, 2.4)}</span><span>${ok ? 'Correct' : 'Not quite'}</span></div><div class="actions"><button class="btn btn-primary btn-lg" data-act="cont" id="cont">${last ? 'See results' : 'Continue'}</button></div>`,
    ok
  );
}
// The feedback sheet. Nothing here may leave a round stuck: if a question's
// feedback cannot be built, or the sheet is missing, a plain Continue still
// appears, so the next question is always one tap away.
function showSheet(body, ok) {
  let sh = $('#sheet'),
    inn = $('#sheetIn');
  if (!sh) {
    sh = document.createElement('div');
    sh.id = 'sheet';
    sh.className = 'sheet';
    sh.innerHTML = '<div class="in" id="sheetIn"></div>';
    document.body.appendChild(sh);
    inn = sh.firstElementChild;
  }
  inn.innerHTML = fixM(body);
  inn.scrollTop = 0;
  sh.className = 'sheet show ' + (ok ? 'good' : 'bad');
  setTimeout(() => {
    const c = $('#cont');
    if (c) c.focus({ preventScroll: true });
  }, 60);
}
function fbBody(ok, q, gained, notes, requeued, typed, last) {
  const opts = Array.isArray(q.options) ? q.options : [],
    st = Array.isArray(q.steps) ? q.steps : [],
    kf = REG[q.nk] && LX[q.nk];
  let ansHtml = q.sel
    ? selKey(q.answer)
      ? opts
          .filter(o => selKey(q.answer).split(',').includes(o.key))
          .map(o => `<li>${o.html}</li>`)
          .join('')
      : 'None of them'
    : (opts.find(o => o.key === q.answer) || {}).html || q.answer;
  if (q.sel && selKey(q.answer)) ansHtml = `<ul class="selans">${ansHtml}</ul>`;
  if (q.num && typed) ansHtml = q.num.show || `${q.num.pre || ''}${q.num.value}${q.num.post || ''}`;
  const steps = `${q.blind ? `<p class="t-sub" style="margin:0 0 6px">This needed <b>${REG[q.nk].name}</b>.</p>` : ''}<ol class="steps">${st
    .filter(Boolean)
    .map(s => `<li>${s}</li>`)
    .join('')}</ol>`;
  return `<div class="fb"><span class="ic">${ic(ok ? 'check' : 'x', 15, 2.4)}</span><span>${ok ? 'Correct' : 'Not quite'}</span>${ok && !S.focus ? `<span class="xp num">+${gained} XP</span>` : ''}</div>${notes.length && !S.focus ? `<div class="fb-note">${notes.join(' · ')}</div>` : ''}
   ${!ok ? `${typed ? `<div class="ans">You entered <b>${esc(RD.typedVal)}</b>.</div>` : ''}<div class="ans">Answer: <b>${ansHtml}</b></div>${steps}${kf ? `<details class="kfd"><summary>Key facts for ${REG[q.nk].name}</summary><div class="kfs">${kf.keys.map(z => lkey(z[0], z[1])).join('')}</div></details>` : ''}` : `<div id="sol" hidden>${steps}</div>`}
   ${requeued ? '<div class="fb-note" style="margin-top:10px">A similar question will come at the end of this round. This one is saved to your mistakes.</div>' : !ok && !q.fromMistake ? '<div class="fb-note" style="margin-top:10px">Saved to your mistakes so you can correct it later.</div>' : ''}
   ${RD && !RD.test ? `<div class="fbq"><span class="t-label">Before you saw the answer you were</span><div class="chips">${CONF.map(([k, l]) => `<button class="chip" data-act="conf" data-id="${k}">${l}</button>`).join('')}</div>${!ok ? `<span class="t-label">Why did you miss it?</span><div class="chips">${ERR_TYPES.map(([k, l]) => `<button class="chip" data-act="errtag" data-id="${k}">${l}</button>`).join('')}</div>` : ''}</div>` : ''}
   <div class="actions"><button class="btn btn-ghost btn-sm" data-act="explain">${ic('ask', 16)} Explain</button><button class="btn btn-ghost btn-sm" data-act="flag" aria-label="Flag this question as wrong or unclear">Flag</button>${ok ? '<button class="btn btn-ghost btn-sm" data-act="sol">Show solution</button>' : ''}<button class="btn btn-primary btn-lg" data-act="cont" id="cont">${last ? 'See results' : 'Continue'} <span class="kbd" style="background:transparent;color:inherit;box-shadow:inset 0 0 0 1px rgba(127,127,127,.5)">↵</span></button></div>`;
}
function hideSheet() {
  const s = $('#sheet');
  if (s) s.className = 'sheet';
}
function next() {
  hideSheet();
  RD.i++;
  if (RD.boss && (RD.hp <= 0 || RD.hearts <= 0)) return endRound();
  if (RD.i >= RD.queue.length) {
    if (RD.boss) {
      const pool = RD.type === 'final' ? allNodes(S.course) : WREG[RD.id].nodes;
      RD.queue.push(single(pick(pool).key));
      return renderQ();
    }
    return endRound();
  }
  renderQ();
}
const ctPer = w => (w.nodes.length <= 6 ? 3 : 2);
// Chapter test scoring: a topic passes with ≥ 2 of 3 (or 2 of 2) right; passing earns mastery in it.
function ctScore() {
  if (RD.ct) return RD.ct;
  const w = WREG[RD.id];
  const d = ensureDaily();
  const rows = w.nodes.map(n => {
    const a = RD.touched[n.key] || [];
    const c = a.reduce((x, y) => x + y, 0),
      N = a.length;
    const pass = N > 0 && c / N >= (N >= 3 ? 2 / 3 : 1);
    return { k: n.key, c, n: N, pass };
  });
  for (const r of rows) {
    if (!r.pass) continue;
    const s = srs(r.k);
    const ans = RD.touched[r.k] || [];
    s.h = [...Array(Math.max(0, 6 - ans.length)).fill(1), ...ans];
    s.box = Math.max(s.box, 2);
    fsReview(r.k, r.c === r.n ? 4 : 3);
    s.due = today() + nextInterval(r.k);
    S.stars[r.k] = Math.max(S.stars[r.k] || 0, r.c === r.n ? 3 : 2);
    S.lessonSeen[r.k] = 1;
    (S.tested = S.tested || {})[r.k] = today();
  }
  const pass = rows.filter(r => r.pass),
    all = pass.length === rows.length;
  if (all) {
    S.bosses[RD.id] = (S.bosses[RD.id] || 0) + 1;
    S.stats.bossWins++;
    d.boss++;
    S.gems += 10;
    addXp(60);
  }
  save();
  return (RD.ct = { rows, pass, all });
}
function updateSRS() {
  const out = [];
  for (const k in RD.touched) {
    const a = RD.touched[k],
      acc = a.reduce((x, y) => x + y, 0) / a.length;
    const s = srs(k);
    if (acc >= 0.8) s.box = Math.min(SRS_INT.length - 1, s.box + 1);
    else if (acc < 0.6) s.box = Math.max(0, s.box - 2);
    const G = acc < 0.6 ? 1 : acc < 0.8 ? 2 : acc < 1 ? 3 : 4;
    fsReview(k, G);
    let iv = nextInterval(k);
    const ex = examFor(k);
    if (ex) {
      const left = daysUntil(ex.date);
      if (left > 0) iv = Math.min(iv, Math.max(1, Math.floor(left / 2)));
    }
    s.due = today() + iv;
    out.push([k, s.due - today()]);
    const d = ensureDaily();
    (d.pd = d.pd || {})[k] = 1;
  }
  return out;
}
function rollChest(base) {
  const r = Math.random();
  let t = r < 0.02 ? 'L' : r < 0.12 ? 'E' : r < 0.45 ? 'R' : 'C';
  const o = 'CREL';
  if (base && o.indexOf(base) > o.indexOf(t)) t = base;
  return t;
}
function endRound() {
  if (RD && RD.type === 'mock') return mockEnd();
  const d = ensureDaily();
  const total = RD.base,
    c = RD.correct,
    acc = total ? Math.min(1, c / total) : 0;
  let stars = 0,
    bonus = 10;
  const win = RD.boss && RD.hp <= 0;
  const ms = Math.min(30 * 60000, Date.now() - RD.t0);
  hist().ms += ms;
  const prevStars = RD.type === 'node' ? S.stars[RD.id] || 0 : 0;
  if (RD.type === 'node') {
    stars = acc >= 1 ? 3 : acc >= 0.8 ? 2 : acc >= 0.6 ? 1 : 0;
    if (prevStars < stars) S.stars[RD.id] = stars;
  }
  const perfect = RD.type === 'node' && c >= total;
  if (perfect) {
    bonus += 20;
    S.stats.perfects++;
    d.perfect++;
  }
  if (win) {
    bonus += RD.type === 'final' ? 150 : 60;
    S.gems += RD.type === 'final' ? 25 : 10;
    S.stats.bossWins++;
    d.boss++;
    if (RD.type === 'final') S.finals[S.course] = (S.finals[S.course] || 0) + 1;
    else S.bosses[RD.id] = (S.bosses[RD.id] || 0) + 1;
  }
  if (RD.type === 'review' || RD.type === 'exam') {
    S.stats.reviews++;
    d.review++;
    bonus += 15;
  }
  d.rounds++;
  S.stats.rounds++;
  const streakUp = touchStreak();
  const srsOut = updateSRS();
  let chest = null;
  if (!(RD.boss && !win)) chest = rollChest(win ? (RD.type === 'final' ? 'L' : 'E') : perfect ? 'R' : null);
  if (chest) {
    S.pendingChests.push(chest);
    RD.chest = chest;
  }
  addXp(bonus);
  checkQuests();
  checkAch();
  save();
  const L = lvlInfo(S.xp);
  const CT = RD.type === 'wboss' ? ctScore() : null;
  const title = CT
    ? CT.all
      ? 'Chapter test passed'
      : CT.pass.length
        ? `Mastered ${CT.pass.length} of ${CT.rows.length} topics`
        : 'Chapter test done'
    : RD.boss
      ? win
        ? RD.type === 'final'
          ? 'Course exam passed'
          : 'Chapter test passed'
        : 'Not this time'
      : RD.type === 'review'
        ? 'Review complete'
        : RD.type === 'exam'
          ? 'Test prep complete'
          : RD.type === 'fix'
            ? 'Mistakes revisited'
            : perfect
              ? 'A perfect round'
              : 'Round complete';
  const sub = CT
    ? CT.all
      ? 'Every topic in this chapter is now mastered.'
      : CT.pass.length
        ? 'Mastery added for the topics you passed. Practise the rest, then retake the test.'
        : 'Get 2 of 3 right on a topic to master it. Practise the topics below, then try again.'
    : RD.boss
      ? win
        ? 'Mixed, exam-style questions. Well handled.'
        : 'You ran out of mistakes. The ones you missed are saved for review.'
      : RD.type === 'node' && stars > prevStars
        ? `New best for ${REG[RD.id].name}.`
        : RD.type === 'node' && stars < 3 && acc >= 0.8
          ? 'One mistake away from a perfect round.'
          : '';
  let nextT = RD.type,
    nextId = RD.id,
    nextLbl = CT
      ? CT.all
        ? 'Take it again'
        : 'Retake the test'
      : RD.boss
        ? win
          ? 'Take it again'
          : 'Try again'
        : RD.type === 'review'
          ? 'Another review'
          : RD.type === 'exam'
            ? 'Keep preparing'
            : 'Practise again';
  if (RD.type === 'fix') {
    const left = mistakeQueue(S.course).ready.length;
    nextLbl = left ? 'Correct more' : 'Start a review';
    if (!left) nextT = 'review';
  } else if (RD.type === 'node' && stars === 3) {
    const r = recommended(S.course);
    if (r !== RD.id) {
      nextId = r;
      nextLbl = `Next: ${REG[r].name}`;
    }
  }
  let o = `<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="home" aria-label="Close">${ic('x')}</button></div></div><div class="read" style="padding-top:8px"><div class="result-h"><h1 class="t-title">${title}</h1>${sub ? `<p class="t-sub">${sub}</p>` : ''}
   <div class="score num">${c}<small> / ${total}</small></div>${RD.type === 'node' ? `<span class="pips lg" aria-label="${stars} of 3">${[0, 1, 2].map(i => `<i class="${i < stars ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div>
   <div class="kpis" style="margin-top:28px;grid-template-columns:repeat(3,1fr)"><div><div class="t-label">XP earned</div><div class="num" style="font-size:22px;font-weight:600;margin-top:4px;color:var(--gold)" id="xpcount">+0</div></div><div><div class="t-label">Time</div><div class="num" style="font-size:22px;font-weight:600;margin-top:4px">${fmtMin(ms)}</div></div><div><div class="t-label">Longest run</div><div class="num" style="font-size:22px;font-weight:600;margin-top:4px">${RD.best}</div></div></div>`;
  if (streakUp) o += `<p class="badge gold" style="margin-top:16px">${ic('flame', 14)} ${S.streak}-day streak</p>`;
  if (CT)
    o += `<div class="sec" style="margin-top:28px"><div class="sec-h"><h2 class="t-sec">Topics</h2><span class="link">2 of 3 right earns mastery</span></div><div class="group">${CT.rows.map(r => `<div class="row" style="--course:var(--c-${REG[r.k].course.id})">${markEl(r.k)}<span class="main-t"><span class="t">${REG[r.k].name}</span><span class="s">${r.c} of ${r.n} right. ${r.pass ? 'Mastered' : 'Not yet'}</span></span><span class="end">${r.pass ? `<span class="badge good">${ic('check', 13, 2.4)} ${mastery(r.k)}%</span>` : `<button class="btn btn-secondary btn-sm" data-act="start" data-type="node" data-id="${r.k}">Practise</button>`}</span></div>`).join('')}</div></div>`;
  if (srsOut.length && !CT)
    o += `<div class="sec" style="margin-top:28px"><div class="sec-h"><h2 class="t-sec">Mastery</h2><span class="link">Spaced review schedule</span></div><div class="group">${srsOut
      .slice(0, 5)
      .map(([k, dd]) => {
        const b = RD.before[k] || 0,
          a = mastery(k);
        return `<div class="row" style="--course:var(--c-${REG[k].course.id})">${markEl(k)}<span class="main-t"><span class="t">${REG[k].name}</span><span class="s">${dd <= 0 ? 'Review again today' : `Next review in ${dd} day${dd === 1 ? '' : 's'}`}</span></span><span class="end num"><span>${b}%</span>${ic('chev', 14)}<span style="color:${a >= b ? 'var(--good)' : 'var(--bad)'};font-weight:500">${a}%</span></span></div>`;
      })
      .join('')}</div></div>`;
  if (chest)
    o += `<div class="sec" style="margin-top:20px"><button class="reward pulse" data-act="openpending"><span class="seal" style="--rc:var(--rc-${chest})">${ic('seal', 20)}</span><span class="main-t"><span class="t" style="font-weight:500;display:block">${RAR[chest].n} reward earned</span><span class="muted" style="font-size:13px">Open it now, or later from Today.</span></span>${ic('chev')}</button></div>`;
  o += `<div class="sec" style="margin-top:20px"><div style="display:flex;justify-content:space-between;font-size:13px;color:var(--muted)"><span>Level ${L.n}</span><span class="num">${L.into} / ${L.need} XP</span></div><div class="bar gold" style="margin-top:8px"><i id="resxp" style="width:0"></i></div></div>
   <div class="endbar"><button class="btn btn-secondary btn-lg" data-act="home">Back to Today</button><button class="btn btn-primary btn-lg" data-act="go" data-t="${nextT}" data-id="${nextId}">${esc(nextLbl)}</button></div></div>`;
  RD.done = true;
  focusView(o);
  if (perfect || win) {
    sparkle(70);
    sfx('done');
  }
  const tgt = RD.xp + bonus,
    el = $('#xpcount');
  let cur = 0;
  const stp = Math.max(1, Math.ceil(tgt / 24));
  const iv = setInterval(() => {
    cur = Math.min(tgt, cur + stp);
    if (el) el.textContent = '+' + cur;
    if (cur >= tgt) clearInterval(iv);
  }, 28);
  setTimeout(() => {
    const x = $('#resxp');
    if (x) x.style.width = (L.into / L.need) * 100 + '%';
  }, 120);
  if (QUEUE.length) setTimeout(flushQueue, 700);
}
