// Keeps the source files short and the folders tidy (see CONTRIBUTING.md, "Keeping Files Short"):
//
//   node scripts/check-structure.mjs      (or: pnpm check:structure)
//
// From 300 lines a file gets a warning; from 400 lines it fails the check. Files that are tables of
// data or art are not exempt: split them by responsibility. The only exceptions are listed below.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const WARN_AT = 300;
const FAIL_AT = 400;
const EXTENSIONS = /\.(astro|ts|css|mjs|py)$/;
// Folders of the project that are checked.
const FOLDERS = ['src', 'scripts'];
// Files allowed to be long, with the reason. Keep this list empty if you can.
const EXCEPTIONS = {};

const walk = (dir) =>
    readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? walk(path) : [path];
    });

let warnings = 0;
let failures = 0;

for (const folder of FOLDERS) {
    for (const file of walk(join(ROOT, folder)).filter((path) => EXTENSIONS.test(path))) {
        const name = relative(ROOT, file).split(sep).join('/');
        if (name in EXCEPTIONS) continue;

        const lines = readFileSync(file, 'utf8').split('\n').length;
        if (lines >= FAIL_AT) {
            failures++;
            console.error(`[ERROR]   ${name}: ${lines} lines (limit ${FAIL_AT}). Split it by responsibility.`);
        } else if (lines >= WARN_AT) {
            warnings++;
            console.warn(`[WARNING] ${name}: ${lines} lines (from ${WARN_AT}). Justify it or split it.`);
        }
    }
}

console.log(`check-structure: ${failures} error(s), ${warnings} warning(s).`);
process.exit(failures ? 1 : 0);
