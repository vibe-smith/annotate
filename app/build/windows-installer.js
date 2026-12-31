// Annotate by Vibesmith LLC. GPL-3.0-or-later.
//
// npm run dist:win   makes, in dist/:
//   Annotate-Setup.exe     the installer, one file
//   Annotate-Windows.zip   the same app as a folder that runs without installing
// Works on Windows, Linux and macOS. electron-builder supplies Electron and the NSIS compiler.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const builder = require('electron-builder');
const { NSIS_PATH, NsisTargetOptions } = require('app-builder-lib/out/targets/nsis/nsisUtil');
const { path7za } = require('7zip-bin');

const APP = path.join(__dirname, '..'), DIST = path.join(APP, 'dist'), INSTALLER = path.join(APP, 'installer');
const { version } = require('../package.json');
const run = (file, args, opts) => execFileSync(file, args, { stdio: 'inherit', ...opts });

// one Delete line for each installed file, then RMDir for each folder, innermost first,
// so uninstalling never touches a file that Annotate didn't put there
function uninstallList(dir) {
  const files = [], folders = [];
  (function walk(rel) {
    for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      const p = rel ? rel + '\\' + e.name : e.name;
      if (e.isDirectory()) { walk(p.replace(/\\/g, path.sep)); folders.push(p.replace(/\//g, '\\')); }
      else files.push(p.replace(/\//g, '\\'));
    }
  })('');
  return [...files.map(f => `Delete "$INSTDIR\\${f}"`), ...folders.map(f => `RMDir "$INSTDIR\\${f}"`)].join('\r\n') + '\r\n';
}

(async () => {
  await builder.build({ targets: builder.Platform.WINDOWS.createTarget('dir', builder.Arch.x64), publish: 'never' });

  const work = path.join(DIST, 'installer'), payload = path.join(work, 'payload');
  fs.rmSync(work, { recursive: true, force: true });
  fs.cpSync(path.join(DIST, 'win-unpacked'), payload, { recursive: true });
  const exe = path.join(payload, 'Annotate.exe');
  run(process.execPath, [path.join(__dirname, 'brand-exe.mjs'), exe, exe, path.join(INSTALLER, 'annotate.ico'), version]);
  fs.copyFileSync(path.join(APP, 'LICENSE'), path.join(payload, 'COPYING.txt'));
  fs.copyFileSync(path.join(APP, 'CHANGELOG.md'), path.join(payload, 'CHANGELOG.txt'));

  // the zip: a folder named Annotate, with a note about running it
  const folder = path.join(work, 'Annotate'), zip = path.join(DIST, 'Annotate-Windows.zip');
  fs.cpSync(payload, folder, { recursive: true });
  const note = fs.readFileSync(path.join(INSTALLER, 'read-me-first.txt'), 'utf8').replace(/\r/g, '').replace('{VERSION}', version);
  fs.writeFileSync(path.join(folder, 'READ ME FIRST.txt'), note.replace(/\n/g, '\r\n'));
  fs.rmSync(zip, { force: true });
  if (process.platform !== 'win32') fs.chmodSync(path7za, 0o755);
  run(path7za, ['a', '-tzip', '-mx=7', '-bd', '-bso0', zip, 'Annotate'], { cwd: work });

  // the installer
  for (const f of ['annotate-installer.nsi', 'annotate.ico']) fs.copyFileSync(path.join(INSTALLER, f), path.join(work, f));
  fs.copyFileSync(path.join(APP, 'LICENSE'), path.join(work, 'COPYING.txt'));
  fs.writeFileSync(path.join(work, 'uninstall-files.nsh'), uninstallList(payload));
  NsisTargetOptions.resolve({});
  const nsis = await NSIS_PATH();
  const sub = { win32: ['Bin', 'makensis.exe'], darwin: ['mac', 'makensis'], linux: ['linux', 'makensis'] }[process.platform];
  run(path.join(nsis, ...sub), ['-V2', `-DVERSION=${version}`, 'annotate-installer.nsi'], { cwd: work, env: { ...process.env, NSISDIR: nsis } });
  fs.copyFileSync(path.join(work, `Annotate-Setup-v${version}.exe`), path.join(DIST, 'Annotate-Setup.exe'));
  fs.rmSync(work, { recursive: true, force: true });
  console.log(`Annotate ${version}: dist/Annotate-Setup.exe and dist/Annotate-Windows.zip`);
})().catch(e => { console.error(e); process.exit(1); });
