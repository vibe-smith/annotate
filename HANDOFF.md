# Annotate by Billy Kilbey: handoff (released version v0.8.21)

- **annotate.html**: the whole editor (released v0.8.21). The same file is site/app/index.html and app/index.html.
- **app/**: source for the Windows app (Electron 33.2.1): main.js, preload.js, index.html, package.json, installer/.
  - main.js and preload.js already contain the start of v0.8.22: an `update:check` handler that reads https://vibe-smith.github.io/annotate/version.json, exposed to the page as `window.annotateUpdate.check()`.
  - The editor side isn't written yet: the check on startup, the "new version" message, and an Updates section in Settings.
- **site/**: the GitHub Pages website. In config.js, `github` still says `YOUR-GITHUB-NAME/annotate`; it should be `vibe-smith/annotate`.
- **tools/release.py**: bumps the version, adds the changelog entry and packages a release. Its folder paths are the old workspace's.
- **tools/brand-exe.mjs**: sets the icon and version info on Annotate.exe. Needs `npm install resedit`.
- **Windows build**: the portable Windows build is Annotate-Windows-v0.8.21.zip: Electron 33.2.1 for win32-x64, with electron.exe renamed to Annotate.exe and the app files in resources/app.

## Rules
- Every release adds 0.0.1 to the version and gets a changelog entry.
- Keep old downloads.
- Build the .exe installer only when asked.

## Plan for GitHub
1. Create the public repository vibe-smith/annotate, then push the source and site.
2. Serve site/ with GitHub Pages at https://vibe-smith.github.io/annotate/.
3. Publish Annotate-Windows.zip and the web file as assets on a GitHub Release.

The site's download button links to `releases/latest/download/Annotate-Windows.zip`. The zip is about 115 MB, over git's 100 MB per-file limit, so it has to be a release asset rather than a committed file.
