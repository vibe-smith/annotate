# The Windows installer

`npm run dist:win` in the `app` folder makes `dist/Annotate-Setup.exe` and `dist/Annotate-Windows.zip`.
It works on Windows, Mac and Linux, and takes about four minutes.

- `annotate-installer.nsi`: what the installer does, written for [NSIS](https://nsis.sourceforge.io/)
- `annotate.ico`: the icon for the app and the installer
- `read-me-first.txt`: the note that goes in the zip

`build/windows-installer.js` puts the app together, gives `Annotate.exe` its icon and version, lists
the files for the uninstaller and runs NSIS. electron-builder downloads Electron and NSIS by itself.
