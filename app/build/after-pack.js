// Annotate by Vibesmith LLC. GPL-3.0-or-later.
// electron-builder afterPack hook: Mac signing, and the Linux start script.
const fs = require('fs');
const path = require('path');
const adhocSign = require('./adhoc-sign').default;

// Chromium's sandbox needs unprivileged user namespaces. Ubuntu 24.04 and some other systems turn
// those off for programs that aren't installed as packages, and the app would then quit at once.
// Keep the sandbox wherever it works and start without it only where it can't.
const START = `#!/bin/sh
here="$(dirname "$(readlink -f "$0")")"
if unshare --user --map-root-user true 2>/dev/null; then
  exec "$here/annotate-bin" "$@"
else
  exec "$here/annotate-bin" --no-sandbox "$@"
fi
`;

exports.default = async context => {
  await adhocSign(context);
  if (context.electronPlatformName !== 'linux') return;
  const exe = path.join(context.appOutDir, 'annotate');
  fs.renameSync(exe, exe + '-bin');
  fs.writeFileSync(exe, START, { mode: 0o755 });
  fs.chmodSync(exe, 0o755);
};
