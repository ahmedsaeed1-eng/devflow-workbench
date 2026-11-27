<div align="center">
  <img src="assets/logo.svg" width="135" height="135" alt="DevFlow Workbench logo" />
  <h1>DevFlow Workbench</h1>
  <p><strong>Your release workflow, organized in one local workspace.</strong></p>
  <p>Review source, plan tasks, record test evidence and export a release-ready review report.</p>
  <p>
    <a href="package.json"><img src="https://img.shields.io/badge/version-0.1.0-4285f4?style=flat-square" alt="Version 0.1.0"/></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-238636?style=flat-square" alt="MIT license"/></a>
    <a href="#quick-start"><img src="https://img.shields.io/badge/Node.js-20%2B-43853d?logo=nodedotjs&amp;logoColor=white&amp;style=flat-square" alt="Requires Node.js 20 or newer"/></a>
    <a href="#privacy-and-scope"><img src="https://img.shields.io/badge/mode-local%20only-1e9e91?style=flat-square" alt="Local only"/></a>
    <a href="#features"><img src="https://img.shields.io/badge/languages-English%20%7C%20Arabic-7745b6?style=flat-square" alt="English and Arabic"/></a>
  </p>
  <p><a href="#quick-start"><img src="https://img.shields.io/badge/QUICK_START-6d28d9?style=for-the-badge" alt="Quick start"/></a>
  <a href="#features"><img src="https://img.shields.io/badge/FEATURES-2563eb?style=for-the-badge" alt="Features"/></a>
  <a href="#testing"><img src="https://img.shields.io/badge/TESTING-059669?style=for-the-badge" alt="Testing"/></a></p>
  <p><a href="#features">Features</a> · <a href="#quick-start">Installation</a> · <a href="#workflow">Workflow</a> · <a href="#privacy-and-scope">Privacy</a> · <a href="#testing">Testing</a></p>
</div>

---

## Overview

DevFlow Workbench is a dependency-free local web application for managing a
developer's project review workflow. Its desktop-style interface presents
tasks, review notes, manually recorded test results and a read-only project
file browser. It serves a static UI on your own machine, requires no account,
does not execute project code, and sends nothing to an external service.

## Features

| Feature | Details |
| --- | --- |
| Project dashboard | Progress, open tasks, file counts and review snapshot |
| File browser | Explicit folder selection, search, read-only previews for supported small text files |
| Task board | Three status columns; add, move and remove tasks |
| Change review | Manually imported unified diff with per-diff additions, removals and file counts |
| Review notes | Record decisions or follow-up items |
| Test evidence | Record a result and paste a human-supplied test summary |
| Markdown export | Portable project tasks, review notes, evidence and imported diff |
| Localization | English and Arabic, including right-to-left layout |
| Local persistence | Saved metadata and notes in browser storage; source files only in the current session |

## Quick start

Node.js 20+ and a current Chromium-based or otherwise compatible browser are
required. No application dependencies or build step are needed.

```bash
git clone https://github.com/ahmedsaeed1-eng/devflow-workbench.git
cd devflow-workbench
npm start
```

Open **http://127.0.0.1:4173**. Choose **New project**, **Import folder**,
or **Try sample workspace**. Stop the local server with Ctrl+C in its
terminal. The server listens exclusively on the loopback address.
Set the environment variable `PORT` to use a different local port.

## Workflow

1. Create a local workspace and attach a folder that you choose. File preview
   is read-only. Reattach the folder after reloading the application.
2. Add work items and move them among **To do**, **In progress** and **Done**.
3. Paste a unified diff that you have reviewed for confidential data, then save
   it and add review notes. DevFlow summarizes ordinary unified diffs only;
   binary changes or nonstandard formats may not be summarized accurately.
4. Record the actual results of tests run separately. Mark unverified results as
   such. The application does not run or verify tests on your behalf.
5. Export the project's review report as Markdown from the top bar.

## Privacy and scope

- Folder access is explicitly selected through the browser's picker. No arbitrary
  filesystem access, shell execution, network tools, accounts or remote APIs are
  included. The local server serves only the application assets.
- Common generated directories and sensitive-looking file names are omitted from
  the file list. This filter cannot identify all sensitive source files or their
  contents, so select only appropriate folders. File previews are not saved.
- Task text, notes, pasted diffs, test results, project names and language
  preference are stored in browser localStorage. They are not encrypted; avoid
  pasting secrets and use a trusted browser profile. Reports contain the text
  you entered and should be reviewed before sharing.
- The application is not a security scanner, automated agent, test runner,
  version-control client or substitute for code review. Nothing is applied to
  the imported source files.
- Browser storage may be cleared or unavailable; export important review records.
  Projects can be removed locally without changing any source files.

## Testing

The unit and server entry-point tests require no dependencies:

```bash
npm test
```

Optional real-browser end-to-end smoke verification:

```bash
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/browser-smoke.mjs
```

Tests cover file selection/exclusions, diff summary, persisted state, progress,
safe Markdown formatting and the static server. The browser smoke test
exercises project creation, task status, diff and note capture, test evidence,
explicit folder selection, text preview, export, persistence, RTL and
responsive viewports.

The initial release was verified with five Node tests and an end-to-end
Chromium smoke test in Linux. Windows and macOS have not yet been separately
tested. The CI workflow runs the Node tests; any future status reflects the
actual workflow execution, not an assumed result.

## License

MIT — see [LICENSE](LICENSE) and [third-party notices](THIRD_PARTY.md).
