# Electron Update: 13 → 28

**Date:** 2026-06-16  
**Goal:** Fix local build hang during "Copying files" step caused by Node.js 24 + Electron 13 incompatibility.  
**Strategy:** Minimal — update Electron and Forge to versions compatible with Node.js 24. No app architecture changes.

---

## Problem

`npm run make` hangs indefinitely at the "Copying files" step on Node.js 24. Root cause: Electron 13 (2021) and electron-forge 6.4 were not built for Node.js 22+/24. The packaging internals stall silently.

---

## Approach

Update to Electron 28 + electron-forge 7. These versions explicitly support Node.js 18–22+. Fix the four breaking API changes introduced between Electron 13 and 28. No IPC architecture changes, no preload scripts, no context bridge refactor.

---

## Changes

### 1. package.json — Dependency versions

| Package | From | To |
|---|---|---|
| `electron` | `^13.6.9` | `^28.0.0` |
| `@electron-forge/cli` | `^6.4.2` | `^7.4.0` |
| `@electron-forge/maker-squirrel` | `^6.4.2` | `^7.4.0` |
| `@electron-forge/maker-zip` | `^6.4.2` | `^7.4.0` |
| `@electron-forge/plugin-webpack` | `^6.4.2` | `^7.4.0` |
| `@electron/remote` | _(new)_ | `^2.0.0` |

Run `npm install` after updating to regenerate `package-lock.json`.

### 2. src/js/main/main.js

**a) Remove `enableRemoteModule`** (option removed in Electron 14):
```js
// Remove this line from webPreferences:
enableRemoteModule: true
```

**b) Initialize `@electron/remote`** in the `app.ready` handler, before `startWindow()`:
```js
import remoteMain from "@electron/remote/main";
// ...
app.on("ready", function() {
  remoteMain.initialize();
  // ... rest of ready handler
});
```

**c) Enable remote for each window** after `BrowserWindow` is created in `startWindow()`:
```js
remoteMain.enable(window.webContents);
```

### 3. All renderer files using `remote` — import change only

Change import in each of the 12 affected files:
```js
// Before
import { remote } from "electron";

// After
import remote from "@electron/remote";
```

Where `Menu` and `MenuItem` are destructured from `remote`:
```js
// Before (file-item.jsx, fi-actions.js)
import { remote, Menu, MenuItem } from "electron";
const { Menu, MenuItem } = remote;

// After
import remote from "@electron/remote";
const { Menu, MenuItem } = remote;
```

**Affected files (12):**
- `src/js/app/app-actions.js`
- `src/js/app/components/window-controls.jsx`
- `src/js/shortcuts/window-action-handler.js`
- `src/js/utils/storage.js`
- `src/js/utils/navbar/navbar-actions.js`
- `src/js/navbar/components/navbar.jsx`
- `src/js/navbar/components/navgroup.jsx`
- `src/js/navbar/components/navgroup-title.jsx`
- `src/js/view-placer/components/view-placer.jsx`
- `src/js/view-file/render/render-unavailable.js`
- `src/js/file-item/components/file-item.jsx`
- `src/js/file-item/fi-actions.js`

### 4. fi-actions.js — shell.openItem → shell.openPath

`shell.openItem()` was removed in Electron 23.

```js
// Before
shell.openItem(filePath);

// After
shell.openPath(filePath);
```

`shell.openPath()` is async (returns a Promise) but the call site does not use the return value, so no further changes are needed.

### 5. app.getFileIcon — callback → Promise

`app.getFileIcon()` removed callback support in Electron 16. It now returns a Promise.

**file-item.jsx:183:**
```js
// Before
app.getFileIcon(path, { size: "small" }, (error, image) => {
  if (!error) {
    this.setImmState(prevState =>
      prevState.set("icon", "data:image/png;base64," + image.toPNG().toString("base64"))
    );
  }
});

// After
app.getFileIcon(path, { size: "small" }).then(image => {
  this.setImmState(prevState =>
    prevState.set("icon", "data:image/png;base64," + image.toPNG().toString("base64"))
  );
}).catch(() => {});
```

**render-unavailable.js:34:**
```js
// Before
app.getFileIcon(path, (error, image) => {
  this.setState({ previewImage: "data:image/png;base64," + image.toPNG().toString("base64") });
});

// After
app.getFileIcon(path).then(image => {
  this.setState({ previewImage: "data:image/png;base64," + image.toPNG().toString("base64") });
}).catch(() => {});
```

---

## What Does NOT Change

- `contextIsolation: false` and `nodeIntegration: true` — already set, remain unchanged
- `ipcRenderer` / `ipcMain` usage — unaffected
- `shell.openExternal()` — still valid in Electron 28
- `protocol.registerFileProtocol` with callback — deprecated but still works in Electron 28
- All Redux state, Slate editor, filesystem watching, and styling code — untouched

---

## Out of Scope

- `init.js` (uses `electron-compile`) — appears to be dead code, not referenced by electron-forge webpack config
- `main-window.js` (`WindowManager`) — appears to be dead code, not used in `main.js`
- These will not be touched to minimize risk.

---

## Verification

After implementation:
1. `npm install` completes without errors
2. `npm start` launches the app
3. Window controls (close/minimize/maximize) work
4. File context menus appear
5. Opening files with double-click works (`shell.openPath`)
6. File icons render in the file list
7. `npm run make` completes and produces an installer in `out/`
