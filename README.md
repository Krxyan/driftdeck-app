# Driftdeck

**An offline study app for CompTIA A+, CompTIA Network+ and CompTIA Security+, with hands-on SOC practice built in.**

Version 4.8.0 · Runs in a desktop browser or as a Windows app · No account, no server, no tracking

![Security+ overview in Driftdeck](docs/screenshots/overview.webp)

Driftdeck turns exam prep into short daily sessions. Each session pairs a lesson with checkpoints, a guided case and a final quiz you must pass (4 of 5) to unlock the next one. Around the lessons sit flashcards, a 90-question practice exam, 124 practice labs and 14 fictional security investigations where you work a ticket from first alert to written report.

Everything runs from one HTML file and stays on your device.

## What's inside

| Area | What you get |
| --- | --- |
| **CompTIA Security+ (SY0-801)** | 60 lessons over 12 weeks, 12 weekly labs, 180 flashcards, targeted practice, a 90-item practice exam, an objective map and seven guided SOC projects |
| **CompTIA A+ (220-1201 / 220-1202)** | 136 short lessons in 9 units, each with a free video or an offline reading and at least six questions, plus quick practice, mistake review and two timed practice exams per core. See the [A+ readiness report](docs/aplus-release-readiness.md) |
| **CompTIA Network+ (N10-009)** | 5 units with study guides, network troubleshooting labs, practice questions and two final forms per unit |
| **Investigation lab** | 14 fictional incidents at "Linden Transit" with evidence, tools, consequences, four difficulty modes and scored reports |
| **Practice labs** | 124 exercises, including Windows Event Viewer, SPL and KQL-style search, a Linux terminal, packet analysis and a timed 25-minute SOC shift |

New to Driftdeck? Start with **[Getting started](docs/Getting-started.md)**, or press **?** inside the app. See **[the full feature guide](docs/FEATURES.md)** for a tour of every screen.

<table>
  <tr>
    <td><img src="docs/screenshots/lesson.webp" alt="A lesson with outline, concept map and timer"></td>
    <td><img src="docs/screenshots/quiz.webp" alt="Quiz feedback marking the correct answer and your choice"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/investigation-case.webp" alt="Investigation lab evidence locker and case file"></td>
    <td><img src="docs/screenshots/event-viewer.webp" alt="Windows Event Viewer practice lab"></td>
  </tr>
</table>

## Get started

### In a browser

1. At the top of this GitHub page, press the green **Code** button, then **Download ZIP**.
2. Extract the ZIP before opening anything. On Windows, right-click it and choose **Extract All**. Put the folder somewhere you will keep it, such as Documents.
3. In the extracted folder, double-click **`index.html`**. It opens in your browser. Use an up-to-date Microsoft Edge or Google Chrome. The automated tests run in Chromium.
4. Pick a certification. New here? Press **Read the guide** first.

You can ignore every other file in the folder.

No install, account or API key is needed. Optional videos and outside resources need an internet connection. Progress is saved in that browser profile, so keep using the same browser and the same file location. To update later, save your backups first, then replace the old files with a new download in the same folder.

### As a Windows app

The `desktop/` folder holds a small Windows host built on Microsoft WebView2. It opens full screen and only allows a fixed list of outside links. It is not code-signed yet, so Windows SmartScreen may warn you on first launch.

To build it yourself on Windows, install the .NET SDK and the .NET Framework 4.8 developer pack, then run:

```powershell
python build.py
dotnet build desktop/Driftdeck.csproj --configuration Release
```

The app needs the [WebView2 Evergreen Runtime](https://developer.microsoft.com/microsoft-edge/webview2/), which most Windows 10 and 11 PCs already have.

### Microsoft Store package (MSIX)

**desktop/msix/** holds the Store manifest, tile images and build script. The build produces an unsigned package for submission. Microsoft signs the Store version after certification. Install the Windows SDK alongside the desktop prerequisites and run these commands from the repository root in PowerShell.

```powershell
# Try the packaged app on this PC first (needs Developer Mode)
.\desktop\msix\build-msix.ps1 -Local
Add-AppxPackage -Register dist\msix\layout\AppxManifest.xml

# Store upload: fill desktop\msix\identity.json from Partner Center > Product identity first
.\desktop\msix\build-msix.ps1
```

The final command writes `dist\msix\Driftdeck_<version>_x64.msix` for upload. The package version comes from `AssemblyVersion` in `desktop/Driftdeck.cs`. Raise it for every new submission. Run `node desktop/msix/make-assets.cjs` after changing the mark or colours to redraw the 78 images.

The Store app keeps its own profile under `%LOCALAPPDATA%\Packages\<package>\LocalState\Profile`. On its first start it attempts to copy `%LOCALAPPDATA%\Daywatch\Profile` from the zip build, so existing progress carries over. It never changes or removes the original folder. Close the zip build before the first start. Uninstalling the Store app deletes its copy, so save backups first.

## Privacy and local data

- **Everything stays on your device.** Driftdeck sends nothing anywhere on its own. There are no analytics, accounts or cloud sync. A+ videos load from YouTube's privacy-enhanced player (youtube-nocookie.com) only when you press Play.
- **Back up regularly.** Each certification has its own backup under **Settings → Save backup**. Investigations have a separate, passphrase-encrypted backup in the Investigation lab. Practice labs use encrypted practice files. A weekly reminder nudges you once you have progress.
- **Before upgrading**, save every backup and keep the old files. Version 4.8.0 and later read older A+ and Network+ backups. Details are in [Recovery](docs/Recovery.md).
- **To erase everything**, clear Driftdeck's site data in your browser, or close the Windows app and delete `%LOCALAPPDATA%\Daywatch\Profile`. Uninstalling the Store app removes its separate copy. Delete any exported files separately.
- Course backups and notes are plain text. Keep real passwords, customer records and incident data out of Driftdeck, and never commit an exported profile.

All investigation and lab data is fictional. No real system, account or AI model is contacted.

## Project status

Driftdeck is in active development and is not yet a finished product. Be aware of the following.

- **Questions are not yet human-reviewed.** No question in the [review queue](docs/question-review.csv) is marked `verified`, including the 300 general practice questions for each A+ core. These are not official CompTIA questions, so check anything surprising against the official exam objectives.
- **72 of 124 practice labs are marked Preview.** They work, but they don't yet check everything their brief asks for, so they are left out of progress totals.
- **Windows testing is still open.** The Windows build has been cross-compiled and checked, but native upgrade, recovery and Narrator testing on a real PC is still to be done.
- There has been no independent security audit or accessibility certification.

What's next is in the **[roadmap](docs/Roadmap.md)**, and every release is in the **[changelog](CHANGELOG.md)**.

## Working on Driftdeck

Driftdeck is plain JavaScript and CSS in `src/`. `build.py` bundles it into the single committed `index.html` and pins every script and style with Content Security Policy hashes.

```bash
npm ci
npx playwright install chromium   # once
python build.py                   # rebuild index.html after any change in src/
npm test                          # build check plus every test suite
```

You need Python 3.9+ and Node.js 20+. Read **[CONTRIBUTING.md](CONTRIBUTING.md)** for the project layout, content rules and pull request process.

## Documentation

| Guide | What it covers |
| --- | --- |
| [Getting started](docs/Getting-started.md) | Beginner guide, study tips and key terms (also in the app under **?**) |
| [Beginner testing and Windows checklist](docs/Beginner-QA.md) | What the walkthroughs cover and how to check a Windows build |
| [Feature guide](docs/FEATURES.md) | Every part of the app, with screenshots |
| [Practice labs](docs/Practice-labs.md) | Walkthrough and directory of all 124 labs |
| [Investigation lab](docs/Investigation-lab.md) | The 14 cases, practice modes and how scoring works |
| [A+ and Network+ guides](docs/Workshops.md) | Study guide structure and simulated repair tickets |
| [Recovery](docs/Recovery.md) | Encrypted investigation backups, restore and upgrade checks |
| [Roadmap](docs/Roadmap.md) | Remaining work and release blockers |
| [Changelog](CHANGELOG.md) | What changed in each version and why |
| [Security policy](SECURITY.md) | How to report a vulnerability and what's in scope |

## License and notices

Copyright © 2026 Krxyan. **All rights reserved.** You're welcome to read the code, and to download and run Driftdeck for your own personal study. Redistributing it, or reusing its code or study content, needs written permission. See [LICENSE](LICENSE). Third-party font and icon licenses (Geist, Newsreader, Lucide) are in [notices/](notices/). The Windows host uses Microsoft WebView2 under Microsoft's terms.

Built with AI-assisted development.

**Trademark notice.** Driftdeck is an independent study tool. It is not affiliated with, endorsed by, or sponsored by CompTIA. CompTIA, Security+, Network+ and A+ are trademarks of CompTIA, Inc. Passing Driftdeck's practice questions does not guarantee an exam result.
