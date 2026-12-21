# DevFlow Workbench

![DevFlow Workbench local release pipeline](assets/workspace-map.svg)

> **Version 0.1.0** · MIT license · Node.js 20+ · Local browser workspace

[![Local app tests](https://github.com/ahmedsaeed1-eng/devflow-workbench/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/ahmedsaeed1-eng/devflow-workbench/actions/workflows/ci.yml?query=branch%3Amain+event%3Apush) [![GitHub stars](https://img.shields.io/github/stars/ahmedsaeed1-eng/devflow-workbench?style=flat&logo=github&label=Stars)](https://github.com/ahmedsaeed1-eng/devflow-workbench/stargazers) [![MIT license](https://img.shields.io/badge/license-MIT-25857d?style=flat-square)](LICENSE) [![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-43853d?style=flat-square&logo=node.js&logoColor=white)](package.json)

**Inspect. Plan. Review. Export.** A release-review workspace that keeps source files read-only and organizes your own notes, task status and test evidence.

[Start the workspace](#quick-start) · [Review workflow](#workflow) · [Privacy](#privacy-and-scope) · [Testing](#testing)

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
| Markdown export | Review snapshot with open task and recorded test counts, followed by tasks, notes, evidence and imported diff |
| Localization | English and Arabic, including right-to-left layout |
| Local persistence | Saved metadata and notes in browser storage; source files only in the current session |

## Package installation

After the maintainer's npm release is published, the packaged local app can
be started directly through its existing loopback-only server:

```sh
npx --yes devflow-workbench@0.1.0
```

Or install it with `npm install -g devflow-workbench@0.1.0` and run
`devflow-workbench`. Open the local URL printed by the server and stop it
with Ctrl+C. This is a standalone local web app, not an MCP server.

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
   it and add review notes. Unsaved diff drafts stay in the current session,
   separately for each workspace; save before reloading or exporting. DevFlow
   summarizes ordinary unified diffs only;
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
npm run check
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

The current source was verified with six Node tests and an end-to-end
Chromium smoke test in Linux. Windows and macOS have not yet been separately
tested. The CI workflow runs syntax checks and Node tests; any future status reflects the
actual workflow execution, not an assumed result.

## License

MIT — see [LICENSE](LICENSE) and [third-party notices](THIRD_PARTY.md).
