#!/usr/bin/env python3
"""Make an Annotate release.

  python3 tools/release.py bump 0.11.2 "change 1" "change 2"
      Sets the version everywhere and adds the changelog entry.

The downloads are built and published by GitHub: see .github/workflows/build.yml and HANDOFF.md.

Every release adds 0.0.1 to the version and gets a changelog entry. Keep old downloads.
"""
import datetime, json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP, SITE = ROOT / 'app', ROOT / 'site'
LOG = re.compile(r'/\*CHANGELOG\*/(.*?)/\*END CHANGELOG\*/', re.S)


def version():
    return json.loads((APP / 'package.json').read_text('utf-8'))['version']


def write_changelog(log):
    md = ['# Changelog', '', 'All notable changes to Annotate by Vibesmith LLC.', '']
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
    lock = json.loads((APP / 'package-lock.json').read_text('utf-8'))
    lock['version'] = lock['packages']['']['version'] = new
    (APP / 'package-lock.json').write_text(json.dumps(lock, indent=2, ensure_ascii=False) + '\n', 'utf-8')
    for f, pairs in {
        APP / 'package.json': [(f'"version": "{old}"', f'"version": "{new}"')],
        APP / 'README.md': [(old, new)],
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


if __name__ == '__main__':
    if len(sys.argv) >= 4 and sys.argv[1] == 'bump':
        bump(sys.argv[2], sys.argv[3:])
    else:
        sys.exit(__doc__)
