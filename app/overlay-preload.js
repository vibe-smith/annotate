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

// The small windows around a screen recording (overlay.html) talk to main.js through this.
const { contextBridge, ipcRenderer } = require('electron');
let stateFn = null, lastState = null;
ipcRenderer.on('ov:state', (_e, s) => { lastState = s; if (stateFn) stateFn(s); });
contextBridge.exposeInMainWorld('ov', {
  pick: rect => ipcRenderer.send('ov:pick', rect),
  cancel: () => ipcRenderer.send('ov:cancel'),
  cmd: c => ipcRenderer.send('ov:cmd', String(c)),
  onState: fn => { stateFn = fn; if (lastState) fn(lastState); },
});
