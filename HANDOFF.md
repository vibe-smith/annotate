# Where Annotate stands (v0.11.1)

v0.11.1 joins two lines that both started from v0.8.16:

- v0.8.17 to v0.8.21: Copy area, pasted pictures, Save as and more formats, side handles, right-click menu in Recent, Settings with auto-save, video recording with cuts and webcam.
- v0.9.0 to v0.11.0: Mac build, video recording with timed annotations, Image and Video tabs in the capture window, Select an area.

There is one video editor. It is the v0.10 one (draw on the video) with the v0.8.18 tools added: cuts, webcam, microphone and webcam on/off, Save frame and mute.

## Rules

- Every release adds 0.0.1 to the version and gets a changelog entry.
- Keep old downloads.
- Build the .exe installer only when asked.

## Not finished

- Update check: `main.js` and `preload.js` can read https://vibe-smith.github.io/annotate/version.json (`window.annotateUpdate.check()`). The check on startup, the "new version" message and an Updates section in Settings aren't written, and the site has no `version.json` yet.
- No installer is built, so the website's Download button gets `Annotate-Windows.zip` from the newest GitHub Release. Each release needs that exact file name.
- The Windows zip is about 115 MB, over git's 100 MB limit, so it goes on a GitHub Release, not in the repository.
- The Mac build has not been made or tried on a real Mac. See `app/BUILD-MAC.md`.

## Website

GitHub Pages serves this repository at https://vibe-smith.github.io/annotate/, and the `index.html` in the top folder sends visitors on to `site/`.
