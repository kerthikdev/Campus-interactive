import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const home = 'http://localhost:4170/linux/';
const read = (id) => JSON.parse(readFileSync('interactive/linux/src/practice-data/' + id + '.json'));
const projects = read('index').projects.filter(({ kind }) => kind === 'capstone');
const browser = await chromium.launch();

async function solve(project) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const { section, id } = project.stages[0];
  const lab = read(section).find(entry => entry.id === id);
  try {
    await page.goto(home + '#/practice/projects');
    const card = page.locator('.lab-project').filter({ has: page.getByRole('heading', { name: project.title, exact: true }) });
    await card.getByRole('link', { name: 'Start capstone' }).click();
    const input = page.getByRole('textbox', { name: 'Lab shell input' });
    for (const command of lab.solution) {
      await input.fill(command);
      await page.getByRole('button', { name: 'Run', exact: true }).click();
    }
    const status = page.getByRole('status').filter({ hasText: 'Lab complete' });
    await status.waitFor();
    await page.reload();
    await status.waitFor();
    await page.goto(home + '#/practice/projects');
    const count = lab.goals.length;
    await card.getByText(count + '/' + count + ' milestones').waitFor();
    await card.getByRole('link', { name: lab.goals[0], exact: true }).click();
    await status.waitFor();
    assert.deepEqual(errors, []);
    console.log(project.title + ' · ' + count + '/' + count + ' passed with reload and revisit');
  } finally {
    await page.close();
  }
}
try {
  await Promise.all(projects.map(solve));
} finally {
  await browser.close();
}
