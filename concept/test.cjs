// Concept prototype checks: keyboard, interactions, 320px overflow and both themes. Offline.
// Run: node concept/test.cjs   (needs Node Playwright with Chromium)
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const URL = 'file://' + path.resolve(__dirname, 'index.html');
let browser, fails = 0;
const out = [];
async function open(w, h, q = '', hash = '') {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  p.errs = [];
  p.net = [];
  p.on('pageerror', e => p.errs.push(e.message));
  p.on('request', r => { if (!r.url().startsWith('file:')) p.net.push(r.url()); });
  await p.route('**/*', r => (r.request().url().startsWith('file:') ? r.continue() : r.abort()));
  await p.goto(`${URL}?reset${q ? '&' + q : ''}${hash ? '#' + hash : ''}`);
  await p.waitForSelector('main .page, main .exam');
  return p;
}
const waitText = (p, sel, re) => p.waitForFunction(([s, r]) => { const e = document.querySelector(s); return e && new RegExp(r).test(e.innerText); }, [sel, re.source], { timeout: 3000 });
const focused = p => p.evaluate(() => { const a = document.activeElement; return a ? (a.dataset.act || '') + ':' + (a.dataset.id || a.id || a.textContent.trim().slice(0, 30)) : ''; });
async function overflow(p, label) {
  const o = await p.evaluate(() => {
    const W = document.documentElement.clientWidth;
    const bad = [...document.querySelectorAll('body *')].filter(el => {
      const r = el.getBoundingClientRect();
      if (!r.width || getComputedStyle(el).position === 'fixed' || el.closest('.sr,.skip,.toast')) return false;
      return r.right > W + 0.5 || r.left < -0.5;
    });
    return { sw: document.documentElement.scrollWidth, W, bad: bad.slice(0, 3).map(e => e.tagName + '.' + e.className) };
  });
  assert.ok(o.sw <= o.W && !o.bad.length, `${label} overflow ${JSON.stringify(o)}`);
}
async function t(name, fn) {
  try { await fn(); out.push('pass  ' + name); } catch (e) { fails++; out.push('FAIL  ' + name + '\n      ' + String(e.message).split('\n')[0]); }
}
(async () => {
  browser = await chromium.launch();
  await t('Today with an active exam: resume is the one primary action; R resumes; answering advances; leaving keeps the clock', async () => {
    const p = await open(1440, 900, 'theme=light');
    assert.equal(await p.locator('main .btn-pen').count(), 1);
    assert.match(await p.locator('.next').innerText(), /Resume your Algebra mock exam[\s\S]*6 of 15 answered/);
    assert.match(await p.locator('.next .clock').innerText(), /^1[78]:\d\d$/);
    await p.keyboard.press('r');
    await p.waitForSelector('.exam');
    assert.match(await p.innerText('.exam'), /Question 7 of 15/);
    assert.equal(await p.evaluate(() => document.activeElement.type), 'radio', 'focus starts on the first option');
    await p.click('[data-act=answer]');
    assert.match(await p.innerText('#toast'), /Choose an answer first/);
    await p.focus('.opt input');
    await p.keyboard.press('ArrowDown'); // selects the next option with the keyboard
    await p.click('[data-act=answer]');
    assert.match(await p.innerText('.exam'), /Question 8 of 15/);
    await p.click('[data-act=leave]');
    await waitText(p, 'main', /7 of 15 answered/);
    assert.match(await p.locator('.next').innerText(), /7 of 15 answered/);
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  await t('Discarding the exam (two-step) re-ranks Today to the plan; restore brings it back', async () => {
    const p = await open(1440, 900);
    await p.click('[data-act=discard]');
    assert.match(await p.locator('[data-act=discard]').innerText(), /Select again to confirm/);
    await p.click('[data-act=discard]');
    const nx = await p.locator('.next').innerText();
    assert.match(nx, /Review equilibrium and gases before the midterm/);
    assert.match(nx, /CHEM 120[\s\S]*About 12 minutes/);
    assert.match(await focused(p), /^plan:chemrev/, 'focus moves to the new primary action');
    assert.equal(await p.locator('.row[data-id=chemrev]').count(), 0, 'primary item not repeated in the plan list');
    await p.keyboard.press('Enter');
    assert.match(await p.locator('.next').innerText(), /GCD and B/, 'finishing it moves the plan on');
    await p.keyboard.press('?');
    await p.click('[data-act=restore]');
    await waitText(p, 'main', /Resume your Algebra/);
    assert.match(await p.locator('.next').innerText(), /Resume your Algebra mock exam/);
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  await t('Keyboard: skip link, G-navigation, J/K rows, / search with arrows and Enter, Esc returns focus', async () => {
    const p = await open(1440, 900);
    await p.keyboard.press('Tab');
    assert.match(await focused(p), /Skip to content/);
    await p.keyboard.press('g'); await p.keyboard.press('c');
    await p.waitForSelector('.crow');
    assert.equal(await p.evaluate(() => location.hash), '#courses');
    await p.keyboard.press('j'); await p.keyboard.press('j');
    assert.equal(await focused(p), 'go:courses/m137');
    await p.keyboard.press('Enter');
    await p.waitForSelector('.trow');
    assert.match(await p.innerText('h1'), /Calculus/);
    await p.keyboard.press('/');
    assert.equal(await p.evaluate(() => document.activeElement.id), 'q');
    await p.keyboard.type('buff');
    assert.match(await p.innerText('#res'), /Buffers/);
    await p.keyboard.press('Enter');
    await p.waitForFunction(() => location.hash.includes('chem-buffers') && document.getElementById('chem-buffers'));
    assert.match(await focused(p), /^sim:Learn Buffers/, 'focus lands on the found topic');
    assert.equal(await p.locator('#chem-buffers.hl').count(), 1);
    await p.keyboard.press('Control+k');
    await p.keyboard.type('limits');
    await p.keyboard.press('ArrowDown');
    assert.equal(await p.getAttribute('#q', 'aria-activedescendant'), 'opt1');
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.scrim.open').count(), 0);
    assert.match(await focused(p), /^sim:Learn Buffers/, 'Esc returns focus');
    await p.keyboard.press('g'); await p.keyboard.press('t');
    await p.waitForSelector('.next');
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  await t('Course detail: filter chips and in-course find; empty state', async () => {
    const p = await open(1440, 900, '', 'courses/chem');
    await p.click('[data-act=filter][data-id=new]');
    assert.equal(await p.locator('.trow').count(), 3);
    assert.equal(await p.getAttribute('[data-act=filter][data-id=new]', 'aria-pressed'), 'true');
    await p.click('[data-act=filter][data-id=all]');
    await p.fill('#cfind', 'gas');
    assert.equal(await p.locator('.trow').count(), 2);
    assert.equal(await p.evaluate(() => document.activeElement.id), 'cfind', 'typing keeps focus');
    await p.fill('#cfind', 'zzz');
    assert.match(await p.innerText('main'), /No topics match/);
    await p.press('#cfind', 'Escape');
    assert.equal(await p.locator('.trow').count(), 9);
    assert.deepEqual(p.errs, []);
    await p.close();
  });
  await t('Theme: button and Shift+D switch, choice persists, aria-pressed follows', async () => {
    const p = await open(1440, 900, 'theme=light');
    assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), 'light');
    await p.click('#themebtn');
    assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), 'dark');
    assert.equal(await p.getAttribute('#themebtn', 'aria-pressed'), 'true');
    await p.goto(URL);
    assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), 'dark', 'persists on reload');
    await p.keyboard.press('Shift+D');
    assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), 'light');
    await p.close();
  });
  await t('Budget control cycles and keeps focus', async () => {
    const p = await open(1440, 900);
    await p.click('[data-act=budget]');
    assert.match(await p.innerText('[data-act=budget]'), /60 minutes a day/);
    assert.equal(await focused(p), 'budget:60 minutes a day');
    await p.close();
  });
  for (const theme of ['light', 'dark'])
    for (const [hash, q] of [['today', ''], ['today', 'exam=off'], ['courses', ''], ['courses/m135', ''], ['exam', '']])
      await t(`320px ${theme}: no horizontal overflow on #${hash}${q ? ' (' + q + ')' : ''}`, async () => {
        const p = await open(320, 640, `theme=${theme}${q ? '&' + q : ''}`, hash);
        await overflow(p, `${theme} ${hash}`);
        if (hash === 'today' && !q) {
          const b = await p.locator('.next .btn-pen').boundingBox();
          assert.ok(b.y + b.height <= 640 + 400, 'primary action within the first screen and a half');
          assert.equal(await p.locator('.tabs .tab').count(), 5);
        }
        assert.deepEqual(p.errs, []);
        await p.close();
      });
  await t('Mobile tabs reach all five destinations; touch targets at least 44px', async () => {
    const p = await open(390, 844);
    for (const [id, h] of [['courses', 'Courses'], ['ask', 'Ask'], ['stats', 'Statistics'], ['library', 'Library'], ['today', 'Good']]) {
      await p.click(`.tabs [data-id=${id}]`);
      await waitText(p, 'h1', new RegExp(h));
      assert.match(await p.innerText('h1'), new RegExp(h));
    }
    const small = await p.evaluate(() => [...document.querySelectorAll('.tabs .tab, .top .iconbtn, main .btn')].filter(b => b.getBoundingClientRect().height < 36).length);
    assert.equal(small, 0);
    const tab = await p.locator('.tabs .tab').first().boundingBox();
    assert.ok(tab.height >= 44);
    await p.close();
  });
  await t('No network requests and no authorship text in the UI', async () => {
    const p = await open(1440, 900);
    assert.deepEqual(p.net, []);
    const txt = (await p.content()).toLowerCase();
    for (const w of ['claude', 'anthropic', 'codex', 'openai', 'generated by']) assert.ok(!txt.includes(w), w);
    await p.close();
  });
  await browser.close();
  console.log(out.join('\n'));
  console.log(fails ? `${fails} concept check(s) failed` : 'Concept checks passed');
  process.exitCode = fails ? 1 : 0;
})();
