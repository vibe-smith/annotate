# Usage: python3 release.py NEW_VERSION "change 1" "change 2" ...
# Adds a changelog entry to the app, then packages the Windows zip, web file, source zip and website.
import sys, re, json, subprocess, datetime, os
V, items = sys.argv[1], sys.argv[2:]
H = '/mnt/user-data/outputs/annotate.html'
s = open(H).read()
m = re.search(r'/\*CHANGELOG\*/(.*?)/\*END CHANGELOG\*/', s, re.S)
log = json.loads(m.group(1))
if log[0]['v'] != V:
    log.insert(0, {'v': V, 'd': datetime.date.today().isoformat(), 'items': items})
s = s[:m.start(1)] + json.dumps(log, ensure_ascii=False) + s[m.end(1):]
open(H, 'w').write(s)
OLD = log[1]['v']
md = ['# Changelog', '', 'All notable changes to Annotate by Billy Kilbey.', '']
for e in log:
    md += [f"## {e['v']}" + (f" ({e['d']})" if e['d'] else ''), ''] + [f'- {i}' for i in e['items']] + ['']
open('/home/claude/annotate-app/CHANGELOG.md', 'w').write('\n'.join(md))
sh = lambda c: subprocess.run(c, shell=True, check=True)
sh(f'''set -e
cd /home/claude/annotate-app && sed -i 's/"version": "{OLD}"/"version": "{V}"/' package.json && sed -i 's/Version {OLD}/Version {V}/; s/Annotate Setup {OLD}.exe/Annotate Setup {V}.exe/' README.md && sed -i 's/{OLD}/{V}/g' installer/README.md && sed -i 's/!define VERSION "{OLD}"/!define VERSION "{V}"/' installer/annotate-installer.nsi && cp {H} index.html
cd /home/claude/pe && node brand-exe.mjs /home/claude/build/Annotate/Annotate.exe /home/claude/build/Annotate/Annotate.new.exe /home/claude/annotate-app/installer/annotate.ico {V} >/dev/null && mv /home/claude/build/Annotate/Annotate.new.exe /home/claude/build/Annotate/Annotate.exe
cd /home/claude/build/Annotate && for f in main.js preload.js index.html icon.png package.json LICENSE; do cp /home/claude/annotate-app/$f resources/app/; done && cp /home/claude/annotate-app/CHANGELOG.md CHANGELOG.txt && sed -i 's/(v{OLD})/(v{V})/' "READ ME FIRST.txt"
cd /home/claude/build && rm -f /mnt/user-data/outputs/Annotate-Windows-v{V}.zip && zip -qr -9 /mnt/user-data/outputs/Annotate-Windows-v{V}.zip Annotate
cd /home/claude/annotate-app && rm -f /mnt/user-data/outputs/Annotate-source-v{V}.zip && zip -qr /mnt/user-data/outputs/Annotate-source-v{V}.zip . -x "node_modules/*"
cp {H} /mnt/user-data/outputs/Annotate-web-v{V}.html
cd /home/claude/site && cp {H} app/index.html && sed -i 's/  version: "{OLD}",/  version: "{V}",/' config.js && sed -i 's/>{OLD}</>{V}</g' index.html download.html && sed -i 's/v{OLD}/v{V}/g' README.md && rm -f /mnt/user-data/outputs/Annotate-website.zip && zip -qr /mnt/user-data/outputs/Annotate-website.zip .
''')
print('released', V, 'over', OLD)
