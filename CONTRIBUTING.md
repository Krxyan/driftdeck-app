# Contributing to Driftdeck

Thanks for helping. This guide covers how changes get into Driftdeck, how to build and test it, and the rules for study content.

## How changes land

- **Every change goes through a pull request.** Nobody pushes straight to `main`, including the maintainer's own tools and assistants.
- Work on a branch named for the change, for example `fix-quiz-draft` or `docs-readme`.
- Keep one topic per pull request. Unrelated fixes are easier to review separately.
- Fill in the [pull request template](.github/pull_request_template.md): what changed, why, how you tested it and anything still open.
- After merging, add a line under **[Unreleased]** in [CHANGELOG.md](CHANGELOG.md) if the PR didn't already.

Commit messages are one plain sentence in the imperative that says what the change does for the learner, for example *"Keep marked answers across draft changes"*.

## Build and test

You need Python 3.9+ and Node.js 20+.

```bash
npm ci
npx playwright install chromium   # once; or set CHROMIUM_PATH to an existing Chromium
python build.py                   # after any change in src/
npm test
```

- `index.html` is generated and committed. Never edit it by hand. `python build.py` rebuilds it and updates the Content Security Policy hashes and the desktop link allowlist.
- `npm test` first runs `python build.py --check`, which fails if `index.html` doesn't match `src/`. Then it runs every `src/*.cjs` suite and `docs/check-baseline.cjs`.
- Optional: `node src/viewport-check.cjs` checks all 60 overview states at nine screen sizes.
- Tests use in-memory profiles and never touch your own progress.

## Project layout

| Path | What it holds |
| --- | --- |
| `src/template.html` | Page shell that `build.py` fills in |
| `src/dashboard.js`, `src/frame.css`, `src/palette.css`, `src/reader.css` | Security+ shell, navigation, colors and layout |
| `src/lessons.json`, `src/study.js`, `src/learn.js`, `src/mock.js` | Security+ lessons, review and practice exam |
| `src/courses.js`, `src/units.json`, `src/guides.txt`, `src/finals.txt`, `src/alternate-finals.txt` | A+ and Network+ tracks |
| `src/progress.js`, `src/objectives.js`, `src/studyLog.js` | Scores, weakest-domain practice, objective map and study log |
| `src/store.js` | Saving, migration, validation and recovery |
| `src/sim-*.js`, `src/invoice*.js`, `src/benefits*.js`, `src/operations*.js` | Investigation lab engines and screens |
| `src/studio.js`, `src/guided.js`, `src/weekly.js`, `src/toolkit.js`, `src/analyst.js`, `src/shift.js`, `src/casefiles.js` | Practice labs |
| `src/preview.js` | IDs of labs marked Preview |
| `src/question-review.json` | Human review status of every question |
| `desktop/` | Windows WebView2 host |
| `docs/` | Guides, roadmap, screenshots and test notes |

## Content rules

- **Original content only.** Don't copy questions, explanations or diagrams from CompTIA, exam dumps, books or paid courses. Link to free resources instead.
- **Keep IDs stable.** Lesson, question, unit and lab IDs are stored in learners' saved progress. Don't renumber or reuse them. If an item's meaning changes, add a migration in `src/store.js` and bump the profile version.
- **Fictional data only.** Cases use made-up companies, people, hosts and addresses (documentation ranges like `192.0.2.0/24`). Never add real incident data, credentials or customer records.
- **Be honest about coverage.** Don't claim official alignment, guaranteed passes or features the checks don't actually verify. Mark incomplete labs as Preview in `src/preview.js`.
- **Use full certification names** (CompTIA Security+, not just Sec+) and keep the trademark notice.

## Reviewing questions

Every question needs a person to check it before Driftdeck launches.

1. Run `python build.py`, then `npm run review-report`. This writes [docs/question-review.csv](docs/question-review.csv).
2. Pick rows, read each question in the app, and check the answer and explanation against the official exam objectives.
3. In `src/question-review.json`, set the matching ID to `rewritten` if you rewrote it (it still needs a second check) or `verified` once it is correct.
4. Rebuild, rerun the report and open a pull request listing the IDs you reviewed.

Keep IDs and bank order unchanged. An objective ending in `.0` means the question only maps to a domain. A blank objective means no exam domain.

## Reporting bugs

Open an issue with the version or commit you downloaded, your browser or Windows version, what you did, what you expected and what happened. Never attach an exported profile or backup. They can contain your notes.

Security problems go through [SECURITY.md](SECURITY.md), not a public issue.
