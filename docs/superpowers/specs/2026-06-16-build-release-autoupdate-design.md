# Build, Release & Auto-Update Pipeline — Design Spec

**Date:** 2026-06-16  
**Status:** Approved  
**Scope:** Windows (primary), macOS (secondary, without code-signing for now)

---

## Overview

UFO is an Electron desktop app built with electron-forge. This spec describes the complete pipeline for building installers, publishing GitHub Releases, and delivering automatic updates to installed instances — following the official Electron-recommended toolchain.

---

## 1. Toolchain

| Tool | Role |
|---|---|
| `electron-forge` | Build & packaging (already in use) |
| `@electron-forge/maker-squirrel` | Windows installer (`.exe`) |
| `@electron-forge/maker-zip` | macOS ZIP archive |
| GitHub Actions | CI/CD runner for builds |
| `softprops/action-gh-release` | Creates/updates GitHub Releases with artifacts |
| `update-electron-app` | In-app auto-update (official Electron library) |

---

## 2. CI/CD Pipeline

**File:** `.github/workflows/release.yml`

**Trigger:** Manual (`workflow_dispatch`) with a single input:

```yaml
inputs:
  platform:
    description: 'Target platform'
    required: true
    type: choice
    options:
      - windows
      - mac
```

**Jobs:**

- `build-windows` — runs on `windows-latest`, produces `ufo-Setup-X.Y.Z.exe`
- `build-mac` — runs on `macos-latest`, produces `ufo-X.Y.Z-arm64.zip` and `ufo-X.Y.Z-x64.zip`

Only the selected platform's job runs. Both jobs read the version from `package.json` and create or update a GitHub Release tagged `vX.Y.Z`.

**Steps per job:**
1. Checkout code
2. Setup Node.js 18.x
3. `npm install`
4. `npm run make`
5. Upload artifacts to GitHub Release via `softprops/action-gh-release`

If a Release for that version already exists (e.g. Windows was built first, now Mac is being added), the action updates the existing Release rather than creating a new one.

---

## 3. Auto-Update in the App

**Library:** `update-electron-app` (maintained by the Electron team)

**Integration point:** `src/js/main/main.js`, called once after the app is ready.

```js
const { updateElectronApp } = require('update-electron-app');
updateElectronApp({ repo: 'GITHUB_USER/ufo' });
```

**Behavior:**
- On every app start, the library silently checks GitHub Releases for a newer version
- If found, the update is downloaded in the background
- The user sees a native dialog: "A new version is ready. Restart now?"
- On confirmation, the app restarts and applies the update

**Platform notes:**
- **Windows (Squirrel):** Fully automatic, works out of the box
- **macOS:** Requires code-signing for silent auto-updates. Without signing, the update is detected and the user is prompted to download manually. This is acceptable for the current Windows-first focus; macOS signing can be added later.

---

## 4. Versioning Workflow

**Standard:** [Conventional Commits](https://www.conventionalcommits.org/)

All commit messages must follow this format:

| Prefix | Meaning | Version Bump |
|---|---|---|
| `fix:` | Bug fix | Patch (`1.0.1`) |
| `feat:` | New feature | Minor (`1.1.0`) |
| `feat!:` / `BREAKING CHANGE:` | Breaking change | Major (`2.0.0`) |
| `chore:`, `docs:`, `refactor:`, `test:` | Non-release change | none |

**Claude's role in versioning:**

Before every release, Claude (the coding agent) will:

1. Run `git log` to list all commits since the last release tag
2. Analyze the diff to understand the actual impact of changes
3. Propose the new version with a brief justification, e.g.:
   > *"Bumping to `v1.2.0` (Minor) — `feat: markdown editor` introduces new user-facing functionality without breaking existing behavior."*
4. Wait for user confirmation
5. Update `version` in `package.json`
6. Commit with `chore: bump version to vX.Y.Z`
7. Push to `master`
8. Instruct the user to start the workflow manually in GitHub Actions

Claude must never bump the version without explaining the reasoning and receiving explicit confirmation.

---

## 5. Release Flow (Step by Step)

```
Developer/Claude                  GitHub
─────────────────                 ──────
1. Analyze commits & diff
2. Propose version bump + reason
3. User confirms
4. Update package.json version
5. git commit + git push
                                  6. User opens GitHub Actions
                                  7. "Run workflow" → select platform
                                  8. Job builds & packages
                                  9. GitHub Release created/updated
                                     with installer artifacts
                                 10. Installed apps pick up update
                                     on next start (via update-electron-app)
```

---

## 6. What Is Not in Scope (Yet)

- macOS code-signing and notarization
- Delta/differential updates
- Release notes / changelogs auto-generated from commits
- A separate staging/beta release channel

These can be added incrementally as the project matures.
