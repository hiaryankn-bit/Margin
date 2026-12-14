// ===== Account sync (Supabase): one account, one source of truth, every device =====
// The database row is authoritative. Each device keeps:
//   S      – its working copy (localStorage, works offline)
//   base   – the exact document it last read from / wrote to the server, with its revision number
// Syncing is a three-way merge (base, this device, server), written back with a compare-and-swap on `rev`,
// so two devices can study offline and both sets of progress survive, and nothing is counted twice.
const SB_URL =
    (() => {
      try {
        return localStorage.getItem('margin_sb_url');
      } catch (e) {}
    })() || 'https://gharbzwcfjzflndbrkqe.supabase.co',
  SB_KEY = 'sb_publishable_Dnu2auo4cx17oYUw6cGcCQ_ZgXZpXoC';
const SBK = 'margin_sb',
  SBB = 'rush2_sbbase';
const SB = {
  sess: null,
  rev: 0,
  base: null,
  busy: false,
  again: false,
  t: null,
  at: 0,
  err: '',
  state: 'off',
  lastBackup: 0,
  started: false
};
try {
  SB.sess = JSON.parse(localStorage.getItem(SBK) || 'null');
} catch (e) {}
try {
  const b = JSON.parse(localStorage.getItem(SBB) || 'null');
  if (b && b.uid && SB.sess && b.uid === SB.sess.uid) {
    SB.rev = b.rev;
    SB.base = b.doc;
    SB.lastBackup = b.lb || 0;
  }
} catch (e) {}
const sbActive = () => !!(SB.sess && SB.sess.uid);
function sbSaveSess() {
  try {
    SB.sess ? localStorage.setItem(SBK, JSON.stringify(SB.sess)) : localStorage.removeItem(SBK);
  } catch (e) {}
}
function sbSaveBase() {
  try {
    localStorage.setItem(
      SBB,
      JSON.stringify({ uid: SB.sess && SB.sess.uid, rev: SB.rev, doc: SB.base, lb: SB.lastBackup })
    );
  } catch (e) {}
}
const sbDevice = () =>
  /iPhone|iPad/.test(navigator.userAgent)
    ? 'iPhone'
    : /Mac/.test(navigator.userAgent)
      ? window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.marginFocus
        ? 'Mac app'
        : 'Mac'
      : 'Web';

// ---------- three-way merge ----------
// Counters add up the changes made on each side; timestamps take the later value; lists are unions by item
// identity with deletions honoured; anything else takes the side that changed most recently.
const SB_ADD = /^(xp|gems|freezes|stats\.[^.]+|inv\.[^.]+|hist\.[^.]+(\.[^.]+)?)$/;
const SB_MAX = /(At|at|Time|time|Day|day|last|Last|seen|Seen|best|Best|due|Due|next|Next|streak)$/;
const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
const sbEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sbKeyOf = it =>
  isObj(it)
    ? it.mid != null ? 'mid:' + it.mid : it.id != null
      ? 'id:' + it.id
      : it.key != null
        ? 'k:' + it.key
        : it.at != null && it.nk
          ? 'a:' + it.nk + '|' + it.at
          : 'j:' + JSON.stringify(it)
    : 'j:' + JSON.stringify(it);
// Scores and assistance flags are ordered pairs. A set union of binary scores
// collapses repeated answers and can attach a hint to the wrong attempt.
function mergeAttempts(out, l, r, path, preferLeft) {
  if (!/^srs\.[^.]+$/.test(path) || !Array.isArray(l.h) || !Array.isArray(r.h)) return out;
  const valid = s => Array.isArray(s.attemptIds) && s.attemptIds.length === s.h.length;
  if (!valid(l) || !valid(r)) {
    const keep = preferLeft ? l : r;
    out.h = keep.h;
    out.m = keep.m || [];
    if (valid(keep)) out.attemptIds = keep.attemptIds;
    else delete out.attemptIds;
    return out;
  }
  const pairs = new Map();
  for (const s of [l, r]) {
    const flags = s.m || [];
    s.attemptIds.forEach((id, i) => pairs.set(id, [s.h[i], flags[i + flags.length - s.h.length] || 0]));
  }
  const time = id => parseInt(id, 10) || 0;
  out.attemptIds = [...pairs.keys()].sort((a, b) => time(a) - time(b) ||
    String(a).localeCompare(String(b), 'en', {numeric:true})).slice(-12);
  out.h = out.attemptIds.map(id => pairs.get(id)[0]);
  out.m = out.attemptIds.map(id => pairs.get(id)[1]);
  return out;
}
function merge3(b, l, r, path, lNewer) {
  if (sbEq(l, r)) return l;
  if (b !== undefined && sbEq(b, l)) return r;
  if (b !== undefined && sbEq(b, r)) return l;
  if (l === undefined) return r; // one side deleted it, the other changed it: keep the data
  if (r === undefined) return l;
  if (typeof l === 'number' && typeof r === 'number') {
    if (SB_ADD.test(path))
      return (
        (typeof b === 'number' ? b : Math.min(l, r)) +
        (l - (typeof b === 'number' ? b : Math.min(l, r))) +
        (r - (typeof b === 'number' ? b : Math.min(l, r)))
      );
    if (SB_MAX.test(path)) return Math.max(l, r);
    return lNewer ? l : r;
  }
  if (Array.isArray(l) && Array.isArray(r)) {
    const bk = new Set((Array.isArray(b) ? b : []).map(sbKeyOf)),
      lk = new Map(l.map(x => [sbKeyOf(x), x])),
      rk = new Map(r.map(x => [sbKeyOf(x), x]));
    const out = [];
    const seen = new Set();
    for (const [k, x] of lk) {
      if (bk.has(k) && !rk.has(k)) continue;
      out.push(rk.has(k) && !sbEq(x, rk.get(k)) ? (lNewer ? x : rk.get(k)) : x);
      seen.add(k);
    }
    for (const [k, x] of rk) {
      if (seen.has(k)) continue;
      if (bk.has(k) && !lk.has(k)) continue;
      out.push(x);
    }
    return out;
  }
  if (isObj(l) && isObj(r)) {
    const o = {};
    const bo = isObj(b) ? b : undefined;
    for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) {
      const v = merge3(bo ? bo[k] : undefined, l[k], r[k], path ? path + '.' + k : k, lNewer);
      if (v !== undefined) o[k] = v;
    }
    return mergeAttempts(o, l, r, path, lNewer);
  }
  return lNewer ? l : r;
}
function sbMerge(base, local, remote) {
  const lNewer = (local.updatedAt || 0) >= (remote.updatedAt || 0);
  const m = merge3(base === null ? undefined : base, local, remote, '', lNewer);
  // no common base (first link of a device that already had progress): don't add, take the larger counter
  m.updatedAt = Math.max(local.updatedAt || 0, remote.updatedAt || 0);
  return m;
}
function merge3NoBase(l, r) {
  return mergeMax(l, r, '');
}
function mergeMax(l, r, path) {
  if (sbEq(l, r)) return l;
  if (l === undefined) return r;
  if (r === undefined) return l;
  if (typeof l === 'number' && typeof r === 'number') return Math.max(l, r);
  if (Array.isArray(l) && Array.isArray(r)) return merge3([], l, r, path, true);
  if (isObj(l) && isObj(r)) {
    const o = {};
    for (const k of new Set([...Object.keys(l), ...Object.keys(r)]))
      o[k] = mergeMax(l[k], r[k], path ? path + '.' + k : k);
    return mergeAttempts(o, l, r, path, true);
  }
  return l && r && typeof l === typeof r ? l : (l ?? r);
}

// ---------- HTTP ----------
async function sbFetch(path, opt = {}, retry = true) {
  const h = { apikey: SB_KEY, 'Content-Type': 'application/json', ...(opt.headers || {}) };
  if (SB.sess && SB.sess.at && !opt.noAuth) h.Authorization = 'Bearer ' + SB.sess.at;
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const tm = ctl ? setTimeout(() => ctl.abort(), 15000) : null;
  let res;
  try {
    res = await fetch(SB_URL + path, { ...opt, headers: h, signal: ctl && ctl.signal });
  } finally {
    tm && clearTimeout(tm);
  }
  if (res.status === 401 && retry && SB.sess && SB.sess.rt && !opt.noAuth) {
    if (await sbRefresh()) return sbFetch(path, opt, false);
  }
  let body = null;
  const txt = await res.text();
  try {
    body = txt ? JSON.parse(txt) : null;
  } catch (e) {
    body = txt;
  }
  if (!res.ok) {
    const e = new Error(
      (body && (body.msg || body.message || body.error_description || body.error)) || 'HTTP ' + res.status
    );
    e.status = res.status;
    e.body = body;
    throw e;
  }
  return body;
}
function sbTakeSession(j) {
  if (!j || !j.access_token) return false;
  SB.sess = {
    at: j.access_token,
    rt: j.refresh_token,
    exp: Date.now() + (j.expires_in || 3600) * 1000,
    uid: j.user && j.user.id,
    email: j.user && j.user.email
  };
  sbSaveSess();
  return true;
}
async function sbRefresh() {
  try {
    const j = await sbFetch(
      '/auth/v1/token?grant_type=refresh_token',
      { method: 'POST', body: JSON.stringify({ refresh_token: SB.sess.rt }), noAuth: true },
      false
    );
    return sbTakeSession(j);
  } catch (e) {
    if (e.status === 400 || e.status === 401) {
      SB.err = 'Your sign-in expired. Sign in again under Settings.';
      SB.state = 'signedout';
    }
    return false;
  }
}
async function sbEnsureFresh() {
  if (SB.sess && SB.sess.exp && Date.now() > SB.sess.exp - 60e3) await sbRefresh();
}

// ---------- account ----------
async function sbSignUp(email, pw) {
  const j = await sbFetch('/auth/v1/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password: pw }),
    noAuth: true
  });
  if (j && j.access_token) {
    sbTakeSession(j);
    return 'in';
  }
  return 'confirm';
}
async function sbSignIn(email, pw) {
  const j = await sbFetch('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email, password: pw }),
    noAuth: true
  });
  if (!sbTakeSession(j)) throw new Error('Sign-in failed');
  SB.rev = 0;
  SB.base = null;
  sbSaveBase();
  return true;
}
async function sbSignOut() {
  try {
    await sbFetch('/auth/v1/logout', { method: 'POST' });
  } catch (e) {}
  SB.sess = null;
  SB.rev = 0;
  SB.base = null;
  SB.state = 'off';
  sbSaveSess();
  try {
    localStorage.removeItem(SBB);
  } catch (e) {}
}

// ---------- sync ----------
const sbDoc = () => JSON.parse(JSON.stringify(S));
async function sbGet() {
  const rows = await sbFetch(`/rest/v1/progress?select=doc,rev,updated_at,device&user_id=eq.${SB.sess.uid}`);
  return (rows && rows[0]) || null;
}
async function sbWrite(doc, expectRev) {
  if (!expectRev) {
    const rows = await sbFetch('/rest/v1/progress', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        user_id: SB.sess.uid,
        doc,
        rev: 1,
        device: sbDevice(),
        updated_at: new Date().toISOString()
      })
    });
    return rows && rows[0];
  }
  const rows = await sbFetch(`/rest/v1/progress?user_id=eq.${SB.sess.uid}&rev=eq.${expectRev}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ doc, rev: expectRev + 1, device: sbDevice(), updated_at: new Date().toISOString() })
  });
  return (rows && rows[0]) || null;
} // null = someone else wrote first
function sbAdoptLocal(doc) {
  S = merge(doc);
  persistProgress();
  if (typeof applyAppearance === 'function') applyAppearance();
  if (VIEW && VIEW.main) go(VIEW.name);
}
async function sbSync(why) {
  if (!sbActive()) return;
  if (SB.busy) {
    SB.again = true;
    return;
  }
  SB.busy = true;
  SB.state = 'syncing';
  sbBadge();
  try {
    await sbEnsureFresh();
    for (let attempt = 0; ; attempt++) {
      if (attempt === 5) throw new Error('Sync is busy. Your changes are still on this device. Retry sync.');
      const row = await sbGet();
      const local = sbDoc();
      if (!row) {
        // first device on this account: upload
        const w = await sbWrite(local, 0).catch(e => {
          if (e.status === 409) return null;
          throw e;
        });
        if (!w) continue;
        SB.rev = w.rev;
        SB.base = local;
        break;
      }
      if (SB.rev && row.rev === SB.rev) {
        // nobody else changed it
        if (sbEq(local, SB.base)) break;
        const w = await sbWrite(local, row.rev);
        if (!w) continue;
        SB.rev = w.rev;
        SB.base = local;
        break;
      }
      // the server moved on (or first link of this device): merge
      let merged;
      if (!SB.rev) {
        const empty = !(local.xp > 0) && !Object.keys(local.srs || {}).length && !(local.mistakes || []).length;
        if (empty) merged = row.doc;
        else if (!(row.doc && (row.doc.xp > 0 || Object.keys(row.doc.srs || {}).length))) merged = local;
        else {
          const ch = await sbAskCombine(local, row.doc);
          merged = ch === 'server' ? row.doc : ch === 'local' ? local : merge3NoBase(local, row.doc);
          merged.updatedAt = Math.max(local.updatedAt || 0, row.doc.updatedAt || 0);
        }
      } else merged = sbMerge(SB.base, local, row.doc);
      // Never apply a speculative merge. A rejected write must retry from
      // the original local state, or remote increments will be added twice.
      if (!sbEq(local, sbDoc())) continue;
      const changedHere = !sbEq(merged, row.doc);
      const accepted = changedHere ? await sbWrite(merged, row.rev) : row;
      if (!accepted) continue;
      SB.rev = accepted.rev;
      SB.base = merged;
      const current = sbDoc();
      const editedDuringWrite = !sbEq(current, local);
      const next = editedDuringWrite ? sbMerge(local, current, merged) : merged;
      if (!sbEq(current, next)) sbAdoptLocal(next);
      if (editedDuringWrite) SB.again = true;
      if (why !== 'quiet' && !sbEq(row.doc, local) && row.device && row.device !== sbDevice())
        toast('Synced with your ' + row.device, 'check');
      break;
    }
    sbSaveBase();
    SB.at = Date.now();
    SB.err = '';
    SB.state = 'ok';
    if (Date.now() - SB.lastBackup > 20 * 3600e3) {
      try {
        await sbFetch('/rest/v1/backups', {
          method: 'POST',
          body: JSON.stringify({ user_id: SB.sess.uid, doc: sbDoc(), device: sbDevice() })
        });
        SB.lastBackup = Date.now();
        sbSaveBase();
      } catch (e) {}
    }
  } catch (e) {
    SB.err =
      e && e.status === 401
        ? 'Your sign-in expired. Sign in again under Settings.'
        : (e && e.name === 'AbortError') || !navigator.onLine || e instanceof TypeError
          ? 'offline'
          : (e && e.message) || 'error';
    SB.state = SB.err === 'offline' ? 'offline' : 'error';
    try {
      logErr && logErr('sync', String((e && e.message) || e));
    } catch (x) {}
  } finally {
    SB.busy = false;
    sbBadge();
    if (SB.again) {
      SB.again = false;
      setTimeout(() => sbSync('quiet'), 300);
    }
  }
}
function sbSchedule() {
  if (!sbActive()) return;
  clearTimeout(SB.t);
  SB.t = setTimeout(() => sbSync('quiet'), 2000);
  SB.state = SB.state === 'ok' ? 'pending' : SB.state;
  sbBadge();
}
function sbStart() {
  if (SB.started || !sbActive()) return;
  SB.started = true;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimeout(SB.t);
      sbSync('quiet');
    } else sbSync();
  });
  window.addEventListener('online', () => sbSync());
  window.addEventListener('focus', () => sbSync());
  setInterval(() => {
    if (!document.hidden) sbSync('quiet');
  }, 60e3);
  sbSync();
}
function sbAskCombine(local, remote) {
  return new Promise(res => {
    SB.pick = res;
    const iv = setInterval(() => {
      if (!SB.pick) {
        clearInterval(iv);
        return;
      }
      const m = document.getElementById('modal');
      if (m && !m.classList.contains('show')) {
        const f = SB.pick;
        SB.pick = null;
        clearInterval(iv);
        f('both');
      }
    }, 1000);
    modal(`<div class="box-h"><h2 class="t-title">Two sets of progress</h2></div><p class="t-sub">This device has progress (${local.xp || 0} XP), and so does your account (${remote.xp || 0} XP). What should Margin keep?</p>
   <div class="group"><button class="row" data-act="sbpick" data-id="both"><span class="main-t"><span class="t">Combine both</span><span class="s">Keeps every topic, mistake and card from both. Counts take the larger value, so nothing is doubled.</span></span></button>
   <button class="row" data-act="sbpick" data-id="server"><span class="main-t"><span class="t">Use my account's progress</span><span class="s">Replaces what's on this device.</span></span></button>
   <button class="row" data-act="sbpick" data-id="local"><span class="main-t"><span class="t">Use this device's progress</span><span class="s">Replaces what's in your account. A backup of the account copy is kept.</span></span></button></div>`);
  });
}
async function sbBackupNow(doc) {
  try {
    await sbFetch('/rest/v1/backups', {
      method: 'POST',
      body: JSON.stringify({ user_id: SB.sess.uid, doc, device: 'before replace' })
    });
  } catch (e) {}
}
async function sbBackups() {
  return await sbFetch(
    `/rest/v1/backups?select=id,created_at,device,doc->xp&user_id=eq.${SB.sess.uid}&order=created_at.desc&limit=20`
  );
}
async function sbRestore(id) {
  const rows = await sbFetch(`/rest/v1/backups?select=doc&id=eq.${id}&user_id=eq.${SB.sess.uid}`);
  if (!rows || !rows[0]) throw new Error('Backup not found');
  await sbBackupNow(sbDoc());
  const doc = { ...rows[0].doc, updatedAt: Date.now() };
  sbAdoptLocal(doc);
  SB.base = null;
  const row = await sbGet();
  const w = row ? await sbWrite(sbDoc(), row.rev) : await sbWrite(sbDoc(), 0);
  if (w) {
    SB.rev = w.rev;
    SB.base = sbDoc();
    sbSaveBase();
  }
}

// ---------- status + UI ----------
function sbStatusText() {
  if (!sbActive()) return SB.err || '';
  const t = SB.at ? new Date(SB.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
  return (
    {
      syncing: 'Syncing…',
      pending: 'Changes waiting to sync',
      offline: "Offline. Your progress is saved on this device and will sync when you're back online",
      error: "Couldn't sync: " + SB.err + '. It will retry',
      ok: 'Up to date' + (t ? ' · ' + t : ''),
      off: 'Connecting…',
      signedout: SB.err
    }[SB.state] || ''
  );
}
function sbBadge() {
  const el = document.getElementById('sbbadge');
  if (el) {
    el.textContent = sbStatusText();
    el.dataset.state = SB.state;
  }
}
function sbHelp() {
  return sbActive()
    ? `Signed in as ${esc(SB.sess.email || 'your account')}. <span id="sbbadge" data-state="${SB.state}">${esc(sbStatusText())}</span>`
    : '';
}
function sbAccountModal(mode) {
  mode = mode || 'in';
  modal(`<div class="box-h"><span class="mark">${ic('shield', 18)}</span><div><div class="t-label">Margin account</div><h2 class="t-title">${mode === 'up' ? 'Create your account' : 'Sign in to sync'}</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
  <p class="t-sub">One account keeps your progress the same on your phone, your Mac and the web. Your progress stays on each device too, so Margin still works offline.</p>
  <label class="lbl" for="sbemail">Email</label><input class="textin" id="sbemail" type="email" autocomplete="email" inputmode="email">
  <label class="lbl" for="sbpw" style="margin-top:10px">Password</label><input class="textin" id="sbpw" type="password" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" minlength="6">
  <p class="xerr" id="sberr" role="alert"></p>
  <button class="btn btn-primary btn-block" data-act="sbgo" data-id="${mode}">${mode === 'up' ? 'Create account' : 'Sign in'}</button>
  <button class="btn btn-ghost btn-block" data-act="sbacct" data-id="${mode === 'up' ? 'in' : 'up'}">${mode === 'up' ? 'I already have an account' : 'Create an account instead'}</button>`);
}
async function sbBackupsModal() {
  let rows = [];
  try {
    rows = await sbBackups();
  } catch (e) {
    toast("Couldn't load backups");
    return;
  }
  modal(`<div class="box-h"><h2 class="t-title">Cloud backups</h2><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div><p class="t-sub">Margin saves a copy of your progress to your account once a day. Restoring keeps a backup of what you have now first.</p>
  <div class="group">${rows.length ? rows.map(r => `<button class="row" data-act="sbrestore" data-id="${r.id}"><span class="main-t"><span class="t">${esc(new Date(r.created_at).toLocaleString())}</span><span class="s">${esc(r.device || '')} · ${r.xp ?? 0} XP</span></span></button>`).join('') : '<p class="t-sub">No backups yet.</p>'}</div>`);
}
function sbAct(a, b) {
  const id = b && b.dataset ? b.dataset.id : null;
  switch (a) {
    case 'sbacct':
      sbAccountModal(id);
      return true;
    case 'sbgo': {
      const em = (document.getElementById('sbemail') || {}).value || '',
        pw = (document.getElementById('sbpw') || {}).value || '',
        er = document.getElementById('sberr');
      if (!/^\S+@\S+\.\S+$/.test(em.trim())) {
        er.textContent = 'Enter a valid email.';
        return true;
      }
      if (pw.length < 6) {
        er.textContent = 'Use at least 6 characters.';
        return true;
      }
      b.disabled = true;
      er.textContent = '';
      (id === 'up' ? sbSignUp(em.trim(), pw) : sbSignIn(em.trim(), pw).then(() => 'in'))
        .then(r => {
          if (r === 'confirm') {
            er.textContent = 'Check your email and tap the confirmation link, then come back and sign in.';
            b.disabled = false;
            return;
          }
          closeModal(true);
          toast('Signed in. Syncing your progress', 'check');
          SB.started = false;
          sbStart();
          if (VIEW.name === 'settings' || document.querySelector('[data-act=syncnow]')) go(VIEW.name);
        })
        .catch(e => {
          b.disabled = false;
          er.textContent = /invalid login/i.test(e.message)
            ? 'Wrong email or password.'
            : /already registered/i.test(e.message)
              ? 'That email already has an account. Sign in instead.'
              : /confirm/i.test(e.message)
                ? 'Confirm your email first (check your inbox), then sign in.'
                : e instanceof TypeError
                  ? "Can't reach the sync server. Check your connection."
                  : e.message;
        });
      return true;
    }
    case 'sbout':
      sbSignOut().then(() => {
        toast('Signed out. Your progress stays on this device');
        go(VIEW.name);
      });
      return true;
    case 'sbnow':
      sbSync().then(() =>
        toast(SB.state === 'ok' ? 'Up to date' : sbStatusText(), SB.state === 'ok' ? 'check' : undefined)
      );
      return true;
    case 'sbbackups':
      sbBackupsModal();
      return true;
    case 'sbrestore':
      sbRestore(+id)
        .then(() => {
          closeModal(true);
          toast('Backup restored', 'check');
        })
        .catch(e => toast("Couldn't restore: " + e.message));
      return true;
    case 'sbpick': {
      const f = SB.pick;
      SB.pick = null;
      closeModal(true);
      if (f) {
        if (id === 'local')
          sbGet()
            .then(r => r && sbBackupNow(r.doc))
            .finally(() => f(id));
        else f(id);
      }
      return true;
    }
  }
  return false;
}
