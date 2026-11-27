import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { lessonById } from '../../interactive/cicd/src/course.js';

const root = new URL('./', import.meta.url);
const read = file => JSON.parse(readFileSync(new URL(file, root), 'utf8'));
const audit = read('after/jenkins.json');
const overview = read('overview/jenkins.json');
const sizes = [[1440, 900, 12], [1280, 720, 11], [390, 844, 10]];
const min = rows => Math.min(...rows.map(row => row.minText));
const rounded = value => value.toFixed(2);
const widthAtDesktop = rows => {
  const widths = rows.filter(row => row.width === 1440).map(row => row.typicalNodeWidth).sort((a, b) => a - b);
  return (widths[widths.length / 2 - 1] + widths[widths.length / 2]) / 2;
};
for (const [data, count] of [[overview, 12], [audit, 84]]) {
  assert.equal(data.rows.length,count);
  assert.deepEqual(data.errors,[]);
  assert.ok(data.rows.every(row => !row.problems.length && !row.omittedLabels.length && !row.pageOverflow));
  assert.ok(widthAtDesktop(data.rows) >= 140);
  for (const [width, , limit] of sizes) assert.ok(min(data.rows.filter(row => row.width === width)) >= limit);
}

const screenshots = lessonById('jenkins').steps.map((step, index) => {
  const n = index + 1;
  return '| ' + n + '. ' + step.short + ' | [First](after/jenkins-' + n + '-1-1440-light.png) | [Last](after/jenkins-' + n + '-6-1440-light.png) | [First](after/jenkins-' + n + '-1-390-dark.png) | [Last](after/jenkins-' + n + '-6-390-dark.png) |';
});
const report = [
  '# Jenkins verification',
  '',
  'The Overview passed its size and keyboard checks before the recap copy was updated. The existing seven steps were then checked together. The recap takeaway reads “Reviewed code, eligible agent, scoped secret, pinned library, checked result.”',
  '',
  '| Viewport | Overview minimum text | All seven minimum text | Target |',
  '| --- | ---: | ---: | ---: |',
  ...sizes.map(([width, height, limit]) => '| '+width+' × '+height+' | '+rounded(min(overview.rows.filter(row=>row.width===width)))+' px | '+rounded(min(audit.rows.filter(row=>row.width===width)))+' px | ≥ '+limit+' px |'),
  '',
  'At 1440 × 900, the median of the per-frame node-width medians was '+rounded(widthAtDesktop(audit.rows))+' px against the 140 px target. The canvas was 810 × 558 px, and the bottom of the playback bar was at or above y = 692 px at 1280 × 720.',
  '',
  'Playwright checked the first and last beats of all seven steps at three viewports in light and dark for **84 views**. It found zero clipped or overlapping labels, missing connector labels, arrows passing through unrelated nodes, horizontal page overflow, or console errors.',
  '',
  'A keyboard-only pass covered Space, previous and next beat, Tab focus, Enter to open a node card, Escape to close it and restore focus, zoom, and Fit. [Keyboard-opened node card](node-card.png)',
  '',
  '## Screenshots',
  '',
  '| Step | Desktop light | Desktop light | Phone dark | Phone dark |',
  '| --- | --- | --- | --- | --- |',
  ...screenshots,
  '',
  '[Recap with the five-point takeaway](recap-with-takeaway.png)',
  '',
  '## Regression and build',
  '',
  '- **228 tests passed.** The existing Jenkins tests cover the seven step labels, failure to recovery, and explanations for every command. The new recap test checks the takeaway and beat order.',
  '- The GitHub Actions workflow-file diagram matched the prior build pixel for pixel in both themes. [Light before](github-actions-before-light.png) · [Light after](github-actions-after-light.png) · [Dark before](github-actions-before-dark.png) · [Dark after](github-actions-after-dark.png)',
  '- Vite built with an external temporary output directory. Tailwind content configuration and the large entry chunk still produced warnings.',
  '- Chromium and emulated phone dimensions were used. Physical devices, Safari, Firefox, and a live Jenkins controller were outside this verification.',
  '',
  '[Overview measurements](overview/jenkins.json) · [All seven measurements](after/jenkins.json)',
  '',
];
writeFileSync(new URL('verification.md',root),report.join('\n'));
