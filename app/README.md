# Annotate by Billy Kilbey

Version 0.11.1

Screenshot and screen recording markup tool for Windows, with a Mac build (see BUILD-MAC.md).

## Build a Windows installer

1. Install Node.js (LTS) from https://nodejs.org
2. Open a terminal in this folder and run:

       npm install
       npm run dist

3. The installer appears in the `dist` folder as `Annotate Setup 0.11.1.exe`.

To try it without building: `npm install` then `npm start`.

## Files

- `index.html`: the whole editor (also works on its own in any web browser)
- `main.js`: the desktop shell (window, tray, global shortcut, files, screenshot tool)
- `overlay.html`, `overlay-preload.js`: the area picker, recording frame and recording bar
- `preload.js`: connects the editor to the desktop shell
- `icon.png`: app icon
- `installer/`: the Windows installer script (NSIS) and how to build it
- `CHANGELOG.md`: what changed in each version
- `LICENSE`: the GNU General Public License, version 3

## License

Copyright (C) 2026 Billy Kilbey

Annotate is free software: you can redistribute it and/or modify it under the terms of the
GNU General Public License as published by the Free Software Foundation, either version 3 of
the License, or (at your option) any later version. See [LICENSE](LICENSE) for the full text.

Annotate is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without
even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.

The Windows build bundles Electron, which is under the MIT License.
