// Statistics screen: accuracy vs mastery with sample sizes, untested vs weak, evidence-gated trends,
// unaided performance and retention, legacy answers never counted as unaided, practice links work.
// Synthetic data only, network blocked.
// Run: APP_DIR=<folder built with OUT=... python3 build_pwa.py> node tests/claude_stats.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const APP = process.env.APP_DIR;
if (!APP) {
  console.error('Set APP_DIR to a built app folder');
  process.exit(2);
}
const URL = 'file://' + path.resolve(APP, 'index.html');
let browser,
  fails = 0;
const results = [];
async function page(w = 390, h = 844) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message));
  await p.route('**/*', r => (r.request().url().startsWith('file:') ? r.continue() : r.abort()));
  await p.goto(URL);
  await p.waitForFunction(() => typeof S === 'object' && typeof go === 'function');
  await p.evaluate(() => {
    localStorage.clear();
    S.v4seen = true;
    S.seenVer = APP_VER;
    S.myCourses = COURSES.map(c => c.id);
    S.course = 'm135';
    closeModal(true);
  });
  return p;
}
// Seed one topic. h = results; flags = per-attempt assistance bits (null = legacy, no flags);
// tracked = give attempts real timestamped ids `gapH` hours apart.
const seedFn = `window.seed = (k, h, { flags = null, tracked = false, gapH = 30 } = {}) => {
  const a = lp(k), t = today(), now = Date.now();
  a.n = h.length; a.c = h.filter(Boolean).length; a.ms = h.length * 30000; a.msN = h.length;
  a.fs = { S: 3, D: 5, t: t - 2 };
  const s = { box: 1, due: t + 2, h: h.slice() };
  if (flags) s.m = flags.slice();
  s.attemptIds = tracked
    ? h.map((_, j) => (now - (h.length - j) * gapH * 36e5) + '-t' + j)
    : h.map((v, j) => 'legacy-' + j + '-' + v);
  if (!tracked && !flags) delete s.attemptIds;
  S.srs[k] = s;
  S.stars[k] = 1;
};`;
const text = p => p.innerText('#app');
const sec = (p, title) =>
  p.evaluate(t => {
    const h = [...document.querySelectorAll('.stv h2.t-sec')].find(x => x.textContent.trim().startsWith(t));
    return h ? h.closest('.sec').innerText : null;
  }, title);
async function noOverflow(p, label) {
  const o = await p.evaluate(() => {
    const W = document.documentElement.clientWidth;
    const bad = [...document.querySelectorAll('#app *')].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width && (r.right > W + 1 || r.left < -1) && !el.closest('.heat,.seg');
    });
    return { sw: document.documentElement.scrollWidth, W, bad: bad.slice(0, 3).map(e => e.className || e.tagName) };
  });
  assert.ok(o.sw <= o.W && !o.bad.length, `${label}: horizontal overflow ${JSON.stringify(o)}`);
}
async function test(name, fn) {
  try {
    await fn();
    results.push('pass  ' + name);
  } catch (e) {
    fails++;
    results.push('FAIL  ' + name + '\n      ' + String(e.message).split('\n')[0]);
  }
}
(async () => {
  browser = await chromium.launch();
  await test('empty history: no invented numbers, nothing called weak', async () => {
    const p = await page();
    await p.evaluate(() => go('stats'));
    const g = await sec(p, 'MATH 135 at a glance');
    assert.match(g, /Accuracy\n–\nNo answers yet/);
    assert.match(g, /On your own\n–\nNo unaided answers recorded yet/);
    assert.match(g, /Mastery\n–/);
    assert.match(await sec(p, 'Needs work'), /No weak topics, because nothing has been tested yet/);
    assert.match(await sec(p, 'What improved'), /Nothing to compare yet/);
    assert.match(await sec(p, 'Not started'), /Untested, not weak/);
    assert.equal(await sec(p, 'Insights'), null);
    assert.equal(await sec(p, 'Memory'), null);
    assert.equal(await sec(p, 'Topics'), null);
    assert.match(await text(p), /A weekly comparison appears once both of the last two weeks have 20\+ answers/);
    await p.click('[data-act=plango][data-t=learn]');
    assert.ok(await p.evaluate(() => document.body.classList.contains('focus')), 'Start opens the first untested topic');
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  await test('sparse legacy history: accuracy shown with n, legacy answers not counted as unaided', async () => {
    const p = await page();
    await p.evaluate(seedFn);
    await p.evaluate(() => {
      const ks = allNodes('m135').map(n => n.key);
      seed(ks[0], [0, 0]); // legacy, no flags, too few answers for a confident estimate
      seed(ks[1], [1, 1, 0], { flags: [0, 0, 0] }); // flags but legacy ids: still not trackable
      go('stats');
    });
    const g = await sec(p, 'MATH 135 at a glance');
    assert.match(g, /Accuracy\n40%\nMeasured\. 2 of 5 answers, including ones with hints/);
    assert.match(g, /On your own\n–\nNo unaided answers recorded yet\. 5 earlier answers were recorded before help tracking and aren't counted/);
    assert.match(g, /Mastery\n\d+%\nEstimate\. Average of 2 practised topics\. Untested topics aren't counted/);
    assert.match(g, /Coverage\n2 \/ (\d+)/);
    const nw = await sec(p, 'Needs work');
    assert.match(nw, /Weak/);
    assert.match(nw, /few answers/);
    assert.match(nw, /Right 0 of 2\. Mastery estimate \d+% \(likely \d+–\d+%\)/);
    const ns = await sec(p, 'Not started');
    const unt = await p.evaluate(() => allNodes('m135').length - 2);
    assert.match(ns, new RegExp(unt + ' topics with no answers yet'));
    assert.match(await sec(p, 'What improved'), /No trend yet/);
    assert.doesNotMatch(await text(p), /Remembered after a day/);
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  await test('extensive history: unaided %, measured delayed recall, trends, assisted excluded', async () => {
    const p = await page();
    await p.evaluate(seedFn);
    const exp = await p.evaluate(() => {
      const ks = allNodes('m135').map(n => n.key);
      // improving topic, all unaided, 30 h apart
      seed(ks[3], [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1], { flags: Array(12).fill(0), tracked: true });
      // weak topic: half the attempts assisted (bit 4), half hinted (bit 1)
      seed(ks[0], [0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], { flags: [4, 1, 0, 0, 4, 0, 1, 0, 4, 0, 0, 0], tracked: true });
      // fine topic, close together (no delayed pairs), unaided
      seed(ks[5], [1, 1, 1, 1, 1, 1], { flags: Array(6).fill(0), tracked: true, gapH: 1 });
      S.stats.fixed = 3;
      const k = ks[0],
        q = single(k);
      S.mistakes = [{ mid: 'a', nk: k, prompt: q.prompt, options: q.options, answer: q.answer }];
      go('stats');
      return { weak: REG[ks[0]].name, up: REG[ks[3]].name, k0: ks[0] };
    });
    const g = await sec(p, 'MATH 135 at a glance');
    // unaided: topic3 12 (8 ok) + topic0 7 with flags 0 (ok at idx 8? flag 4 -> excluded; ok idx none) + topic5 6 (6 ok)
    // topic0 unaided indexes: 2,3,5,7,9,10,11 -> all 0 -> 7 answers, 0 right. Total 25, right 14 -> 56%
    assert.match(g, /On your own\n56%\nMeasured\. 14 of 25 recent answers with no hint, retry or correction/);
    assert.match(g, /Accuracy\n\d+%\nMeasured\. 17 of 30 answers/);
    const imp = await sec(p, 'What improved');
    assert.match(imp, new RegExp(exp.up + '\\n1/5 on your earliest recorded answers, 5/5 on your latest five \\(12 answers\\)'));
    // delayed pairs: topic3 prev ok & tracked & 30h: idx5..11 => 7 pairs all kept; topic0: prev ok idx1 -> idx2 unaided wrong (pair, lost);
    // idx4 ok -> idx5 unaided wrong (pair, lost); idx8 ok -> idx9 wrong (pair, lost). topic5 gaps 1h: none. => 7 of 10 = 70%
    assert.match(imp, /Remembered after a day or more: 70%\nMeasured\. 7 of 10 times/);
    assert.match(imp, /3 past mistakes corrected/);
    const nw = await sec(p, 'Needs work');
    assert.match(nw, new RegExp(exp.weak));
    assert.match(nw, /Review 1 mistake/);
    // practice link starts a round on that topic
    await p.click(`.stv [data-act=practise][data-id="${exp.k0}"]`);
    assert.deepEqual(await p.evaluate(() => RD && [RD.type, RD.queue[0].nk]), ['node', exp.k0]);
    await p.evaluate(() => go('stats'));
    await p.click(`.stv [data-act=topic][data-id="${exp.k0}"]`);
    assert.ok(await p.evaluate(() => $('#modal').classList.contains('show')), 'Details opens the topic sheet');
    await p.evaluate(() => go('stats'));
    await p.click('.stv [data-act=fix]');
    assert.equal(await p.evaluate(() => RD && RD.type), 'fix');
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  await test('weekly comparison only with 20+ answers in both weeks', async () => {
    const p = await page();
    await p.evaluate(() => {
      for (let i = 0; i < 14; i++) S.hist[dayStr(dayOffset(-i))] = { q: 5, c: i < 7 ? 4 : 2, xp: 0, ms: 60000 };
      S.stats.ans = 70;
      S.stats.cor = 42;
      go('stats');
    });
    assert.match(await text(p), /Last 7 days: 80% right of 35\. The 7 days before: 40% of 35\. Up\./);
    await p.evaluate(() => {
      for (let i = 7; i < 14; i++) S.hist[dayStr(dayOffset(-i))] = { q: 2, c: 1 };
      go('stats');
    });
    assert.match(await text(p), /appears once both of the last two weeks have 20\+ answers \(now 35 and 14\)/);
    await p.close();
  });
  await test('course switch stays on Statistics, by mouse and keyboard; compare table separates untested', async () => {
    const p = await page();
    await p.evaluate(seedFn);
    await p.evaluate(() => {
      seed(allNodes('m135')[0].key, [1, 0, 1]);
      seed(allNodes('m137')[0].key, [1, 1, 1]);
      go('stats');
    });
    const cmp = await sec(p, 'Compare courses');
    assert.match(cmp, /CHEM 120 not started\n–\n–\n0\/\d+/);
    await p.focus('.seg [data-stats-course=m137]');
    await p.keyboard.press('Enter');
    assert.deepEqual(await p.evaluate(() => [VIEW.name, S.course]), ['stats', 'm137']);
    assert.ok(await p.evaluate(() => document.activeElement.dataset.statsCourse === 'm137' && document.activeElement.getAttribute('aria-pressed') === 'true'), 'focus kept on the chosen course');
    assert.match(await sec(p, 'MATH 137 at a glance'), /Coverage\n1 \//);
    await p.click('.stv .tr[data-stats-course=m135]');
    assert.deepEqual(await p.evaluate(() => [VIEW.name, S.course]), ['stats', 'm135']);
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  for (const [w, h] of [[320, 568], [390, 844], [1280, 800]])
    await test(`layout ${w}px: no overflow with long names, dark mode, buttons reachable`, async () => {
      const p = await page(w, h);
      await p.evaluate(seedFn);
      await p.evaluate(() => {
        const ks = allNodes('m135').map(n => n.key);
        REG[ks[0]].name = 'Extraordinarily Long Synthetic Topic Name About Modular Arithmetic Inverses';
        seed(ks[0], [0, 0, 1, 0, 0, 0], { flags: Array(6).fill(0), tracked: true });
        seed(ks[1], [1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0], { flags: Array(12).fill(0), tracked: true });
        S.appearance = 'graphite';
        go('stats');
      });
      await noOverflow(p, `${w}px`);
      assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), 'graphite');
      const sz = await p.locator('.stv [data-act=practise]').first().boundingBox();
      assert.ok(sz.height >= 36, 'practise button at least 36px tall');
      assert.deepEqual(p.errs, []);
      await p.close();
    });
  await test('large text (200%): no overflow, keyboard reaches a practice action', async () => {
    const p = await page(390, 844);
    await p.evaluate(seedFn);
    await p.evaluate(() => {
      seed(allNodes('m135')[0].key, [0, 0, 1, 0]);
      document.documentElement.style.fontSize = '200%';
      go('stats');
    });
    await p.addStyleTag({ content: '#app{zoom:1.5}' });
    await noOverflow(p, 'large text');
    let hit = 0;
    for (let i = 1; i <= 30 && !hit; i++) {
      await p.keyboard.press('Tab');
      if (await p.evaluate(() => document.activeElement && document.activeElement.matches('.stv [data-act=practise]'))) hit = i;
    }
    assert.ok(hit, 'practise button not reached by Tab');
    await p.keyboard.press('Enter');
    assert.equal(await p.evaluate(() => RD && RD.type), 'node');
    results.push(`      (practise reached after ${hit} Tab presses)`);
    await p.close();
  });
  await browser.close();
  console.log(results.join('\n'));
  console.log(fails ? `${fails} Statistics test(s) failed` : 'Statistics tests passed');
  process.exitCode = fails ? 1 : 0;
})();
