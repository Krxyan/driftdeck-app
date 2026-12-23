# Security policy

Driftdeck is a study app for security learners, so it should hold itself to the same standard it teaches.

## Supported versions

Only the latest release and `main` receive fixes. Driftdeck has no automatic updater, so update by downloading the latest version.

## Reporting a vulnerability

Please **do not open a public issue** for a security problem.

Use GitHub's **private vulnerability reporting**: go to the repository's **Security** tab and choose **Report a vulnerability**. If that option isn't available to you, open an issue that says only that you have a security report and ask the maintainer for a private channel, without any details.

Include the version, the browser or Windows version, steps to reproduce and what an attacker could do. You should get a reply within 7 days. Please allow time for a fix before sharing details publicly.

## What's in scope

- Script injection in the app, for example through imported backups, practice files, notes or report exports
- Bypassing the Content Security Policy in `index.html`
- Weaknesses in encrypted investigation backups or practice files
- The Windows host navigating outside its allowlist or exposing local files
- Restore or import paths that can corrupt or silently overwrite saved progress

Out of scope: the fictional attacks inside the Investigation lab and practice labs (they are simulations), and problems that need someone to already control your PC or browser profile.

## How Driftdeck protects you today

- **Offline by design.** No server, account, analytics or background network calls. Outside links open only when you click them. The one embed, the A+ video player, loads from `https://www.youtube-nocookie.com` only after you press Play, and the page policy allows no other frame.
- **Strict Content Security Policy.** `default-src 'none'`, and every inline script and style is pinned by a SHA-256 hash generated at build time.
- **Encrypted backups.** Investigation backups and practice files use AES-GCM with a key derived from your passphrase by PBKDF2 (600,000 iterations). Imports are validated before anything is written, and a failed restore rolls back.
- **Windows host allowlist.** The desktop app only opens the HTTPS destinations listed in `desktop/allow.txt`. Its one frame may load only the youtube-nocookie.com embeds listed there, and requests to any host other than that player's (`www.youtube-nocookie.com`, `*.googlevideo.com`, `i.ytimg.com`, `yt3.ggpht.com`, `fonts.gstatic.com`, `www.gstatic.com`, `jnn-pa.googleapis.com`, and YouTube's check script under `www.google.com/js/th/`) are refused.

## Known limitations

- Progress stored in the browser or Windows profile is **not encrypted**. Neither are course backups, notes or exported reports.
- A lost backup passphrase cannot be recovered.
- The Windows build is **not code-signed** yet.
- There has been **no independent security audit**.

These are tracked in the [roadmap](docs/Roadmap.md) as release blockers.
