# UFO

A desktop file manager that lets you add rich-text notes — with text, links, and images — directly to your folders, right where you need them.

## Features

- **Folder notes** — every folder can hold a rich-text note (headings, links, images, lists), saved as a plain `index.md` file alongside your files
- **File browser** — navigate your filesystem with a sidebar tree and drag-and-drop file operations (copy, move, trash)
- **File preview** — built-in viewer for images, PDFs, video, audio, and code/text files
- **Live updates** — the file list stays in sync with the filesystem via Chokidar watching
- **Auto-update** — the app checks for and installs new releases automatically

## Built with

- [Electron](https://www.electronjs.org/)
- [React](https://react.dev/) + [Redux](https://redux.js.org/)
- [Slate](https://www.slatejs.org/) (rich-text editor)
- [Chokidar](https://github.com/paulmillr/chokidar) (filesystem watching)

## Installation

Download the latest installer for Windows or macOS from the [Releases page](https://github.com/bunterWolf/ufo/releases).

## Development

```bash
npm install                              # Install dependencies
npm start                                # Run in development mode
npm run package                          # Package the app
npm run make                             # Build a distributable installer
npm run build:test && npm run test:e2e   # Run the Playwright E2E test suite
```

See [`CLAUDE.md`](./CLAUDE.md) for an in-depth architecture overview.

## License

[MIT](./LICENSE.txt) © Sebastian Wolf, Jakob Lobensteiner
