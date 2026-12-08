// ================= COURSES =================
function courseTabs(C, act = 'course') {
  return `<div class="seg ctabs" role="group" aria-label="Course">${myCourses()
    .map(c => `<button data-act="${act}" data-id="${c.id}" aria-pressed="${c.id === C.id}">${esc(c.name)}</button>`)
    .join(
      ''
    )}${act === 'course' ? `<button data-act="ccmanage" class="ctab-add" aria-label="Add or remove courses">${ic('plus', 16)}</button>` : ''}</div>`;
}
function viewCourses() {
  const C = CREG[S.course],
    ns = allNodes(C.id);
  if (!ns.length)
    return `${courseTabs(C)}<div class="course-h"><div><h1 class="t-title">${esc(C.full || C.name)}</h1><p class="t-sub">${esc(C.name)}. No topics yet.</p></div></div>${ccBanner(C.id)}`;
  const started = ns.filter(n => S.srs[n.key] && S.srs[n.key].h.length).length;
  const avg = Math.round(ns.reduce((a, n) => a + mastery(n.key), 0) / ns.length);
  const rec = recommended(C.id),
    recW = REG[rec].world.key;
  let o = `${courseTabs(C)}
   <div class="course-h"><div><h1 class="t-title">${C.full}</h1><p class="t-sub">${C.name}. ${started} of ${ns.length} topics started.</p></div><div style="text-align:right"><div class="t-big num">${avg}<span style="font-size:18px;color:var(--muted)">%</span></div><div class="t-label">mastery</div></div></div>${ccBanner(C.id)}`;
  o += `<div class="seg cview" role="group" aria-label="View" style="margin-top:12px"><button data-act="cview" data-id="path" aria-pressed="${S.cview !== 'map' && S.cview !== 'star'}">Path</button><button data-act="cview" data-id="map" aria-pressed="${S.cview === 'map'}">Knowledge map</button><button data-act="cview" data-id="star" aria-pressed="${S.cview === 'star'}">Star map</button></div>`;
  if (S.cview === 'map') {
    o += mapHtml(C.id);
    return o;
  }
  if (S.cview === 'star') {
    o += `<div id="smbox">${smHtml(C.id)}</div>`;
    setTimeout(smBind, 30);
    return o;
  }
  o += `<div class="searchbar">${ic('search', 17)}<input id="tsearch" type="search" placeholder="Search all topics" aria-label="Search all topics" value="${esc(SQ)}" autocomplete="off"></div><div id="srch"></div><div class="chapters">`;
  for (const w of C.worlds) {
    const open = S.open[w.key] ?? (w.key === recW || w.i === 0);
    const got = w.nodes.filter(n => S.stars[n.key]).length;
    const bu = worldStarred(w),
      bw = S.bosses[w.key] || 0;
    o += `<section class="chapter"><button class="chapter-h" data-act="world" data-id="${w.key}" aria-expanded="${open}"><span class="n">${esc(w.chap.replace(/^Ch |^Module |^§/, '') || w.i + 1)}</span><span class="t">${esc(w.title)}</span><span class="p num">${got}/${w.nodes.length}</span>${ic('down', 16)}</button>`;
    if (open) {
      o += `<div class="group">`;
      for (const n of w.nodes) {
        const s = S.stars[n.key] || 0,
          m = mastery(n.key),
          sr = S.srs[n.key];
        const sub =
          !sr || !sr.h.length
            ? S.lessonSeen[n.key]
              ? 'Not practised yet'
              : 'New'
            : isDue(n.key)
              ? '<span class="due-t">Due for review</span>'
              : `Review in ${sr.due - today()} day${sr.due - today() === 1 ? '' : 's'}`;
        o += `<button class="row" data-act="node" data-id="${n.key}">${markEl(n.key)}<span class="main-t"><span class="t">${esc(n.name).replace(/&lt;(\/?)(sub|sup)&gt;/g, '<$1$2>')}</span><span class="s">${sub}${n.key === rec ? ' · <span style="color:var(--ink)">Up next</span>' : ''}</span></span><span class="end"><span class="pips" aria-label="${s} of 3">${[0, 1, 2].map(i => `<i class="${i < s ? 'on' : ''}"></i>`).join('')}</span><span class="mastery"><span class="pct num" style="display:block">${m}%</span><span class="bar course"><i style="width:${m}%"></i></span></span></span></button>`;
      }
      o += `<button class="row" data-act="start" data-type="wprac" data-id="${w.key}"><span class="mark">${ic('bolt', 18)}</span><span class="main-t"><span class="t">Practise this chapter</span><span class="s">Mixed questions from all ${w.nodes.length} topic${w.nodes.length === 1 ? '' : 's'}</span></span><span class="end">${ic('chev', 16)}</span></button>`;
      o += `<button class="row" data-act="sheetv" data-id="${w.key}"><span class="mark">${ic('book', 17)}</span><span class="main-t"><span class="t">Review sheet</span><span class="s">Key facts and traps for all ${w.nodes.length} topics on one page</span></span><span class="end">${ic('chev', 16)}</span></button>`;
      o += `<button class="row" data-act="wboss" data-id="${w.key}"><span class="mark">${ic('trophy', 18)}</span><span class="main-t"><span class="t">Chapter test</span><span class="s">${(() => {
        const m = w.nodes.filter(n => mastery(n.key) >= 80).length;
        return `Test out of topics you know. ${m} of ${w.nodes.length} mastered`;
      })()}${bw ? `. Passed ${bw === 1 ? 'once' : bw + ' times'}.` : '.'}</span></span><span class="end">${bw ? `<span class="badge gold">${ic('check', 13, 2)} Passed</span>` : ''}${ic('chev', 16)}</span></button></div>`;
    }
    o += `</section>`;
  }
  o += toolsHtml(C);
  o += wpEntry(C);
  const fu = finalUnlocked(C),
    fw = S.finals[C.id] || 0;
  o += `<section class="chapter"><div class="group"><button class="row" data-act="final" ${fu ? '' : 'aria-disabled="true"'}><span class="mark">${fu ? ic('trophy', 18) : ic('lock', 17)}</span><span class="main-t"><span class="t">${C.name} course exam</span><span class="s">${fu ? `12 questions from the whole course, 2 mistakes allowed${fw ? `. Passed ${fw === 1 ? 'once' : fw + ' times'}.` : ''}` : 'Pass three chapter tests to unlock'}</span></span><span class="end">${ic('chev', 16)}</span></button></div></section>`;
  o += '</div>';
  return o;
}
function openNode(k) {
  const n = REG[k],
    C = n.course,
    s = S.stars[k] || 0,
    m = mastery(k),
    sr = S.srs[k];
  const next =
    !sr || !sr.h.length
      ? 'Not started'
      : sr.due <= today()
        ? 'Due for review now'
        : `Next review in ${sr.due - today()} day${sr.due - today() === 1 ? '' : 's'}`;
  modal(`<div class="box-h">${markEl(k)}<div><div class="t-label">${C.name}, ${esc(n.world.title)}</div><h2 class="t-title">${n.name}</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
   <div class="field" style="padding-top:4px"><div><div class="lbl">Mastery</div><div class="help">${next}</div></div><div style="width:120px;text-align:right"><span class="num" style="font-weight:600">${m}%</span><div class="bar course" style="margin-top:6px"><i style="width:${m}%"></i></div></div></div>
   <div class="field"><div><div class="lbl">Best round</div><div class="help">One pip at 60%, two at 80%, three for a perfect round</div></div><span class="pips lg">${[0, 1, 2].map(i => `<i class="${i < s ? 'on' : ''}"></i>`).join('')}</span></div>
   <div class="stack"><button class="btn btn-primary btn-lg btn-block" data-act="practise" data-id="${k}">Practise (6 questions)</button><button class="btn btn-secondary btn-block" data-act="${S.lessonSeen[k] ? 'lesson' : 'start'}" data-id="${k}">${ic('book', 17)} ${S.lessonSeen[k] ? 'Read the lesson' : 'Read the lesson first, then practise'}</button>${n.custom ? `<button class="btn btn-ghost btn-block" data-act="ccmore" data-id="${k}">Write more questions for this topic</button><p class="help" style="margin:0;text-align:center">${n._t && n._t._ai ? 'Drafted by the tutor from the course name.' : 'Made from your materials.'} Every answer was checked twice.</p>` : ''}</div>`);
}

