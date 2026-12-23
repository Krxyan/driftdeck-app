# A+ pre-merge bug review

Scope covers the generated file opened offline in Chromium. Tests use local fixtures, no production profiles. Screen readers, native zoom, physical devices, Windows WebView2 and real beginner outcomes still need independent validation.

## Reproduce and retest

| Severity | Screen and reproduction | Observed → intended result | Verification path |
|---|---|---|---|
| High | Save both cores after opening a new ticket, then restore | A hard-coded maximum rejected current profiles. Validate each supported version and keep invalid imports atomic. | aplus-backup-check, core-exam-check |
| High | Start a Core 2 exam, quit and reopen without passing any units | The timer ran behind an unmarked Core 1 landing page. Offer a direct return on the picker and label the running core. | core-exam-check |
| Medium | Report an exam item, then open its note outside the exam | Editing a note showed a reserved prompt. Redact it in the list, editor and export. | aplus-tools-check, source inspection |
| Medium | Focus an open readiness disclosure or Resume exam at expiration | A full render dropped focus and collapsed disclosures. Restore each open panel and focus the corresponding control. | core-exam-check |
| Medium | Close a help desk ticket with a note and select Try again | The note disappeared immediately. Request confirmation, preserve it on cancel and retain scores after reset. | service-check |
| Medium | Inspect answer buttons before selecting in A+ practice and exams | The action suffix matched the stored key. Use display positions, then translate on selection. | tracks-check, core-exam-check, aplus-check |
| Medium | Use the picker and course screens at 360 or 390 pixels with 200% equivalent scale | Fullscreen control extended past the viewport. Wrap the toolbar with a second line. | scripts/aplus-layout-qa.cjs |
| Medium | Request hints on an independent ticket | The summary omitted possible help. Label hints and deductions. The result still measures practice with optional help. | service-check |
| Low | Make a mistake and immediately correct it | Delayed review appeared later without advance explanation. Show the next review and explain early retries. | retention-check |
| Low | Tab from help desk feedback to the next choice | All evidence controls repeated first. Move feedback adjacent to the decisions. | service-check |

The original and replacement profiles use the same keys. The profile version advances only for A+. A separate reviewer exercised versions 1–11 with empty simulation and exam state and 1,101 scheduled review ID round trips. This does not cover every possible historical backup. The original version cap failure occurred during development. GitHub checks on the corrected lab and practice branches passed.

## Boundaries

A saved offline file contains its own scoring material. UI isolation prevents casual previews, and cannot provide a secure exam environment against someone inspecting source. Keep the timing accommodation question open under WCAG 2.2.1. The reserved forms use fixed timing. Native focus announcements, screen magnification and a formal WCAG 2.2 AA audit need further testing. No claim of certification.

## Question review

Independent technical review found a contradictory camera test in 220-1201 item 4, ambiguous collation, socket compatibility, and a Windows share permission incorrectly called Modify. Other revisions clarify the Windows firewall profile, distinguish free space on different volumes, and reduce answer clues for memory and fiber. See the eight changed rows in src/reserved-core*.txt. Two new Core 2 practice prompts also overlapped earlier examples. Replacements preserve row IDs and objectives. No review status was promoted.

The optional matrix runs with `node scripts/aplus-layout-qa.cjs` from the repository root. It uses Chromium CSS viewport and device-scale equivalents for 100%, 125%, 150% and 200% across eight screen sizes, from 360 × 800 to 1920 × 1080. It inspects 19 states per combination, including picker, backups, lessons, help desk, interrupted exams and results. Dialog tests check focus in both tab directions. Layout assertions measure viewport overflow and visible controls, not every possible overlap or screen reader announcement.

## Executed checks

The final file (SHA-256 da32446d7fe2159b448988fbcaae04132b1919fdea2e4d13d331b88d9219a59f) passed 608 layout observations in Chromium 151.0.7922.34. No monitored network request, page error, console error or layout warning occurred. The first ticket in both cores passed wrong decisions, hints, cancel and confirmed reset checks at 390 guided and 1440 independent. Both timed exam paths passed keyboard return, changing answers, domain counts, old notes, import, submission, alternate forms and expiry focus. Both retention paths passed early retries, delayed recall, interrupted work and failed writes.

Under parallel browser load an earlier Phase 6 local run hit the 3.5-second page navigation timeout in progress-check.cjs. The same test passed on that snapshot when rerun independently. GitHub's full Phase 6 job also passed. The test now allows 15 seconds for navigation while retaining the shorter interaction deadline. No assertions were removed.

GitHub also caught a regression in docs/check-baseline.cjs. Its old fixed action IDs could pick a different answer after shuffling. The updated test now resolves the intended answer by display position, using the same assertions as before. Local replay on both A+ cores and Network+ recorded −1 for the wrong first attempt and +1 for the successful retry. No unit final IDs appeared in ordinary topic practice.
