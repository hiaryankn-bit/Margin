READY: C2 · Statistics, ready for Codex review

# Claude handoff

## Latest status

| Field | Value |
| --- | --- |
| Phase | C2 · Statistics (complete) |
| Date (America/Toronto) | 2026-12-14, finished about 16:05 EST |
| State | READY |
| Usage | The weekly allowance percentage isn't visible in this session. This session's running total went from $6.55 to about $8.54 during C2; that is a session cost, not a weekly percentage. No overages, no parallel agents. |
| Next step | Owner asked for a separate, local Today and Courses design concept next. C3 waits for owner approval. |

### Where this work happened

- Same checkout and branch as C1: `claude/fervent-bohr-fkajtr`.
- At the owner's request, the baseline patch is now committed separately as `7a2562a` ("Apply owner's baseline patch"). It isn't Claude's work, and it was pushed with C1.
- C2 is committed locally and **not pushed**, as the owner asked for this batch.

### Source commits for review

Range since the previous handoff (`4ec92ae`): `4ec92ae..43bee92`. It also contains the owner-requested baseline commit `7a2562a`, which isn't Claude's work. Review only:

- `43bee92` C2 Statistics: what improved and what needs work

### Changed files

- `source/src/app/stats-view.js`
- `source/tests/claude_stats.cjs` (new)
- `CLAUDE_HANDOFF.md`

### What changed on Statistics

- **Course at a glance:**
  - Accuracy is measured: "c of n answers, including ones with hints".
  - On your own is measured, from unaided recent answers, and shown from 5 answers.
  - Mastery is an estimate, averaged over practised topics only.
  - Coverage shows practised of total topics.
  - Every figure says whether it is measured or an estimate, and carries its sample size.
- **What counts as unaided.** An attempt counts only if it has a non-legacy `attemptIds` entry and assistance flags `m` with no hint (bit 1) and no assist (bit 4). Legacy answers, without ids or flags, are counted and named ("N earlier answers … aren't counted"), never treated as unaided.
- **What improved**, shown only with evidence:
  - Per-topic trend: 10+ answers and a change of 2 or more out of 5.
  - Measured delayed recall: a tracked correct answer, then the next unaided answer on the same topic 20+ hours later. Shown from 5 such pairs; before that, the count so far is shown.
  - Corrected mistakes.
  - Otherwise a note says what's needed for a trend.
- **Needs work:**
  - Weak topics (measured low), Slipping (trend), and Fading (memory-model estimate, labelled as such).
  - Each row shows right c of n, the mastery estimate with its range, and a "few answers" tag when confidence is low.
  - Actions use existing handlers: Practise (`practise`), Guided (`guided`, only when a weak prerequisite exists) and Details (`topic`). A "Review N mistakes" link (`fix`) appears when corrections are ready.
- **Not started** is a separate section ("Untested, not weak") with a Start button (`plango`, learn).
- **Topic table:** Right (n), Mastery ± range, Recall (only from 50% mastery). Long names wrap.
- **All courses:**
  - Accuracy with its n.
  - Compare courses: averages practised topics only, and "not started" courses show "–" instead of 0%.
  - Week-over-week accuracy only when both weeks have 20+ answers.
  - Activity, 14-day chart and records are kept.
  - "Mastery by course" was removed: it averaged untested topics as 0%, which made untouched courses look weak.
- **Course switching stays on Statistics.** It uses `data-stats-course`, with a click listener in stats-view.js. The shared `course` action opens Courses, which is why Statistics no longer calls `intelHtml()` and `analyticsHtml()`. Insights (`insights()`) and Memory (`memoryHtml()`) are reused unchanged. Focus returns to the chosen course button.
- No grades are shown: AI-marked work (`S.graded`) is left out of Statistics.
- The only new CSS is one `<style>` block scoped to `.stv`.

### Tests run (from `source/`)

| Command | Result |
| --- | --- |
| `OUT=<fresh tmp dir with fonts, icons, lib copied> python3 build_pwa.py` | built, 2115 KB |
| `APP_DIR=$OUT node tests/claude_stats.cjs` | 9/9 pass |
| `APP_DIR=$OUT node tests/claude_today.cjs` | pass (C1 regression) |
| `node test.js` | 48208 checked, 0 errors |
| `node tests/merge_test.js`, `sync_race.cjs`, `aikey_test.js`, `variety_test.js` | pass |
| one-off: Statistics in all 6 courses at 320px | no overflow, no page errors |

`claude_stats.cjs` covers:

- an empty history, with no invented numbers
- a sparse legacy history, where legacy answers are excluded from "on your own"
- an extensive history, with hand-computed expectations: 14 of 25 unaided = 56%, delayed recall 7 of 10 = 70%, and assisted answers excluded
- practice links clicked: Practise starts a round on that topic, Details opens the sheet, Review mistakes starts the fix round
- the weekly-comparison minimum
- course switching by mouse and keyboard (Enter), staying on Statistics with focus kept
- 320, 390 and 1280 widths with a 75-character topic name in Graphite dark mode
- 200% text with keyboard reach to Practise (8 Tab presses)

### Could not verify

- `smoke_e2e.py`, `sync_e2e.py` (no Python Playwright) and `phase1.cjs` (no jsdom).
- Also not tested: Safari/iOS, real screen readers, the Mac wrapper, real study history, and Codex's integrated build.

### Requests for Codex

1. **Course switching.** The shared `course` action (events.js) always opens Courses, so `intelHtml()` and `analyticsHtml()` (engine.js, lib.js) send Statistics users away. Statistics now avoids them. Consider a `then` parameter, or remove the dead paths.
2. **The Mistake notebook text in `intelHtml()` is out of date.** It says "Retesting a mistake correctly removes it", which is no longer true now that delayed rechecks exist. It's no longer shown on Statistics.
3. **Learn-mode answers carry no assistance flag.** `lnGrade` (learn.js) records them without the assisted bit, so they count as unaided. Confirm that's intended.
4. **`srsPush` and `lpRecord` must stay paired.** `lpRecord` sits in a `try`; if it throws after `srsPush`, `m` and `h` misalign and later flags shift onto the wrong attempt.
5. **Verify on the integrated build:** unaided counts after a two-device sync merge (`mergeAttempts`), smoke_e2e and phase1.

---

## Prior phases

### C1 · Today (READY 2026-12-13, commits `3f778e2..4ec92ae`, pushed)

#### Where C1 happened


- The requested folder (`.../outputs/Margin-Claude`, branch `claude/today`, base `235e6d4`) was not reachable from this cloud session, and `235e6d4` does not exist on the remote.
- Instead: the session's checkout of `main` at `3f778e2`, branch `claude/fervent-bohr-fkajtr`, with the owner's `Margin-baseline.patch` applied **uncommitted** on top. The patch applied cleanly. It holds the baseline changes to rounds, state, engine, tutor, sbsync, labs, tests and today.js.
- The C1 commits were pushed to `origin/claude/fervent-bohr-fkajtr` at the owner's request. Only scoped files are committed. The baseline changes to shared files stay uncommitted in this checkout.
- For the main checkout there is a patch relative to that baseline: `Margin-Claude-C1.patch`, handed to the owner with this handoff. Checked here: applying the baseline patch and then this patch to a clean `3f778e2` reproduces the committed `today.js` and `claude_today.cjs` byte for byte. Apply it with `git apply` on `claude/today`.

#### Source commits for review

Range since the previous handoff (none): `3f778e2..b4e7bf6`

- `b4e7bf6` C1 Today: one next action with course, minutes and reason

The committed `today.js` diff against `3f778e2` also contains the baseline's earlier today.js hunk (corrections and the local-build notice), because today.js is a Claude-owned file. Against the baseline itself, only the C1 changes differ.

#### Changed files

- `source/src/app/today.js`
- `source/tests/claude_today.cjs` (new)
- `CLAUDE_HANDOFF.md` (this file)

#### What changed on Today

- **One "Study next" card** sits directly under the greeting, so it is above the fold at 320×568. It shows the action, course, estimated minutes when known, and a "Why:" reason, linked to the button by `aria-describedby`. Order, `todayNext()`:
  1. An unfinished mock (resume, with minutes left on the clock; Discard stays next to it).
  2. An exam within 3 days that is under 80% ready (the quiz guide link is kept).
  3. A plan item with High priority.
  4. Corrections ready now.
  5. The next plan item.
  6. Smart review when topics are due.
  7. A new student's first topic (opens the lesson or round directly, not the topic sheet).
  8. Otherwise the lowest-mastery or next topic.
- **Minutes come from real data.** Plan items use the planner's own minutes. Exam, review and correction rounds use the student's average seconds per question from `S.lp` (at least 5 timed answers), times the round's question count (10, 8 or up to 6). With too few timed answers, no minutes are shown. A first topic uses the planner's 12-minute learn estimate.
- **Caught-up day.** When the daily goal is reached and nothing is due, the card says "You're done for today" and names pending rechecks. A secondary, optional "keep going" button replaces the primary one.
- **No duplicated prompts:**
  - The chosen plan item is left out of the plan list.
  - The hero's second Review button is removed; the Smart review row keeps the due badge.
  - The mock resume card and the corrections row are hidden when they are the next action.
- **Corrections.** "N to correct · N ready for a delayed recheck" (due now) is kept separate from "N corrected, recheck later" (not due yet). The second is a non-interactive note with the time the next recheck opens.
- **Untested exams** show "Not practised yet" instead of "Ready: 0%".
- **Kept as they were:**
  - the time-budget control (`dmin`, now with an aria-label)
  - pending rewards
  - practice shortcuts (Sprint, Flashcards, Learn practice)
  - goals, the backup prompt, the week chart and the streak badge
  - the `file:` local-progress notice
  - the emblem and dark themes
- The only new CSS is one `<style>` block scoped to `.nextup`.

#### Tests run (from `source/`)

| Command | Result |
| --- | --- |
| `OUT=<fresh tmp dir with fonts, icons, lib copied> python3 build_pwa.py` | built, 2101 KB |
| `APP_DIR=$OUT node tests/claude_today.cjs` | 14/14 pass |
| `node test.js` | 48142 checked, 0 errors |
| `node tests/merge_test.js` | pass |
| `node tests/sync_race.cjs` | pass |
| `node tests/aikey_test.js` | pass (68 checks) |
| `node tests/variety_test.js` | pass |

`claude_today.cjs` uses Node Playwright and Chromium with all network blocked, and synthetic data only. It clicks the real buttons. It covers:

- new, returning, exam-in-2-days, corrections (due vs waiting), unfinished mock (resume and discard) and caught-up students
- rewards, goals and practice shortcuts kept
- 320×568, 390×844 and 1280×800: the next action above the fold, no horizontal overflow, a very long name, a 115-character exam title, Graphite dark mode contrast
- 200% root font plus 1.5 zoom: no clipping
- keyboard: the next action is reached after 3 Tab presses and Enter starts it
- focus-mode setting on
- all 6 ready courses render with exactly one next action and no page errors

#### Could not verify

- `python3 tests/smoke_e2e.py` and `sync_e2e.py`: the Python Playwright package isn't installed and installs are not allowed.
- `tests/phase1.cjs`: jsdom isn't installed.
- Not tested here: native Mac wrapper, Safari/iOS, real screen readers (only roles, labels and describedby were checked), real study history, and Codex's integrated build.

#### Requests for Codex

1. **Planner gives a brand-new student no plan items.** `planToday` (engine.js) scores the first topic 4, at or below its cutoff of 5. Today now falls back to "Start <first topic>". Consider having the planner emit a learn item itself.
2. **`planHtml()` (engine.js) has no callers left.** Today renders the plan via `todayPlanHtml()` with the same markup. Remove it or keep it, your call.
3. **The `.hero .cta` CSS rules in shell4.html are now unused by Today.** They're harmless; clean up if you like.
4. **today.js calls `mistakeQueue()` from the baseline rounds.js.** It is guarded with `typeof` and falls back to treating every mistake as open.
5. **Planner wording.** "Fix the foundation the weak topics depend on" (the `out` text) reads awkwardly as a reason; consider rewording.
6. **On the integrated build, verify:** the next-action order against the engine's final ranking, the Mac `file:` notice, and smoke_e2e and phase1.
