# Driftdeck 4.7 · Investigation lab preview 3

These are 14 independent simulations at the fictional company Linden Transit. The original 113 activities, course scores, sidebar names and unlock rules remain available.

## Open a case

Choose **Investigation lab** on the certification screen. Pick a case, choose a mode and select **Open case**. The same cases have direct links in **Security+ → SOC cases**. To resume a previous attempt, choose its case and select the run in **Case history**.

- **Invoice switch** begins with a payment hold. Finance has received two versions of an invoice. You decide how to investigate, respond and document what happened.
- **Unfamiliar session** begins with a disputed sign-in and includes a failure of the endpoint monitoring feed. Saves from the first preview still use the same template and local storage keys.
- **Benefits notice** opens a register of masked payment changes with a simulated payroll cutoff. The directory, batch controls and message recipients are fictional. Holding a payment requires authorization from the payment owner. Batch dispatch locks the payment state. A dispatch does not prove settlement.

### Other duty-desk cases

| Cases | Evidence and tools |
| --- | --- |
| Decoy at noon, After the change | Contact timeline, monitor schedules and individual contact replay |
| Night shift | Device-specific sign-ins, independent callback and session matching |
| Delayed identity feed, Missing endpoint feed | Source timestamps, collector records, simulated test traffic and queue receipts |
| Visitor support, Guest returns | Fictional chat transcripts, role policies and test questions |
| Output review, Policy drift | Synthetic replies, opening times, private markers, false alarms and misses |
| Expired authorization, Revised draft | Approval ledger, record versions, validity windows and write decisions |

These 11 workspaces share draft controls and a Validation tab. Run an individual probe to see one result or run the entire test set. Draft changes do not affect live service until applied. Each applied change is recorded. Rolling back restores the earlier settings while preserving simulated time and disruption. Validation checks the active state. The console supports `events`, `show`, `pin`, `live` and `verify`.

The original short exercises are still available separately. Queue status shows the most recently started run for each template. A score is the result of the selected branch. The first submission remains independent of later submissions.

## Practice modes

- **Guided** adds highlights and optional coaching. **Standard** leaves hints available on request.
- **Exam** runs for 25 real minutes including time away. The next open checks the deadline. It has no hints or rewind. Expiration submits the work in progress, even if incomplete.
- **Unsupervised** leaves out hints, highlights, the countdown and live mentor notes. All modes show consequences and an after-action review.

The simulated clock advances when you investigate or act. It can also be advanced by one minute from the activity panel. The clock is separate from the exam timer. Staff-minutes estimate disruption in the exercise.

Press **Guide** in the case's top bar for a plain-language tour of the screen and that case's tools. Press **Ctrl K** to jump between tools and case panels. The case number opens the ticket. Press **?** for shortcuts and motion preferences. Use **P** on an inspected record, drag a record to the case file or use **Pin record**. The split-view control holds one record while you open another. Use **Ctrl Z** outside text fields for the latest reversible edit. Undo preserves elapsed time, prior disruption and irreversible damage.

Use fictional details only. **Report → Preview full report** shows the contents of the document before export. The narrative is yours. The executive format omits the technical appendix. Review narrative text for sensitive identifiers. All recipients and tools are simulated. There is no real messaging, operating-system shell, packet acquisition, external analysis or monitoring service.

## Invoice switch workspace

**Mail** displays archived extracts with message headers, recorded link destinations and static attachment metadata. Hover or focus a displayed link to see the saved destination. Activating it opens a local inspection view. All addresses are fictional. The reader cannot fetch the page, open a real attachment or send a message.

**Trace** groups the original gateway records and requested web history by message ID. A web history request costs 45 simulated seconds. **Evidence** offers source filters, text search, pinning and side-by-side comparison. **Console** accepts a small set of local commands. Enter `help` for the list.

**Response** simulates message-specific approvals, mailbox operations and identity referrals. You can also communicate with the duty lead through the case file. A quarantine can be reversed. Purging the source archive removes access to the original messages in that branch. Snapshots already pinned, gateway records and the action history remain available.

**Report** associates your finding with a message, a user, a time and source citations. The five detailed templates include a mail disposition appendix. The executive summary leaves out the technical register. Delivery history and current mailbox state are separate. Your score uses the state you leave behind and the decisions that got you there.

## State and ownership

| Record | Fields | Rule |
| --- | --- | --- |
| Template | Versioned case ID from the scenario catalog, generator, staff, vendor, assets, policies, objective cards, script and truth | One seed reproduces one world. Change the template version before changing its interpretation. |
| Run | `id, version, template, seed, mode, start, deadline, head` | Opening a new ticket issues a fresh seed. Returning to a run keeps the existing one. |
| Event | `id, parent, branch, type, data, at, seen, world, captures` | The reducer appends committed actions. IDs increase across branches. `at` is elapsed simulation time in seconds. |
| Capture | `id, event, time, source, excerpt, type` | Pins store the raw record, source timestamp and capture event. A dashboard snapshot uses the same deterministic renderer on screen and in exports. |
| Notebook and report | Claim text, confidence, linked IDs, structured fields, conclusion, impact and recommendation | The active branch reconstructs these from submitted actions and saved drafts. A conclusion requires at least one active citation. |
| Receipt | `head, branch, mode, score, hints` | Each submission gets its own receipt. First-ever and latest submission records are stored separately for this template. Hints are reported independently. |

The invoice generator varies the vendor, reference, message order, routing discrepancies, receipt order, people, devices, browser user, timestamps, timezone offsets, attachment metadata and evidence IDs. Each run keeps the original learning objective of accounting for both inbox deliveries and interpreting a web request within the limits of the available evidence.

Invoice events include `selectMail`, `inspect`, `trace`, `proxy`, `chooseCopy`, `authorize`, `hold`, `release`, `verifyMail`, `follow` and `dispose`. The reducer resolves selected receipts against the generated world. It rejects an invalid batch as a unit. A change invalidates the last live verification. First and latest receipts are keyed by template. A missing template in the original history index is attributed to Unfamiliar session.

An example event has this shape. IDs are illustrative.

```json
{
  "id": 17,
  "parent": 16,
  "branch": 0,
  "type": "pin",
  "data": {"id": "E214"},
  "at": 103,
  "seen": "10:18:08 UTC · Endpoint · cedar-214\nSensor heartbeat\nsensor.alive",
  "world": ["Saved E214 with a source snapshot."],
  "captures": [{
    "id": "E214",
    "event": 17,
    "time": "10:18:08",
    "source": "Endpoint",
    "excerpt": "10:18:08 UTC · Endpoint · cedar-214\nSensor heartbeat\nsensor.alive",
    "type": "log"
  }]
}
```

**Replay** follows the parent chain from a chosen head and applies events to a blank state in chronological order. The debrief slider inspects past decisions without mutating them. A rewind before event 17 creates a new event with parent 16 and a fresh branch number. The original 17 and its submission remain addressable. A branch does not replace the first submission.

**Recording boundary.** Opening records, filtering, pinning, changing tools, running console commands, requesting information, sending messages, testing, applying a change, undo, hints, decisions, narrative edits and submission generate events. Draft typing is coalesced after 280 ms and flushed on case navigation. Pointer motion, scrolling and cosmetic settings are outside the investigation history. Exports may include abandoned draft text in the event log.

**Storage.** IndexedDB database `driftdeck.investigations.v1` keeps attempts, history summaries and the first/latest receipts. The browser commits each run update and any receipt in one transaction, comparing the previous head to reject a stale writer. The first receipt uses add-once semantics. The existing course profiles and the new sound and motion preferences use localStorage. No server or new dependency is needed. If saving is unavailable the lab warns you that the session is temporary.

Use the back arrow to finish saving before closing. Keep the same Windows profile or browser and HTML path. Certification backups do not contain case history. Clearing browser data can remove it. **Event log** exports a JSON audit copy for inspection, including all branches, drafts, messages and scores. That file is for inspection only. For a restorable copy, use [Back up investigations](Recovery.md) in the Investigation lab. Case records are local, unencrypted training data. First-score preservation is an application rule, not a tamper-resistant exam service.

## Architecture

| Module | Responsibility |
| --- | --- |
| `sim-world.js` | Company, deterministic generators, evidence locker, hidden truth, objectives and script parameters |
| `invoice.js` | Seeded mail, delivery, web and vendor records, response logic, scoring and report sections |
| `invoice-ui.js` and `invoice.css` | Mail viewer, message trace, response tools and case-specific debrief |
| `benefits.js`, `benefits-ui.js`, `benefits.css` | Payment register, directory requests, referrals, batch clock and reconciliation |
| `operations.js`, `operations-ui.js`, `operations.css` | Eleven templates, source views, probes, test fixtures, deployment and restoration |
| `sim-engine.js` | State transitions, time, commands, costs, consequences, assessment, replay and branching |
| `sim-store.js` | Private local transaction boundary and immutable first score |
| `sim-kit.js` | Shared controls, keyboard-compatible pin actions, drag targets, table, source inspector, graph, console, feed and replay rows |
| `sim-ui.js` and `sim.css` | Briefing, workspace, case file, palette, mode controls, timeline and debrief inside an isolated shadow root |
| `sim-export.js` | Six templates, evidence illustrations, Markdown, PDF and event-log downloads |

The application uses the existing HTML build, hashed content security policy, local fonts and WebView2 allowlist. The host accepts three new export extensions only for the fixed `Driftdeck-IR-####` filename format. No new navigation destination, shell command, native bridge or service was added.

## Assessment and limits

Investigation, judgment, technique and communication each contribute 25 points. The explanation for each check is available under its score. Outcomes use evidence relationships, affected resources, actual delivery tests, change history and message audience. A correct containment decision can take more than one form. Hints and resets remain visible in their respective branches.

Feedback checks structured claims, linked evidence, timing, specific contradictions and basic writing signals. It cannot establish the truth of arbitrary prose or guarantee that the handoff is clear. Use a human reviewer for the final narrative. The PDF is a set of locally rendered image pages. Markdown provides selectable text. The lab models a packet summary and a bounded console over synthetic evidence. The original quiz history behavior elsewhere in 4.7 is unchanged.

## Verification

Run from the source root with Python 3.9+, a recent Node.js and, for browser checks, Playwright with Chromium.

```sh
python build.py
node src/sim-test.cjs
node src/invoice-test.cjs
node src/invoice-browser.cjs
node src/benefits-test.cjs
node src/benefits-browser.cjs
node src/operations-test.cjs
node src/operations-browser.cjs
node src/sim-browser.cjs
node src/checks.cjs
node src/tracks-check.cjs
node src/viewport-check.cjs
```

The payroll suite exercises 180 seeds. The operations suite checks 100 seeds for each additional template and tests the available combinations of settings. The session suite checks 100 seeds, both fault states, containment alternatives and immutable submissions. The invoice suite checks 150 seeds with both approval paths, combined and separate removal, incorrect scope, irreversible evidence loss, alternate branches and delayed responses. To check upgrades, pass the current and previous HTML paths as the first and second arguments to `invoice-browser.cjs`. Browser tests use a temporary origin fulfilled from the bundled HTML. Windows packaging is cross-compiled and unsigned. Windows installation, native dialogs, audio playback and Narrator still require a Windows device.
