// ================= HELPERS =================
const dayStr = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayNum = s => {
  const [y, m, d] = s.split('-').map(Number);
  return Math.round(new Date(y, m - 1, d, 12).getTime() / 864e5);
};
const today = () => dayNum(dayStr());
const gapDays = (a, b) => dayNum(b) - dayNum(a);
const dayOffset = n => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
};
function liveStreak() {
  if (!S.lastDay) return 0;
  const g = gapDays(S.lastDay, dayStr());
  if (g <= 1) return S.streak;
  if (g - 1 <= S.freezes) return S.streak;
  return 0;
}
function touchStreak() {
  const t = dayStr();
  if (S.lastDay === t) return false;
  let used = 0;
  if (!S.lastDay) S.streak = 1;
  else {
    const g = gapDays(S.lastDay, t);
    if (g === 1) S.streak++;
    else if (g > 1 && g - 1 <= S.freezes) {
      used = g - 1;
      S.freezes -= used;
      S.streak++;
    } else S.streak = 1;
  }
  S.lastDay = t;
  S.bestStreak = Math.max(S.bestStreak, S.streak);
  if (used) toast('A streak freeze covered the missed day');
  return true;
}
function lvlInfo(xp) {
  let n = 1,
    acc = 0,
    need = 80;
  while (xp >= acc + need) {
    acc += need;
    n++;
    need = 80 + 20 * (n - 1);
  }
  return { n, into: xp - acc, need };
}
function ensureDaily() {
  const t = dayStr();
  if (S.daily && S.daily.date === t) {
    S.daily.c = S.daily.c || {};
    S.daily.chests = S.daily.chests || 0;
    return S.daily;
  }
  const generic = ['xp', 'rounds', 'combo', 'perfect', 'review', 'blitz', 'lesson', 'boss', 'chest'].concat(
    S.hard ? ['hard'] : [],
    S.mistakes.length >= 3 ? ['fix'] : []
  );
  S.daily = {
    date: t,
    xp: 0,
    rounds: 0,
    maxCombo: 0,
    perfect: 0,
    review: 0,
    blitzBest: 0,
    lesson: 0,
    boss: 0,
    fixed: 0,
    hard: 0,
    chests: 0,
    c: {},
    quests: shuffle(generic)
      .slice(0, 2)
      .concat(shuffle(['m135', 'm137', 'chem', 'phys']).slice(0, 1)),
    claimed: {},
    bonus: false
  };
  return S.daily;
}
function hist() {
  const t = dayStr();
  return S.hist[t] || (S.hist[t] = { q: 0, c: 0, xp: 0, ms: 0 });
}
function srs(k) {
  return S.srs[k] || (S.srs[k] = { box: 0, due: 0, h: [] });
}
function mastery(k) {
  return lpMastery(k).pct;
}
const isDue = k => {
  const s = S.srs[k];
  return s && s.h.length && s.due <= today();
};
const worldStarred = w => w.nodes.every(n => (S.stars[n.key] || 0) >= 1);
const finalUnlocked = c => c.worlds.filter(w => (S.bosses[w.key] || 0) > 0).length >= Math.min(3, c.worlds.length);
function recommended(cid) {
  const ns = allNodes(cid);
  return (ns.find(n => !S.stars[n.key]) || ns.slice().sort((a, b) => mastery(a.key) - mastery(b.key))[0]).key;
}
const owns = id => !!S.own[id];
const themeKey = id => 't:' + id;
const ownsTheme = id => id === 'night' || !!S.own[themeKey(id)];
const collCount = () => Object.keys(S.own).filter(k => S.own[k]).length;
function addXp(n) {
  if (n <= 0) return;
  const before = lvlInfo(S.xp).n;
  S.xp += n;
  ensureDaily().xp += n;
  hist().xp += n;
  const after = lvlInfo(S.xp).n;
  if (after > before) {
    const rewards = [];
    for (let l = Math.max(before + 1, S.passLv + 1); l <= after; l++) {
      rewards.push(grantPass(l));
      S.passLv = l;
    }
    S.gems += 5;
    QUEUE.push(() => levelUp(after, before, rewards));
  }
}
function grantPass(l) {
  if (l > PASS_MAX) {
    S.gems += 20;
    return { t: 'gems', n: 20, txt: '20 gems' };
  }
  const r = passReward(l);
  if (r.t === 'theme') {
    S.own[themeKey(r.id)] = 1;
    return { ...r, txt: `${rewardText(r)} unlocked` };
  }
  if (r.t === 'gems') {
    S.gems += r.n;
    return { ...r, txt: `${r.n} gems` };
  }
  if (r.t === 'pup') {
    S.inv[r.k]++;
    return { ...r, txt: rewardText(r) };
  }
  if (r.t === 'chest') {
    S.pendingChests.push(r.r);
    return { ...r, txt: `${RAR[r.r].n} reward, waiting on Today` };
  }
  const pool = INKS.filter(s => !owns(s.id) && (s.r === 'E' || s.r === 'L'));
  const sk = pool.length ? pick(pool) : null;
  if (sk) {
    S.own[sk.id] = 1;
    return { ...r, txt: `${sk.n} ink (${RAR[sk.r].n})` };
  }
  S.gems += 40;
  return { t: 'gems', n: 40, txt: '40 gems' };
}
function syncPass() {
  const lv = lvlInfo(S.xp).n;
  let n = 0;
  while (S.passLv < lv) {
    S.passLv++;
    grantPass(S.passLv);
    n++;
  }
  for (const a of APPEAR)
    if (a.lv <= lv && !ownsTheme(a.id)) {
      S.own[themeKey(a.id)] = 1;
      n++;
    }
  if (n) toast(`${n} milestone reward${n > 1 ? 's' : ''} unlocked`);
}
function checkQuests() {
  const d = ensureDaily();
  for (const k of d.quests) {
    const Q = QUESTS[k];
    if (Q && !d.claimed[k] && Q.get(d) >= Q.goal) {
      d.claimed[k] = 1;
      S.gems += 5;
      toast(`Goal complete: ${Q.t}`, 'check');
    }
  }
  if (!d.bonus && d.quests.every(k => d.claimed[k])) {
    d.bonus = true;
    S.pendingChests.push('E');
    toast("All of today's goals done. An Epic reward is waiting.", 'check');
  }
}
function checkAch() {
  const got = [];
  for (const a of ACH) {
    if (!S.ach[a.id] && a.f()) {
      S.ach[a.id] = dayStr();
      S.gems += 5;
      got.push(a.n);
    }
  }
  if (got.length === 1) toast(`Award: ${got[0]}`, 'trophy');
  else if (got.length) toast(`${got.length} awards unlocked. See Library.`, 'trophy');
}
let QUEUE = [];
function flushQueue() {
  const f = QUEUE.shift();
  if (f) f();
}

