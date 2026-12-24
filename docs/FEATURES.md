# Driftdeck feature guide

A tour of everything in Driftdeck 4.8.0 plus the work merged since then. For setup, see the [README](../README.md).

**Contents**

1. [Choosing a certification](#1-choosing-a-certification)
2. [CompTIA Security+ desk](#2-comptia-security-desk)
3. [Lessons](#3-lessons)
4. [Quizzes, finals and the practice exam](#4-quizzes-finals-and-the-practice-exam)
5. [Flashcards and review](#5-flashcards-and-review)
6. [Progress, scores and weakest-domain practice](#6-progress-scores-and-weakest-domain-practice)
7. [Weekly labs and SOC projects](#7-weekly-labs-and-soc-projects)
8. [Investigation lab](#8-investigation-lab)
9. [Practice labs](#9-practice-labs)
10. [CompTIA A+ and CompTIA Network+](#10-comptia-a-and-comptia-network)
11. [Backups, privacy and your data](#11-backups-privacy-and-your-data)
12. [Accessibility and display](#12-accessibility-and-display)
13. [Windows app](#13-windows-app)
14. [Question review](#14-question-review)

---

## 1. Choosing a certification

![Certification picker](screenshots/picker.webp)

Driftdeck opens on a picker with three tracks: **CompTIA A+** (Core 1 and Core 2), **CompTIA Network+** and **CompTIA Security+**. Each track keeps its own progress, notes, drafts and backup, so studying one never affects another. Switch any time with **Certifications** or the track name at the top of the screen.

The picker also opens the **Investigation lab** (top right) and **Practice labs** (below the cards). The **?** button next to Settings opens **Guide & tips**, a beginner guide with a first-session walkthrough, an explanation of every area, study tips and a searchable glossary. The first tab can open a course from the picker. New profiles see **Need a starting point?** until they begin studying or hide the banner.

## 2. CompTIA Security+ desk

![Security+ overview](screenshots/overview.webp)

The Security+ desk is built around a 60-minute daily session.

- **Overview** shows today's lesson with one main action, the session plan (lesson, guided case, final quiz) with time estimates, and the exam domains chart.
- **Study plan** lays out 60 lessons over 12 weeks. Every fifth day is a weekly lab.
- **Practice**, **Review** and **Notes** hold the practice tools, flashcards and your lesson notes.
- **Weekly labs**, **Projects** and **SOC cases** hold the hands-on work.
- **Course progress** in the sidebar shows one dot per lesson, grouped by exam domain. A dot fills when you pass that lesson's final.
- **Search** (Ctrl K) jumps to any lesson, lab or tool. The **date** opens a calendar of your study days.

![Study plan](screenshots/study-plan.webp)

## 3. Lessons

![A lesson](screenshots/lesson.webp)

Each lesson is split into three short sections, each with its own checkpoint question.

- The **lesson outline** on the left shows where you are. Later sections stay locked until you answer the checkpoint for the current one.
- A **concept map** or small interactive diagram explains the idea. **Hide to recall** hides it so you can test yourself first.
- **Scenarios** let you change a setting and see the effect, for example switching from a stranger to the owner to see access change.
- A **study tip**, **optional resources** (free videos and readings) and **My study notes** sit beside the reading column.
- **Focus** hides the surrounding interface. The **timer** runs a 25-minute block you can start, pause and reset.

After the three sections come a **guided case** and the **final quiz**.

## 4. Quizzes, finals and the practice exam

![Answer feedback](screenshots/quiz.webp)

- **Checkpoints** sit inside each lesson. A wrong answer explains why and lets you retry.
- **Final quizzes** have five questions. You need **4 of 5** to unlock the next lesson. A direct retry switches to a second form so you can't just memorize the answers.
- **Feedback** marks the correct answer with a check and "Correct", marks a wrong pick with an ✕ and "Your choice", and shows the explanation underneath. Every question shows its exam objective code.
- **Your first attempt counts.** Scores record both your first and latest result. Retrying can improve the latest score but never rewrites the first one. A marked answer is saved with your draft, even if you leave the quiz early.
- **Practice exam**: 90 items, timed or untimed. The timer keeps running if you switch tracks.
- **Mixed review** draws 10 questions from the full bank. **Review mistakes** brings back questions you missed until you answer them correctly.
- **Scenario practice** has four original scenario questions and a link to CompTIA's own public sample questions.

![Practice page](screenshots/practice.webp)

## 5. Flashcards and review

- **180 flashcards** use spaced review. Cards you mark **Again** come back sooner, and cards you know move further out.
- **Review** shows what is due today. Scheduled questions and flashcards are separate lists.
- **Earlier lessons** offers short revisits 1, 3, 7 and 14 sessions after your first pass.
- Practice never changes lesson locks. Only lesson finals do.

## 6. Progress, scores and weakest-domain practice

- **Exam domains** on the overview switches between the official **Exam weight** of each domain and **My scores**.
- **My scores** tells "not tested yet" apart from "zero correct". A domain with fewer than five different questions answered is marked **Small sample**, so a single lucky answer doesn't look like mastery.
- **Practice my weakest domain** starts up to 10 questions from your lowest-scoring tested area, prioritizing questions you missed or haven't seen.
- **SY0-801 objective map** (Study plan or Practice) links the 60 lessons to all 27 numbered objectives in CompTIA's outline. Expand a row to see its lessons, a study prompt and your results.
- **Study log**: set an optional exam date and see your active study time for the week. The timer pauses when the app is in the background or after two minutes of inactivity, and resets each Monday.
- **Last practice score** shows the result of your most recent short practice set.

## 7. Weekly labs and SOC projects

![SOC cases](screenshots/soc-cases.webp)

- **Weekly labs (W01 to W12)** are short practical exercises covering file access, sign-in policy, local SHA-256 hashing, mail scope, segmentation, recovery, custody and handoff.
- **Projects (P001 to P007)** are seven guided portfolio projects:
  - P001 Phishing incident response playbook
  - P002 Honeypot activity investigation
  - P003 SIEM alert triage and investigation
  - P004 Build a SOC detection pipeline
  - P005 Build and protect a support chatbot
  - P006 Build an AI output safety scanner
  - P007 Build and secure a triage agent
- Each project links to two Investigation lab cases. Projects can produce an editable **Markdown** report or a searchable **PDF** you can add to a portfolio, after you review and redact the draft.
- The [project plan](Project-Plan.md) breaks the projects into 25 one-hour sessions. Start with P003.

## 8. Investigation lab

![Investigation lab case picker](screenshots/investigation-picker.webp)

Fourteen fictional incidents at a made-up company, Linden Transit. Each one starts as a ticket from the duty lead and ends with your written, cited incident report.

| Cases | What you work with |
| --- | --- |
| Unfamiliar session, Night shift | Sign-ins, device records, sessions, independent callbacks |
| Invoice switch, Benefits notice | Mail trace, payment holds, payroll cutoff, approvals |
| Decoy at noon, After the change | Decoy contact timeline, monitor schedules, replay |
| Delayed identity feed, Missing endpoint feed | Source timestamps, collectors, test traffic, queue receipts |
| Visitor support, Guest returns | Chatbot transcripts, role policies, test questions |
| Output review, Policy drift | Model replies, private markers, false alarms and misses |
| Expired authorization, Revised draft | Approval ledger, record versions, validity windows |

![Inside a case](screenshots/investigation-case.webp)

- **New evidence every run.** Each case is generated from a seed, so a retry is a fresh investigation.
- **Tools**: an evidence locker with filters, network view, collector settings, response actions, a terminal console (`events`, `show`, `pin`, `live`, `verify`) and a report editor. **Ctrl K** switches tools.
- **Consequences**: a simulated clock, attacker progress, business impact in staff-minutes and an integrity score react to what you do. Draft changes can be validated before they go live, and applied changes can be rolled back.
- **Case file**: pin evidence (drag, press **P**, or **Pin record**), keep notes, and cite pinned evidence in your report.
- **Four modes**: **Guided** (highlights and coaching, the default for a new case), **Standard** (hints on request), **Exam** (25 real minutes, no hints or undo) and **Unsupervised** (no hints, highlights or timer).
- **Case history** lets you resume or review any earlier run. Your first submission is scored separately from later ones.
- **Encrypted backup and restore** for all investigations, or for a single case. See [Recovery](Recovery.md).

More detail: [Investigation lab guide](Investigation-lab.md).

## 9. Practice labs

![Practice labs library](screenshots/practice-labs.webp)

A library of 124 exercises with its own history and review list, separate from course scores.

| Group | Entries | Examples |
| --- | ---: | --- |
| Analyst tools | 10 | Windows Event Viewer, SPL-style search, packet analysis, KQL-style query, Linux terminal, directory administration, endpoint process tree, ATT&CK mapping, digital forensics, cloud monitoring |
| Guided cases | 60 | G01 to G60, one per Security+ lesson |
| Weekly labs | 12 | Extended versions of W01 to W12 |
| CompTIA A+ and Network+ | 14 | PC assembly, diagnostics, a timed support call, subnetting, movable network topology, VLANs |
| Portfolio and quick projects | 13 | P001 to P007 and Q01 to Q06, with editable reports |
| SOC review | 14 | Follow-up second opinions on the original 14 investigations |
| SOC shift | 1 | Fourteen overlapping alerts over a simulated eight-hour shift, played in 25 real minutes |

![Windows Event Viewer lab](screenshots/event-viewer.webp)

- **Follow one incident across tools.** Start in Windows Event Viewer, carry the same records into SPL-style search and KQL-style query, then through G02, W01 and P003 to a cited handoff.
- **Guided or Independent** mode, **New attempt** for a fresh scenario, and **Review decisions** to look back at recent choices.
- **Check result** records first and latest scores. Misses go to Review right away. A pass schedules a review in seven days.
- **Practice files** save and open encrypted copies of your lab work. A private session keeps changes in memory only.
- Labs marked **Preview** are playable but don't yet check every part of their brief, so they are left out of progress and review scheduling.

Walkthrough and full directory: [Practice labs guide](Practice-labs.md).

## 10. CompTIA A+ and CompTIA Network+

![CompTIA A+ Home with one next step](screenshots/aplus-redesign/after-home-used-desktop.webp)

### CompTIA A+

A+ has four places. **Home** shows one next step. **Course** lists every lesson. **Practice** has four choices. **Progress** shows what your answers so far do and do not say. Settings holds backups, question reports and archived activities.

| Exam | Course | Practice |
| --- | --- | --- |
| Core 1 · 220-1201 | 62 lessons in 5 units, 27 objectives, 376 lesson questions | 300 practice questions, 50 unit quiz questions, two 90-question exams |
| Core 2 · 220-1202 | 74 lessons in 4 units, 36 objectives, 450 lesson questions | 300 practice questions, 40 unit quiz questions, two 90-question exams |

- **Lessons.** Each covers one topic: what it is, how it works, an example, a common mistake and the words to know. Watch the Professor Messer video or read. The reading works offline and covers what the questions ask. Nothing loads from YouTube until you press Play. Copies opened straight from disk open the video in your browser.
- **Questions.** One at a time. Choose, then press **Check answer**. You see why your choice was right or wrong, and why the others do not fit. Four of five finishes a lesson. Try as often as you like. Retries bring back what you missed first.
- **Unit quiz.** Opens when the lessons in a unit are done. Four of five completes the unit and opens the next one. A retry uses a second set. You can read lessons in locked units at any time.
- **Practice.** Quick practice, Review mistakes, Weakest topic and Practice exam. None of them changes your lessons.
- **Progress.** Shows “Not tested” with no answers and “Limited data” under five. Practice percentages are not CompTIA scores.
- **Archived activities.** The older repair simulations, help desk tickets, matching and labs are under Settings. They still work and keep your saved work, but they are not part of the course.
- **Earlier progress.** Completed units, checkpoints and video scores from older versions still count.
- **Backups.** Settings → **Save backup** keeps both cores in one file.

### CompTIA Network+

| Track | Included |
| --- | --- |
| Network+ · N10-009 | 5 units, 25 topics, 5 simulations, 50 practice questions, 50 final questions |

- **Study guide** outlines each exam domain so you can read ahead without changing unlocks.
- Each unit has three checkpoint sections, an optional matching warm-up and a **simulated repair ticket**. Inspect the ticket, run commands like `ipconfig /all` or `show vlan`, change a setting, retest and **Verify repair**. Commands are teaching shortcuts with simulated output and never touch your real computer.
- **Guided** mode offers a command to try and explains the first failing setting. **Independent** mode leaves the diagnosis to you.
- The five-question **unit final** unlocks the next unit at 4 correct. A retry uses a second form.
- **Mixed quiz** and **Retry missed** for practice that never affects unlocks.
- Network+ has its own backup.

Details: [A+ and Network+ guide](Workshops.md).

## 11. Backups, privacy and your data

- Driftdeck works **offline**. It has no accounts, analytics or cloud sync and sends nothing anywhere on its own. Outside links open only when you click them, and A+ videos load from YouTube's privacy-enhanced player only when you press Play.
- **Course backups**: Settings → Save backup, one file per certification.
- **Investigation backups**: Investigation lab → Back up investigations. Encrypted with your passphrase (AES-GCM, key derived with PBKDF2). Driftdeck can't reset a lost passphrase. Restore adds missing attempts, skips exact duplicates and stops on conflicts without changing anything.
- **Practice files**: encrypted saves for the practice labs.
- **Weekly reminder**: once you have progress, the picker reminds you to back up. **Tomorrow** snoozes it for a day.
- **Settings → About Driftdeck and Privacy** explain what is stored and how to delete it.
- **Erase**: clear site data in your browser. Uninstall the Microsoft Store app to remove its data. For the downloaded Windows app, delete `%LOCALAPPDATA%\Daywatch\Profile`. The Store app copies that folder on first start and never changes it, so delete it as well if you used the downloaded app before.

## 12. Accessibility and display

![Narrow layout](screenshots/mobile-overview.webp)

- **Larger text** and **Reduce motion** in Settings. Reduced motion is also honored from your system setting.
- **Keyboard** use throughout, with visible focus and a **Keyboard shortcuts** sheet (press **?** in the Investigation lab).
- **Screen reader announcements** for quiz feedback and timed exam milestones (15 minutes, 5 minutes, 1 minute, 10 seconds and time up).
- **Responsive layout** from a 390-pixel phone width up to 4K. The sidebar collapses to icons, then into a menu.
- Answer feedback never relies on color alone. It always includes an icon and text.

Native screen reader testing (Narrator) is still pending.

## 13. Windows app

- A small WebView2 host in `desktop/` runs the same `index.html`.
- Opens full screen. Use **F11** or the top-right control for a normal window.
- Only allows outside navigation to a fixed list of HTTPS learning resources.
- Plays A+ videos inside the app. Its frame may load only the listed youtube-nocookie.com embeds, and only the hosts that player needs are let through.
- Not code-signed yet, so expect a SmartScreen warning.

Build steps are in the [README](../README.md#as-a-windows-app).

## 14. Question review

All questions in Driftdeck are original, and every one goes through a human review queue before it is treated as final.

- `src/question-review.json` stores a status for each of the 2,440 questions: `unreviewed`, `rewritten` or `verified`.
- `npm run review-report` writes [question-review.csv](question-review.csv) with each question's ID, bank, objective and status.
- Today 1,885 are `unreviewed`, 555 are `rewritten` and none are `verified`. All still need human review.

See [CONTRIBUTING.md](../CONTRIBUTING.md#reviewing-questions) to help review them.

---

Driftdeck is an independent study tool. It is not affiliated with, endorsed by, or sponsored by CompTIA. CompTIA, A+, Network+ and Security+ are trademarks of CompTIA, Inc.
