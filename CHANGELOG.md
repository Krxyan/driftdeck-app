# Changelog

All notable changes to Driftdeck are recorded here. Each entry says what changed and why it matters for someone studying with the app.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## Unreleased

**CompTIA A+ redesign.** The A+ section now asks one thing of you at a time.

- Four places: Home, Course, Practice and Progress. Home shows one next step.
- 136 short lessons, one topic each, replace the 27 checkpoints. Every lesson has a video and an offline reading with an example, a common mistake and plain definitions.
- 415 more lesson questions, 826 in all, with a reason for every wrong option. All are AI-written and marked unreviewed. See the [quality report](docs/APLUS-QUESTION-QUALITY.md).
- Questions appear one at a time with a **Check answer** button. Four of five finishes a lesson, with unlimited tries.
- Repair simulations, help desk tickets, matching and labs moved to Settings → Archived activities. They no longer block a unit. Saved work is kept.
- Progress from every earlier version still counts. Completed units stay completed.
- A backup saved by this version opens only in this version or later. Older backups still restore.
- Fixed a double-click on Next that could skip an exam question, and made erasing progress ask clearly first.
- The phone and browser Back button moves between A+ screens, and the app reopens on the core you last used.
- Practice and exam answers link to the lesson that teaches them, and bring you back to where you were.
- An unfinished set or a wrong computer clock can no longer make a whole core look empty. If a record cannot be read, you can save a copy of it.
- The fifth answer now finishes a lesson or unit quiz even if you leave before the results page.
- Added missing facts to about 25 lessons after a [closed-book test](docs/APLUS-CLOSED-BOOK-EVALUATION.md), and published the [release report](docs/APLUS-REDESIGN-RELEASE-REPORT.md).

- Rewrite the README download steps for first-time users, correct outdated question counts and allow personal study use in the license.

- Expand 16 CompTIA A+ readings with 19 searchable, ungraded cases and feedback for each choice. See the [learner trial follow-up](docs/aplus-offline-transfer.md).
- Explain first-checkpoint terms and the required path through each core. Retire stale checkpoint feedback when moving on.
- Clarify A+ lab verification, including display output, the Wi-Fi handoff, print service state and what a restore test actually proves.

- Publish the A+ readiness report, including measured limits, review counts and the proposed beginner pilot.

- Fix A+ timed exam return and expiry focus, ticket note loss, narrow toolbar clipping and practice answer hints in markup. Clarify eight exam prompts and replace two overlapping practice scenarios.

- Document a 24-question offline learner comparison with abstentions and independent grading.

- Revisit missed A+ items at increasing intervals, rotate topics in mixed practice and keep a rolling sample of first attempts.

- Prioritize a running A+ exam and show sample sizes, domain range, independent work and first sittings separately from completion.

- Separated two timed A+ forms per core from regular practice. Saved exams still resume and prior scores remain available in Exam history.

- Expanded A+ general practice to 300 questions per core. Added multi-answer and sequencing exercises, lesson review links and an editorial quality screen.

- Added 18 offline A+ help desk tickets with evidence, guided and independent attempts, retests and saved resolutions. Existing lab unlocks stay intact.

Work merged to `main` after 4.8.0. It has not been tagged as a release yet.

### Added

- Added six interactive teaching models inside A+ foundations. Explore a motherboard, check storage fit, trace a web request, test subnets, isolate boot failures and read seven simulated Windows tools.

- Added 24 optional beginner readings on networking, hardware and operating systems, with 72 original practice checks in the guide, lessons and search.

- Added seven offline A+ worked examples and 21 ungraded checks. Fixed conflicting DHCP addresses and separated Windows service, CPU and protection evidence.

- Published the [A+ learning audit](docs/aplus-learning-audit.md) and [roadmap](docs/APLUS-ROADMAP.md) covering both V15 cores.

- **CompTIA A+ search and question reports.** Find lessons, readings, videos and practice labs across both cores. Choose **This looks wrong** to keep a question ID and optional note on this device. View or export the list under **Question reports**.

- **CompTIA A+ timed practice exams.** Each core has a separate 90-minute, 90-question attempt. Review flags, resume after closing and see explanations and lesson readings by domain. Practice percentages are separate from course unlocks and official scaled scores.

- **CompTIA A+ practice and shorter lessons.** Each core has 150 four-choice practice questions, weighted by domain. Large checkpoints show up to four videos at a time. Switching parts keeps the same checkpoint and saves your reading position.

- **CompTIA A+ video review and combined backup.** Retry missed questions from videos and use them in weakest-domain practice. Save both cores to one file in Settings. Earlier single-core backups still restore from the matching core.

- **CompTIA A+ practice labs.** All nine include numbered instructions, two hints and an objective recap. Networking, hardware and network troubleshooting, software troubleshooting and operational procedures now check the full repair or handoff and leave Preview. Changing printer settings requires a fresh test page. Previous notes, scores and course unlocks stay in place.

- **CompTIA A+ progress by core.** The overview counts required steps, completed units and optional video quizzes. Practice compares first and latest answers. All 136 videos now have offline readings. The 663 A+ prompts were rewritten as applied exercises and still need human review.

- **Guide & tips** for beginners. A **?** button in every toolbar (and the **?** key) opens a four-part guide: *Start here* (your first session, step by step), *How it works* (every area of the app, including the three kinds of backup), *Tips* (study, app, analyst and exam-day advice) and *Words to know* (12 key terms such as SIEM, IOC and PBQ). New profiles see a "New to Driftdeck?" banner on the certification picker until they start studying or press Hide, and the picker shows a tip of the day. The same guide is in [docs/Getting-started.md](docs/Getting-started.md). *Why:* the app assumed you already knew how lessons unlock, where backups live and what the security terms mean.
- **Walkthroughs inside the hands-on areas.** Every Investigation lab case has a **Guide** button in its top bar that explains the top bar, status strip, each of that case's six tools, the case file and a good first 10 minutes. Practice labs show **New here? How practice labs work** (what each tab holds and where to start) and every lab has **How this lab works** under its goal. Both open by themselves on the first visit only. Security+ project pages have **How this works** next to the title, covering the three project steps, the side buttons and how to start. Until you open them once, these buttons read "New here?" in the accent color. *Why:* opening a lab or case for the first time showed a dense screen with no explanation of what you were looking at.
- **Practice labs**, a library of 124 exercises opened from the certification picker. It includes 10 analyst tools (Windows Event Viewer, SPL-style and KQL-style search, packet analysis, a Linux terminal, directory administration, endpoint process tree, ATT&CK mapping, digital forensics and cloud monitoring), practice versions of all 60 guided cases and 12 weekly labs, 14 A+ and Network+ simulations, 14 SOC follow-up reviews and a timed 25-minute SOC shift. *Why:* the lessons explained security tools but gave few chances to actually use them.
- **One incident across several tools**. The same seeded records flow from Event Viewer into SPL search and through G02, W01 and P003 to a cited handoff, the way a real analyst follows one alert across a SIEM and a ticket.
- **Portfolio reports**. Projects can produce an editable Markdown report or a searchable PDF after you review and redact the draft.
- **Encrypted investigation backup and restore**. Investigations can be saved to a passphrase-protected file (AES-GCM with a PBKDF2-derived key) and restored into another profile. Restore adds missing attempts, skips exact duplicates and stops on conflicts in one transaction. *Why:* course backups did not include investigations, so moving to a new PC or browser lost them.
- **Single-case backups and scoped deletion**, so one large case history can be moved or cleared on its own.
- **Encrypted practice files and private sessions** for the practice labs.
- **Trademark and privacy notices**. Settings now has **About Driftdeck** and **Privacy** in every track, and the app uses full CompTIA certification names with a clear "not affiliated with CompTIA" notice. *Why:* needed before anyone outside the project uses the app.
- **A+ objective videos with follow-up questions**. Every 220-1201 and 220-1202 objective now lists its free Professor Messer videos (136 in total). The player loads only when you press Play, uses YouTube's privacy-enhanced domain, and opens 3 questions when the video ends (411 new questions, all `unreviewed`). Offline copies and the desktop app open videos in your browser instead. *Why:* the study guide had text for every objective but no video or quick check to go with it.
- **Human question review queue**. All 991 questions have a review status in `src/question-review.json`, and `npm run review-report` writes `docs/question-review.csv`. Every question starts as `unreviewed`. *Why:* CompTIA does not endorse AI-generated practice questions, so each one should be checked by a person before launch.
- **Roadmap revision** sequencing 85 activity conversions, 14 diagnostic upgrades, 10 analyst tools, the shift simulation and release checks, with acceptance criteria per activity in `docs/Activity-backlog.md`.

### Changed

- **The Investigation lab opens in Guided mode** instead of Standard, so a first case shows highlights and offers coaching. Standard, Exam and Unsupervised are one click away, and resumed cases keep the mode they were started in. *Why:* Standard was a hard first step for someone new to SOC work.
- **A+ videos play inside the Windows app**. The desktop host now lets its one frame load only the 136 listed youtube-nocookie.com embeds and lets through only the hosts that player needs (including the check script YouTube loads from www.google.com, without which playback stops after about 40 seconds). Everything else stays blocked. Play starts the video with one click, and only copies opened straight from disk still open videos in your browser. The in-app Privacy notice and the docs now say that A+ videos load from YouTube only after you press Play. *Why:* switching to a browser and back broke the watch-then-answer flow.
- **License chosen**: Driftdeck is now proprietary, all rights reserved, replacing the placeholder that granted no license. The code and study content can be viewed but not reused without permission. *Why:* the questions aren't human-reviewed yet and a commercial launch is still being planned, and an open license could not be taken back later.
- **New visual design**. Graphite neutrals replace the green tint, a single ember accent marks only the main action and your current place, cards use thin outlines instead of filled blocks, corner radii are reduced to three sizes, the overview is quieter and numbers use tabular figures. Correct answers get a green edge. *Why:* the earlier look read as generic and AI-made.
- **Preview labels**. After auditing all 124 practice labs against their briefs, 76 are marked **Preview** and 48 count fully. Preview labs stay playable but are left out of progress totals and review scheduling, and the portfolio counts four eligible projects. *Why:* progress should only count work the app can actually check.

### Fixed

- **First-session walkthroughs.** Opening help keeps unfinished answers and focus. Course searches distinguish week 1 from week 10. Guided repair tickets suggest a first command. Practice labs require a fresh search after a query changes. Investigations distinguish resuming an attempt from starting in Guided mode and warn before leaving unsaved work.

- **Settings → About** now says how to erase data in the Microsoft Store app (uninstall it) and credits Professor Messer for the A+ videos, with a link to his channel. It previously named only the downloaded app's profile folder.
- CompTIA A+ backups and resets now include video best scores for the selected core. A failed save offers retry and backup. Answering a checkpoint or closing notes keeps an active player in place.

### Tests

- `src/guide-check.cjs` covers the welcome banner, all four guide tabs, keyboard focus, the **?** shortcut (ignored while another dialog is open), hiding the banner across reloads, the guide buttons in the picker, Security+ and Network+ toolbars, and the Investigation lab, Practice labs and project walkthroughs.
- GitHub Actions now runs the build freshness, question inventory and browser checks on pull requests and updates to `main`.
- The suite grew from 14 to 19 test scripts, adding recovery, studio layout (all 124 labs at 390 and 1440 pixels), seeded outcomes (496 lab models), preview and question review checks. An upgrade and rollback check covers investigation records from preview 3 and 4.8.0.

## 4.8.0 - 2026-12-18

### Added

- **A+ and Network+ study guides**: 88 objective guides across Core 1, Core 2 and Network+, readable ahead of time from **Study guide** without changing unlocks.
- **Alternate unit finals**: each unit has two final forms, and a direct retry switches forms, so passing means knowing the material rather than remembering the last attempt.
- **14 diagnostic labs**: simulated repair tickets with inspect, change and retest steps, in **Guided** (coaching) and **Independent** modes.

### Changed

- A+ and Network+ backups use a new v3 format. 4.8.0 reads v1 and v2 backups and imports marked answers still in a draft. Security+ keeps schema 5.
- Saved tickets migrate automatically, and existing question IDs and unlocks are unchanged.

## 4.7.1 - 2026-12-18

### Fixed

- **Your marked answer is no longer lost** when a quiz is replaced or you leave early. The draft and score are saved together, and your first attempt score stays fixed while later attempts update the latest score.

### Added

- **Separate unit finals**: 70 final questions that never appear in topic practice, so a final measures something you haven't already drilled.
- **Practice my weakest domain**, which starts up to 10 questions from your lowest tested area.
- **Small sample** flags on scores based on fewer than five distinct questions, and a clear difference between "not tested" and "zero correct".
- **SY0-801 objective map** linking the 60 lessons to all 27 numbered objectives.
- **Weekly backup reminders** on the picker and overview once you have progress.
- **Screen reader announcements** for answer feedback and timed exam milestones.
- **`npm test`** runs every offline suite and rejects a stale `index.html` build.

### Docs

- Upgrade steps, regression results and remaining coverage gaps in `docs/Verification-4.7.1.md`, and a plan for the 99 remaining activity conversions.

## 4.7.0-preview.3 - 2026-12-17

### Added

- **Benefits notice** investigation with independent callbacks, a payroll cutoff and holds that need the payment owner's authorization.
- **The full 14-case SOC queue** in the Investigation lab, each with seeded evidence, interactive probes, draft changes with validation and rollback, and a shared console.

## 4.7.0-preview.2 - 2026-12-17

### Added

- First import of Driftdeck 4.7 into this repository: the Security+ course, A+ and Network+ tracks, flashcards, practice exam, SOC projects and the first two Investigation lab cases, **Unfamiliar session** and **Invoice switch**.

