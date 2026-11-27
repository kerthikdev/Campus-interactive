import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import services from '../../interactive/linux/src/practice-data/services.json' with { type: 'json' };

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const command = async text => {
    await page.getByRole('textbox', { name: 'Lab shell input' }).fill(text);
    await page.getByRole('button', { name: 'Run', exact: true }).click();
  };
  const save = async text => {
    await page.getByRole('textbox', { name: 'File contents' }).fill(text);
    await page.getByRole('button', { name: 'Save file' }).click();
    await page.getByRole('dialog').filter({ has: page.getByRole('button', { name: 'Save file' }) }).waitFor({ state: 'hidden' });
  };
  const completed = () => page.getByRole('status').filter({ hasText: 'Lab complete' }).waitFor();

  await page.goto('http://localhost:4170/linux/#/practice/files/topic-files-editing-guided');
  await command('nano notes-draft.txt');
  await save('reviewed');
  await completed();
  await page.reload();
  await completed();

  await page.goto('http://localhost:4170/linux/#/practice/files/topic-files-editing-independent');
  await command('vim status.txt');
  await save('READY');
  await completed();

  const lab = services.find(({ id }) => id === 'topic-services-edit-unit-guided');
  await page.goto('http://localhost:4170/linux/#/practice/services/' + lab.id);
  for (const line of lab.solution.slice(0, 2)) await command(line);
  await command('sudo systemctl edit myapp');
  await save('[Service]\nNoNewPrivileges=yes');
  await command('systemctl show -p NoNewPrivileges myapp');
  await completed();
  await page.reload();
  await completed();
  console.log('Nano, Vim and systemctl edit opened and saved through the browser. Grading and reload passed.');
} finally {
  await browser.close();
}
