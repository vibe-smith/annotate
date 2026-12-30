# Annotate by Billy Kilbey

Capture, mark up and share screenshots and screen recordings. Windows app, Mac build and browser version.

- `app/`: the app (Electron 33.2.1). `index.html` is the whole editor and also runs on its own in a browser.
- `site/`: the website, made for GitHub Pages. `site/app/index.html` is a copy of `app/index.html`.
- `tools/release.py`: bumps the version, writes the changelog and packages a release.
- `HANDOFF.md`: where the project stands and its rules.

To run it: `cd app && npm install && npm start`.

Free software under the GNU General Public License, version 3 or later. See [app/LICENSE](app/LICENSE).
