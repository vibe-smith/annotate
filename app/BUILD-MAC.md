# Building Annotate for Mac

The `.dmg` has to be built on a Mac, because Apple's disk image and signing tools only run on
macOS. GitHub does it on its own Macs (see `.github/workflows/build.yml`), so you only need the
steps below to build it yourself.

## What you need

- A Mac running macOS 11 (Big Sur) or later, Apple silicon or Intel.
- Node.js 20 or later from <https://nodejs.org> (the LTS installer is fine).
- The Xcode command line tools, for `codesign`. If they're missing, macOS offers to
  install them the first time a build needs them, or run `xcode-select --install`.

## Build the .dmg

Open Terminal in this folder and run:

```
npm install
npm run dist:mac
```

The disk image appears in `dist/` as `Annotate-Mac.dmg`. It's a universal app,
so the same file runs on Apple silicon and Intel Macs. The first build downloads Electron
for both kinds of Mac (about 200 MB), so it takes a few minutes.

To try the app without building it, run `npm start`.

## Installing it

Open the `.dmg` and drag Annotate into Applications.

The app isn't signed with an Apple Developer ID, so the first time you open it macOS says it
can't check it for malicious software. Close that message, then:

1. Open **System Settings › Privacy & Security**.
2. Scroll down to the note about Annotate and click **Open Anyway**.
3. Confirm with your password or Touch ID.

You only need to do this once. On macOS 14 and earlier, right-clicking Annotate in
Applications and choosing **Open** also works.

## Screen Recording permission

The first time you capture, macOS asks whether Annotate may record the screen. Annotate
shows a short guide too:

1. Open **System Settings › Privacy & Security › Screen & System Audio Recording**
   (called **Screen Recording** on older macOS).
2. Turn on **Annotate**.
3. Click **Reopen Annotate**, because macOS applies the change only after a restart.

Without this permission a capture only shows the desktop picture, not your windows.

## How it works on a Mac

- **Capture:** uses the built-in `screencapture` tool. Region and window captures use the
  usual macOS crosshair and window picker; press Esc to cancel.
- **Shortcut:** ⌘ ⇧ 2 by default (macOS keeps ⌘ ⇧ 3, 4 and 5). Change it in Capture settings.
- **Auto-import:** watches the folder macOS saves screenshots to (the Desktop unless you
  changed it), so ⌘ ⇧ 4 screenshots open in Annotate by themselves.
- **Menu bar:** a black-and-white arrow icon with capture commands, Open Annotate,
  Open at Login and Quit. Closing the window keeps Annotate running there; ⌘Q quits.

## Signing it properly (optional)

To get rid of the "Open Anyway" step, the app needs an Apple Developer ID
(Apple Developer Program, US$99 a year) and notarization. Once you have one:

1. In `package.json`, under `build.mac`, remove `"identity": null`, set `"hardenedRuntime": true`,
   and add `"notarize": true`.
2. Remove the `adhocSign` lines from `build/after-pack.js`.
3. Set `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD` and `APPLE_TEAM_ID` in Terminal before
   `npm run dist:mac`.

## Building for Windows

`npm run dist:win` (or `npm run dist`) builds the Windows installer. See `installer/README.md`.

## Screen recording on a Mac (0.10.0)

Recording uses the same **Screen & System Audio Recording** permission as screenshots, so once
screenshots work, recording does too. The first time you turn on **Microphone**, macOS asks
for microphone access; the app's Info.plist explains why (`NSMicrophoneUsageDescription`).
Recording the Mac's own sound isn't supported yet, so the Computer sound switch only appears
on Windows.
