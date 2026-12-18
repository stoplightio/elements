// Builds the Netlify site that is being deployed. Three Netlify sites build from the root of this
// repository and share this one `netlify.toml`, which has no per-site settings: this script picks the
// build from `SITE_NAME` (set by Netlify to the site's name) and copies its output into the single
// publish directory that `netlify.toml` points at.
//
//   node scripts/netlify-build.mjs
//
// `NETLIFY_BUILD_TARGET` overrides `SITE_NAME`, e.g. to run a site's build locally.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const publishDir = resolve(root, 'netlify-publish');

const sites = {
  'stoplight-elements': {
    command: ['npm', 'run', 'build.docs', '-w', '@stoplight/elements'],
    output: 'packages/elements/dist-storybook',
  },
  'stoplight-elements-dev-portal-storybook': {
    command: ['npm', 'run', 'build.docs', '-w', '@stoplight/elements-dev-portal'],
    output: 'packages/elements-dev-portal/dist-storybook',
  },
  'stoplight-elements-demo': {
    command: ['npm', 'run', 'build', '-w', '@stoplight/elements-demo'],
    output: 'demo/dist',
  },
};

const siteName = process.env.NETLIFY_BUILD_TARGET ?? process.env.SITE_NAME;
const site = sites[siteName];

if (!site) {
  console.error(
    `Unknown Netlify site "${siteName ?? ''}". Expected SITE_NAME (or NETLIFY_BUILD_TARGET) to be one of: ${Object.keys(
      sites,
    ).join(', ')}.`,
  );
  process.exit(1);
}

console.log(`Building "${siteName}": ${site.command.join(' ')}`);
execFileSync(site.command[0], site.command.slice(1), { cwd: root, stdio: 'inherit' });

const output = resolve(root, site.output);
if (!existsSync(output)) {
  console.error(`The build produced no "${site.output}" directory.`);
  process.exit(1);
}

rmSync(publishDir, { recursive: true, force: true });
cpSync(output, publishDir, { recursive: true });
console.log(`Copied ${site.output} to netlify-publish.`);
