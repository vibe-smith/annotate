# Building the Windows installer

The installer is made with [NSIS](https://nsis.sourceforge.io/) from the files in the Windows app folder.

1. Get the Electron runtime for Windows (`electron-v33.2.1-win32-x64.zip` from Electron's GitHub releases), unzip it, rename `electron.exe` to `Annotate.exe`, delete `resources/default_app.asar`, and copy `main.js`, `preload.js`, `index.html`, `icon.png`, `package.json` and `LICENSE` into `resources/app`.
2. Give `Annotate.exe` its own icon and name (optional, but Explorer and Task Manager will say "Electron" otherwise):

       npm install resedit@2 pe-library@1
       node brand-exe.mjs electron.exe Annotate.exe annotate.ico 0.8.21

3. Put that folder's contents in `installer/payload`, add `annotate.ico` and `COPYING.txt` (the GPL text) next to the script, and generate `uninstall-files.nsh` (one `Delete` line per installed file, then `RMDir` for each folder).
4. Build:

       makensis -DVERSION=0.8.21 annotate-installer.nsi

It produces `Annotate-Setup-v0.8.21.exe`.
