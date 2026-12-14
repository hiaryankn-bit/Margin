# Margin concept: Today and Courses

A standalone design prototype for a blind comparison. It is not wired to the app and
does not change any Margin source file.

## Run it

Open `concept/index.html` in a browser. It needs no server, no install and no network.
The two STIX Two Text fonts are copied from the repository's `fonts/` folder.

URL options:

- `?reset` clears the saved demo state.
- `?exam=off` shows Today without the unfinished mock exam. `?exam=on` brings it back.
- `?theme=light` or `?theme=dark` picks the theme. Otherwise the system setting is used.

Routes: `#today`, `#courses`, `#courses/m135` (and the other course ids), a topic under a
course, `#exam`, plus simple placeholder pages for `#ask`, `#stats` and `#library`.

## Keyboard

| Key | Action |
| --- | --- |
| `/` or Ctrl/Cmd+K | Search topics |
| G then T, C, A, S or L | Go to Today, Courses, Ask, Statistics or Library |
| J / K | Next or previous row in a list |
| R | Resume the mock exam (on Today) |
| Shift+D | Switch theme |
| ? | Show shortcuts |
| Esc | Close a dialog or clear the course filter |

A skip link, visible focus rings and a focus-trapped help dialog are included.

## What is real and what is simulated

All data is synthetic: Alex, four courses, a 45-minute goal with 15 minutes studied, a
7-day streak, the last seven days (25, 40, 30, 55, 35, 45, 15 minutes), a MATH 135 mixed
mock at 6 of 15 with 18 minutes left, a Chemistry midterm in 3 days, a Calculus final in
6 days and a due chemistry review.

Working in the prototype:

- Today ranks one primary action. With the mock saved it is "Resume exam". Discard it
  (two steps) or load `?exam=off`, and Today promotes the chemistry review.
- The exam view runs a live clock, lets you answer questions and leave. The clock keeps
  running while you are away. "Restore the demo exam" is in the shortcuts dialog.
- The daily-minutes control cycles 30, 45, 60 and 90 and recalculates the plan.
- Courses, course detail with status filters and an in-course topic find, topic search,
  and theme switching. State is kept in localStorage under `margin-concept-v1`.

Simulated (a toast says "Simulated: … would open here"):

- Practice, review, learn, sprint, flashcards and rewards. Starting a plan item marks it
  done.
- Exam questions are placeholders. Submitting the exam shows no real report.
- The plan items are written in the shape the existing planner produces
  (`planToday()`: kind, reason, minutes, priority). They are fixed data, not the live
  planner.
- Ask, Statistics and Library are placeholder pages that keep the navigation complete.

No live API calls, accounts or personal data are used.

## Tests

From the repository root of this worktree:

```bash
node concept/test.cjs
```

18 checks with headless Chromium, all passing on 2026-12-14:

- resume, answer, leave and discard the exam; Today re-ranks; restore works
- keyboard: search palette, G-navigation, J/K, Shift+D, ?, Esc with focus restored
- course filters and in-course find
- theme choice persists across reloads
- budget control updates the plan
- no horizontal overflow at 320px in light and dark on Today (with and without the exam),
  Courses, a course page and the exam
- the mobile tab bar shows all five destinations, with touch targets of at least 44px
- no network requests leave the page

## Screenshots

`concept/screenshots/` holds Today and Courses at 1440×900 and 390×844 in light and dark,
plus Today without the exam and a course page. They were taken with a fixed clock of
Monday 14 December 2026, 15:40.

## Not tested

- Real screen readers (only roles, labels and focus order were checked).
- Safari and Firefox (Chromium only).
- Browser zoom above 200% and Windows high-contrast mode.
