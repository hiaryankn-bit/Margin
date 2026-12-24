// ================= LIBRARY =================
let LIBTAB = 'ach';
function viewLibrary() {
  const tabs = [
    ['ach', 'Awards'],
    ['legends', 'Legends'],
    ['inks', 'Inks'],
    ['appear', 'Themes'],
    ['store', 'Store']
  ];
  let o = `<h1 class="t-title">Library</h1><p class="t-sub">${collCount()} of ${CARDS.length + INKS.length + APPEAR.length} collectibles. Rewards from rounds add to it.</p><div class="seg full sec" style="margin-top:20px" role="tablist">${tabs.map(([k, n]) => `<button role="tab" data-act="libtab" data-id="${k}" aria-pressed="${LIBTAB === k}" aria-selected="${LIBTAB === k}">${n}</button>`).join('')}</div><div style="margin-top:20px">`;
  if (LIBTAB === 'ach') {
    const L = lvlInfo(S.xp);
    o += `<div class="group" style="margin-bottom:24px"><button class="row" data-act="level"><span class="mark">${ic('trophy', 18)}</span><span class="main-t"><span class="t">Level ${L.n} milestones</span><span class="s">Next at level ${L.n + 1}: ${L.n < PASS_MAX ? rewardText(passReward(L.n + 1)) : '20 gems'}</span></span><span class="end">${ic('chev', 16)}</span></button></div>
    <div class="group">${ACH.map(a => {
      const got = S.ach[a.id];
      return `<div class="row ach ${got ? 'got' : ''}"><span class="medal">${a.m}</span><span class="main-t"><span class="t">${a.n}</span><span class="s">${a.d}</span></span><span class="end">${got ? `<span class="num">${new Date(dayNum(got) * 864e5).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>` : ''}</span></div>`;
    }).join('')}</div>`;
  } else if (LIBTAB === 'legends')
    o += `<p class="t-label" style="margin:0 2px 12px">${CARDS.filter(c => owns(c.id)).length} of ${CARDS.length} found</p><div class="tiles">${CARDS.map(
      c => {
        const o2 = owns(c.id);
        return `<button class="el ${o2 ? '' : 'locked'}" data-act="${o2 ? 'card' : 'noop'}" data-id="${c.id}" aria-label="${o2 ? c.n : 'Not found yet'}"><span class="z"><span class="num">${c.no}</span><span>${o2 ? CODE[c.c] : ''}</span></span><span class="sym">${o2 ? c.sym : '?'}</span><span class="nm">${o2 ? c.n : 'Not found yet'}</span><span class="rar r-${c.r}"></span></button>`;
      }
    ).join('')}</div>`;
  else if (LIBTAB === 'inks')
    o += `<p class="t-label" style="margin:0 2px 12px">Inks change how your emblem is drawn.</p><div class="tiles">${INKS.map(
      x => {
        const o2 = owns(x.id),
          eq = S.ink === x.id;
        return `<button class="el ${o2 ? '' : 'locked'} ${eq ? 'eq' : ''}" data-act="${o2 ? 'ink' : 'noop'}" data-id="${x.id}" aria-pressed="${eq}"><span class="z"><span>${RAR[x.r].n}</span><span>${eq ? 'In use' : ''}</span></span><span style="margin:auto;opacity:${o2 ? 1 : 0.35}">${emblem(72, null, { ink: o2 ? x.id : 'graphite', stage: Math.min(4, stageOf(lvlInfo(S.xp).n)), sw: 1.1 })}</span><span class="nm">${o2 ? x.n : 'Not found yet'}</span><span class="rar r-${x.r}"></span></button>`;
      }
    ).join('')}</div>`;
  else if (LIBTAB === 'appear')
    o += `<p class="t-label" style="margin:0 2px 12px">Each theme unlocks at a level milestone.</p><div class="tiles">${APPEAR.map(x => {
      const o2 = ownsTheme(x.id),
        eq = S.appearance === x.id;
      return `<button class="el ${o2 ? '' : 'locked'} ${eq ? 'eq' : ''}" data-act="${o2 ? 'appear' : 'noop'}" data-id="${x.id}" aria-pressed="${eq}" aria-label="${o2 ? x.n : `${x.n}, unlocks at level ${x.lv}`}"><span class="z"><span>${RAR[x.r].n}</span><span>${eq ? 'In use' : ''}</span></span><span style="margin:auto;width:64px;height:48px;border-radius:8px;background:${x.bg};box-shadow:inset 0 0 0 1px var(--line-2);display:grid;place-items:center;font-family:var(--math);font-size:22px;color:${x.fg}">${o2 ? 'Aa' : '?'}</span><span class="nm">${o2 ? x.n : `Level ${x.lv}`}</span><span class="rar r-${x.r}"></span></button>`;
    }).join('')}</div>`;
  else {
    const items = [
      ['chestR', 'Rare reward', 'Gems, XP and a good chance at a collectible', 30],
      ['freeze', 'Streak freeze', `Covers one missed day. You have ${S.freezes} of 2.`, 20],
      ['fifty', 'Remove-two assist', `Hides two wrong options. You have ${S.inv.fifty}.`, 5],
      ['shield', 'Shield assist', `One mistake won't break your run or cost a life. You have ${S.inv.shield}.`, 8],
      ['skip', 'Skip assist', `Swap a question without penalty. You have ${S.inv.skip}.`, 4]
    ];
    o += `<p class="t-label" style="margin:0 2px 12px;display:flex;align-items:center;gap:6px">${ic('gem', 14)} <span class="num">${S.gems}</span> gems available</p><div class="group">${items
      .map(([id, n, d, p]) => {
        const dis = S.gems < p || (id === 'freeze' && S.freezes >= 2);
        return `<div class="row"><span class="main-t"><span class="t">${n}</span><span class="s">${d}</span></span><button class="btn btn-secondary btn-sm" data-act="buy" data-id="${id}" ${dis ? 'disabled' : ''}>${ic('gem', 14)} <span class="num">${p}</span></button></div>`;
      })
      .join('')}</div>`;
  }
  return o + '</div>';
}
function cardModal(id) {
  const c = CARDS.find(x => x.id === id);
  modal(
    `<div class="box-h"><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div><div class="reveal"><div class="card3d"><div class="el" style="width:160px"><span class="z"><span class="num">${c.no}</span><span>${CODE[c.c]}</span></span><span class="sym" style="font-size:52px">${c.sym}</span><span class="nm">${c.n}</span><span class="rar r-${c.r}"></span></div></div><div class="t-label rtext-${c.r}">${RAR[c.r].n} · ${c.yr}</div><p style="max-width:340px;margin:10px auto 0;line-height:1.55">${c.f}</p></div>`
  );
}
function levelModal() {
  const L = lvlInfo(S.xp),
    stg = stageOf(L.n);
  let rows = '';
  for (let l = Math.max(2, L.n - 2); l <= Math.min(PASS_MAX, L.n + 10); l++) {
    const got = l <= L.n,
      ev = STAGES.find(s => s[0] === l);
    rows += `<div class="row" style="min-height:44px;${got ? '' : 'opacity:.7'}"><span class="num" style="width:28px;color:var(--muted);font-size:13px">${l}</span><span class="main-t"><span class="t" style="font-weight:400">${rewardText(passReward(l))}${ev ? `<span class="muted">, emblem reaches its ${ev[1].toLowerCase()}</span>` : ''}</span></span><span class="end">${got ? ic('check', 16, 2) : ''}</span></div>`;
  }
  modal(
    `<div class="box-h"><div><div class="t-label">Level ${L.n}, ${STAGES[stg][1].toLowerCase()}</div><h2 class="t-title">Milestones</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div>
   <div style="display:flex;justify-content:center;margin:4px 0 16px">${emblem(132, L.into / L.need)}</div><p class="t-label" style="text-align:center;margin:-6px 0 16px">${L.into} of ${L.need} XP to level ${L.n + 1}. The ring here shows level progress.</p><div class="group">${rows}</div>`,
    true
  );
}

