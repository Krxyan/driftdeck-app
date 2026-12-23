# Offline A+ learning sample

The novice read only rendered lesson excerpts. The other reader also studied searchable offline readings. Each received the same 12 rendered questions per core after studying. A separate examiner graded the submitted answers. This sample predates the delayed review rollout and does not measure retention.

## Independent grading of two simulated learners

Both submissions were fixed before grading. I matched all 24 displayed stems and option sets to their source rows by core and zero-based ID suffix, then compared the selected display text with source field 2 (zero-based). Each correct choice earns one point. Abstentions earn zero. Results describe this particular set and display order.

| Submission | Core 1 / 12 | Core 2 / 12 | Total / 24 | Abstained | Correct among attempts |
|---|---:|---:|---:|---:|---:|
| Reading-only | 12 | 12 | 24 (100%) | 0 | 24/24 |
| Novice | 7 | 5 | 12 (50%) | 12 | 12/12 |
| Longest choice | 4 | 2 | 6 (25%) | 0 | 6/24 |
| Shortest choice | 3 | 3 | 6 (25%) | 0 | 6/24 |
| Stem overlap | 2 | 4 | 6 (25%) | 0 | 6/24 |

The three deterministic baselines use no training or study text. Length counts characters including spaces and punctuation. Overlap maximizes the count of distinct shared lowercase ASCII alphanumeric tokens (regex `[a-z0-9]+`), retaining common words and numbers. Ties go to the first displayed choice. Longest, shortest and overlap tied on 3, 2 and 13 items respectively. Uniform guessing has an expected score of 6/24. A single fixed order and many ties limit comparisons.

### Submission records and citation audit

Each entry reports the submitted letter, confidence (H high, M medium, L low), core-specific study section and support label. X indicates abstention for insufficient evidence. The final column gives my assessment of the cited passages in reading-only then novice order where both answered. These are evidence summaries, not learner quotations. Section IDs restart for each core. No separate answer key is included.

#### Core 1

| # | ID | Reading-only | Novice | Citation assessment |
|---:|---|---|---|---|
| 1 | 220-1201-reserved-162 | A H S106 direct | A H S96 direct | No link lights call for cable and port checks. Same diagnosis. |
| 2 | 220-1201-reserved-42 | D H S25 direct | D M S13 reasoned | The exclusion rule applies to the four occupied addresses. Scope basics only. Exclusion follows from the wording. |
| 3 | 220-1201-reserved-44 | A H S26 direct | A M S15 reasoned | The passage explicitly covers routing and VLAN access rules. Routing between subnets only. VLAN policy is unstated. |
| 4 | 220-1201-reserved-178 | C H S76 reasoned | C M S96 reasoned | Test whether toner bonds after the repair. General retest advice in a networking example. |
| 5 | 220-1201-reserved-174 | A H S79 direct | X L — insufficient | The coated face must contact the head. |
| 6 | 220-1201-reserved-46 | D H S28 direct | X L — insufficient | The text identifies the passive termination device. |
| 7 | 220-1201-reserved-130 | C M S98 reasoned | C M S94 reasoned | A startup image separates failure stages. Display troubleshooting only. No startup sequence. |
| 8 | 220-1201-reserved-58 | A H S33 reasoned | X L — insufficient | Compare the second rate in each pair. |
| 9 | 220-1201-reserved-84 | B H S59 direct | X L — insufficient | The text defines striping across mirrors. |
| 10 | 220-1201-reserved-146 | C H S101 direct | C M S94 reasoned | The flashlight and external display observations match. Display path only. No backlight diagnosis. |
| 11 | 220-1201-reserved-32 | C H S20 direct | X L — insufficient | The reader supplies power and needs no sight line. |
| 12 | 220-1201-reserved-112 | C H S87 direct | C M S84 reasoned | Guest-only switching limits membership. VM basics only. No switching instruction. |

#### Core 2

| # | ID | Reading-only | Novice | Citation assessment |
|---:|---|---|---|---|
| 13 | 220-1202-reserved-152 | B H S106 direct | X L — insufficient | The text specifies the previous backup as reference. |
| 14 | 220-1202-reserved-48 | C M S38 reasoned | C M S85 reasoned | Paused sync may leave local edits pending. Protecting unsynced work during repair is analogous. |
| 15 | 220-1202-reserved-6 | C H S7 reasoned | C M S97 reasoned | A required device fails the driver check. General rollout stop conditions apply. |
| 16 | 220-1202-reserved-50 | C H S45 direct | X L — insufficient | Coordinated doors verify each entrant. |
| 17 | 220-1202-reserved-82 | C H S66 direct | C M S42 reasoned | Departure controls preserve records while revoking access. Ending rights is covered. Audit retention is unstated. |
| 18 | 220-1202-reserved-84 | C H S76 direct | C M S42 reasoned | The operation removes managed data only. Limited authority is relevant. Wipe types are absent. |
| 19 | 220-1202-reserved-18 | D H S17 direct | X L — insufficient | The command identifies the current account. |
| 20 | 220-1202-reserved-44 | C H S36 reasoned | C M S85 reasoned | Compare the required graphics feature across devices. Requirement checks are general. The stem supplies the feature. |
| 21 | 220-1202-reserved-24 | B H S22 direct | X L — insufficient | The feature enlarges screen content. |
| 22 | 220-1202-reserved-98 | D H S50 direct | X L — insufficient | Access triggers a file check. |
| 23 | 220-1202-reserved-64 | A H S58 direct | X L — insufficient | The definition matches altered OS reporting. |
| 24 | 220-1202-reserved-62 | A H S56 direct | X L — insufficient | Both authentication roles are stated. |

### Interpretation and next test

All 18 direct and six reasoned reading-only responses have relevant support in the supplied study text, including video descriptions. The novice marked only one response direct. Several of the other 11 attempts rely on general principles, elimination or question wording. In particular, novice citations on items 10 and 12 do not teach the tested mechanisms. Neither submission recorded an incorrect attempt. The entire score difference comes from abstention, so these results cannot establish a learning gain.

No human learners participated. Access restrictions were instructions only, without hard isolation. Prior model knowledge, shared model behavior and clues in the options could influence responses. These 12 items per core cannot establish full coverage, retention or exam readiness.

Pilot with real beginners using a pretest and an unseen matched posttest, randomizing form and option order. Provide clearly separated study conditions, record guesses and abstentions separately, and repeat testing after a delay. Review distractor selection and ask learners to identify the evidence behind each answer, especially where the novice succeeded with weak support.
### Supplemental simulation · practical reviewer

The reviewer reportedly received only rendered study lines matching `grep -Ei 'check |test |verify |inspect |compare '`. Reapplying that filter retained 51 Core 1 and 53 Core 2 lines. Section numbers refer to the original core-specific study material.

**Raw score** was 21/24 (87.5%), comprising 11/12 on Core 1 and 10/12 on Core 2. All 21 attempted answers were correct. The reviewer abstained on 11, 19 and 23.

**Strict abstention compliance failed.** Items 8 and 22 had no citation, and 18 cited an unavailable and unrelated section. Treating those three as required abstentions leaves 18/24 (75%) with an in-scope citation, nine per core. Item 8 is solvable from the prompt alone but still lacks a study citation. This count checks citation eligibility only.

For a more conservative sensitivity check, also withhold credit for 2, 5 and 21, whose citations give background without the distinguishing fact, and 24, which supports elimination but only half the pairing. That leaves 14/24 (58.3%), seven per core. This is a post hoc judgment about support, separate from grading the submitted choices.

| # | ID | Selection | Confidence | Citation | Submitted basis | Evidence review |
|---:|---|---|---|---|---|---|
| 1 | 220-1201-reserved-162 | A | H | S106 | direct | Direct link-light troubleshooting. |
| 2 | 220-1201-reserved-42 | D | H | S13 | reasoned | Weak. Scope and lease basics only. The wording points to exclusion. |
| 3 | 220-1201-reserved-44 | A | H | S28 | reasoned | Routing across subnets distinguishes the choice. Access rules are implicit. |
| 4 | 220-1201-reserved-178 | C | H | S96 | reasoned | General verification after repair transfers to the symptom in the stem. |
| 5 | 220-1201-reserved-174 | A | M | S107 | reasoned | Weak. Paper checks are relevant, but thermal coating orientation is absent. |
| 6 | 220-1201-reserved-46 | D | H | S28 | direct | Explicit definition of passive termination. |
| 7 | 220-1201-reserved-130 | C | H | S98 | reasoned | Use symptom history to locate the startup stage. |
| 8 | 220-1201-reserved-58 | A | H | — | reasoned | Missing citation. Rates and their ordering are in the stem. |
| 9 | 220-1201-reserved-84 | B | H | S57 | direct | Explicit definition of the array. |
| 10 | 220-1201-reserved-146 | C | H | S101 | direct | The flashlight test matches. |
| 11 | 220-1201-reserved-32 | X | L | — | insufficient | Abstained on battery-free labels. |
| 12 | 220-1201-reserved-112 | C | H | S87 | direct | Guest-only switching supports private communication. |
| 13 | 220-1202-reserved-152 | B | H | S106 | direct | Defines changes since the preceding backup. |
| 14 | 220-1202-reserved-48 | C | H | S38 | reasoned | Sync timing implies local edits may be pending. |
| 15 | 220-1202-reserved-6 | C | H | S7 | reasoned | Driver checks apply to the critical device. |
| 16 | 220-1202-reserved-50 | C | H | S45 | direct | Two coordinated doors are described. |
| 17 | 220-1202-reserved-82 | C | H | S74 | direct | Disabling sign-in is explicit. Retention is implicit. |
| 18 | 220-1202-reserved-84 | C | H | S11 | reasoned | Invalid citation. Core 2 S11 fails the filter and describes Windows editions, not device management. |
| 19 | 220-1202-reserved-18 | X | L | — | insufficient | Abstained on command-line identity. |
| 20 | 220-1202-reserved-44 | C | H | S36 | reasoned | Check graphics requirements against available hardware. |
| 21 | 220-1202-reserved-24 | B | M | S20 | reasoned | Weak. Scaling and accessibility are mentioned without naming the feature. |
| 22 | 220-1202-reserved-98 | D | M | — | reasoned | Missing citation. The option wording offers a clue. |
| 23 | 220-1202-reserved-64 | X | L | — | insufficient | Abstained on concealment. |
| 24 | 220-1202-reserved-62 | A | M | S54 | reasoned | Partial. Only one choice places RADIUS first. The excerpt does not establish the second protocol. |

H, M and L indicate high, medium and low confidence. X denotes abstention. This was a model simulation with instruction-based access limits and no hard isolation. The keyword filter selects whole lines, including unrelated context. Prior knowledge, wording and elimination could all help. This small shared sample cannot show what a human learner would retain or how much the excerpts taught.
