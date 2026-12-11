// scripts/fix-windows-drive-letter.mjs
// Patches @nx/angular-rspack-compiler Windows drive-letter cache bug.
// Root cause: build-and-analyze.js strips the drive letter from typescriptFileCache
// keys while @nx/angular-rsbuild looks up with the raw rspack resource (with drive
// letter) -> every TS file becomes an empty module -> blank page on Windows, no errors.
// Idempotent: safe to run on every postinstall. See docs/spec/windows-blank-page-ts-cache-bug-spec.md
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const RELATIVE_PATHS = [
  join('node_modules', '@nx', 'angular-rspack-compiler', 'dist', 'compilation', 'build-and-analyze.js'),
  join(
    'node_modules',
    '@ng-rsbuild',
    'plugin-angular',
    'node_modules',
    '@nx',
    'angular-rspack-compiler',
    'dist',
    'compilation',
    'build-and-analyze.js'
  ),
];

const BROKEN = "filename.replace(/^[A-Z]:/, '')";
const FIXED = 'filename';
const PATCHED_MARKER = 'normalize)(filename);';

let patched = 0;
let alreadyOk = 0;
let missing = 0;

for (const rel of RELATIVE_PATHS) {
  const file = join(process.cwd(), rel);
  if (!existsSync(file)) {
    missing++;
    continue;
  }

  const source = readFileSync(file, 'utf8');
  if (source.includes(PATCHED_MARKER)) {
    alreadyOk++;
    continue;
  }

  if (source.includes(BROKEN)) {
    writeFileSync(file, source.replace(BROKEN, FIXED));
    patched++;
    console.log(`[fix-windows-drive-letter] patched: ${rel}`);
    continue;
  }

  console.error(
    `[fix-windows-drive-letter] UNEXPECTED CONTENT in ${rel}\n` +
      '  Upstream likely changed. Blank page on Windows will come back.\n' +
      '  Check docs/spec/windows-blank-page-ts-cache-bug-spec.md and update this script.'
  );
  process.exitCode = 1;
}

if (patched + alreadyOk === 0 && missing > 0) {
  console.error(
    '[fix-windows-drive-letter] @nx/angular-rspack-compiler not found in node_modules.\n' +
      '  Run "npm install" first, or the dependency layout changed.'
  );
  process.exitCode = 1;
} else if (process.exitCode !== 1) {
  console.log(`[fix-windows-drive-letter] ok (patched=${patched}, already=${alreadyOk}, missing=${missing})`);
}
