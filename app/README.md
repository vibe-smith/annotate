# Annotate by Vibesmith LLC

Version 0.11.3

Screenshot and screen recording markup tool for Windows, Mac and Linux.

## Build the downloads

Each one is a single file, and appears in the `dist` folder. Install Node.js (LTS) from
https://nodejs.org, open a terminal in this folder, run `npm install`, and then:

| Command | Makes | Runs on |
| --- | --- | --- |
| `npm run dist:win` | `Annotate-Setup.exe`, and `Annotate-Windows.zip` to run without installing | any system |
| `npm run dist:mac` | `Annotate-Mac.dmg` (Apple silicon and Intel) | a Mac; see BUILD-MAC.md |
| `npm run dist:linux` | `Annotate-Linux.AppImage` (64-bit Intel and AMD) | Linux |

GitHub also builds and tests all of them: see `.github/workflows/build.yml`.

To try it without building: `npm install` then `npm start`.

## Files

- `index.html`: the whole editor (also works on its own in any web browser)
- `main.js`: the desktop shell (window, tray, global shortcut, files, screenshot tool)
- `overlay.html`, `overlay-preload.js`: the area picker, recording frame and recording bar
- `linux-capture.js`: takes the screenshots on Linux
- `preload.js`: connects the editor to the desktop shell
- `icon.png`: app icon
- `installer/`: the Windows installer script (NSIS)
- `build/`: the scripts that make the downloads
- `test/smoke.mjs`: opens a built Annotate and checks that it works
- `CHANGELOG.md`: what changed in each version
- `LICENSE`: the GNU General Public License, version 3

## License

Copyright (C) 2026 Vibesmith LLC

Annotate is free software: you can redistribute it and/or modify it under the terms of the
GNU General Public License as published by the Free Software Foundation, either version 3 of
the License, or (at your option) any later version. See [LICENSE](LICENSE) for the full text.

Annotate is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without
even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.

The Windows build bundles Electron, which is under the MIT License.
