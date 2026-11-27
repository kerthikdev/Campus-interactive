import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
const home = 'http://localhost:4170/linux/';
const read = (id) => JSON.parse(readFileSync('interactive/linux/src/practice-data/' + id + '.json'));
const browser = await chromium.launch();
const pauseFor = (page, expected) => page.waitForFunction((hash) => location.hash === hash, expected);
async function test(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (console) => { if (console.type() === 'error') errors.push(console.text()); });
  async function run(lab, from = 0, to = lab.solution.length) {
    const input = page.getByRole('textbox', { name: 'Lab shell input' });
    for (const command of lab.solution.slice(from, to)) {
      await input.fill(command);
      await page.getByRole('button', { name: 'Run', exact: true }).click();
    }
  }
  const exercises = [
    ['basics', 'guided-basics-running-release'],
    ['commands', 'work-commands-retain-summary'],
    ['services', 'work-services-on-call-journal'],
  ];
  await page.goto(home + '#/practice');
  await page.locator('nav[aria-label="Practice views"]').waitFor();
  for (const [id, labId] of exercises) {
    const lab = read(id).find(entry => entry.id === labId);
    await page.goto(home + '#/practice/' + id);
    await page.locator('.lab-main a[href="#/practice/' + id + '/' + labId + '"]').click();
    await page.locator('#lab-title').waitFor();
    if (await page.locator('.lab-guide').getAttribute('open') === null) await page.locator('.lab-guide summary').first().click();
    for (const label of ['Show a nudge', 'Show command shape', 'Show full answer']) {
      await page.getByRole('button', { name: label, exact: true }).click();
    }
    assert.equal((await page.locator('#lab-hint-text').textContent()).trim(), lab.hints[0][2]);
    await run(lab);
    await page.getByRole('status').filter({ hasText: 'Lab complete' }).waitFor();
    await page.getByRole('heading', { name: 'Why it works' }).waitFor();
    if (id === 'commands') {
      const notes = page.locator('.lab-details');
      if (await notes.getAttribute('open') === null) await notes.locator('summary').first().click();
      await notes.getByText('Goals still open', { exact: true }).waitFor();
      assert.ok((await notes.textContent()).includes(lab.commonMistake.command));
      assert.ok((await notes.textContent()).includes(lab.commonMistake.unmetGoals[0]));
    }
    await page.reload();
    await page.getByRole('status').filter({ hasText: 'Lab complete' }).waitFor();
    if (id === 'services') await page.screenshot({ path: 'tmp/labs/task-' + width + '.png', fullPage: true });
    await page.getByRole('link', { name: 'Review the lesson' }).click();
    await pauseFor(page, lab.learnLink);
    await page.locator('[data-step="' + (Number(lab.learnLink.split('/').at(-1)) - 1) + '"][aria-current="step"]').waitFor();
    await page.locator('#learn-checklist summary').click();
    await page.getByRole('link', { name: 'Practice this step' }).click();
    await page.locator('.lab-main a[href="#/practice/' + id + '/' + labId + '"]').waitFor();
    await page.getByRole('link', { name: 'Show all section labs' }).waitFor();
  }
  await page.goto(home + '#/practice/projects');
  const project = page.locator('.lab-project').filter({ has: page.getByRole('heading', { name: 'Production incident drill' }) });
  await project.getByRole('link', { name: 'Start capstone' }).click();
  const lab = read('filesystems').find(entry => entry.id === 'capstone-incident-drill');
  assert.equal(await page.locator('#lab-timer').textContent(), '0:00');
  await run(lab, 0, 2);
  await page.getByRole('status').filter({ hasText: '1/7 goals complete' }).waitFor();
  assert.equal(await page.locator('#lab-next').getAttribute('href'), '#/practice/filesystems/capstone-incident-drill?goal=2');
  await page.locator('#lab-next').click();
  await page.locator('.lab-goals [aria-current="step"]').filter({ hasText: lab.goals[1] }).waitFor();
  await page.reload();
  await page.getByRole('status').filter({ hasText: '1/7 goals complete' }).waitFor();
  await run(lab, 2);
  await page.getByRole('status').filter({ hasText: 'Lab complete' }).waitFor();
  await page.screenshot({ path: 'tmp/labs/capstone-' + width + '.png', fullPage: true });
  await page.locator('#lab-next').click();
  await project.getByText('7/7 milestones', { exact: false }).waitFor();
  await project.getByRole('link', { name: lab.goals[0] }).click();
  await page.getByRole('status').filter({ hasText: 'Lab complete' }).waitFor();
  assert.deepEqual(errors, []);
  console.log(width + '×' + height + ': guided, daily ticket, budgeted triage, full incident capstone, both link directions, hints and reload persistence passed');
  await page.close();
}
try {
  await Promise.all([test(1440, 900), test(400, 860)]);
} finally { await browser.close(); }
