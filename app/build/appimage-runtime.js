// Annotate by Vibesmith LLC. GPL-3.0-or-later.
// electron-builder afterAllArtifactBuild hook. The start-up code electron-builder 25 puts at the front of
// an AppImage needs libfuse2, which Ubuntu 22.04 and later don't have, so a double-click does nothing.
// This swaps it for the AppImage project's current one, which has what it needs built in.
const crypto = require('crypto');
const fs = require('fs');
const { execFileSync } = require('child_process');

const URL = 'https://github.com/AppImage/type2-runtime/releases/download/20251108/runtime-x86_64';
const SHA256 = '2fca8b443c92510f1483a883f60061ad09b46b978b2631c807cd873a47ec260d';

exports.default = async result => {
  for (const file of result.artifactPaths.filter(f => f.endsWith('.AppImage'))) {
    // curl rather than fetch, because it follows the system's proxy settings
    const runtime = execFileSync('curl', ['-fsSL', '--retry', '3', URL], { maxBuffer: 16 * 1024 * 1024 });
    const sum = crypto.createHash('sha256').update(runtime).digest('hex');
    if (sum !== SHA256) throw new Error('The AppImage runtime isn’t the expected file: ' + sum);
    const offset = Number(execFileSync(file, ['--appimage-offset'], { encoding: 'utf8' }));
    const image = fs.readFileSync(file).subarray(offset);
    if (image.subarray(0, 4).toString() !== 'hsqs') throw new Error('No file system found in ' + file);
    fs.writeFileSync(file, Buffer.concat([runtime, image]), { mode: 0o755 });
    console.log('  • self-contained AppImage runtime added  file=' + file);
  }
  return [];
};
