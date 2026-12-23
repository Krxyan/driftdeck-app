# Driftdeck · Product roadmap

**Goal**  Help a beginner explain a security decision, repeat it a week later, and defend it when one fact changes.

Security+ remains the first milestone for a learner targeting a SOC role. A+ and Network+ can fill gaps in troubleshooting or networking as they occur. Taking all three exams in sequence is optional.

## What the current app measures

I tested the personal v4.6 build in an empty, disposable profile and inspected the scoring rules. These are software checks, not evidence about a particular learner.

| Observation | Why it changes the plan |
| --- | --- |
| One wrong response followed by a correct retry changed the domain display from 0% to 100%. The original miss was still stored. | Keep the feedback. Display the sample size and distinguish corrections from first attempts. |
| Each of 60 finals shuffles the same five items. The 90-item mock has one form. | A high retake score can reflect familiarity. Reserve unseen scenarios for later checks. |
| The mock touches all 27 objective codes used by the lessons. Two codes, 4.2 and 5.1, have just one item each. | Check individual skills against the exam objectives. A broad domain average can hide a gap. |
| The “Unfamiliar session” case passed with correct evidence and routing but an empty handoff. Three strings of 20 repeated characters satisfied the project writing check. | Separate an accurate decision, a submitted report and a defensible explanation. |
| The desktop build is unsigned. Browser automation cannot verify native Windows behavior. | Test real Windows upgrades and assistive technology before recommending public distribution. |

## 4.7 · Choose a certificate

**Current release.** Launch into A+, Network+ or Security+. A+ separates Core 1 and Core 2. Restore each track independently. Preserve the existing Security+ course and SOC work. Use original exercises and local storage.

The new tracks introduce practice across the nine A+ and five Network+ domains. Their starting question banks are too small to predict readiness. Keep the exam code visible and review the published objective version before expanding the banks.

**Acceptance test**  Start a quiz in one track, switch to another, reopen the app and return to the draft. Confirm that notes, scores and unlocks stay with their original certificate.

## 4.8 · Make scores trustworthy

**First priority.** Use the existing first-attempt records. On each domain show correct answers out of distinct questions, the latest result and a separate count of corrections. Older attempts with no history stay unknown. Mark samples below five as limited evidence. Five is a display rule to test, not a readiness threshold.

- Map each skill to a lesson, a worked example, an independent question and a practical task. Start with 4.2 and 5.1, then check every code against the published objectives for the selected exam.
- Ask for low, medium or high confidence before marking a small diagnostic. Send high-confidence errors to the review queue first.
- Test the same idea in a different context seven calendar days later. Keep this separate from existing study-day intervals. Show “not yet tested” until it happens.
- Put one recommendation in the session plan, with the reason and estimated minutes. Preserve the one-hour budget.

**Acceptance test**  After a miss and a correction on the same item, show first attempt 0/1, latest 1/1, one correction and no delayed result. Only a new scenario can change the delayed result.

## 4.9 · Measure independent exam practice

Build a second Security+ form with original cases held out from study mode. Check for overlap in both wording and underlying scenarios. Tag each question by objective, skill and misconception. Use the existing published weight display as the blueprint. Add practical tasks that require interpreting a diagram or sequencing decisions. Show a worked solution after submission.

Prioritize fresh questions where there are few examples. Review the A+ cores separately. Keep A+, Network+ and Security+ results independent. Keep short practice available while expanding the banks.

**Acceptance test**  A learner who has seen every teaching example can still take a fresh assessment. Show exposure counts and label later retakes. Keep practice percentages separate from official scaled scores.

## 4.10 · Test SOC judgment

Start with P003 alert triage. Remove the prompt that tells the learner exactly which events to pin in the independent version. Offer a normal case, a suspicious case and an inconclusive case in a fictional queue. Let the learner ask for missing evidence before committing to a decision. Follow with P001 phishing and P004 monitoring.

**One decision, three outcomes**  A sign-in and export share session S42. The owner’s response is the variable.

| Evidence | Defensible next action |
| --- | --- |
| The verified owner denies S42. | Preserve the two event references and the denial. Escalate under the case policy. |
| The verified owner confirms an approved export that matches the record. | Document the matching approval and close under policy if no other evidence conflicts. |
| There is no response and the endpoint feed is delayed. | Record the uncertainty, request corroboration and keep the case open under the triage policy. |

**Acceptance test**  Score evidence, decision and handoff separately. Changing the decisive fact must change the appropriate response. Include benign cases so escalating everything fails.

## 5.0 · Produce work another analyst can review

Keep the existing portfolio milestone. Turn P003 into the first shareable case study before extending the format to seven projects.

- Require a timeline, source IDs, a conclusion, one alternative explanation, uncertainty and the next action with an owner.
- Check IDs and timestamps in software. A person reviews reasoning and clarity. Use “submitted” until the explanation is reviewed.
- Preserve revisions. Export Markdown with a simulation label and a preview that excludes private notes.
- Have the learner give a 90-second briefing and answer “What evidence would change your decision?”

**Acceptance test**  A second reader can reconstruct the decision from the export alone. An empty or filler response cannot earn a reviewed rating.

## First five development sessions

| Session | Deliverable |
| --- | --- |
| 1 | Freeze a test profile with one miss, one retry and one unknown legacy result. |
| 2 | Add first-attempt and latest counts next to each other. Test zero and one attempted question. |
| 3 | Write two new scenarios for each of 4.2 and 5.1. Have another reader check the answers. |
| 4 | Schedule a seven-day check and verify that ordinary retries cannot satisfy it. |
| 5 | Run a one-hour session with a beginner. Ask them to explain their score and pick tomorrow’s task without coaching. |

## How to decide whether this helps

Pilot with five beginners. Record raw counts, including people who miss the follow-up. On day one, give each person two matched skills. Alternate which skill gets a worked correction plus a delayed question. Give the other skill the current review flow for the same amount of time. On day eight, use fresh cases for both and record the decision and explanation before feedback. This small pilot can expose confusing prompts. A larger comparison is needed before claiming a learning effect.

Keep the learner’s schedule at five one-hour sessions per week. On review days, use 5 minutes for recall, 20 for study, 25 for a case and 10 for the quiz. On the fifth day, move 10 case minutes into the weekly lab.

## Engineering work throughout

Test an upgrade with populated profiles, interrupted writes, corrupted imports, cross-certificate restore attempts and offline operation. Test fullscreen, 200% zoom, keyboard access and Narrator on supported Windows systems. Keep exam content versions separate from app and backup versions. Plan signing before wider distribution. Defer accounts, leaderboards, cloud sync and an AI tutor until a learner trial identifies a specific need.

## Design references

- [Cepeda et al., distributed practice review](https://doi.org/10.1037/0033-2909.132.3.354) informs the delayed checks. The seven-day interval is a product experiment.
- [NIST NICE Framework](https://doi.org/10.6028/NIST.SP.800-181r1) provides a way to describe work in terms of tasks, knowledge and skills.
- [NIST SP 800-61 Rev. 3](https://doi.org/10.6028/NIST.SP.800-61r3) gives incident-response context. The fictional queue and grading rules are local exercises.

