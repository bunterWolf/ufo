# Build, Release & Auto-Update Pipeline — Implementation Plan

**Date:** 2026-06-16  
**Spec:** [2026-06-16-build-release-autoupdate-design.md](./2026-06-16-build-release-autoupdate-design.md)

---

## Steps

### Step 1 — GitHub Actions Workflow anlegen

**Datei:** `.github/workflows/release.yml`

- `workflow_dispatch` Trigger mit `platform` Input (`windows` | `mac`)
- Zwei bedingte Jobs: `build-windows` (auf `windows-latest`) und `build-mac` (auf `macos-latest`)
- Jeder Job: checkout → Node 18 → `npm install` → `npm run make` → Artefakte hochladen
- Version aus `package.json` lesen (`node -p "require('./package.json').version"`) und als GitHub Release Tag `vX.Y.Z` verwenden
- `softprops/action-gh-release` zum Erstellen/Aktualisieren des Releases mit den Artefakt-Dateien aus `out/make/`

---

### Step 2 — `update-electron-app` einbinden

- `npm install update-electron-app` als dependency
- In `src/js/main/main.js` nach dem `app.whenReady()` Block einfügen:
  ```js
  const { updateElectronApp } = require('update-electron-app');
  updateElectronApp({ repo: 'GITHUB_USER/ufo' });
  ```
- `GITHUB_USER` durch den tatsächlichen GitHub-Nutzernamen ersetzen
- Nur im Production-Build aktiv (nicht in `npm start` / Dev-Modus) — `update-electron-app` prüft `app.isPackaged` intern selbst

---

### Step 3 — `package.json` Version auf `1.0.0` setzen

- Version von `0.0.0` auf `1.0.0` erhöhen
- Das ist das erste saubere Release nach Einführung des Pipelines

---

### Step 4 — CLAUDE.md aktualisieren

Folgenden Abschnitt zu `CLAUDE.md` hinzufügen:

```markdown
## Versioning & Releases

This project uses [Semantic Versioning](https://semver.org/) and [Conventional Commits](https://www.conventionalcommits.org/).

### Commit Message Format

| Prefix | Meaning | Version Bump |
|---|---|---|
| `fix:` | Bug fix | Patch |
| `feat:` | New feature | Minor |
| `feat!:` / `BREAKING CHANGE:` | Breaking change | Major |
| `chore:`, `docs:`, `refactor:`, `test:` | Non-release | none |

### Release Process (Claude's role)

Before every release:
1. Run `git log <last-tag>..HEAD --oneline` to list commits since last release
2. Analyze the diff to understand the actual impact
3. Propose the new version with a brief justification
4. Wait for user confirmation
5. Update `version` in `package.json`
6. Commit: `chore: bump version to vX.Y.Z`
7. Push to master
8. Instruct user to run the workflow manually in GitHub Actions (select platform)

Never bump the version without explaining the reasoning and receiving explicit confirmation.
```

---

### Step 5 — Lokalen Test durchführen

- `npm run make` lokal ausführen und prüfen ob der Squirrel-Installer in `out/make/squirrel.windows/` gebaut wird
- Sicherstellen dass der Build ohne Fehler durchläuft bevor der Workflow auf GitHub getestet wird

---

### Step 6 — Ersten Release durchführen

- Workflow auf GitHub Actions manuell starten (platform: `windows`)
- Prüfen ob GitHub Release `v1.0.0` mit dem Installer-Artefakt erscheint
- Optional: danach `mac` durchführen und prüfen ob das Release aktualisiert wird

---

## Reihenfolge & Abhängigkeiten

```
Step 3 (version bump)
    ↓
Step 1 (GitHub Actions workflow)  ←→  Step 2 (update-electron-app)  ←→  Step 4 (CLAUDE.md)
    ↓
Step 5 (lokaler Test)
    ↓
Step 6 (erster Release)
```

Steps 1, 2, 3 und 4 sind voneinander unabhängig und können parallel umgesetzt werden.  
Step 5 und 6 kommen danach.
