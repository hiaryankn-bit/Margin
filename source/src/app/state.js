// ================= STATE =================
const LS = 'studyrush_v2',
  LS1 = 'modrush_q8_v1';
const DEF = () => ({
  v: 4,
  xp: 0,
  gems: 0,
  streak: 0,
  bestStreak: 0,
  lastDay: null,
  freezes: 0,
  inv: { fifty: 2, shield: 1, skip: 2 },
  stars: {},
  srs: {},
  bosses: {},
  finals: {},
  blitz: {},
  ach: {},
  mistakes: [],
  stats: {
    ans: 0,
    cor: 0,
    bestCombo: 0,
    crits: 0,
    hardCor: 0,
    fixed: 0,
    bossWins: 0,
    rounds: 0,
    perfects: 0,
    reviews: 0,
    lessons: 0,
    chests: 0
  },
  daily: null,
  hist: {},
  hard: false,
  muted: false,
  focus: false,
  course: 'm135',
  open: {},
  lessonSeen: {},
  updatedAt: 0,
  migrated: false,
  own: { graphite: 1, paper: 1 },
  ink: 'graphite',
  appearance: 'paper',
  name: '',
  goal: 60,
  passLv: 1,
  pendingChests: [],
  v4seen: false,
  lastBackup: 0,
  graded: [],
  remindAt: '19:00',
  exams: [],
  flags: [],
  seenVer: ''
});
// Progress can arrive from a file or another device: saved questions are HTML, so strip anything that could run code
function safeHtml(h) {
  if (typeof h !== 'string') return '';
  if (!/[<&]/.test(h)) return h;
  try {
    const t = document.createElement('template');
    t.innerHTML = h;
    t.content
      .querySelectorAll(
        'script,iframe,object,embed,link,meta,style,base,form,input,button,textarea,select,foreignObject,animate,set,use'
      )
      .forEach(e => e.remove());
    t.content.querySelectorAll('*').forEach(e => {
      for (const a of [...e.attributes]) {
        const n = a.name.toLowerCase(),
          v = a.value.replace(/[\s\u0000-\u001f]/g, '').toLowerCase();
        if (
          n.startsWith('on') ||
          ((n === 'href' || n === 'src' || n.endsWith(':href') || n === 'action' || n === 'formaction') &&
            (v.startsWith('javascript:') ||
              (v.startsWith('data:') && !v.startsWith('data:image/png') && !v.startsWith('data:image/jpeg'))))
        )
          e.removeAttribute(a.name);
      }
    });
    return t.innerHTML;
  } catch (e) {
    return esc(h);
  }
}
function cleanDeep(x, d = 0) {
  if (typeof x === 'string') return safeHtml(x);
  if (d > 4 || !x || typeof x !== 'object') return x;
  if (Array.isArray(x)) return x.map(v => cleanDeep(v, d + 1));
  const o = {};
  for (const k of Object.keys(x)) o[k] = k === 'nk' ? x[k] : cleanDeep(x[k], d + 1);
  return o;
}
function cleanMistake(m) {
  return cleanDeep(m);
}
const qUsable = q =>
  !!(
    q &&
    typeof q === 'object' &&
    q.nk &&
    REG[q.nk] &&
    typeof q.prompt === 'string' &&
    q.answer != null &&
    ((Array.isArray(q.options) && q.options.length >= 2) || q.num)
  );
function merge(s) {
  const d = DEF();
  if (!s || typeof s !== 'object') return d;
  try {
    ccRegisterAll(s);
  } catch (e) {}
  if (!s.labsAdded && Array.isArray(s.myCourses)) {
    s.myCourses = s.myCourses.concat(['chlab', 'phlab'].filter(x => !s.myCourses.includes(x)));
    s.labsAdded = 1;
  }
  const o = { ...d, ...s };
  for (const k of ['stats', 'inv']) o[k] = { ...d[k], ...(s[k] || {}) };
  for (const k of ['stars', 'srs', 'bosses', 'finals', 'blitz', 'ach', 'open', 'lessonSeen', 'own', 'hist'])
    o[k] = { ...(d[k] || {}), ...(s[k] || {}) };
  o.mistakes = Array.isArray(s.mistakes)
    ? s.mistakes.filter(m => m && typeof m === 'object' && REG[m.nk] && qUsable(m)).map(cleanMistake)
    : [];
  o.exams = Array.isArray(s.exams)
    ? s.exams.filter(e => e && typeof e === 'object' && Array.isArray(e.worlds) && typeof e.date === 'string')
    : [];
  if (typeof o.name !== 'string') o.name = '';
  o.pendingChests = Array.isArray(s.pendingChests) ? s.pendingChests : [];
  if (!CREG[o.course]) o.course = 'm135';
  if (!APPEAR.find(a => a.id === o.appearance)) o.appearance = 'paper';
  if (!INKS.find(a => a.id === o.ink)) o.ink = 'graphite';
  o.own.graphite = 1;
  o.own.paper = 1;
  delete o.ach._welcomed2;
  o.bestStreak = Math.max(o.bestStreak || 0, o.streak || 0);
  return o;
}
function migrate(old) {
  const s = DEF();
  if (!old) return s;
  s.xp = old.xp || 0;
  s.gems = old.gems || 0;
  s.streak = old.streak || 0;
  s.lastDay = old.lastDay || null;
  s.freezes = old.freezes || 0;
  s.muted = !!old.muted;
  s.hard = !!old.hard;
  s.migrated = true;
  for (const k in old.stats || {}) if (k in s.stats) s.stats[k] = old.stats[k];
  for (const id in old.stars || {}) if (REG['m135_' + id]) s.stars['m135_' + id] = old.stars[id];
  for (const id in old.ach || {}) if (ACH.find(a => a.id === id)) s.ach[id] = old.ach[id];
  s.mistakes = (old.mistakes || []).map(m => ({ ...m, nk: 'm135_' + m.node })).filter(m => REG[m.nk]);
  return s;
}
let S = (() => {
  try {
    const v2 = JSON.parse(localStorage.getItem(LS));
    if (v2) return merge(v2);
    const v1 = JSON.parse(localStorage.getItem(LS1));
    if (v1) return merge(migrate(v1));
  } catch (e) {}
  return DEF();
})();
let cloudReady = false;
// Saves made while Margin is still connecting to sync (on launch) don't count as new progress, so they can't beat the other device
function persistProgress() {
  let failed = false;
  try {
    localStorage.setItem(LS, JSON.stringify(S));
  } catch (e) {
    failed = true;
  }
  if (typeof document === 'undefined' || !document.body || !document.getElementById) return;
  const warning = document.getElementById('save-warning');
  if (!failed) {
    if (warning) warning.remove();
    return;
  }
  if (warning) return;
  const bar = document.createElement('div');
  bar.id = 'save-warning';
  bar.setAttribute('role', 'alert');
  bar.style.cssText = 'position:fixed;top:env(safe-area-inset-top,0px);left:0;right:0;z-index:99999;background:#762824;color:white;padding:12px;text-align:center';
  bar.textContent = 'Progress isn’t saved on this device. Keep this tab open. Free up space or export your progress. ';
  const retry = document.createElement('button');
  retry.textContent = 'Retry save';
  retry.style.cssText = 'background:white;color:#762824;padding:6px 12px;border-radius:8px';
  retry.onclick = persistProgress;
  bar.append(retry);
  document.body.append(bar);
}
function save() {
  if (cloudReady) S.updatedAt = Date.now();
  persistProgress();
  scheduleCloud();
}
let dbRef = null,
  saving = false,
  pend = false,
  saveT = null,
  cloudSeen = 0,
  cloudErr = '';
const CLK = LS + '_cloudAt';
let cloudAt = (() => {
  try {
    return +localStorage.getItem(CLK) || 0;
  } catch (e) {
    return 0;
  }
})();
function setCloudAt(t) {
  cloudAt = t || 0;
  try {
    localStorage.setItem(CLK, String(cloudAt));
  } catch (e) {}
}
function scheduleCloud() {
  if (typeof sbActive === 'function' && sbActive()) return sbSchedule();
  if (!dbRef) return;
  clearTimeout(saveT);
  saveT = setTimeout(flushCloud, 1500);
}
// Adopt the other device's progress when it is newer than ours
function cloudAdopt(st, quiet) {
  S = merge(st);
  applyAppearance();
  persistProgress();
  setCloudAt(S.updatedAt);
  if (VIEW.main) go(VIEW.name);
  if (!quiet) toast('Synced from your other device', 'check');
}
async function flushCloud() {
  if (!dbRef) return;
  if (saving) {
    pend = true;
    return;
  }
  saving = true;
  try {
    // never overwrite progress another device saved after we last synced: check first
    const snap = await dbRef.get();
    const c = snap.exists ? snap.data() : null;
    const rAt = (c && c.state && c.state.updatedAt) || 0;
    if (rAt > cloudAt && rAt > (S.updatedAt || 0)) {
      cloudAdopt(c.state);
    } else {
      await dbRef.set({ state: JSON.parse(JSON.stringify(S)) });
      setCloudAt(S.updatedAt);
    }
    cloudSeen = Date.now();
    cloudErr = '';
  } catch (e) {
    cloudErr = (e && e.code) || 'offline';
    if (e && ['invalid_argument', 'revoked', 'quota_exceeded'].includes(e.code)) dbRef = null;
  }
  saving = false;
  if (pend) {
    pend = false;
    flushCloud();
  }
}
async function cloudPull() {
  if (!dbRef || saving || document.hidden || RD || (typeof LN !== 'undefined' && LN)) return;
  try {
    const snap = await dbRef.get();
    const c = snap.exists ? snap.data() : null;
    cloudSeen = Date.now();
    cloudErr = '';
    if (c && c.state) {
      const rAt = c.state.updatedAt || 0;
      if (rAt > cloudAt && rAt > (S.updatedAt || 0)) cloudAdopt(c.state);
      else if (rAt > cloudAt && (S.updatedAt || 0) > cloudAt) flushCloud();
    }
  } catch (e) {
    cloudErr = (e && e.code) || 'offline';
  }
}
function syncHelp() {
  if (typeof sbActive === 'function' && sbActive()) return sbHelp();
  if (dbRef)
    return cloudErr
      ? 'Signed in with Claude. Couldn’t reach sync just now; it will retry'
      : `Signed in with Claude. Progress syncs between your devices${cloudSeen ? ' · last synced ' + new Date(cloudSeen).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''}`;
  return window.claude && window.claude.use
    ? 'Connecting to your Claude account…'
    : 'This copy saves to this device only. Open Margin in the Claude app or claude.ai on each device, signed in to the same account, and progress syncs automatically. Bring this device’s progress over with Save progress to a file';
}
async function initCloud() {
  if (typeof sbActive === 'function' && sbActive()) {
    cloudReady = true;
    sbStart();
    return;
  }
  try {
    await initCloud0();
  } finally {
    cloudReady = true;
  }
}
async function initCloud0() {
  for (let i = 0; i < 50 && !(window.claude && window.claude.use); i++) await new Promise(r => setTimeout(r, 100));
  try {
    if (!(window.claude && window.claude.use)) return;
    const user = await window.claude.use('user'),
      db = await window.claude.use('db');
    if (!user || !db) return;
    const id = await user.id();
    if (!id) return;
    const ref = db.doc('data/users/' + id + '/rush2');
    const snap = await ref.get();
    dbRef = ref;
    cloudSeen = Date.now();
    const c = snap.exists ? snap.data() : null;
    if (c && c.state) {
      const rAt = c.state.updatedAt || 0,
        lAt = S.updatedAt || 0;
      // first sync on this device: its own saves on launch make it look newer, so compare progress instead of times
      const take = !cloudAt ? (c.state.xp || 0) >= (S.xp || 0) : rAt > cloudAt && (lAt <= cloudAt || rAt > lAt);
      if (take) {
        cloudAdopt(c.state, true);
        if (!cloudAt || lAt > cloudAt) toast('Your progress from your other device is here', 'check');
        startCloudWatch();
        return;
      }
    }
    if (!c && !S.migrated && S.xp === 0) {
      const o = await db.doc('data/users/' + id + '/progress').get();
      if (o.exists && o.data() && o.data().state) {
        S = merge(migrate(o.data().state));
        persistProgress();
        if (VIEW.main) go(VIEW.name);
        toast('Your earlier progress was carried over');
      }
    }
    scheduleCloud();
    startCloudWatch();
  } catch (e) {
    cloudErr = (e && e.code) || 'offline';
  }
}
// Pick up the other device's changes when Margin comes back to the front, and every minute while open
function startCloudWatch() {
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) cloudPull();
    else if (dbRef) {
      clearTimeout(saveT);
      flushCloud();
    }
  });
  window.addEventListener('focus', cloudPull);
  setInterval(cloudPull, 60e3);
}

