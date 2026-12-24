// ================= SHELL / ROUTER =================
const VIEW = { name: 'today', main: true };
const NAV = [
  ['today', 'Today', 'today'],
  ['courses', 'Courses', 'courses'],
  ['ask', 'Ask', 'ask'],
  ['stats', 'Statistics', 'stats'],
  ['library', 'Library', 'library']
];
function shell() {
  const L = lvlInfo(S.xp),
    stk = liveStreak(),
    due = allNodes(S.course).filter(n => isDue(n.key)).length;
  $('#side').innerHTML =
    `<div class="brand">${BRAND}<span>Margin</span></div>${NAV.map(([id, label, icon]) => `<button class="nav" data-act="nav" data-id="${id}" ${VIEW.name === id ? 'aria-current="page"' : ''}>${ic(icon)}<span>${label}</span>${id === 'courses' && due ? `<span class="cnt num">${due}</span>` : ''}</button>`).join('')}
   <button class="nav" data-act="settings">${ic('settings')}<span>Settings</span></button>
   <div class="foot"><button class="meter" data-act="level" style="flex-direction:column;align-items:stretch;gap:6px"><span style="display:flex;justify-content:space-between"><span>Level <b class="num">${L.n}</b></span><span class="muted num">${L.into}/${L.need}</span></span><span class="bar gold"><i style="width:${(L.into / L.need) * 100}%"></i></span></button>
   <div class="meter">${ic('flame', 16)}<span><b class="num">${stk}</b> day streak</span><span style="margin-left:auto;display:flex;align-items:center;gap:5px">${ic('gem', 15)}<b class="num">${S.gems}</b></span></div></div>`;
  $('#tabbar').innerHTML = NAV.map(
    ([id, label, icon]) =>
      `<button class="tab" data-act="nav" data-id="${id}" ${VIEW.name === id ? 'aria-current="page"' : ''}>${ic(icon, 22)}<span>${label === 'Statistics' ? 'Stats' : label}</span></button>`
  ).join('');
}
function go(name) {
  if (name !== 'courses' && CREG[S.course] && !allNodes(S.course).length) {
    const r = myCourses().find(c => allNodes(c.id).length);
    // Only empty courses so far (a program with no built-in ones): start where they get built
    if (r) S.course = r.id;
    else if (name === 'today' || name === 'stats') name = 'courses';
  }
  if (!CREG[S.course]) S.course = myCourseIds().find(id => CREG[id]) || 'm135';
  clearInterval(MOCKT);
  LSN = null;
  VIEW.name = name;
  VIEW.main = true;
  RD = null;
  stopSprint();
  hideSheet();
  closeModal(true);
  document.body.classList.remove('focus');
  applyAppearance();
  shell();
  const h = { today: viewToday, courses: viewCourses, ask: viewAsk, stats: viewStats, library: viewLibrary }[name]();
  $('#app').innerHTML = fixM(`<div class="page${name === 'ask' ? ' askpage' : ''}">${h}</div>`);
  scrollTo(0, 0);
  after();
  // innerHTML replaces the page, so move keyboard and screen-reader focus to the new heading
  // instead of leaving it on a detached nav button.
  const label = (NAV.find(n => n[0] === name) || [])[1];
  if (label) document.title = `${label} · Margin`;
  const h1 = $('#app h1');
  if (h1 && document.activeElement && document.activeElement !== document.body && !$('#app').contains(document.activeElement)) {
    h1.tabIndex = -1;
    h1.focus({ preventScroll: true });
  }
  if (name === 'ask') {
    showRoute();
    renderMsgs();
  }
  if (QUEUE.length) setTimeout(flushQueue, 350);
}
function focusView(html) {
  VIEW.main = false;
  document.body.classList.add('focus');
  hideSheet();
  closeModal(true);
  $('#app').innerHTML = fixM(html);
  scrollTo(0, 0);
}
function after() {
  const tr = $('#heat');
  if (tr) tr.scrollLeft = tr.scrollWidth;
}
const greet = () => {
  const h = new Date().getHours();
  return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};
const fmtDate = d => d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
const fmtMin = ms => {
  const m = Math.round(ms / 60000);
  if (ms > 0 && m < 1) return '&lt;1 min';
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
};
