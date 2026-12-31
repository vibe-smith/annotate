# Changelog

All notable changes to Annotate by Vibesmith LLC.

## 0.11.4 (2026-12-31)

- Every annotation can now be resized from its corners and its sides. Arrows, lines, step numbers, pen strokes and highlighter strokes get the same handles that boxes, text and pictures already had.
- Dragging a corner of an arrow, line or stroke keeps its shape and scales its thickness too. Dragging a side stretches it one way. Hold Shift for the opposite. Step numbers always stay round.
- Arrows and lines still have a handle on each end, now round, to move just that end.
- Very small boxes get side handles too, and handles stay on the image when an annotation reaches past its edge.
- The app now says "by Vibesmith". Vibesmith LLC stays as the publisher and in the copyright lines.

## 0.11.3 (2026-12-31)

- Annotate is now published by Vibesmith LLC. The new name shows in the app, the installers and the website. Your settings and recent screenshots stay as they are.

## 0.11.2 (2026-12-30)

- One-file downloads for each system: an installer for Windows (Annotate-Setup.exe), a disk image for Mac (Annotate-Mac.dmg, for Apple silicon and Intel) and an app file for Linux (Annotate-Linux.AppImage).
- New: Annotate runs on Linux, with region, window and full-screen captures. On Wayland desktops it uses the desktop's own screenshot tool.
- The Windows installer adds Annotate to the Start menu and desktop without administrator access, and running a newer one updates the copy you have.

## 0.11.1 (2026-12-30)

- Brings together two versions of Annotate that had grown apart: v0.8.21 and v0.11.0. Everything from both is here.
- One video editor with both sets of tools: draw on a video and choose when each annotation shows, and drag across the timeline to cut a part out of the middle.
- Recordings can have your webcam in a corner, and the recording bar has microphone and webcam on/off buttons. Alt+Shift+R stops a recording.
- Save frame turns the current video frame into a screenshot, with its annotations still editable. The Export window has Save as, to choose the file name and folder.
- Videos and cuts saved in Recent by v0.8.18 to v0.8.21 open here as before.

## 0.11.0 (2026-12-30)

- Select part of an image with the new Select an area tool (M): drag a rectangle, or switch to Freehand and draw around anything.
- Move, copy, cut, duplicate or delete just the selected part while the rest of the image stays as it is. Drag a moved part’s corners to resize it.
- The gap left behind is filled to match its surroundings, or with white, black or nothing.
- Paste a copied part back into any screenshot, or into another app. Crop to this trims the whole image to your selection, including freehand shapes.

## 0.10.1 (2026-12-03)

- The capture window has Image and Video tabs on its left. Choose Video to record instead of taking a screenshot, with its own switches for microphone, computer sound, countdown and 60 fps.
- Region, Window and Full screen sit in a row above the switches and work for both. For video, Window opens the editor’s Record dialog so you can pick the window.
- Your capture shortcut follows the tab: with Video chosen it starts a recording, and pressing it again stops the recording.

## 0.10.0 (2026-12-01)

- Record your screen as a video: an area you drag out, one window, or a whole screen, with a 3-second countdown and a small bar to pause, stop or discard.
- Record your microphone, and on Windows the computer’s own sound, with the video.
- A video editor with a timeline: play and scrub, trim the start and end, and draw any annotation over the video.
- Each annotation on a video shows for 4 seconds from where you draw it; drag its bar in the timeline, or use Start here, End here and Whole video, to change when it shows.
- Export videos as MP4, WebM or an animated GIF, at full size or smaller, with or without sound. Copy grabs the current frame as an image.
- Open MP4 and WebM files with Open, or drop them on the window. Videos are kept in Recent with your markup.

## 0.9.0 (2026-12-01)

- Annotate for Mac: a universal app for Apple silicon and Intel Macs, as a .dmg.
- Capture a region, a window or the whole screen with the built-in macOS screenshot tool. The default shortcut is ⌘ ⇧ 2.
- A black-and-white menu bar icon with capture commands and Open at Login.
- A guide to turning on Screen Recording permission the first time you capture.
- Standard Mac menus, so ⌘C, ⌘V and ⌘A work in text boxes, ⌘W closes the window and ⌘Q quits.

## 0.8.21 (2026-12-30)

- Right-click a picture in Recent for Open, Save, Save as, Show in folder, Copy image, Duplicate and Remove — without opening it first.
- New Settings window (gear button, top right): turn on “Save every new screenshot to a folder” and choose the folder. Off by default.
- Saved screenshots are named by date and time, and the file is kept up to date as you mark it up (can be turned off).

## 0.8.20 (2026-12-29)

- Side handles: rectangles, ellipses, blur, spotlights, magnifiers and pasted pictures now have a handle in the middle of each side, not just the corners.
- Dragging a side moves only that side, stretching the shape one way while the opposite side stays put. On a pasted picture, hold Shift to keep its shape.
- Very small shapes show corner handles only, so the handles don’t crowd each other.

## 0.8.19 (2026-12-29)

- Save as (Ctrl+Shift+S, or the arrow next to Save): choose the file name, folder and format. In the Windows app this is the standard Windows Save As box; in Chrome and Edge, the browser’s.
- Screenshots save as PNG, JPEG, WebP, BMP or PDF; JPEG and WebP have a quality setting. Videos save as MP4, WebM or animated GIF.
- After a Save as, Ctrl+S saves straight back to that same file in the same format, and the Save button shows which file. In the Windows app this is remembered after restarting.
- The Save menu also has Show in folder for the file you last saved.

## 0.8.18 (2026-12-26)

- Record video: the Record button (or Record video in the capture panel and tray menu) records your whole screen, a window, or an area you select.
- Recordings can include your microphone, computer sound and your webcam in a corner, with an optional 3-second countdown.
- A floating recording toolbar with a timer, pause, mic and webcam on/off, stop and discard. In the Windows app it stays on top and is left out of the recording; Alt+Shift+R also stops.
- Video editor, like Snagit's: play the video above a timeline, drag across it to select a part and Cut it, or use Trim start and Trim end. Ctrl+Z undoes a cut.
- Save videos as MP4 or WebM, or as an animated GIF in your choice of size and frame rate. Save frame turns the current frame into a screenshot to mark up.
- Videos appear in the Recent tray with a play badge and their length, and you can open or drop in existing video files.

## 0.8.17 (2026-12-25)

- Copy area: with Crop open, click Copy area (or Ctrl+C) to copy just that part of the screenshot, markup included.
- Paste a copied area onto another screenshot with Ctrl+V; it lands as a picture you can move, resize (keeping its shape, Shift to stretch), give a border and shadow.
- Ctrl+Shift+V pastes any picture from the clipboard on top of the current screenshot instead of opening it as a new one.
- Copied areas also go to the system clipboard, so they paste into email, Word or Teams.

## 0.8.16 (2026-12-01)

- Crops can be adjusted after you apply them: choose Crop again and the whole original image comes back with your crop as a box to move or resize.
- The crop box has handles on every corner and edge, and a Whole image button to undo the crop entirely.
- Auto trim works the same way, so a trim can be widened again with the Crop tool.
- A crop becomes permanent once you resize, rotate or flip the image or add an effect.

## 0.8.15 (2026-12-01)

- Two new themes: Dim, a softer, lighter dark mode, and Sky, a light blue theme with gradients.
- The theme button now opens a small menu showing all five themes (Match system, Light, Sky, Dim and Dark) with a color preview of each.

## 0.8.14 (2026-12-01)

- The pointer turns into an open hand over anything you can move, and a closed hand while you drag it.
- The same goes for the green rotate handle, the yellow callout-tail diamonds, arrow ends and the crop box; resize handles keep their arrows.

## 0.8.13 (2026-12-01)

- Added a changelog: “What’s new” in the About box (click the version tag), and CHANGELOG.md with the source.
- After an update, Annotate shows a one-time note with a link to what’s new.
- The Windows installer is now built only on request, so regular updates come out faster.

## 0.8.12 (2026-12-01)

- New Image menu: resize image, resize canvas, auto trim, flip horizontal or vertical, rotate left, right or 180°. Annotations move and turn with the image.
- New Effects menu: border, shadow, edges (torn paper or fade), capture info, filters (black and white, sepia, invert, blur, sharpen), color adjustment, color replacement and watermark.
- New Spotlight tool: darkens everything except the area you drag over, with optional blur outside it.
- New Magnify tool: a round lens that enlarges a detail in place, 2× to 6×.
- Effect dialogs preview live on the image; Cancel puts it back, and Ctrl+Z undoes an applied effect.

## 0.8.11 (2026-12-01)

- Windows installer with Start menu and desktop shortcuts, no administrator access needed, and an uninstaller in Settings › Apps.
- Annotate.exe now has its own icon and name in Explorer and Task Manager instead of “Electron”.
- The installer closes a running Annotate cleanly before updating; screenshots and settings are kept.

## 0.8.10

- The font size box opens a full list of sizes from 8 to 200; typing any size still works.
- Text box and callout handles follow the box while you type.

## 0.8.9

- Dark mode: a theme button in the top bar switches between Match system, Light and Dark, and remembers your choice.
- Dark color swatches and preset previews stay visible on the dark panel.

## 0.8.8

- Annotate is now free software under the GNU General Public License, version 3 or later.
- About box (click the version tag) with copyright and license details.

## 0.8.7

- Clicking an existing annotation picks it up to move, resize or rotate instead of starting a new one.
- Empty callouts are kept instead of disappearing; handles stay visible while you type.

## 0.8.6

- The font toolbar sits off the text box’s top-right corner, clear of the text and the rotate handle.
- Slimmer font toolbar, with alignment in two small dropdowns.

## 0.8.5

- Copy, cut, paste and duplicate annotations (Ctrl+C, X, V, D), bring forward or send back (Ctrl+] and Ctrl+[).
- Ctrl+O opens an image, Ctrl+N takes a capture, Ctrl+1 zooms to actual size, and ? shows every shortcut.
- Ctrl+Z and Ctrl+Y keep working after you use a dropdown or slider.

## 0.8.4

- Callouts work like Snagit’s: drag to draw the box or click for a standard size, with the tail placed automatically.
- New callout look: warm yellow, white Trebuchet MS text, nearly square corners; new callouts stay on the image.

## 0.8.3

- Callout tails have yellow diamond handles at the tip and where they meet the box, to aim and widen them.

## 0.8.2

- Rotate text boxes and callouts with the green handle (Shift for 15° steps), plus a Straighten button.

## 0.8.1

- First numbered version. Everything up to here: arrows, lines, shapes, highlighter, pen, text, callouts, step numbers, blur and crop; presets and per-tool settings that are remembered; arrow options and adjustable shadows; resizable, wrapping text boxes with a font toolbar; the Recent tray; auto-import, the capture panel, a custom capture shortcut and tray icon in the Windows app.
