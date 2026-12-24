// ================= REWARDS =================
function rollItem(rar) {
  const pr = {
    C: { C: 0.8, R: 0.2 },
    R: { C: 0.4, R: 0.5, E: 0.1 },
    E: { R: 0.5, E: 0.4, L: 0.1 },
    L: { E: 0.5, L: 0.5 }
  }[rar];
  let r = Math.random(),
    ir = 'C';
  for (const k in pr) {
    if (r < pr[k]) {
      ir = k;
      break;
    }
    r -= pr[k];
  }
  const tr = Math.random();
  const pool = tr < 0.75 ? CARDS.map(x => ({ ...x, kind: 'card' })) : INKS.map(x => ({ ...x, kind: 'ink' }));
  let c = pool.filter(x => x.r === ir);
  if (!c.length) c = pool.filter(x => x.r !== 'C') || pool;
  if (!c.length) c = pool;
  return pick(c);
}
function openPending() {
  if (!S.pendingChests.length) return;
  const o = 'CREL';
  S.pendingChests.sort((a, b) => o.indexOf(b) - o.indexOf(a));
  const rar = S.pendingChests.shift();
  S.stats.chests++;
  ensureDaily().chests++;
  const gets = Math.random() < { C: 0.4, R: 0.65, E: 1, L: 1 }[rar];
  const g = { C: R(3, 6), R: R(6, 12), E: R(12, 20), L: R(25, 40) }[rar];
  const x = { C: R(10, 20), R: R(20, 35), E: R(35, 60), L: R(80, 120) }[rar];
  let item = gets ? rollItem(rar) : null,
    dupe = false;
  if (item) {
    if (owns(item.id)) {
      dupe = true;
      S.gems += RAR[item.r].d;
    } else S.own[item.id] = 1;
  }
  S.gems += g;
  save();
  modal(
    `<div class="reveal" id="rv"><div class="t-label rtext-${rar}">${RAR[rar].n} reward</div><div class="sealbig" style="--rc:var(--rc-${rar})"></div><p class="muted" style="font-size:14px">Opening…</p></div>`,
    false,
    true
  );
  setTimeout(() => {
    const ir = item ? item.r : rar;
    let vis = '';
    if (item && item.kind === 'card')
      vis = `<div class="el"><span class="z"><span class="num">${item.no}</span><span>${CODE[item.c]}</span></span><span class="sym" style="font-size:50px">${item.sym}</span><span class="nm">${item.n}</span><span class="rar r-${item.r}"></span></div>`;
    else if (item && item.kind === 'ink')
      vis = `<div class="el" style="align-items:center"><span class="z" style="width:100%"><span>Ink</span><span></span></span><span style="margin:auto">${emblem(96, null, { ink: item.id, draw: true })}</span><span class="nm">${item.n}</span><span class="rar r-${item.r}"></span></div>`;
    else if (item)
      vis = `<div class="el" style="align-items:center"><span class="z" style="width:100%"><span>Theme</span><span></span></span><span style="margin:auto;width:84px;height:62px;border-radius:10px;background:${item.bg};box-shadow:inset 0 0 0 1px var(--line-2);display:grid;place-items:center;font-family:var(--math);font-size:26px;color:${item.fg}">Aa</span><span class="nm">${item.n}</span><span class="rar r-${item.r}"></span></div>`;
    const rv = $('#rv');
    if (!rv) return;
    rv.innerHTML =
      fixM(`<div class="t-label rtext-${ir}">${item ? `${RAR[ir].n} ${item.kind === 'card' ? 'legend' : item.kind === 'ink' ? 'ink' : 'appearance'}${dupe ? ', duplicate' : ', new'}` : `${RAR[rar].n} reward`}</div>${item ? `<div class="card3d">${vis}</div>` : `<div class="t-big num" style="margin:24px 0 8px">+${g}</div>`}
     ${item && item.f ? `<p style="max-width:320px;margin:0 auto 8px;font-size:14px;line-height:1.55">${item.f}</p>` : ''}<p class="muted num" style="font-size:13.5px;margin:6px 0 0;display:inline-flex;align-items:center;gap:6px">${ic('gem', 14)} ${g + (dupe ? RAR[item.r].d : 0)} gems${dupe ? ' (duplicate converted)' : ''} · ${x} XP</p>
     <div class="stack"><button class="btn btn-primary btn-lg btn-block" data-act="collect" data-x="${x}">${item && !dupe ? 'Add to library' : 'Collect'}</button>${S.pendingChests.length ? `<button class="btn btn-ghost btn-block" data-act="collect" data-x="${x}" data-more="1">Open next (${S.pendingChests.length} left)</button>` : ''}</div>`);
    if (item && (item.r === 'L' || item.r === 'E')) sparkle(item.r === 'L' ? 90 : 50);
    sfx('done');
  }, 900);
}
function levelUp(lv, from, rewards) {
  const evolved = stageOf(lv) > stageOf(from);
  const theme = rewards.filter(r => r.t === 'theme').map(r => APPEAR.find(a => a.id === r.id)).pop();
  sfx('done');
  sparkle(theme ? 90 : 60);
  if (theme) {
    modal(`<div class="levelup"><div class="t-label">Level ${lv} reward</div><div style="display:flex;justify-content:center;margin:20px 0 14px"><span style="width:132px;height:92px;border-radius:14px;background:${theme.bg};box-shadow:inset 0 0 0 1px var(--line-2);display:grid;place-items:center;font-family:var(--math);font-size:34px;color:${theme.fg}">Aa</span></div><h2 class="t-title" style="margin:0">${theme.n}</h2><p class="muted" style="margin:6px 0 0">New theme unlocked</p>
   <div class="group" style="text-align:left;margin-top:16px">${rewards.filter(r => r.t !== 'theme').map(r => `<div class="row" style="min-height:44px"><span class="main-t"><span class="t" style="font-weight:400">${r.txt}</span></span>${ic('check', 16, 2)}</div>`).join('')}<div class="row" style="min-height:44px"><span class="main-t"><span class="t" style="font-weight:400">5 gems level bonus</span></span>${ic('check', 16, 2)}</div></div>
   <div class="stack"><button class="btn btn-primary btn-lg btn-block" data-act="appear" data-id="${theme.id}">Use ${theme.n}</button><button class="btn btn-ghost btn-block" data-act="close">Keep current look</button></div></div>`);
    return;
  }
  modal(`<div class="levelup"><div class="t-label">Level up</div><div class="lv num" style="margin:8px 0 4px">${lv}</div>${evolved ? `<div style="display:flex;justify-content:center;margin:12px 0">${emblem(128, null, { draw: true })}</div><p style="margin:0 0 8px;font-weight:500">Your emblem reached its ${STAGES[stageOf(lv)][1].toLowerCase()}.</p>` : ''}
   <div class="group" style="text-align:left;margin-top:16px">${rewards.map(r => `<div class="row" style="min-height:44px"><span class="main-t"><span class="t" style="font-weight:400">${r.txt}</span></span>${ic('check', 16, 2)}</div>`).join('')}<div class="row" style="min-height:44px"><span class="main-t"><span class="t" style="font-weight:400">5 gems level bonus</span></span>${ic('check', 16, 2)}</div></div>
   <div class="stack"><button class="btn btn-primary btn-lg btn-block" data-act="close">Continue</button></div></div>`);
}

