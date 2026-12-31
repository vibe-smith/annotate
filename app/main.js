// Annotate by Vibesmith LLC: a screenshot capture and markup tool.
// Copyright (C) 2026 Vibesmith LLC
//
// This program is free software: you can redistribute it and/or modify it under the terms of
// the GNU General Public License as published by the Free Software Foundation, either version 3
// of the License, or (at your option) any later version.
//
// This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY;
// without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
// See the GNU General Public License for more details: <https://www.gnu.org/licenses/>.

// Annotate by Vibesmith LLC: desktop shell.
// Gives the editor (index.html) the same desktop features it uses inside Claude:
// files, the screenshot tool, a global shortcut, a tray icon and window control.
const { app, BrowserWindow, ipcMain, globalShortcut, Tray, Menu, nativeImage, shell, dialog, systemPreferences, desktopCapturer, screen, session } = require('electron');
const path = require('path');
const os = require('os');
const fs = require('fs');
const fsp = fs.promises;
const { exec } = require('child_process');

app.setAppUserModelId('com.billykilbey.annotate');

let win = null, tray = null, quitting = false, trayHintShown = false;
// only one Annotate at a time: a second copy hands over to the first and closes
if (!app.requestSingleInstanceLock()) { quitting = true; app.quit(); }
let pageTrayItems = [];
const isMac = process.platform === 'darwin', isLinux = process.platform === 'linux';
// opened at login: Windows passes --hidden; macOS says so through the login item settings
const startHidden = process.argv.includes('--hidden') ||
  (isMac && (() => { try { return app.getLoginItemSettings().wasOpenedAtLogin; } catch (e) { return false; } })());
const iconPath = path.join(__dirname, 'icon.png');
// macOS menu bar icons are black "template" images that the system recolors for light and dark menu bars
const trayIconPath = isMac ? path.join(__dirname, 'trayTemplate.png') : iconPath;
const expand = p => (typeof p === 'string' && p.startsWith('~')) ? path.join(os.homedir(), p.slice(1)) : p;

function showWindow() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 420, minHeight: 230,
    title: `Annotate by Vibesmith LLC v${app.getVersion()}`, icon: iconPath, show: !startHidden,
    autoHideMenuBar: true, backgroundColor: '#FAFBFC',
    // backgroundThrottling off: a screen recording keeps running while the window is hidden
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: false },
  });
  // Windows: no menu bar. macOS always has one, and its Edit menu is what makes ⌘C, ⌘V and ⌘A
  // work in text boxes; the editor handles its own shortcuts first and these only catch the rest.
  Menu.setApplicationMenu(isMac ? Menu.buildFromTemplate([
    { role: 'appMenu' },
    { label: 'Edit', submenu: [
      { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
      { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' },
    ] },
    { role: 'windowMenu' },
  ]) : null);
  win.on('page-title-updated', e => e.preventDefault());   // keep the version in the title bar
  win.loadFile(path.join(__dirname, 'index.html'));
  // links open in the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  // closing keeps Annotate running in the tray so the shortcut and auto-import keep working
  win.on('close', e => {
    if (quitting) return;
    e.preventDefault(); win.hide();
    if (tray && !trayHintShown && process.platform === 'win32') {
      trayHintShown = true;
      tray.displayBalloon({ title: 'Annotate is still running', content: 'Your capture shortcut still works. Right-click the tray icon to quit.', iconType: 'info' });
    }
  });
}

function buildTrayMenu() {
  const items = pageTrayItems.map(it => it.type === 'separator' ? { type: 'separator' } :
    { label: it.label, enabled: it.enabled !== false, click: () => win && win.webContents.send('tray-click', it.id) });
  if (items.length) items.push({ type: 'separator' });
  items.push(
    { label: 'Open Annotate', click: showWindow },
    ...(isLinux ? [] : [{ label: isMac ? 'Open at Login' : 'Start with Windows', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin,
      click: m => app.setLoginItemSettings(isMac ? { openAtLogin: m.checked, openAsHidden: true } : { openAtLogin: m.checked, args: ['--hidden'] }) }]),
    { type: 'separator' },
    { label: 'Quit Annotate', click: () => { quitting = true; app.quit(); } },
  );
  return Menu.buildFromTemplate(items);
}
function createTray() {
  let img = nativeImage.createFromPath(trayIconPath);   // on macOS this also picks up trayTemplate@2x.png
  if (isMac) img.setTemplateImage(true); else img = img.resize({ width: 16, height: 16 });
  tray = new Tray(img);
  tray.setToolTip(`Annotate by Vibesmith LLC v${app.getVersion()}`);
  tray.setContextMenu(buildTrayMenu());
  // on macOS a click opens the menu, as menu bar icons do; on Windows it opens the window
  if (!isMac) tray.on('click', showWindow);
}

// "Annotate.exe --quit" closes a running Annotate cleanly (the installer uses this before updating)
if (process.argv.includes('--quit')) { quitting = true; app.quit(); }
app.on('second-instance', (_e, argv) => {
  if (argv.includes('--quit')) { quitting = true; app.quit(); return; }
  showWindow();
});
app.on('before-quit', () => { quitting = true; });
// macOS: clicking the Dock icon brings the hidden window back
app.on('activate', () => showWindow());
app.on('will-quit', () => globalShortcut.unregisterAll());
app.whenReady().then(() => { if (quitting) return; setupScreenRecording(); createWindow(); createTray(); });

// ---------- bridge for preload.js ----------
const handle = (name, fn) => ipcMain.handle(name, async (_e, ...args) => fn(...args));

handle('os:info', () => ({ platform: process.platform, arch: process.arch, homedir: os.homedir(), tmpdir: os.tmpdir() }));

handle('win:show', () => showWindow());
handle('win:hide', () => { if (win) win.hide(); });
handle('win:getBounds', () => win.getBounds());
handle('win:setBounds', b => { win.setBounds(b); });
handle('win:place', p => {
  const w = p.width || win.getBounds().width, h = p.height || win.getBounds().height;
  win.setSize(Math.round(w), Math.round(h));
  if (p.anchor === 'center') win.center();
  const [cw, ch] = win.getSize(); return { width: cw, height: ch };
});
// macOS keeps the app's own Dock icon; Windows and Linux take the editor's drawn logo for the window
handle('win:setIcon', dataUrl => { if (!isMac) { try { win.setIcon(nativeImage.createFromDataURL(dataUrl)); } catch (e) {} } return { written: false }; });

// macOS Screen Recording permission. Without it, screencapture only gets the desktop picture.
// 'granted', 'denied', 'restricted', 'not-determined' or 'unknown'; always 'granted' elsewhere.
handle('screen:access', () => {
  if (!isMac) return 'granted';
  try { return systemPreferences.getMediaAccessStatus('screen'); } catch (e) { return 'unknown'; }
});
// asking for a screen source is what makes macOS show its prompt and list Annotate in
// System Settings › Privacy & Security › Screen Recording
handle('screen:request', async () => {
  if (!isMac) return 'granted';
  try { await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 1, height: 1 } }); } catch (e) {}
  try { return systemPreferences.getMediaAccessStatus('screen'); } catch (e) { return 'unknown'; }
});
handle('screen:openSettings', () => isMac && shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture'));
handle('app:relaunch', () => { quitting = true; app.relaunch(); app.exit(0); });

handle('shortcut:register', acc => {
  try {
    if (globalShortcut.isRegistered(acc)) return true;
    return globalShortcut.register(acc, () => win && win.webContents.send('shortcut', acc));
  } catch (e) { return false; }
});
handle('shortcut:unregister', acc => { try { globalShortcut.unregister(acc); } catch (e) {} });
handle('shortcut:unregisterAll', () => globalShortcut.unregisterAll());

handle('exec', (command, opts = {}) => new Promise(resolve => {
  exec(command, { cwd: expand(opts.cwd), timeout: opts.timeout || 0, windowsHide: true, maxBuffer: 16 * 1024 * 1024 }, (err, stdout, stderr) => {
    resolve({ stdout: String(stdout || ''), stderr: String(stderr || (err && !stdout ? err.message : '')), code: err ? (typeof err.code === 'number' ? err.code : 1) : 0, signal: err && err.signal || null, truncated: false });
  });
}));

handle('fs:exists', p => fs.existsSync(expand(p)));
handle('fs:mkdir', (p, o) => fsp.mkdir(expand(p), o).then(() => {}));
handle('fs:readdir', async p => (await fsp.readdir(expand(p), { withFileTypes: true }))
  .map(d => ({ name: d.name, isFile: d.isFile(), isDirectory: d.isDirectory(), isSymbolicLink: d.isSymbolicLink() })));
handle('fs:stat', async p => { const s = await fsp.stat(expand(p)); return { size: s.size, mode: s.mode, mtimeMs: s.mtimeMs, ctimeMs: s.ctimeMs, birthtimeMs: s.birthtimeMs, isFile: s.isFile(), isDirectory: s.isDirectory(), isSymbolicLink: s.isSymbolicLink() }; });
handle('fs:readFile', (p, enc) => enc ? fsp.readFile(expand(p), enc) : fsp.readFile(expand(p)).then(b => new Uint8Array(b)));
handle('fs:writeFile', (p, data, enc) => fsp.writeFile(expand(p), typeof data === 'string' ? data : Buffer.from(data), enc));
handle('fs:rm', (p, o) => fsp.rm(expand(p), { force: true, ...(o || {}) }));

handle('shell:showItemInFolder', p => shell.showItemInFolder(expand(p)));
handle('shell:openPath', p => shell.openPath(expand(p)).then(() => {}));
handle('shell:trashItem', p => shell.trashItem(expand(p)));

handle('tray:set', opts => {
  pageTrayItems = (opts && opts.menu) || [];
  if (!tray) createTray();
  if (opts && opts.toolTip) tray.setToolTip('Annotate: ' + opts.toolTip);
  tray.setContextMenu(buildTrayMenu());
  return true;
});

// Updates: read the latest version from the website (vibe-smith.github.io/annotate/version.json)
const UPDATE_URL = process.env.ANNOTATE_UPDATE_URL || 'https://vibe-smith.github.io/annotate/version.json';
handle('update:check', async () => {
  const { net } = require('electron');
  const r = await net.fetch(UPDATE_URL + '?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error('The update site answered ' + r.status);
  return await r.json();
});
// Settings: choose the folder new screenshots are saved to
handle('dialog:folder', async (start) => {
  const r = await dialog.showOpenDialog(win, { title: 'Choose a folder for your screenshots', defaultPath: start && fs.existsSync(start) ? start : app.getPath('pictures'), properties: ['openDirectory', 'createDirectory', 'promptToCreate'] });
  return r.canceled || !r.filePaths || !r.filePaths[0] ? null : r.filePaths[0];
});
// Save As: the system's own box; returns the chosen path (the page then writes the file)
handle('save:pick', async (name, filters, dir, folder) => {
  const start = dir && fs.existsSync(dir) ? dir : app.getPath(folder === 'videos' || folder === 'movies' ? 'videos' : 'pictures');
  const r = await dialog.showSaveDialog(win, { title: 'Save as', defaultPath: path.join(start, name), filters: filters && filters.length ? filters : undefined });
  return r.canceled || !r.filePath ? null : r.filePath;
});
const SAVE_TYPES = { png: ['PNG image', 'pictures'], jpg: ['JPEG image', 'pictures'], webp: ['WebP image', 'pictures'], bmp: ['Bitmap image', 'pictures'], pdf: ['PDF document', 'documents'], gif: ['GIF animation', 'pictures'], mp4: ['MP4 video', 'videos'], webm: ['WebM video', 'videos'] };
handle('save:file', async (filename, data) => {
  const ext = (String(filename).match(/\.([a-z0-9]+)$/i) || [, 'png'])[1].toLowerCase();
  const [label, folder] = SAVE_TYPES[ext] || SAVE_TYPES.png;
  let dir; try { dir = app.getPath(folder); } catch (e) { dir = app.getPath('pictures'); }
  const r = await dialog.showSaveDialog(win, { defaultPath: path.join(dir, filename), filters: [{ name: label, extensions: [ext] }] });
  if (r.canceled || !r.filePath) { const e = new Error('declined'); e.code = 'declined'; throw e; }
  await fsp.writeFile(r.filePath, Buffer.from(data));
  return { status: 'saved' };
});

// ---------- screen recording ----------
// The editor records with the browser's own MediaRecorder. Main picks what gets recorded
// (getDisplayMedia asks here) and shows the small windows around a recording: the area
// picker, the dashed frame around the area and the floating control bar. Those windows are
// left out of the recording itself (content protection).
let pendingSource = null, pendingAudio = false;
let picker = null, frameWin = null, barWin = null, barState = null;
const overlayPrefs = { preload: path.join(__dirname, 'overlay-preload.js'), contextIsolation: true, nodeIntegration: false, backgroundThrottling: false };

function setupScreenRecording() {
  session.defaultSession.setDisplayMediaRequestHandler((_req, cb) => {
    const src = pendingSource; pendingSource = null;
    if (!src) { cb({}); return; }
    // system sound ("loopback") is only offered on Windows
    cb(pendingAudio && process.platform === 'win32' ? { video: src, audio: 'loopback' } : { video: src });
  });
}
const ownSourceIds = () => new Set(BrowserWindow.getAllWindows().map(w => { try { return w.getMediaSourceId(); } catch (e) { return ''; } }));
handle('rec:sources', async thumbs => {
  const size = thumbs ? { width: 320, height: 200 } : { width: 0, height: 0 };
  const own = ownSourceIds();
  const list = await desktopCapturer.getSources({ types: ['screen', 'window'], thumbnailSize: size });
  return list.filter(s => !own.has(s.id) && s.name !== '').map(s => ({
    id: s.id, name: s.name, displayId: String(s.display_id || ''), kind: s.id.startsWith('screen') ? 'screen' : 'window',
    thumb: thumbs && s.thumbnail && !s.thumbnail.isEmpty() ? s.thumbnail.toDataURL() : '',
  }));
});
handle('rec:displays', () => {
  const primary = screen.getPrimaryDisplay().id;
  return screen.getAllDisplays().map(d => ({ id: String(d.id), bounds: d.bounds, scaleFactor: d.scaleFactor, primary: d.id === primary }));
});
// say which source the next getDisplayMedia call records
handle('rec:prepare', async (id, audio) => {
  const list = await desktopCapturer.getSources({ types: ['screen', 'window'], thumbnailSize: { width: 0, height: 0 } });
  pendingSource = list.find(s => s.id === id) || null; pendingAudio = !!audio;
  return !!pendingSource;
});
const mediaAccess = async kind => {
  if (!isMac) return true;
  try { return systemPreferences.getMediaAccessStatus(kind) === 'granted' || await systemPreferences.askForMediaAccess(kind); } catch (e) { return false; }
};
handle('rec:mic', () => mediaAccess('microphone'));
handle('rec:cam', () => mediaAccess('camera'));

function overlayWindow(bounds, opts) {
  const w = new BrowserWindow({
    x: Math.round(bounds.x), y: Math.round(bounds.y), width: Math.round(bounds.width), height: Math.round(bounds.height),
    frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false, resizable: false, movable: false,
    minimizable: false, maximizable: false, fullscreenable: false, skipTaskbar: true, alwaysOnTop: true,
    enableLargerThanScreen: true, show: false, focusable: opts.focusable !== false, webPreferences: overlayPrefs,
  });
  w.setAlwaysOnTop(true, 'screen-saver');
  if (isMac) w.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  if (opts.protect) w.setContentProtection(true);
  if (opts.clickThrough) w.setIgnoreMouseEvents(true);
  w.loadFile(path.join(__dirname, 'overlay.html'), { query: opts.query });
  return w;
}

// Area picker: a see-through window over every display; drag on any of them.
function closePicker(result) {
  if (!picker) return;
  const p = picker; picker = null;
  p.wins.forEach(w => { if (!w.isDestroyed()) w.destroy(); });
  p.resolve(result);
}
const pickArea = opts => new Promise(resolve => {
  closePicker(null);
  const displays = screen.getAllDisplays();
  const cursor = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  picker = { resolve, wins: [], displays };
  for (const d of displays) {
    const w = overlayWindow(d.bounds, { query: { mode: 'pick', scale: String(d.scaleFactor), whole: opts && opts.whole ? '1' : '', shot: opts && opts.shot ? '1' : '' } });
    w.once('ready-to-show', () => {
      w.setBounds(d.bounds); w.show();
      if (d.id === cursor.id) w.focus();
    });
    picker.wins.push(w);
  }
});
handle('rec:pickArea', pickArea);
// Linux screenshots (Windows and macOS use the system's own tools, started by the editor)
handle('shot:linux', o => require('./linux-capture')(o, () => pickArea({ shot: true })));
ipcMain.on('ov:pick', (e, rect) => {
  if (!picker) return;
  const i = picker.wins.findIndex(w => !w.isDestroyed() && w.webContents === e.sender);
  if (i < 0) return;
  const d = picker.displays[i];
  closePicker({ displayId: String(d.id), bounds: d.bounds, scaleFactor: d.scaleFactor, rect });
});
ipcMain.on('ov:cancel', () => closePicker(null));

// the dashed frame around the area being recorded; clicks go through it
handle('rec:frame', r => {
  if (frameWin && !frameWin.isDestroyed()) frameWin.destroy();
  frameWin = null;
  if (!r) return;
  const pad = 4;
  frameWin = overlayWindow({ x: r.x - pad, y: r.y - pad, width: r.width + pad * 2, height: r.height + pad * 2 },
    { query: { mode: 'frame' }, protect: true, clickThrough: true, focusable: false });
  frameWin.once('ready-to-show', () => frameWin && frameWin.showInactive());
});

// the floating bar with the timer, pause and stop
handle('rec:bar', s => {
  if (!s) { if (barWin && !barWin.isDestroyed()) barWin.destroy(); barWin = null; barState = null; return; }
  barState = s;
  if (!barWin || barWin.isDestroyed()) {
    const W = 300 + (s.mic != null ? 40 : 0) + (s.cam != null ? 40 : 0), H = 52;
    const d = (s.displayId && screen.getAllDisplays().find(x => String(x.id) === String(s.displayId))) || screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
    const wa = d.workArea;
    let x = wa.x + (wa.width - W) / 2, y = wa.y + 14;
    const a = s.area;   // under the area if there's room, else above it, else at the top of the screen
    if (a) {
      if (a.y + a.height + 12 + H <= wa.y + wa.height) y = a.y + a.height + 12;
      else if (a.y - 12 - H >= wa.y) y = a.y - 12 - H;
      x = Math.min(Math.max(a.x + (a.width - W) / 2, wa.x + 8), wa.x + wa.width - W - 8);
    }
    barWin = overlayWindow({ x, y, width: W, height: H }, { query: { mode: 'bar', mac: isMac ? '1' : '' }, protect: true });
    barWin.setMovable(true);
    barWin.webContents.on('did-finish-load', () => barWin && !barWin.isDestroyed() && barWin.webContents.send('ov:state', barState));
    barWin.once('ready-to-show', () => barWin && barWin.showInactive());
  } else barWin.webContents.send('ov:state', s);
});
ipcMain.on('ov:cmd', (_e, cmd) => { if (win) win.webContents.send('rec-cmd', cmd); });
