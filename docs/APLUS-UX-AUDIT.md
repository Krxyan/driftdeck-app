# CompTIA A+ UX audit

Audited on December 24, 2026 against `main` at e6b7c4f, using the generated `index.html` opened from disk in Chromium. Two independent AI reviewers used the rendered app. One acted as a brand-new student at 1366 x 768 and 390 x 844. One measured keyboard use, contrast, overflow and interruptions in 19 screen states at 13 viewport sizes. No screen reader, Windows WebView2 or real student was involved.

**Result: 1 P0, 13 P1, 21 P2 and 10 P3 findings.** A new student can finish Unit 1, but faces about 26 controls before learning anything and must complete a simulation that uses terms the lessons have not taught.

**P0** prevents learning or loses data. **P1** causes significant confusion. **P2** is a usability improvement. **P3** is visual refinement.

## How much is on each screen

| Screen | Active controls, new student | Clicks from the certification picker |
|---|---:|---:|
| Certification picker | 11 | 0 |
| A+ overview | 26, plus 2 expanders | 1 |
| Unit 1, checkpoint 1 | about 18 | 2 |
| Unit 2, checkpoint 1 | about 35 | After Unit 1 |
| Timed exam question | about 14 | 3 |

![Overview before the redesign](screenshots/aplus-redesign/before-overview.webp)

## P0 and P1

| ID | Sev | Screen | What happens and how to reproduce it | Why it confuses | Correction |
|---|---|---|---|---|---|
| A01 | P0 | Settings | Reset exam, then Reset 220-1201, erases all of Core 1 including passed units. The dialog does not list checkpoints or passed units, and erase is the orange primary button. | "Reset exam" sounds like restarting the timed exam. | Name it "Erase all Core 1 progress", list everything lost, make Cancel primary. |
| A02 | P1 | Overview | Open A+ with a new profile. A start card, four counters, five tool links, five units with a Practice link each, a practice panel, an exam link and a readiness panel appear together. | Nothing says which of them matter today. | One Home screen with one next action. Move the rest to Course, Practice and Progress. |
| A03 | P1 | Checkpoint | Each unit is three long checkpoints. Core 2 Unit 1 packs 25 videos into three. The required question sits below optional readings, videos and worked examples. | A student cannot tell what is required or when a sitting ends. | One topic per lesson, one short assessment, one next action. |
| A04 | P1 | Lab & simulation | A support simulation must be passed before the unit quiz opens. It uses "uplink" and "5 GHz only", which the lessons before it do not explain. | A required step depends on untaught terms. | Archive it and remove it from unlocking. |
| A05 | P1 | Lab & simulation | The step opens on "Optional matching practice". The required simulation is one button above it. | Students do the optional work first. | Remove from the learning path. |
| A06 | P1 | Unit 2 | Networking opens on DHCP with scope, subnet mask and 169.254, then ten port numbers. The beginner lessons are in a closed row. | Vocabulary arrives before it is explained. | Start each unit with its first topic and define terms in every lesson. |
| A07 | P1 | Video row, Read | The offline summary is 45 to 66 words for videos of up to 35 minutes, with undefined terms such as M.2 and NVMe. | An offline student is tested on facts the summary barely covers. | A full reading for every lesson that supports every question. |
| A08 | P1 | Video questions | 133 of 136 videos have three questions. They are optional and never affect completion. | Three questions cannot show understanding, and optional checks are skipped. | At least six per video, asked five at a time, as the normal way to finish a lesson. |
| A09 | P1 | Checkpoint feedback | Choose "Switch to a longer full-featured cable" at checkpoint 1. The feedback discusses dock power, a different option. | The student never learns why their own answer was wrong. | A reason for each wrong option. |
| A10 | P1 | Unit quiz | After a wrong answer the correct option gets only the words "· Correct" while the wrong choice has the strongest outline. | The eye goes to the wrong answer. | Icon, text and color on both. |
| A11 | P1 | Failed unit quiz | "1 of 5 correct" with "Study plan" as the main button. It never says "not passed" and links to no lesson. | The student does not know what to do next. | Say "Not passed yet" and link back to the unit. |
| A12 | P1 | Search | "wifi" finds nothing. "wi-fi" finds 20 results. "ram" ranks unrelated lessons above memory. | Beginners do not know the official spelling. | Ignore punctuation. Rank titles and whole words first. |
| A13 | P1 | Mixed quiz, timed exam | Both are offered at full strength before Unit 1. Mixed quiz asks about RAID 10 and hypervisors. Only two exam forms are unique. | Discouraging, and wastes a unique form. | Quick practice uses opened units. The exam says when it is best taken. |
| A14 | P1 | Timed exam | Double-click Next, 130 ms apart. At 1366 x 768, 15 of 25 tries skipped a question. At 390 x 844, 6 of 25 skipped and 9 of 25 chose an answer on the next question. | Tremor or habit gives wrong answers without notice. | Ignore a second click straight after the question changes. |

## P2

| ID | Screen | What happens | Correction |
|---|---|---|---|
| A15 | Checkpoint revisited | A finished checkpoint looks unanswered and has no Next button. | Show Completed and keep the next action. |
| A16 | Video questions | No way back to the reading until all three are answered. | Keep "Back to lesson" on every question. |
| A17 | Video questions | A reload restarts the attempt. | Save the attempt. |
| A18 | Search | Short terms match inside other words. | See A12. |
| A19 | Overview | "Help desk" reads as app support but opens practice tickets. | Archive under a clear name. |
| A20 | Help desk ticket | New choices appear below the fold and text repeats. | Archive. |
| A21 | Overview | Readiness evidence combines "11 of the last 20 new responses", "domain range" and "small sample". | One Progress screen in plain sentences. |
| A22 | Overview | An unfinished mixed quiz replaces the next lesson on the main card. | Keep the course first. |
| A23 | Timed exam | "Submit…" sits beside "Flag" on every question. | "Finish exam", away from the answers. |
| A24 | Exam results | The only next step is "New exam". | Name the weakest domain and link to practice. |
| A25 | Simulation | Settings look like buttons and commands are typed into a box. | Archive. |
| A26 | Checkpoint, answered | Correct and chosen options have no text. Disabled options react to hover. | "Correct answer" and "Your answer" labels. |
| A27 | Video questions, answered | Options differ only by a 3 px color bar. | Same labels. |
| A28 | Exam question list | Answered and unanswered cells differ by 1.09:1 contrast. | Strong fill for answered. |
| A29 | Picker | The A+ card's accessible name leaves out "In progress". | Add it. |
| A30 | All A+ screens | A reload returns to the certification picker. | One click from Home resumes the exact lesson or question. |
| A31 | Practice quiz, phone | A double-click on Next opened "This looks wrong" in 5 of 32 tries. | Same guard as A14. |
| A32 | Practice | Seven different ways to start questions. | Four options and one quiet "More options". |
| A33 | Settings | Backup, reset, privacy and display text share one long dialog. | Short groups, details closed until opened. |
| A34 | Unit notes | Offered in the sidebar and on the overview card. | Keep notes inside lessons. |
| A35 | All questions | Choosing an option submits it at once. | Choose, then "Check answer". |

## P3

| ID | Screen | What happens |
|---|---|---|
| A36 | Phone, Help desk | "Start" wraps as "Star / t". |
| A37 | Search results | The disclosure arrow sits alone above each title. |
| A38 | Whole app | Exam codes are used as names, such as "Settings · 220-1201". |
| A39 | Lesson diagrams | "Follow the picture" is four words with arrows. |
| A40 | Unit rows | The accessible name leaves out the visible exam weight. |
| A41 | Phone toolbar | Icon targets are 30 x 36 px. They pass the 24 px minimum but are not comfortable. |
| A42 | Unit | An H2 comes before the H1, and the page title never changes. |
| A43 | Unit | The required answer is about 1,730 px down at 640 x 360. |
| A44 | Settings | Closing with Escape can return focus to a different button. |
| A45 | Overview | "Question reports" and "Save or restore progress" repeat Settings. |

## What blocks progress today

Traced in `src/courses.js`:

1. `level` runs from 0 to 5 per unit: three checkpoints, the simulation (4), then the unit quiz (5).
2. The unit quiz needs `level >= 4`, so a student at level 3 cannot take it without the simulation.
3. The next unit opens only when the previous unit is at level 5.
4. The backup validator rejects a saved simulator run unless `level >= 3`.
5. The overview percentage counts simulations as one of five steps per unit. Readiness evidence counts help desk tickets.

Hiding the simulation without changing items 2, 4 and 5 would leave students stuck at level 3.

## Keep

- One orange primary action with a time estimate.
- Plain first paragraphs, such as the docking station explanation.
- Unlimited retries, with a second set of questions on a unit quiz retry.
- Unit quizzes and timed exams that resume, with the clock running.
- Exam warnings at 10, 5 and 1 minutes, and lesson links on missed exam questions.
- Restore shows what a file contains before replacing anything.
- Text contrast (lowest measured 5.55:1 for enabled text) and no horizontal overflow in 247 measured states.

## Limits

Videos were not played because the audit browser was offline. Announcements were read from live regions, not a screen reader. Severity is the reviewers' judgment.
