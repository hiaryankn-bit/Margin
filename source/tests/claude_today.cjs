// Today screen: one next action from real planner data, for new, returning, exam-due, corrections,
// unfinished-mock and caught-up students. Synthetic data only, network blocked.
// Run: APP_DIR=<folder built with OUT=... python3 build_pwa.py> node tests/claude_today.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const APP = process.env.APP_DIR;
if (!APP) {
  console.error('Set APP_DIR to a built app folder');
  process.exit(2);
}
const URL = 'file://' + path.resolve(APP, 'index.html');
let browser, fails = 0;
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
    S.name = '';
    closeModal(true);
  });
  return p;
}
// Synthetic history: some answered topics, a few weak and overdue.
const SEED = `(() => {
  const ks = allNodes('m135').map(n => n.key);
  const t = today();
  ks.slice(0, 6).forEach((k, i) => {
    const a = lp(k);
    const h = i < 3 ? [0, 1, 0, 0, 1] : [1, 1, 1, 1, 1, 1];
    a.n = h.length; a.c = h.filter(Boolean).length; a.ms = h.length * 40000; a.msN = h.length; a.last = Date.now() - 5 * 864e5;
    a.fs = { S: 2, D: 5, t: t - 6 };
    S.srs[k] = { box: 1, due: t - 1, h, m: h.map(() => 0) };
    S.stars[k] = 1;
  });
  S.stats.ans = 33; S.stats.cor = 24; S.xp = 300;
  return ks;
})()`;
const NX = '.nextup';
async function primary(p) {
  return p.evaluate(sel => {
    const s = document.querySelector(sel);
    const b = s && s.querySelector('.btn-primary, .btn-secondary');
    return s && { text: s.innerText, act: b.dataset.act, id: b.dataset.id || '', t: b.dataset.t || '', type: b.dataset.type || '' };
  }, NX);
}
async function noOverflow(p, label) {
  const o = await p.evaluate(() => {
    const W = document.documentElement.clientWidth;
    const bad = [...document.querySelectorAll('#app *')].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width && (r.right > W + 1 || r.left < -1) && !el.closest('.heat,.kmap,.ctabs,.seg');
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
  await test('new student: start the first topic, with course, minutes and a reason', async () => {
    const p = await page();
    await p.evaluate(() => go('today'));
    const nx = await primary(p);
    const first = await p.evaluate(() => allNodes('m135')[0]);
    assert.equal(nx.act, 'plango');
    assert.equal(nx.t, 'learn');
    assert.equal(nx.id, first.key);
    assert.match(nx.text, /Study next/);
    assert.match(nx.text, new RegExp('Start ' + first.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(nx.text, /MATH 135 · about 12 min/);
    assert.match(nx.text, /Why:.*first topic/s);
    assert.doesNotMatch(await p.innerText('#app'), /Ready: 0%/);
    await p.click(NX + ' .btn-primary');
    assert.ok(await p.evaluate(() => document.body.classList.contains('focus') && (!!RD || !!LSN)), 'primary opens the lesson or round directly');
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  await test('returning student: top plan item, no duplicate prompt, time budget kept', async () => {
    const p = await page();
    await p.evaluate(SEED);
    await p.evaluate(() => go('today'));
    const nx = await primary(p);
    assert.equal(nx.act, 'plango');
    assert.match(nx.text, /MATH 135 · about \d+ min/);
    assert.match(nx.text, /Why: [A-Z]/);
    const top = await p.evaluate(() => planToday().items.filter(i => !i.done)[0].k);
    assert.equal(nx.id, top);
    assert.equal(await p.locator(`[data-act=plango][data-id="${top}"]`).count(), 1, 'top plan item appears once');
    assert.equal(await p.locator('.hero [data-act=review]').count(), 0, 'no second review button in the hero');
    assert.equal(await p.locator('[data-act=review]').count(), 1, 'smart review row kept');
    const dmin = p.locator('[data-act=dmin]');
    assert.equal(await dmin.count(), 1);
    assert.match(await dmin.getAttribute('aria-label'), /Study time a day: 45 minutes/);
    await dmin.click();
    assert.equal(await p.evaluate(() => S.dailyMin), 60);
    assert.match(await p.locator('[data-act=dmin]').innerText(), /60 min a day/);
    await p.click(NX + ' .btn-primary');
    assert.ok(await p.evaluate(() => !!RD || !!LSN || document.body.classList.contains('focus')), 'plan action starts');
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  await test('exam in 2 days: prepare for it first, guide kept, exam stays in Coming up', async () => {
    const p = await page();
    await p.evaluate(SEED);
    await p.evaluate(() => {
      const d = new Date();
      d.setDate(d.getDate() + 2);
      const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      S.exams = [{ id: 'x1', course: 'm135', title: 'Midterm 2 with a very long title that should wrap neatly on a phone screen', date: ds, worlds: [allNodes('m135')[0].world.key], kind: 'test' }];
      go('today');
    });
    const nx = await primary(p);
    assert.equal(nx.act, 'start');
    assert.equal(nx.type, 'exam');
    assert.match(nx.text, /Prepare for Midterm 2/);
    assert.match(nx.text, /in 2 days and you're about \d+% ready/);
    assert.equal(await p.locator(NX + ' [data-act=guide]').count(), 1);
    assert.match(await p.innerText('#app'), /Coming up/);
    await noOverflow(p, 'exam 390');
    await p.click(NX + ' .btn-primary');
    assert.equal(await p.evaluate(() => RD && RD.type), 'exam');
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  await test('corrections: due vs waiting rechecks are distinct; button runs the fix round', async () => {
    const p = await page();
    await p.evaluate(SEED);
    await p.evaluate(() => {
      S.dailyMin = 20;
      const k = allNodes('m135')[0].key;
      const q = single(k);
      const m = (extra, i) => ({ mid: 'm' + i, nk: k, prompt: q.prompt + ' #' + i, options: q.options, answer: q.answer, ...extra });
      S.mistakes = [m({}, 1), m({ recheckAt: Date.now() - 1000 }, 2), m({ recheckAt: Date.now() + 2 * 864e5 }, 3)];
      // keep the plan quiet so corrections lead
      planToday = () => ({ items: [], used: 0, budget: 20 });
      go('today');
    });
    const nx = await primary(p);
    assert.equal(nx.act, 'fix');
    assert.match(nx.text, /1 to correct · 1 ready for a delayed recheck/);
    const app = await p.innerText('#app');
    assert.match(app, /1 corrected, recheck later/);
    assert.match(app, /Not due yet/);
    assert.equal(await p.locator('[data-act=fix]').count(), 1, 'one corrections prompt');
    await p.click(NX + ' .btn-primary');
    assert.equal(await p.evaluate(() => RD && RD.type), 'fix');
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  await test('unfinished mock: resume is the next action, discard kept, shown once', async () => {
    const p = await page();
    await p.evaluate(SEED);
    await p.evaluate(() => {
      startMock('practice', 'm135');
      answer(RD.queue[0].answer);
      go('today');
    });
    const nx = await primary(p);
    assert.equal(nx.act, 'mockresume');
    assert.match(nx.text, /Resume /);
    assert.equal(await p.locator('[data-act=mockresume]').count(), 1);
    assert.equal(await p.locator('[data-act=mockdiscard]').count(), 1);
    await p.click(NX + ' .btn-primary');
    assert.equal(await p.evaluate(() => RD && RD.type), 'mock');
    await p.evaluate(() => go('today'));
    await p.click('[data-act=mockdiscard]');
    assert.notEqual((await primary(p)).act, 'mockresume');
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  await test('caught up: done for today, waiting rechecks named, keep-going is secondary', async () => {
    const p = await page();
    await p.evaluate(SEED);
    await p.evaluate(() => {
      const t = today();
      for (const k in S.srs) S.srs[k].due = t + 3;
      planToday = () => ({ items: [], used: 0, budget: 45 });
      const k = allNodes('m135')[0].key;
      const q = single(k);
      S.mistakes = [{ mid: 'w1', nk: k, prompt: q.prompt, options: q.options, answer: q.answer, recheckAt: Date.now() + 864e5 }];
      ensureDaily().xp = S.goal + 5;
      go('today');
    });
    const nx = await primary(p);
    assert.match(nx.text, /You're done for today/);
    assert.match(nx.text, /1 corrected mistake will be ready for a recheck later/);
    assert.equal(await p.locator(NX + ' .btn-primary').count(), 0, 'no primary push when the day is done');
    assert.equal(await p.locator('[data-act=fix]').count(), 0, 'nothing to correct yet');
    assert.match(await p.innerText('#app'), /recheck later/);
    for (const sel of ['[data-act=review]', '[data-act=sprint]', '[data-act=fc]', '[data-act=level]'])
      assert.equal(await p.locator('#app ' + sel).count(), 1, sel + ' kept');
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  await test('pending rewards, goals and streak survive the redesign', async () => {
    const p = await page();
    await p.evaluate(SEED);
    await p.evaluate(() => {
      S.pendingChests = ['R', 'C'];
      go('today');
    });
    assert.equal(await p.locator('[data-act=openpending]').count(), 1);
    assert.match(await p.innerText('#app'), /Today's goals/);
    await p.close();
  });
  for (const [w, h] of [[320, 568], [390, 844], [1280, 800]])
    await test(`layout ${w}px: next action above the fold, no overflow, long names, dark mode`, async () => {
      const p = await page(w, h);
      await p.evaluate(SEED);
      await p.evaluate(() => {
        S.name = 'Maximiliana-Alexandrina Featherstonehaugh-Cholmondeley';
        S.appearance = 'graphite';
        go('today');
      });
      const box = await p.locator(NX + ' .btn-primary').boundingBox();
      assert.ok(box && box.y + box.height <= h, `primary bottom ${box && box.y + box.height} > ${h}`);
      await noOverflow(p, `${w}px`);
      assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), 'graphite');
      const c = await p.evaluate(() => {
        const b = document.querySelector('.nextup .btn-primary');
        return [getComputedStyle(b).color, getComputedStyle(b).backgroundColor];
      });
      assert.notEqual(c[0], c[1]);
      await p.close();
    });
  await test('large text (200%) at 390px: no clipping of the next action', async () => {
    const p = await page(390, 844);
    await p.evaluate(SEED);
    await p.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
      go('today');
    });
    await p.addStyleTag({ content: '#app{zoom:1.5}' });
    await noOverflow(p, 'large text');
    const clip = await p.evaluate(() => {
      const b = document.querySelector('.nextup .btn-primary');
      return b.scrollHeight - b.clientHeight;
    });
    assert.ok(clip <= 1, 'button content clipped by ' + clip + 'px');
    await p.close();
  });
  await test('keyboard: the next action is reachable early and activates with Enter', async () => {
    const p = await page(390, 844);
    await p.evaluate(SEED);
    await p.evaluate(() => go('today'));
    let found = 0;
    for (let i = 1; i <= 12 && !found; i++) {
      await p.keyboard.press('Tab');
      if (await p.evaluate(() => document.activeElement && document.activeElement.matches('.nextup .btn-primary'))) found = i;
    }
    assert.ok(found, 'next action not reached within 12 tabs');
    const desc = await p.evaluate(() => {
      const b = document.activeElement;
      return document.getElementById(b.getAttribute('aria-describedby')).innerText;
    });
    assert.match(desc, /Why:/);
    await p.keyboard.press('Enter');
    assert.ok(await p.evaluate(() => !!RD || !!LSN || document.body.classList.contains('focus')), 'Enter starts it');
    results.push(`      (reached after ${found} Tab presses)`);
    await p.close();
  });
  await test('focus mode setting does not hide the next action', async () => {
    const p = await page();
    await p.evaluate(SEED);
    await p.evaluate(() => {
      S.focus = true;
      go('today');
    });
    assert.ok(await p.locator(NX + ' .btn-primary').isVisible());
    await p.close();
  });
  await test('every course renders Today with one next action and no page errors', async () => {
    const p = await page();
    await p.evaluate(SEED);
    const ids = await p.evaluate(() => readyCourses().map(c => c.id));
    for (const id of ids) {
      await p.evaluate(c => {
        S.course = c;
        go('today');
      }, id);
      assert.equal(await p.locator(NX).count(), 1, id);
      assert.equal(await p.locator(NX + ' .btn-primary, ' + NX + ' .btn-secondary').count(), 1, id);
    }
    assert.deepEqual(p.errs, []);
    results.push(`      (${ids.length} courses)`);
    await p.close();
  });
  await browser.close();
  console.log(results.join('\n'));
  console.log(fails ? `${fails} Today test(s) failed` : 'Today tests passed');
  process.exitCode = fails ? 1 : 0;
})();
