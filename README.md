# Annotate by Vibesmith LLC

Capture, mark up and share screenshots and screen recordings. Apps for Windows, Mac and Linux, and a browser version.

![Annotate in dark mode, open on a picture of a steam train, with an orange arrow, a blue numbered step and a yellow callout reading Let’s add a snow plow](site/assets/annotate-screenshot.jpg)

- `app/`: the app (Electron 33.2.1). `index.html` is the whole editor and also runs on its own in a browser.
- `site/`: the website, made for GitHub Pages. `site/app/index.html` is a copy of `app/index.html`.
- `tools/release.py`: bumps the version and writes the changelog.
- `.github/workflows/build.yml`: builds, tests and publishes the downloads.
- `HANDOFF.md`: where the project stands and its rules.

To run it: `cd app && npm install && npm start`.

Free software under the GNU General Public License, version 3 or later. See [app/LICENSE](app/LICENSE).
