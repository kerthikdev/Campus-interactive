/** Build the V2 dashboard and its interactive courses into one /site tree. */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';

const root = dirname(fileURLToPath(import.meta.url));
const siteDir = resolve(root, 'site');

if (!existsSync(siteDir)) {
  mkdirSync(siteDir, { recursive: true });
}

const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const generated = JSON.parse(readFileSync(resolve(root, 'dashboard/generated-courses.json'), 'utf8'));

// Build order: dashboard first, then core courses, then generated courses
const apps = ['dashboard', 'linux', 'networking', 'system-design', ...generated];

for (const app of apps) {
  console.log(`\n📦 Building [${app}]...`);
  // Build CI/CD from the same source as the local V2 course.
  const appDir = app === 'cicd' ? resolve(root, 'interactive', app) : resolve(root, app);
  const result = spawnSync(npx, ['vite', 'build'], { cwd: appDir, stdio: 'inherit' });
  if (result.status !== 0) {
    console.error(`❌ Build failed for ${app} with exit code ${result.status}`);
    process.exit(result.status || 1);
  }
}

const seo = spawnSync(process.execPath, [resolve(root, "scripts/prerender-seo.mjs")], { cwd: root, stdio: "inherit" });
if (seo.status !== 0) process.exit(seo.status ?? 1);

console.log('\n🎉 Successfully built all courses into /site!');
