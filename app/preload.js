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

// Exposes the same window.claude.use('desktop') API the editor uses inside Claude,
// backed by Electron, so one index.html runs in both places.
const { contextBridge, ipcRenderer } = require('electron');
const call = (name, ...args) => ipcRenderer.invoke(name, ...args).catch(err => {
  // turn "Error invoking remote method 'x': Error: ENOENT: ..." back into "ENOENT: ..."
  throw new Error(String(err && err.message || err).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''));
});

const shortcutHandlers = new Map();
ipcRenderer.on('shortcut', (_e, acc) => { const fn = shortcutHandlers.get(acc); if (fn) fn(); });
let trayHandlers = new Map();
let recCmdHandler = null;
ipcRenderer.on('rec-cmd', (_e, cmd) => { if (recCmdHandler) recCmdHandler(cmd); });
ipcRenderer.on('tray-click', (_e, id) => { const fn = trayHandlers.get(id); if (fn) fn({}); });

const granted = { 'full-access': 'granted', shortcuts: 'granted', notifications: 'granted', overlay: 'granted', 'menu-bar': 'granted' };
let osInfo = null;
const info = async () => osInfo || (osInfo = await call('os:info'));

const desktop = {
  install: { state: async () => 'installed', request: async () => 'installed' },
  permissions: {
    state: async name => name ? (granted[name] || 'unavailable') : { ...granted },
    request: async () => ({ ...granted }),
    manage: async () => {},
  },
  window: {
    show: () => call('win:show'),
    hide: () => call('win:hide'),
    getBounds: () => call('win:getBounds'),
    setBounds: b => call('win:setBounds', b),
    place: p => call('win:place', p),
    setOptions: async o => ({ applied: 'now', reloading: false, options: o }),
    setRecording: on => call('win:recording', !!on),
    getOptions: async () => ({ options: {}, applied: {} }),
  },
  app: { dock: { setIcon: url => call('win:setIcon', url), setBadge: async () => false } },
  os: {
    platform: async () => (await info()).platform,
    arch: async () => (await info()).arch,
    homedir: async () => (await info()).homedir,
    tmpdir: async () => (await info()).tmpdir,
    info: info,
  },
  fs: {
    exists: p => call('fs:exists', p),
    mkdir: (p, o) => call('fs:mkdir', p, o),
    readdir: p => call('fs:readdir', p),
    stat: p => call('fs:stat', p),
    lstat: p => call('fs:stat', p),
    readFile: (p, enc) => call('fs:readFile', p, enc),
    writeFile: (p, d, enc) => call('fs:writeFile', p, d, enc),
    rm: (p, o) => call('fs:rm', p, o),
  },
  childProcess: { exec: (cmd, opts) => call('exec', cmd, opts || {}) },
  shell: {
    showItemInFolder: p => call('shell:showItemInFolder', p),
    openPath: p => call('shell:openPath', p),
    trashItem: p => call('shell:trashItem', p),
  },
  globalShortcut: {
    register: async (acc, fn) => { const ok = await call('shortcut:register', acc); if (ok) shortcutHandlers.set(acc, fn); return ok; },
    unregister: async acc => { shortcutHandlers.delete(acc); return call('shortcut:unregister', acc); },
    unregisterAll: async () => { shortcutHandlers.clear(); return call('shortcut:unregisterAll'); },
  },
  tray: {
    set: async opts => {
      trayHandlers = new Map();
      const menu = (opts.menu || []).map((it, i) => {
        if (it.type === 'separator') return { type: 'separator' };
        if (it.click) trayHandlers.set(i, it.click);
        return { id: i, label: it.label, enabled: it.enabled };
      });
      return call('tray:set', { toolTip: opts.toolTip, menu });
    },
    remove: async () => {},
  },
  notification: { show: async () => {} },
  // Annotate app only: macOS Screen Recording permission
  screenAccess: {
    state: () => call('screen:access'),
    request: () => call('screen:request'),
    openSettings: () => call('screen:openSettings'),
    relaunch: () => call('app:relaunch'),
  },
  // Annotate app only: screenshots on Linux (see linux-capture.js)
  linuxShot: o => call('shot:linux', o),
  // Annotate app only: screen recording (see main.js)
  recorder: {
    sources: thumbs => call('rec:sources', !!thumbs),
    displays: () => call('rec:displays'),
    prepare: (id, audio) => call('rec:prepare', id, !!audio),
    micAccess: () => call('rec:mic'),
    camAccess: () => call('rec:cam'),
    pickArea: opts => call('rec:pickArea', opts || null),
    frame: r => call('rec:frame', r || null),
    bar: s => call('rec:bar', s || null),
    onCommand: fn => { recCmdHandler = typeof fn === 'function' ? fn : null; },
  },
};
const downloads = { save: async ({ filename, data }) => {
  const bytes = data instanceof Blob ? new Uint8Array(await data.arrayBuffer()) : typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data.buffer ? data.buffer : data);
  return call('save:file', filename, bytes);
} };

contextBridge.exposeInMainWorld('ANNOTATE_DESKTOP', true);
contextBridge.exposeInMainWorld('annotateUpdate', { check: () => ipcRenderer.invoke('update:check') });
contextBridge.exposeInMainWorld('annotateSave', { pick: (name, filters, dir, folder) => call('save:pick', name, filters, dir, folder), pickFolder: start => call('dialog:folder', start) });
contextBridge.exposeInMainWorld('claude', { use: async name => name === 'desktop' ? desktop : name === 'downloads' ? downloads : null });
