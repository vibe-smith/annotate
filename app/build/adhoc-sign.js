// Annotate by Vibesmith LLC: a screenshot capture and markup tool.
// Copyright (C) 2026 Vibesmith LLC. GPL-3.0-or-later.
//
// electron-builder afterPack hook. Without an Apple Developer ID the Mac app isn't signed,
// but Apple silicon Macs refuse to run code with no signature at all. An ad-hoc signature
// ("-") is enough for the app to open after the user approves it once in System Settings.
// It also gives macOS a stable identity to remember the Screen Recording permission against.
// When a real Developer ID is set up (mac.identity in package.json), remove this hook.
const { execFileSync } = require('child_process');
const path = require('path');

exports.default = async function adhocSign(context) {
  if (context.electronPlatformName !== 'darwin' || process.platform !== 'darwin') return;
  // a universal build packs x64 and arm64 copies first, then merges them: sign only the result
  if (/-temp$/.test(context.appOutDir)) return;
  const app = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`);
  console.log(`  • ad-hoc signing ${app}`);
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', app], { stdio: 'inherit' });
};
