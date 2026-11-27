import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const root = 'http://localhost:4173/';
const out = new URL('./screens/', import.meta.url);
await mkdir(out, { recursive: true });
const courses = {
  linux: { prefix: 'lx:', theory: 'basics/overview', lab: 'practice-text-log-tally', project: 'linux-ssh-hardening', quiz: 'basics' },
  cicd: { prefix: 'cicd:', theory: 'concepts/overview', lab: 'concept-passing-check', project: 'ci-actions-matrix-cache', quiz: 'concepts' },
};
const browser = await chromium.launch();
const recorded = [];
const sectionName = { theory: 'Theory', lab: 'Lab', projects: 'Projects', quiz: 'Quiz' };
const courseHref = (slug, path) => root + slug + '/#/practice' + (path ? '/' + path : '');

function watch(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.setDefaultTimeout(8500);
  return errors;
}

async function waitPanel(page, selector) {
  await page.locator('#practice-panel ' + selector).first().waitFor();
}

async function checkWidth(page) {
  const excess = await page.evaluate(() => {
    const layout = document.querySelector('.layout');
    return Math.max(document.documentElement.scrollWidth - innerWidth, layout.scrollWidth - layout.clientWidth);
  });
  assert.ok(excess <= 1, 'Horizontal page overflow: ' + excess + ' at ' + page.url());
}

async function openAndRefresh(page, href, selector) {
  await page.goto(href);
  await waitPanel(page, selector);
  await page.reload();
  await waitPanel(page, selector);
  assert.equal(page.url(), href);
  await checkWidth(page);
}

async function runQuiz(page, banks, topic, fully = true) {
  const questions = banks.find((bank) => bank.topic === topic).questions;
  const quiz = page.locator('.practice-question');
  const submit = quiz.getByRole('button', { name: 'Check answer', exact: true });
  const rounds = fully ? [questions.length, questions.length - 1] : [1];
  for (const [round, length] of rounds.entries()) {
    for (let i = 0; i < length; i++) {
      await quiz.locator('legend').waitFor();
      const q = await quiz.locator('legend').evaluate((el) =>
        [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent).join('').trim());
      const question = questions.find((item) => item.q === q);
      assert.ok(question, q);
      assert.equal(await quiz.locator('.practice-feedback').textContent(), '');
      assert.equal(await quiz.locator('input[checked], [data-answer], .practice-feedback--correct').count(), 0);
      const correct = [].concat(question.answer);
      const chosen = round === 1 || i === 0 ? correct : [question.options.findIndex((_, index) => !correct.includes(index))];
      for (const index of chosen) await quiz.getByLabel(question.options[index], { exact: true }).check();
      await submit.click();
      assert.match(await quiz.locator('.practice-feedback').innerText(), round === 1 || i === 0 ? /^Correct\./ : /^Correct answer:/);
      if (!fully) break;
      await quiz.getByRole('button', { name: i === length - 1 ? 'See score' : 'Next question', exact: true }).click();
    }
    if (fully && round === 0) {
      assert.match(await page.locator('.practice-score').innerText(), /1 \/ 8/);
      await page.getByRole('button', { name: 'Retry 7 missed', exact: true }).click();
    }
  }
  if (fully) assert.match(await page.locator('.practice-score').innerText(), /8 \/ 8 · 100%/);
}

try {
  for (const [slug, pageConfig] of Object.entries(courses)) {
    const banks = JSON.parse(await readFile(new URL('../../interactive/' + slug + '/src/practice/quiz.json', import.meta.url), 'utf8'));
    for (const profile of [{ width: 1440, height: 930, theme: 'light' }, { width: 390, height: 844, theme: 'dark' }]) {
      const page = await browser.newPage({ viewport: { width: profile.width, height: profile.height }, reducedMotion: 'reduce' });
      const errors = watch(page);
      const desktop = profile.width > 1000;
      await page.addInitScript(({ prefix, theme, seed }) => {
        if (!sessionStorage.getItem('practice-qa-init')) {
          localStorage.setItem(prefix + 'theme', JSON.stringify(theme));
          if (seed) {
            localStorage.setItem('lx:theory-read', JSON.stringify(['m01/overview/s1']));
            localStorage.setItem('lx:quiz', JSON.stringify({ q0: 1 }));
            localStorage.setItem('lx:lab-progress', JSON.stringify({ 'c1-lab-groups': { section: 'groups', started: true, completed: true, goals: [true, true] } }));
          }
          sessionStorage.setItem('practice-qa-init', 'yes');
        }
      }, { prefix: pageConfig.prefix, theme: profile.theme, seed: slug === 'linux' && desktop });

      await page.goto(courseHref(slug));
      await waitPanel(page, '.theory-home');
      assert.equal(await page.locator('html').getAttribute('data-theme'), profile.theme);
      assert.deepEqual(await page.getByRole('tablist', { name: 'Practice sections' }).getByRole('tab').evaluateAll((tabs) =>
        tabs.map((el) => el.textContent.trim().split(/\s/)[0])), Object.values(sectionName));
      await checkWidth(page);
      await page.evaluate(() => { window.practiceDocumentToken = Date.now(); });
      const token = await page.evaluate(() => window.practiceDocumentToken);
      await page.locator('#practice-tab-theory').focus();
      await page.keyboard.press('ArrowRight');
      await waitPanel(page, '.practice-list');
      assert.ok(await page.locator('#practice-tab-lab').evaluate((el) => document.activeElement === el && el.getAttribute('aria-selected') === 'true'));
      assert.equal(await page.evaluate(() => window.practiceDocumentToken), token);
      await page.locator('#practice-tab-projects').click();
      await waitPanel(page, '.practice-list');
      await page.locator('.tabs [data-view="learn"]').click();
      await page.locator('#learn-view').waitFor();
      await page.locator('.tabs [data-view="practice"]').click();
      await page.waitForURL('**/#/practice/projects');
      await waitPanel(page, '.practice-list');

      await openAndRefresh(page, courseHref(slug, 'theory/' + pageConfig.theory), '#theory-reading');
      assert.ok(await page.locator('[data-key-notes]').count());
      assert.ok(await page.locator('[data-takeaway]').count());
      const search = page.getByRole('searchbox', { name: 'Search theory' });
      await search.fill(slug === 'linux' ? 'kernel' : 'continuous');
      await page.locator('.theory-results li').first().waitFor();
      await search.fill('');
      await page.getByRole('button', { name: 'Mark as read', exact: true }).click();
      assert.match(await page.locator('#theory-status').innerText(), /Read/);
      await page.reload();
      await waitPanel(page, '#theory-reading');
      assert.match(await page.locator('#theory-status').innerText(), /Read/);
      if (desktop) {
        const geometry = await page.evaluate(() => {
          const workspace = document.querySelector('.theory-layout--workspace');
          const rail = workspace.querySelector('.theory-rail');
          return { edge: workspace.getBoundingClientRect().right - rail.getBoundingClientRect().right,
            widths: [workspace.clientWidth, rail.clientWidth], readerOverflow: getComputedStyle(workspace.querySelector('.theory-reading')).overflowY };
        });
        assert.ok(geometry.edge <= 2 && geometry.widths[1] > 200 && geometry.readerOverflow === 'auto', JSON.stringify(geometry));
      }
      await page.screenshot({ path: new URL(slug + '-' + profile.theme + '-theory.png', out).pathname });

      await openAndRefresh(page, courseHref(slug, 'lab/' + pageConfig.lab), '.practice-sheet');
      const command = page.getByRole('button', { name: 'Copy', exact: true }).first();
      await command.click();
      await page.getByRole('button', { name: /^(Copied|Text selected)$/ }).first().waitFor();
      await page.getByText('Hints', { exact: true }).click();
      await page.getByText('Solution', { exact: true }).click();
      await page.getByRole('button', { name: 'Mark complete', exact: true }).click();
      await page.reload();
      await page.getByRole('button', { name: 'Completed', exact: true }).waitFor();
      await checkWidth(page);
      await page.screenshot({ path: new URL(slug + '-' + profile.theme + '-lab.png', out).pathname });

      await openAndRefresh(page, courseHref(slug, 'projects/' + pageConfig.project), '.practice-project');
      await page.locator('[data-requirement]').first().check();
      const status = page.getByLabel('Project status');
      assert.equal(await status.inputValue(), 'in-progress');
      await status.selectOption('done');
      await page.reload();
      await waitPanel(page, '.practice-project');
      assert.equal(await status.inputValue(), 'done');
      assert.equal(await page.locator('[data-requirement]').first().isChecked(), true);
      await page.screenshot({ path: new URL(slug + '-' + profile.theme + '-projects.png', out).pathname });

      await openAndRefresh(page, courseHref(slug, 'quiz/' + pageConfig.quiz), '.practice-question');
      await page.screenshot({ path: new URL(slug + '-' + profile.theme + '-quiz.png', out).pathname });
      await runQuiz(page, banks, pageConfig.quiz, desktop);
      if (desktop) {
        await page.locator('a[href="#/practice/quiz"]').click();
        await page.waitForURL('**/#/practice/quiz');
        await page.getByText('Best 100%', { exact: true }).waitFor();
        await page.reload();
        await page.getByText('Best 100%', { exact: true }).waitFor();
        await page.getByRole('link', { name: /Whole course quiz/ }).click();
        await page.getByText('Question 1 / 12', { exact: true }).waitFor();
      }

      if (slug === 'linux' && desktop) {
        await openAndRefresh(page, courseHref(slug, 'groups/c1-lab-groups?goal=1'), '.lab-terminal');
        await openAndRefresh(page, courseHref(slug, 'lab/c1-lab-groups'), '.lab-terminal');
        await openAndRefresh(page, courseHref(slug, 'theory/m01/overview/s1'), '#theory-reading');
        assert.match(await page.locator('#theory-status').innerText(), /Read/);
        await page.goto(courseHref(slug, 'quiz/previous'));
        await waitPanel(page, '.quiz');
        const legacy = await page.evaluate(() => ({ quiz: JSON.parse(localStorage.getItem('lx:quiz')),
          progress: JSON.parse(localStorage.getItem('lx:lab-progress')), theory: JSON.parse(localStorage.getItem('lx:theory-read')) }));
        assert.equal(legacy.quiz.q0, 1);
        assert.equal(legacy.progress['c1-lab-groups'].completed, true);
        assert.ok(legacy.theory.includes('m01/overview/s1'));
        assert.ok(legacy.theory.includes('basics/overview'));
      }

      if (desktop) {
        await page.goto(root + '#/devops');
        const badge = page.locator('article.course').filter({ has: page.getByRole('heading', { name: slug === 'linux' ? 'Linux' : 'CI/CD', exact: true }) });
        await badge.waitFor();
        const metrics = await badge.locator('.course__facts div').evaluateAll((items) => Object.fromEntries(items.map((item) => [item.querySelector('dt').textContent, item.querySelector('dd').textContent])));
        assert.equal(metrics['Projects done'], '1');
        assert.equal(metrics['Quizzes passed'], '1');
        assert.equal(metrics['Theory read'], slug === 'linux' ? '2' : '1');
        assert.equal(metrics['Labs done'], slug === 'linux' ? '2' : '1');
        if (slug === 'cicd') assert.match(await badge.innerText(), /10 topics · 64 steps/);
        const theory = await badge.getByRole('link', { name: 'Theory', exact: true }).getAttribute('href');
        assert.ok(theory.includes(slug === 'linux' ? '/theory/library' : 'devops-theory/'));
        await badge.getByRole('link', { name: 'Practice', exact: true }).click();
        await waitPanel(page, '.theory-home');
      }
      assert.deepEqual(errors, []);
      const result = slug + ' ' + profile.width + ' ' + profile.theme + ' checked Theory, Lab, Projects and Quiz, refresh, progress and width';
      console.log(result);
      recorded.push(result);
      await page.close();
    }
  }

  const catalog = JSON.parse(await readFile(new URL('../../interactive/dashboard/generated-courses.json', import.meta.url), 'utf8'));
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = watch(page);
  const emptyCourses = [...catalog.filter((slug) => slug !== 'cicd'), 'networking', 'system-design'];
  for (const slug of emptyCourses) {
    await page.goto(courseHref(slug));
    await waitPanel(page, '.practice-sheet');
    for (const section of ['theory', 'lab', 'projects', 'quiz']) {
      await page.locator('#practice-tab-' + section).click();
      if (slug === 'system-design' && section === 'quiz') {
        await page.getByRole('link', { name: /Previous quizzes/ }).waitFor();
      } else {
        await page.getByText('Not available for this course yet.', { exact: true }).waitFor();
        assert.equal(await page.locator('#practice-tab-' + section + ' span').count(), 0);
      }
      await checkWidth(page);
    }
  }
  assert.deepEqual(errors, []);
  recorded.push('22 additional courses verified at 390 px in all four sections.');
  console.log(recorded.at(-1));
} finally {
  await writeFile(new URL('./browser-results.txt', import.meta.url), recorded.join('\n') + '\n');
  await browser.close();
}
