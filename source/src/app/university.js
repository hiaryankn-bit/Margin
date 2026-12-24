// ================= UNIVERSITY CONNECTION =================
// Plan section 02. A direct LEARN (Brightspace) connector needs the university to approve an API
// client, so until then Margin imports what students can export themselves: the LEARN calendar
// (.ics) for courses and assessment dates, and course files through the document library.
// Read-only by design: no university password is ever asked for or stored.
const UNI_SRC = 'learn-ics';
const UNI_INST = [
  { id: 'uwaterloo', name: 'University of Waterloo', lms: 'LEARN (Brightspace)', status: 'export' }
];
const UNI_COVER = [
  ['Course structure', 'Syllabus or course outline', d => /syllab|outline/i.test(d.name || '')],
  ['Teaching materials', 'Lecture notes, slides or textbook', d => /Lecture|Slides|Textbook|Handwritten/.test(d.type || '')],
  ['Practice materials', 'Assignments, problem sets or past exams', d => /Assignment|Past exam/.test(d.type || '')]
];
let UNI_PENDING = null;

const uniState = () => (S.uni && typeof S.uni === 'object' ? S.uni : null);
const uniNorm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const uniCourseFor = code => myCourses().find(c => uniNorm(c.name) === uniNorm(code)) || COURSES.find(c => uniNorm(c.name) === uniNorm(code));

function uniParseIcs(text) {
  const lines = String(text).replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n');
  const events = [];
  let ev = null;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') ev = {};
    else if (line === 'END:VEVENT') {
      if (ev && ev.summary && ev.date) events.push(ev);
      ev = null;
    } else if (ev) {
      const i = line.indexOf(':');
      if (i < 0) continue;
      const key = line.slice(0, i).split(';')[0].toUpperCase();
      const val = line.slice(i + 1).replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
      if (key === 'SUMMARY') ev.summary = val.slice(0, 160);
      else if (key === 'DESCRIPTION') ev.desc = val.slice(0, 400);
      else if (key === 'LOCATION') ev.loc = val.slice(0, 160);
      else if (key === 'UID') ev.uid = val.slice(0, 200);
      else if (key === 'URL') ev.url = /^https:\/\//i.test(val) ? val.slice(0, 400) : '';
      else if (key === 'DTSTART' || (key === 'DTEND' && !ev.date)) {
        const m = val.match(/^(\d{4})(\d{2})(\d{2})/);
        if (m) ev.date = `${m[1]}-${m[2]}-${m[3]}`;
      }
    }
  }
  return events;
}

function uniAnalyse(events, fileName) {
  const codeRe = /\b([A-Z]{2,5})\s*-?\s*(\d{3}[A-Z]?)\b/;
  const found = {};
  const items = [];
  for (const e of events) {
    const m = `${e.summary} ${e.loc || ''} ${e.desc || ''}`.match(codeRe);
    if (!m) continue;
    const code = `${m[1]} ${m[2]}`;
    const C = uniCourseFor(code);
    found[code] = found[code] || { code, cid: C ? C.id : null, n: 0 };
    found[code].n++;
    if (!/quiz|midterm|exam|final|test|assignment|due/i.test(e.summary)) continue;
    items.push({ ...e, code, cid: C ? C.id : null, kind: /assign/i.test(e.summary) ? 'assignment' : 'test' });
  }
  return { file: fileName, events: events.length, courses: Object.values(found), items, pick: {} };
}

function uniModal() {
  const u = uniState();
  if (UNI_PENDING) return uniReview();
  const inst = UNI_INST[0];
  const mine = u ? (S.exams || []).filter(e => e.src === UNI_SRC) : [];
  modal(`<div class="box-h"><span class="mark">${ic('book', 18)}</span><div><div class="t-label">${inst.name}</div><h2 class="t-title">University connection</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
   <div class="uni-status ${u ? 'on' : ''}"><b>${u ? 'Connected by calendar export' : 'Not connected'}</b><span>${u ? `Last import ${esc(u.last || '')} from ${esc(u.file || 'LEARN calendar')}. ${u.courses.length} course${u.courses.length === 1 ? '' : 's'}, ${mine.length} assessment date${mine.length === 1 ? '' : 's'}.` : `Import your ${inst.lms} calendar to find your courses and published assessment dates.`}</span></div>
   <h3 class="uni-h">1. Import from LEARN</h3>
   <ol class="uni-steps"><li>In LEARN, open <b>Calendar</b>, then <b>Subscribe</b> or <b>Export</b>.</li><li>Download the <b>.ics</b> file for all your courses.</li><li>Choose it below. You review everything before it's added.</li></ol>
   <label class="btn btn-primary btn-block filebtn">${u ? 'Import an updated calendar' : 'Choose LEARN calendar file'}<input type="file" id="uni-ics" accept=".ics,text/calendar"></label>
   <p class="uni-note" id="uni-msg" role="status" aria-live="polite"></p>
   <h3 class="uni-h">2. Add course files</h3>
   <p class="uni-note">Upload slides, notes, outlines and past exams you're allowed to use. Margin shows what's missing for each course, and never claims full coverage without the files.</p>
   <div id="uni-cover" class="group"><div class="row"><span class="main-t"><span class="s">Checking your files…</span></span></div></div>
   ${u && u.syncs && u.syncs.length ? `<h3 class="uni-h">Import history</h3><div class="group">${u.syncs.slice(-5).reverse().map(s => `<div class="row"><span class="main-t"><span class="t">${esc(s.at)}</span><span class="s">${s.events} events read, ${s.added} dates added, ${s.skipped} already known${s.unmatched ? `, ${s.unmatched} for courses not in Margin yet` : ''}</span></span></div>`).join('')}</div>` : ''}
   <p class="uni-note"><b>Direct LEARN sign-in</b> isn't available yet: it needs the University of Waterloo to approve Margin's API access. Margin never asks for or stores your university password.</p>
   ${u ? `<button class="btn btn-ghost btn-block" data-uni="disconnect" style="color:var(--bad)">Disconnect and delete imported dates</button>` : ''}`);
  uniCoverage();
}

async function uniCoverage() {
  const box = $('#uni-cover');
  if (!box) return;
  const docs = await idbAll('docs').catch(() => []);
  if (!$('#uni-cover')) return;
  box.innerHTML = myCourses()
    .map(c => {
      const ds = docs.filter(d => d.course === c.id);
      const dates = (S.exams || []).filter(e => e.course === c.id).length;
      const have = UNI_COVER.filter(([, , f]) => ds.some(f));
      const miss = UNI_COVER.filter(x => !have.includes(x));
      const label = miss.length ? `Missing: ${miss.map(x => x[1].toLowerCase()).join('; ')}` : 'Teaching, practice and structure files present';
      return `<div class="row"><i class="ui-dot" style="--tone:var(--tone-${c.id},var(--c-${c.id},var(--muted)))"></i><span class="main-t"><span class="t">${esc(c.name)}</span><span class="s">${ds.length} file${ds.length === 1 ? '' : 's'}, ${dates} date${dates === 1 ? '' : 's'}. ${esc(label)}</span></span><span class="end"><button class="btn btn-secondary btn-sm" data-uni="upload" data-id="${c.id}">Upload</button></span></div>`;
    })
    .join('');
}

function uniReview() {
  const P = UNI_PENDING;
  const known = new Set((S.exams || []).filter(e => e.uid).map(e => e.uid));
  const usable = P.items.filter(i => i.cid && daysUntil(i.date) >= 0);
  modal(`<div class="box-h"><div><div class="t-label">${esc(P.file)}</div><h2 class="t-title">Review what was found</h2></div><button class="icon-btn close" data-uni="cancel" aria-label="Cancel import">${ic('x')}</button></div>
   <p class="uni-note">${P.events} calendar events read. Nothing is added until you confirm.</p>
   <h3 class="uni-h">Courses</h3><div class="group">${P.courses.length ? P.courses.map(c => `<div class="row"><span class="main-t"><span class="t">${esc(c.code)}</span><span class="s">${c.n} event${c.n === 1 ? '' : 's'}. ${c.cid ? 'Matches a Margin course' : 'Not in Margin yet: dates are kept out'}</span></span>${c.cid ? `<span class="end">${ic('check', 16)}</span>` : ''}</div>`).join('') : '<div class="row"><span class="main-t"><span class="s">No course codes found. Check that you exported the calendar for all courses.</span></span></div>'}</div>
   <h3 class="uni-h">Upcoming assessments</h3>
   ${usable.length ? `<div class="group">${usable.map((i, n) => `<label class="row uni-pick"><input type="checkbox" data-uni="pick" data-id="${n}" ${known.has(i.uid) ? 'disabled' : 'checked'}><span class="main-t"><span class="t">${esc(i.summary)}</span><span class="s">${esc(CREG[i.cid].name)}, ${exDate(i.date)}${known.has(i.uid) ? '. Already imported' : ''}</span></span></label>`).join('')}</div><p class="uni-note">The calendar doesn't say which chapters each one covers, so all chapters are included. Narrow them under Upcoming tests.</p>` : '<p class="uni-note">No upcoming quizzes, exams or assignments with a matching course.</p>'}
   <div class="stack"><button class="btn btn-primary btn-block" data-uni="confirm">Confirm import</button><button class="btn btn-ghost btn-block" data-uni="cancel">Cancel</button></div>`);
  P.usable = usable;
}

function uniConfirm() {
  const P = UNI_PENDING;
  if (!P) return;
  const known = new Set((S.exams || []).filter(e => e.uid).map(e => e.uid));
  const boxes = [...document.querySelectorAll('[data-uni=pick]')];
  let added = 0,
    skipped = 0;
  P.usable.forEach((i, n) => {
    const uid = i.uid || `${i.code}|${i.summary}|${i.date}`;
    if (known.has(uid)) return skipped++;
    if (boxes[n] && !boxes[n].checked) return;
    S.exams = (S.exams || []).concat({
      id: 'u' + Date.now().toString(36) + n,
      course: i.cid,
      title: i.summary,
      date: i.date,
      worlds: CREG[i.cid].worlds.map(w => w.key),
      kind: i.kind,
      src: UNI_SRC,
      uid,
      url: i.url || ''
    });
    known.add(uid);
    added++;
  });
  const prev = uniState() || { inst: 'uwaterloo', syncs: [] };
  S.uni = {
    inst: 'uwaterloo',
    method: 'ics',
    file: P.file,
    last: new Date().toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' }),
    courses: P.courses.filter(c => c.cid).map(c => c.cid),
    syncs: (prev.syncs || []).concat({ at: new Date().toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' }), events: P.events, added, skipped, unmatched: P.courses.filter(c => !c.cid).length }).slice(-20)
  };
  UNI_PENDING = null;
  save();
  if (VIEW.main) go(VIEW.name);
  uniModal();
  const msg = $('#uni-msg');
  if (msg) msg.textContent = `${added} assessment date${added === 1 ? '' : 's'} added.`;
}

function uniDisconnect() {
  S.exams = (S.exams || []).filter(e => e.src !== UNI_SRC);
  S.uni = null;
  save();
  if (VIEW.main) go(VIEW.name);
  uniModal();
  const msg = $('#uni-msg');
  if (msg) msg.textContent = 'Disconnected. Imported dates were deleted; your own files and progress are kept.';
}

function uniCardHtml() {
  const u = uniState();
  return `<section class="ui-card ui-uni"><div class="ui-head"><h2>University</h2><button data-uni="open" aria-label="Open university connection">${ic('chev', 18)}</button></div>
   <p class="ui-sub">${u ? `LEARN calendar imported ${esc(u.last || '')}. ${u.courses.length} course${u.courses.length === 1 ? '' : 's'} linked.` : 'Import your LEARN calendar to bring in courses and assessment dates.'}</p>
   <button class="ui-more" data-uni="open">${u ? 'Update or add files' : 'Connect University of Waterloo'}</button></section>`;
}

// ================= MISTAKE NOTEBOOK =================
// Plan section 01: "identification of recurring mistakes". Built only from answers the student got wrong.
function mistakeNotebook() {
  const by = {};
  for (const m of S.mistakes || []) {
    const n = REG[m.nk];
    if (!n) continue;
    (by[m.nk] = by[m.nk] || { n, list: [] }).list.push(m);
  }
  const groups = Object.values(by).sort((a, b) => b.list.length - a.list.length);
  const recurring = groups.filter(g => g.list.length >= 2);
  const trap = k => ((LX[k] || {}).traps || [])[0];
  modal(`<div class="box-h"><span class="mark">${ic('undo', 18)}</span><div><div class="t-label">${(S.mistakes || []).length} saved from your rounds</div><h2 class="t-title">Mistake notebook</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
   ${groups.length ? `${recurring.length ? `<p class="uni-note"><b>Recurring:</b> ${recurring.map(g => esc(g.n.name)).join(', ')}. These are the topics to fix first.</p>` : '<p class="uni-note">No topic has more than one saved mistake yet.</p>'}
   <div class="group">${groups.map(g => `<details class="libt"><summary><span class="mark sm">${g.list.length}</span><span><b>${esc(g.n.name)}</b><small>${esc(g.n.course.name)}, ${esc(g.n.world.title)}</small></span></summary>${trap(g.n.key) ? `<p class="libtrap"><b>Common trap:</b> ${trap(g.n.key)}</p>` : ''}<ul class="uni-mlist">${g.list.slice(0, 5).map(m => `<li>${m.prompt}</li>`).join('')}</ul><button class="btn btn-secondary btn-sm" data-act="node" data-id="${g.n.key}">Practise this topic</button></details>`).join('')}</div>
   <div class="stack"><button class="btn btn-primary btn-block" data-act="fix">Correct past mistakes</button></div>` : '<p class="uni-note">Nothing here yet. Questions you get wrong are saved here, grouped by topic, so you can see what keeps tripping you up.</p>'}`);
}

document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-uni]');
    if (!b || b.dataset.uni === 'pick') return;
    e.preventDefault();
    e.stopPropagation();
    const { uni, id } = b.dataset;
    if (uni === 'open') uniModal();
    else if (uni === 'notebook') mistakeNotebook();
    else if (uni === 'confirm') uniConfirm();
    else if (uni === 'cancel') {
      UNI_PENDING = null;
      uniModal();
    } else if (uni === 'disconnect') uniDisconnect();
    else if (uni === 'upload') {
      docPrefs().c = id;
      closeModal(true);
      notesModal();
    }
  },
  true
);
document.addEventListener('change', async e => {
  if (e.target.id !== 'uni-ics') return;
  const f = e.target.files && e.target.files[0];
  const msg = $('#uni-msg');
  if (!f) return;
  if (f.size > 5e6) {
    if (msg) msg.textContent = 'That file is over 5 MB. Export only your current term.';
    return;
  }
  try {
    const text = await f.text();
    if (!/BEGIN:VCALENDAR/.test(text)) throw new Error('not a calendar');
    UNI_PENDING = uniAnalyse(uniParseIcs(text), f.name.slice(0, 80));
    uniReview();
  } catch (err) {
    if (msg) msg.textContent = "That isn't a calendar (.ics) file. Export it again from LEARN's Calendar.";
    if (typeof logErr === 'function') logErr('uni-import', err);
  }
});
