# Driftdeck 4.7.1 verification

Run `npm test` after the [development setup](../README.md#working-on-the-project). The 13 scripts passed on Linux with Node 24.22.3, Python 3.12.14 and Chromium 156. Browser tests used isolated profiles with the HTML served from memory. A separate negative check changed a copy of index.html by one line. The runner rejected it before launching the browser tests.

## First answer retention

The problem was reproducible on the previous build. A learner could answer incorrectly, replace the draft and then answer correctly. Both first and latest results showed correct.

[The regression test](check-baseline.cjs) marks a wrong answer, reloads the draft, switches to mixed practice, replaces that draft and completes the original topic correctly. It then downloads the profile, resets it, restores the downloaded file and reloads again. Each restored profile matched the pre-export record.

| Track | First after restore | Latest after restore | Final questions exposed in topic practice |
| --- | --- | --- | --- |
| A+ Core 1 | Incorrect | Correct | 0 of 25 |
| A+ Core 2 | Incorrect | Correct | 0 of 20 |
| Network+ | Incorrect | Correct | 0 of 25 |

[Track checks](../src/tracks-check.cjs) covered all 14 units. Three of five kept the next unit locked and four of five unlocked it on submission. [Progress checks](../src/progress-check.cjs) covered a legacy draft, failed answer and submission writes, successful retries, unchanged Security+ answers, weekly reminders, weakest-domain selection, objective tags and feedback. Old answers already lost before this patch cannot be recovered.

## Scope and remaining checks

All 60 Security+ overview states passed at nine window sizes from mobile to 4K. The timer checks verified text at warning thresholds and expiry. They cannot verify spoken output. The map accounts for 60 lesson tags across 27 numbered objectives. Subtopic completeness still needs review.

Windows installation, moving a real profile, Narrator, NVDA and native save dialogs remain open checks.
