// Written practice mode: one written problem at a time outside the final simulation, with photo marking or offline self-marking.
// Draws from WBANK (features/written.js). A bank entry is a generator function or a plain { q, pts, ref, ch } object;
// ch is the world id (chapter), and entries without one count as any chapter.
const WP_COURSES = ['m135', 'm137', 'phys'];
const WP_RECENT = 4;
const WP = {
  cid: null,
  ch: '',
  cur: null,
  stage: 'pick',
  recent: {},
  t: null,
  imgs: [],
  busy: false,
  res: null,
  saved: null
};
let WPT = null;

const wpHas = cid => WP_COURSES.includes(cid) && Array.isArray(WBANK[cid]) && WBANK[cid].length > 0;
const wpGen = e => (typeof e === 'function' ? e() : { ...e });
const wpReady = () => wHasAI();

// Which chapter each bank entry belongs to, sampled once per bank size
const WPIDX = {};
function wpIndex(cid) {
  const bank = WBANK[cid];
  if (!WPIDX[cid] || WPIDX[cid].n !== bank.length)
    WPIDX[cid] = { n: bank.length, chs: bank.map(e => (wpGen(e) || {}).ch || '') };
  return WPIDX[cid].chs;
}
// Chapters that have a problem of their own, in course order
function wpChapters(cid) {
  const have = new Set(wpIndex(cid).filter(Boolean));
  return (CREG[cid] ? CREG[cid].worlds : []).filter(w => have.has(w.key));
}
function wpPick() {
  const cid = WP.cid,
    chs = wpIndex(cid),
    rec = (WP.recent[cid] = WP.recent[cid] || []);
  let pool = chs.map((c, i) => i).filter(i => !WP.ch || !chs[i] || chs[i] === WP.ch);
  if (!pool.length) pool = chs.map((c, i) => i);
  const recI = rec.map(r => r.i),
    recQ = rec.map(r => r.q);
  const fresh = pool.filter(i => !recI.includes(i));
  const from = fresh.length ? fresh : pool;
  let p = null;
  for (let k = 0; k < 8; k++) {
    const i = pick(from);
    p = wpGen(WBANK[cid][i]);
    p.i = i;
    if (!recQ.includes(p.q)) break;
  }
  rec.push({ i: p.i, q: p.q });
  while (rec.length > Math.min(WP_RECENT, Math.max(1, pool.length - 1))) rec.shift();
  return p;
}

// ---------- entry point on the course page ----------
function wpEntry(C) {
  if (!wpHas(C.id)) return '';
  return `<section class="chapter"><div class="group"><button class="row" data-act="wpr_open" data-id="${C.id}"><span class="mark">${ic('clock', 18)}</span><span class="main-t"><span class="t">Written practice</span><span class="s">One proof or long problem at a time, on paper, with a model solution or photo marking</span></span><span class="end">${ic('chev', 16)}</span></button></div></section>`;
}

// ---------- screens ----------
function wpOpen(cid) {
  if (!wpHas(cid)) return;
  S.course = cid;
  WP.cid = cid;
  WP.ch = '';
  wpStage('pick');
}
function wpStage(st) {
  clearInterval(WPT);
  WP.stage = st;
  if (st === 'pick') {
    WP.t = null;
    WP.cur = null;
    WP.imgs = [];
    WP.res = null;
    WP.busy = false;
    WP.saved = null;
  }
  wpRender();
}
function wpRender(keepFocus) {
  focusView(wpHtml());
  if (!keepFocus) {
    const h = document.getElementById('wph');
    if (h) h.focus({ preventScroll: true });
  }
  if (WP.stage === 'work' && WP.t && WP.t.end) wpTimerRun();
}
function wpTop(back) {
  return `<div class="qtop"><div class="qtop-in"><button class="icon-btn" data-act="${back ? 'wpr_pick' : 'wpr_exit'}" aria-label="${back ? 'Back to chapter choice' : 'Back to the course'}">${ic(back ? 'back' : 'x')}</button><span class="t-label" style="flex:1">${CREG[WP.cid].name}: written practice</span></div></div>`;
}
function wpProbHtml() {
  const p = WP.cur;
  return `<div class="wprob"><div class="wprob-h"><span class="t-sec">Problem</span><span class="t-label num">${p.pts} mark${p.pts === 1 ? '' : 's'}</span></div><div class="wq">${p.q}</div></div>`;
}
function wpTimerBoxHtml() {
  const mins = WP.cur.pts * 3;
  if (WP.t && WP.t.end)
    return `<span class="mtimer num" id="wptime" role="timer" aria-label="Time left">${clockFmt(WP.t.end - Date.now())}</span><button class="btn btn-ghost btn-sm" data-act="wpr_timer">Stop timer</button>`;
  return `<button class="btn btn-secondary btn-sm" data-act="wpr_timer">${ic('clock', 16)} Start ${mins} minute timer</button><span class="help">Optional. About 3 minutes a mark.</span>`;
}
function wpHtml() {
  const C = CREG[WP.cid];
  if (WP.stage === 'pick') {
    const chs = wpChapters(WP.cid);
    return `${wpTop(false)}<article class="read wsec"><h1 class="t-title" id="wph" tabindex="-1">Written practice</h1><p class="t-sub">${esc(C.full || C.name)}. One written problem at a time. Work it on paper like you would on the exam, then check it.</p>
   ${
     chs.length
       ? `<div class="gform" style="margin-top:16px"><label class="lbl" for="wpch">Chapter</label><select class="textin" id="wpch"><option value="">Any chapter</option>${chs.map(w => `<option value="${w.key}"${WP.ch === w.key ? ' selected' : ''}>${esc(w.chap ? w.chap + ': ' : '')}${esc(w.title)}</option>`).join('')}</select></div>`
       : ''
   }
   <div class="cta" style="margin:20px 0"><button class="btn btn-primary btn-lg btn-block" data-act="wpr_go">Show me a problem</button></div></article>`;
  }
  const p = WP.cur;
  if (WP.stage === 'work') {
    const ready = wpReady(),
      any = WP.imgs.length;
    return `${wpTop(true)}<article class="read wsec"><h1 class="t-title" id="wph" tabindex="-1">Work on paper</h1>${wpProbHtml()}
   <div class="tnote">Work this on paper and show every step. Don’t look anything up until you’re done.</div>
   <div class="gbtns2" id="wptbox" style="margin:12px 0;align-items:center">${wpTimerBoxHtml()}</div>
   <h2 class="t-label" style="margin:20px 0 8px">When you’re done</h2>
   ${
     ready
       ? `<div class="wph">${WP.imgs.map((a, j) => `<span class="wthumb"><img src="${a.thumb}" alt="Photo ${j + 1} of your answer"><button class="icon-btn" data-act="wpr_rm" data-j="${j}" aria-label="Remove photo ${j + 1}">${ic('x', 14)}</button></span>`).join('')}<label class="btn btn-secondary btn-sm filebtn">${ic('image', 16)} ${any ? 'Add another page' : 'Photograph for marking'}<input type="file" class="wpfile" accept="image/*" capture="environment" multiple aria-label="Photograph your answer for marking"></label></div>
      <div id="wpstat" aria-live="polite">${WP.res && WP.res.err ? `<div class="msg ai err">${esc(WP.res.err)}</div>` : ''}</div>
      <div class="stack" style="margin-top:12px"><button class="btn btn-primary btn-block" data-act="wpr_mark"${any && !WP.busy ? '' : ' disabled'}>${WP.busy ? 'Marking…' : 'Mark my photos'}</button><button class="btn btn-secondary btn-block" data-act="wpr_show"${WP.busy ? ' disabled' : ''}>Show model solution and mark myself</button></div>`
       : `<div class="stack" style="margin-top:0"><button class="btn btn-primary btn-block" data-act="wpr_show">Show model solution and mark myself</button></div><p class="help" style="margin:10px 0 0">Photo marking needs the tutor. Add an API key under Ask to turn it on.</p>`
   }</article>`;
  }
  if (WP.stage === 'self') {
    return `${wpTop(true)}<article class="read wsec"><h1 class="t-title" id="wph" tabindex="-1">Model solution</h1>${wpProbHtml()}
   ${wRefHtml(p, WP.cid)}
   <div class="gform"><label class="lbl" for="wpmark">Your mark, out of ${p.pts}</label><div class="grow"><input id="wpmark" class="textin" type="number" inputmode="decimal" min="0" max="${p.pts}" step="0.5" placeholder="0 to ${p.pts}" style="max-width:130px" aria-describedby="wperr"></div><p class="help" id="wperr" role="alert" style="margin:6px 0 0"></p>
   <p class="help" style="margin:6px 0 0">Mark it the way a TA would: credit for each correct step, and none for steps you only guessed.</p></div>
   <div class="stack" style="margin:16px 0"><button class="btn btn-primary btn-lg btn-block" data-act="wpr_save">Save my mark</button></div></article>`;
  }
  // done: a saved mark, from the tutor or from the student
  const r = WP.res && WP.res.text;
  const s = WP.saved;
  return `${wpTop(false)}<article class="read wsec"><h1 class="t-title" id="wph" tabindex="-1">${s != null ? `Saved: ${s} / ${p.pts}` : 'Marked'}</h1>${wpProbHtml()}
   ${r ? `<div class="gcard"><div class="mdx">${md(String(r).replace(/^\*\*Score:\*\*[^\n]*\n?/, ''))}</div></div>` : ''}
   ${r && p.ref ? wRefHtml(p, WP.cid) : ''}
   <div class="stack" style="margin:20px 0"><button class="btn btn-primary btn-lg btn-block" data-act="wpr_go">Next problem</button><button class="btn btn-ghost btn-block" data-act="wpr_pick">Change chapter</button><button class="btn btn-ghost btn-block" data-act="wpr_exit">Done for now</button></div></article>`;
}

// ---------- timer ----------
function wpTimerRun() {
  clearInterval(WPT);
  WPT = setInterval(() => {
    const el = document.getElementById('wptime');
    if (!el || !WP.t) return clearInterval(WPT);
    const left = WP.t.end - Date.now();
    el.textContent = clockFmt(left);
    el.classList.toggle('low', left < 60e3);
    if (left <= 0) {
      clearInterval(WPT);
      WP.t = null;
      toast('Time’s up. Finish your line of thought and check your work.');
      wpTimerPaint();
    }
  }, 1000);
}
function wpTimerPaint() {
  const b = document.getElementById('wptbox');
  if (b) b.innerHTML = wpTimerBoxHtml();
}

// ---------- marking ----------
function wpSave(s) {
  wGradedAdd([{ ...wGradedRec(WP.cid, WP.cur, { s }), practice: true }]);
  save();
}
function wpSaveSelf() {
  const p = WP.cur,
    inp = document.getElementById('wpmark'),
    err = document.getElementById('wperr');
  const r = wSelfMarkSave(WP.cid, p, inp ? inp.value : '', { practice: true });
  if (!r) {
    if (err) err.textContent = `Enter a mark from 0 to ${p.pts}, in steps of 0.5.`;
    if (inp) {
      inp.setAttribute('aria-invalid', 'true');
      inp.focus();
    }
    return;
  }
  WP.saved = r.s;
  WP.res = null;
  toast('Mark saved', 'check');
  wpStage('done');
}
async function wpMark() {
  const p = WP.cur,
    imgs = WP.imgs;
  if (!imgs.length || WP.busy) return;
  WP.busy = true;
  WP.res = null;
  wpRender(true);
  const content = `QUESTION: ${strip(p.q)}\nOUT OF: ${p.pts}\n${p.ref ? `REFERENCE ANSWER (for the marker only; the student hasn't seen it): ${strip(p.ref)}\n` : ''}(${imgs.length} photo${imgs.length > 1 ? 's' : ''} of the student's work attached.) This is untimed practice.\n\nMark this work now, in the required format.`;
  try {
    let text = '';
    await callAI(
      GRADE_SYS(WP.cid, false),
      [{ role: 'user', content, imgs: imgs.map(a => ({ mime: a.mime, b64: a.b64 })), blobs: imgs.map(a => a.blob) }],
      t => (text = t)
    );
    const sc = parseScore(text);
    if (!text || !sc) throw new Error('The marking came back without a score. Try again, or mark it yourself.');
    const s = Math.min(sc.s, p.pts);
    wpSave(s);
    WP.saved = s;
    WP.res = { text };
    WP.busy = false;
    toast('Marked', 'check');
    wpStage('done');
  } catch (e) {
    WP.busy = false;
    WP.res = {
      err:
        e.code === 'no_ai'
          ? 'The tutor isn’t connected. Add an API key under Ask, or mark it yourself.'
          : e.message || 'Marking failed. Try again, or mark it yourself.'
    };
    wpRender(true);
  }
}
async function wpAddFiles(files) {
  for (const f of files) {
    const a = { kind: 'image', name: f.name || 'answer.jpg' };
    try {
      await prepImage(f, a);
      WP.imgs.push(a);
    } catch (e) {
      toast(e.message || 'That photo couldn’t be read', 'x');
    }
  }
  if (WP.stage === 'work') wpRender(true);
}

// ---------- events (called from the dispatcher in app/events.js; returns true when it handled the action) ----------
function wpAct(a, b) {
  switch (a) {
    case 'wpr_open':
      wpOpen(b.dataset.id);
      return true;
    case 'wpr_go':
      WP.imgs = [];
      WP.res = null;
      WP.saved = null;
      WP.t = null;
      WP.cur = wpPick();
      wpStage('work');
      return true;
    case 'wpr_pick':
      wpStage('pick');
      return true;
    case 'wpr_exit':
      clearInterval(WPT);
      go('courses');
      return true;
    case 'wpr_timer':
      WP.t = WP.t && WP.t.end ? null : { end: Date.now() + WP.cur.pts * 3 * 60e3 };
      if (WP.t) wpTimerRun();
      else clearInterval(WPT);
      wpTimerPaint();
      return true;
    case 'wpr_rm':
      WP.imgs.splice(Number(b.dataset.j), 1);
      wpRender(true);
      return true;
    case 'wpr_mark':
      wpMark();
      return true;
    case 'wpr_show':
      WP.res = null;
      wpStage('self');
      return true;
    case 'wpr_save':
      wpSaveSelf();
      return true;
  }
  return false;
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'wpch') WP.ch = t.value;
  else if (t.classList && t.classList.contains('wpfile') && t.files.length) {
    wpAddFiles([...t.files]);
    t.value = '';
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'wpmark') {
    e.preventDefault();
    wpSaveSelf();
  }
});
