// Bumps the version of one or more packages, updates the ranges the other packages and the demo use for them,
// refreshes the lockfile and commits. Replaces `lerna version`. Nothing is pushed or tagged.
//
//   node scripts/version.mjs [--preid next] <package>=<bump> [<package>=<bump> ...]
//
// `<package>` is a folder of `packages/` (elements, elements-core, elements-dev-portal), and `<bump>` is anything
// `npm version` takes: patch, minor, major, premajor, prerelease, or an exact version such as 10.0.0-next.0.
//
//   node scripts/version.mjs elements-core=patch elements=patch
//   node scripts/version.mjs --preid next elements-core=premajor elements=premajor
//
// A range keeps its prefix (`~9.0.29` becomes `~9.0.30`), so no manual fix-up is needed afterwards.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
let preid;
const bumps = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--preid') preid = args[++i];
  else bumps.push(args[i].split('='));
}

const dirs = ['elements-core', 'elements', 'elements-dev-portal'];
if (bumps.length === 0 || bumps.some(([dir, bump]) => !dirs.includes(dir) || !bump)) {
  console.error('Usage: node scripts/version.mjs [--preid <id>] <package>=<bump> ...');
  console.error(`<package> is one of: ${dirs.join(', ')}`);
  process.exit(1);
}

const run = (cmd, cmdArgs) => execFileSync(cmd, cmdArgs, { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'inherit'] });
const manifest = dir => resolve('packages', dir, 'package.json');
const read = dir => JSON.parse(readFileSync(manifest(dir), 'utf-8'));

// The workspaces that depend on the packages: the packages themselves, and the demo. A range that stops matching the
// workspace version would make npm install the published package instead.
const dependents = [...dirs.map(dir => manifest(dir)), resolve('demo', 'package.json')];

const released = [];
for (const [dir, bump] of bumps) {
  const preidArgs = preid ? ['--preid', preid] : [];
  run('npm', ['version', bump, ...preidArgs, '--no-git-tag-version', '-w', `packages/${dir}`]);
  const { name, version } = read(dir);
  released.push({ name, version });
  console.log(`${name} ${version}`);
}

// Point the dependents at the new versions, keeping the prefix (~, ^ or none) they use.
for (const file of dependents) {
  const pkg = JSON.parse(readFileSync(file, 'utf-8'));
  let changed = false;
  for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
    for (const { name, version } of released) {
      const range = pkg[field]?.[name];
      if (!range) continue;
      const prefix = range.match(/^[~^]/)?.[0] ?? '';
      pkg[field][name] = `${prefix}${version}`;
      changed = true;
    }
  }
  if (changed) writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
}

run('npm', ['install', '--package-lock-only', '--ignore-scripts']);
run('git', ['add', 'package-lock.json', ...dependents]);
run('git', ['commit', '-m', `chore(release): publish\n\n${released.map(r => ` - ${r.name}@${r.version}`).join('\n')}`]);
console.log('Committed. Run `node scripts/release.mjs --dry-run` to check what will be published.');
