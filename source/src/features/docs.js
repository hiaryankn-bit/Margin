// =====================================================================
// Document intelligence: course library organisation, AI study tools grounded in
// the uploaded document (with page citations), flashcards and practice questions
// from documents, mapping documents onto course topics, lecture transcription.
// =====================================================================
const DOC_TYPES = [
  'Lecture notes',
  'Slides',
  'Textbook',
  'Assignment',
  'Past exam',
  'Handwritten notes',
  'Lecture recording',
  'Other'
];
const DOCQ = { qs: [], name: '' };
function docPrefs() {
  S.docPref = S.docPref || { c: S.course, t: 'Lecture notes' };
  return S.docPref;
}
async function docGet(id) {
  const d = await idb();
  return new Promise((r, j) => {
    const q = d.transaction('docs').objectStore('docs').get(id);
    q.onsuccess = () => r(q.result);
    q.onerror = () => j(q.error);
  });
}
async function docPut(doc) {
  const d = await idb();
  return new Promise((r, j) => {
    const tx = d.transaction('docs', 'readwrite');
    tx.objectStore('docs').put(doc);
    tx.oncomplete = () => {
      docCacheLoad();
      r();
    };
    tx.onerror = () => j(tx.error);
  });
}
async function docChunks(id) {
  const d = await idb();
  return new Promise((r, j) => {
    const q = d.transaction('chunks').objectStore('chunks').index('doc').getAll(IDBKeyRange.only(id));
    q.onsuccess = () => r(q.result);
    q.onerror = () => j(q.error);
  });
}
const DOC_CAP = 26000;
async function docText(id) {
  const ch = await docChunks(id);
  let out = '',
    used = 0,
    last = -1,
    cut = false;
  for (const c of ch) {
    const add = (c.page && c.page !== last ? `\n[p. ${c.page}]\n` : '') + c.text + '\n';
    if (out.length + add.length > DOC_CAP) {
      cut = true;
      break;
    }
    out += add;
    last = c.page;
    used++;
  }
  return { text: out.trim(), cut, lastPage: last, total: ch.length, used };
}

// library view (replaces the plain notes list)
async function notesModal(keep) {
  const docs = (await idbAll('docs').catch(() => [])).sort((a, b) => (b.added || '').localeCompare(a.added || ''));
  const msg = keep && $('#notestat') ? $('#notestat').textContent : '';
  const p = docPrefs();
  const groups = COURSES.map(c => ({ c, ds: docs.filter(d => (d.course || '') === c.id) })).filter(g => g.ds.length);
  const other = docs.filter(d => !d.course || !CREG[d.course]);
  const row = d =>
    `<div class="row"><button class="main-t rowbtn" data-act="doc" data-id="${d.id}"><span class="t">${esc(d.name)}</span><span class="s">${esc(d.type || 'Notes')} · ${d.pages} page${d.pages > 1 ? 's' : ''} · added ${esc(d.added || '')}${d.topics && d.topics.length ? ` · ${d.topics.length} topics linked` : ''}</span></button><button class="icon-btn" data-act="notedel" data-id="${d.id}" aria-label="Remove ${esc(d.name)}">${ic('x', 16)}</button></div>`;
  modal(`<div class="box-h"><span class="mark">${ic('book', 18)}</span><div><div class="t-label">Course library</div><h2 class="t-title">Your notes and documents</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
  <p class="help" style="margin:0 0 12px">Lecture notes, slides, textbook chapters, assignments and past exams, as PDF, .txt or .md. They stay on this device. The tutor answers from them first and cites the page. Tap a document for revision notes, flashcards, practice questions and more.</p>
  ${groups.map(g => `<h3 class="t-label" style="margin:12px 0 6px">${g.c.name}</h3><div class="group">${g.ds.map(row).join('')}</div>`).join('')}${other.length ? `<h3 class="t-label" style="margin:12px 0 6px">Not filed under a course</h3><div class="group">${other.map(row).join('')}</div>` : ''}
  <div class="fbd-set" style="margin-top:14px"><label>Course<select class="textin" id="dpc">${COURSES.map(c => `<option value="${c.id}" ${c.id === p.c ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label><label>Type<select class="textin" id="dpt">${DOC_TYPES.filter(
    t => t !== 'Lecture recording'
  )
    .map(t => `<option ${t === p.t ? 'selected' : ''}>${t}</option>`)
    .join('')}</select></label></div>
  <label class="btn btn-primary btn-block filebtn">Import files<input type="file" id="notefile" accept=".pdf,.txt,.md,application/pdf,text/plain" multiple></label>
  ${SR ? `<button class="btn btn-secondary btn-block" data-act="rec" style="margin-top:8px">${ic('mic', 18)} Record a lecture</button>` : ''}
  <p class="help" id="notestat" role="status" style="margin:10px 0 0">${esc(msg)}</p>`);
}
document.addEventListener('change', e => {
  if (e.target.id === 'dpc' || e.target.id === 'dpt') {
    const p = docPrefs();
    p.c = $('#dpc').value;
    p.t = $('#dpt').value;
    save();
  }
});
// tag newly imported docs with the chosen course and type
async function docTagNew(before) {
  const p = docPrefs();
  const docs = await idbAll('docs').catch(() => []);
  for (const d of docs)
    if (!before.has(d.id) && !d.course) {
      d.course = p.c;
      d.type = d.type || p.t;
      await docPut(d);
    }
}
const _importNotes = importNotes;
importNotes = async function (files) {
  const before = new Set((await idbAll('docs').catch(() => [])).map(d => d.id));
  TUT.notesHold = true;
  await _importNotes(files);
  await docTagNew(before);
  TUT.notes = null;
  notesModal(true);
};

const DOC_TOOLS = {
  notes: ['Revision notes', 'Structured notes organised by topic, with the key definitions, results and worked ideas.'],
  concepts: [
    'Key concepts and examinable material',
    'Definitions, theorems, derivations, common mistakes, and what looks most likely to be tested.'
  ],
  formulas: ['Formula sheet', 'Every formula with what each symbol means and when to use it.'],
  links: [
    'Link to course topics',
    'Finds which Margin topics this document covers and adds it to their knowledge map.'
  ],
  cards: ['Make flashcards', 'Question-and-answer cards added to your flashcard deck.'],
  quiz: ['Practice questions', 'Multiple-choice questions from this document, played like any round.']
};
async function docModal(id, busy) {
  const d = await docGet(id);
  if (!d) return notesModal();
  const out = d.out || {};
  const C = CREG[d.course];
  modal(
    `<div class="box-h"><span class="mark">${ic('file', 18)}</span><div><div class="t-label">${C ? C.name + ' · ' : ''}${esc(d.type || 'Notes')}</div><h2 class="t-title">${esc(d.name)}</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
  <p class="help" style="margin:0">${d.pages} page${d.pages > 1 ? 's' : ''}, added ${esc(d.added || '')}. ${IN_CLAUDE || aiCfg() ? 'Everything below is written by the AI from this document only, with page references. Check anything important against the original.' : 'These tools need the AI tutor: add an API key in Ask first.'}</p>
  ${
    d.topics && d.topics.length
      ? `<div class="tlinks"><div class="t-label">Covers these topics</div>${d.topics
          .filter(k => REG[k])
          .map(k => `<button class="tchip st-${statusOf(k)}" data-act="topic" data-id="${k}">${REG[k].name}</button>`)
          .join('')}</div>`
      : ''
  }
  <div class="group" style="margin-top:12px">${Object.entries(DOC_TOOLS)
    .map(
      ([k, [t, s]]) =>
        `<button class="row" data-act="doctool" data-id="${k}" data-d="${d.id}" ${busy ? 'disabled' : ''}><span class="main-t"><span class="t">${t}${out[k] ? ' <small class="muted">· saved</small>' : ''}</span><span class="s" style="white-space:normal">${s}</span></span><span class="end">${busy === k ? '<span class="typing">Working…</span>' : ic('chev', 16)}</span></button>`
    )
    .join('')}</div>
  <div class="gbtns"><button class="btn btn-secondary" data-act="docask" data-id="${d.id}">${ic('ask', 16)} Ask about it</button>${Object.keys(out).length ? `<button class="btn btn-ghost" data-act="docshare" data-id="${d.id}">Share notes</button>` : ''}<button class="btn btn-ghost" data-act="notes">All documents</button></div>
  <div id="docout">${busy ? '' : ''}</div>`,
    true
  );
}
const DOC_SYS = `You turn a student's own course document into study material for a first-year University of Waterloo course. Use ONLY the document text given. Each page is marked like [p. 12]: cite the page for every fact as (p. 12). If something you add is general knowledge that is not in the document, mark it "(general knowledge, not from the document)". Never invent a page number or claim the document says something it does not. Write math in plain text with Unicode symbols (≤, ≡, √, ², ∫), not LaTeX. Be accurate before being thorough.`;
const DOC_ASK = {
  notes:
    'Write structured revision notes for this document: short sections by topic (use "## " for section titles), with the definitions, results, methods and worked ideas a student must know. Cite pages.',
  concepts:
    'List: (1) key definitions, (2) theorems or laws with their exact conditions, (3) important derivations, step by step, (4) common mistakes students make with this material, (5) what looks most examinable and why (for example: emphasised, boxed, repeated, or worked in examples). Use "## " headings for the five parts. Cite pages.',
  formulas:
    'Make a formula sheet: every formula in the document, one per line as "formula: what each symbol means; when to use it (p. N)". Group by topic with "## " headings. Only formulas that appear in the document.',
  cards:
    'Make 12 to 20 flashcards testing the most important ideas, definitions and formulas. Reply with ONLY a JSON array, no other text: [{"front":"question","back":"answer (p. N)"}]. Fronts must be answerable from the document.',
  quiz: 'Write 8 multiple-choice exam-style questions testing understanding, not recall of wording. Each has exactly 4 options and exactly one correct answer, which you must double-check. Reply with ONLY a JSON array: [{"q":"question","options":["A","B","C","D"],"answer":0,"why":"why the answer is right, with page"}]. "answer" is the index of the correct option.',
  links: null
};
async function docTool(id, kind) {
  const force = DOC_FORCE;
  DOC_FORCE = false;
  const d = await docGet(id);
  if (!d) return;
  if (!IN_CLAUDE && !aiCfg()) {
    toast('Connect the AI tutor in Ask first');
    return;
  }
  if (d.out && d.out[kind] && !force) return docShow(d, kind);
  docModal(id, kind);
  const T = await docText(id);
  let ask = DOC_ASK[kind];
  if (kind === 'links') {
    const ns = allNodes(d.course || S.course);
    ask = `Here is the list of topics in the course, as "key: name":\n${ns.map(n => `${n.key}: ${strip(n.name)}`).join('\n')}\n\nWhich of these topics does the document cover substantially? Reply with ONLY a JSON array of keys, most central first, for example ["m135_gcd","m135_eea"]. Use only keys from the list.`;
  }
  let txt = '';
  try {
    txt = await callAI(
      DOC_SYS,
      [
        {
          role: 'user',
          content: `DOCUMENT: ${d.name}${T.cut ? ` (only the first part, up to page ${T.lastPage}, fits; say so if relevant)` : ''}\n\n${T.text}\n\n---\n\nTASK: ${ask}`
        }
      ],
      t => {
        txt = t;
      },
      null
    );
  } catch (e) {
    docModal(id);
    const o = $('#docout');
    if (o)
      o.innerHTML = `<p class="xerr">${esc(e.code === 'no_ai' ? 'Connect the AI tutor in Ask first.' : e.message || 'Something went wrong.')}</p>`;
    return;
  }
  d.out = d.out || {};
  const J = () => {
    const r = docJson(txt);
    if (!r) throw new Error('The AI’s reply wasn’t in the expected format. Try again.');
    return r;
  };
  try {
    if (kind === 'cards') {
      const cards = J()
        .filter(c => c && typeof c.front === 'string' && typeof c.back === 'string' && c.front.trim() && c.back.trim())
        .slice(0, 30)
        .map(c => ({ front: esc(c.front.trim()), back: esc(c.back.trim()) }));
      if (!cards.length) throw new Error('No usable cards came back. Try again.');
      d.out.cards = cards;
      d.out.cardsAt = Date.now();
    } else if (kind === 'quiz') {
      const qs = J()
        .filter(
          q =>
            q &&
            typeof q.q === 'string' &&
            q.q.trim() &&
            Array.isArray(q.options) &&
            q.options.length === 4 &&
            q.options.every(o => typeof o === 'string' && o.trim()) &&
            Number.isInteger(q.answer) &&
            q.answer >= 0 &&
            q.answer < 4 &&
            new Set(q.options.map(o => o.trim().toLowerCase())).size === 4
        )
        .slice(0, 12);
      if (!qs.length) throw new Error('No usable questions came back. Try again.');
      d.out.quiz = qs;
    } else if (kind === 'links') {
      const ks = J().filter(k => typeof k === 'string' && REG[k] && (!d.course || REG[k].course.id === d.course));
      d.topics = [...new Set(ks)].slice(0, 12);
      d.out.links = 1;
    } else d.out[kind] = txt.trim();
    await docPut(d);
  } catch (e) {
    docModal(id);
    const o = $('#docout');
    if (o) o.innerHTML = `<p class="xerr">${esc(e.message)}</p>`;
    return;
  }
  if (kind === 'links') {
    TUT.notes = null;
  }
  docShow(d, kind);
}
let DOC_FORCE = false;
// first JSON array in an AI reply (fenced block first, then each “[” that starts one)
function docJson(t) {
  t = String(t || '');
  const f = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  const tries = f ? [f[1], t] : [t];
  for (const x of tries) {
    let i = -1,
      n = 0;
    while ((i = x.indexOf('[', i + 1)) >= 0 && n++ < 40) {
      if (!/^\[\s*[{"\]]/.test(x.slice(i, i + 40).replace(/^\[\s+/, '['))) continue;
      let j = x.lastIndexOf(']'),
        k = 0;
      while (j > i && k++ < 20) {
        try {
          const v = JSON.parse(x.slice(i, j + 1));
          if (Array.isArray(v)) return v;
        } catch (e) {}
        j = x.lastIndexOf(']', j - 1);
      }
    }
  }
  return null;
}
async function docShow(d, kind) {
  await docModal(d.id);
  const o = $('#docout');
  if (!o) return;
  const out = d.out || {};
  const redo = `<button class="btn btn-ghost btn-sm" data-act="docredo" data-id="${kind}" data-d="${d.id}">Make it again</button>`;
  if (kind === 'cards') {
    o.innerHTML = `<div class="sec"><div class="sec-h"><h2 class="t-sec">${out.cards.length} flashcard${out.cards.length === 1 ? '' : 's'}</h2>${redo}</div><p class="t-sub" style="font-size:13px">They're in your flashcard deck for ${CREG[d.course] ? CREG[d.course].name : 'this course'} and will come up in Flashcards, spaced by the memory model.</p><div class="group">${out.cards
      .slice(0, 6)
      .map(
        c =>
          `<div class="row"><span class="main-t"><span class="t" style="white-space:normal">${c.front}</span><span class="s" style="white-space:normal">${c.back}</span></span></div>`
      )
      .join(
        ''
      )}</div><button class="btn btn-primary btn-block" data-act="fc" data-id="${d.course || S.course}" style="margin-top:10px">Review flashcards now</button></div>`;
  } else if (kind === 'quiz') {
    o.innerHTML = `<div class="sec"><div class="sec-h"><h2 class="t-sec">${out.quiz.length} practice question${out.quiz.length === 1 ? '' : 's'}</h2>${redo}</div><p class="t-sub" style="font-size:13px">Made by the AI from this document. Each one is checked for 4 distinct options and one marked answer, but the AI could still be wrong: tap Flag on any question that looks off.</p><button class="btn btn-primary btn-block" data-act="docplay" data-id="${d.id}">Start the questions</button></div>`;
  } else if (kind === 'links') {
    o.innerHTML =
      d.topics && d.topics.length
        ? `<p class="t-sub" style="margin-top:12px">Linked to ${d.topics.length} topic${d.topics.length === 1 ? '' : 's'} (shown above). Its passages now come up first when you ask about those topics. ${redo}</p>`
        : `<p class="t-sub" style="margin-top:12px">No course topics matched. ${redo}</p>`;
  } else
    o.innerHTML = `<div class="sec"><div class="sec-h"><h2 class="t-sec">${DOC_TOOLS[kind][0]}</h2>${redo}</div><div class="docmd">${docMd(out[kind])}</div></div>`;
  o.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
const docMd = t =>
  md(String(t || ''))
    .replace(/<p>##\s*(.+?)<\/p>/g, '<h3 class="t-sec" style="margin:16px 0 6px">$1</h3>')
    .replace(/\((p\. \d+(?:[–-]\d+)?)\)/g, '<span class="cite">$1</span>');
async function docPlay(id) {
  const d = await docGet(id);
  if (!d || !d.out || !d.out.quiz) return;
  const cid = d.course || S.course;
  const ks = allNodes(cid).map(n => n.key);
  const idx = lessonIndex();
  const qs = d.out.quiz.map(q => {
    let k = (d.topics || []).find(x => REG[x]);
    const hit = search(idx, q.q + ' ' + q.options.join(' '), 3).find(
      h => h.k && REG[h.k] && REG[h.k].course.id === cid
    );
    if (hit) k = hit.k;
    if (!k) k = recommended(cid);
    const keys = ['A', 'B', 'C', 'D'];
    return {
      nk: k,
      prompt: esc(q.q),
      options: q.options.map((o, i) => ({ key: keys[i], html: esc(o) })),
      answer: keys[q.answer],
      steps: [esc(q.why || '')],
      hint: '',
      gtag: `From ${d.name} (AI-made)`,
      aiq: 1
    };
  });
  DOCQ.qs = qs;
  closeModal(true);
  S.course = cid;
  startRound('docq', id);
}
// flashcards from documents join the course deck
const _fcDeck = fcDeck;
fcDeck = function (cid) {
  const base = _fcDeck(cid);
  for (const d of DOC_CACHE.filter(x => x.course === cid && x.out && x.out.cards))
    d.out.cards.forEach((c, i) =>
      base.push({
        id: `d:${d.id}:${i}`,
        k: (d.topics || []).find(k => REG[k]) || recommended(cid),
        front: c.front,
        back: c.back,
        src: esc(d.name)
      })
    );
  return base;
};
let DOC_CACHE = [];
async function docCacheLoad() {
  try {
    DOC_CACHE = await idbAll('docs');
  } catch (e) {
    DOC_CACHE = [];
  }
}
async function docShare(id) {
  const d = await docGet(id);
  if (!d || !d.out) return;
  const o = d.out;
  let t = `# ${d.name}\n\n`;
  for (const k of ['notes', 'concepts', 'formulas']) if (o[k]) t += `## ${DOC_TOOLS[k][0]}\n\n${o[k]}\n\n`;
  if (o.cards) t += `## Flashcards\n\n${o.cards.map(c => `- ${strip(c.front)} → ${strip(c.back)}`).join('\n')}\n`;
  t += `\n_Made with Margin from ${d.name}. AI-written: check against the original._\n`;
  dlFile(d.name.replace(/\.[^.]+$/, '') + ' (Margin notes).md', t, 'text/markdown');
}
async function docAsk(id) {
  const d = await docGet(id);
  closeModal(true);
  TUT.ctx = null;
  TUT.msgs = [];
  go('ask');
  const box = askEl('#askin');
  if (box) {
    box.value = `About ${d.name}: `;
    box.focus();
  }
}

// ---------- Lecture recording: live transcription into a note ----------
const REC = { on: false, text: '', r: null };
function recModal() {
  modal(`<div class="box-h"><span class="mark">${ic('mic', 18)}</span><div><div class="t-label">Course library</div><h2 class="t-title">Record a lecture</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
 <p style="margin:0;color:var(--ink-2);line-height:1.5">Margin writes down what it hears, live, using your device's speech recognition. Keep the screen on and the phone near the speaker. Audio isn't saved, only the transcript, which then works like any other document: ask about it, make notes, flashcards and questions from it.</p>
 <div class="rec-box" id="rectext" aria-live="polite">${esc(REC.text) || '<span class="muted">The transcript will appear here.</span>'}</div>
 <div class="gbtns"><button class="btn btn-${REC.on ? 'secondary' : 'primary'}" data-act="recgo">${REC.on ? 'Pause' : 'Start'}</button>${REC.text ? `<button class="btn btn-primary" data-act="recsave">Save to library</button><button class="btn btn-ghost" data-act="recclear">Discard</button>` : ''}</div>
 <p class="t-sub" style="font-size:12px">Accuracy depends on your browser. Maths read aloud comes out as words, so check formulas against the slides.</p>`);
}
function recToggle() {
  if (REC.on) {
    REC.on = false;
    try {
      REC.r && REC.r.stop();
    } catch (e) {}
    recModal();
    return;
  }
  if (!SR) return toast('Speech recognition isn’t supported here');
  const r = new SR();
  REC.r = r;
  r.lang = 'en-CA';
  r.continuous = true;
  r.interimResults = true;
  REC.on = true;
  let base = REC.text;
  r.onresult = e => {
    let fin = '',
      tmp = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const x = e.results[i];
      if (x.isFinal) fin += x[0].transcript + ' ';
      else tmp += x[0].transcript;
    }
    if (fin) {
      base = (base + ' ' + fin).replace(/\s+/g, ' ');
      REC.text = base;
    }
    const b = $('#rectext');
    if (b) b.textContent = base + (tmp ? ' ' + tmp : '');
  };
  r.onerror = e => {
    if (e.error === 'no-speech' || e.error === 'aborted') return;
    REC.on = false;
    toast(
      e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? 'Allow microphone access to record'
        : 'Recording stopped: ' +
            (e.error === 'network'
              ? 'speech recognition needs a connection'
              : e.error === 'audio-capture'
                ? 'no microphone found'
                : 'speech recognition failed')
    );
    recModal();
  };
  r.onend = () => {
    if (REC.on) {
      try {
        r.start();
      } catch (e) {
        REC.on = false;
        recModal();
      }
    }
  };
  try {
    r.start();
  } catch (e) {
    REC.on = false;
  }
  recModal();
}
async function recSave() {
  if (!REC.text.trim()) return;
  REC.on = false;
  try {
    REC.r && REC.r.stop();
  } catch (e) {}
  const p = docPrefs();
  const d = await idb();
  const id = Date.now().toString(36);
  const name = `Lecture ${new Date().toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })} (${CREG[p.c].name})`;
  let n = 0;
  const tx = d.transaction(['docs', 'chunks'], 'readwrite');
  const cs = tx.objectStore('chunks');
  for (const c of chunkText(REC.text)) {
    cs.add({ doc: id, docName: name, page: 0, text: c });
    n++;
  }
  tx.objectStore('docs').put({
    id,
    name,
    pages: 1,
    chunks: n,
    added: dayStr(),
    course: p.c,
    type: 'Lecture recording'
  });
  await new Promise(r => (tx.oncomplete = r));
  REC.text = '';
  TUT.notes = null;
  docCacheLoad();
  docModal(id);
}
