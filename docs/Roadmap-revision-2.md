# Driftdeck improvement roadmap

**Revision 2 · Based on v4.7**  All releases below are proposed. Order indicates dependencies. There are no promised dates.

Keep Security+ first for the SOC path. Give beginners a specific A+ or Network+ exercise when they need it, then return them to the lesson they left.

**First decision**  Keep the first marked answer, even when a learner replaces an unfinished quiz. Keep the existing 4/5 unlock rule.

## What the current app does

I reproduced quiz replacement and checked item overlap in temporary Chromium profiles using both v4.7 HTML editions. I also inspected the assessment, validation and dashboard code. These checks describe the software. They do not estimate anyone’s chance of passing a CompTIA exam.

**A first answer can disappear**  In A+ Core 1, Core 2 and Network+, give a wrong answer in topic practice, read the explanation and replace the unfinished quiz. Finish the original topic correctly. The app counts the corrected answer as correct on the first try. It updates the first-answer record only at quiz completion.

**Practice reveals the whole unit quiz**  Across 14 units, all 70 unit quiz questions also appear in topic practice. Shuffling changes their order. A 4/5 pass can measure recall of those questions. Keep the unlock rule and measure independent work separately.

**Some Security+ topics have little evidence**  The 90-item mock uses 27 objective codes from the course. Asset inventory (4.2) and governance documents (5.1) each appear once. The review screen already shows first and latest results overall. The home chart uses the latest answer per item.

**New questions can disturb old progress**  The A+ and Network+ profiles use array positions and expect five questions per unit. Inserting or reordering items without a migration could attach a score to the wrong question or cause an old backup to fail validation.

## Release order

| Proposal | Focus | Starts |
| --- | --- | --- |
| 4.7.1 | Keep the first answer | Start here |
| 4.8 | Choose the next useful hour | After 4.7.1 |
| 4.9 | Reserve questions for independent practice | After stable IDs in 4.8 |
| 4.10 | Teach one incident from four angles | After the skill map |
| 5.0 | Make a case another analyst can review | After independent cases |
| 5.1 | Make public installation dependable | Before broad distribution |

### 4.7.1 · Keep the first answer

A learner who asks for help should still see the mistake that led them there.

- [ ] Save each marked answer in the same update as the quiz draft, before showing feedback. Record first and latest results once per answer. Leave unanswered items untouched.
- [ ] Keep quiz scores and the 4/5 unlock tied to submission. Closing, replacing or reloading a draft must never award a pass. Offer a clear retry if a local save fails.
- [ ] Keep existing results and label them as history from completed quizzes. Lost answers cannot be reconstructed. Preserve separate profiles for both A+ cores, Network+ and Security+.

**Release check**  Miss a question, replace the quiz and answer it correctly later. For that item, first is 0/1 and latest is 1/1. Resume twice, restore a backup and switch tracks. Neither the counts nor the locks change.

### 4.8 · Choose the next useful hour

Give each track a useful next step, even when a learner has no exam date, missed a day or only tried one question.

- [ ] Give each skill and question a permanent ID. Migrate v4.7 notes, quiz drafts and scores from the fixed order before adding new questions. Keep the old backup intact and show a restore preview.
- [ ] Show first, latest and delayed results by skill with denominators. Flag fewer than five distinct items as limited evidence. For a missing history or an unseen skill, show “Not tested”.
- [ ] Try a fresh scenario seven calendar days after a correction. Keep ordinary study-day reviews separate. Offer one optional prerequisite with a reason, estimated time and a return link. Keep the five-hour weekly limit.

**Release check**  Reorder two questions in a test copy and restore an old profile. The same question still owns its result. A DNS exercise can take a learner from Security+ to Network+ and back without changing Security+ scores or losing a draft.

### 4.9 · Reserve questions for independent practice

Let learners distinguish familiar exercises from their first attempt at an unseen problem.

- [ ] Check each exam code and objective version against CompTIA before authoring. Map each skill to a lesson, example, question and practical task. Show uncovered skills. Prioritize Security+ 4.2 and 5.1 with two fresh cases each.
- [ ] Add one independent five-question check per introductory unit. Target 25 new items for Core 1, 20 for Core 2 and 25 for Network+. Keep the original 70 available for practice. Turn explanations on after submission in independent mode.
- [ ] Build a second 90-item Security+ form, including five practical tasks. Use original scenarios, review distractors and document the objective mix. Exclude reserved scenarios from lessons, review queues and delayed checks until used.

**Release check**  Finish every practice set. All 70 new unit items and all 90 items on the second mock must still be unseen. Check IDs automatically and have a reviewer look for paraphrases. Label retakes and never convert practice percentages into an official scaled score.

### 4.10 · Teach one incident from four angles

Move from matching labels to deciding which clue matters. Make every case playable offline with a keyboard.

- [ ] Pilot the ticket below in a guided version, then use a different ticket without hints. Ask for a decision, two evidence references and one alternative explanation. Show the reasoning after the answer.
- [ ] Start with one independent lab for each A+ core and Network+. If the pilot works, expand to one per unit, 14 in total. Provide diagrams with a text equivalent and permit a return to Security+ without requiring another certificate.
- [ ] Start Security+ with P003 alert triage. Vary the evidence across routine, suspicious and inconclusive cases. Score evidence, decision and handoff separately. Follow with P001 phishing and P004 monitoring.

**Release check**  Change one decisive fact. A learner who always escalates must fail at least one case. A correct decision with a blank handoff earns decision credit only. Run every branch using a keyboard.

### 5.0 · Make a case another analyst can review

Help a beginner take a defensible piece of work into an interview.

- [ ] Use P003 first. Capture a timeline, source IDs, decision, alternative explanation, uncertainty and next owner. Save revisions. Require a 90-second explanation of which fact would change the decision.
- [ ] Check references and timestamps in software. A person reviews the reasoning against a visible rubric. Keep “Submitted” and “Reviewed” distinct. Repeated filler cannot earn review credit.
- [ ] Preview a Markdown case study labelled “Simulation”. Exclude personal notes and profile data by default. Apply the format to the six remaining projects only after a second reader can follow P003.

**Release check**  Give a reviewer only the export. They can identify what happened, cite two records, explain one uncertainty and name the next action. Search the file for a test string planted in private notes. It must be absent.

### 5.1 · Make public installation dependable

Keep the desktop app offline and private while making upgrades predictable for a new user.

- [ ] Verify a clean install and an upgrade on supported Windows configurations. Check WebView2 availability, file dialogs, full screen, scaling, keyboard order, Narrator and recovery after an interrupted save.
- [ ] Test restoring each older backup, rejecting a different track, cancelling a restore and recovering a damaged file. Show which study-log fields are device-only. Export a portable backup only with explicit consent.
- [ ] Sign the Windows release and publish hashes, dependency notices, rollback instructions and a support policy. Keep public content original or licensed for redistribution. Document the offline HTML fallback.

**Release check**  On a clean Windows device, verify the publisher, open offline, upgrade a populated profile and recover from a failed restore without losing notes. Hold public distribution if the signature, recovery or accessibility checks fail.

## First development sprint

Five work items for v4.7.1. These are tasks for the development team, separate from the learner’s study time.

- [ ] **1 · Reproduce the missing answer**  Record the failed sequence in all three introductory tracks. Keep an untouched Security+ profile for comparison.
  **Evidence**  A failing test for the intended first result of 0/1.

- [ ] **2 · Save before feedback**  Write draft and result together. Try an interrupted save, a double click and a reload.
  **Evidence**  One first answer per item, no partial unlock.

- [ ] **3 · Protect older profiles**  Round-trip old backups with notes, a partially answered quiz and a completed unit. Reject a backup from the other core.
  **Evidence**  A comparison showing the same notes, locks and draft.

- [ ] **4 · Explain the result**  Test the first and latest labels with zero, one and five distinct answers. Add keyboard and screen reader feedback.
  **Evidence**  A learner can tell that a correction happened.

- [ ] **5 · Decide whether to release**  Run the existing course checks and the new regression. Ask a beginner to explain a corrected answer and resume the quiz.
  **Evidence**  Ship only if counts, saved work and unlocks survive. Otherwise keep the fix in testing.

## One learner hour

Five sessions per week. Include prerequisite work inside the hour. Carry unfinished work forward without doubling the next day.

| Activity | Minutes | Task |
| --- | ---: | --- |
| Recall | 5 | Answer one due question without notes. |
| Study | 20 | Learn the target concept. Include any optional prerequisite here. |
| Investigate | 25 | Use the evidence to solve a ticket. On day five, use this block for the weekly lab. |
| Check | 10 | Take the quiz, explain one miss and choose what to revisit. |

## Proposed lab · One ticket, four decisions

Fictional training example for v4.10. Each track uses its own clues. After a desk move, one laptop cannot open the payroll site by name. A nearby device still works. Use the clues for each role to decide what to do next.

### A+ Core 1 · Is the dock broken?

- **A1** The wired adapter reports a 1 Gbps link.
- **A2** The laptop reaches its local gateway and the approved test server by IP address.

1. Replace the dock and cable immediately.
2. Compare name resolution with the nearby device.
3. Request a new subnet for the desk.

**Answer 2**  A1 shows a link and A2 confirms traffic can cross it. A failed lookup can still block a site by name. Compare the two laptops before changing hardware.

**If one fact changes**  If the link were down and the gateway unreachable, check the physical connection first.

### A+ Core 2 · Which change is justified?

- **B1** Windows shows a manual DNS setting left by a temporary support procedure.
- **B2** A new support ticket authorizes returning this laptop to automatic DNS and recording the result.

1. Record the old setting, apply the approved change and retest the name.
2. Set a public DNS server for every device.
3. Reinstall the payroll application.

**Answer 1**  B1 identifies a local override and B2 limits the authorized change to this device. Save a rollback record and document the retest.

**If one fact changes**  Without approval, document the mismatch and request authorization before changing it.

### Network+ · Where does the request fail?

- **N1** The laptop reaches the test server by IP. Its configured resolver times out.
- **N2** The approved resolver returns the expected address for the same name from this laptop.

1. The evidence points to the default route being absent.
2. The payroll web service is confirmed down.
3. Investigate the configured DNS resolver or the path to it.

**Answer 3**  N1 separates IP connectivity from a failed name lookup. N2 supplies a working comparison. These records do not distinguish a stopped resolver from a blocked path to it.

**If one fact changes**  If both resolvers returned the right address, investigate the application connection next.

### Security+ · Should the analyst escalate?

- **S1** The resolver changed at 09:12. A temporary support ticket names this laptop and the same address.
- **S2** The ticket’s approval record is missing. Policy requires confirmation before closing and escalation on a verified denial.

1. Close the alert because the ticket has the same address.
2. Keep the case open and verify authorization with the change owner.
3. Declare a confirmed compromise immediately.

**Answer 2**  S1 makes routine support work plausible. S2 leaves authorization unresolved. Record the ticket and event, name the change owner and request confirmation.

**If one fact changes**  If the verified owner denies the change, preserve both records and escalate under the stated policy.

## How to judge progress

**Learning**  With five consenting beginners, record how many can explain their scores and resume unaided. Seven days later, use a fresh problem on the same skill. Report correct decisions, valid explanations and missed follow-ups separately. Treat this as a usability pilot.

**Content**  Keep core codes independent. Record the author, source, objective version and review date. Require a second review of every reserved question. The proposed bank sizes are content targets, not a claim of full exam coverage.

**Access and privacy**  On every release test keyboard-only use, 200% zoom, visible focus, text alternatives and reduced motion. Check offline startup, blocked storage, cross-track imports and recovery with synthetic notes. Never send learner history to a server by default.

**Scope**  Keep accounts, leaderboards, cloud sync and an AI tutor out of this sequence. Reconsider them only if a learner trial identifies a specific obstacle that a local feature cannot solve.

## References

- [CompTIA certification catalog](https://www.comptia.org/en-us/certifications/) — Check current exam objectives before expanding a track. Codes in this plan refer to the installed v4.7 content.
- [Cepeda et al. on distributed practice](https://doi.org/10.1037/0033-2909.132.3.354) — Rationale for delayed retrieval. Seven days is a proposed experiment.
- [NIST NICE Framework](https://doi.org/10.6028/NIST.SP.800-181r1) — Describe practical work as observable tasks and skills.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) — Use keyboard, contrast and focus criteria alongside native Windows testing.

## Repository notes

The [previous plan](Roadmap-v4.7.md) is archived. Open [the interactive edition](Roadmap.html) locally for the example lab. With Node and Playwright Chromium installed, run `node docs/check-baseline.cjs` from the repository root. This test reproduces v4.7 behavior, including the missing first answer. Reverse that assertion for v4.7.1. Run `node src/tracks-check.cjs` as the existing upgrade and switching check.
