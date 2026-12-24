// ================= MODALS =================
let lastFocus = null;
function modal(html, wide, locked) {
  lastFocus = document.activeElement;
  const b = $('#modalBox');
  b.className = 'box' + (wide ? ' wide' : '');
  b.innerHTML = fixM(html);
  b.scrollTop = 0;
  const m = $('#modal');
  m.scrollTop = 0;
  m.classList.add('show');
  m.dataset.locked = locked ? '1' : '';
  setTimeout(() => {
    const f = b.querySelector('.btn-primary,button,input');
    if (f) f.focus({ preventScroll: true });
  }, 40);
}
function closeModal(silent) {
  const m = $('#modal');
  if (!m.classList.contains('show')) return;
  m.classList.remove('show');
  if (!silent && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  if (!silent && QUEUE.length) setTimeout(flushQueue, 200);
}
$('#modal').addEventListener('click', e => {
  if (e.target.id === 'modal' && !$('#modal').dataset.locked) closeModal();
});

// ----- Move progress between devices (Claude link <-> phone app) -----
const encState = () => 'MARGIN1.' + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function decState(code) {
  code = (code || '').trim().replace(/\s+/g, '');
  if (!code.startsWith('MARGIN1.')) throw new Error('That doesn’t look like a Margin progress code.');
  const o = JSON.parse(decodeURIComponent(escape(atob(code.slice(8)))));
  if (!o || typeof o !== 'object' || !('xp' in o))
    throw new Error('That code is incomplete. Copy the whole thing and try again.');
  return o;
}
let XFER = null;
function transfer(mode, msg) {
  const lv = s => lvlInfo(s.xp || 0).n,
    started = s => Object.keys(s.stars || {}).length;
  if (mode === 'out') {
    const code = encState();
    modal(`<div class="box-h"><h2 class="t-title">Copy progress</h2><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
    <p class="help" style="margin:0 0 12px">Level ${lv(S)}, ${started(S)} topics started. Copy this code, then open Margin on your other device and choose Settings, Move progress, Paste.</p>
    <textarea class="codebox" id="xcode" readonly rows="5" aria-label="Progress code">${code}</textarea>
    <div class="stack" style="margin-top:12px"><button class="btn btn-primary btn-block" data-act="xcopy">${ic('check', 16)} Copy code</button>${navigator.share ? `<button class="btn btn-secondary btn-block" data-act="xshare">Share…</button>` : ''}<button class="btn btn-ghost btn-block" data-act="settings">Back to settings</button></div>`);
    return;
  }
  if (mode === 'confirm') {
    const o = XFER;
    modal(`<div class="box-h"><h2 class="t-title">Replace progress?</h2><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
    <p style="margin:0 0 8px">The code has <b>level ${lv(o)}</b> and <b>${started(o)} topics started</b>.</p><p class="help" style="margin:0 0 16px">This device has level ${lv(S)} and ${started(S)} topics started. Importing replaces this device’s progress.</p>
    <div class="stack"><button class="btn btn-primary btn-block" data-act="ximport">Import progress</button><button class="btn btn-ghost btn-block" data-act="xfer" data-id="in">Cancel</button></div>`);
    return;
  }
  modal(`<div class="box-h"><h2 class="t-title">Paste progress</h2><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
   <p class="help" style="margin:0 0 12px">Paste the code from your other device. It starts with MARGIN1.</p>
   <textarea class="codebox" id="xin" rows="5" placeholder="MARGIN1.…" aria-label="Paste progress code"></textarea>${msg ? `<p class="xerr" role="alert">${msg}</p>` : ''}
   <div class="stack" style="margin-top:12px"><button class="btn btn-primary btn-block" data-act="xcheck">Continue</button><button class="btn btn-ghost btn-block" data-act="settings">Back to settings</button></div>`);
  setTimeout(() => {
    const t = $('#xin');
    if (t) t.focus();
  }, 50);
}
async function xCopy() {
  const t = $('#xcode');
  let ok = false;
  try {
    await navigator.clipboard.writeText(t.value);
    ok = true;
  } catch (e) {
    t.focus();
    t.select();
    try {
      ok = document.execCommand('copy');
    } catch (_) {}
  }
  if (ok && t.value.startsWith('MARGIN1.')) {
    S.lastBackup = Date.now();
    save();
  }
  toast(ok ? 'Progress code copied' : 'Select the code and copy it', 'check');
}

// ----- Daily study reminder as a repeating calendar event (no server needed) -----
function reminderIcs(t) {
  const [h, m] = t.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  if (d < new Date()) d.setDate(d.getDate() + 1);
  const p = n => String(n).padStart(2, '0');
  const st = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(h)}${p(m)}00`;
  const url = location.href.split('#')[0];
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Margin//Study//EN',
    'BEGIN:VEVENT',
    `UID:margin-daily-${Date.now()}@margin`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART:${st}`,
    'DURATION:PT20M',
    'RRULE:FREQ=DAILY',
    'SUMMARY:Study in Margin',
    `DESCRIPTION:Daily goal and reviews. ${url}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Study in Margin',
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}
async function addReminder() {
  const t = ($('#remt') && $('#remt').value) || S.remindAt || '19:00';
  S.remindAt = t;
  save();
  const ics = reminderIcs(t);
  const f = new File([ics], 'margin-reminder.ics', { type: 'text/calendar' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      await navigator.share({ files: [f], title: 'Margin reminder' });
      return;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(f);
  a.download = 'margin-reminder.ics';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1000);
  toast('Open the downloaded file to add it to Calendar', 'check');
}

// ----- Upcoming tests: prioritise their chapters, count down, cap review spacing -----
const dateNum = d => {
  const [y, m, dd] = d.split('-').map(Number);
  return Math.floor(new Date(y, m - 1, dd).getTime() / 864e5);
};
const todayNum = () => {
  const t = new Date();
  return Math.floor(new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime() / 864e5);
};
const daysUntil = d => dateNum(d) - todayNum();
const upcoming = () =>
  (S.exams || []).filter(e => daysUntil(e.date) >= 0).sort((a, b) => dateNum(a.date) - dateNum(b.date));
function examFor(k) {
  const w = REG[k] && REG[k].world.key;
  return upcoming().find(e => e.worlds.includes(w));
}
const exDate = d => {
  const [y, m, dd] = d.split('-').map(Number);
  return new Date(y, m - 1, dd).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
};
const examReady = e => readiness(e).pct;
let EXF = null;
function exams() {
  const list = upcoming();
  const C = CREG[(EXF && EXF.course) || S.course];
  if (!EXF) EXF = { course: C.id, title: '', date: '', worlds: [] };
  modal(`<div class="box-h"><h2 class="t-title">Upcoming tests</h2><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
   <p class="help" style="margin:0 0 12px">Today puts these chapters first and counts down. Reviews for them are spaced to fit before the date.</p>
   ${list.length ? `<div class="group" style="margin-bottom:16px">${list.map(e => `<div class="row"><span class="main-t"><span class="t">${esc(e.title)}</span><span class="s">${e.kind === 'assignment' ? 'Assignment · ' : ''}${CREG[e.course].name}, ${exDate(e.date)}, ${e.worlds.length} chapter${e.worlds.length > 1 ? 's' : ''}</span></span><button class="icon-btn" data-act="exdel" data-id="${e.id}" aria-label="Delete ${esc(e.title)}">${ic('x', 16)}</button></div>`).join('')}</div>` : ''}
   <div class="t-label" style="margin-bottom:8px">Add a test or assignment</div>
   <div class="exform"><div class="seg full" role="group" aria-label="Course">${readyCourses()
     .map(
       c =>
         `<button data-act="excourse" data-id="${c.id}" aria-pressed="${EXF.course === c.id}" class="${EXF.course === c.id ? 'on' : ''}">${c.name}</button>`
     )
     .join('')}</div>
   <div class="seg full" role="group" aria-label="Kind">${[
     ['test', 'Test or quiz'],
     ['assignment', 'Assignment due']
   ]
     .map(
       ([k, l]) => `<button data-act="exkind" data-id="${k}" aria-pressed="${(EXF.kind || 'test') === k}">${l}</button>`
     )
     .join(
       ''
     )}</div><input id="exname" class="textin" placeholder="${EXF.kind === 'assignment' ? 'Name, like Assignment 8' : 'Name, like Quiz 9 or Midterm'}" value="${esc(EXF.title)}" aria-label="Name">
   <input id="exdate" class="textin" type="date" value="${EXF.date}" aria-label="Test date">
   <fieldset class="exch"><legend class="t-label">Chapters on it</legend>${CREG[EXF.course].worlds.map(w => `<label class="chk"><input type="checkbox" value="${w.key}" ${EXF.worlds.includes(w.key) ? 'checked' : ''}><span>${esc(w.chap ? w.chap + '. ' : '')}${esc(w.title)}</span></label>`).join('')}</fieldset>
   <p class="xerr" id="exerr" role="alert"></p>
   <div class="stack"><button class="btn btn-primary btn-block" data-act="exadd">Add test</button><button class="btn btn-ghost btn-block" data-act="settings">Back to settings</button></div></div>`);
}
function exFormRead() {
  EXF.title = ($('#exname') || {}).value || '';
  EXF.date = ($('#exdate') || {}).value || '';
  EXF.worlds = [...document.querySelectorAll('.exch input:checked')].map(i => i.value);
}
function exAdd() {
  exFormRead();
  const err = !EXF.title.trim()
    ? 'Give the test a name.'
    : !EXF.date
      ? 'Pick a date.'
      : daysUntil(EXF.date) < 0
        ? 'That date has passed.'
        : !EXF.worlds.length
          ? 'Tick at least one chapter.'
          : '';
  if (err) {
    $('#exerr').textContent = err;
    return;
  }
  S.exams = (S.exams || []).concat({
    id: Date.now().toString(36),
    course: EXF.course,
    title: EXF.title.trim(),
    date: EXF.date,
    worlds: EXF.worlds,
    kind: EXF.kind || 'test'
  });
  for (const w of EXF.worlds)
    for (const n of WREG[w].nodes) {
      const s = S.srs[n.key];
      if (s) {
        const left = daysUntil(EXF.date);
        if (s.due - today() > Math.floor(left / 2)) s.due = today() + Math.max(0, Math.floor(left / 2));
      }
    }
  save();
  toast(`Added ${EXF.title.trim()}`, 'check');
  EXF = null;
  if (VIEW.main) go(VIEW.name);
  exams();
}

// ----- Flag a question, search topics, what's new -----
const strip = h =>
  String(h || '')
    .replace(/<sup>/g, '^')
    .replace(/<sub>/g, '_')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
function flagQ() {
  const q = RD && RD.queue[RD.i];
  if (!q) return;
  const ans = (q.options.find(o => o.key === q.answer) || {}).html;
  S.flags = (S.flags || [])
    .concat({
      nk: q.nk,
      topic: REG[q.nk].name,
      q: strip(q.prompt).slice(0, 500),
      a: strip(ans).slice(0, 200),
      at: dayStr()
    })
    .slice(-50);
  save();
  const b = document.querySelector('[data-act=flag]');
  if (b) {
    b.textContent = 'Flagged';
    b.disabled = true;
  }
  toast('Flagged. It’s listed in Settings.', 'check');
}
function flagsText() {
  return (S.flags || []).map((f, i) => `${i + 1}. [${f.topic}] ${f.q}\n   App's answer: ${f.a}`).join('\n\n');
}
function flags() {
  const fl = S.flags || [];
  modal(`<div class="box-h"><h2 class="t-title">Flagged questions</h2><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
  ${
    fl.length
      ? `<p class="help" style="margin:0 0 12px">Copy these and paste them to Claude to get them checked and fixed.</p><textarea class="codebox" id="xcode" readonly rows="8" aria-label="Flagged questions">${esc(flagsText())}</textarea>
  <div class="stack" style="margin-top:12px"><button class="btn btn-primary btn-block" data-act="flagcopy">Copy all</button><button class="btn btn-ghost btn-block" data-act="flagclear" style="color:var(--bad)">Clear the list</button><button class="btn btn-ghost btn-block" data-act="settings">Back to settings</button></div>`
      : `<p class="help" style="margin:0 0 16px">Nothing flagged yet. After answering, tap Flag on any question that looks wrong or unclear.</p><button class="btn btn-ghost btn-block" data-act="settings">Back to settings</button>`
  }`);
}
let SQ = '';
function searchHits(q) {
  q = q.trim().toLowerCase();
  if (q.length < 2) return [];
  const out = [];
  for (const c of COURSES)
    for (const w of c.worlds)
      for (const n of w.nodes) {
        const x = LX[n.key] || {};
        const hay = [n.name, w.title, c.name, ...(x.keys || []).map(k => k[0] + ' ' + k[1])].join(' ').toLowerCase();
        const inName = (n.name + ' ' + w.title).toLowerCase().includes(q);
        if (inName || hay.includes(q)) out.push({ n, w, c, score: inName ? 0 : 1 });
      }
  return out.sort((a, b) => a.score - b.score).slice(0, 20);
}
function renderSearch() {
  const box = $('#srch');
  if (!box) return;
  const hits = searchHits(SQ);
  box.innerHTML =
    SQ.trim().length < 2
      ? ''
      : hits.length
        ? `<div class="group">${hits.map(({ n, w, c }) => `<button class="row" data-act="node" data-id="${n.key}" style="--course:var(--c-${c.id})">${markEl(n.key)}<span class="main-t"><span class="t">${n.name}</span><span class="s">${c.name}, ${esc(w.title)}</span></span><span class="end">${ic('chev', 16)}</span></button>`).join('')}</div>`
        : `<p class="help" style="padding:8px 2px">No topics match “${esc(SQ.trim())}”. Try a term like gcd, limit or VSEPR.</p>`;
  document.querySelector('.chapters') && (document.querySelector('.chapters').hidden = SQ.trim().length >= 2);
}
document.addEventListener('input', e => {
  if (e.target.id === 'tsearch') {
    SQ = e.target.value;
    renderSearch();
  }
  if (e.target.closest && e.target.closest('.exform')) {
    const x = $('#exerr');
    if (x) x.textContent = '';
  }
});
const APP_VER = '2026.12.14.1';
const WHATS_NEW = [
  'Second derivatives in the Workspace: write d²/dx² f (or d^2/dx^2, or d/dx d/dx), and “d/dx of last step” after a d/dx line now writes d²/dx² of the same function. Derivatives come out tidier too: −1/(4x√x) instead of −(2·1/(2√x))/(2√x)², and like terms are added up.',
  'New users set their own name and program on first launch, and start with that program’s first-term courses. Change both any time in Settings.',
  'Workspace reads nested absolute values: |2|x|| is |2·|x||, and an unclosed bar says so. In the units tool, “1 m in” with nothing after it asks for the unit to convert to instead of multiplying by inches.',
  'PDFs open in more places: if the PDF reader can’t load next to the app (some installed copies), Margin loads it from the web app or a CDN instead.',
  'Big files in Ask: instead of sending only the first 30,000 characters, the tutor searches the whole file and gets the passages that match your question, labelled by page.',
  'Written questions in the MATH 135, MATH 137 and PHYS 121 final simulations: after the multiple choice, answer proofs and long problems on paper under the same clock, photograph each answer, and the tutor marks it with the course rubric. The report shows written marks and a combined estimate.',
  'Finals plan: add your exam dates (CHEM 120L and MATH 135 are filled in from your course pages) and get a day-by-day schedule to each exam, with a full simulation two days before, a weakest-topics drill the day before and a warm-up on the day. Open it from Today.',
  'Full-length simulations in the real format: CHEM 120 is 60 questions in 2.5 hours, CHEM 120L and PHYS 121L are 50 in 2 hours, spread over every chapter. An exam in progress survives closing the app, and the clock keeps running.',
  'More variety in negations, quantifiers, RSA, absolute values, units and lab graph analysis.',
  'Margin account: sign in under Settings with an email and password, and your progress syncs between your phone, Mac and the web through one database. Study offline on two devices and both sets of progress are kept, with nothing counted twice. Daily cloud backups you can restore from Settings',
  'New courses: CHEM 120L and PHYS 121L, built from your lab manuals, technique documents and exam overviews. CHEM 120L practises the five experiments, glassware, safety and significant digits, including the "pick the one statement that doesn\'t match" format from your lab exam. PHYS 121L covers uncertainty, t′, propagation, fits, residuals, linearizing and χ². Maths now displays properly everywhere: superscripts, subscripts, fractions and symbols, including LaTeX the tutor writes',
  "Questions and notes from your own LEARN courses: new exam-style questions in every course, modelled on your past tests, sample finals and quizzes (new numbers, new wording). New topics: Empirical & Molecular Formulas and Solutions & Titrations (CHEM), Rolling Motion, Angular Momentum and Static Equilibrium (PHYS), ε–δ Proofs (MATH 137) and Name That Theorem (MATH 135). Lessons have a new On your test page saying how the topic is asked and what's on your reference, data or formula sheet, and MATH 137 lessons list the mistakes from your instructors' common-errors notes",
  'Build a course from your own notes: upload notes, slides, textbooks and past questions, and the tutor makes chapters, lessons and practice questions in the style of your past questions, checking every answer twice. Pick your program and add any course with the + next to your courses',
  'A saved question that can no longer be shown (for example an old mistake with no options) is now dropped instead of leaving a round with nothing to answer',
  "Answering can no longer leave you stuck on a question: if a question's feedback cannot be built, a plain Continue button still shows, and errors are saved on this device so they can be read under Settings, Diagnostics",
  'Practise any topic straight away: the Practise button no longer makes you read the lesson first. Each chapter also has Practise this chapter, with mixed questions from every topic in it',
  'Workspace degrees mode: with DEG on, d/dx sin x is now (π/180)·cos x, and likewise for cos, tan and the other trig functions (inverse trig gets 180/π). The step checker uses the same rule, so cos x is marked wrong as the derivative of sin x in degrees',
  'PDF reader: open lecture slides, notes and textbook chapters in Margin. Select text to highlight it, have the tutor explain it, ask about it, or make a flashcard. Search, zoom, and it remembers your page. In Courses, Read a PDF',
  'Focus lock: turn on Lock me in when you start a focus session, and ending early needs your focus password. In the Mac app, Margin takes over the screen and blocks other apps; on iPhone it walks you through Guided Access',
  'Sync between devices: open Margin through your Claude account on your phone and your Mac and your progress stays the same on both. It checks for changes from your other device whenever you come back to Margin, and never overwrites newer progress. See Settings, Sync between devices',
  'Fixes across the Workspace, Graph and science tools: sin 2x and sin⁻¹x now read correctly, the step checker catches roots outside −10 to 10, the periodic table puts B to Ne in the right groups, unit and projectile edge cases work, and the star map zooms around its centre',
  'Learn mode (Courses, or any topic): Margin finds where your understanding ends, plans a path to your goal, then teaches it step by step. Each step starts with your prediction, gets an explanation built on what you already know and your own reasoning, and must pass a check. Practise later without labels',
  'Star map (Courses): every topic as a star sized by your mastery and coloured by status. Tap one to light up what it requires and what builds on it, with a warning when a weak topic will hold others back',
  'Workspace (Courses): solve one step per line and Margin checks every step, including congruences like 3x ≡ 6 (mod 9). It catches a right answer reached through a wrong step. Calculator, LaTeX copy and d/dx built in',
  'Graph: plot up to 4 functions, see roots, turning points and f′. Handwrite: write a solution by hand and the tutor finds where it goes wrong',
  'CHEM tools: periodic table with configurations, molar mass, limiting reactant and yields, molecular shapes, energy diagrams. PHYS tools: free-body diagrams, a projectile simulator with motion graphs, a triangle and vector solver. Units and dimensions for both',
  'Formula and concept library, searchable across all four courses, with examples, common mistakes and related topics',
  'Your documents: file them by course and type, then get revision notes, key concepts, formula sheets, flashcards and practice questions from them, with page references. Record a lecture to get a transcript',
  'Guided session on any topic: weak background first, then guided practice, then an unseen problem. Questions now get harder or easier with your mastery',
  'New exam types: Practice (untimed, hints allowed) and Mixed. Challenge a friend with the same 10 questions',
  'Statistics: course at a glance, compare courses, and a Memory list of what you are about to forget',
  'Focus sessions with breaks and objectives, a calendar with assignments, export to your calendar app, save progress to a file, and Professor mode in Ask',
  'Flashcards (Today and Courses): every lesson key fact plus your own mistakes, each scheduled by the memory model so it comes back just before you forget it',
  'Voice in Ask: tap the microphone to ask out loud and hear the answer read back. Any answer has a Read aloud button',
  'CHEM 120 Equation balancer (Courses): type any neutral equation and get the smallest whole-number coefficients with an atom-count check',
  'Mock exams (Courses): diagnostic, weakness-focused, midterm and final simulations, and a challenge exam, timed, with a full report',
  'Tutor teaching modes: Explain, Step by step, Socratic, Big picture, Exam and Challenge, plus Explain it another way. The tutor now knows your weak spots',
  "Today's plan: what to study, for how long, and why, rebuilt every time you practise",
  'Knowledge map in Courses: see how topics build on each other and where a weak foundation is holding you back',
  "Mastery now shows a likely range and how sure it is; reviews use a memory model that predicts when you'll forget",
  'Statistics: insights from your own answers, a per-topic table and a mistake notebook. Tag why you missed a question on the answer screen',
  'Daily automatic backups (Settings)',
  'Chapter tests are always open: 2 to 3 questions from every topic, and getting 2 of 3 right on a topic earns you mastery in it',
  'Grade my work: in Ask, photograph your handwritten proof or long answer and get a TA-style mark with line-by-line feedback',
  'Practice now matches your real tests: CHEM and PHYS questions have 5 options, MATH has 4, and there are Select all that apply questions',
  'PHYS 121 rewritten in exam style: concept questions and step-by-step problems in symbols',
  "Quiz guide: tap a test under Coming up to see what's on it, what the questions look like, and the key facts, examples and traps for each topic, weakest first",
  'Today: when a test is 3 days away or less, the main button prepares you for it',
  'The Continue button stays on screen after you answer, even with a long solution',
  'More question types for RSA, linear congruences, Diophantine equations, geometric series, inclines, pulleys and circular motion',
  'MATH 135: new Split the Modulus topic (in Chinese Remainder Theorem) with a lesson and practice on x² ≡ a and other nonlinear congruences',
  'Ask: clearer messages when OpenRouter blocks a free model because of your privacy settings',
  'Ask works with an API key from any provider (Anthropic, OpenAI, Gemini, OpenRouter or OpenAI-compatible): tap API key in Ask. You can also attach photos, PDFs and text files to a question',
  'Ask: an AI tutor that answers from your own notes first. Import notes in Ask, Your notes. Tap Explain after any answer',
  'Proof Lab in MATH 135, plus proof questions mixed into practice',
  'Upcoming tests: add quiz and exam dates in Settings to get a countdown and focused prep',
  'Diagrams in 14 lessons, and more question types across 11 topics',
  'New CHEM topic: Bond Strength, plus questions on the uncertainty principle, lattice energy and real gases',
  'Search in Courses, a Flag button on questions, and a daily calendar reminder',
  'Bigger touch targets and clearer text on phones'
];
function whatsNew() {
  modal(
    `<div class="box-h"><h2 class="t-title">What's new</h2><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div><ul class="newlist">${WHATS_NEW.map(t => `<li>${t}</li>`).join('')}</ul><button class="btn btn-primary btn-block" data-act="close">Got it</button>`
  );
}

function askModal(k, q, picked, autoQ) {
  TUT.ctx = { k, q, picked };
  TUT.msgs = [];
  TUT.atts = [];
  modal(
    `<div class="box-h"><h2 class="t-title">Ask</h2><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>${viewAsk().replace('<div class="ask"><div class="ask-h">', '<div class="ask inmodal"><div class="ask-h" hidden>')}`,
    true
  );
  showRoute();
  if (autoQ) setTimeout(() => askSend(autoQ), 50);
  else
    setTimeout(() => {
      const t = $('#askin');
      if (t) t.focus();
    }, 60);
}
function settings(confirmReset) {
  const goals = [30, 60, 100, 150];
  modal(`<div class="box-h"><h2 class="t-title">Settings</h2><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
   <div class="field"><div><div class="lbl">Your name</div></div><input class="textin" id="nm" style="max-width:180px" value="${esc(S.name)}" aria-label="Your name"></div>
   <div class="field"><div><div class="lbl">Daily goal</div><div class="help">XP you aim for each day</div></div><div class="seg">${goals.map(g => `<button data-act="goal" data-id="${g}" aria-pressed="${S.goal === g}" class="num">${g}</button>`).join('')}</div></div>
   <div class="field"><div><div class="lbl">Theme</div><div class="help">Level up to unlock more</div></div><div class="seg">${APPEAR.filter(
     a => ownsTheme(a.id)
   )
     .map(
       a =>
         `<button data-act="appear" data-id="${a.id}" data-stay="1" aria-pressed="${S.appearance === a.id}">${a.n}</button>`
     )
     .join('')}</div></div>
   <div class="field"><div><div class="lbl">Focus mode</div><div class="help">Hides XP, runs and bonuses while you answer</div></div><button class="switch" role="switch" aria-checked="${!!S.focus}" data-act="tset" data-id="focus" aria-label="Focus mode"></button></div>
   <div class="field"><div><div class="lbl">Type numeric answers</div><div class="help">No options to choose from. Worth 50% more XP.</div></div><button class="switch" role="switch" aria-checked="${!!S.hard}" data-act="tset" data-id="hard" aria-label="Type numeric answers"></button></div>
   <div class="field"><div><div class="lbl">Sound</div></div><button class="switch" role="switch" aria-checked="${!S.muted}" data-act="tset" data-id="muted" aria-label="Sound"></button></div>
   <div class="field kbdrow"><div><div class="lbl">Keyboard</div><div class="help"><span class="kbd">1</span>–<span class="kbd">4</span> answer · <span class="kbd">↵</span> continue · <span class="kbd">H</span> hint · <span class="kbd">F</span> focus · <span class="kbd">Esc</span> close</div></div></div>
   <div class="field"><div><div class="lbl">AI tutor</div><div class="help">${IN_CLAUDE ? 'Works in Claude without a key' : aiCfg() ? `Connected · ${PROV[aiCfg().prov].s} (${esc(aiCfg().model)})` : 'Add an API key from any provider'}</div></div><button class="btn btn-secondary btn-sm" data-act="aisettings">${!IN_CLAUDE && aiCfg() ? 'Change' : 'Set up'}</button></div>
   <div class="field"><div><div class="lbl">University</div><div class="help">${S.uni ? `LEARN calendar imported ${esc(S.uni.last || '')}` : 'Import courses and dates from Waterloo LEARN'}</div></div><button class="btn btn-secondary btn-sm" data-uni="open">${S.uni ? 'Manage' : 'Connect'}</button></div>
   <div class="field"><div><div class="lbl">Upcoming tests</div><div class="help">${
     upcoming().length
       ? upcoming()
           .map(e => esc(e.title))
           .slice(0, 3)
           .join(', ')
       : 'Quizzes, midterms and finals'
   }</div></div><button class="btn btn-secondary btn-sm" data-act="exams">Manage</button></div>
   <div class="field"><div><div class="lbl">Daily study time</div><div class="help">Today's plan fits into ${S.dailyMin || 45} minutes</div></div><button class="btn btn-secondary btn-sm" data-act="dmin">${S.dailyMin || 45} min</button></div>
   <div class="field"><div><div class="lbl">Automatic backups</div><div class="help">A copy of your progress each day, last 7 days, on this device</div></div><button class="btn btn-secondary btn-sm" data-act="backups">View</button></div>
   <div class="field"><div><div class="lbl">Program and courses</div><div class="help">${esc((PROGRAMS.find(p => p.id === S.program) || { name: 'Not chosen' }).name)} · ${myCourses().length} course${myCourses().length === 1 ? '' : 's'}</div></div><button class="btn btn-secondary btn-sm" data-act="ccmanage">Change</button></div>
   <div class="field"><div><div class="lbl">Sync between devices</div><div class="help">${syncHelp()}</div></div>${typeof sbActive === 'function' && sbActive() ? '<div class="sbbtns"><button class="btn btn-secondary btn-sm" data-act="sbnow">Sync now</button><button class="btn btn-ghost btn-sm" data-act="sbbackups">Backups</button><button class="btn btn-ghost btn-sm" data-act="sbout">Sign out</button></div>' : `<div class="sbbtns">${dbRef ? '<button class="btn btn-ghost btn-sm" data-act="syncnow">Sync now</button>' : ''}<button class="btn btn-primary btn-sm" data-act="sbacct" data-id="in">Sign in to sync</button></div>`}</div>
   <div class="field"><div><div class="lbl">Save progress to a file</div><div class="help">Keep a copy in Files or iCloud Drive, or move it to another device. Open it there with Load from a file</div></div><div class="gbtns" style="margin:0"><button class="btn btn-secondary btn-sm" data-act="syncsave">Save</button><label class="btn btn-ghost btn-sm filebtn">Load<input type="file" id="syncfile" accept=".json,application/json"></label></div></div>
   <div class="field"><div><div class="lbl">Diagnostics</div><div class="help">Version, offline status and any errors this session</div></div><button class="btn btn-secondary btn-sm" data-act="diag">View</button></div>
   <div class="field"><div><div class="lbl">Flagged questions</div><div class="help">${(S.flags || []).length ? `${S.flags.length} flagged` : 'Questions you marked as wrong or unclear'}</div></div><button class="btn btn-secondary btn-sm" data-act="flags">View</button></div>
   <div class="field"><div><div class="lbl">Daily reminder</div><div class="help">${window.claude && window.claude.use ? 'Available in the phone app' : 'Adds a repeating event to your calendar'}</div></div>${window.claude && window.claude.use ? '' : `<div class="xbtns"><input type="time" id="remt" class="timein" value="${S.remindAt || '19:00'}" aria-label="Reminder time"><button class="btn btn-secondary btn-sm" data-act="remind">Add</button></div>`}</div>
   <div class="field"><div><div class="lbl">Move progress</div><div class="help">Copy a code on one device, paste it on the other</div></div><div class="xbtns"><button class="btn btn-secondary btn-sm" data-act="xfer" data-id="out">Copy</button><button class="btn btn-secondary btn-sm" data-act="xfer" data-id="in">Paste</button></div></div>
   <div class="stack">${confirmReset ? `<p style="margin:0 0 4px;font-size:14px">This permanently deletes your progress, history and collection.</p><button class="btn btn-danger btn-block" data-act="reset2">Delete all progress</button><button class="btn btn-ghost btn-block" data-act="settings">Cancel</button>` : `<button class="btn btn-ghost btn-block" data-act="reset" style="color:var(--bad)">Reset progress…</button>`}</div>`);
  const nm = $('#nm');
  if (nm)
    nm.addEventListener('change', () => {
      const v = nm.value.trim().slice(0, 24);
      if (v) {
        S.name = v;
        save();
      }
    });
}
function welcome() {
  const back = S.xp || Object.keys(S.stars || {}).length;
  modal(`<div style="display:flex;justify-content:center;margin:4px 0 12px">${emblem(96, null, { draw: true })}</div><h2 class="t-title" style="text-align:center">Welcome to Margin</h2>
  <p style="text-align:center;color:var(--ink-2);line-height:1.6;margin:8px 0 16px">${back ? 'Your progress is all still here. ' : ''}Tell Margin who you are and what you’re taking. You can change both later in Settings.</p>
  <label class="field" style="display:block"><span class="lbl">Your first name</span><input class="textin" id="wname" maxlength="40" autocomplete="given-name" value="${esc(S.name || '')}" placeholder="What should Margin call you?" style="margin-top:6px"></label>
  <label class="field" style="display:block"><span class="lbl">Program</span><select class="textin" id="wprog" style="margin-top:6px"><option value="">Skip for now</option>${PROGRAMS.map(p => `<option value="${p.id}"${p.id === S.program ? ' selected' : ''}>${esc(p.name)} (${esc(p.fac)})</option>`).join('')}<option value="other"${S.program === 'other' ? ' selected' : ''}>Something else</option></select></label>
  <div id="wprogh" class="help" style="margin:-4px 0 14px">${welcomeCourses(S.program).html}</div>
  <div class="stack"><button class="btn btn-primary btn-lg btn-block" data-act="welcome">Start studying</button><button class="btn btn-ghost btn-block" data-act="sbacct">I already use Margin: sign in to sync</button></div>`);
}
// Courses a program starts with: its first term, plus the labs that go with built-in CHEM 120 / PHYS 121
function welcomeCourses(pid) {
  const prog = PROGRAMS.find(p => p.id === pid);
  if (!prog)
    return {
      codes: null,
      html:
        pid === 'other'
          ? 'You’ll start with the built-in courses. Add your own from Settings, Program and courses.'
          : 'Without a program you start with the built-in courses: MATH 135, MATH 137, CHEM 120, PHYS 121 and their labs.'
    };
  const codes = prog.terms[0][1].slice();
  if (codes.includes('CHEM 120')) codes.push('CHEM 120L');
  if (codes.includes('PHYS 121')) codes.push('PHYS 121L');
  const tag = c => (CATALOG[c] && CATALOG[c].b ? `<b>${esc(c)}</b>` : esc(c));
  const built = codes.filter(c => CATALOG[c] && CATALOG[c].b).length;
  return {
    codes,
    html: `Adds your ${esc(prog.terms[0][0])} courses: ${codes.map(tag).join(', ')}. ${built ? `Bold ones have lessons and questions ready.` : ''} ${built < codes.length ? 'The others start empty: build them from your notes with the course builder.' : ''} Remove any you don’t take in Settings.`
  };
}
function welcomeDone() {
  const nm = ($('#wname') || {}).value || '';
  S.name = nm.replace(/[<>]/g, '').trim().slice(0, 40);
  const pid = ($('#wprog') || {}).value || '';
  S.program = pid;
  const { codes } = welcomeCourses(pid);
  if (codes) {
    const ids = codes.map(c => ccAddCourse(c, CATALOG[c] && CATALOG[c].t, pid)).filter(Boolean);
    if (ids.length) {
      S.myCourses = [...new Set(ids)];
      const ready = S.myCourses.find(id => CREG[id] && allNodes(id).length);
      S.course = ready || S.myCourses[0];
    }
  }
  S.v4seen = true;
  save();
  closeModal(true);
  go('today');
}
