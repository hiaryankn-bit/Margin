# Margin architecture

Margin is a single-page app. The build concatenates the files listed in `modules.json`, in order, into one
`<script>` inside `shell4.html`. Every file shares one global scope, so **load order matters**: a file may use
anything defined in an earlier file at load time, and anything at all inside functions that run later.

## Layout

| Folder | What lives there | Owner |
| --- | --- | --- |
| `src/core/` | Shared helpers (`R`, `pick`, `mc`, `nq`, `sig`, fractions), and `texfix.js`, which renders LaTeX and caret notation everywhere | Architecture |
| `src/courses/` | One file per built-in course: topics, chapters and their question generators (`m135`, `m137`, `chem`, `phys`, `labs`) | Learning science |
| `src/questions/` | Extra question templates and formatting (`q8`, `proofs`, `variety`, `physx`, `examx`), and `examfmt.js`, which makes every course match its real test format. `examfmt` must load after every generator. Per-course extras live in `xtra_<course>.js` and `xtra_phys2.js`: extra generators, loaded before `examfmt` | Learning science |
| `src/lessons/` | Full lessons (`LX`), diagrams, "On your test" notes and traps | Learning science |
| `src/features/` | Tutor, mastery engine, tools, workspace maths, science tools, library, documents, PDF reader, course builder, star map, Learn mode. Per course: `wx_<course>.js` (written problems), `wn_<course>.js` ("On your test" notes). `wpractice.js` is written practice mode | AI systems / Interface |
| `src/sync/` | Account sync (Supabase): three-way merge, compare-and-swap writes, backups | Infrastructure |
| `src/app/` | The app shell: state and saving, router, screens (Today, Courses, Stats, Library), lessons, practice rounds, rewards, modals, the event dispatcher, boot | Interface |
| `tests/` | Browser and unit tests (see below) | QA |

**Extending a course.** Each squad adds topics in its own per-course files, through the extension hooks (`xAdd` for question generators, `WBANK.push` for written problems, `LXA` for lessons), rather than editing shared files such as `courses/*.js`, `written.js` or `examfmt.js`. That keeps squads out of each other's way and lets each file have one owner.

The two build scripts read `modules.json`:
- `python3 build_pwa.py` builds the installable app (GitHub Pages, phone, Mac app) into the repo root, or into `$OUT`.
- `python3 build.py` builds a single-file `index.html` here, which is what gets published as the Claude-hosted copy.

## Data

- **State** `S` is saved to `localStorage` on every change (`save()` in `app/state.js`). `merge()` cleans anything loaded from storage, files or sync.
- **Sync**: when signed in, `src/sync/sbsync.js` owns syncing. The `public.progress` row in Supabase is the source of truth. Each device keeps the last server copy (`base`) and its revision. A sync merges base, this device and the server: counters add each side's changes, timestamps take the later value, lists are unions by item with deletions honoured, and anything else goes to the side changed most recently. It then writes with `rev = expected` (compare-and-swap) and retries if another device wrote first. Row-level security limits each user to their own rows. Daily copies go to `public.backups`.
- Without an account, the old Claude-storage sync in `app/state.js` is used inside Claude.

## Tests (all run in CI before anything is published)

| Command (from `source/`) | Checks |
| --- | --- |
| `node test.js` | Every question generator, about 47,000 questions: answer present, no duplicate options, no NaN/undefined, option counts match each course's test format |
| `node tests/variety_test.js` | No topic gives fewer than 5 different questions in 60 draws (raise `MIN` as topics improve) |
| `node tests/answers_test.js` | Independent answer checks per course (`tests/answers/*.js`): each check recomputes the right answer from the question itself and compares it with the option the generator marked correct |
| `node tests/written_test.js` | Written problems are well-formed (marks, reference answers, rubric) and each course meets its minimum count |
| `node tests/aikey_test.js` | The AI key never leaves the device: only `tutor.js` touches it, and the real sync, backup and progress-code functions never put it in a request, backup or `S` |
| `node test_mathx.js` | Workspace maths: derivatives (radians and degrees) and step checks |
| `node tests/merge_test.js` | Sync merge rules |
| `python3 tests/smoke_e2e.py` | Real browser: every topic plays a question right and wrong, every lesson page opens, every screen renders, no page errors |
| `python3 tests/sync_e2e.py` | Real browser, two devices and a mock Supabase: sign-up, adopting progress, live changes, offline on both, no double counting, token refresh, relaunch, backups |

Browser tests need `pip install playwright` and Chrome; set `APP_DIR` to a folder built with `OUT=... python3 build_pwa.py`, and `CHROME` if Chrome isn't at `/usr/bin/google-chrome`.

## Rules for every contributor, human or agent

1. **One owner per module.** Work only in the folders your task names. If a change needs another module, say so in the task and let its owner make it.
2. **Every change goes through the tests.** CI runs all of the above; nothing is published unless they pass. A feature isn't done because it runs once.
3. **New behaviour needs a test** in the matching suite, and new topics must pass the variety check.
4. **Never copy course materials** into the repo. Questions and lessons are written fresh; course files stay private.
5. **Never put secrets in the repo.** The Supabase publishable key is designed to be public (row-level security protects the data); secret keys, API keys and passwords never go in code.
6. **Pull and rebase before pushing**, and never force-push over someone else's work.
7. **Formatting:** Prettier (`--print-width 120 --single-quote --arrow-parens avoid --trailing-comma none --quote-props preserve`).
