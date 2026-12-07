// ================= APPEARANCE / FX =================
function applyAppearance() {
  const r = document.documentElement;
  r.dataset.theme = S.appearance === 'paper' ? '' : S.appearance;
  if (S.appearance === 'paper') delete r.dataset.theme;
  r.style.setProperty('--course', `var(--c-${S.course})`);
  document.body.classList.toggle('calm', !!S.focus && false);
}
let AC = null;
function ac() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {}
  }
  if (AC && AC.state === 'suspended') AC.resume().catch(() => {});
  return AC;
}
function tone(f, t0, d, type = 'sine', v = 0.06) {
  const a = ac();
  if (!a) return;
  const o = a.createOscillator(),
    g = a.createGain();
  o.type = type;
  o.frequency.value = f;
  const t = a.currentTime + t0;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(g);
  g.connect(a.destination);
  o.start(t);
  o.stop(t + d + 0.05);
}
function sfx(k) {
  if (S.muted) return;
  try {
    if (k === 'good') {
      tone(880, 0, 0.12);
      tone(1320, 0.06, 0.16, 'sine', 0.045);
    } else if (k === 'bad') {
      tone(220, 0, 0.18, 'triangle', 0.05);
    } else if (k === 'done') {
      [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.3, 'sine', 0.05));
    } else if (k === 'tick') {
      tone(1400, 0, 0.03, 'square', 0.015);
    }
  } catch (e) {}
}
const fx = $('#fx'),
  cx = fx.getContext('2d');
let parts = [],
  fxOn = false;
function fxSize() {
  fx.width = innerWidth * devicePixelRatio;
  fx.height = innerHeight * devicePixelRatio;
}
addEventListener('resize', fxSize);
fxSize();
function sparkle(n = 60, x = innerWidth / 2, y = innerHeight * 0.35) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cs = getComputedStyle(document.documentElement);
  const cols = [cs.getPropertyValue('--gold').trim(), cs.getPropertyValue('--ink').trim()];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      s = 2 + Math.random() * 6;
    parts.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - 3,
      s: Math.random() * 3 + 2,
      c: cols[i % 2],
      life: 70 + Math.random() * 40
    });
  }
  if (!fxOn) {
    fxOn = true;
    requestAnimationFrame(tick);
  }
}
function tick() {
  const d = devicePixelRatio;
  cx.clearRect(0, 0, fx.width, fx.height);
  parts = parts.filter(p => p.life-- > 0);
  for (const p of parts) {
    p.vy += 0.18;
    p.vx *= 0.98;
    p.x += p.vx;
    p.y += p.vy;
    cx.globalAlpha = Math.min(1, p.life / 30);
    cx.fillStyle = p.c;
    cx.fillRect(p.x * d, p.y * d, p.s * d, p.s * d);
  }
  if (parts.length) requestAnimationFrame(tick);
  else {
    fxOn = false;
    cx.clearRect(0, 0, fx.width, fx.height);
  }
}
function toast(text, icon) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = (icon ? ic(icon, 16) : '') + `<span>${esc(text)}</span>`;
  const box = $('#toasts');
  while (box.children.length >= 2) box.firstElementChild.remove();
  box.appendChild(t);
  setTimeout(() => {
    t.style.transition = 'opacity .25s';
    t.style.opacity = 0;
  }, 2600);
  setTimeout(() => t.remove(), 2900);
}

// ---- emblem: rose curve that grows with level ----
const ROSE = [
  [2, 1],
  [3, 1],
  [5, 2],
  [7, 3],
  [7, 4]
];
function curve(stage, R = 52, cx = 0, cy = 0) {
  const [p, q] = ROSE[stage];
  const k = p / q;
  const T = Math.PI * q * ((p * q) % 2 ? 1 : 2);
  const N = 420 + stage * 260;
  let d = '',
    len = 0,
    px,
    py;
  for (let i = 0; i <= N; i++) {
    const t = (T * i) / N,
      r = R * Math.cos(k * t),
      x = cx + r * Math.cos(t),
      y = cy + r * Math.sin(t);
    d += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
    if (i) len += Math.hypot(x - px, y - py);
    px = x;
    py = y;
  }
  return { d, len: Math.ceil(len) };
}
function inkDefs() {
  return `<defs><linearGradient id="gilt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9C46A"/><stop offset=".5" stop-color="#B8850F"/><stop offset="1" stop-color="#F2D98B"/></linearGradient><linearGradient id="spec" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C4442B"/><stop offset=".35" stop-color="#B8850F"/><stop offset=".65" stop-color="#2F6B55"/><stop offset="1" stop-color="#2F55B7"/></linearGradient></defs>`;
}
function emblem(size, pct, opt = {}) {
  const lv = lvlInfo(S.xp).n,
    stg = opt.stage ?? stageOf(lv),
    ink = INKS.find(x => x.id === (opt.ink || S.ink)) || INKS[0];
  const c = size / 2,
    rr = c - 6,
    circ = 2 * Math.PI * rr;
  const cv = curve(stg, c - 22, c, c);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Your emblem, ${STAGES[stg][1].toLowerCase()}">${inkDefs()}${pct != null ? `<circle class="ring-bg" cx="${c}" cy="${c}" r="${rr}" fill="none" stroke-width="3"/><circle class="ring-fg" cx="${c}" cy="${c}" r="${rr}" fill="none" stroke-width="3" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - Math.min(1, pct))}" transform="rotate(-90 ${c} ${c})"/>` : ''}<path class="curve ${opt.draw ? 'draw' : ''}" style="--len:${cv.len}" d="${cv.d}" stroke="${ink.c}" stroke-width="${opt.sw || 1.25}"/></svg>`;
}

