// The commit-msg hook: rejects any commit message that is not one line starting with a prefix.
// Installed by scripts/prepare.mjs (it runs on `pnpm install`).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const file = process.argv[2];

if (!file) {
    console.error('\x1b[31m[ERROR]\x1b[0m The commit message file was not provided.');
    process.exit(1);
}

const message = readFileSync(resolve(file), 'utf8').trim();

if (!/^(add|delete|modify|refactor|fix): .+$/.test(message)) {
    console.error('\n\x1b[31m[ERROR] Invalid commit structure.\x1b[0m');
    console.error(`Your message was: '\x1b[33m${message}\x1b[0m'`);
    console.error('\nThe message must be one line and start with one of these prefixes:');
    for (const prefix of ['add', 'delete', 'modify', 'refactor', 'fix']) {
        console.error(`  \x1b[32m${prefix}: <message>\x1b[0m`);
    }
    console.error('\nAborted commit. Please correct the message and try again.\n');
    process.exit(1);
}
