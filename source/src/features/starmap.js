// =====================================================================
// Star map: each chapter is a constellation, each topic a star.
// Brightness and size = estimated mastery, colour = status, lines = prerequisites.
// Tap a star to light up what it requires and what builds on it.
// =====================================================================
const SM = { sel: null, labels: null, view: null, lay: {}, drag: null, pts: new Map() };
function smLayout(cid) {
  if (SM.lay[cid]) return SM.lay[cid];
  const C = CREG[cid];
  const ns = allNodes(cid);
  const P = PRE();
  const rnd = seededRandom(cid.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  const nw = C.worlds.length;
  const pos = {},
    cen = {},
    rad = {};
  C.worlds.forEach((w, i) => {
    const a = -Math.PI / 2 + (i / nw) * Math.PI * 2;
    const R = nw <= 4 ? 140 : nw <= 7 ? 190 : 205;
    cen[w.key] = [Math.cos(a) * R * 1.15, Math.sin(a) * R];
    rad[w.key] = 26 + w.nodes.length * 7;
    w.nodes.forEach((n, j) => {
      const b = (j / Math.max(1, w.nodes.length)) * Math.PI * 2 + rnd() * 0.5;
      pos[n.key] = [cen[w.key][0] + Math.cos(b) * rad[w.key] * 0.6, cen[w.key][1] + Math.sin(b) * rad[w.key] * 0.6];
    });
  });
  const E = [];
  for (const n of ns) for (const p of P[n.key] || []) if (pos[p]) E.push([p, n.key, REG[p].world.key === n.world.key]);
  const ks = ns.map(n => n.key);
  for (let it = 0; it < 400; it++) {
    const F = {};
    ks.forEach(k => (F[k] = [0, 0]));
    const cool = 1 - it / 440;
    for (let i = 0; i < ks.length; i++)
      for (let j = i + 1; j < ks.length; j++) {
        const a = pos[ks[i]],
          b = pos[ks[j]];
        const dx = a[0] - b[0],
          dy = a[1] - b[1];
        const d2 = Math.max(25, dx * dx + dy * dy),
          d = Math.sqrt(d2);
        const same = REG[ks[i]].world.key === REG[ks[j]].world.key;
        const f = (same ? 900 : 2200) / d2;
        F[ks[i]][0] += (dx / d) * f;
        F[ks[i]][1] += (dy / d) * f;
        F[ks[j]][0] -= (dx / d) * f;
        F[ks[j]][1] -= (dy / d) * f;
      }
    for (const [u, v, same] of E) {
      if (!same) continue;
      const a = pos[u],
        b = pos[v];
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        d = Math.hypot(dx, dy) || 1;
      const f = (d - 44) * 0.05;
      F[u][0] += (dx / d) * f;
      F[u][1] += (dy / d) * f;
      F[v][0] -= (dx / d) * f;
      F[v][1] -= (dy / d) * f;
    }
    for (const n of ns) {
      const c = cen[n.world.key],
        p = pos[n.key];
      const dx = c[0] - p[0],
        dy = c[1] - p[1],
        d = Math.hypot(dx, dy);
      const k = d > rad[n.world.key] ? 0.06 : 0.012;
      F[n.key][0] += dx * k;
      F[n.key][1] += dy * k;
    }
    for (const k of ks) {
      const p = pos[k],
        h = Math.hypot(...F[k]) || 1,
        m = Math.min(6, h) * cool;
      p[0] += (F[k][0] / h) * m;
      p[1] += (F[k][1] / h) * m;
    }
  }
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  ks.forEach(k => {
    const [x, y] = pos[k];
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  });
  const pad = 70;
  const W = Math.max(360, x1 - x0 + pad * 2),
    H = Math.max(360, y1 - y0 + pad * 2 + 20);
  const ox = -x0 + pad + (W - (x1 - x0 + pad * 2)) / 2,
    oy = -y0 + pad + 10 + (H - (y1 - y0 + pad * 2 + 20)) / 2;
  ks.forEach(k => {
    pos[k] = [pos[k][0] + ox, pos[k][1] + oy];
  });
  const mid = [W / 2, H / 2];
  const lab = {};
  C.worlds.forEach(w => {
    const c = [cen[w.key][0] + ox, cen[w.key][1] + oy];
    const ys = w.nodes.map(n => pos[n.key][1]),
      xs = w.nodes.map(n => pos[n.key][0]);
    const above = c[1] < mid[1];
    const hw = strip(w.title).length * 4.1 + 26;
    lab[w.key] = [
      Math.max(hw, Math.min(W - hw, xs.reduce((a, b) => a + b, 0) / xs.length)),
      above ? Math.min(...ys) - 22 : Math.max(...ys) + 30
    ];
  });
  const stars = [...Array(220)].map(() => {
    const u = rnd();
    return [rnd() * W, rnd() * H, u < 0.85 ? rnd() * 0.7 + 0.25 : rnd() * 1.1 + 0.9, rnd()];
  });
  return (SM.lay[cid] = { pos, E, lab, stars, W, H });
}
const SM_COL = { mastered: '#ffe6a6', developing: '#9fd4ff', weak: '#ff9b87', new: '#8792a8' };
const SM_ST = { mastered: 'Mastered', developing: 'Developing', weak: 'Weak', new: 'Not started' };
function smShowLabels(n) {
  return SM.labels ?? (n <= 24 || innerWidth > 760);
}
function smHtml(cid) {
  const L = smLayout(cid);
  const C = CREG[cid];
  const sel = SM.sel && REG[SM.sel] && REG[SM.sel].course.id === cid ? SM.sel : null;
  if (!SM.view || SM.view.cid !== cid) SM.view = { cid, x: 0, y: 0, w: L.W, h: L.H };
  const V = SM.view;
  const pre = sel ? new Set(PRE()[sel] || []) : new Set(),
    dep = sel ? new Set(dependents(sel)) : new Set();
  const ns = allNodes(cid);
  const showL = smShowLabels(ns.length);
  const M = {};
  ns.forEach(n => {
    const m = lpMastery(n.key);
    M[n.key] = { pct: m.n ? m.pct : 0, n: m.n, st: statusOf(n.key) };
  });
  const curve = (a, b, bend) => {
    const mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2,
      dx = b[0] - a[0],
      dy = b[1] - a[1];
    return `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${(mx - dy * bend).toFixed(1)} ${(my + dx * bend).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  };
  const lines = L.E.map(([u, v, same]) => {
    const a = L.pos[u],
      b = L.pos[v];
    const hl = sel && v === sel && pre.has(u) ? 'req' : sel && u === sel && dep.has(v) ? 'dep' : '';
    return `<path d="${curve(a, b, same ? 0 : 0.12)}" class="sm-e${same ? '' : ' x'}${hl ? ' ' + hl : ''}${sel && !hl ? ' dim' : ''}"/>`;
  }).join('');
  const chLab = C.worlds
    .map(w => {
      const p = L.lab[w.key];
      const m = w.nodes.map(n => M[n.key].pct);
      const avg = Math.round(m.reduce((a, b) => a + b, 0) / m.length);
      return `<text x="${p[0].toFixed(0)}" y="${p[1].toFixed(0)}" class="sm-ch${sel && REG[sel].world.key === w.key ? ' on' : ''}" text-anchor="middle">${esc(strip(w.title)).toUpperCase()}<tspan class="sm-chp" dx="6">${avg}%</tspan></text>`;
    })
    .join('');
  const bg = L.stars
    .map(
      ([x, y, r, t]) =>
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" class="sm-bg${t > 0.9 ? ' tw' : ''}" style="animation-delay:${(t * 5).toFixed(2)}s;opacity:${(0.25 + t * 0.5).toFixed(2)}"/>`
    )
    .join('');
  const nodes = ns
    .map(n => {
      const k = n.key,
        p = L.pos[k],
        m = M[k];
      const started = m.st !== 'new';
      const r = started ? 3.4 + m.pct * 0.06 : 2.8;
      const on = sel === k,
        rel = pre.has(k) || dep.has(k);
      const dim = sel && !on && !rel;
      const col = SM_COL[m.st];
      const [x, y] = [p[0].toFixed(1), p[1].toFixed(1)];
      const lbl = showL || on || rel;
      const name = esc(strip(n.name));
      return `<g class="sm-n${dim ? ' dim' : ''}${on ? ' on' : ''}${started ? '' : ' new'}" data-act="smsel" data-id="${k}" tabindex="0" role="button" aria-label="${name}: ${SM_ST[m.st]}${m.n ? ', ' + m.pct + '% mastery' : ''}"><title>${name}${m.n ? ` · ${m.pct}%` : ''}</title>
   ${started ? `<circle cx="${x}" cy="${y}" r="${(r * 4.2).toFixed(1)}" fill="url(#smg-${m.st})"/>` : ''}<circle cx="${x}" cy="${y}" r="${r.toFixed(2)}" fill="${col}"/>${started ? `<circle cx="${x}" cy="${y}" r="${(r * 0.45).toFixed(2)}" fill="#fff" opacity=".85"/>` : ''}
   ${on ? `<circle cx="${x}" cy="${y}" r="${(r + 7).toFixed(1)}" fill="none" stroke="#fff" stroke-width="1" opacity=".9"/><circle cx="${x}" cy="${y}" r="${(r + 11).toFixed(1)}" fill="none" stroke="#fff" stroke-width=".6" opacity=".35"/>` : ''}
   ${lbl ? `<text x="${(p[0] + r + 6).toFixed(1)}" y="${(p[1] + 3.5).toFixed(1)}" class="sm-l${on ? ' on' : ''}${rel ? ' rel' : ''}">${name}</text>` : ''}<circle cx="${x}" cy="${y}" r="16" fill="transparent"/></g>`;
    })
    .join('');
  const st = { mastered: 0, developing: 0, weak: 0, new: 0 };
  ns.forEach(n => st[M[n.key].st]++);
  const pr = ns.filter(n => M[n.key].n);
  const avg = pr.length ? Math.round(pr.reduce((s, n) => s + M[n.key].pct, 0) / pr.length) : 0;
  const defs = `<defs>${Object.entries(SM_COL)
    .map(
      ([k, c]) =>
        `<radialGradient id="smg-${k}"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset=".35" stop-color="${c}" stop-opacity=".16"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
    )
    .join(
      ''
    )}<radialGradient id="smneb" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#3a4f86" stop-opacity=".28"/><stop offset="1" stop-color="#0a0f1e" stop-opacity="0"/></radialGradient></defs>`;
  const S_ = sel
    ? (() => {
        const m = lpMastery(sel),
          R = recallShown(sel),
          n = REG[sel];
        return `<div class="sm-sel" role="region" aria-label="Selected topic"><button class="sm-x" data-act="smsel" data-id="" aria-label="Clear selection">${ic('x', 14)}</button><div class="sm-sel-h"><span class="dot" style="background:${SM_COL[M[sel].st]};box-shadow:0 0 10px ${SM_COL[M[sel].st]}"></span><div><b>${n.name}</b><small>${esc(n.world.title)} · ${SM_ST[M[sel].st]}</small></div>${m.n ? `<div class="sm-pct"><b class="num">${m.pct}%</b><small>likely ${m.lo}–${m.hi}%</small></div>` : ''}</div>
  ${m.n ? `<div class="sm-bar"><i style="width:${m.pct}%;background:${SM_COL[M[sel].st]}"></i></div>` : ''}${R != null ? `<p class="sm-sub">Predicted recall now: ${Math.round(R * 100)}%</p>` : ''}
  ${pre.size ? `<p><span class="sm-k req"></span>Requires ${[...pre].map(k => `<button class="sm-chip" data-act="smsel" data-id="${k}"><i style="background:${SM_COL[M[k].st]}"></i>${REG[k].name}</button>`).join('')}</p>` : ''}${dep.size ? `<p><span class="sm-k dep"></span>Builds into ${[...dep].map(k => `<button class="sm-chip" data-act="smsel" data-id="${k}"><i style="background:${SM_COL[M[k].st]}"></i>${REG[k].name}</button>`).join('')}</p>` : ''}
  ${(M[sel].st === 'weak' || M[sel].st === 'new') && dep.size ? `<p class="sm-warn">${dep.size} topic${dep.size > 1 ? 's' : ''} build${dep.size === 1 ? 's' : ''} on this. A gap here will show up there too.</p>` : ''}
  <div class="gbtns"><button class="btn btn-sm sm-b1" data-act="learn" data-id="${sel}">Learn it</button><button class="btn btn-sm sm-b2" data-act="guided" data-id="${sel}">Guided session</button><button class="btn btn-sm sm-b2" data-act="topic" data-id="${sel}">Details</button></div></div>`;
      })()
    : `<p class="sm-hint">Tap a star to see what it needs and what it unlocks. Pinch or use the buttons to zoom, drag to move.</p>`;
  return `<div class="sm-card"><div class="sm-top"><div><div class="sm-t">${C.name} constellation</div><div class="sm-stats"><span><b class="num">${avg}%</b> average</span><span title="Mastered"><i style="background:${SM_COL.mastered}"></i>${st.mastered}</span><span title="Developing"><i style="background:${SM_COL.developing}"></i>${st.developing}</span><span title="Weak"><i style="background:${SM_COL.weak}"></i>${st.weak}</span><span title="Not started"><i class="o"></i>${st.new}</span></div></div>
  <button class="sm-tg" data-act="smlab" aria-pressed="${showL}"><i></i>Names</button></div>
  <div class="sm-svgw"><svg id="smsvg" viewBox="${V.x.toFixed(1)} ${V.y.toFixed(1)} ${V.w.toFixed(1)} ${V.h.toFixed(1)}" style="aspect-ratio:${L.W.toFixed(0)}/${L.H.toFixed(0)}" role="img" aria-label="Star map of ${C.name} topics">${defs}<rect x="${-L.W}" y="${-L.H}" width="${L.W * 3}" height="${L.H * 3}" fill="url(#smneb)" data-act="smsel" data-id=""/>${bg}${lines}${chLab}${nodes}</svg>
  <div class="sm-zoom"><button data-act="smzoom" data-id="in" aria-label="Zoom in">+</button><button data-act="smzoom" data-id="out" aria-label="Zoom out">−</button><button data-act="smzoom" data-id="fit" aria-label="Show everything">${ic('focus', 14)}</button></div></div>
  ${S_}
  <div class="sm-leg"><span><i style="background:${SM_COL.mastered}"></i>mastered</span><span><i style="background:${SM_COL.developing}"></i>developing</span><span><i style="background:${SM_COL.weak}"></i>weak</span><span><i class="o"></i>not started</span><span>size and glow = mastery</span><span><b class="sm-k"></b>prerequisite</span><span><b class="sm-k x"></b>across chapters</span><span><b class="sm-k req"></b>requires</span><span><b class="sm-k dep"></b>builds into</span></div></div>
 <div class="sec"><div class="sec-h"><h2 class="t-sec">All topics (${ns.length})</h2><span class="link">Tap to find on the map</span></div><div class="group">${C.worlds
   .map(w =>
     w.nodes
       .map(n => {
         const m = M[n.key];
         return `<button class="row sm-row${SM.sel === n.key ? ' on' : ''}" data-act="smsel" data-id="${n.key}"><span class="dot" style="background:${m.st === 'new' ? 'transparent' : SM_COL[m.st]};box-shadow:inset 0 0 0 1.5px ${m.st === 'new' ? 'var(--line-2)' : SM_COL[m.st]}"></span><span class="main-t"><span class="t">${n.name}</span><span class="s">${esc(w.title)} · ${SM_ST[m.st]}</span></span><span class="end"><span class="mastery"><span class="pct num" style="display:block">${m.n ? m.pct + '%' : '–'}</span><span class="bar course"><i style="width:${m.pct}%"></i></span></span></span></button>`;
       })
       .join('')
   )
   .join('')}</div></div>`;
}
function smRender() {
  const box = $('#smbox');
  if (box) {
    box.innerHTML = smHtml(S.course);
    smBind();
  } else go('courses');
}
function smSel(k) {
  SM.sel = k || null;
  if (k) {
    const L = smLayout(S.course),
      p = L.pos[k],
      V = SM.view;
    if (p && V && (p[0] < V.x + 50 || p[0] > V.x + V.w - 50 || p[1] < V.y + 50 || p[1] > V.y + V.h - 50)) {
      V.x = p[0] - V.w / 2;
      V.y = p[1] - V.h / 2;
    }
  }
  const y = scrollY;
  smRender();
  scrollTo(0, y);
  if (k) {
    const svg = $('#smsvg');
    if (svg) {
      const r = svg.getBoundingClientRect();
      if (r.bottom < 80 || r.top > innerHeight - 80) svg.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }
}
function smSetView(v, nw) {
  const L = smLayout(S.course);
  const V = SM.view;
  const w = Math.min(L.W * 1.3, Math.max(L.W * 0.18, nw));
  const h = (w * L.H) / L.W;
  const cx = v.x + v.w / 2,
    cy = v.y + v.h / 2;
  V.w = w;
  V.h = h;
  V.x = cx - w / 2;
  V.y = cy - h / 2;
  const svg = $('#smsvg');
  if (svg) svg.setAttribute('viewBox', `${V.x} ${V.y} ${V.w} ${V.h}`);
}
function smZoom(z) {
  const L = smLayout(S.course);
  if (!SM.view) SM.view = { cid: S.course, x: 0, y: 0, w: L.W, h: L.H };
  const V = SM.view;
  if (z === 'fit') {
    SM.view = { cid: S.course, x: 0, y: 0, w: L.W, h: L.H };
    return smRender();
  }
  const k = z === 'in' ? 0.65 : 1 / 0.65;
  smSetView(V, V.w * k);
  if (z === 'in' && SM.labels == null) {
    SM.labels = true;
    smRender();
  }
}
function smBind() {
  const svg = $('#smsvg');
  if (!svg) return;
  SM.pts.clear();
  svg.onpointerdown = e => {
    SM.pts.set(e.pointerId, [e.clientX, e.clientY]);
    const r = svg.getBoundingClientRect();
    if (SM.pts.size === 1) SM.drag = { x: e.clientX, y: e.clientY, v: { ...SM.view }, moved: false, r };
    else if (SM.pts.size === 2) {
      const [a, b] = [...SM.pts.values()];
      SM.drag = { pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), v: { ...SM.view }, moved: true, r };
    }
  };
  svg.onpointermove = e => {
    if (!SM.pts.has(e.pointerId)) return;
    SM.pts.set(e.pointerId, [e.clientX, e.clientY]);
    const d = SM.drag;
    if (!d) return;
    if (d.pinch && SM.pts.size >= 2) {
      const [a, b] = [...SM.pts.values()];
      const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
      smSetView(d.v, (d.v.w * d.pinch) / Math.max(20, dist));
      return;
    }
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    if (!d.moved) {
      d.moved = true;
      try {
        svg.setPointerCapture(e.pointerId);
      } catch (_) {}
    }
    const k = d.v.w / d.r.width;
    SM.view.x = d.v.x - dx * k;
    SM.view.y = d.v.y - dy * k;
    svg.setAttribute('viewBox', `${SM.view.x} ${SM.view.y} ${SM.view.w} ${SM.view.h}`);
  };
  svg.onpointerup = svg.onpointercancel = e => {
    SM.pts.delete(e.pointerId);
    const d = SM.drag;
    if (SM.pts.size === 0) {
      SM.drag = null;
      if (d && d.moved) SM.justDragged = Date.now();
    } else if (SM.pts.size === 1 && d && d.pinch) {
      const [q] = [...SM.pts.values()];
      SM.drag = { x: q[0], y: q[1], v: { ...SM.view }, moved: true, r: d.r };
    }
  };
  svg.onwheel = e => {
    e.preventDefault();
    const V = SM.view;
    const k = e.deltaY < 0 ? 0.85 : 1 / 0.85;
    smSetView(V, V.w * k);
  };
}
document.addEventListener('keydown', e => {
  const g = e.target.closest && e.target.closest('.sm-n');
  if (g && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    const k = g.dataset.id;
    smSel(k);
    const n = document.querySelector(`.sm-n[data-id="${k}"]`);
    if (n) n.focus({ preventScroll: true });
  }
});
