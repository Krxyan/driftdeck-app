# Practice labs · review build

Choose **Practice labs** below the certification cards. The original Investigation lab, matching exercises, course unlocks and exam scores remain available. The new library has its own practice history. Try Guided mode first, then switch to Independent and try another seed. **How practice labs work** on the list and **How this lab works** under each lab's goal explain the screen. Both open by themselves on your first visit.

## First CompTIA A+ lab

Choose **Practice labs**, then **CompTIA A+ Core 1** or **CompTIA A+ Core 2**. Start with Mobile devices. Read the ticket, follow the numbered instructions and choose **Check result**. In Guided mode, expand Hint 1 and then Hint 2 if needed. Independent mode keeps the instructions and hides the hints. Passing a practice lab does not change your course unlocks.

In Networking, test the wired settings before switching to Wi-Fi. On the repair bench, test one change at a time. In the two support calls, use the caller’s answers to choose the next action. Finish by selecting the procedure and proof. Written notes are optional.

**All labs** keeps the attempt. **New attempt** replaces that lab’s current work and notes after confirmation. Earlier scores stay recorded. If you resume a former Preview attempt, complete the new checks before grading again. Use **Practice files** to back up labs separately from course progress.

[Lab implementation](../src/repair.js) · [Keyboard and resume tests](../src/aplus-labs-check.cjs)

## First walkthrough

1. Open **Analyst tools → Windows Event Viewer**. Read the host, user, start time and scope. Choose Security, filter and open each record to inspect its details. Pin the five events. Check the result.
2. Follow the incident into **SPL-style search**. Run the example, inspect the fields and replace the sample values. A broad query can contain all five records and still fail. Keep the id column. Open **KQL-style query** to reproduce the result in a second syntax.
3. Use **Follow this incident** to carry the same seed through G02, W01 and P003. Read the task again each time. The target records differ. Following a different seed asks before replacing an existing attempt.
4. In P003, resolve the three alerts. Write a handoff citing the affected host and a pinned record. Document which fact changed the decision. Generate, edit and redact the report. Check the review box, then export. Markdown preserves Unicode. Searchable PDF uses a Latin text fallback.
5. **Review decisions** reopens up to 24 recent small state snapshots. This is a read-only reconstruction. It excludes the memo and editable report. The separate timeline holds up to 120 action summaries. The existing Investigation lab retains its own detailed branch history.

## Practice directory

| Group | Entries | Scope |
| --- | ---: | --- |
| Guided cases | 60 | G01–60 follow the lesson sequence. Launch from a guided case or select the corresponding ID. Practice includes evidence, ordering, classification, access, writing and calculation tasks. |
| Weekly labs | 12 | W01–12 cover file access, sign-in policy, real local SHA-256, mail scope, maintenance planning, network segmentation, recovery, heartbeat gaps, permissions, cost, custody and handoff. |
| A+ and Network+ | 14 | The advanced labs run independently of graded tickets. Matching is optional. The course still requires its own diagnostic verification and 4/5 final for new unlocks. |
| Portfolio and quick projects | 13 | P001–007 and Q01–06 support editable reports. Q06 uses a checked major project to produce a timed speaking outline. Include checked writing exercises only if desired. |
| SOC review | 14 | New routine, suspicious and unresolved follow-ups. The original investigations keep their v1 scenario logic and scoring. |
| Analyst tools | 10 | A1–2, B1–4 and C1–4 are isolated training tools for synthetic data. |
| SOC shift | 1 | Fourteen overlapping tickets across eight simulated hours. Start only when you have 25 real minutes. |

Check result records first and latest percentages. Misses go to Review immediately. Passing schedules review in seven days. A new attempt replaces the current draft, notes, timeline and replay. First and latest scores survive. These practice checks never unlock course lessons. The Review list is separate from course flashcards.

## Operating the simulations

- **Hardware and networks** · Click or drag compatible parts to the board. Use the smallest valid supply and cooler. Retest after changes. In N02 choose two devices to toggle a cable. Drag devices or use Move to change positions. Verify the VLAN and both probes. A guest cable can violate the ticket even if traffic reaches the server.
- **Windows and support** · Choose panels to inspect settings. The event list, device controls and service states are simulated. Support calls charge three minutes per action. Check consent and scope before the fix.
- **Search** · SPL supports search, simple equality and inequality filters, where, stats count by, top, sort and table. KQL supports Events, SignIn, Endpoint, where, summarize count(), project, order by and a relative minute window using ago. Time runs relative to synthetic evidence. Both parsers accept a small subset of their respective languages.
- **Virtual terminal** · Use find, ls, pwd, cd, cat, grep, chmod or history. Only synthetic files exist. The simulator accepts basic pipelines. No command executes on the host.
- **Shift** · Request independent evidence on each alert and work another ticket while waiting. Replies arrive in 10–35 seconds. The shift clock continues while away. One correct response before its deadline counts. Mean response time uses real seconds from arrival to a valid response. False escalations add ten simulated disruption minutes. Unanswered incidents count as missed at deadline. The report reconciles each response and lists unresolved threats. A new attempt abandons the current shift.

## Storage and privacy

Default practice records are stored locally, unencrypted, under a separate browser key per activity. Keep real data out. **Practice files → Download encrypted file** saves the new library, including drafts and replay. Verify the download. Neither a course backup nor an investigation backup includes these records.

**Open private copy** decrypts the file into a separate session. **Start empty session** starts one without old records. Private activity changes stay in memory. Save another encrypted file before closing. The app cannot verify that a download completed and warns before discarding private changes. Closing the browser or reloading can lose unsaved private edits. Existing local data stays in place. Private files do not merge into local profiles.

For original investigation data use the separate [investigation recovery guide](Recovery.md). Back up each certification separately. Keep the same browser and path for local HTML. The Windows app uses a shared per-user profile across builds.

## Release checks and limits

This is a development build. Different seeds can repeat solutions. Some activities are short, use fixed choices or feedback, or vary only in order. The library does not reproduce an entire operating system, full packet captures or unrestricted commercial query tools. The shift uses a shared log and inbox. Other tools are separate simulations. Automated writing checks cover only structure and selected facts. Review the reasoning and the length of the interview response with a person.

Run `python build.py` and `npm test`. For an unpacked development package, run `python desktop/verify_package.py PATH --review` to compare the HTML and link policy and list SHA-256 hashes. A release check omits --review and requires Windows and --publisher with a trusted certificate thumbprint. Obtain the expected publisher from an independent source. This check does not establish trust in unsigned dependencies or replace a signed distribution manifest.

To repeat the browser upgrade check, run `node docs/check-upgrade.cjs PATH_TO_PACKAGED_HTML` from a full checkout containing the v4.7.0-preview.3 and v4.8.0 tags. Set CHROMIUM_PATH if using a system Chromium. This loads the earlier app, creates a fictional branched investigation, opens the packaged app, validates an encrypted backup and reloads the older app on the same test origin. Only the synthetic investigation is covered.

Native Windows installation and WebView2 behavior, publisher signing, automatic updates, independent exam alignment review, accessibility certification, and a comprehensive security assessment remain open. Use manual updates and a separate test profile. Never replace the only copy of a working installation with a review build.
