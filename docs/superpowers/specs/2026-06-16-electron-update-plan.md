# Implementierungsplan: Electron 13 → 28

Spec: [2026-06-16-electron-update-design.md](./2026-06-16-electron-update-design.md)

## Schritte

### Schritt 1 — package.json aktualisieren
- `electron`: `^13.6.9` → `^28.0.0`
- `@electron-forge/cli`: `^6.4.2` → `^7.4.0`
- `@electron-forge/maker-squirrel`: `^6.4.2` → `^7.4.0`
- `@electron-forge/maker-zip`: `^6.4.2` → `^7.4.0`
- `@electron-forge/plugin-webpack`: `^6.4.2` → `^7.4.0`
- `@electron/remote`: `^2.0.0` hinzufügen (neue Dependency)
- `npm install` ausführen

### Schritt 2 — main.js anpassen
- `enableRemoteModule: true` aus `webPreferences` entfernen
- `@electron/remote/main` importieren und `initialize()` in `app.ready` aufrufen
- `remoteMain.enable(window.webContents)` nach BrowserWindow-Erstellung in `startWindow()` hinzufügen

### Schritt 3 — remote-Imports in Renderer-Dateien migrieren (12 Dateien)
Jede Datei: `import { remote } from "electron"` → `import remote from "@electron/remote"`

Dateien:
1. `src/js/app/app-actions.js`
2. `src/js/app/components/window-controls.jsx`
3. `src/js/shortcuts/window-action-handler.js`
4. `src/js/utils/storage.js`
5. `src/js/navbar/navbar-actions.js`
6. `src/js/navbar/components/navbar.jsx`
7. `src/js/navbar/components/navgroup.jsx`
8. `src/js/navbar/components/navgroup-title.jsx`
9. `src/js/view-placer/components/view-placer.jsx`
10. `src/js/view-file/render/render-unavailable.js`
11. `src/js/file-item/components/file-item.jsx`
12. `src/js/file-item/fi-actions.js`

Sonderfall `fi-actions.js`: `const { Menu, MenuItem } = remote;` bleibt, nur Import ändert sich.
Sonderfall `file-item.jsx`: `import { remote, Menu, MenuItem } from "electron"` → `import remote from "@electron/remote"; const { Menu, MenuItem } = remote;`

### Schritt 4 — shell.openItem → shell.openPath
- `src/js/file-item/fi-actions.js:21`: `shell.openItem(filePath)` → `shell.openPath(filePath)`

### Schritt 5 — app.getFileIcon Callback → Promise
- `src/js/file-item/components/file-item.jsx:183`
- `src/js/view-file/render/render-unavailable.js:34`

### Schritt 6 — Verifizieren
- `npm start` → App startet
- Fenstersteuerung (close/minimize/maximize) funktioniert
- Kontext-Menü auf Datei funktioniert
- Doppelklick öffnet Datei
- Datei-Icons werden angezeigt
- `npm run make` → Installer wird gebaut

### Schritt 7 — Commit
`chore: update Electron 13→28 and fix breaking API changes`
