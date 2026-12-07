// =====================================================================
// Programs, your own courses, and the course builder.
// Pick a program, add or hide courses, and build a course (or extra chapters for a
// built-in one) from your own notes, textbooks and past questions: the tutor drafts
// chapters, topics, lessons and questions in the style of your past questions, then
// answers every question again on its own and keeps only the ones where both agree.
// Courses you build are stored with your progress, so they sync between devices.
// =====================================================================

// First-year courses by program, from uwaterloo.ca sample schedules (Dec 2026). Courses differ by year: check your own schedule.
const PROGRAMS = [
  {
    id: 'mathphys',
    name: 'Mathematical Physics',
    fac: 'Mathematics',
    terms: [
      ['1A', ['MATH 135', 'MATH 137', 'PHYS 121', 'CS 135']],
      ['1B', ['MATH 136', 'MATH 138', 'PHYS 122', 'CS 136']]
    ]
  },
  {
    id: 'mathphys_sci',
    name: 'Mathematical Physics',
    fac: 'Science',
    terms: [
      ['1A', ['CHEM 120', 'PHYS 121', 'MATH 137', 'CS 114']],
      ['1B', ['CHEM 123', 'PHYS 122', 'PHYS 124', 'MATH 136', 'MATH 138']]
    ]
  },
  {
    id: 'ee',
    name: 'Electrical Engineering',
    fac: 'Engineering',
    terms: [
      ['1A', ['ECE 105', 'ECE 150', 'MATH 115', 'MATH 117', 'CHE 102']],
      ['1B', ['ECE 103', 'ECE 106', 'ECE 124', 'ECE 140', 'MATH 119']]
    ]
  },
  {
    id: 'ce',
    name: 'Computer Engineering',
    fac: 'Engineering',
    terms: [
      ['1A', ['ECE 105', 'ECE 150', 'MATH 115', 'MATH 117', 'CHE 102']],
      ['1B', ['ECE 103', 'ECE 106', 'ECE 124', 'ECE 140', 'MATH 119']]
    ]
  },
  {
    id: 'se',
    name: 'Software Engineering',
    fac: 'Engineering',
    terms: [
      ['1A', ['CS 137', 'ECE 105', 'MATH 115', 'MATH 117', 'MATH 135']],
      ['1B', ['CS 138', 'ECE 106', 'ECE 124', 'ECE 140', 'MATH 119']]
    ]
  },
  {
    id: 'me',
    name: 'Mechanical Engineering',
    fac: 'Engineering',
    terms: [
      ['1A', ['CHE 102', 'MATH 115', 'MATH 116', 'PHYS 115']],
      ['1B', ['MATH 118', 'GENE 123', 'ME 115']]
    ]
  },
  {
    id: 'cs',
    name: 'Computer Science',
    fac: 'Mathematics',
    terms: [
      ['1A', ['CS 135', 'MATH 135', 'MATH 137']],
      ['1B', ['CS 136', 'MATH 136', 'MATH 138']]
    ]
  },
  {
    id: 'math',
    name: 'Mathematics',
    fac: 'Mathematics',
    terms: [
      ['1A', ['MATH 135', 'MATH 137', 'CS 135', 'PHYS 121']],
      ['1B', ['MATH 136', 'MATH 138', 'CS 136']]
    ]
  },
  {
    id: 'phys',
    name: 'Physics',
    fac: 'Science',
    terms: [
      ['1A', ['CHEM 120', 'PHYS 121', 'MATH 127']],
      ['1B', ['CHEM 123', 'PHYS 122', 'PHYS 124', 'MATH 128']]
    ]
  }
];
const CATALOG = {
  'MATH 135': { t: 'Algebra for Honours Mathematics', b: 'm135' },
  'MATH 137': { t: 'Calculus 1 for Honours Mathematics', b: 'm137' },
  'CHEM 120': { t: 'Physical and Chemical Properties of Matter', b: 'chem' },
  'PHYS 121': { t: 'Mechanics', b: 'phys' },
  'CHEM 120L': { t: 'Chemistry Lab', b: 'chlab' },
  'PHYS 121L': { t: 'Physics Lab', b: 'phlab' },
  'MATH 136': { t: 'Linear Algebra 1 for Honours Mathematics' },
  'MATH 138': { t: 'Calculus 2 for Honours Mathematics' },
  'PHYS 122': { t: 'Waves, Electricity and Magnetism' },
  'PHYS 124': { t: 'Modern Physics' },
  'CHEM 123': { t: 'Chemical Reactions, Equilibria and Kinetics' },
  'CS 114': { t: 'Principles of Computing for Science' },
  'CS 135': { t: 'Designing Functional Programs' },
  'CS 136': { t: 'Elementary Algorithm Design and Data Abstraction' },
  'CS 137': { t: 'Programming Principles' },
  'CS 138': { t: 'Introduction to Data Abstraction and Implementation' },
  'ECE 103': { t: 'Discrete Mathematics' },
  'ECE 105': { t: 'Classical Mechanics' },
  'ECE 106': { t: 'Physics of Electrical Engineering 2' },
  'ECE 124': { t: 'Digital Circuits and Systems' },
  'ECE 140': { t: 'Linear Circuits' },
  'ECE 150': { t: 'Fundamentals of Programming' },
  'MATH 115': { t: 'Linear Algebra for Engineering' },
  'MATH 116': { t: 'Calculus 1 for Engineering' },
  'MATH 117': { t: 'Calculus 1 for Engineering' },
  'MATH 118': { t: 'Calculus 2 for Engineering' },
  'MATH 119': { t: 'Calculus 2 for Engineering' },
  'CHE 102': { t: 'Chemistry for Engineers' },
  'PHYS 115': { t: 'Mechanics' },
  'GENE 123': { t: 'Electrical Engineering for Mechanical Engineers' },
  'ME 115': { t: 'Structure and Properties of Materials' },
  'MATH 127': { t: 'Calculus 1 for the Sciences' },
  'MATH 128': { t: 'Calculus 2 for the Sciences' }
};
const BUILTIN_IDS = ['m135', 'm137', 'chem', 'phys', 'chlab', 'phlab'];
const CC_COLORS = ['#0F8A6E', '#C2410C', '#7C3AED', '#0369A1', '#B45309', '#BE185D', '#4D7C0F', '#0E7490'];
const CC = { ctl: null, run: null, log: [] };
const ccRegistered = new Set();

// ---------- helpers ----------
const ccSlug = s =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 14) || 'course';
const ccTxt = (s, n = 400) =>
  String(s == null ? '' : s)
    .replace(/<\/?[a-zA-Z][^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, n);
// Text from the tutor or a synced file never becomes markup: escape it, then allow **bold** and line breaks
function ccHtml(s) {
  return esc(String(s == null ? '' : s).slice(0, 900))
    .replace(/\*\*([^*]{1,120})\*\*/g, '<b>$1</b>')
    .replace(/`([^`]{1,80})`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
}
function ccJSON(t) {
  t = String(t || '');
  const f = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  for (const x of f ? [f[1], t] : [t]) {
    const i = x.indexOf('{'),
      j = x.lastIndexOf('}');
    if (i >= 0 && j > i) {
      try {
        return JSON.parse(x.slice(i, j + 1));
      } catch (e) {}
    }
    const a = x.indexOf('['),
      b = x.lastIndexOf(']');
    if (a >= 0 && b > a) {
      try {
        return JSON.parse(x.slice(a, b + 1));
      } catch (e) {}
    }
  }
  return null;
}
const ccAI = () => !!(IN_CLAUDE || aiCfg());
function ccAll() {
  S.cc = S.cc && typeof S.cc === 'object' ? S.cc : {};
  return S.cc;
}
function myCourseIds() {
  const ok = id => CREG[id] && !(CREG[id].custom && !S.cc?.[id]);
  let ids = Array.isArray(S.myCourses) ? S.myCourses.filter(ok) : null;
  if (!ids || !ids.length) ids = BUILTIN_IDS.slice();
  if (S.course && CREG[S.course] && !ids.includes(S.course)) ids.unshift(S.course);
  return ids;
}
function myCourses() {
  return myCourseIds()
    .map(id => CREG[id])
    .filter(Boolean);
}
function readyCourses() {
  const r = myCourses().filter(c => allNodes(c.id).length);
  return r.length ? r : [CREG.m135];
}

// ---------- registering a stored course ----------
function ccClean(d) {
  if (!d || typeof d !== 'object' || typeof d.id !== 'string') return null;
  const ext = d.ext && BUILTIN_IDS.includes(d.ext) ? d.ext : null;
  const id = ext ? 'x_' + ext : /^c_[a-z0-9]{1,16}$/.test(d.id) ? d.id : null;
  if (!id) return null;
  const worlds = (Array.isArray(d.worlds) ? d.worlds : []).slice(0, 12).map((w, wi) => ({
    id: /^[a-z0-9]{1,12}$/.test(w && w.id) ? w.id : 'w' + wi,
    name: ccTxt(w && w.name, 60) || `Chapter ${wi + 1}`,
    topics: (Array.isArray(w && w.topics) ? w.topics : []).slice(0, 10).map((t, ti) => ({
      id: /^[a-z0-9]{1,12}$/.test(t && t.id) ? t.id : 't' + ti,
      name: ccTxt(t && t.name, 48) || `Topic ${ti + 1}`,
      sum: ccTxt(t && t.sum, 220),
      kw: (Array.isArray(t && t.kw) ? t.kw : []).slice(0, 8).map(k => ccTxt(k, 40)),
      st: ['todo', 'done', 'err'].includes(t && t.st) ? t.st : 'todo',
      err: ccTxt(t && t.err, 160),
      lesson: ccLessonClean(t && t.lesson),
      qs: ccQsClean(t && t.qs)
    }))
  }));
  return {
    id,
    ext,
    code: ext ? CREG[ext].name : ccTxt(d.code, 16) || 'Course',
    title: ext ? CREG[ext].full : ccTxt(d.title, 80),
    color: /^#[0-9a-fA-F]{6}$/.test(d.color) ? d.color : CC_COLORS[0],
    made: d.made === 'ai' ? 'ai' : 'materials',
    docs: (Array.isArray(d.docs) ? d.docs : []).filter(x => typeof x === 'string').slice(0, 60),
    created: ccTxt(d.created, 30),
    worlds
  };
}
function ccLessonClean(l) {
  if (!l || typeof l !== 'object') return null;
  const arr = (a, n, m) =>
    (Array.isArray(a) ? a : [])
      .slice(0, n)
      .map(x => ccTxt(x, m))
      .filter(Boolean);
  return {
    why: ccTxt(l.why, 300),
    ideas: arr(l.ideas, 6, 700),
    keys: (Array.isArray(l.keys) ? l.keys : [])
      .slice(0, 8)
      .filter(k => Array.isArray(k))
      .map(k => [ccTxt(k[0], 120), ccTxt(k[1], 240)]),
    ex:
      l.ex && typeof l.ex === 'object'
        ? { q: ccTxt(l.ex.q, 500), s: arr(l.ex.s, 8, 400), a: ccTxt(l.ex.a, 200) }
        : null,
    traps: arr(l.traps, 5, 300)
  };
}
function ccQsClean(qs) {
  return (Array.isArray(qs) ? qs : [])
    .slice(0, 30)
    .filter(
      q =>
        q &&
        typeof q.q === 'string' &&
        Array.isArray(q.o) &&
        q.o.length >= 2 &&
        Number.isInteger(q.a) &&
        q.a >= 0 &&
        q.a < q.o.length
    )
    .map(q => ({
      q: String(q.q).slice(0, 900),
      o: q.o.slice(0, 5).map(x => String(x).slice(0, 240)),
      a: q.a,
      e: String(q.e || '').slice(0, 700),
      h: String(q.h || '').slice(0, 240),
      v: q.v !== false
    }));
}

function ccUnregister(id) {
  const c = CREG[id];
  if (c && c.custom) {
    for (const w of c.worlds) {
      for (const n of w.nodes) {
        delete REG[n.key];
        delete LX[n.key];
        delete MARKS[n.key];
      }
      delete WREG[w.key];
    }
    const i = COURSES.indexOf(c);
    if (i >= 0) COURSES.splice(i, 1);
    delete CREG[id];
  }
  if (id.startsWith('x_')) {
    const b = CREG[id.slice(2)];
    if (b) {
      for (const w of b.worlds.filter(w => w.ext)) {
        for (const n of w.nodes) {
          delete REG[n.key];
          delete LX[n.key];
          delete MARKS[n.key];
        }
        delete WREG[w.key];
      }
      b.worlds = b.worlds.filter(w => !w.ext);
    }
  }
  ccRegistered.delete(id);
}
function ccGen(t) {
  const qs = t.qs,
    recent = [];
  return () => {
    let i,
      g = 0;
    do {
      i = Math.floor(Math.random() * qs.length);
    } while (!SEEDED && recent.includes(i) && g++ < 20);
    if (!SEEDED) {
      recent.push(i);
      if (recent.length > Math.min(4, qs.length - 1)) recent.shift();
    }
    const it = qs[i];
    const q = mc(
      ccHtml(it.q),
      ccHtml(it.o[it.a]),
      it.o.filter((_, j) => j !== it.a).map(ccHtml),
      [ccHtml(it.e || '')],
      it.h ? ccHtml(it.h) : undefined
    );
    q.gtag = t._ai ? 'Drafted by the tutor' : 'Made from your materials';
    return q;
  };
}
function ccRegister(d) {
  ccUnregister(d.id);
  const tgt = d.ext ? CREG[d.ext] : null;
  if (d.ext && !tgt) return;
  const course = tgt || {
    id: d.id,
    name: d.code,
    full: d.title,
    icon: '📘',
    color: d.color,
    dark: d.color,
    custom: true,
    made: d.made,
    worlds: []
  };
  try {
    document.documentElement.style.setProperty('--c-' + course.id, course.color || d.color);
  } catch (e) {}
  if (!tgt) {
    COURSES.push(course);
    CREG[course.id] = course;
    CODE[course.id] = (d.code.match(/\d{2,3}/) || [d.code.slice(0, 4)])[0];
  }
  d.worlds.forEach((w, wi) => {
    const ready = w.topics.filter(t => t.qs.length);
    if (!ready.length) return;
    const nm = tgt ? `From your materials · ${w.name}` : `Ch ${wi + 1} · ${w.name}`;
    const W = { id: (tgt ? 'x' : '') + w.id, name: nm, ext: !!tgt, nodes: [] };
    W.key = course.id + '_' + W.id;
    W.course = course;
    W.i = course.worlds.length;
    const sp = W.name.split(' · ');
    W.chap = sp[0];
    W.title = sp.slice(1).join(' · ');
    for (const t of ready) {
      t._ai = d.made === 'ai';
      const key = course.id + '_' + W.id + t.id;
      const l = t.lesson || {};
      const n = {
        id: W.id + t.id,
        key,
        name: t.name,
        icon: '📘',
        course,
        world: W,
        custom: true,
        _t: t,
        _dk: d.id,
        gen: ccGen(t),
        L: L((l.ideas || []).map(ccHtml), l.ex ? ccHtml(l.ex.q) : '', l.ex ? (l.ex.s || []).map(ccHtml) : [])
      };
      LX[key] = {
        why: ccHtml(l.why || t.sum || ''),
        idea: (l.ideas || []).map(ccHtml),
        keys: (l.keys || []).map(k => [ccHtml(k[0]), ccHtml(k[1])]),
        ex: l.ex ? [{ q: ccHtml(l.ex.q), s: (l.ex.s || []).map(ccHtml), a: ccHtml(l.ex.a || '') }] : [],
        traps: (l.traps || []).map(ccHtml)
      };
      MARKS[key] = esc(
        t.name
          .replace(/[^A-Za-z0-9 ]/g, '')
          .split(' ')
          .filter(Boolean)
          .map(x => x[0])
          .join('')
          .slice(0, 3)
          .toUpperCase() || t.name.slice(0, 2)
      );
      W.nodes.push(n);
      REG[key] = n;
    }
    course.worlds.push(W);
    WREG[W.key] = W;
  });
  if (!tgt && !course.worlds.length) {
    course.worlds.push(ccEmptyWorld(course));
  }
  ccRegistered.add(d.id);
}
// A course with nothing built yet still needs one chapter so every screen can draw it
function ccEmptyWorld(course) {
  const W = { id: 'start', name: 'Ch 1 · Getting started', nodes: [] };
  W.key = course.id + '_start';
  W.course = course;
  W.i = 0;
  W.chap = 'Ch 1';
  W.title = 'Getting started';
  WREG[W.key] = W;
  return W;
}
function ccRegisterAll(s) {
  const cc = s && s.cc && typeof s.cc === 'object' ? s.cc : {};
  const keep = new Set();
  for (const k of Object.keys(cc)) {
    const d = ccClean(cc[k]);
    if (!d) {
      delete cc[k];
      continue;
    }
    cc[k] = d;
    if (d.id !== k) {
      delete cc[k];
      cc[d.id] = d;
    }
    keep.add(d.id);
    try {
      ccRegister(d);
    } catch (e) {}
  }
  for (const id of [...ccRegistered]) if (!keep.has(id)) ccUnregister(id);
}
const ccReady = cid => allNodes(cid).length > 0;

// ---------- programs and your courses ----------
function ccManage() {
  const prog = PROGRAMS.find(p => p.id === S.program);
  const mine = myCourseIds();
  const row = c => {
    const built = BUILTIN_IDS.includes(c.id),
      n = allNodes(c.id).length;
    return `<div class="row"><span class="mark" style="background:var(--c-${c.id});color:#fff">${esc((c.name.match(/\d{3}/) || [c.name.slice(0, 3)])[0])}</span><span class="main-t"><span class="t">${esc(c.name)}</span><span class="s">${esc(c.full || '')}${built ? ' · Built in' : c.custom ? ` · ${n} topic${n === 1 ? '' : 's'} built` : ''}</span></span>
  <button class="btn btn-ghost btn-sm" data-act="ccbuild" data-id="${c.id}">${c.custom ? 'Build' : 'Add from notes'}</button>${mine.length > 1 ? `<button class="icon-btn" data-act="cchide" data-id="${c.id}" aria-label="Remove ${esc(c.name)} from your courses">${ic('x', 16)}</button>` : ''}</div>`;
  };
  const sugg = prog
    ? prog.terms
        .flatMap(([term, codes]) => codes.map(code => ({ term, code })))
        .filter(x => {
          const b = CATALOG[x.code] && CATALOG[x.code].b;
          const cid = b || 'c_' + ccSlug(x.code);
          return !mine.includes(cid);
        })
    : [];
  modal(`<div class="box-h"><span class="mark">${ic('book', 18)}</span><div><div class="t-label">Courses</div><h2 class="t-title">Your program and courses</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
  <label class="field" style="display:block"><span class="lbl">Program</span><select class="textin" id="ccprog" style="margin-top:6px"><option value="">Choose your program</option>${PROGRAMS.map(p => `<option value="${p.id}"${p.id === S.program ? ' selected' : ''}>${esc(p.name)} (${esc(p.fac)})</option>`).join('')}<option value="other"${S.program === 'other' ? ' selected' : ''}>Something else</option></select></label>
  <div class="sec-h" style="margin-top:14px"><h3 class="t-sec">Your courses</h3></div><div class="group">${mine.map(id => row(CREG[id])).join('')}</div>
  ${
    sugg.length
      ? `<div class="sec-h" style="margin-top:14px"><h3 class="t-sec">First year in ${esc(prog.name)}</h3></div><p class="help" style="margin:0 0 8px">From Waterloo's sample schedule. Yours may differ.</p><div class="group">${sugg
          .map(x => {
            const c = CATALOG[x.code] || {};
            return `<div class="row"><span class="main-t"><span class="t">${esc(x.code)} <span class="s" style="display:inline">${esc(x.term)}</span></span><span class="s">${esc(c.t || '')}${c.b ? ' · Built in' : ''}</span></span><button class="btn btn-secondary btn-sm" data-act="ccaddcat" data-id="${esc(x.code)}">Add</button></div>`;
          })
          .join('')}</div>`
      : ''
  }
  <div class="sec-h" style="margin-top:14px"><h3 class="t-sec">Add another course</h3></div>
  <form id="ccnewform" class="cc-new"><input class="textin" id="ccncode" placeholder="Code, like ECE 140" maxlength="16" required aria-label="Course code"><input class="textin" id="ccntitle" placeholder="Name, like Linear Circuits" maxlength="80" aria-label="Course name"><button class="btn btn-primary" type="submit">Add</button></form>
  <p class="help" style="margin:10px 0 0">Removing a course only hides it. Its progress stays, and you can add it back any time.</p>`);
}

function ccAddCourse(code, title, program) {
  code = ccTxt(code, 16).toUpperCase().replace(/\s+/g, ' ');
  if (!code) return null;
  const cat = CATALOG[code];
  if (cat && cat.b) {
    ccShow(cat.b);
    return cat.b;
  }
  const cc = ccAll(),
    id = 'c_' + ccSlug(code);
  if (!cc[id]) {
    cc[id] = ccClean({
      id,
      code,
      title: ccTxt(title, 80) || (cat && cat.t) || '',
      color: CC_COLORS[Object.keys(cc).length % CC_COLORS.length],
      made: 'materials',
      worlds: [],
      created: dayStr()
    });
    ccRegister(cc[id]);
  }
  ccShow(id);
  return id;
}
function ccShow(id) {
  const ids = myCourseIds();
  if (!ids.includes(id)) ids.push(id);
  S.myCourses = ids;
  save();
}
function ccHide(id) {
  let ids = myCourseIds().filter(x => x !== id);
  if (!ids.length) return;
  S.myCourses = ids;
  if (S.course === id) S.course = ids[0];
  save();
}

// ---------- the builder ----------
async function ccBuildModal(cid) {
  const base = CREG[cid];
  if (!base) return;
  const ext = !base.custom;
  const key = ext ? 'x_' + cid : cid;
  const d = ccAll()[key];
  const docs = (await idbAll('docs').catch(() => [])).filter(x => x.course === cid);
  const todo = d ? d.worlds.flatMap(w => w.topics).filter(t => t.st !== 'done') : [];
  const total = d ? d.worlds.flatMap(w => w.topics).length : 0;
  const pq = docs.filter(x => /exam|assignment/i.test(x.type || ''));
  modal(`<div class="box-h"><span class="mark" style="background:var(--c-${cid});color:#fff">${ic('book', 18)}</span><div><div class="t-label">${esc(base.name)}</div><h2 class="t-title">${ext ? 'Add chapters from your materials' : 'Build this course from your materials'}</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
  <p class="help" style="margin:0 0 12px">Upload your notes, slides, textbook chapters and past questions. The tutor turns them into ${ext ? 'extra chapters next to the built-in ones' : 'chapters and topics'}, writes a lesson for each topic, and writes practice questions in the style of your past questions. It then answers every question again on its own and keeps only the ones where both answers agree.${ext ? ' Your built-in chapters and progress stay exactly as they are.' : ''}</p>
  <div class="sec-h"><h3 class="t-sec">Materials</h3></div>
  ${docs.length ? `<div class="group">${docs.map(x => `<label class="row cc-doc"><input type="checkbox" class="ccdoc" value="${esc(x.id)}"${!d || !d.docs.length || d.docs.includes(x.id) ? ' checked' : ''}><span class="main-t"><span class="t">${esc(x.name)}</span><span class="s">${esc(x.type || 'Notes')} · ${x.chunks || 0} part${x.chunks === 1 ? '' : 's'}</span></span></label>`).join('')}</div>` : '<p class="help" style="margin:0">Nothing uploaded for this course yet.</p>'}
  <div class="cc-up"><label class="lbl" for="cctype">Add files as</label><select class="textin" id="cctype"><option>Lecture notes</option><option>Slides</option><option>Textbook</option><option>Past exam</option><option>Assignment</option></select>
   <label class="btn btn-secondary filebtn">Upload files<input type="file" id="ccfile" accept=".pdf,.txt,.md,application/pdf,text/plain" multiple></label></div>
  <p class="help" id="ccupstat" role="status" style="margin:6px 0 0">PDFs, text and Markdown. ${pq.length ? `${pq.length} past-question file${pq.length === 1 ? '' : 's'}: new questions will match their style.` : 'Add past exams or assignments as "Past exam" or "Assignment" so new questions match their style.'}</p>
  <div class="sec-h" style="margin-top:14px"><h3 class="t-sec">Options</h3></div>
  <div class="field"><div><div class="lbl">Questions per topic</div></div><div class="seg" role="group" aria-label="Questions per topic">${[6, 10, 15].map(n => `<button data-act="ccqn" data-id="${n}" aria-pressed="${((S.ccOpt && S.ccOpt.n) || 10) === n}">${n}</button>`).join('')}</div></div>
  <label class="field" style="cursor:pointer"><div><div class="lbl">Check every answer a second time</div><div class="help">Slower, but questions the tutor gets two different answers to are thrown out</div></div><input type="checkbox" id="ccverify"${(S.ccOpt ? S.ccOpt.v !== false : true) ? ' checked' : ''} style="width:20px;height:20px"></label>
  ${!ccAI() ? `<p class="xerr" style="margin:10px 0 0">Building needs the tutor. Open Margin through your Claude account, or add an API key in Ask.</p>` : ''}
  <div class="stack" style="margin-top:12px">
   ${d && todo.length && total ? `<button class="btn btn-primary btn-lg btn-block" data-act="ccgo" data-id="${cid}"${ccAI() ? '' : ' disabled'}>Continue building (${todo.length} of ${total} topics left)</button>` : `<button class="btn btn-primary btn-lg btn-block" data-act="ccgo" data-id="${cid}"${ccAI() ? '' : ' disabled'}>${d && total ? 'Rebuild from these materials' : 'Build from these materials'}</button>`}
   ${!ext ? `<button class="btn btn-secondary btn-block" data-act="ccgoai" data-id="${cid}"${ccAI() ? '' : ' disabled'}>No materials? Draft it from the course name</button>` : ''}
   ${d && total ? `<button class="btn btn-ghost btn-block" data-act="ccreset" data-id="${cid}">Start over with a new outline</button>` : ''}
  </div>
  <div id="ccprog" class="cc-prog" aria-live="polite">${d && total ? ccProgHtml(d) : ''}</div>`);
}
function ccProgHtml(d) {
  const ts = d.worlds.flatMap(w => w.topics),
    done = ts.filter(t => t.st === 'done').length,
    qs = ts.reduce((a, t) => a + t.qs.length, 0);
  return `<div class="cc-bar"><i style="width:${ts.length ? Math.round((100 * done) / ts.length) : 0}%"></i></div><p class="help" style="margin:6px 0">${done} of ${ts.length} topics ready · ${qs} checked questions${CC.run ? ' · <button class="linkbtn" data-act="ccstop">Stop</button>' : ''}</p>
 <div class="cc-tree">${d.worlds.map(w => `<div class="cc-w"><b>${esc(w.name)}</b>${w.topics.map(t => `<div class="cc-t ${t.st}"><span aria-hidden="true">${t.st === 'done' ? '✓' : t.st === 'err' ? '!' : CC.run && CC.run.cur === t ? '…' : '·'}</span>${esc(t.name)}${t.st === 'done' ? ` <small>${t.qs.length} questions</small>` : t.st === 'err' ? ` <small>${esc(t.err || 'Failed')}</small>` : ''}</div>`).join('')}</div>`).join('')}</div>`;
}
function ccRefresh(d) {
  const p = $('#ccprog');
  if (p) p.innerHTML = ccProgHtml(d);
}

async function ccUpload(cid, files) {
  const st = $('#ccupstat');
  const type = ($('#cctype') || {}).value || 'Lecture notes';
  const prev = S.docPref;
  S.docPref = { c: cid, t: type };
  try {
    if (st) st.textContent = `Reading ${files.length} file${files.length === 1 ? '' : 's'}…`;
    RDR.quiet = true;
    try {
      await importNotes(files);
    } finally {
      RDR.quiet = false;
    }
  } catch (e) {
    if (st) st.textContent = `Couldn’t read that file: ${e.message || e}`;
    S.docPref = prev;
    return;
  }
  S.docPref = prev;
  save();
  ccBuildModal(cid);
}

// Material for the outline: an even sample of every chosen file, up to ~24,000 characters
async function ccMaterials(ids) {
  const out = [];
  for (const id of ids) {
    const doc = (await idbAll('docs').catch(() => [])).find(x => x.id === id);
    if (!doc) continue;
    const ch = await docChunks(id).catch(() => []);
    out.push({ doc, ch });
  }
  return out;
}
function ccSample(mats, budget) {
  const per = Math.max(1500, Math.floor(budget / Math.max(1, mats.length)));
  return mats
    .map(({ doc, ch }) => {
      let s = '',
        step = Math.max(1, Math.ceil(ch.length / Math.max(1, Math.floor(per / 900))));
      for (let i = 0; i < ch.length && s.length < per; i += step)
        s += `[p. ${ch[i].page || '?'}] ${ch[i].text.slice(0, 900)}\n`;
      return `=== ${doc.name} (${doc.type || 'Notes'}) ===\n${s}`;
    })
    .join('\n\n')
    .slice(0, budget);
}
function ccRelevant(mats, t, budget) {
  const words = [t.name, ...t.kw]
    .join(' ')
    .toLowerCase()
    .split(/[^a-z0-9α-ωσπ²³]+/)
    .filter(w => w.length > 2);
  const scored = [];
  for (const { doc, ch } of mats) {
    if (/exam|assignment/i.test(doc.type || '')) continue;
    for (const c of ch) {
      const lc = c.text.toLowerCase();
      let sc = 0;
      for (const w of words) {
        let i = -1,
          n = 0;
        while ((i = lc.indexOf(w, i + 1)) >= 0 && n < 8) {
          n++;
        }
        sc += n * (w.length > 5 ? 2 : 1);
      }
      if (sc) scored.push({ sc, txt: `[${doc.name}, p. ${c.page || '?'}] ${c.text}` });
    }
  }
  scored.sort((a, b) => b.sc - a.sc);
  let s = '';
  for (const x of scored) {
    if (s.length + x.txt.length > budget) break;
    s += x.txt + '\n\n';
  }
  return s;
}
function ccStyle(mats) {
  let s = '';
  for (const { doc, ch } of mats) {
    if (!/exam|assignment/i.test(doc.type || '')) continue;
    for (const c of ch.slice(0, 6)) {
      if (s.length > 3000) break;
      s += c.text.slice(0, 700) + '\n';
    }
  }
  return s.trim();
}

const CC_OUTLINE_SYS = `You design a study course in Margin, a study app for a first-year University of Waterloo student. Return only JSON, no prose:
{"chapters":[{"name":"short chapter name","topics":[{"name":"short topic name, at most 40 characters","summary":"one sentence on what this topic is","keywords":["3 to 6 words or symbols from the material for this topic"]}]}]}
Rules: follow the order of the material. 3 to 8 chapters, 2 to 6 topics each, at most 36 topics in all. Each topic is one examinable skill or idea. Leave out admin content (grading, deadlines, office hours) and anything the material does not teach.`;
const ccTopicSys = (
  n,
  style
) => `You write one topic of a study course in Margin for a first-year University of Waterloo student. Return only JSON, no prose:
{"lesson":{"why":"one sentence on why this matters on exams","ideas":["3 to 5 short paragraphs that teach the idea from scratch"],"keys":[["term, rule or formula","what it means or when to use it"]],"example":{"q":"one worked problem","steps":["each step of the solution"],"answer":"the final answer"},"traps":["2 or 3 common mistakes"]},
 "questions":[{"q":"the question","options":["option","option","option","option"],"answer":0,"explain":"why the answer is right, in 1 to 3 sentences","hint":"a short nudge that does not give the answer away"}]}
Rules:
- Exactly ${n} questions, all multiple choice with 4 options and exactly one correct option ("answer" is its index, 0 to 3). Vary which index is correct.
- Mix question kinds: calculations, concept checks, "which step is wrong", "what happens if", and two-step problems. Wrong options are the answers that real mistakes produce. Never "all of the above" or "none of the above".
- Teach and test only what the material says. If the material is thin, keep to the standard first-year version of the idea.
- Plain text with Unicode maths (x², √, π, ≤, ≠, →, ∫, Σ, subscripts like v₀). No HTML, no LaTeX, no Markdown except **bold**.
${style ? '- Match the level, wording and kind of the STYLE EXAMPLES (they are the student’s past questions): same difficulty, same kinds of tasks.' : ''}`;
const CC_VERIFY_SYS = `Answer each multiple-choice question on your own, carefully, working it out before you choose. Return only JSON, no prose: [{"i":0,"pick":2}] with "pick" as the index (0 to 3) of the option you choose for question i.`;

async function ccStart(cid, mode) {
  if (CC.run) return toast('A build is already running');
  if (!ccAI()) return toast('Building needs the tutor');
  const base = CREG[cid];
  const ext = !base.custom;
  const key = ext ? 'x_' + cid : cid;
  const cc = ccAll();
  const sel = [...document.querySelectorAll('.ccdoc:checked')].map(x => x.value);
  const n = (S.ccOpt && S.ccOpt.n) || 10;
  const verify = !!($('#ccverify') || { checked: true }).checked;
  S.ccOpt = { n, v: verify };
  if (mode !== 'ai' && !sel.length) return toast('Choose or upload some materials first');
  let d = cc[key];
  const fresh = !d || mode === 'ai' || mode === 'rebuild' || !d.worlds.flatMap(w => w.topics).length;
  if (!d)
    d = cc[key] = ccClean({
      id: key,
      ext: ext ? cid : null,
      code: base.name,
      title: base.full,
      color: base.color,
      made: mode === 'ai' ? 'ai' : 'materials',
      worlds: [],
      created: dayStr()
    });
  d.made = mode === 'ai' ? 'ai' : 'materials';
  d.docs = mode === 'ai' ? [] : sel;
  save();
  const run = (CC.run = { cid, key, stop: false, cur: null });
  CC.ctl = new AbortController();
  const sig = CC.ctl.signal;
  const mats = mode === 'ai' ? [] : await ccMaterials(sel);
  try {
    if (fresh) {
      const p = $('#ccprog');
      if (p) p.innerHTML = '<p class="help">Reading your materials and planning chapters…</p>';
      const existing = ext
        ? `\nThe course already has these built-in topics, so do not repeat them: ${allNodes(cid)
            .filter(x => !x.custom)
            .map(x => x.name)
            .join('; ')}.`
        : '';
      const user =
        mode === 'ai'
          ? `COURSE: ${d.code} ${d.title || ''} at the University of Waterloo.\nThere is no material: plan the standard syllabus of this course from what you know of it.${existing}`
          : `COURSE: ${d.code} ${d.title || ''}${existing}\n\nMATERIAL (samples from each file):\n${ccSample(mats, 24000)}`;
      const j = ccJSON(await callAI(CC_OUTLINE_SYS, [{ role: 'user', content: user }], () => {}, sig));
      if (run.stop) throw new Error('stopped');
      const chs = j && Array.isArray(j.chapters) ? j.chapters : null;
      if (!chs || !chs.length) throw new Error('The tutor didn’t return a usable outline. Try again.');
      ccUnregister(key);
      d.worlds = chs
        .slice(0, 8)
        .map((c, i) => ({
          id: 'w' + i,
          name: ccTxt(c && c.name, 60) || `Chapter ${i + 1}`,
          topics: (Array.isArray(c && c.topics) ? c.topics : []).slice(0, 6).map((t, k) => ({
            id: 't' + k,
            name: ccTxt(t && t.name, 48) || `Topic ${k + 1}`,
            sum: ccTxt(t && t.summary, 220),
            kw: (Array.isArray(t && t.keywords) ? t.keywords : []).slice(0, 8).map(x => ccTxt(x, 40)),
            st: 'todo',
            err: '',
            lesson: null,
            qs: []
          }))
        }))
        .filter(w => w.topics.length);
      cc[key] = d = ccClean(d);
      save();
      ccRefresh(d);
    }
    const style = mode === 'ai' ? '' : ccStyle(mats);
    const todo = d.worlds.flatMap(w => w.topics).filter(t => t.st !== 'done');
    // three topics at a time
    let next = 0;
    const worker = async () => {
      while (!run.stop && next < todo.length) {
        const t = todo[next++];
        run.cur = t;
        ccRefresh(d);
        await ccTopic(d, t, mats, style, n, verify, mode, sig);
        ccRegister(d);
        save();
        ccRefresh(d);
      }
    };
    await Promise.all([worker(), worker(), worker()]);
  } catch (e) {
    if (!run.stop) toast(e && e.message && e.message !== 'stopped' ? e.message : 'The build stopped');
  }
  CC.run = null;
  CC.ctl = null;
  ccRegister(d);
  save();
  ccRefresh(d);
  const ready = d.worlds.flatMap(w => w.topics).filter(t => t.st === 'done').length;
  if (ready) {
    ccShow(cid);
    toast(`${ready} topic${ready === 1 ? '' : 's'} ready in ${base.name}`, 'check');
  }
  if (VIEW.main && VIEW.name === 'courses' && !$('#modal.show')) go('courses');
}

async function ccTopic(d, t, mats, style, n, verify, mode, sig) {
  try {
    const src =
      mode === 'ai'
        ? 'There is no material: use the standard first-year version of this topic.'
        : ccRelevant(mats, t, 9000) ||
          '(little material found for this topic: keep to its standard first-year version)';
    const user = `COURSE: ${d.code} ${d.title || ''}\nTOPIC: ${t.name}${t.sum ? `: ${t.sum}` : ''}\n\nMATERIAL:\n${src}${style ? `\n\nSTYLE EXAMPLES (the student’s past questions; match their style, do not copy them):\n${style}` : ''}`;
    const j = ccJSON(await callAI(ccTopicSys(n, !!style), [{ role: 'user', content: user }], () => {}, sig));
    if (!j || !Array.isArray(j.questions)) throw new Error('No questions came back');
    let qs = j.questions
      .filter(
        q =>
          q &&
          typeof q.q === 'string' &&
          Array.isArray(q.options) &&
          q.options.length === 4 &&
          Number.isInteger(q.answer) &&
          q.answer >= 0 &&
          q.answer < 4 &&
          new Set(q.options.map(String)).size === 4
      )
      .map(q => ({
        q: String(q.q),
        o: q.options.map(String),
        a: q.answer,
        e: String(q.explain || ''),
        h: String(q.hint || ''),
        v: false
      }));
    if (verify && qs.length) {
      const ask = qs
        .map((q, i) => `Question ${i}: ${q.q}\n${q.o.map((o, k) => `  ${k}) ${o}`).join('\n')}`)
        .join('\n\n');
      const r = ccJSON(await callAI(CC_VERIFY_SYS, [{ role: 'user', content: ask }], () => {}, sig));
      const picks = new Map(
        (Array.isArray(r) ? r : []).filter(x => x && Number.isInteger(x.i)).map(x => [x.i, x.pick])
      );
      qs = qs.filter((q, i) => picks.get(i) === q.a).map(q => ({ ...q, v: true }));
    } else qs = qs.map(q => ({ ...q, v: false }));
    if (!qs.length) throw new Error(verify ? 'No answers survived the check' : 'No usable questions');
    const l = j.lesson || {};
    t.lesson = ccLessonClean({
      why: l.why,
      ideas: l.ideas,
      keys: l.keys,
      ex: l.example ? { q: l.example.q, s: l.example.steps, a: l.example.answer } : null,
      traps: l.traps
    });
    t.qs = ccQsClean(qs);
    t.st = 'done';
    t.err = '';
  } catch (e) {
    if (sig && sig.aborted) return;
    t.st = 'err';
    t.err = ccTxt((e && e.message) || 'Failed', 160);
  }
}

// More questions for one topic you built
async function ccMore(key) {
  const n = REG[key];
  if (!n || !n.custom || !n._t) return;
  const d = ccAll()[n._dk];
  const t = n._t;
  if (!d || !ccAI()) return toast('Writing questions needs the tutor');
  toast('Writing more questions\u2026');
  const mats = d.made === 'ai' ? [] : await ccMaterials(d.docs);
  const before = t.qs.slice();
  await ccTopic(
    d,
    t,
    mats,
    ccStyle(mats),
    8,
    S.ccOpt ? S.ccOpt.v !== false : true,
    d.made === 'ai' ? 'ai' : 'materials',
    null
  );
  const seen = new Set(before.map(q => q.q));
  t.qs = ccQsClean(before.concat(t.qs.filter(q => !seen.has(q.q))));
  t.st = 'done';
  ccRegister(d);
  save();
  toast(
    t.qs.length > before.length ? `${t.qs.length - before.length} new questions` : 'No new questions passed the check',
    'check'
  );
  closeModal(true);
  openNode(key);
}

// ---------- course view banner ----------
function ccBanner(cid) {
  const c = CREG[cid];
  if (!c) return '';
  const d = ccAll()[c.custom ? cid : 'x_' + cid];
  if (c.custom && (!d || !d.worlds.flatMap(w => w.topics).length))
    return `<div class="cc-banner"><div><b>${esc(c.name)} has no topics yet</b><p>Upload your notes, slides and past questions, and the tutor builds the chapters, lessons and practice questions.</p></div><button class="btn btn-primary" data-act="ccbuild" data-id="${cid}">Build from your materials</button></div>`;
  if (d) {
    const ts = d.worlds.flatMap(w => w.topics),
      done = ts.filter(t => t.st === 'done').length;
    if (CC.run && CC.run.cid === cid)
      return `<div class="cc-banner"><div><b>Building ${esc(c.name)}: ${done} of ${ts.length} topics ready</b><p>Topics appear here as they finish.</p></div><button class="btn btn-secondary" data-act="ccbuild" data-id="${cid}">Show progress</button></div>`;
    if (done < ts.length)
      return `<div class="cc-banner"><div><b>${done} of ${ts.length} topics built</b><p>${ts.length - done} topic${ts.length - done === 1 ? '' : 's'} still to build.</p></div><button class="btn btn-secondary" data-act="ccbuild" data-id="${cid}">Continue building</button></div>`;
    if (d.made === 'ai' && c.custom)
      return `<div class="cc-banner soft"><div><b>Drafted by the tutor from the course name</b><p>Upload your outline or notes to make it match your class.</p></div><button class="btn btn-ghost" data-act="ccbuild" data-id="${cid}">Add materials</button></div>`;
  }
  return '';
}

// ---------- actions ----------
document.addEventListener('change', e => {
  if (e.target.id === 'ccfile' && e.target.files.length) {
    const fs = [...e.target.files];
    e.target.value = '';
    const cid = (document.querySelector('[data-act="ccgo"]') || {}).dataset?.id;
    if (cid) ccUpload(cid, fs);
  } else if (e.target.id === 'wprog') {
    const h = $('#wprogh');
    if (h) h.innerHTML = welcomeCourses(e.target.value).html;
  } else if (e.target.id === 'ccprog') {
    S.program = e.target.value;
    save();
    ccManage();
  }
});
document.addEventListener('submit', e => {
  if (e.target.id === 'ccnewform') {
    e.preventDefault();
    const id = ccAddCourse($('#ccncode').value, $('#ccntitle').value);
    if (id) {
      S.course = id;
      save();
      closeModal(true);
      go('courses');
      if (CREG[id].custom && !ccReady(id)) setTimeout(() => ccBuildModal(id), 60);
    }
  }
});
function ccAct(act, el) {
  const id = el.dataset.id;
  switch (act) {
    case 'ccmanage':
      ccManage();
      break;
    case 'ccaddcat': {
      const c = ccAddCourse(id, (CATALOG[id] || {}).t);
      if (c) ccManage();
      break;
    }
    case 'cchide':
      ccHide(id);
      ccManage();
      if (VIEW.main) go(VIEW.name);
      break;
    case 'ccbuild':
      ccBuildModal(id);
      break;
    case 'ccqn':
      S.ccOpt = { ...(S.ccOpt || {}), n: +id };
      document.querySelectorAll('[data-act="ccqn"]').forEach(b => b.setAttribute('aria-pressed', String(b === el)));
      break;
    case 'ccgo':
      ccStart(
        id,
        CC.run
          ? null
          : ccAll()[CREG[id].custom ? id : 'x_' + id] &&
              ccAll()
                [CREG[id].custom ? id : 'x_' + id].worlds.flatMap(w => w.topics)
                .some(t => t.st !== 'done')
            ? 'continue'
            : 'rebuild'
      );
      break;
    case 'ccgoai':
      ccStart(id, 'ai');
      break;
    case 'ccreset': {
      const k = CREG[id].custom ? id : 'x_' + id;
      const d = ccAll()[k];
      if (d) {
        ccUnregister(k);
        d.worlds = [];
        if (!CREG[id] || CREG[id].custom) ccRegister(d);
        save();
      }
      ccBuildModal(id);
      break;
    }
    case 'ccstop':
      if (CC.run) {
        CC.run.stop = true;
        try {
          CC.ctl.abort();
        } catch (e) {}
      }
      break;
    case 'ccmore':
      ccMore(id);
      break;
    default:
      return false;
  }
  return true;
}
