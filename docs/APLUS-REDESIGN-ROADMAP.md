# CompTIA A+ redesign roadmap

Goal: a student with no technical background always knows what to do next. This replaces the order in [APLUS-ROADMAP.md](APLUS-ROADMAP.md), which stays as a record.

Updated December 24, 2026. Part of this copy of the app. Not tagged as a release.

- **A** = the audit
- **B** = the app changes
- **C** = the test records and reports

"AI review" means an AI agent that did not write the change. No person has reviewed any phase. Automated tests and rendered checks used Chromium only.

| Phase | Intended outcome | Work done by | Main files | Needs | Implemented | Automated test | Rendered check | AI review | Limits | Part |
|---|---|---|---|---|---|---|---|---|---|---|
| 0 Audit | [45 findings](APLUS-UX-AUDIT.md) | 2 reviewers | docs | none | Yes | n/a | Yes | Yes | No real student | A |
| 1 Navigation | Home, Course, Practice, Progress | Lead | aplus-ui.js, courses.js | 0 | Yes | aplus-check, AP-07 | Yes | Yes | | B |
| 2 Archive labs | Labs under Settings, never blocking | Lead | courses.js | 0 | Yes | aplus-migration-check | Yes | Yes | | B |
| 3 Home | One next action | Lead | aplus-ui.js | 1 | Yes | aplus-check, AP-10 | Yes | Yes | | B |
| 4 Course | One lesson list per core | Lead | aplus-ui.js | 1, 6 | Yes | aplus-check, AP-12 | Yes | Yes | | B |
| 5 Lesson | Video or reading, questions, next lesson | Lead | aplus-ui.js, videos.js | 6, 7 | Yes | aplus-check | Yes | Yes | Reopens at the top | B |
| 6 Curriculum | 136 short lessons | Writers, fact checkers | aplus-lessons.json | 0 | Yes | build check, aplus-course-check | Yes | Yes | No expert review | B |
| 7 Questions | At least six per video | Writers, fact checkers | aplus-videos.txt | 6 | Yes | aplus-quality-check | Yes | Yes | All marked unreviewed | B |
| 8 Quiz | One question, clear submission, 80% | Lead | courses.js | 7 | Yes | aplus-questions-check, AP-04, AP-05 | Yes | Yes | | B |
| 9 Practice | Four options | Lead | courses.js, practice-lessons.json | 7 | Yes | aplus-check, AP-08 | Yes | Yes | | B |
| 10 Progress | Honest numbers | Lead | courses.js, progress.js | 8 | Yes | progress-check, AP-09 | Yes | Yes | | B |
| 11 Beginner experience | First lesson in two clicks, one to resume | Lead | aplus-ui.js, guide.js | 3 to 10 | Yes | aplus-check | Yes | Yes | First lesson has many new terms | B |
| 12 Accessibility | WCAG 2.2 AA checks | Lead, UI tester | aplus-ui.css, courses.css | 1 to 10 | Yes | AP-13, AP-15 | Yes | Yes | No screen reader or Windows | B |
| 13 Independent agents | Separate builders and testers | See each row | none | none | Yes | n/a | n/a | n/a | Separation by instruction only | B, C |
| 14 Beginner testing | [12 personas, then 3](APLUS-USABILITY-TESTS.md) | 4 testers, then 1 | docs | 1 to 12 | Yes | n/a | Yes | Yes | AI, not people | C |
| 15 Closed-book test | [Lessons cover the material](APLUS-CLOSED-BOOK-EVALUATION.md) | 2 examiners, 4 then 2 learners | docs | 6, 7 | Yes | n/a | n/a | Yes | Says nothing about human learning | C |
| 16 Bug hunt | [P0 and P1 fixed](APLUS-BUG-HUNT.md) | 2 testers | aplus-regression-check.cjs | 1 to 12 | Yes | AP-01 to AP-15 | Yes | Yes | 6 smaller items open | B, C |
| 17 Design review | Three passes, in the release report | Lead, testers | aplus-ui.css | 14 | Yes | n/a | Yes | Partly | Pass 3 was by the lead | B, C |
| 18, 19 Delivery | Focused pull requests, changelog, screenshots | Lead | docs, CHANGELOG.md | all | Yes | GitHub Actions | n/a | No | No outside review | A, B, C |
| 21 Release report | [Ratings with evidence](APLUS-REDESIGN-RELEASE-REPORT.md) | Lead | docs | all | Yes | n/a | n/a | No | | C |
| 23 Human pilot | [Script](APLUS-HUMAN-PILOT.md) | Lead | docs | B merged | Script only | n/a | n/a | No | **Not run.** Needs 5 to 10 people | C |
