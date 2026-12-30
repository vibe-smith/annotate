// Annotate by Billy Kilbey: a screenshot capture and markup tool.
// Copyright (C) 2026 Billy Kilbey
//
// This program is free software: you can redistribute it and/or modify it under the terms of
// the GNU General Public License as published by the Free Software Foundation, either version 3
// of the License, or (at your option) any later version.
//
// This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY;
// without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
// See the GNU General Public License for more details: <https://www.gnu.org/licenses/>.

// Annotate by Billy Kilbey: desktop shell.
// Gives the editor (index.html) the same desktop features it uses inside Claude:
// files, the screenshot tool, a global shortcut, a tray icon and window control.
const { app, BrowserWindow, ipcMain, globalShortcut, Tray, Menu, nativeImage, shell, dialog, desktopCapturer, session } = require('electron');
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
const startHidden = process.argv.includes('--hidden');
const iconPath = path.join(__dirname, 'icon.png');
const expand = p => (typeof p === 'string' && p.startsWith('~')) ? path.join(os.homedir(), p.slice(1)) : p;

function showWindow() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 420, minHeight: 230,
    title: `Annotate by Billy Kilbey v${app.getVersion()}`, icon: iconPath, show: !startHidden,
    autoHideMenuBar: true, backgroundColor: '#FAFBFC',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: false },
  });
  Menu.setApplicationMenu(null);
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
    { label: 'Start with Windows', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin,
      click: m => app.setLoginItemSettings({ openAtLogin: m.checked, args: ['--hidden'] }) },
    { type: 'separator' },
    { label: 'Quit Annotate', click: () => { quitting = true; app.quit(); } },
  );
  return Menu.buildFromTemplate(items);
}
function createTray() {
  tray = new Tray(nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 }));
  tray.setToolTip(`Annotate by Billy Kilbey v${app.getVersion()}`);
  tray.setContextMenu(buildTrayMenu());
  tray.on('click', showWindow);
}

// "Annotate.exe --quit" closes a running Annotate cleanly (the installer uses this before updating)
if (process.argv.includes('--quit')) { quitting = true; app.quit(); }
app.on('second-instance', (_e, argv) => {
  if (argv.includes('--quit')) { quitting = true; app.quit(); return; }
  showWindow();
});
app.on('before-quit', () => { quitting = true; });
app.on('will-quit', () => globalShortcut.unregisterAll());
app.whenReady().then(() => {
  if (quitting) return;
  // video recording: hand the page the screen or window picked in Annotate's own picker
  session.defaultSession.setDisplayMediaRequestHandler(async (_req, callback) => {
    try {
      const sources = await desktopCapturer.getSources({ types: ['screen', 'window'] });
      const src = sources.find(s => s.id === chosenSource) || sources.find(s => s.id.startsWith('screen:')) || sources[0];
      chosenSource = null;
      if (!src) return callback({});
      callback(wantLoopback && process.platform === 'win32' ? { video: src, audio: 'loopback' } : { video: src });
    } catch (e) { callback({}); }
  });
  createWindow(); createTray();
});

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
// screens and windows to record, with small previews
let chosenSource = null, wantLoopback = false;
handle('video:sources', async () => {
  const sources = await desktopCapturer.getSources({ types: ['screen', 'window'], thumbnailSize: { width: 320, height: 180 } });
  return sources.filter(s => !(s.name || '').startsWith('Annotate by Billy Kilbey')).map(s => ({ id: s.id, name: s.name, screen: s.id.startsWith('screen:'), thumb: s.thumbnail.toDataURL() }));
});
handle('video:choose', (id, audio) => { chosenSource = id || null; wantLoopback = !!audio; });
// while recording: a small bar that stays on top and is left out of the recording
handle('win:recording', on => {
  if (!win) return;
  win.setContentProtection(!!on);
  win.setAlwaysOnTop(!!on, 'screen-saver');
  win.setMinimumSize(on ? 300 : 420, on ? 56 : 230);
  if (on) win.show();
});
handle('win:setIcon', dataUrl => { try { win.setIcon(nativeImage.createFromDataURL(dataUrl)); } catch (e) {} return { written: false }; });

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

// Save As: the standard Windows box; returns the chosen path (the page then writes the file)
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
handle('save:pick', async (name, filters, dir, folder) => {
  const start = dir && fs.existsSync(dir) ? dir : app.getPath(folder === 'videos' ? 'videos' : 'pictures');
  const r = await dialog.showSaveDialog(win, { title: 'Save as', defaultPath: path.join(start, name), filters: filters && filters.length ? filters : undefined });
  return r.canceled || !r.filePath ? null : r.filePath;
});
handle('save:file', async (filename, data) => {
  const ext = (path.extname(filename).slice(1) || 'png').toLowerCase();
  const kinds = { png: 'PNG image', gif: 'GIF animation', mp4: 'MP4 video', webm: 'WebM video' };
  const folder = ext === 'png' ? 'pictures' : 'videos';
  const r = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath(folder), filename), filters: [{ name: kinds[ext] || ext.toUpperCase(), extensions: [ext] }] });
  if (r.canceled || !r.filePath) { const e = new Error('declined'); e.code = 'declined'; throw e; }
  await fsp.writeFile(r.filePath, Buffer.from(data));
  return { status: 'saved' };
});
