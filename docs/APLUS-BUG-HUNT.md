# CompTIA A+ bug hunt

Two independent AI testers looked for data and interface faults on the first build of the redesign. The beginner and closed-book sessions added more. Tests are in `src/aplus-regression-check.cjs`, one per ID.

**Verification:** all 15 tests fail on the build that had the faults and pass on the corrected build. Chromium only.

| ID | Level | Screen | Steps | Expected | Actual | Source | Cause | Fix |
|---|---|---|---|---|---|---|---|---|
| AP-01 | P0 | Practice results | With an old "Review mistakes" set from version 11 open, finish it, press New set, reopen the app | Progress intact | The whole core looked empty and could not be saved | src/courses.js | New set reused a draft type the validator no longer accepted | Old type is mapped to the current one |
| AP-02 | P0 | All A+ pages | Open the app with an unfinished set that cannot be read | Only that set is lost | The whole core was blocked | src/courses.js | One bad temporary field failed the entire record | The unfinished set is closed, everything earned stays. Other damage still protects the record |
| AP-03 | P0 | All A+ pages, Restore | Start a practice exam with the computer clock ahead, then correct the clock | Progress intact | The core looked empty until the real time caught up | src/core-exam.js | The saved deadline was checked against the current clock | Fixed ceiling, and an unfinished exam gets at most 90 minutes |
| AP-04 | P1 | Lesson questions | Answer all five, leave without See results, start another lesson | Lesson counts | The score was thrown away | src/courses.js | The score was saved on the results page | Scored with the fifth answer. An unfinished set is replaced only after a question |
| AP-05 | P1 | Unit quiz | Answer all five, leave, start practice | Unit completed | The pass was thrown away | src/courses.js | Same as AP-04 | Scored with the fifth answer |
| AP-06 | P1 | Settings | Save a backup while a record cannot be read | A copy of the real data | An empty backup | src/courses.js | Export used the blank stand-in | "Save unreadable copy" exports the stored text. Restore and Erase warn first |
| AP-07 | P1 | Phone, all pages | Tap the top-left arrow during questions, or press Back | One level back | Left the course, or closed the app | src/courses.js | Two identical arrows, and no browser history | One way out on question pages, a visible label, and Back moves between screens |
| AP-08 | P1 | Practice and exam results | Open the lesson for a missed question | The lesson that teaches it | Sometimes another lesson, or a dense popup | src/courses.js | Links used the objective number, which covers several lessons | 915 questions have their own link, checked by two AI reviewers. Results lead there and back |
| AP-09 | P1 | Progress, Practice | Answer one topic perfectly | No weakest topic | That topic was called the weakest | src/courses.js | No comparison was required | Needs two tested topics with different scores. Exam results explain ties |
| AP-10 | P1 | Home | Open a later lesson only to look | The first unfinished lesson | Home jumped ahead | src/aplus-ui.js | The last opened lesson was preferred | Home follows course order |
| AP-11 | P2 | Two windows | Save in one window, continue in the other | Newer work appears | The older window could never save again | src/courses.js | No notice of changes elsewhere | A+ pages follow changes from another window |
| AP-12 | P2 | Course | Search or open units, visit Settings or a lesson, return | Same view | Search and open units were lost | src/courses.js | The page was redrawn from scratch | The view is kept. Lessons also name their core |
| AP-13 | P2 | Practice exam | Look for unanswered questions, or for the selected answer | Clear difference | Nearly identical boxes, and a selection that looked like keyboard focus | src/courses.css | Weak fills and a shared outline | Filled boxes, and a check mark with "Selected" |
| AP-14 | P2 | Settings, Restore | Save a backup, or restore one with lessons but no passed unit | Clear confirmation | The message was hidden behind the dialog, and the file looked empty | src/progress.js, src/courses.js | Toast under a dialog, and only units were counted | Message inside the dialog. Lessons are counted |
| AP-15 | P2 | Phone at 200% text | Open each page | No sideways scrolling | Tabs ran off the screen | src/aplus-ui.css | Fixed heights and widths | Tabs and headings wrap |

## Smaller faults, also fixed

| ID | Fault | Checked by |
|---|---|---|
| AP-16 | Guide tabs had lost their styling | Screenshot |
| AP-17 | Reload always returned to the certification picker | AP-07 test |
| AP-18 | No way back to practice or exam results from a linked lesson | AP-08 test |
| AP-19 | A finished video said questions were ready on completed and locked lessons | Code review only |
| AP-20 | A video that failed to load had no reload button | Code review only |
| AP-21 | "Locked" on units whose lessons can be read. Now "Opens after unit 2" | tracks-check |
| AP-22 | An unavailable unit quiz looked like a working button | tracks-check |
| AP-23 | An unfinished unit quiz was called "Unfinished practice", and Home could hide it | Screenshot |
| AP-24 | The question number was not announced to screen readers | Accessibility markup |
| AP-25 | "Finish exam" was the highlighted button with questions unanswered | AP-13 test |
| AP-26 | Exam results mixed wrong answers with blanks | Screenshot |
| AP-27 | One browser test failed on GitHub about one run in four, because it sometimes picked the right answer by chance. The test was wrong, not the app | Fixed choice in the test |

## Known and left open

| ID | Level | Fault | Why it is open |
|---|---|---|---|
| AP-30 | P2 | Moving the computer clock back reopens an expired practice exam | Closing it permanently would let a wrong clock destroy an exam. It only affects practice |
| AP-31 | P2 | "Continue lesson" opens at the top | Needs a saved reading position |
| AP-32 | P2 | Starting other practice replaces an unfinished practice set without asking | Answers already count. A question here would add a step for everyone |
| AP-33 | P3 | A hand-edited backup can put an unfinished set in a unit that is not open | No normal path leads there |
| AP-34 | P3 | Review dates saved with a clock set years ahead stay in the future | Rare. Review mistakes still lists the question |
| AP-35 | P3 | A selected but unchecked answer is not kept after leaving | One click to repeat |

## What held up

Records made by 18 earlier builds loaded without loss. About 70,000 random clicks with storage failing at random never lowered progress. Damaged and hostile backup files were refused. Answers do not appear in the page before submission. As in any offline app, someone who opens the file's source code can find them.

## Not covered

The Windows desktop app, browsers other than Chromium, real screen readers, real YouTube playback and two windows saving at the same instant.
