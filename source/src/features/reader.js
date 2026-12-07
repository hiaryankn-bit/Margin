// =====================================================================
// PDF reader: read lecture slides, notes and textbook chapters inside Margin.
// Pages render with pdf.js (canvas plus a selectable text layer). Select text to
// highlight it, have the tutor explain it, ask about it, or make a flashcard.
// PDFs stay on this device (IndexedDB). Your place and highlights sync with progress.
// =====================================================================
const RDR = {
  lib: null,
  pdf: null,
  id: null,
  meta: null,
  scale: 1,
  fit: true,
  dims: [],
  pages: [],
  obs: null,
  texts: {},
  strs: {},
  cur: 1,
  sel: null,
  panel: null,
  chat: [],
  busy: false,
  ctl: null,
  mem: {},
  quiet: false,
  find: { q: '', hits: [], i: -1 },
  byDoc: {}
};
let RDB = null;
const rd$$ = s => [...document.querySelectorAll(s)];

// ---------- storage ----------
function rdDb() {
  if (!RDB)
    RDB = new Promise((res, rej) => {
      try {
        const r = indexedDB.open('margin_pdfs', 1);
        r.onupgradeneeded = () => {
          const d = r.result;
          d.createObjectStore('meta', { keyPath: 'id' });
          d.createObjectStore('data', { keyPath: 'id' });
        };
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) {
        rej(e);
      }
    }).catch(e => {
      RDB = null;
      throw e;
    });
  return RDB;
}
async function rdList() {
  const mem = Object.values(RDR.mem).map(x => x.meta);
  try {
    const d = await rdDb();
    const all = await new Promise((res, rej) => {
      const q = d.transaction('meta').objectStore('meta').getAll();
      q.onsuccess = () => res(q.result || []);
      q.onerror = () => rej(q.error);
    });
    return all.concat(mem.filter(m => !all.some(a => a.id === m.id)));
  } catch (e) {
    return mem;
  }
}
async function rdGetData(id) {
  if (RDR.mem[id] && RDR.mem[id].data) return RDR.mem[id].data;
  const d = await rdDb();
  return new Promise((res, rej) => {
    const q = d.transaction('data').objectStore('data').get(id);
    q.onsuccess = () => res(q.result && q.result.buf);
    q.onerror = () => rej(q.error);
  });
}
async function rdSave(meta, buf) {
  try {
    const d = await rdDb();
    await new Promise((res, rej) => {
      const tx = d.transaction(['meta', 'data'], 'readwrite');
      tx.objectStore('meta').put(meta);
      if (buf) tx.objectStore('data').put({ id: meta.id, buf });
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
      tx.onabort = () => rej(tx.error || new Error('Storage is full'));
    });
    RDR.byDoc[meta.docId] = meta.id;
    return true;
  } catch (e) {
    RDR.mem[meta.id] = { meta, data: buf || (RDR.mem[meta.id] && RDR.mem[meta.id].data) };
    if (meta.docId) RDR.byDoc[meta.docId] = meta.id;
    return false;
  }
}
async function rdDel(id) {
  delete RDR.mem[id];
  if (S.reader) delete S.reader[id];
  save();
  try {
    const d = await rdDb();
    await new Promise((res, rej) => {
      const tx = d.transaction(['meta', 'data'], 'readwrite');
      tx.objectStore('meta').delete(id);
      tx.objectStore('data').delete(id);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  } catch (e) {}
  for (const k in RDR.byDoc) if (RDR.byDoc[k] === id) delete RDR.byDoc[k];
}
async function rdIndex() {
  for (const m of await rdList()) if (m.docId) RDR.byDoc[m.docId] = m.id;
}
function rdState(id) {
  S.reader = S.reader && typeof S.reader === 'object' ? S.reader : {};
  const r = S.reader[id];
  if (r && typeof r === 'object') {
    if (!Array.isArray(r.hl)) r.hl = [];
    return r;
  }
  return (S.reader[id] = { page: 1, hl: [] });
}
// pdf.js ships next to the page, but some copies (an installed app, a saved file) can't load it from there.
// Try, in order: next to the page, the same files as an in-memory module, the published web app, then a CDN.
const PDFJS_V = '4.10.38';
const PDFJS_SRC = [
  () => new URL('lib/', document.baseURI || location.href).href,
  () => 'blob',
  () => 'https://hiaryankn-bit.github.io/Margin/lib/',
  () => `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_V}/`
];
const inTime = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timed out')), ms))]);
async function rdLib() {
  if (RDR.lib) return RDR.lib;
  if (RDR.libP) return RDR.libP;
  RDR.libP = rdLibLoad().finally(() => (RDR.libP = null));
  return RDR.libP;
}
async function rdLibLoad() {
  const why = [];
  for (const src of PDFJS_SRC) {
    try {
      let base = src(),
        lib;
      if (base === 'blob') {
        base = new URL('lib/', document.baseURI || location.href).href;
        const get = async f => {
          const r = await fetch(base + f);
          if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`);
          return URL.createObjectURL(new Blob([await r.text()], { type: 'text/javascript' }));
        };
        lib = await inTime(import(await inTime(get('pdf.min.mjs'), 8000)), 8000);
        lib.GlobalWorkerOptions.workerSrc = await inTime(get('pdf.worker.min.mjs'), 8000);
      } else {
        lib = await inTime(import(base + 'pdf.min.mjs'), 8000);
        lib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs';
      }
      if (typeof lib.getDocument !== 'function') throw new Error('not pdf.js');
      RDR.lib = lib;
      return lib;
    } catch (e) {
      why.push(String((e && e.message) || e).slice(0, 120));
    }
  }
  const err = new Error(why[0] || 'pdf.js unavailable');
  err.why = why;
  throw err;
}
const isPdf = f => /\.pdf$/i.test(f.name) || f.type === 'application/pdf';

// ---------- library ----------
async function readerModal() {
  const list = (await rdList()).sort((a, b) => (b.opened || b.added || '').localeCompare(a.opened || a.added || ''));
  modal(`<div class="box-h"><span class="mark">${ic('file', 18)}</span><div><div class="t-label">Reader</div><h2 class="t-title">Read a PDF</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
  <p class="help" style="margin:0 0 12px">Read lecture slides, notes and textbook chapters here. Select text to highlight it, have the tutor explain it, or make a flashcard. PDFs stay on this device. Your place and highlights sync.</p>
  ${
    list.length
      ? `<div class="group">${list
          .map(m => {
            const r = rdState(m.id);
            return `<div class="row"><button class="main-t rowbtn" data-act="rdopen" data-id="${esc(m.id)}"><span class="t">${esc(m.name)}</span><span class="s">${CREG[m.course] ? CREG[m.course].name + ' · ' : ''}${m.pages} page${m.pages === 1 ? '' : 's'}${r.page > 1 ? ` · on page ${r.page}` : ''}${r.hl.length ? ` · ${r.hl.length} highlight${r.hl.length === 1 ? '' : 's'}` : ''}</span></button><button class="icon-btn" data-act="rddel" data-id="${esc(m.id)}" aria-label="Remove ${esc(m.name)}">${ic('x', 16)}</button></div>`;
          })
          .join('')}</div>`
      : ''
  }
  <label class="btn btn-primary btn-block filebtn" style="margin-top:12px">Open a PDF<input type="file" id="rdfile" accept=".pdf,application/pdf" multiple></label>
  <p class="help" id="rdstat" role="status" style="margin:10px 0 0"></p>`);
}

async function rdAdd(files) {
  const st = () => $('#rdstat');
  const say = t => {
    const e = st();
    if (e) e.textContent = t;
  };
  let last = null;
  for (const f of files) {
    if (!isPdf(f)) {
      say(`${f.name} isn’t a PDF.`);
      continue;
    }
    try {
      say(`Opening ${f.name}…`);
      const buf = await f.arrayBuffer();
      const lib = await rdLib();
      const pdf = await lib.getDocument({ data: buf.slice(0) }).promise;
      const fp = (pdf.fingerprints && pdf.fingerprints[0]) || '';
      const dup = fp && (await rdList()).find(m => m.fp === fp);
      if (dup) {
        pdf.destroy();
        last = dup.id;
        say(`${f.name} is already in your library.`);
        continue;
      }
      const meta = {
        id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: f.name.replace(/\.pdf$/i, ''),
        pages: pdf.numPages,
        size: f.size,
        added: dayStr(),
        fp,
        course: docPrefs().c,
        docId: null
      };
      pdf.destroy();
      const kept = await rdSave(meta, buf);
      last = meta.id;
      // index the text in Notes too, so the tutor and the study tools can use this PDF
      say(`Indexing ${f.name} for the tutor…`);
      await rdIndexNotes(meta, f);
      say(kept ? '' : 'This copy of Margin can’t keep PDFs, so this one is gone when you close Margin.');
      if (!kept) toast('This PDF is only kept until you close Margin');
    } catch (e) {
      say(
        `Couldn’t open ${f.name}. ${e && e.name === 'PasswordException' ? 'It’s password protected.' : e && e.message ? e.message : ''}`
      );
    }
  }
  if (last && files.length === 1) rdOpen(last);
  else if (last) readerModal();
}

async function rdIndexNotes(meta, f) {
  try {
    const before = new Set((await idbAll('docs').catch(() => [])).map(d => d.id));
    RDR.quiet = true;
    try {
      await _importNotes([f]);
    } finally {
      RDR.quiet = false;
    }
    await docTagNew(before);
    TUT.notes = null;
    const nd = (await idbAll('docs').catch(() => [])).find(d => !before.has(d.id));
    if (nd) {
      meta.docId = nd.id;
      await rdSave(meta);
    }
  } catch (e) {
    RDR.quiet = false;
  }
}
// Notes' own importer pops the library open when it finishes; stay quiet while the reader imports
const _rdNotesModal = notesModal;
notesModal = function (keep) {
  if (RDR.quiet) return;
  return _rdNotesModal(keep);
};
// PDFs imported through Notes become readable too
const _rdImport = importNotes;
importNotes = async function (files) {
  const pdfs = [...files].filter(isPdf);
  const before = new Set((await idbAll('docs').catch(() => [])).map(d => d.id));
  await _rdImport(files);
  if (!pdfs.length) return;
  try {
    const docs = (await idbAll('docs').catch(() => [])).filter(d => !before.has(d.id));
    const lib = await rdLib();
    for (const f of pdfs) {
      const d = docs.find(x => x.name === f.name);
      if (!d) continue;
      const buf = await f.arrayBuffer();
      const pdf = await lib.getDocument({ data: buf.slice(0) }).promise;
      const fp = (pdf.fingerprints && pdf.fingerprints[0]) || '';
      const n = pdf.numPages;
      pdf.destroy();
      const dup = fp && (await rdList()).find(m => m.fp === fp);
      if (dup) {
        dup.docId = dup.docId || d.id;
        await rdSave(dup);
        continue;
      }
      await rdSave(
        {
          id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          name: f.name.replace(/\.pdf$/i, ''),
          pages: n,
          size: f.size,
          added: dayStr(),
          fp,
          course: d.course || docPrefs().c,
          docId: d.id
        },
        buf
      );
    }
  } catch (e) {}
};
// A document in Notes that came from a PDF gets a Read button
const _rdDocModal = docModal;
docModal = async function (id, busy) {
  await _rdDocModal(id, busy);
  const pid = RDR.byDoc[id];
  const h = $('#modalBox .box-h');
  if (pid && h && !$('#rdfromdoc')) {
    const b = document.createElement('button');
    b.id = 'rdfromdoc';
    b.className = 'btn btn-secondary btn-block';
    b.dataset.act = 'rdopen';
    b.dataset.id = pid;
    b.innerHTML = `${ic('book', 18)} Read the PDF`;
    h.insertAdjacentElement('afterend', b);
  }
};

// ---------- reader ----------
async function rdOpen(id) {
  const meta = (await rdList()).find(m => m.id === id);
  if (!meta) return toast('That PDF isn’t on this device');
  let buf;
  try {
    buf = await rdGetData(id);
  } catch (e) {}
  if (!buf) return toast('That PDF isn’t on this device. Open it again from your files');
  let lib;
  try {
    lib = await rdLib();
  } catch (e) {
    return toast('The PDF reader couldn’t load here');
  }
  if (RDR.pdf) rdClose(true);
  closeModal(true);
  let pdf;
  try {
    pdf = await lib.getDocument({ data: buf.slice(0) }).promise;
  } catch (e) {
    return toast('Couldn’t open that PDF');
  }
  const st = rdState(id);
  meta.opened = new Date().toISOString();
  rdSave(meta);
  Object.assign(RDR, {
    pdf,
    id,
    meta,
    texts: {},
    strs: {},
    dims: [],
    pages: [],
    cur: Math.min(Math.max(1, st.page || 1), pdf.numPages),
    sel: null,
    chat: [],
    find: { q: '', hits: [], i: -1 },
    fit: st.zoom == null,
    scale: st.zoom || 1
  });
  const p1 = await pdf.getPage(1);
  const v = p1.getViewport({ scale: 1 });
  RDR.base = { w: v.width, h: v.height };
  const N = pdf.numPages,
    el = document.createElement('div');
  el.id = 'reader';
  el.className = 'rd';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', `Reading ${meta.name}`);
  el.innerHTML = `<div class="rd-top">
   <button class="icon-btn" data-act="rdclose" aria-label="Close the reader">${ic('back', 20)}</button>
   <div class="rd-title"><b>${esc(meta.name)}</b><span id="rdpg" aria-live="polite"></span></div>
   <div class="rd-tools">
    <span class="rd-nav"><button class="icon-btn" data-act="rdgo" data-d="-1" aria-label="Previous page">${ic('back', 18)}</button><input id="rdpin" class="rd-pin" inputmode="numeric" aria-label="Page number" value="${RDR.cur}"><span class="rd-of">/ ${N}</span><button class="icon-btn rd-flip" data-act="rdgo" data-d="1" aria-label="Next page">${ic('back', 18)}</button></span>
    <span class="rd-zoom"><button class="icon-btn" data-act="rdzoom" data-z="-1" aria-label="Zoom out">−</button><button class="btn btn-ghost btn-sm" data-act="rdzoom" data-z="0" id="rdfitb">Fit</button><button class="icon-btn" data-act="rdzoom" data-z="1" aria-label="Zoom in">+</button></span>
    <button class="icon-btn" data-act="rdfind" aria-label="Search this PDF">${ic('search', 18)}</button>
    <button class="btn btn-ghost btn-sm" data-act="rdpanel" data-p="notes" aria-pressed="false">Highlights</button>
    <button class="btn btn-ghost btn-sm" data-act="rdpanel" data-p="ask" aria-pressed="false">${ic('ask', 16)} Ask</button>
    <button class="btn btn-ghost btn-sm" data-act="rdstudy">Study tools</button>
   </div></div>
  <form class="rd-findbar" id="rdfindbar" hidden><input id="rdq" class="textin" type="search" placeholder="Search this PDF" aria-label="Search this PDF" autocomplete="off"><span id="rdqn" class="rd-qn" role="status"></span><button type="button" class="icon-btn" data-act="rdfindgo" data-d="-1" aria-label="Previous match">${ic('down', 16)}</button><button type="submit" class="icon-btn rd-flipv" aria-label="Next match">${ic('down', 16)}</button><button type="button" class="icon-btn" data-act="rdfind" aria-label="Close search">${ic('x', 16)}</button></form>
  <div class="rd-body"><div class="rd-scroll" id="rdscroll" tabindex="-1"><div class="rd-pages" id="rdpages">${Array.from({ length: N }, (_, i) => `<div class="rd-page" data-p="${i + 1}" aria-label="Page ${i + 1}"><span class="rd-pnum">${i + 1}</span></div>`).join('')}</div></div><aside class="rd-side" id="rdside" hidden></aside></div>
  <div class="rd-sel" id="rdsel" hidden role="toolbar" aria-label="Selected text"><button data-act="rdhl">Highlight</button><button data-act="rdexplain">Explain</button><button data-act="rdcard">Flashcard</button><button data-act="rdasksel">Ask</button></div>`;
  document.body.appendChild(el);
  document.body.classList.add('rd-open');
  RDR.pages = [...el.querySelectorAll('.rd-page')];
  const sc = $('#rdscroll');
  RDR.obs = new IntersectionObserver(
    es => {
      for (const e of es) {
        const i = +e.target.dataset.p;
        if (e.isIntersecting) rdRender(i);
        else if (Math.abs(i - RDR.cur) > 4 && e.target.dataset.r) {
          e.target.dataset.r = '';
          e.target.querySelectorAll('canvas,.textLayer').forEach(x => x.remove());
        }
      }
    },
    { root: sc, rootMargin: '900px 0px' }
  );
  RDR.pages.forEach(p => RDR.obs.observe(p));
  rdLayout();
  rdGo(RDR.cur, true);
  sc.addEventListener('scroll', rdOnScroll, { passive: true });
  setTimeout(() => sc.focus({ preventScroll: true }), 50);
}

function rdFitScale() {
  const sc = $('#rdscroll');
  const w = Math.max(200, (sc ? sc.clientWidth : innerWidth) - (innerWidth < 640 ? 16 : 48));
  return Math.max(0.4, Math.min(3, w / RDR.base.w));
}
function rdLayout() {
  if (!RDR.pdf) return;
  if (RDR.fit) RDR.scale = rdFitScale();
  const fb = $('#rdfitb');
  if (fb) fb.setAttribute('aria-pressed', RDR.fit ? 'true' : 'false');
  RDR.pages.forEach((p, i) => {
    const d = RDR.dims[i + 1] || RDR.base;
    p.style.width = Math.floor(d.w * RDR.scale) + 'px';
    p.style.height = Math.floor(d.h * RDR.scale) + 'px';
    p.style.setProperty('--scale-factor', RDR.scale);
    if (p.dataset.r && p.dataset.r !== String(RDR.scale)) {
      p.dataset.r = '';
      p.querySelectorAll('canvas,.textLayer').forEach(x => x.remove());
    }
  });
  for (let i = Math.max(1, RDR.cur - 1); i <= Math.min(RDR.pages.length, RDR.cur + 2); i++) rdRender(i);
}
async function rdText(i, page) {
  if (RDR.texts[i]) return RDR.texts[i];
  page = page || (await RDR.pdf.getPage(i));
  const tc = await page.getTextContent();
  RDR.texts[i] = tc;
  RDR.strs[i] = tc.items.map(t => t.str + (t.hasEOL ? '\n' : ' ')).join('');
  return tc;
}
async function rdRender(i) {
  const el = RDR.pages[i - 1];
  if (!el || !RDR.pdf) return;
  const sc = String(RDR.scale);
  if (el.dataset.r === sc) return;
  el.dataset.r = sc;
  const pdf = RDR.pdf;
  try {
    const page = await pdf.getPage(i);
    if (!RDR.dims[i]) {
      const v1 = page.getViewport({ scale: 1 });
      RDR.dims[i] = { w: v1.width, h: v1.height };
    }
    const vp = page.getViewport({ scale: RDR.scale });
    el.style.width = Math.floor(vp.width) + 'px';
    el.style.height = Math.floor(vp.height) + 'px';
    el.style.setProperty('--scale-factor', RDR.scale);
    const dpr = Math.min(2.5, window.devicePixelRatio || 1),
      c = document.createElement('canvas');
    c.width = Math.floor(vp.width * dpr);
    c.height = Math.floor(vp.height * dpr);
    c.style.width = Math.floor(vp.width) + 'px';
    c.style.height = Math.floor(vp.height) + 'px';
    await page.render({
      canvasContext: c.getContext('2d'),
      viewport: vp,
      transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null
    }).promise;
    if (RDR.pdf !== pdf || el.dataset.r !== sc) return;
    const tl = document.createElement('div');
    tl.className = 'textLayer';
    el.querySelectorAll('canvas,.textLayer').forEach(x => x.remove());
    el.append(c, tl);
    const tc = await rdText(i, page);
    if (RDR.pdf !== pdf || el.dataset.r !== sc) return;
    await new RDR.lib.TextLayer({ textContentSource: tc, container: tl, viewport: vp }).render();
    rdMarkAll(i);
  } catch (e) {
    if (el.dataset.r === sc) el.dataset.r = '';
  }
}

let rdScrollT = 0;
function rdOnScroll() {
  if (rdScrollT) return;
  rdScrollT = requestAnimationFrame(() => {
    rdScrollT = 0;
    const sc = $('#rdscroll');
    if (!sc) return;
    const mid = sc.scrollTop + sc.clientHeight * 0.35;
    let cur = 1;
    for (const p of RDR.pages) {
      if (p.offsetTop <= mid) cur = +p.dataset.p;
      else break;
    }
    if (cur !== RDR.cur) {
      RDR.cur = cur;
      rdShowPage();
      const st = rdState(RDR.id);
      st.page = cur;
      clearTimeout(RDR.saveT);
      RDR.saveT = setTimeout(save, 1500);
    }
    rdHideSel();
  });
}
function rdShowPage() {
  const pg = $('#rdpg'),
    pin = $('#rdpin');
  if (pg) pg.textContent = `Page ${RDR.cur} of ${RDR.pages.length}`;
  if (pin && document.activeElement !== pin) pin.value = RDR.cur;
}
function rdGo(n, instant) {
  if (!RDR.pdf) return;
  n = Math.max(1, Math.min(RDR.pages.length, Math.round(+n) || 1));
  RDR.cur = n;
  const p = RDR.pages[n - 1],
    sc = $('#rdscroll');
  if (p && sc)
    sc.scrollTo({
      top: p.offsetTop - 8,
      behavior: instant || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  rdShowPage();
  rdRender(n);
  const st = rdState(RDR.id);
  st.page = n;
  save();
}
function rdZoom(z) {
  if (!RDR.pdf) return;
  const keep = RDR.cur;
  if (z === 0) RDR.fit = true;
  else {
    RDR.fit = false;
    RDR.scale = Math.max(0.4, Math.min(4, RDR.scale * (z > 0 ? 1.2 : 1 / 1.2)));
  }
  rdState(RDR.id).zoom = RDR.fit ? null : RDR.scale;
  save();
  rdLayout();
  rdGo(keep, true);
}
function rdClose(quietly) {
  if (!RDR.pdf && !$('#reader')) return;
  if (RDR.ctl)
    try {
      RDR.ctl.abort();
    } catch (e) {}
  if (RDR.obs) RDR.obs.disconnect();
  try {
    RDR.pdf && RDR.pdf.destroy();
  } catch (e) {}
  RDR.pdf = null;
  RDR.obs = null;
  const el = $('#reader');
  if (el) el.remove();
  document.body.classList.remove('rd-open');
  save();
  if (!quietly && VIEW.main) go(VIEW.name);
}

// ---------- selection ----------
function rdSelInfo() {
  const s = window.getSelection();
  if (!s || s.isCollapsed || !s.rangeCount) return null;
  const r = s.getRangeAt(0);
  const n = r.commonAncestorContainer;
  const el = n.nodeType === 1 ? n : n.parentElement;
  const pg = el && el.closest && el.closest('.rd-page');
  if (!pg && !(el && el.closest && el.closest('#rdpages'))) return null;
  const t = s.toString().replace(/\s+/g, ' ').trim();
  if (t.length < 2) return null;
  const a = ((s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement)) || el).closest(
    '.rd-page'
  );
  return { text: t.slice(0, 3000), p: +((pg || a) && (pg || a).dataset.p) || RDR.cur, rect: r.getBoundingClientRect() };
}
function rdHideSel() {
  const b = $('#rdsel');
  if (b) b.hidden = true;
}
document.addEventListener('selectionchange', () => {
  if (!RDR.pdf) return;
  clearTimeout(RDR.selT);
  RDR.selT = setTimeout(() => {
    const inf = rdSelInfo();
    const b = $('#rdsel');
    if (!b) return;
    if (!inf) {
      b.hidden = true;
      return;
    }
    RDR.sel = inf;
    b.hidden = false;
    const bw = b.offsetWidth || 300,
      bh = b.offsetHeight || 40,
      below = inf.rect.bottom + 10 + bh < innerHeight - 8 && 'ontouchstart' in window;
    let y = below ? inf.rect.bottom + 10 : inf.rect.top - bh - 10;
    if (y < 64) y = inf.rect.bottom + 10;
    b.style.left = Math.max(8, Math.min(innerWidth - bw - 8, inf.rect.left + inf.rect.width / 2 - bw / 2)) + 'px';
    b.style.top = Math.max(64, Math.min(innerHeight - bh - 8, y)) + 'px';
  }, 180);
});

// ---------- highlights ----------
// Text layer spans hold the page text in pieces; match a highlight against them ignoring whitespace
function rdSpans(i) {
  const el = RDR.pages[i - 1];
  const tl = el && el.querySelector('.textLayer');
  if (!tl) return null;
  const sp = [...tl.querySelectorAll('span')].filter(
    s => !s.classList.contains('markedContent') && s.childElementCount === 0
  );
  let hay = '';
  const map = [];
  sp.forEach((s, k) => {
    for (const ch of s.textContent.toLowerCase()) {
      if (/\s/.test(ch)) continue;
      hay += ch;
      map.push(k);
    }
  });
  return { sp, hay, map };
}
function rdMark(i, needle, cls, all) {
  const S2 = rdSpans(i);
  if (!S2) return 0;
  const n = needle.toLowerCase().replace(/\s+/g, '');
  if (n.length < 2) return 0;
  let from = 0,
    count = 0,
    first = null;
  for (;;) {
    const at = S2.hay.indexOf(n, from);
    if (at < 0) break;
    const a = S2.map[at],
      b = S2.map[at + n.length - 1];
    for (let k = a; k <= b; k++) {
      S2.sp[k].classList.add(cls);
      if (!first) first = S2.sp[k];
    }
    count++;
    if (!all) break;
    from = at + n.length;
  }
  return first || count;
}
function rdMarkAll(i) {
  const st = rdState(RDR.id);
  for (const h of st.hl) if (h.p === i) rdMark(i, h.t, 'rd-hl');
  if (RDR.find.q) rdMark(i, RDR.find.q, 'rd-found', true);
}
function rdHighlight() {
  const s = RDR.sel;
  if (!s) return;
  const st = rdState(RDR.id);
  if (!st.hl.some(h => h.p === s.p && h.t === s.text)) {
    st.hl.push({ p: s.p, t: s.text.slice(0, 1500), at: Date.now() });
    save();
  }
  rdMark(s.p, s.text, 'rd-hl');
  try {
    getSelection().removeAllRanges();
  } catch (e) {}
  rdHideSel();
  toast('Highlighted', 'check');
  if (RDR.panel === 'notes') rdPanel('notes', true);
}
function rdHlDel(idx) {
  const st = rdState(RDR.id);
  const h = st.hl[idx];
  if (!h) return;
  st.hl.splice(idx, 1);
  save();
  const S2 = rdSpans(h.p);
  if (S2) S2.sp.forEach(s => s.classList.remove('rd-hl'));
  rdMarkAll(h.p);
  rdPanel('notes', true);
}

// ---------- search ----------
function rdFindToggle() {
  const f = $('#rdfindbar');
  if (!f) return;
  f.hidden = !f.hidden;
  if (!f.hidden) {
    const q = $('#rdq');
    q.focus();
    q.select();
  } else {
    RDR.find = { q: '', hits: [], i: -1 };
    rd$$('#rdpages .rd-found').forEach(s => s.classList.remove('rd-found', 'rd-cur'));
  }
}
async function rdFind(dir) {
  const q = ($('#rdq') || {}).value || '';
  const qn = q.trim().toLowerCase();
  const out = $('#rdqn');
  if (!qn) {
    if (out) out.textContent = '';
    return;
  }
  if (qn !== RDR.find.q) {
    RDR.find = { q: qn, hits: [], i: -1 };
    rd$$('#rdpages .rd-found').forEach(s => s.classList.remove('rd-found', 'rd-cur'));
    if (out) out.textContent = 'Searching…';
    const pdf = RDR.pdf;
    const needle = qn.replace(/\s+/g, '');
    for (let i = 1; i <= RDR.pages.length; i++) {
      await rdText(i);
      if (RDR.pdf !== pdf || RDR.find.q !== qn) return;
      const hay = RDR.strs[i].toLowerCase().replace(/\s+/g, '');
      let from = 0;
      for (;;) {
        const at = hay.indexOf(needle, from);
        if (at < 0) break;
        RDR.find.hits.push({ p: i, n: at });
        from = at + needle.length;
      }
    }
    for (let i = 1; i <= RDR.pages.length; i++) if (RDR.pages[i - 1].dataset.r) rdMark(i, qn, 'rd-found', true);
  }
  const H = RDR.find.hits;
  if (!H.length) {
    if (out) out.textContent = 'No matches';
    return;
  }
  if (RDR.find.i < 0) {
    const k = H.findIndex(h => h.p >= RDR.cur);
    RDR.find.i = k < 0 ? 0 : k;
  } else RDR.find.i = (RDR.find.i + dir + H.length) % H.length;
  const h = H[RDR.find.i];
  if (out) out.textContent = `${RDR.find.i + 1} of ${H.length}`;
  rdGo(h.p);
  setTimeout(() => {
    rd$$('#rdpages .rd-cur').forEach(s => s.classList.remove('rd-cur'));
    const sp = rdSpans(h.p);
    if (!sp) return;
    const n = qn.replace(/\s+/g, '');
    let at = -1,
      c = 0,
      from = 0;
    const nth = H.slice(0, RDR.find.i).filter(x => x.p === h.p).length;
    for (;;) {
      at = sp.hay.indexOf(n, from);
      if (at < 0 || c === nth) break;
      c++;
      from = at + n.length;
    }
    if (at < 0) return;
    for (let k = sp.map[at]; k <= sp.map[at + n.length - 1]; k++) sp.sp[k].classList.add('rd-cur');
    const first = sp.sp[sp.map[at]];
    const sc = $('#rdscroll');
    if (first && sc) {
      const r = first.getBoundingClientRect(),
        sr = sc.getBoundingClientRect();
      if (r.top < sr.top + 40 || r.bottom > sr.bottom - 40) sc.scrollBy({ top: r.top - sr.top - sc.clientHeight / 3 });
    }
  }, 450);
}

// ---------- side panel: highlights and Ask ----------
function rdPanel(which, refresh) {
  const side = $('#rdside');
  if (!side) return;
  if (!refresh && RDR.panel === which) {
    RDR.panel = null;
    side.hidden = true;
  } else {
    RDR.panel = which;
    side.hidden = false;
  }
  rd$$('#reader [data-act="rdpanel"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === RDR.panel)));
  if (!refresh && RDR.fit && innerWidth > 760) {
    const k = RDR.cur;
    rdLayout();
    rdGo(k, true);
  }
  if (side.hidden) return;
  if (which === 'notes') {
    const st = rdState(RDR.id);
    const hl = st.hl.map((h, i) => ({ ...h, i })).sort((a, b) => a.p - b.p || a.at - b.at);
    side.innerHTML = `<div class="rd-side-h"><h3>Highlights</h3><button class="icon-btn" data-act="rdpanel" data-p="notes" aria-label="Close">${ic('x', 16)}</button></div>
   ${
     hl.length
       ? `<div class="rd-hls">${hl.map(h => `<div class="rd-hlitem"><button class="rd-hlgo" data-act="rdhlgo" data-id="${h.p}"><span class="rd-hlp">Page ${h.p}</span><span class="rd-hlt">${esc(h.t.length > 280 ? h.t.slice(0, 280) + '…' : h.t)}</span></button><button class="icon-btn" data-act="rdhldel" data-id="${h.i}" aria-label="Remove highlight">${ic('x', 14)}</button></div>`).join('')}</div><button class="btn btn-secondary btn-sm btn-block" data-act="rdhlcopy">Copy all highlights</button>`
       : `<p class="help">Select text on a page, then tap Highlight. Your highlights show up here and sync with your progress.</p>`
   }`;
  } else {
    const ai = IN_CLAUDE || aiCfg();
    side.innerHTML = `<div class="rd-side-h"><h3>Ask about this PDF</h3><button class="icon-btn" data-act="rdpanel" data-p="ask" aria-label="Close">${ic('x', 16)}</button></div>
   ${
     ai
       ? `<div class="rd-chat" id="rdchat" aria-live="polite">${RDR.chat.length ? RDR.chat.map(rdMsgHtml).join('') : `<p class="help">Ask about the page you’re on, or select text first to ask about that. Answers come from this PDF and cite the page.</p>`}</div>
   <form class="rd-ask" id="rdaskform">${RDR.sel ? `<div class="rd-quote" id="rdquote">“${esc(RDR.sel.text.length > 200 ? RDR.sel.text.slice(0, 200) + '…' : RDR.sel.text)}” <span>p. ${RDR.sel.p}</span></div>` : ''}<textarea id="rdaskin" class="textin" rows="2" placeholder="Ask a question" aria-label="Your question"></textarea><button class="btn btn-primary btn-sm" type="submit"${RDR.busy ? ' disabled' : ''}>Ask</button></form>`
       : `<p class="help">The tutor isn’t connected on this device. Add an API key in Ask, or open Margin through your Claude account, to get explanations.</p>`
   }`;
    const c = $('#rdchat');
    if (c) c.scrollTop = c.scrollHeight;
  }
}
function rdMsgHtml(m) {
  return m.role === 'user'
    ? `<div class="msg me">${m.quote ? `<span class="rd-mq">“${esc(m.quote.length > 160 ? m.quote.slice(0, 160) + '…' : m.quote)}”</span>` : ''}${esc(m.show)}</div>`
    : `<div class="msg ai">${m.content ? md(m.content) : m.err ? '' : '<span class="typing">Thinking…</span>'}${m.err ? `<p class="xerr">${esc(m.err)}</p>` : ''}</div>`;
}
function rdPageCtx(p) {
  const parts = [];
  for (const i of [p - 1, p, p + 1])
    if (RDR.strs[i]) parts.push(`[p. ${i}]\n${RDR.strs[i].slice(0, i === p ? 7000 : 2500)}`);
  return parts.join('\n\n');
}
async function rdAsk(q, quote, qp) {
  if (RDR.busy || !RDR.pdf) return;
  q = (q || '').trim();
  if (!q) return;
  const p = qp || RDR.cur;
  RDR.busy = true;
  try {
    for (const i of [p - 1, p, p + 1]) if (i >= 1 && i <= RDR.pages.length) await rdText(i);
  } catch (e) {}
  const user = {
    role: 'user',
    show: q,
    quote,
    content: `DOCUMENT: ${RDR.meta.name}\nPAGE TEXT:\n${rdPageCtx(p)}\n\n${quote ? `SELECTED PASSAGE (p. ${p}):\n"""${quote}"""\n\n` : ''}QUESTION: ${q}`
  };
  const ai = { role: 'assistant', content: '' };
  RDR.chat.push(user, ai);
  rdPanel('ask', true);
  const sys = `You are Margin's tutor, helping a first-year University of Waterloo student (MATH 135, MATH 137, CHEM 120, PHYS 121) read a PDF. Work from the page text and the selected passage given. Cite pages like (p. 12). If the PDF doesn't cover something, say so, then answer from general knowledge and say that's what you're doing. Explain plainly and briefly, use Unicode maths (x², √, ≤, ∑), and give a short worked example when it helps. Never make up what the PDF says.`;
  // earlier turns carry just the question; the newest carries the page text
  const prev = RDR.chat.slice(-9, -1);
  const hist = prev
    .map((m, k) => ({
      role: m.role,
      content:
        m.role === 'user'
          ? k === prev.length - 1
            ? m.content
            : (m.quote ? `About "${m.quote.slice(0, 200)}": ` : '') + m.show
          : m.content || ''
    }))
    .filter(m => m.content);
  while (hist.length && hist[0].role !== 'user') hist.shift();
  RDR.ctl = new AbortController();
  const box = () => $('#rdchat');
  try {
    await callAI(
      sys,
      hist.length ? hist : [{ role: 'user', content: user.content }],
      t => {
        ai.content = t;
        const b = box();
        if (b && b.lastElementChild) {
          b.lastElementChild.outerHTML = rdMsgHtml(ai);
          b.scrollTop = b.scrollHeight;
        }
      },
      RDR.ctl.signal
    );
  } catch (e) {
    ai.err =
      e && e.message === 'no_ai'
        ? 'The tutor isn’t connected on this device.'
        : `Couldn’t get an answer: ${(e && e.message) || e}`;
  }
  RDR.busy = false;
  RDR.ctl = null;
  if (RDR.panel === 'ask') rdPanel('ask', true);
}

// ---------- flashcards from a passage ----------
function rdCardsAll() {
  return Array.isArray(S.rdCards) ? S.rdCards.filter(c => c && typeof c.q === 'string' && typeof c.a === 'string') : [];
}
async function rdCard() {
  const s = RDR.sel;
  if (!s) return;
  const meta = RDR.meta;
  rdHideSel();
  let q = '',
    a = '';
  if (IN_CLAUDE || aiCfg()) {
    toast('Making a flashcard…');
    try {
      const t = await callAI(
        'Turn the passage into ONE flashcard that tests understanding, not wording. Reply with only JSON: {"q":"question","a":"answer in one or two sentences"}. Use Unicode maths.',
        [{ role: 'user', content: `From "${meta.name}", page ${s.p}:\n"""${s.text}"""` }],
        () => {},
        null
      );
      const j = docJson(t);
      if (j && typeof j.q === 'string' && typeof j.a === 'string') {
        q = j.q.trim().slice(0, 400);
        a = j.a.trim().slice(0, 800);
      }
    } catch (e) {}
  }
  if (!q) {
    const w = s.text.split(' ');
    q = `What does ${meta.name}, page ${s.p}, say about “${w.slice(0, 8).join(' ')}${w.length > 8 ? '…' : ''}”?`;
    a = s.text.slice(0, 800);
  }
  S.rdCards = rdCardsAll();
  S.rdCards.push({
    id: 'r' + Date.now().toString(36),
    q,
    a,
    src: `${meta.name}, p. ${s.p}`,
    c: meta.course || S.course,
    at: Date.now()
  });
  save();
  try {
    getSelection().removeAllRanges();
  } catch (e) {}
  toast('Flashcard added to your deck', 'check');
}
const _rdFcDeck = fcDeck;
fcDeck = function (cid) {
  const base = _rdFcDeck(cid);
  for (const c of rdCardsAll().filter(c => c.c === cid))
    base.push({ id: 'rd:' + c.id, k: recommended(cid), front: esc(c.q), back: esc(c.a), src: esc(c.src || 'PDF') });
  return base;
};

// ---------- actions and keys ----------
document.addEventListener('change', e => {
  if (e.target.id === 'rdfile' && e.target.files.length) {
    const fs = [...e.target.files];
    e.target.value = '';
    rdAdd(fs);
  } else if (e.target.id === 'rdpin') rdGo(e.target.value);
});
document.addEventListener('submit', e => {
  if (e.target.id === 'rdfindbar') {
    e.preventDefault();
    rdFind(1);
  } else if (e.target.id === 'rdaskform') {
    e.preventDefault();
    const t = $('#rdaskin');
    const s = RDR.sel;
    rdAsk(t.value, s && s.text, s && s.p);
    RDR.sel = null;
  }
});
document.addEventListener('keydown', e => {
  if (!RDR.pdf || !$('#reader')) return;
  if ($('#modal.show')) return;
  const tag = (e.target.tagName || '').toLowerCase(),
    typing = tag === 'input' || tag === 'textarea';
  if (e.target.id === 'rdpin' && e.key === 'Enter') {
    e.preventDefault();
    rdGo(e.target.value);
    e.target.blur();
    return;
  }
  if (e.target.id === 'rdaskin' && e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    $('#rdaskform').requestSubmit();
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
    e.preventDefault();
    const f = $('#rdfindbar');
    if (f.hidden) rdFindToggle();
    else $('#rdq').focus();
    return;
  }
  if (e.key === 'Escape') {
    e.preventDefault();
    if (!$('#rdsel').hidden) {
      rdHideSel();
      try {
        getSelection().removeAllRanges();
      } catch (x) {}
    } else if (!$('#rdfindbar').hidden) rdFindToggle();
    else if (RDR.panel) rdPanel(RDR.panel);
    else rdClose();
    return;
  }
  if (typing) return;
  if (e.key === 'ArrowRight' || e.key === 'n') {
    e.preventDefault();
    rdGo(RDR.cur + 1);
  } else if (e.key === 'ArrowLeft' || e.key === 'p') {
    e.preventDefault();
    rdGo(RDR.cur - 1);
  } else if (e.key === '+' || e.key === '=') {
    e.preventDefault();
    rdZoom(1);
  } else if (e.key === '-') {
    e.preventDefault();
    rdZoom(-1);
  } else if (e.key === '0') {
    e.preventDefault();
    rdZoom(0);
  }
});
addEventListener('resize', () => {
  if (RDR.pdf && RDR.fit) {
    clearTimeout(RDR.rsT);
    RDR.rsT = setTimeout(() => {
      const k = RDR.cur;
      rdLayout();
      rdGo(k, true);
    }, 150);
  }
});
function rdAct(act, el) {
  switch (act) {
    case 'reader':
      readerModal();
      break;
    case 'rdopen':
      rdOpen(el.dataset.id);
      break;
    case 'rdclose':
      rdClose();
      break;
    case 'rddel':
      rdList().then(l => {
        const m = l.find(x => x.id === el.dataset.id);
        if (!m) return;
        modal(
          `<div class="box-h"><h2 class="t-title">Remove ${esc(m.name)}?</h2></div><p style="margin:0;color:var(--ink-2)">It leaves the reader on this device, along with its highlights. It stays in your notes.</p><div class="stack" style="flex-direction:row;gap:8px"><button class="btn btn-secondary" data-act="reader">Keep it</button><button class="btn btn-primary" data-act="rddelok" data-id="${esc(m.id)}">Remove</button></div>`
        );
      });
      break;
    case 'rddelok':
      rdDel(el.dataset.id).then(readerModal);
      break;
    case 'rdgo':
      rdGo(RDR.cur + +el.dataset.d);
      break;
    case 'rdzoom':
      rdZoom(+el.dataset.z);
      break;
    case 'rdfind':
      rdFindToggle();
      break;
    case 'rdfindgo':
      rdFind(+el.dataset.d);
      break;
    case 'rdpanel':
      rdPanel(el.dataset.p);
      break;
    case 'rdhl':
      rdHighlight();
      break;
    case 'rdhlgo':
      rdGo(+el.dataset.id);
      break;
    case 'rdhldel':
      rdHlDel(+el.dataset.id);
      break;
    case 'rdhlcopy': {
      const st = rdState(RDR.id);
      const t = st.hl
        .slice()
        .sort((a, b) => a.p - b.p)
        .map(h => `p. ${h.p}: ${h.t}`)
        .join('\n\n');
      try {
        navigator.clipboard.writeText(`${RDR.meta.name}\n\n${t}`).then(() => toast('Copied', 'check'));
      } catch (e) {}
      break;
    }
    case 'rdexplain': {
      const s = RDR.sel;
      rdHideSel();
      if (RDR.panel !== 'ask') rdPanel('ask');
      rdAsk(
        'Explain this passage in plain words. What is it saying, why does it matter, and what would a typical exam question on it look like?',
        s && s.text,
        s && s.p
      );
      RDR.sel = null;
      break;
    }
    case 'rdasksel':
      rdHideSel();
      rdPanel('ask', true);
      setTimeout(() => {
        const t = $('#rdaskin');
        t && t.focus();
      }, 30);
      break;
    case 'rdcard':
      rdCard();
      break;
    case 'rdstudy': {
      const m = RDR.meta;
      if (m && m.docId) docModal(m.docId);
      else toast('Study tools need this PDF in your notes. Open it again from Read a PDF');
      break;
    }
    default:
      return false;
  }
  return true;
}
setTimeout(() => {
  rdIndex().catch(() => {});
}, 1500);
