# Investigation recovery pilot

This is a review build based on v4.8.0. It uses the existing investigation database. It has no automatic upload, automatic deletion, migration or background backup. Test first with fictional cases and a separate browser or Windows profile. Keep the original profile and application until recovery is verified.

## Which file do I need?

| File | Contents | Recovery |
| --- | --- | --- |
| Driftdeck-investigation-backup.json | All saved attempts, including incomplete work, timelines, messages, drafts, branches, citations, hints and scores | Restore from the Investigation lab with the passphrase |
| Driftdeck-IR-….json | Readable event log for one case, including draft history | Inspection only |
| PDF and Markdown reports | A readable record of one case | Inspection only |
| Driftdeck-Aplus.json | Both A+ course profiles | Restore from either core and confirm replacement of both |
| Security+, Core 1, Core 2 or Network+ backup | That course’s saved work | Restore in that course’s settings |

## Before an upgrade

1. Return from the open case using **Save and leave**. Open **Investigation lab** from the certificate picker in the same profile. If a storage warning appears, keep the window open and export any report you can.
2. Select **Back up investigations** below the practice mode choices. The button becomes available after saving a case.
3. Enter and confirm a unique passphrase of at least 12 characters. Store it in a password manager. Driftdeck cannot reset it.
4. Select **Save encrypted backup**. Confirm that the new file exists. Keep a second copy somewhere separate. Cancelling a browser or Windows save dialog leaves no new backup.
5. Export each active course separately. Weekly course reminders exclude investigations. The encrypted archive protects only its own contents. Local investigation data, course backups and readable reports remain unencrypted by the app.

For a large history, select the case on the picker and check **Only** when exporting. Save a separate file for each case. Avoid overwriting earlier downloads. A single case that exceeds the file limit still needs the original profile.

**Delete history** below the selected case removes its attempts and first/latest scores after confirmation. Cancel leaves the records alone. A change to the selected history in another window invalidates the preview.

## Restore and verify

1. In the destination profile, open **Investigation lab → Restore investigations**. Choose your own encrypted archive, enter the passphrase and select **Preview restore**.
2. Check the attempt count and duplicates. Cancel to make no changes. Confirm **Restore investigations** to add missing attempts. An exact duplicate is skipped. A changed attempt with the same ID blocks the whole restore. Use an empty profile for that archive and compare the records before deciding which copy to retain.
3. If both profiles have a submission for one case, the destination keeps its existing first and latest score summaries. Each imported submission remains in its own history. Exam deadlines keep running during transfer.
4. Restart the app. Reopen a completed case, review its score and evidence, then resume an unfinished branch. Verify course progress separately. Keep the old profile until these checks pass.

An incorrect passphrase, truncated file, unsupported version or unverifiable history stops the import. Check the original file and version before retrying. A failed write rolls back the import. Check disk space and close competing windows. Never clear browser data to solve a restore error.

## Format and limits

The v1 envelope uses browser Web Crypto with PBKDF2-HMAC-SHA-256, 600,000 iterations, a fresh 16-byte salt, AES-256-GCM, a fresh 12-byte IV and the format identifier as authenticated data. No passphrase or key is saved by Driftdeck. Encryption cannot establish who supplied a file or prevent a learner from editing their local database.

The reader limits files to 16 MiB, 1,000 attempts, 40,000 events overall, 5,000 events per attempt and 50,000 cumulative rewind steps per attempt. Large or unsupported histories may be ineligible. Keep the source profile and export individual reports in that case. The reader reconstructs events and grades from versioned templates, compares replay with the archive and rebuilds the history index in one IndexedDB transaction. A future template or grading change needs a compatible reader before release.

## Verification and release checklist

Run `python build.py` and `npm test`. The browser suites use temporary profiles and generated records. The Windows wrapper adds one allowed download name. No IndexedDB version change is required.

| Check | Evidence needed before release |
| --- | --- |
| Clean launch | Windows version, WebView2 version, 10/11 x64 results and offline start |
| Upgrade | Preview 3 and 4.8.0 synthetic profiles with one incomplete exam, one fork, first receipt and correct course unlocks |
| Save and restore | Actual Windows save and file pickers, duplicate filenames, cancellation, wrong passphrase, second Windows profile and restart |
| Failure handling | Interrupted write, low disk space and concurrent edits with unchanged prior history |
| Accessibility | Keyboard only, Narrator announcements, focus, zoom, reduced motion, high contrast and display scaling |
| Rollback | Reopen the old app in the original profile. Compare branches, first score, notes and course progress |
| Distribution | Review dependencies and backup parsing, independent security and accessibility reviews, signing, authenticated updates and tested rollback |

All native checks remain unverified until results are recorded on Windows. Follow the [delivery roadmap](Roadmap.md).
