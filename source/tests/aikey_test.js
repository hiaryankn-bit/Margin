// The AI key must never leave the device through sync or backups.
//   node tests/aikey_test.js
// The key lives in localStorage ('margin_ai' holds {prov, key, model, base}; 'margin_ai_key' is the legacy
// key-only entry, constant AIKEY). Part A reads the source: only tutor.js may touch those entries, and sync/backup
// code only serializes S. Part B loads the real modules in a vm with a fake localStorage / IndexedDB and a stubbed
// fetch, runs the real sync, backup and progress-code functions, and checks no recorded payload contains the key.
const fs = require('fs'),
  vm = require('vm'),
  path = require('path');
const root = path.join(__dirname, '..');
const mods = JSON.parse(fs.readFileSync(root + '/modules.json', 'utf8')).modules;
const src = m => fs.readFileSync(path.join(root, 'src', m + '.js'), 'utf8');
let fails = 0,
  checks = 0;
const ok = (c, m) => {
  checks++;
  if (!c) {
    fails++;
    console.log('FAIL', m);
  }
};

// ---------- A. static ----------
// Strip comments so prose mentioning the key doesn't count.
const code = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const KEYREF = /margin_ai\b|margin_ai_key|\bAIKEY\b|\bAICFG\b|\baiCfg\b|\btutKey\b/;
const touches = mods.filter(m => KEYREF.test(code(src(m))));
const readers = ['features/tutor']; // defines and owns the key
for (const m of touches) {
  if (readers.includes(m)) continue;
  // Other modules may only ask "is a key set?" (aiCfg()) or show the provider/model name. Never read .key.
  const c = code(src(m));
  ok(!/margin_ai|\bAIKEY\b|\bAICFG\b|\btutKey\b/.test(c), m + ' touches the key storage or tutKey()');
  ok(!/aiCfg\(\)\s*\.\s*key|aiCfg\(\)\)?\s*\.\s*key/.test(c), m + ' reads aiCfg().key');
}
ok(/AIKEY\s*=\s*'margin_ai_key'/.test(src('features/tutor')), "tutor.js defines AIKEY = 'margin_ai_key'");
// Sync and backup code must not reference the key at all.
for (const m of ['sync/sbsync', 'app/state', 'features/engine']) {
  const c = code(src(m));
  ok(!KEYREF.test(c), m + ' references the AI key');
  ok(
    !/Object\.keys\(localStorage|JSON\.stringify\(localStorage|localStorage\.length|localStorage\[/.test(c),
    m + ' serializes all of localStorage'
  );
}
// Everything sent to the sync server is built from sbDoc() (a copy of S), the session, or fixed strings.
const sb = code(src('sync/sbsync'));
ok(/const sbDoc = \(\) => JSON\.parse\(JSON\.stringify\(S\)\)/.test(sb), 'sbDoc() is a copy of S');
const bodies = [...sb.matchAll(/body:\s*([^\n]*)/g)].map(x => x[1]);
ok(bodies.length >= 5, 'found the request bodies in sbsync.js (' + bodies.length + ')');
for (const b of bodies) ok(!KEYREF.test(b) && !/localStorage/.test(b), 'sbsync body is clean: ' + b.trim());
// Backups store JSON.stringify(S) only.
ok(/data:\s*JSON\.stringify\(S\)/.test(code(src('features/engine'))), 'lpBackup stores JSON.stringify(S)');
ok(
  /encState\s*=\s*\(\)\s*=>\s*'MARGIN1\.'\s*\+\s*btoa\(unescape\(encodeURIComponent\(JSON\.stringify\(S\)\)\)\)/.test(
    code(src('app/modals'))
  ),
  'progress code encodes only S'
);
// No field of the default state is the key.
const sdef = code(src('app/state'));
ok(!/\bkey\s*:/.test(sdef.slice(sdef.indexOf('const DEF'), sdef.indexOf('let S'))), 'DEF() has no key field');

// ---------- B. runtime ----------
const SECRET = 'sk-ant-api03-SECRETSECRETSECRET-0123456789abcdef';
const LEGACY = 'sk-legacy-LEGACYLEGACY-9876543210';
const store = {};
const dummy = () =>
  new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === 'then' ? undefined : dummy()),
    apply: () => dummy(),
    construct: () => dummy(),
    set: () => true
  });
const sent = []; // every fetch: {url, method, body}
const idbPuts = []; // every record written to IndexedDB
const apiRows = {}; // fake server tables
function fakeIDB() {
  const stores = {};
  const req = fn => {
    const r = {};
    setTimeout(() => {
      r.result = fn();
      r.onsuccess && r.onsuccess({ target: r });
    }, 0);
    return r;
  };
  const db = {
    objectStoreNames: { contains: n => n in stores },
    createObjectStore: n => ((stores[n] = stores[n] || new Map()), { createIndex() {} }),
    transaction: () => ({
      objectStore: n => ({
        get: k => req(() => stores[n].get(k)),
        put: v => {
          idbPuts.push(JSON.stringify(v));
          stores[n].set(v.day != null ? v.day : v.id, v);
          return req(() => true);
        },
        getAll: () => req(() => [...stores[n].values()]),
        getAllKeys: () => req(() => [...stores[n].keys()]),
        delete: k => stores[n].delete(k)
      })
    })
  };
  return {
    open: () => {
      const r = {};
      setTimeout(() => {
        r.result = db;
        r.onupgradeneeded && r.onupgradeneeded();
        r.onsuccess && r.onsuccess();
      }, 0);
      return r;
    }
  };
}
const ctx = {
  console,
  Math,
  Date,
  JSON,
  Promise,
  setTimeout,
  clearTimeout,
  setInterval: () => 0,
  clearInterval() {},
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => {
      store[k] = String(v);
    },
    removeItem: k => {
      delete store[k];
    }
  },
  navigator: { userAgent: 'iPhone', onLine: true },
  document: dummy(),
  location: { href: '', search: '', hash: '' },
  innerWidth: 400,
  innerHeight: 800,
  devicePixelRatio: 2,
  scrollTo() {},
  addEventListener() {},
  matchMedia: () => ({ matches: false, addEventListener() {} }),
  requestAnimationFrame: () => 0,
  Audio: function () {},
  Image: function () {},
  history: dummy(),
  screen: {},
  performance: { now: () => 0 },
  URL,
  Blob: function () {},
  FileReader: function () {},
  AbortController,
  btoa: s => Buffer.from(s, 'binary').toString('base64'),
  atob: s => Buffer.from(s, 'base64').toString('binary'),
  indexedDB: fakeIDB(),
  fetch: async (url, opt = {}) => {
    sent.push({ url: String(url), method: opt.method || 'GET', body: opt.body == null ? '' : String(opt.body) });
    const j = x => ({ ok: true, status: 200, text: async () => JSON.stringify(x) });
    const u = String(url);
    if (u.includes('/rest/v1/progress')) {
      if ((opt.method || 'GET') === 'GET') return j(apiRows.progress ? [apiRows.progress] : []);
      const b = JSON.parse(opt.body);
      apiRows.progress = { ...(apiRows.progress || {}), ...b, rev: b.rev };
      return j([apiRows.progress]);
    }
    if (u.includes('/rest/v1/backups')) {
      if ((opt.method || 'GET') === 'GET') return j(apiRows.backups ? [{ id: 1, doc: apiRows.backups.doc }] : []);
      apiRows.backups = JSON.parse(opt.body);
      return j([apiRows.backups]);
    }
    return j({});
  }
};
ctx.window = ctx;
ctx.self = ctx;
vm.createContext(ctx);
// Load every module except boot.js (it starts timers and the UI), as the build would.
const loadErr = [];
for (const m of mods) {
  if (m === 'app/boot') continue;
  try {
    vm.runInContext(src(m), ctx, { filename: m });
  } catch (e) {
    loadErr.push(m + ': ' + e.message);
  }
}
const need = [
  'aiCfg',
  'sbSync',
  'sbBackupNow',
  'sbRestore',
  'lpBackup',
  'lpBackups',
  'encState',
  'flushCloud',
  'save',
  'merge'
];
const have = n => vm.runInContext('typeof ' + n, ctx) === 'function';
const missing = need.filter(n => !have(n));
ok(
  !missing.length,
  'real functions loaded: missing ' + missing.join(', ') + ' (load errors: ' + loadErr.join('; ') + ')'
);
if (loadErr.length) console.log('note: modules that failed to load in the harness:', loadErr.join('; '));
const run = s => vm.runInContext(s, ctx);

if (!missing.length) {
  (async () => {
    // The device holds an AI key, both in the current format and the legacy one.
    store.margin_ai = JSON.stringify({ prov: 'anthropic', key: SECRET, model: 'claude-sonnet-5-5', base: '' });
    store.margin_ai_key = LEGACY;
    ok(run('aiCfg()').key === SECRET, 'harness: aiCfg() sees the secret key');
    // aiCfg() leaves the legacy entry alone when the new one exists, so also test the migration path later.
    run("S.xp = 120; S.stats.ans = 7; S.mistakes.push({nk:'m135_x', at:1, q:'what is 2+2'}); S.course = 'chem'");
    run('save()');

    // Detector self-test: a leak in S, a body or a backup must be caught (guards against a vacuous test).
    const leaks = (txt, keys = [SECRET, LEGACY]) => keys.some(k => String(txt).includes(k));
    run("S.leakProbe = '" + SECRET + "'");
    ok(leaks(JSON.stringify(run('sbDoc()'))), 'detector self-test: a key placed in S is caught');
    run('delete S.leakProbe');
    ok(!leaks(JSON.stringify(run('S'))), 'S does not contain the key');

    // Sync: first device uploads, then a change syncs, then a daily backup is written.
    run(
      "SB.sess = {uid:'u1', at:'tok', rt:'rt', exp: Date.now() + 3600e3}; SB.lastBackup = 0; SB.rev = 0; SB.base = null"
    );
    await run("sbSync('test')");
    run('S.xp = 400; S.stats.ans = 20; save()');
    run('SB.lastBackup = 0');
    await run("sbSync('test')");
    // Positive control: if the key were in S, the recorded upload would contain it and the checks above would fail.
    const before = sent.length;
    run("S.leakProbe = '" + SECRET + "'; S.xp = 401; save()");
    await run("sbSync('test')");
    ok(
      sent.slice(before).some(r => leaks(r.body)),
      'positive control: a key placed in S is visible in the upload'
    );
    run('delete S.leakProbe; S.xp = 400; save()');
    sent.splice(before);
    await run("sbSync('test')");
    // Replace/restore paths and backup helpers.
    await run('sbBackupNow(sbDoc())');
    apiRows.backups = { doc: JSON.parse(JSON.stringify(run('S'))) };
    await run('sbBackups()');
    await run('sbRestore(1)');
    // Local daily backup (IndexedDB) and its reader.
    await run('lpBackup(true)');
    await new Promise(r => setTimeout(r, 30));
    const local = await run('lpBackups()');
    // Progress code (copy/paste between devices) and the Claude-storage cloud path.
    const code = run('encState()');
    const decoded = Buffer.from(code.slice(8), 'base64').toString('utf8');
    const cloudSets = [];
    run('dbRef = null');
    ctx.__db = { get: async () => ({ exists: false }), set: async v => cloudSets.push(JSON.stringify(v)) };
    run('dbRef = __db');
    await run('flushCloud()');

    const posts = sent.filter(r => r.method !== 'GET');
    ok(sent.length >= 4, 'sync made requests (' + sent.length + ')');
    ok(
      posts.some(r => r.url.includes('/progress')),
      'a progress upload was recorded'
    );
    ok(
      posts.some(r => r.url.includes('/backups')),
      'a server backup upload was recorded'
    );
    ok(idbPuts.length >= 1 && local.length >= 1, 'a local backup was written and read back');
    ok(cloudSets.length >= 1, 'the Claude-storage sync path ran');
    for (const r of sent) ok(!leaks(r.url + r.body), 'no key in ' + r.method + ' ' + r.url.replace(/\?.*/, ''));
    for (const p of idbPuts) ok(!leaks(p), 'no key in a local backup');
    for (const l of local) ok(!leaks(l.data), 'no key in a backup read back from IndexedDB');
    ok(!leaks(decoded) && !leaks(code), 'no key in the progress code');
    for (const c of cloudSets) ok(!leaks(c), 'no key in the Claude-storage copy');
    ok(!leaks(JSON.stringify(run('S'))), 'no key in S after all of that');
    for (const k of Object.keys(store))
      if (!['margin_ai', 'margin_ai_key'].includes(k)) ok(!leaks(store[k]), 'no key in localStorage entry ' + k);
    // Restoring a server backup (which could carry anything) must not delete or alter the local key.
    ok(run('aiCfg()').key === SECRET, 'sync and restore left the local key untouched');
    let total = 0;
    // Legacy-only device: the key migrates locally, still never into S or sync.
    delete store.margin_ai;
    store.margin_ai_key = LEGACY;
    total = sent.length;
    sent.length = 0;
    ok(run('aiCfg()').key === LEGACY && !('margin_ai_key' in store), 'legacy key migrates into margin_ai locally');
    run('S.xp = 500; save()');
    await run("sbSync('test')");
    for (const r of sent)
      ok(!leaks(r.url + r.body), 'legacy path: no key in ' + r.method + ' ' + r.url.replace(/\?.*/, ''));
    ok(!leaks(run('encState()')), 'legacy path: no key in the progress code');

    console.log(
      fails
        ? 'FAILURES ' + fails + ' of ' + checks
        : 'AI key tests passed (' + checks + ' checks; ' + (total + sent.length) + ' requests inspected)'
    );
    process.exit(fails ? 1 : 0);
  })().catch(e => {
    console.log('HARNESS ERROR', e && e.stack);
    process.exit(1);
  });
} else {
  console.log('FAILURES ' + fails);
  process.exit(1);
}
