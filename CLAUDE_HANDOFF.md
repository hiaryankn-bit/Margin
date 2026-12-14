READY: C1 · Today, ready for Codex review

# Claude handoff

## Latest status

| Field | Value |
| --- | --- |
| Phase | C1 · Today (complete) |
| Date (America/Toronto) | 2026-12-13, finished 22:40 EST |
| State | READY |
| Usage | Weekly allowance reading was not visible in this session. No overages, no parallel agents. |
| Next step | C2 · Statistics, no earlier than 2026-12-14 (Toronto), when invoked again |

### Where this work happened (read first)

- The requested folder (`.../outputs/Margin-Claude`, branch `claude/today`, base `235e6d4`) was not reachable from this cloud session, and `235e6d4` does not exist on the remote.
- Instead: the session's checkout of `main` at `3f778e2`, branch `claude/fervent-bohr-fkajtr`, with the owner's `Margin-baseline.patch` applied **uncommitted** on top. The patch applied cleanly. It holds the baseline changes to rounds, state, engine, tutor, sbsync, labs, tests and today.js.
- The C1 commits were pushed to `origin/claude/fervent-bohr-fkajtr` at the owner's request. Only scoped files are committed. The baseline changes to shared files stay uncommitted in this checkout.
- For the main checkout there is a patch relative to that baseline: `Margin-Claude-C1.patch`, handed to the owner with this handoff. Checked here: applying the baseline patch and then this patch to a clean `3f778e2` reproduces the committed `today.js` and `claude_today.cjs` byte for byte. Apply it with `git apply` on `claude/today`.

### Source commits for review

Range since the previous handoff (none): `3f778e2..b4e7bf6`

- `b4e7bf6` C1 Today: one next action with course, minutes and reason

The committed `today.js` diff against `3f778e2` also contains the baseline's earlier today.js hunk (corrections and the local-build notice), because today.js is a Claude-owned file. Against the baseline itself, only the C1 changes differ.

### Changed files

- `source/src/app/today.js`
- `source/tests/claude_today.cjs` (new)
- `CLAUDE_HANDOFF.md` (this file)

### What changed on Today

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

### Tests run (from `source/`)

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

### Could not verify

- `python3 tests/smoke_e2e.py` and `sync_e2e.py`: the Python Playwright package isn't installed and installs are not allowed.
- `tests/phase1.cjs`: jsdom isn't installed.
- Not tested here: native Mac wrapper, Safari/iOS, real screen readers (only roles, labels and describedby were checked), real study history, and Codex's integrated build.

### Requests for Codex

1. **Planner gives a brand-new student no plan items.** `planToday` (engine.js) scores the first topic 4, at or below its cutoff of 5. Today now falls back to "Start <first topic>". Consider having the planner emit a learn item itself.
2. **`planHtml()` (engine.js) has no callers left.** Today renders the plan via `todayPlanHtml()` with the same markup. Remove it or keep it, your call.
3. **The `.hero .cta` CSS rules in shell4.html are now unused by Today.** They're harmless; clean up if you like.
4. **today.js calls `mistakeQueue()` from the baseline rounds.js.** It is guarded with `typeof` and falls back to treating every mistake as open.
5. **Planner wording.** "Fix the foundation the weak topics depend on" (the `out` text) reads awkwardly as a reason; consider rewording.
6. **On the integrated build, verify:** the next-action order against the engine's final ranking, the Mac `file:` notice, and smoke_e2e and phase1.

---

## Prior phases

None yet. C1 is the first phase.
