// Installs the git hooks of the project. It runs after `pnpm install` (the "prepare" script).
import { chmodSync, copyFileSync, existsSync } from 'node:fs';

if (existsSync('.git/hooks')) {
    copyFileSync('scripts/commit-msg', '.git/hooks/commit-msg');
    chmodSync('.git/hooks/commit-msg', 0o755);
    console.log('\x1b[32m[INFO]\x1b[0m Git hooks have been set up.');
}
