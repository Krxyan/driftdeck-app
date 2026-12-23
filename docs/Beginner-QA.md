# Beginner walkthrough and Windows test plan

This review covers the Guide & tips change and the follow-up fixes. It is a review build. Use fictional data and back up existing work first.

## What tripped up a new learner

| Area | Problem | Change and regression check |
| --- | --- | --- |
| Getting started | The guide explained where to go but left the learner to find it. Terms were hard to scan. | Start here opens a track from the picker. Words to know searches names and definitions. See `src/guide-focus-check.cjs`. |
| Help and keyboard | Closing Help could reset a matching exercise, command or notebook. Lab exit could leave focus on a hidden control. | Keep the form mounted and return focus to the opener. Test Escape, typing and lab exits in `src/guide-focus-check.cjs`. |
| Security+ | Week 1 also matched weeks 10–12. Locked concept steps gave little direction. | Match exact week and objective codes. Show the next checkpoint and keep keyboard focus visible. See `src/desk-guide-check.cjs`. |
| A+ and Network+ | Finding videos from the study guide or typing the first diagnostic was difficult. A new attempt could replace a repair in progress. | Link unlocked checkpoints, show a first command, distinguish optional matching from the required repair and confirm replacement. See `src/course-guide-check.cjs`. |
| Practice labs | A changed query could receive credit from an old search. A failed save could lose a draft on switching labs. | Run the edited search before grading. Keep failed saves available for retry and encrypted export. See `src/studio-guide-check.cjs`. |
| Investigations | A new visit could inherit Exam mode. Help could erase console text. The saving indicator could say Saved while a write was pending. | Start in Guided, restore the saved mode on resume and keep command text. Track pending writes and confirm an exit after a failed save. See `src/sim-guide-check.cjs`. |
| Backup and recovery | One exam backup looked like a backup of everything. | Guide → How it works lists the separate files. Check each one with the procedure below. |

## What the tests cover

Run `python build.py` followed by `npm test` from the repository root. The suite checks the bundle, question inventory, scoring, recovery, browser flows and MSIX inputs. The five regression files above are part of that command. With historical tags available, run `node docs/check-upgrade.cjs index.html` for the older investigation profiles.

The additional walkthroughs used Playwright with disposable Chromium profiles. Repeated steps used scripted clicks and known answers to exercise the interface. Passing a flow shows that the controls and scoring work on that path. It does not demonstrate a beginner's understanding or validate an answer key.

| Area | Walkthrough coverage |
| --- | --- |
| Security+ | 60 lessons, deliberate checkpoint and final failures, 80% pass, reload, notes, calendar, timer, search, weakest-domain practice, 306 practice items, 180 flashcards, missed items and a 90-item mock exam. |
| A+ and Network+ | Nine A+ units and five Network+ units, ticket verification, optional matching, failed and passing finals on alternate forms, missed questions and reload. |
| A+ video checks | Both cores, all 136 sets and 411 questions answered offline, first incorrectly and then correctly. Check live playback separately on Windows. |
| Practice library | Opened 124 workspaces at 390 px, checked help, mode switches and cancellation of a new attempt. Exercised initial grading in 123. The shift has separate timing controls. The outcome suite checks 496 model variations. |
| Projects and weekly labs | Opened seven portfolio guides and six quick-project drafts. Tried hints and an initial conclusion in all 12 weekly labs. Full report quality still needs a human reader. |
| Investigation lab | Opened each of 14 case guides and compared it with its tools. Checked all four modes on a representative case. Separate browser suites cover scoring, investigation history, exports and replay. |
| Storage | Backed up and restored each exam in an isolated profile. Exercised encrypted practice copies and investigation recovery, including opening the HTML directly from disk. Used synthetic storage failures for retry and exit warnings. |
| Accessibility | Keyboard focus, Escape, reduced motion, large text, glossary results and narrow layouts. Sampled picker and guide layout from 320 to 840 px and desktop at 1440 px. Screen-reader speech and Windows display scaling need manual testing. |

## Windows acceptance checklist

Use a Windows 10 or 11 x64 test account. Keep the original installation until backups have been verified. The desktop ZIP uses the existing Driftdeck profile on the same Windows account. An unsigned build can trigger a Windows warning. If Windows blocks it, leave protections on and use the HTML copy. The HTML copy has its own browser storage.

- [ ] **Back up first.** In Settings save both A+ cores together and save the other exams separately. Save investigations and practice files separately. Check that the files exist. Keep passphrases safe. See [Getting started](Getting-started.md).
- [ ] **Launch.** Extract the full ZIP to a new folder. The desktop app requires .NET Framework 4.8 and the Microsoft Edge WebView2 Evergreen Runtime. Record Windows version, WebView2 version and screen scaling. Check launch, minimize, F11, restoring the window and closing. Check both 125% and 150% scaling.
- [ ] **Study.** From the picker, open the guide, choose a certification and answer a checkpoint incorrectly. Read the explanation, retry and resume after relaunch. Check a saved note, an unlocked unit and a previous score.
- [ ] **Play a video.** In A+ Core 1 start a video longer than two minutes. After 80 seconds, answer a checkpoint while it plays. Confirm playback continues, let it finish and answer the follow-up questions. Reopen the app and check the saved best score. Disconnect and check offline Questions.
- [ ] **Practice.** Open A2, run a search, change the query and try grading without running it again. Expect a request to rerun. Check the guided command and verification in a Network+ support ticket.
- [ ] **Investigate.** Open a Guided case, enter a note and choose Save and leave. Wait for the workspace to close. Relaunch and resume. In a separate Exam attempt, check that the clock continues while Guide is open. A fresh visit should offer Guided.
- [ ] **Recover.** Use a disposable Windows account for restores. Open each backup in the matching area. Compare the note text, latest and first scores, unlocked units and case timeline. Open a private practice copy and save a new encrypted copy before closing. Keep backups until verified.
- [ ] **Accessibility.** With Narrator or NVDA, navigate by keyboard. Verify the announced question, correct or incorrect feedback, time warnings, Guide tab names, search result count and return focus. Check all dialogs at 200% zoom.
- [ ] **Update.** Separately install an approved signed Store candidate over the preceding test version. Verify data carryover and run the checklist again. A portable ZIP cannot establish Store update behavior.

## Release decision

Keep this in testing. The biggest gaps are native Windows evidence, human question review and unfinished practice content. There are 72 Preview workspaces in `src/preview.js`, including P001, P003 and P007. They stay usable and are excluded from counted progress. At the time of this review all 1,402 questions were unreviewed. See `docs/question-review.csv` for current statuses.

For a pilot, ask five to ten first-time learners to choose a course, complete one checkpoint, try a lab and recover a saved note without coaching. Record where they pause, ask for help or lose work. Prioritize any data loss or blocked progression, then the most frequent points of confusion. Record build, platform, expected behavior and actual result with fictional examples only.
