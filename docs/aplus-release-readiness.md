# A+ release readiness

Candidate for an offline pilot. The software tests and the learning evidence answer different questions. The checks exercise behavior. No score in this report predicts an exam result.

## What changed

See [current subtopic examples and remaining exercises](aplus-subtopic-review.md) for each objective. The [baseline audit](aplus-learning-audit.md) mapped 27 Core 1 and 36 Core 2 numbered objectives. Coverage is still 63/63 **at parent level**. Neither the original matrix nor this report certifies every bullet under those objectives. A detailed instructional review is still required, especially for unsupported prerequisites and short explanations.

| Evidence | Audit snapshot | Candidate |
|---|---|---|
| Units, required checkpoints, numbered readings | 9, 27, 63 | 9, 27, 63 |
| Beginner foundations | Prerequisites assumed in three domains | 24 short sections, 15 hardware/network and 9 OS |
| Worked examples for flagged topics | Seven thin or missing | Seven worked examples with 21 checks |
| Offline video summaries and questions | 136 and 411 | 136 and 411 |
| General practice | 150 per core | 300 per core |
| Reserved timed exam items | None, shared with practice | 180 per core across two alternating forms |
| Applied reading cases | None | 19 ungraded decisions across 16 readings |
| Unit final items | 90 across two sets | 90 unchanged |
| Practical work | 9 graded repairs, 9 optional practice labs | Same plus 18 help desk scenarios in two modes |
| Interactive visuals | No dedicated six-part series | Six modules including seven simulated Windows utilities |
| Additional formats | Single choices and matching | Eight optional select-two and ordering exercises |

The worked examples address subnet boundaries and gateways, PoE injectors, modular cables, application-specific touch settings, SSD disposal, Reliability Monitor and per-app data restrictions. A learner can still skip optional study. The older units retain the same unlock rules.

## Evidence and open work

- [Question inventory](question-review.csv) contains 1,701 A+ records. 1,146 are unreviewed, 555 marked rewritten and **zero verified**. This includes help desk decisions and the 19 [offline reading cases](aplus-offline-transfer.md). No editorial sign-off is implied. All new items remain unreviewed.
- Core 1 practice domain counts are 39, 69, 75, 33 and 84. Core 2 has 84, 84, 69 and 63. The two reserved forms per core use 12/21/22/10/25 and 25/25/21/19 respectively. Earlier saved exams continue using their old items. Repeating the third sitting reuses the first form.
- The automated screen covers 492 applied practice rows and 360 reserved rows. Of 852 keys, 191 were uniquely longest and 181 uniquely shortest. Treat these as review flags. Run `node src/aplus-quality-check.cjs --details` for IDs. Wording checks cannot establish unique meaning, credible distractors or sufficient teaching.
- Provisional categories for those 492 practice items are 99 foundational, 221 applied, 123 diagnostic and 49 multi-step. These are editorial targets, not calibrated difficulty. Legacy units and video checks have not all received individual distractor analysis. More than one question may probe the same skill.
- [Offline learner sample](aplus-learner-evaluation.md) records citations and confidence. An introductory reader answered 12/24, abstaining on 12. The broader reader answered 24/24. A diagnostic-excerpt reader scored 21/24 but only 14 decisions had strong supporting evidence. Each of three simple baselines got 6/24. The examiner graded finalized responses. Small samples, pretrained models, instruction-only isolation and unsupported reasoning rule out conclusions about real learning. No new learner data were collected from people.
- [Retention rationale](aplus-retention.md) documents the evidence and limits for retrieval, mixed topics and increasing delays. The review schedule is a design choice. There is no human retention study.

## Engineering checks

See [QA reproductions](aplus-qa.md). Tests use Chromium with synthetic profiles and keyboard actions. Network videos are optional. Course progress stays in the existing browser profile and needs a file backup before moving the offline file. Restoring a backup intentionally replaces its target. Legacy interrupted forms continue with original IDs and remain separate from first sittings on reserved material.

| Check | Result and scope |
|---|---|
| Bundle | python build.py and python build.py --check produced the same SHA-256 as [QA](aplus-qa.md). No code changes in this report. |
| Automated suite | See candidate checks and the checks on this report. The suite includes generated build integrity and question inventory. |
| Browser | Chromium 151 from file URLs, 608 automated layout observations, zero reported overflows or console and network faults in the matrix. No human manual acceptance or WebView2 run. |
| Accessibility | Keyboard exercise, modal Tab and reverse Tab containment, focus return on timeout and label review. Scale equivalents use viewport sizing and pixel density. No assistive speech testing or conformance claim. |
| Progress | A separate browser profile imported a combined v7 backup from main at 1607f12 into v11. Compared notes, old response prefixes, unit levels, bests, entire interrupted exam including flags and the other core’s marked quiz draft. After reload, the timed form submitted with all 90 review entries, and the incorrect draft still showed incorrect. |
| Negative paths | Invalid exam IDs and deadlines, denied writes, report text escaping, interrupted drafts and closed-ticket cancellation exercised. A prior local run timed out under contention. The same test passed in isolation. |

The generated file is 2,181,097 bytes. Three fresh file loads on this shared two-CPU Linux environment with concurrent tests took 2,630, 1,029 and 865 ms through loadEventEnd. Opening Core 1 through the second animation frame took 305, 180 and 219 ms. This is a small, load-sensitive sample. A previous navigation timeout and retry are recorded in the QA report. No comparison with a student’s PC is implied.

## Evidence-based ratings

These are engineering judgments on the candidate. Scores under 7 need additional evidence or content review. Scores above 8 require direct execution on important paths. An overall rating is a release judgment, not an average or a prediction.

| Area | /10 | Rationale |
|---|---:|---|
| Beginner accessibility | 7 | Foundations and guided modes help, but the short path still allows skipping prerequisites. |
| Teaching quality | 7 | Worked examples and delayed feedback are present. Some decisions needed evidence outside the assigned excerpts. |
| Technical correctness | 7 | Review corrected eight exam scenarios. No complete independent expert sign-off. |
| Objective coverage | 7 | 63 parent mappings, no comprehensive after-review of subobjectives. |
| Practical learning | 8 | Evidence and verification required in 18 cases. Finite choice sets still permit guessing. |
| Question difficulty | 6 | Expanded situations, no calibrated item statistics. |
| Question fairness | 6 | No duplicate prompts in the scanned subset. Answer lengths and legacy choices remain review targets. |
| Knowledge transfer | 5 | New situations but only a limited artificial sample. |
| Exam simulation | 8 | Two weighted, disjoint forms and timer recovery. Limited forms, separate performance exercises and no adjustable timing. |
| Interface quality | 8 | Direct return, one primary action, sample sizes and responsive checks. |
| Accessibility | 7 | Keyboard coverage and reflow checks. Assistive audio, timing accommodations and full WCAG evaluation outstanding. |
| Performance | 7 | Single small bundle with variable cold starts under contention. |
| Offline reliability | 9 | File-based exercises and monitored offline journeys pass. External playback requires a connection. |
| Data preservation | 8 | Migration, rollback and restore tests. Browser storage can still be cleared. |
| Overall release readiness | 7 | Suitable for a supervised pilot after checks. No broad educational or Windows assurance yet. |

## Pilot and human review

Recruit 5–10 beginners only with informed consent. Use pseudonymous IDs, collect no names, avoid raw backups or ticket notes and agree on deletion dates. Record prior experience, starting diagnostic, time on task, lessons, labs, first-attempt accuracy, unseen results, confusion and an unassisted troubleshooting observation. Repeat a matched task after one week where possible. Keep the second form unseen and counterbalance which form comes first. Accept withdrawal without penalty.

Ask a human reviewer to prioritize ambiguous distractors, missing support, length flags, and the 411 video questions. Record actual verification per ID. Review missed objectives against the official source cited in the audit. Test a real Windows upgrade with an older backup, screen reader and browser zoom before describing the product as broadly accessible. No participant recruitment, personal data collection, Windows release or store submission was performed.
