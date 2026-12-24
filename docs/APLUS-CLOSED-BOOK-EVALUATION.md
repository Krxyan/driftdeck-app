# CompTIA A+ closed-book evaluation

This asks one question: do the offline lessons contain what a student needs? It does **not** measure human learning, predict an exam result or relate to CompTIA's scaled scores.

## Method

- Two AI examiners wrote 90 new questions per core from the exam objective titles, without seeing the lessons or the app's questions.
- Four AI learners, two per core, received only the visible lesson text and the questions. Keys were kept in a separate folder they were told not to open. That is an instruction, not technical isolation.
- Every answer needed a lesson title and a word-for-word quote. A script checked each quote against the lesson.
- These models already know IT and cannot forget it. So **raw accuracy says nothing here**. The useful number is evidence-supported accuracy: right answer, real quote, from the named lesson. A right guess without evidence counts as wrong and is marked NOT TAUGHT IN APP.

## Round 1, before the lesson changes

| Learner | Questions | Raw accuracy, with guesses | Evidence-supported | Not taught |
|---|---|---|---|---|
| Core 1, learner A | 90 new | 90 of 90 | 82 of 90 | 8 |
| Core 1, learner B | 90 new | 90 of 90 | 84 of 90 | 6 |
| Core 2, learner A | 90 new | 90 of 90 | 84 of 90 | 6 |
| Core 2, learner B | 90 new | 90 of 90 | 84 of 90 | 6 |
| Core 1, both | 50 unit quiz | 50 of 50 | 50 of 50 | 0 |
| Core 2, both | 40 unit quiz | 40 of 40 | 39 of 40 | 1 |

All quotes were found in the named lessons.

### By exam domain, evidence-supported

| Core 1 | A | B | | Core 2 | A | B |
|---|---|---|---|---|---|---|
| Mobile devices | 12/12 | 12/12 | | Operating systems | 24/25 | 24/25 |
| Networking | 17/21 | 18/21 | | Security | 25/25 | 25/25 |
| Hardware | 21/22 | 22/22 | | Software troubleshooting | 17/21 | 17/21 |
| Virtualization and cloud | 9/10 | 9/10 | | Operational procedures | 18/19 | 18/19 |
| Troubleshooting | 23/25 | 23/25 | | | | |

### What was not taught

Secure mail ports, load balancers, PoE injectors, managed switches, hard disk against SSD cost, the cloud recycle bin, battery use by app, QoS, PXE, Mission Control, a no-boot fault from a USB stick, service startup types, temporary profiles, nearby sharing, rotation lock and reading a PowerShell delete command.

One **required** unit quiz question, on narrowing down a clean boot, was also not taught. That was a real blocker for a reading-only student.

A separate check of 498 practice and exam questions found 17 more whose key fact was in no lesson, and 34 whose lesson link was not the best one.

## Changes

- Short points were added to about 25 lessons. An independent AI fact check then asked for 22 wording corrections, which were made.
- The clean boot method is now in "Fixing common Windows problems".
- All 34 links were corrected.

## Round 2, after the changes

Two fresh AI learners answered the missed questions, the 17 untaught practice questions and 12 random earlier questions per core.

| Group | Core 1 | Core 2 |
|---|---|---|
| Missed in round 1 | 8 of 8 | 8 of 9 |
| Untaught practice questions | 8 of 8 | 9 of 9 |
| Random earlier questions | 12 of 12 | 12 of 12 |

The one miss was the USB stick no-boot question in Core 2. A sentence on it was added afterward and has not been retested. The lessons were edited with these gaps in mind, so round 2 shows the gaps were filled. It is not a fresh measure of coverage.

## Can the questions be answered without knowing IT?

Simple rules were applied to the same questions. Chance is 25% with four options and about 33% with three.

| Rule | New, Core 1 | New, Core 2 | Unit quiz, Core 1 (3 options) | Unit quiz, Core 2 (3 options) |
|---|---|---|---|---|
| Longest answer | 28% | 32% | 36% | 25% |
| Shortest answer | 18% | 26% | 28% | 42% |
| Most words shared with the question | 24% | 36% | 22% | 48% |
| Most words shared with the closest lesson | 33% | 34% | 44% | 45% |
| Best fixed position | 26% | 26% | 50% | 40% |

- The unit quiz position result comes from one shuffled sitting. The app shuffles options every time, so position is not a clue.
- Keyword rules reach 44% to 48% on unit quizzes, against about 33% by chance. A student could not pass at 80% this way, but some wrong options are too easy to rule out. Those 90 questions are the first to improve.
- In the 826 lesson questions the right answer is the longest option in 18% and the shortest in 21%. See the [quality report](APLUS-QUESTION-QUALITY.md).

## Question and teaching problems reported

- "Saturates" was not a beginner's word. Reworded.
- Script lessons explain `-Recurse` but not `-Force`.
- The phone lesson says "root access" but not "jailbreak".
- Learners marked several fair questions as "inferred": the facts are taught, but the student must combine them. That is intended.

## Limits

The examiners, learners and fact checkers were all AI models. They may share blind spots with the AI that wrote the lessons. All questions remain marked unreviewed until a person checks them.
