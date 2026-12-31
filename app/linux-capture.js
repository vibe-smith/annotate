// Annotate by Vibesmith LLC: a screenshot capture and markup tool.
// Copyright (C) 2026 Vibesmith LLC. GPL-3.0-or-later.
//
// Screenshots on Linux. On X11, Annotate takes the picture itself. On Wayland no app may read the
// screen directly, so the desktop's own screenshot service (the XDG portal) takes it and hands it over.
const { desktopCapturer, screen, clipboard, nativeImage } = require('electron');
const { execFile } = require('child_process');
const { fileURLToPath } = require('url');
const fsp = require('fs').promises;

const sleep = ms => new Promise(r => setTimeout(r, ms));
const isWayland = () => process.env.XDG_SESSION_TYPE === 'wayland' || !!process.env.WAYLAND_DISPLAY;

// Run one of the system's own programs, without the library path an AppImage adds for itself.
function run(file, args, timeout) {
  const env = { ...process.env };
  delete env.LD_LIBRARY_PATH;
  return new Promise(resolve => execFile(file, args, { env, timeout }, (err, stdout, stderr) =>
    resolve({ missing: !!err && err.code === 'ENOENT', ok: !err, stdout: String(stdout || ''), stderr: String(stderr || '') })));
}

// The portal answers with a signal to the program that asked, so asking and listening have to be
// one program. Python with GObject comes with the GNOME, Cinnamon and KDE desktops.
const PORTAL = `
import sys
try:
    from gi.repository import Gio, GLib
except ImportError:
    print('NOGI'); sys.exit(0)
bus = Gio.bus_get_sync(Gio.BusType.SESSION, None)
loop = GLib.MainLoop()
out = ['TIMEOUT']
token = 'annotate%d' % GLib.random_int_range(1, 1000000000)
path = '/org/freedesktop/portal/desktop/request/%s/%s' % (bus.get_unique_name()[1:].replace('.', '_'), token)
def answered(c, sender, p, iface, signal, params):
    code, results = params.unpack()
    out[0] = results.get('uri', 'TIMEOUT') if code == 0 else 'TIMEOUT'
    loop.quit()
bus.signal_subscribe('org.freedesktop.portal.Desktop', 'org.freedesktop.portal.Request', 'Response', path, None, Gio.DBusSignalFlags.NONE, answered)
try:
    bus.call_sync('org.freedesktop.portal.Desktop', '/org/freedesktop/portal/desktop', 'org.freedesktop.portal.Screenshot', 'Screenshot',
        GLib.Variant('(sa{sv})', ('', {'handle_token': GLib.Variant('s', token), 'interactive': GLib.Variant('b', sys.argv[1] == '1')})),
        None, Gio.DBusCallFlags.NONE, 30000, None)
except GLib.Error as e:
    print('NOPORTAL'); sys.exit(0)
GLib.timeout_add_seconds(150, loop.quit)
loop.run()
print(out[0])
`;

async function portalShot(mode) {
  // "interactive" opens the desktop's own screenshot tool, where you choose the area or window
  const r = await run('/usr/bin/python3', ['-I', '-c', PORTAL, mode === 'screen' ? '0' : '1'], 180000);
  const line = r.stdout.trim().split('\n').pop();
  if (line === 'TIMEOUT') return null;
  if (/^file:/.test(line)) return nativeImage.createFromBuffer(await fsp.readFile(fileURLToPath(line)));
  throw new Error('This desktop doesn’t let Annotate take screenshots. Take one with Print Screen and paste it here.');
}

// the picture of one display, at its full resolution
async function shootDisplay(display) {
  const all = screen.getAllDisplays();
  const px = r => ({ width: Math.round(r.width * display.scaleFactor), height: Math.round(r.height * display.scaleFactor) });
  let sources = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: px(display.bounds) });
  if (sources.length === 1 && all.length > 1) {   // some X servers give all displays as one picture
    const x = Math.min(...all.map(d => d.bounds.x)), y = Math.min(...all.map(d => d.bounds.y));
    const whole = { width: Math.max(...all.map(d => d.bounds.x + d.bounds.width)) - x, height: Math.max(...all.map(d => d.bounds.y + d.bounds.height)) - y };
    sources = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: px(whole) });
    if (!sources.length) return null;
    return cropTo(sources[0].thumbnail, { ...display.bounds, x: display.bounds.x - x, y: display.bounds.y - y }, whole);
  }
  const src = sources.find(s => s.display_id && String(s.display_id) === String(display.id)) || sources[all.findIndex(d => d.id === display.id)] || sources[0];
  return src ? src.thumbnail : null;
}
// rect and full are in the same units; the image can have more pixels than that
function cropTo(img, rect, full) {
  const s = img.getSize(), kx = s.width / full.width, ky = s.height / full.height;
  const x = Math.max(0, Math.round(rect.x * kx)), y = Math.max(0, Math.round(rect.y * ky));
  return img.crop({ x, y, width: Math.max(1, Math.min(s.width - x, Math.round(rect.width * kx))), height: Math.max(1, Math.min(s.height - y, Math.round(rect.height * ky))) });
}
// the window in front and its size in pixels; xprop and xwininfo are part of nearly every X11 desktop
async function activeWindow() {
  const r = await run('xprop', ['-root', '_NET_ACTIVE_WINDOW'], 5000);
  if (r.missing) throw new Error('Capturing a window needs the xprop program. Use Region instead.');
  const m = r.stdout.match(/0x([0-9a-f]+)/i), id = m ? parseInt(m[1], 16) : 0;
  if (!id) return null;
  const info = (await run('xwininfo', ['-id', String(id)], 5000)).stdout;
  const width = +(info.match(/Width:\s*(\d+)/) || [])[1], height = +(info.match(/Height:\s*(\d+)/) || [])[1];
  return width && height ? { id, size: { width, height } } : null;
}

// Takes a screenshot and writes it to o.out. Answers like the Windows script does:
// 'OK', 'TIMEOUT' (nothing was taken) or 'NOWINDOW'. pickArea is the recorder's area picker.
module.exports = async function capture(o, pickArea) {
  if (o.delay) await sleep(5000);
  let img = null;
  if (isWayland()) img = await portalShot(o.mode);
  else if (o.mode === 'window') {
    const w = await activeWindow();
    const list = w ? await desktopCapturer.getSources({ types: ['window'], thumbnailSize: w.size }) : [];
    const src = list.find(s => Number(s.id.split(':')[1]) === w.id);
    if (!src || src.thumbnail.isEmpty()) return 'NOWINDOW';
    img = src.thumbnail;
  } else if (o.mode === 'region') {
    const pick = await pickArea();
    if (!pick) return 'TIMEOUT';
    await sleep(200);   // let the picker leave the screen
    const display = screen.getAllDisplays().find(d => String(d.id) === pick.displayId) || screen.getPrimaryDisplay();
    img = await shootDisplay(display);
    if (img && pick.rect) img = cropTo(img, pick.rect, display.bounds);
  } else img = await shootDisplay(screen.getDisplayNearestPoint(screen.getCursorScreenPoint()));
  if (!img) return 'TIMEOUT';
  if (img.isEmpty()) throw new Error('The screen came back empty.');
  await fsp.writeFile(o.out, img.toPNG());
  if (o.clip) clipboard.writeImage(img);
  return 'OK';
};
