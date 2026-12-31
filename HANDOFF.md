# Where Annotate stands (v0.11.3)

v0.11.3 changes the publisher name from Billy Kilbey to Vibesmith LLC. The app id stays `com.billykilbey.annotate` on purpose: a new one could make a Mac ask for Screen Recording permission again, and leave old start-at-login entries behind on Windows.

v0.11.2 adds one-file downloads for Windows, Mac and Linux, and screenshots on Linux.

v0.11.1 joins two lines that both started from v0.8.16:

- v0.8.17 to v0.8.21: Copy area, pasted pictures, Save as and more formats, side handles, right-click menu in Recent, Settings with auto-save, video recording with cuts and webcam.
- v0.9.0 to v0.11.0: Mac code, video recording with timed annotations, Image and Video tabs in the capture window, Select an area.

There is one video editor. It is the v0.10 one (draw on the video) with the v0.8.18 tools added: cuts, webcam, microphone and webcam on/off, Save frame and mute.

## Rules

- Every release adds 0.0.1 to the version and gets a changelog entry.
- Keep old downloads.

## Making a release

1. `python3 tools/release.py bump 0.11.4 "change 1" "change 2"`, then get it onto `main` with a pull request. GitHub builds all the downloads and tries them on Windows, Mac and Linux.
2. On GitHub, open Actions › Build Annotate › Run workflow, and run it on `main`. When it finishes, the new version is a GitHub Release, and the website's Download buttons get their files from it.

The website needs these exact file names: `Annotate-Setup.exe`, `Annotate-Windows.zip`, `Annotate-Mac.dmg` and `Annotate-Linux.AppImage`.

## Not finished

- Update check: `main.js` and `preload.js` can read https://vibe-smith.github.io/annotate/version.json (`window.annotateUpdate.check()`). The check on startup, the "new version" message and an Updates section in Settings aren't written, and the site has no `version.json` yet.
- The Windows and Mac downloads aren't signed, so both systems warn the first time. A Mac signature needs the Apple Developer Program (US$99 a year); see `app/BUILD-MAC.md`.
- On Linux with Wayland, screenshots go through the desktop's own screenshot tool. That was tested with a stand-in, not on a real Wayland desktop. Recording there hasn't been tried.

## Website

GitHub Pages serves this repository at https://vibe-smith.github.io/annotate/, and the `index.html` in the top folder sends visitors on to `site/`.
