// Annotate by Vibesmith LLC. GPL-3.0-or-later.
// Starts a built Annotate, checks that the editor comes up and (with --capture) that a screenshot
// lands in it, then asks it to quit.   node test/smoke.mjs [--capture] [--shot page.png] PROGRAM
// Needs Node 22 or later.
import { spawn, spawnSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 1); };
const capture = !!opt('--capture');
const at = args.indexOf('--shot'), shot = at < 0 ? null : args.splice(at, 2)[1];
const program = args[0], want = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
const profile = ['--user-data-dir=' + fs.mkdtempSync(path.join(os.tmpdir(), 'annotate-smoke-'))];
const PORT = 9333, sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (what, seconds, fn) => {
  for (const end = Date.now() + seconds * 1000; Date.now() < end; await sleep(500)) { const v = await fn().catch(() => null); if (v) return v; }
  throw new Error('Timed out: ' + what);
};

const child = spawn(program, [...profile, '--remote-debugging-port=' + PORT], { stdio: 'inherit' });
let exited = null; child.on('exit', (code, signal) => { exited = { code, signal }; });
child.on('error', e => { console.error(e.message); process.exit(1); });
let failed = null;
try {
  const page = await until('the editor window opens', 60, async () => {
    if (exited) return { gone: true };
    return (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === 'page' && /index\.html/.test(t.url));
  });
  if (page.gone) throw new Error('Annotate quit by itself: ' + JSON.stringify(exited));
  const ws = new WebSocket(page.webSocketDebuggerUrl), waiting = new Map(); let n = 0;
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  ws.onmessage = m => { const r = JSON.parse(m.data); if (waiting.has(r.id)) { waiting.get(r.id)(r.result); waiting.delete(r.id); } };
  const send = (method, params = {}) => new Promise(r => { waiting.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async expression => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;
  const save = async () => { if (shot) fs.writeFileSync(shot, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64')); };

  await until(`the editor shows v${want}`, 30, () => js(`window.ANNOTATE_DESKTOP === true && document.body.innerText.includes('v${want}')`));
  console.log('ok: the editor opened, v' + want);
  if (capture) {
    // full screen, straight into the editor
    await until('the capture tools are ready', 20, () => js(`document.querySelector('#btnCapture').title.startsWith('Take a screenshot with')`));
    await js(`(() => { document.querySelector('.cap-mode[data-mode="screen"]').click(); document.querySelector('#btnCapture').click(); })()`);
    const size = await until('a screenshot arrives in Recent', 60, () => js(`(() => { const t = document.querySelectorAll('.thumb').length; return t ? String(t) : ''; })()`))
      .catch(async e => { throw new Error(e.message + '. The app says: ' + await js(`[...document.querySelectorAll('#toast, #capMsg, .toast')].map(e => e.textContent).join(' | ')`)); });
    await sleep(800);
    console.log('ok: a full-screen capture opened in the editor (' + size + ' in Recent)');
  }
  await save();
  ws.close();
  spawnSync(program, [...profile, '--quit'], { stdio: 'inherit', timeout: 20000 });
  await until('Annotate quits when asked', 20, async () => exited);
  console.log('ok: it quit when asked');
} catch (e) { failed = e; }
if (!exited) child.kill();
if (failed) { console.error('FAILED: ' + failed.message); process.exit(1); }
process.exit(0);
