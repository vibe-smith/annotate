# Building the Windows installer

The installer is made with [NSIS](https://nsis.sourceforge.io/) from the files in the Windows app folder.

1. Get the Electron runtime for Windows (`electron-v33.2.1-win32-x64.zip` from Electron's GitHub releases), unzip it, rename `electron.exe` to `Annotate.exe`, delete `resources/default_app.asar`, and copy the files listed under `build.files` in `package.json` into `resources/app`.
2. Give `Annotate.exe` its own icon and name (optional, but Explorer and Task Manager will say "Electron" otherwise):

       (cd ../../tools && npm install)
       node ../../tools/brand-exe.mjs electron.exe Annotate.exe annotate.ico 0.11.1

3. Put that folder's contents in `installer/payload`, add `annotate.ico` and `COPYING.txt` (the GPL text) next to the script, and generate `uninstall-files.nsh` (one `Delete` line per installed file, then `RMDir` for each folder).
4. Build:

       makensis -DVERSION=0.11.1 annotate-installer.nsi

It produces `Annotate-Setup-v0.11.1.exe`.
