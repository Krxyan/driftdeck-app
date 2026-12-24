# CompTIA A+ usability tests

**These testers were AI agents playing students, not people.** Their results find problems. They do not show how real learners behave or learn. The human pilot is in [APLUS-HUMAN-PILOT.md](APLUS-HUMAN-PILOT.md) and has not been run.

- **Dates:** December 24, 2026
- **Round 1:** 12 personas in four independent sessions, on the build before the fixes
- **Round 2:** three fresh personas, on the build with the fixes
- **Browser:** Chromium only. YouTube was blocked, so nobody watched a video
- **Method:** each agent worked from screenshots and a click tool, with no access to source code. "Clicks" come from the tool's counter. "n/i" means the count could not be separated from other steps. Blank and "not tried" cells were left as reported

## Summary

| | Round 1 | Round 2 |
|---|---|---|
| Personas | 12 | 3 |
| Could not study, or lost work (P0) | 0 | 0 |
| Stuck or misled (P1), distinct problems | 6 | 0 |
| Clicks from the first screen to the first lesson | 2 | 2 |
| Clicks from reopening to the next question | 2 | 1 |

The six P1 problems:

| Problem | Seen by | Result |
|---|---|---|
| Home suggested a lesson the student had only looked at, skipping unfinished ones | 3 | Fixed, AP-10 |
| Practice answers linked to the wrong lesson | 12 | Fixed, AP-08 |
| "Review lesson" after an exam opened a dense summary with no way to a lesson | 9, 12 | Fixed, AP-08 |
| "Finish practice" sounded like ending the set | 12 | Fixed. It now says "Continue practice" |
| "Weakest so far" named a topic at 100% | 12 | Fixed, AP-09 |
| Settings and Question list could not be scrolled to the top at zoom 2 | 11 | **Not an app fault.** The test tool scaled the page in a way browsers do not. At the window size a real 200% zoom gives, 683 x 384, both dialogs fit and scroll. Checked at eight sizes |

## Still open from these sessions

- "Continue lesson" opens at the top of the lesson. Five personas noticed.
- The first lesson introduces SATA, NVMe and PCIe. Each is explained, but it is a lot for lesson one.
- The visual learner wanted drawings of connectors. Lessons have simple flow diagrams only.
- An answer that was selected but not checked is not kept after leaving the page.

## The 27 tasks

1. Identify which certification to select.
2. Start Core 1.
3. Find the first lesson.
4. Explain what the lesson is teaching.
5. Locate the video.
6. Locate the offline alternative.
7. Complete a lesson assessment.
8. Deliberately answer a question incorrectly.
9. Find and understand the explanation.
10. Retry the assessment.
11. Continue studying.
12. Locate course progress.
13. Find missed questions.
14. Practice a weak topic.
15. Close the application halfway through a lesson.
16. Resume the interrupted lesson.
17. Switch to Core 2.
18. Return to Core 1.
19. Start a timed exam.
20. Flag a question.
21. Leave and resume the exam.
22. Submit an exam.
23. Interpret the result.
24. Find the recommended review material.
25. Export a backup.
26. Restore progress using a test backup.
27. Locate archived activities if specifically requested.

## Round 1 results by persona

### Persona 1: complete beginner, no IT vocabulary

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
|1 pick certification|yes|1|0|yes|"CompTIA A+"|
|2 start Core 1|yes|0|0|yes|Core 1 is the default|
|3 first lesson|yes|1|0|yes|"Start first lesson"|
|4 explain lesson|yes|0|0|yes|opening a laptop safely and what its cables do; many new terms|
|5 find video|yes|0|0|yes|link clicked once, nothing visible changed in the app (offline)|
|6 offline alternative|yes|0|0|yes|"Prefer to read? The lesson below has what the questions ask."|
|7 assessment|yes|16|0|yes|lesson 1, 4 of 5|
|8 wrong answer|yes|n/i|0|yes||
|9 explanation|yes|0|0|yes|says why the chosen answer is wrong|
|10 retry|yes|1|0|yes|"Try again"|
|11 continue|yes|1|0|yes|"Next lesson"|
|12 progress|yes|1|0|yes||
|13 missed questions|yes|1|0|yes|"Review mistakes"|
|14 weak topic|yes|2|0|yes||
|15 close halfway|yes|0|0|yes|closed at question 2 of 5 in lesson 3|
|16 resume|yes|2|0|yes|"Continue questions", exact question|
|17 Core 2|yes|1|0|yes||
|18 back to Core 1|yes|1|0|yes||
|19 timed exam|yes|3|0|yes||
|20 flag|yes|1|0|yes||
|21 leave and resume|yes|3|0|yes|clock and answers kept|
|22 submit|yes|2|0|yes|warns unanswered count wrong|
|23 interpret result|yes|0|0|partly|percentage only, app says CompTIA scale differs|
|24 review material|yes|1|0|yes|topic groups with "Review lesson"|
|25 export backup|yes|2|0|yes|"Check that Driftdeck-Aplus.json was saved."|
|26 restore|yes (done in p2 with p1's file)|3|0|partly|see issue|
|27 archived|yes|2|0|yes|Settings > Archived activities|

### Persona 2: easily overwhelmed student, needs one next action

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
|1|yes|1|0|yes||
|2|yes|0|0|yes||
|3|yes|1|0|yes||
|4|yes|0|0|yes|battery off before touching parts|
|5|yes|0|0|yes||
|6|yes|0|0|yes||
|7|yes|n/i|0|yes|3 of 5, then 5 of 5|
|8|yes|n/i|0|yes|"Choose an answer first." appears if nothing picked|
|9|yes|0|0|yes||
|10|yes|1|0|yes||
|11|yes|1|0|yes|Home shows "Up next"|
|12|yes|1|0|yes||
|13|yes|1|0|yes|"Nothing to review."|
|14|yes|1|0|yes|from exam result|
|15|yes|0|0|yes|closed while scrolled 900px into lesson|
|16|yes, lesson only|2|0|partly|reopened at top of lesson|
|17|yes|1|0|yes||
|18|yes|1|0|yes||
|19|yes|3|0|yes||
|20|yes|1|0|yes||
|21|yes|2|0|yes|left by "Certifications", returned by small "Resume exam" link|
|22|yes|2|0|yes||
|23|yes|0|0|partly|"0% · 0 of 90"|
|24|not tried||||list seen, not opened|
|25|yes|2|0|yes||
|26|yes|3|0|yes|Home then showed 3 of 62 lessons|
|27|not tried||||not requested|

### Persona 3: visual learner, struggles with long reading

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
|1|yes|1|0|yes||
|2|yes|0|0|yes||
|3|yes|1|0|yes|"Course" shows the list|
|4|yes|0|0|partly|long text, no picture in body|
|5|yes|0|0|yes||
|6|yes|0|0|partly|the alternative is text only|
|7|yes|n/i|0|yes|lesson 2|
|8|yes|n/i|0|yes|one miss reached review|
|9|yes|n/i|0|yes||
|10|not tried||||passed first time|
|11|yes|n/i|0|no|see "Up next" issue|
|12|yes|1|0|yes||
|13|yes|2|0|yes||
|14|not tried|||||
|15|not tried|||||
|16|not tried|||||
|17|yes|1|0|yes||
|18|yes|1|0|yes||
|19|yes|3|0|yes||
|20|yes|1|0|yes||
|21|yes|2|0|yes||
|22|yes|2|0|yes||
|23|yes|0|0|partly||
|24|yes|1|0|yes|Networking group|
|25|yes|2|0|yes||
|26|not tried|||||
|27|not tried|||||

### Persona 4: reading-only student, 1366x768

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
| 1 identify certification | yes | 1 | 0 | yes | |
| 2 start Core 1 | yes | 1 | 0 | yes | Core 1 already selected |
| 3 first lesson | yes | 0 | 0 | yes | same button as task 2 |
| 4 explain the lesson | yes | 0 | 0 | yes | |
| 5 locate video | yes | 0 | 0 | yes | |
| 6 offline alternative | yes | 0 | 0 | yes | "Prefer to read? The lesson below has what the questions ask." |
| 7 lesson assessment | yes | 17 | 0 | yes | lesson 1, 4 of 5 |
| 8 wrong answer | yes | 2 | 0 | yes | |
| 9 explanation | yes | 0 | 0 | yes | shown right after Check |
| 10 retry | not tried | - | - | - | passed first time |
| 11 continue | yes | 1 | 0 | yes | "Next lesson" |
| 12 progress | yes | 1 | 0 | yes | |
| 13 missed questions | yes | 1 | 0 | yes | "Review mistakes" |
| 14 weak topic | yes | 1 | 0 | yes | |
| 15 close mid-lesson | yes | 0 | 0 | yes | reopens on certificate picker |
| 16 resume lesson | yes | 2 | 0 | yes | lesson opens at top |
| 17 Core 2 | yes | 1 | 0 | yes | |
| 18 back to Core 1 | yes | 1 | 0 | yes | unfinished practice kept |
| 19 timed exam | yes | 3 | 0 | yes | |
| 20 flag | yes | 1 | 0 | yes | |
| 21 leave and resume | yes | 3 | 0 | yes | answer and flag kept |
| 22 submit | yes | 2 | 0 | yes | |
| 23 interpret | yes | 0 | 0 | partly | percentage is clear, no pass guidance beyond "different scale" |
| 24 review material | yes | 1 | 0 | yes | "Practice Mobile devices" |
| 25 export | yes | 2 | 0 | unsure | no confirmation seen in the page |
| 26 restore | not tried | - | - | - | done as persona 6 |
| 27 archived | yes | 2 | 0 | yes | |

### Persona 5: video first, then straight to questions, 1440x900

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
| 1-3 certification, Core 1, first lesson | yes | 2 | 0 | yes | |
| 4 explain lesson | not tried | - | - | - | skipped the reading on purpose |
| 5 locate video | yes | 1 | 0 | partly | click changed nothing in the app window |
| 6 offline alternative | yes | 0 | 0 | yes | |
| 7 assessment | yes | 17 | 0 | yes | guessed, 1 of 5 |
| 8-9 wrong answer and explanation | yes | 0 extra | 0 | yes | |
| 10 retry | yes | 16 | 0 | yes | questions and options reordered, 5 of 5 |
| 11 continue | yes | 0 extra | 0 | yes | "Next lesson" offered |
| 12 progress | yes | 1 | 0 | yes | |
| 13 missed questions | no | 1 | 0 | no | "Nothing to review" after the retry |
| 14-16 | not tried | - | - | - | |
| 17 Core 2 | yes | 1 | 0 | yes | |
| 18 back to Core 1 | yes | 1 | 0 | yes | |
| 19 exam | yes | 3 | 0 | yes | |
| 20 flag | yes | 1 | 0 | yes | |
| 21 leave and resume | yes | 2 | 0 | yes | |
| 22 submit | yes | 2 | 0 | yes | |
| 23 interpret | yes | 0 | 0 | partly | weakest topic disagrees with Practice |
| 24 review material | yes | 1 | 0 | yes | topic list with "Review lesson" |
| 25-27 | not tried | - | - | - | |

### Persona 6: short sessions, frequent reopen, 1024x768

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
| 1-3 | yes | 2 | 0 | yes | |
| 4 explain lesson | not tried | - | - | - | |
| 5-6 video and reading | yes | 0 | 0 | yes | |
| 7 full assessment | not tried | - | - | - | answered question 1 only |
| 8-9 wrong answer and explanation | yes | 2 | 0 | yes | survived reopen |
| 10 retry | not tried | - | - | - | |
| 11 continue | yes | 2 | 0 | yes | "Continue lesson", "Continue questions" |
| 12 progress | yes | 0 | 0 | yes | on Home |
| 13 missed questions | yes (located, not opened) | 0 | 0 | yes | "1 question to revisit" |
| 14 practice | yes | 1 | 0 | partly | resumed via "Finish practice"; position kept after reopen |
| 15 close mid-lesson | yes | 0 | 0 | yes | |
| 16 resume | yes | 2 | 0 | yes | scroll position lost |
| 17-18 Core 2 and back | yes | 1 each | 0 | yes | after reopen the app showed Core 1 |
| 19 exam | yes | 3 | 0 | yes | |
| 20 flag | yes | 1 | 0 | yes | |
| 21 reopen mid-exam and resume | yes | 1 | 0 | yes | answer, question number and clock kept |
| 22 submit | yes | 2 | 0 | yes | |
| 23 interpret | yes | 0 | 0 | partly | |
| 24 review material | not tried | - | - | - | |
| 25 export | not tried | - | - | - | used the p4 backup |
| 26 restore | yes | 3 | 0 | yes | dialog states what is replaced; 5 of 62 came back |
| 27 archived | yes | 2 | 0 | yes | |

### Persona 7: struggling student, 1366x768, no saved state

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
|1 certification|yes|1|0|yes|"CompTIA A+ includes Core 1 and Core 2."|
|2 start Core 1|yes|0|0|yes|Core 1 preselected|
|3 first lesson|yes|1|0|yes|"Start first lesson"|
|4 explain lesson|yes|0|0|yes|laptop service order, SATA vs NVMe|
|5 video|yes (located)|0|0|yes|card above the reading|
|6 offline alternative|yes|0|0|yes|"Prefer to read?"|
|7 lesson assessment|yes|19|0|yes|0 of 5, then 2 of 5, later 5 of 5|
|8 wrong answer|yes|in 7|0|yes|empty check says "Choose an answer first."|
|9 explanation|yes|1|0|yes|says why my choice was wrong|
|10 retry|yes|1|0|yes|order and questions change|
|11 continue|yes|1|0|yes|"Next lesson"; all 5 unit 1 lessons passed|
|12 progress|yes|1|0|yes|Progress tab|
|13 missed questions|yes|2|0|yes|Review mistakes: 2 of 3|
|14 weak topic|yes|2|0|yes|Practice, Weakest topic|
|15 close mid-lesson|yes|0|0|yes|reopen|
|16 resume|yes|2|0|yes|lesson opened at the top|
|17 Core 2|yes|1|0|yes||
|18 Core 1|yes|1|0|yes||
|19 timed exam|yes|3|0|yes|rules shown before start|
|20 flag|yes|1|0|yes|list shows "1 F"|
|21 leave and resume|yes|2|0|yes|"Your exam is still running"|
|22 submit|yes|2|0|yes|confirm shows unanswered count|
|23 interpret|yes|0|0|yes|0 of 90, by topic|
|24 review material|yes|1|0|partly|topic groups list answers and "Review lesson"|
|25, 26, 27|not tried|-|-|-|covered by p8/p9|

### Persona 8: returning student, 1440x900; seeded with saved work from an older version

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
|1 certification|yes|1|0|yes|card shows "2 of 9 units"|
|units 1 and 2 still finished|yes|2|0|yes|both "Completed"; nothing finished is locked (opened a unit 2 lesson only)|
|unit 3 state|yes|in above|0|partly|34 of 34 lessons, "Unit quiz Ready"; no lab in the unit and no notice|
|note "Port 53 is DNS"|yes|4 from Progress|0|no|intact: "Port 53 is DNS. Ask about subnet masks."|
|exam 51 of 90|yes|1|0|yes|"Set A · 51/90 · 57% · First attempt"|
|12 progress|yes|1|0|yes|52 of 62 lessons, 2 of 5 quizzes|
|17/18 switch core|yes|1 each|0|yes|Core 2 untouched|
|25 export backup|yes|2|0|partly|file written; confirmation hidden behind Settings|
|26 restore old-backup-core1.json|yes (new session)|3|0|yes|"Restore this exam?" then 52 of 62, 2 of 5, 51/90, note present|
|27 archived labs|yes|2 via Settings, 3 via Practice labs|1 (picker Settings has no link)|no|"Archived activities"; "CompTIA A+ Core 1 (archived)" C101 to C105|
|2-11, 13-16, 19-24|not tried|-|-|-||

### Persona 9: mobile student, 390x844, no saved state

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
|1-3 choose, start, first lesson|yes|2|0|yes||
|4 explain|yes|0|0|yes||
|5 video|yes|1|0|yes|offline the tap showed no change; link is marked for the browser|
|6 offline alternative|yes|0|0|yes||
|7-9 assess, wrong, explanation|yes|not isolated|0|yes|readable, buttons full width|
|10 retry|yes|1|0|yes|5 of 5|
|11 continue|yes|1|0|yes||
|12 progress|yes|1|0|yes||
|13, 14, 27|not tried|-|-|-||
|15/16 close mid-questions, resume|yes|2|0|yes|"Question 2 of 5." and "Continue questions"|
|17/18 switch core|yes|1 each|0|yes||
|19 timed exam|yes|3|0|yes||
|20 flag|yes|1|0|yes||
|21 leave, close, resume|yes|2|0|yes|"A+ Core 1 · Resume exam" on first screen|
|22 submit|yes|2|0|yes||
|23 interpret|yes|0|0|yes|1 of 90, 89 unanswered|
|24 review material|yes|2|0|no|see P1 below|
|25 export|yes|2|0|partly|toast cut off behind dialog|
|26 restore|yes|3|0|yes|52 of 62 lessons after confirm|

### Persona 10: keyboard-only, 1366x768, zoom 1

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
|1 pick certificate|yes|0|0|yes|7 Tabs to reach the A+ card|
|2 start Core 1|yes|0|0|yes||
|3 first lesson|yes|0|0|yes||
|4 explain lesson|yes|0|0|yes|shut down, unplug, isolate battery; NVMe needs PCIe|
|5 video|yes|0|0|yes|"Watch on YouTube (opens in browser)"|
|6 offline option|yes|0|0|yes|reading on same page|
|7 assessment|yes|0|0|yes|4 of 5|
|8 answer wrong|yes|0|0|yes||
|9 explanation|yes|0|0|yes||
|10 retry|yes|0|0|yes|the missed question, via Review mistakes|
|11 continue studying|not tried|0||||
|12 progress|yes|0|0|yes|Home course progress line|
|13 missed questions|yes|0|0|yes||
|14 weak topic|not tried|0||||
|15 close halfway|yes|0|0|yes|closed mid question set|
|16 resume|yes|0|0|yes|Home "Continue questions"|
|17/18 Core 2 and back|yes|0|0|yes|Shift+Tab to Core 2 / Core 1|
|19 timed exam|yes|0|1|yes|chose "Not now" by a miscounted Tab; focus returned to the exam row|
|20 flag|yes|0|0|yes||
|21 leave and resume|yes|0|0|yes|also after closing the app|
|22 submit|yes|0|0|yes||
|23 result|yes|0|0|yes||
|24 review material|yes|0|0|yes|opened the topic section|
|25 backup|yes|0|0|partly|confirmation is hidden, see issues|
|26 restore|not tried|0|||pressed Restore; dialog closed, no visible result in this tool, so not judged|
|27 archived|not tried|0||||
|---|---|---|---|---|

### Persona 11: low vision, 1366x768, zoom 2, Larger text and Higher contrast

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
|set display options|yes|3 attempts|2|no|"Larger text" was off screen; reached it with Tab and Space|
|1/2 pick A+, Core 1|yes|1|0|yes||
|3 first lesson|yes|1|0|yes||
|5/6 video and reading|yes|0|0|yes||
|7/8/9 assessment, wrong answer, explanation|yes|16 (Start questions, then 3 per question)|0|yes|4 of 5; long scrolling per question|
|12 progress|yes|1|0|yes||
|19 timed exam|yes|3|0|yes||
|20 flag|yes|1|0|yes||
|21 leave and resume|yes|2|0|yes||
|22/23 submit and result|yes|2|0|yes||
|24 review material|yes|1|0|yes||
|others|not tried|||||
|---|---|---|---|---|

### Persona 12: exam-focused, 1440x900, zoom 1

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
|quick practice, leave, resume, finish|yes|34 (counter 3 to 36)|1|no at resume|3 of 10|
|13 mistakes|yes|23 (51 to 74)|0|yes|7 of 7 after reading lessons and explanations|
|14 weakest topic|yes|1 to open|0|yes|opened only, not completed|
|19 start exam|yes|2|0|yes||
|20 flag|yes|1|0|yes||
|21 leave, close app, reopen, resume|yes|2 (leave, "Resume exam")|1|yes|script error opened Settings once, not an app fault; answers, flag and clock kept|
|22 submit|yes|2|0|yes||
|23 interpret result|yes|0|0|partly|see issues|
|24 find what to study|yes|3|1|no|review popup is not a lesson|
|12 progress|yes|1|0|partly|see issues|
|10 retry|yes|1|0|yes||
|---|---|---|---|---|

## Round 2 results by persona

### absolute beginner, 390x844 phone, never studied IT

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
| 1 Which certification | yes | 1 | 0 | yes | "New to IT? Start here." on the A+ card |
| 2 Start Core 1 | yes | 0 extra | 0 | yes | Core 1 preselected |
| 3 First lesson | yes | 1 | 0 | yes | "Start first lesson" |
| 4 Explain the lesson | yes | 0 | 0 | yes | Power off, unplug and isolate the battery before touching parts |
| 5 Video | yes | 0 | 0 | yes | "Watch on YouTube (opens in browser)", not opened (offline) |
| 6 Offline alternative | yes | 0 | 0 | yes | "Prefer to read? The lesson below has what the questions ask." |
| 7 Lesson assessment | yes | 17 (3 to 19, one failed tool click) | 0 | yes | 4 of 5, "Lesson completed." |
| 8 Wrong answer on purpose | yes | 2 | 0 | yes | |
| 9 Explanation | yes | 0 | 0 | yes | Says why my choice was wrong and why the answer is right |
| 10 Retry assessment | not tried | | | | "Practice these questions" is offered on the finished lesson |
| 11 Continue studying | yes | 2 | 0 | yes | Home "Up next", "Start lesson" |
| 12 Course progress | yes | 1 | 0 | yes | "1 of 62" |
| 13 Missed questions | yes | 1 | 0 | yes | "Review mistakes" on Progress; answer order was shuffled |
| 14 Practice a weak topic | not tried | | | | "Shows up after you answer 5 questions in two or more units." |
| 15 Close mid-lesson | yes | 0 | 0 | yes | Scrolled 1400 px, closed and reopened |
| 16 Resume lesson | yes | 1 | 0 | yes | "Continue lesson"; opened at the top |
| 17 Core 2 | yes | 1 | 0 | yes | "we suggest Core 1 first" |
| 18 Back to Core 1 | yes | 1 | 0 | yes | Progress kept |
| 19 to 24 Exam | not tried | | | | Covered by r3 |
| 25 Export backup | yes | 2 | 0 | yes | "Download requested. Check that Driftdeck-Aplus.json was saved." |
| 26 Restore backup | yes | 1 plus file | 0 | yes | File given to the file input by the tool; "Restore" itself not clicked. Confirm dialog lists both cores |
| 27 Archived activities | not tried | | | | Link visible in Settings |

### returning student, 1366x768

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
| Start questions, leave half way | yes | "Back to lesson" 1 | 0 | yes | Lesson showed "You are on question 2 of 5." and "Continue questions" |
| Open another lesson's questions | yes | 3 (Course, lesson, Start questions) | 0 | yes | Dialog "Leave your other questions?" |
| Close and reopen with the dialog open | yes | 0 | 0 | yes | Home: "Continue / Working safely inside a laptop / Question 2 of 5." |
| 16 Resume | yes | 1 | 0 | yes | Same question 2 |
| Replace the set ("Start these questions") | yes | 1 | 0 | yes | Home then pointed to the new lesson, question 1 of 5; old lesson offered "Start questions" again, as the dialog said |
| Progress after all this | yes | 1 | 0 | yes | "Different questions answered 1", "1 of 1", matching the one answer I checked |

### cramming student, 1366x768

| task | done | clicks | wrong turns | knew what to do next | note |
|---|---|---|---|---|---|
| 19 Start timed exam | yes | 4 from the certificate picker | 0 | yes | Start screen says the clock keeps running |
| Answer 10 questions | yes | 19 | 0 | yes | |
| 20 Flag | yes | 1 | 0 | yes | "3 F" in Question list; "Flagged" in results |
| 21 Leave and resume | yes | 1 | 0 | yes | Closed the app; Home "Your exam is still running", "10 of 90 answered." |
| 22 Submit | yes | 2 | 0 | yes | "80 unanswered · 1 flagged for review" |
| 23 Interpret result | yes | 0 | 0 | yes | "3% · 3 of 90 correct", different scale explained |
| 24 Review material | yes | 2 | 0 | yes | Topic group, "Read the lesson", "Back to exam results" returned to results |
| 14 Practice weak topic | yes | 2 | 0 | yes | "Practice Networking" opened "Weakest topic · Networking" |
| Practice and Progress agree | yes for practice, confusing for the exam | | 1 (tried to open "Set A" on Progress) | partly | After 2 practice answers both showed 1 to review; Progress Networking "1 of 2" |

Round 2 could not test the browser Back button because the tool had no such command. The automated test AP-07 covers it.
