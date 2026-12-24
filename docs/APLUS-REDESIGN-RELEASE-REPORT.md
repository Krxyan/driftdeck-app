# CompTIA A+ redesign: release report

December 24, 2026. **Status: implemented and tested. Not tagged as a release.** No person has reviewed the lessons, the questions or the design. All reviews below were by AI agents.

## 1. Executive summary

A+ now has four places: Home, Course, Practice and Progress. Home shows one next step. Each of 136 short lessons has a video, an offline reading and its own questions. Labs are kept in an archive and no longer block anything. Progress from earlier versions carries over.

Testing found three faults that could make a student's progress look empty. They were fixed before release, along with seven serious usability and scoring faults. The [bug hunt](APLUS-BUG-HUNT.md) lists them.

The biggest unknown is people. The next useful step is the [human pilot](APLUS-HUMAN-PILOT.md), not more features.

## 2. Original problems

The [audit](APLUS-UX-AUDIT.md) recorded 45. The main ones:

- Large checkpoints held many videos and a long wall of controls.
- Labs and tickets blocked course progress.
- There were several competing ways to continue.
- Three questions per video, some easy to guess from wording.
- Double-clicking Next in a timed exam could skip a question.

## 3. Before and after

| Before | After |
|---|---|
| ![Old overview](screenshots/aplus-redesign/before-overview.webp) | ![New Home](screenshots/aplus-redesign/after-home-used-desktop.webp) |
| ![Old lesson](screenshots/aplus-redesign/before-lesson.webp) | ![New lesson](screenshots/aplus-redesign/after-lesson-desktop.webp) |
| ![Old wrong answer](screenshots/aplus-redesign/before-quiz-wrong.webp) | ![New feedback](screenshots/aplus-redesign/after-feedback-desktop.webp) |

| Phone before | Phone after |
|---|---|
| ![Old phone overview](screenshots/aplus-redesign/before-phone-overview.webp) | ![New phone Home](screenshots/aplus-redesign/after-home-used-phone.webp) |
| ![Old phone lesson](screenshots/aplus-redesign/before-phone-lesson.webp) | ![New phone lesson](screenshots/aplus-redesign/after-lesson-phone.webp) |

More: [Course](screenshots/aplus-redesign/after-course-desktop.webp), [Practice](screenshots/aplus-redesign/after-practice-desktop.webp), [Progress](screenshots/aplus-redesign/after-progress-desktop.webp), [question](screenshots/aplus-redesign/after-question-desktop.webp), [results](screenshots/aplus-redesign/after-results-desktop.webp), [Settings](screenshots/aplus-redesign/after-settings-desktop.webp).

## 4. Navigation improvements

- Four tabs, with Settings kept quiet.
- Two clicks from the first screen to the first lesson. One click on Home to continue.
- The app reopens on the core you last used.
- Back moves one screen back on phones and in the browser.
- Every missed answer links to the lesson that teaches it, and back again.

## 5. Removed clutter

Checkpoint walls, duplicate continue buttons, reading-depth choices, matching games in the course, repeated counts, and tool rows on lesson pages.

## 6. Archived features

Repair simulations, help desk tickets, matching, teaching models and practice labs are under Settings, Archived activities. Nothing was deleted. Saved work still opens.

## 7. Question counts

| | Before | After |
|---|---:|---:|
| Lesson questions, Core 1 | 189 | 376 |
| Lesson questions, Core 2 | 222 | 450 |
| Lesson questions, total | 411 | 826 |
| Questions per video | 3 or 4 | 6 or 7 |
| Verified by a person | 0 | 0 |

## 8. Video assessment improvements

- A try shows five questions from the lesson's set. Four right finishes it, and tries are unlimited.
- Questions show one at a time and count only after **Check answer**.
- Every wrong option has its own explanation.
- 114 recall, 320 applied, 296 diagnosis and 96 multi-step. The AI author set these levels, so real difficulty is unknown.
- AI fact checkers read all 826 questions and found no wrong keys. See the [quality report](APLUS-QUESTION-QUALITY.md).

## 9. Learning flow

Lesson, five questions, explanations, next lesson. After the lessons in a unit, a unit quiz opens the next unit. You can read later lessons at any time.

## 10. Progress migration results

- Records made by 18 earlier builds, from record version 1 to 11, all loaded with nothing lost.
- Completed units stay completed. Lab-only steps no longer hold a unit back.
- Question IDs and storage names did not change. The record version is now 12.
- Older backups restore. **A new backup does not open in an older copy of the app.**
- A tester using an older student's saved work found 52 of 62 lessons, the exam score and the notes intact.

## 11. Usability results

12 AI personas, then 3 fresh ones on the corrected app. Six distinct serious problems were reported in the first round. Five were fixed and one was a fault of the test tool. The second round reported none. [Full tables](APLUS-USABILITY-TESTS.md).

## 12. Beginner simulation results

Four AI learners using only the lesson text gave supported answers to 82 to 84 of 90 new questions. The missing topics were added, and two fresh learners then answered 57 of 58 follow-up questions with evidence. This shows what the lessons contain. It does **not** show that people learn from them. [Method and limits](APLUS-CLOSED-BOOK-EVALUATION.md).

## 13. Accessibility findings

- Automated WCAG A and AA checks: 0 violations on 17 screens and dialogs at two sizes.
- The whole flow, including the timed exam, was completed by keyboard alone.
- 200% text fits on a phone, and dialogs fit and scroll at the window size 200% zoom gives.
- Not tested: NVDA, VoiceOver, Windows high contrast, or any disabled user.

## 14. Performance measurements

Opened from disk in Chromium in this test environment. Median of seven loads.

| | main | This work | Change |
|---|---:|---:|---:|
| index.html | 2,206,396 bytes | 2,969,736 bytes | +35% |
| Compressed | 746,932 bytes | 964,779 bytes | +29% |
| Load | 104 ms | 127 ms | +23 ms |
| Load, processor slowed 4 times | 516 ms | 618 ms | +102 ms |

The growth is lesson and question text.

## 15. Offline results

Lessons, questions, practice, exams, progress and backups work with no network. Videos need the internet, and each lesson says to read instead. No tracking, accounts or new dependencies were added. Real YouTube playback was **not** tested here because the test environment blocks it.

## 16. Automated test results

- `npm test`: all 46 scripts passed on this work. Two are new for the redesign's saved data and faults, and others were updated for the new pages.
- The 15 regression tests fail on the build with the faults and pass now.
- Layout sweep: 429 screens at 13 sizes, no problems reported.
- GitHub Actions: see the checks on each pull request. One earlier run failed because a test sometimes picked the right answer by chance. The test was corrected.

## 17. Remaining bugs

No known critical ones. Six smaller ones are open, AP-30 to AP-35. The most visible: "Continue lesson" opens at the top of the lesson.

## 18. Known limitations

- Chromium only. No Firefox, Safari or Windows test.
- The Windows app was **not** rebuilt or tested. This environment cannot build it.
- The first lesson introduces many terms.
- Connector and port lessons have no drawings of the shapes.
- Some unit quiz options are easy to rule out by matching words.
- AI builders and AI testers were kept apart by instruction, not by technical isolation.

## 19. Human review status

| | Status |
|---|---|
| Questions checked by a person | 0 of 826 |
| Lessons checked by a person | 0 of 136 |
| Pull requests reviewed by the owner | None yet |
| Real beginners tested | 0 |

## 20. Next steps

1. Save a backup before updating the installed Windows app, then rebuild it and try one lesson and one video.
2. Run the human pilot with 5 to 10 beginners.
3. Have someone with A+ knowledge check the questions, starting with the unit quizzes.
4. Remember the reading position, and add connector drawings.

## Design review passes

| Pass | Question | What changed |
|---|---|---|
| 1 Simplification | What can go? | Repeated counts, the second arrow, extra highlighted buttons, and unclear unit labels |
| 2 Beginner testing | Where do first-time students stop? | Home order, "Continue" wording, weakest topic, lesson links, exam list, backup messages |
| 3 Professional polish | Does it look finished? | Phone header, tab styles, 200% text, spacing, wrong answers listed first |

Pass 3 was judged by the same AI that built it.

## Ratings

These are the builder's own ratings, so read the last column first.

| Area | Score | Evidence | What prevents a higher score |
|---|---:|---|---|
| Visual design | 7.5 | Reviewed screenshots at desktop and phone sizes | No outside designer, few pictures |
| Simplicity | 8.5 | Four tabs, one next step | Not confirmed by real beginners |
| Ease of navigation | 8.5 | Two clicks to start, one to resume | Lesson reopens at the top |
| Beginner friendliness | 7.5 | No serious problem in round 2 | AI personas only, term-heavy first lesson |
| Learning flow | 8 | Same path in every lesson | No data on whether people remember |
| Reading experience | 7.5 | Short sections, defined terms | Few diagrams, phone lessons are long |
| Video experience | 6 | Link, reload and fallback work with a stand-in player | Real playback not tested |
| Question quality | 7 | AI fact check found no wrong keys | 0 checked by a person |
| Question difficulty | 6.5 | 86% go beyond recall by label | No student results, weak unit quiz options |
| Educational completeness | 7.5 | All 63 objectives have lessons, gaps filled | Depth not judged by an expert |
| Practice exam experience | 8 | Survives closing, links to lessons | No simulations like the real exam |
| Accessibility | 7.5 | 0 automated violations, keyboard run | No screen reader or disabled tester |
| Mobile experience | 7.5 | 390 px persona and size sweep | No real phone |
| Desktop experience | 8 | Browser tested at many sizes | Windows app not tested |
| Performance | 8 | 127 ms load | File is 35% larger |
| Reliability | 8 | 46 scripts, random-click testing | Chromium only, three severe faults were found late |
| Progress preservation | 8.5 | 18 earlier builds load | Not tried on the owner's real profile |
| **Overall product quality** | **7.5** | The above | Needs people: students, an A+ reviewer and a Windows test |

## Acceptance criteria

| Criterion | Status |
|---|---|
| Beginner starts without help | Met with AI personas. Not tested with people |
| Returning student resumes with one obvious action | Met |
| Every learning screen has a clear next action | Met |
| Labs archived, optional, not blocking | Met |
| Progress and backups preserved | Met in tests |
| 5 to 8 questions per video | Met, 6 or 7 |
| Offline reading supports every required assessment | Met as far as AI checks show |
| No unsupported question blocks learning | One was found and fixed. None known |
| No known critical faults | Met |
| Tests pass | Met locally. GitHub result is on each pull request |
| Windows app rebuilt | **Not met.** Not possible in this environment |
