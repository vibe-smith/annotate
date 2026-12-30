#!/usr/bin/env python3
"""Make an Annotate release.

  python3 tools/release.py bump 0.11.2 "change 1" "change 2"
      Sets the version everywhere and adds the changelog entry.

  python3 tools/release.py package PREVIOUS_WINDOWS_FOLDER
      Packages the current version into dist/: the Windows zip, a zip of the source and the web file.
      PREVIOUS_WINDOWS_FOLDER is any earlier release, unzipped (the folder with Annotate.exe in it);
      it supplies Electron 33.2.1 and is not changed. Run "npm install" in tools/ once first.

Every release adds 0.0.1 to the version and gets a changelog entry. Keep old downloads.
Build the .exe installer only when asked (see app/installer/README.md).
"""
import datetime, json, re, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP, SITE, DIST = ROOT / 'app', ROOT / 'site', ROOT / 'dist'
LOG = re.compile(r'/\*CHANGELOG\*/(.*?)/\*END CHANGELOG\*/', re.S)


def version():
    return json.loads((APP / 'package.json').read_text('utf-8'))['version']


def write_changelog(log):
    md = ['# Changelog', '', 'All notable changes to Annotate by Billy Kilbey.', '']
    for e in log:
        md += [f"## {e['v']}" + (f" ({e['d']})" if e['d'] else ''), ''] + [f'- {i}' for i in e['items']] + ['']
    (APP / 'CHANGELOG.md').write_text('\n'.join(md), 'utf-8')


def bump(new, items):
    old = version()
    page = (APP / 'index.html').read_text('utf-8')
    m = LOG.search(page)
    log = json.loads(m.group(1))
    if log[0]['v'] != new:
        log.insert(0, {'v': new, 'd': datetime.date.today().isoformat(), 'items': items})
    page = page[:m.start(1)] + json.dumps(log, ensure_ascii=False) + page[m.end(1):]
    page = page.replace(f'>v{old}</button>', f'>v{new}</button>').replace(f"APP_VERSION = 'v{old}'", f"APP_VERSION = 'v{new}'")
    (APP / 'index.html').write_text(page, 'utf-8')
    write_changelog(log)
    for f, pairs in {
        APP / 'package.json': [(f'"version": "{old}"', f'"version": "{new}"')],
        APP / 'README.md': [(old, new)],
        APP / 'BUILD-MAC.md': [(f'Annotate-{old}-mac', f'Annotate-{new}-mac')],
        APP / 'installer/README.md': [(old, new)],
        APP / 'installer/annotate-installer.nsi': [(f'VERSION "{old}"', f'VERSION "{new}"')],
        SITE / 'config.js': [(f'version: "{old}"', f'version: "{new}"')],
        SITE / 'index.html': [(f'>{old}<', f'>{new}<')],
        SITE / 'download.html': [(f'>{old}<', f'>{new}<')],
        SITE / 'README.md': [(f'v{old}', f'v{new}')],
    }.items():
        s = f.read_text('utf-8')
        for a, b in pairs:
            s = s.replace(a, b)
        f.write_text(s, 'utf-8')
    shutil.copy(APP / 'index.html', SITE / 'app/index.html')   # the browser version on the website
    print('now', new, 'after', old)


def package(previous):
    v, previous = version(), Path(previous).resolve()
    out = DIST / 'Annotate'
    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(previous, out)
    res = out / 'resources/app'
    shutil.rmtree(res)
    res.mkdir()
    for name in json.loads((APP / 'package.json').read_text('utf-8'))['build']['files']:
        shutil.copy(APP / name, res / name)
    shutil.copy(APP / 'CHANGELOG.md', out / 'CHANGELOG.txt')
    note = out / 'READ ME FIRST.txt'
    note.write_bytes(re.sub(rb'\(v[\d.]+\)', f'(v{v})'.encode(), note.read_bytes(), count=1))
    exe = out / 'Annotate.exe'
    subprocess.run(['node', ROOT / 'tools/brand-exe.mjs', exe, exe, APP / 'installer/annotate.ico', v], check=True, cwd=ROOT / 'tools')
    shutil.make_archive(str(DIST / f'Annotate-Windows-v{v}'), 'zip', DIST, 'Annotate')
    subprocess.run(['git', 'archive', '--format=zip', f'--prefix=Annotate-source-v{v}/', '-o', DIST / f'Annotate-source-v{v}.zip', 'HEAD'], check=True, cwd=ROOT)
    shutil.copy(APP / 'index.html', DIST / f'Annotate-web-v{v}.html')
    print('packaged', v, 'in', DIST)


if __name__ == '__main__':
    if len(sys.argv) >= 4 and sys.argv[1] == 'bump':
        bump(sys.argv[2], sys.argv[3:])
    elif len(sys.argv) == 3 and sys.argv[1] == 'package':
        package(sys.argv[2])
    else:
        sys.exit(__doc__)
