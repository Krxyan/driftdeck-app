# Driftdeck 4.6 design review

The review covers the change from 4.5 to 4.6. The study plan, question pool, exam weights, course backup schema and route indices are unchanged.

## 1. Typography

The same sans face, tightly spaced display title and uppercase technical captions gave every label equal emphasis.

Geist handles controls and explanations. Newsreader marks the lesson title. Numbers use tabular figures. Objective codes and numerical counters retain monospace where it helps scanning.

## 2. Color and surfaces

A bright chip, edge glows and several accent colors drew attention away from the next action. Repeated outlines gave unrelated elements the same weight.

The new surfaces use related, green-tinted grays. Muted sage marks the primary action, active navigation and current progress. A faint texture sits behind the content.

## 3. Resume panel

The chip took up half the panel. A tooltip held the resume point, the schedule always showed an hour, and Notes was an unlabeled icon.

The short panel shows the next step and its estimated time. Notes is a text link. The three letters on lesson one open their respective concepts and obey the same checkpoint rules as the reading view.

## 4. Layout and study log

The equal columns made study tasks compete with exam information. Secondary text disappeared on shorter displays. No summary tied study history to the next session.

The left column contains the lesson and its plan. The right column contains the study log and domain breakdown. The date is optional. Blank records stay empty until the learner generates data.

## 5. Components

Icon tiles, repeated locks, matching segmented bars and an unlabeled progress grid made it hard to distinguish status from decoration.

The active lesson reveals three checkpoints. Later tasks explain their prerequisites. The grid has one row per exam domain. The chart starts with exam weights and defaults to the learner’s scores when results exist. The lowest observed score is labeled when there is a difference.

## 6. Interaction states

The previous first-run state did little to explain empty progress. Focus, pressed states and transitions varied between surfaces.

The first dot and an empty score view now explain how to begin. Loading placeholders match the page, then disappear immediately. Focus rings, pressed feedback and a brief stagger use only transform and opacity for motion. Reduced motion disables these effects.

## 7. Copy and final check

Group headings and internal names made the navigation longer. Review items were easy to confuse with due flashcards.

Weekly labs, Review and SOC cases retain their original destinations. Cards marked Again are listed separately from scheduled practice questions. The primary button names the next step. The final color check restored a distinct muted sage for selected controls.

## Verification

The automated checks exercised all 60 lessons, 12 weekly labs, 7 guided projects and 14 additional cases. Separate checks covered practice scoring, mock exam expiry, profile migration, restore, recovery and the new study log. The HTML was tested in Chromium at an in-memory origin on Linux. The unsigned Windows build was cross-compiled. Native window controls, WebView2, Windows accessibility tools and direct file opening still need a Windows check.
