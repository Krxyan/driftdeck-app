# Driftdeck roadmap

**Revision 7 · Practice labs review build based on v4.8.0**

[Practice lab guide](Practice-labs.md) · [Individual activity targets](Activity-backlog.md) · [Recovery checks](Recovery.md) · [Investigation architecture](Investigation-lab.md)

The review branch adds a practice library of 124 entries. These include 99 first or extended versions of earlier activities, 14 follow-up reviews, ten analyst tools and one timed shift. Existing course gates and v1 investigation records are separate. An entry in the library establishes availability. It does not imply full acceptance.

## Implementation and remaining work

| Phase | Implemented on this branch | Remaining acceptance work |
| --- | --- | --- |
| 1 · Recovery | Separate encrypted investigation backup, single-case option, additive restore, conflict detection and scoped deletion. Encrypted practice files can open into a private session. | Windows checks remain open. Test Windows 10/11 upgrade, recovery, low storage and rollback. Default local data remains plaintext. Plan oversized single-case archives, stable ID migrations and OS-protected storage. |
| 2 · Event tools | A1 Windows event browser and A2 bounded SPL share generated records. Exact ID grading, alternative query and broad-query rejection are tested. | Still needs independent learner validation, richer log trees and broader negative query fixtures. |
| 3 · Connected pilot | G02, W01 and P003 share the seeded incident, pins and a cited handoff. The browser test exercises the chain and downloads both formats. | Compare guided and independent learners. Verify an evidence-based escalation with a second analyst. |
| 4 · Security+ | G01–60 and W01–12 have in-app exercises with course links. Checks feed a review list. W03 hashes new local strings. G36 and G46 cover additional procurement and governance decisions. | Some scenarios use preset choices or shuffled rows. Deepen packet and rule simulation, trust inspection, queues and generated evidence. Evaluate rubrics, transfer and retention for every ID. A second independent exam form is pending. |
| 5 · A+ and Network+ | C101–105, C201–204 and N01–05 complement the original tickets. Matching is optional. New exercises include PC assembly, diagnostic panels, a timed support call, subnet calculations, movable network nodes, cables, VLAN tests and telemetry. | Device and firmware controls remain compact. Extend the multi-ticket support queue, device emulation, ACL editor, varied telemetry faults and full exam subtopic review. Test all tasks with a keyboard and on Windows. |
| 6 · Portfolio | P001–007 and Q01–06 can produce editable Markdown and searchable PDF drafts. Q06 uses a checked project. P004 shows live routing and detection results. | Replace constrained linear flows with branching editors. Strengthen revision history, evidence quality, multilingual PDF rendering, redaction and human review. Verify interview timing aloud. |
| 7 · Analyst practice | B1–4 and C1–4 cover packet diagnosis, KQL, virtual files, directory access, process containment, ATT&CK, forensics and cloud logs. R01–14 provide second opinions with changing findings. | Expand query and packet features, interactive imaging, directory policy controls and long-form investigations. Alternate findings are follow-ups. Changes to original incident engines require replay compatibility. |
| 8 · SOC shift | Fourteen overlapping alerts, delayed replies, shared search, a running clock, deadlines, impact totals, handoff and text report. Synthetic clock checks cover perfect, missed and false-positive outcomes. | Integrate live state across all ten tools and measure full human runs. Add richer communications, branching business impact and an independently reviewed response-time rubric. |
| 9 · Release | Offline build verification, practice file encryption, bounded input, download allowlist, test automation and a Windows package verifier. | Native Windows and Narrator runs, formal accessibility and security assessments, trusted signing, authenticated update distribution, failure recovery and rollback remain release blockers. Manual updates only. |

## Verification strategy

- Run `python build.py` and `npm test`. The studio suite checks initial models for eight seeds per entry, screen fit, input labels, the shared incident, private files, selected successful paths and plausible errors. The outcome suite also checks four seeds for each activity, including a passing state, serialization round trip and missing decision. Full learner journeys and independent content review remain open.
- For each row in [the backlog](Activity-backlog.md), record a fresh seed, a correct result, a plausible failure, keyboard path, save, replay, and feedback. Leave the earlier exercise available until recovery is verified.
- Compare distinct diagnoses and outcomes, ignoring rotated usernames and IDs. The original v4.8.0 tests produced only two correct configurations in nine diagnostic units over 100 seeds. Re-measure repaired scenarios individually.
- Keep a synthetic profile for each supported runtime. Record the exact Windows and WebView2 versions, interrupted writes, storage limits and rollback results. Never commit personal exports.

## Tool acceptance targets

| Sequence | Tool | Demonstration required for acceptance |
| --- | --- | --- |
| A1 | Windows Event Viewer | Browse log tree, event list and raw details. Reconstruct a timeline using 4624, 4625, 4720, 4688 and 1102 with unrelated logons and duplicates. |
| A2 | SPL-style search | Time picker, fields and table. Support search, where, stats count by, sort, table and top. Accept equivalent result sets and catch extra rows. |
| B1 | Packet analysis | Packet, detail and bytes panes, display filters and stream following. Identify anomalous transfers, scanning and DNS anomalies in synthetic captures. |
| B2 | KQL-style query | Reuse A2 fixtures. Query sign-in and endpoint tables with where, summarize, project, order by and ago(). Grade grouping, time boundaries and returned records. |
| B3 | Linux terminal | Isolated virtual files with ls, cd, cat, grep, find, chmod, pipes and history. Find the changed file and verify permission state after replay. |
| B4 | Directory administration | Users, groups, OUs, resets, lockouts and policies. Resolve one ticket without granting unrelated access. |
| C1 | Endpoint detection | Inspect a process tree, isolate the affected host and account for service disruption. |
| C2 | ATT&CK mapping | Map observed behavior to tactics with drag and keyboard actions. Accept defensible alternatives with cited evidence. |
| C3 | Digital forensics | Order volatile evidence, simulate imaging, verify a digest and retain custody across a handoff. |
| C4 | Cloud monitoring | Trace audit events to a storage exposure and test that approved access still works after remediation. |

## Earlier releases

## 4.8.0 changes

- [x] Add 88 numbered study topics, 88 objective scenarios and 70 alternate final items. Preserve existing unlocks, notes, scores and saved quizzes.
- [x] Add guided and independent tickets across the 14 existing units. See the [workshop reference](Workshops.md).
- [ ] Review each exam outline bullet against the written material and test each distractor with a second reviewer. Add longer practical investigations and timed mixed forms.

## 4.7.1 changes

- [x] Preserve the first marked answer. Save marked answers before feedback. Retain first and latest results through draft replacement, reload and backup restore. Keep the 4/5 gate on submission.
- [x] Remind learners to export each active course weekly. Exclude investigations until their restore format is ready.
- [x] Check generated artifacts and run all regression scripts with `npm test`.
- [x] Target the weakest tested domain. Show untested topics separately and flag samples below five distinct questions.
- [x] Add accessible feedback and timed exam cues. Verify native speech output as part of the Windows baseline.
- [x] Map 60 lessons to 27 numbered SY0-801 objectives. Flag thin coverage in 4.2 and 5.1.
- [x] Reserve 25 Core 1, 20 Core 2 and 25 Network+ questions for new finals. Keep them out of mixed and topic practice.

[Earlier study design](Roadmap-revision-2.md) · [Archived roadmap](Roadmap-v4.7.md)
