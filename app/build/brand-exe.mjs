// Gives Annotate.exe its own icon and name (Explorer, Task Manager, file Properties) instead of Electron's.
import fs from 'fs';
import * as ResEdit from 'resedit';
import * as PELibrary from 'pe-library';
const [,, src, out, ico, version] = process.argv;
const exe = PELibrary.NtExecutable.from(fs.readFileSync(src), { ignoreCert: true });
const res = PELibrary.NtExecutableResource.from(exe);
const iconFile = ResEdit.Data.IconFile.from(fs.readFileSync(ico));
const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
const g = groups[0];
ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, g.id, g.lang, iconFile.icons.map(i => i.data));
const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
const [a, b, c] = version.split('.').map(Number);
for (const lang of vi.getAllLanguagesForStringValues()){
  vi.setStringValues(lang, {
    FileDescription: 'Annotate', ProductName: 'Annotate', CompanyName: 'Vibesmith LLC',
    LegalCopyright: 'Copyright (C) 2026 Vibesmith LLC. GPL-3.0-or-later.',
    OriginalFilename: 'Annotate.exe', InternalName: 'Annotate',
    FileVersion: version, ProductVersion: version,
  });
}
vi.setFileVersion(a, b, c, 0); vi.setProductVersion(a, b, c, 0);
vi.outputToResourceEntries(res.entries);
res.outputResource(exe);
fs.writeFileSync(out, Buffer.from(exe.generate()));
// read it back to confirm
const chk = ResEdit.Resource.VersionInfo.fromEntries(PELibrary.NtExecutableResource.from(PELibrary.NtExecutable.from(fs.readFileSync(out), {ignoreCert:true})).entries)[0];
console.log('group', g.id, g.lang, 'icons', iconFile.icons.length, '->', JSON.stringify(chk.getStringValues(chk.getAllLanguagesForStringValues()[0])));
