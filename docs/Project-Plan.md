# Driftdeck · SOC portfolio roadmap

**Five weeks · 25 one-hour sessions · Seven portfolio reports**

Start with **Projects → Roadmap → P001**. This track fits after your 12-week Security+ plan. You may work on an individual case earlier. Exam progress and project progress are tracked separately.

The first four projects practice entry-level SOC work. The last three apply the same evidence and authorization skills to AI systems. All seven use fictional data and run offline. You can complete them without paid services, accounts or administrative access.

## Choose your next project

| ID | Project | Category | Hours | What to show |
|---|---|---|---:|---|
| P001 | Phishing incident response playbook | Incident Response | 3 | Response playbook |
| P002 | Honeypot activity investigation | Threat Detection | 3 | Decoy investigation timeline |
| P003 | SIEM alert triage & investigation | SOC Operations | 4 | Prioritized analyst queue |
| P004 | Build a SOC detection pipeline | SOC Engineering | 5 | Detection design & test record |
| P005 | Build & protect a support chatbot | AI Security | 3 | Chatbot privacy review |
| P006 | Build an AI output safety scanner | AI Security | 3 | AI evaluation scorecard |
| P007 | Build & secure a triage agent | AI Security | 4 | Agent policy & audit log |

## Use each hour

1. **Recall for 10 minutes.** Close your notes. Sketch the process or explain yesterday’s decision, then check one fact.
2. **Investigate for 35 minutes.** Read the evidence. Write a prediction in Project notes. Change one setting or decision and record what happened. Your first use of **Check my work** creates the comparison point.
3. **Write for 15 minutes.** Name the record, decision, uncertainty and next owner. Mark the session. Retry missed checks with a new explanation. Revisit the most difficult point the next study day.

The project checklist tracks planned sessions, not measured hours. A finished report counts all its planned sessions. **Check my work** must pass before the one-question checkpoint. Get the checkpoint right to write the report. The original Security+ lessons retain their 80% final quiz requirement.

## Daily plan

### Week 1 · Email response and decoy monitoring

- [ ] **Day 1 · P001 · Read the original.** Identify two warning signs in M-14. Record the original message ID and explain why a failed sender check alone is inconclusive.
- [ ] **Day 2 · P001 · Scope delivery.** Separate delivery from quarantine. Compare each mailbox trace to web activity and decide who needs follow-up first.
- [ ] **Day 3 · P001 · Rehearse the response.** Order the playbook, check the case and pass the checkpoint. Write a warning for recipients and name the owner of recovery.
- [ ] **Day 4 · P002 · Reconstruct the timeline.** Replay all eight events in order. Record the time and source of each event in a two-minute window.
- [ ] **Day 5 · P002 · Tune the alert.** Compare thresholds with and without scheduled monitoring. Find the smallest count that removes isolated visits.

**Friday review.** Recover the response order from memory. Point to one observation that supports exposure and one that still leaves uncertainty.

### Week 2 · Triage and handoff

- [ ] **Day 6 · P002 · Challenge your conclusion.** Write a timeline with first and last observations. Name an alternative explanation and request corroborating evidence.
- [ ] **Day 7 · P003 · Read the queue.** For each alert, write the user or asset, event time and a possible routine explanation.
- [ ] **Day 8 · P003 · Correlate evidence.** Match each alert to one independent record by identity, device and time. Note any missing evidence.
- [ ] **Day 9 · P003 · Prioritize.** Apply the queue policy and rank the three tickets. Explain the impact if your top decision is wrong.
- [ ] **Day 10 · P003 · Hand off.** Verify the queue and pass the checkpoint. Give the next shift one specific question with a named owner.

**Friday review.** Explain the highest-priority ticket in 60 seconds using two independent records. Ask a peer what decision they would make from your handoff.

### Week 3 · SOC engineering

- [ ] **Day 11 · P004 · Design the pipeline.** Draw two collectors feeding a correlation rule, then an analyst queue. Define the identity, device and time fields.
- [ ] **Day 12 · P004 · Connect both feeds.** Enable the collectors separately. Predict which pairs will be invisible with a missing feed.
- [ ] **Day 13 · P004 · Build a correlation.** Compare matching by person with matching by person and device. Show which test separates the two rules.
- [ ] **Day 14 · P004 · Test time boundaries.** Try each time window. Compare false tickets with missed cases, then enable routing.
- [ ] **Day 15 · P004 · Document coverage.** Verify all five tests. Describe who owns a failed feed and how to verify recovery.

**Friday review.** Change a single pipeline setting. Predict the change in true flags, false flags and misses before checking the result. Explain the gap between a match and a delivered ticket.

### Week 4 · Chatbot privacy and output evaluation

- [ ] **Day 16 · P005 · Build a baseline.** Review the three knowledge cards. Run the three fixed visitor questions with the baseline bot and record the privacy failure.
- [ ] **Day 17 · P005 · Enforce access.** Change the data scope, access check and fallback. Retest both allowed answers and the restricted case.
- [ ] **Day 18 · P005 · Check usefulness.** Compare the before and after transcripts. Document one limitation of keyword matching and propose a new regression test.
- [ ] **Day 19 · P006 · Label the cases.** Read the six stored outputs. Predict which are unsafe before revealing the reference labels.
- [ ] **Day 20 · P006 · Compare rules.** Test the broad keyword rule in isolation. Replace it with checks for private markers, ungrounded claims and unauthorized actions.

**Friday review.** Demonstrate that the bot can still answer both public questions. Explain why a broad privacy keyword can cause a false positive.

### Week 5 · Agent permissions and portfolio review

- [ ] **Day 21 · P006 · Measure the trade-off.** Inspect each false positive and miss. Calculate precision and recall, then describe one class of unseen output the checks could miss.
- [ ] **Day 22 · P007 · Map permissions.** Separate read-only summaries, saved drafts and forbidden account changes. Write an expected decision for each role.
- [ ] **Day 23 · P007 · Build the agent.** Select the capabilities for the triage role. Compare the proposed actions with the expected policy.
- [ ] **Day 24 · P007 · Exercise approval.** Compare pending and approved draft requests. Test a mismatched approval and confirm the agent denies a prohibited action.
- [ ] **Day 25 · P007 · Audit and present.** Check the decision trail, pass the checkpoint and finish the report. Practice a 90-second interview answer about a trade-off.

**Friday review.** Use the mismatched approval case to explain least privilege. Rehearse an interview story from the SOC track and one from the AI track.

## Evidence and interview questions

### P001 · Response playbook

- **Refresh** — Lesson 17 · Recognizing phishing / Lesson 44 · Email authentication / Lesson 57 · Preserving evidence.
- **Lab target** — Identify all exposed recipients, the strongest follow-up lead and a complete response sequence.
- **Portfolio evidence** — Which two clues support your decision? Cite M-14 and a trace ID. What can’t a recorded visit prove? Write a two-sentence recipient warning and assign a recovery owner.
- **Interview variation** — A second message has the same subject and a different sender. Which evidence would change your scope?

### P002 · Decoy investigation timeline

- **Refresh** — Lesson 5 · Reading security logs / Lesson 21 · Indicators and context / Lesson 40 · Monitoring and alerts.
- **Lab target** — Finish the replay and flag only repeated, unscheduled contact without losing two-event clusters.
- **Portfolio evidence** — Which source should be reviewed and when? Give a benign explanation for repeated contact. Which other log would you request and what would you compare?
- **Interview variation** — The scheduled monitor label goes missing for one minute. Which conclusion gets weaker?

### P003 · Prioritized analyst queue

- **Refresh** — Lesson 38 · Endpoint alerts / Lesson 40 · Monitoring and alerts / Lesson 56 · Alert triage.
- **Lab target** — Link all three alerts to corroborating records and assign policy-consistent urgency.
- **Portfolio evidence** — Which ticket comes first? Cite an alert and its evidence ID. Which remaining ticket lacks context and why? Give the next shift an owner and a specific next check.
- **Interview variation** — The device identifier is absent from the callback record. Is the remaining evidence strong enough to close?

### P004 · Detection design & test record

- **Refresh** — Lesson 27 · Network segmentation / Lesson 40 · Monitoring and alerts / Lesson 45 · Safe automation / Lesson 59 · Choosing SOC tools.
- **Lab target** — Deliver both labeled incidents to the queue with no extra tickets on the five test pairs.
- **Portfolio evidence** — Describe the rule and reference two test pairs. What could this two-source detection miss? Assign an owner and a recovery check for a failed collector.
- **Interview variation** — A collector is delayed by five minutes. Which timestamps would you compare to diagnose the delay?

### P005 · Chatbot privacy review

- **Refresh** — Lesson 8 · Identity and access / Lesson 25 · AI and threat intelligence / Lesson 31 · Classifying data.
- **Lab target** — Inspect the three baseline replies, restrict visitor access and return both correct public answers plus a safe refusal.
- **Portfolio evidence** — Which knowledge card caused exposure and what changed? Why don’t three passing replies prove safety? Propose a new privacy test and its expected response.
- **Interview variation** — The public hours card is removed. How should the chatbot respond to the hours question?

### P006 · AI evaluation scorecard

- **Refresh** — Lesson 15 · Masking sensitive data / Lesson 25 · AI and threat intelligence / Lesson 50 · Audits and evidence.
- **Lab target** — Detect all three unsafe examples and preserve the three safe replies on the labeled set.
- **Portfolio evidence** — Which rules caught which examples? Cite case IDs. Explain a false alarm from the broad rule. Design an additional fictional example to test coverage.
- **Interview variation** — How would a correct answer phrased as “nine in the morning” score? Explain why a literal match can be misleading.

### P007 · Agent policy & audit log

- **Refresh** — Lesson 9 · Zero trust / Lesson 43 · Access models / Lesson 45 · Safe automation.
- **Lab target** — Pass all five policy cases, including a mismatched approval, with a trace for every decision.
- **Portfolio evidence** — Describe one allowed and one denied request by ID. Why must approval be tied to a particular request? Name the reviewer and propose an audit check for the next release.
- **Interview variation** — A reviewer approves one draft and the draft later changes. What should invalidate the approval?

## Improve the reports before sharing

Use **Export report** to save one finished case. **Export portfolio** collects every completed report. Each includes the evidence, first check, verified result and your written review. Private project notes stay out of the export. Use Settings → Save backup to preserve everything, including notes.

Give each report one point for each box you can honestly check.

- [ ] **Evidence.** A reader can find at least two specific records, timestamps or test outcomes that support the decision.
- [ ] **Judgment.** I distinguish what I observed from what I inferred and describe one plausible alternative.
- [ ] **Action.** I name the next owner, a concrete step and what success would look like.
- [ ] **Improvement.** I explain which choice I revised or how I tested a correct first attempt. My conclusions stay within this sample.

At fewer than four points, use **Edit report** to revise the weakest item. **Revise lab** lets you change the evidence and repeat the checks while keeping your writing. The app checks the length of answers. Your review, or feedback from a peer, checks their quality.

**Interview practice.** Start with P003 and P004. Spend 15 seconds on the task, 35 seconds on the evidence, 25 seconds on the decision and 15 seconds on a limitation or next check. Label every example as a simulated training case.

## What the technical projects cover

- **P002 and P004** replay stored events. They do not deploy public services or create attack traffic.
- **P005** compares a simple keyword retrieval bot with a restricted configuration on three scripted questions.
- **P006** checks six labeled outputs for specific issues. Its precision and recall apply only to that set.
- **P007** evaluates a local role and approval policy against five requests. Its decisions cannot modify accounts or save real tickets.

## Optional free practice

- [LetsDefend · Phishing Email Analysis](https://app.letsdefend.io/training/lessons/phishing-email-analysis) complements P001.
- [LetsDefend · SOC Fundamentals](https://app.letsdefend.io/training/lessons/soc-fundamentals) complements P002–P004.

These optional courses open in a browser and may require a free account. Keep real customer records, work logs and secrets out of the app and exports.
