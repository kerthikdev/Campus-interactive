import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const root = new URL('./', import.meta.url);
const read = name => JSON.parse(readFileSync(new URL(name, root), 'utf8'));
const before = read('before/all.json');
const after = read('after/all.json');
const extended = read('after/all-extended.json');
const samples = [
  ['Software Delivery Basics', 'software-delivery-2-7-1440-light.png'],
  ['Git for CI/CD', 'git-for-cicd-2-7-1440-light.png'],
  ['CI/CD Concepts', 'concepts-5-6-1440-light.png'],
  ['Pipeline Anatomy', 'pipelines-3-6-1440-light.png'],
  ['Build Systems and Dependencies', 'build-systems-3-1-1440-light.png'],
  ['Build Systems on a 390 px phone', 'build-systems-3-1-390-dark.png'],
  ['Fullscreen at 1440 × 900', 'fullscreen.png'],
  ['Jenkins scope check', 'jenkins-1-1-1440-light.png'],
];
const minimum = rows => Math.min(...rows.map(row => row.minText));
const median = values => values.sort((a,b) => a - b)[Math.floor(values.length/2)];
const forWidth = (data, width) => data.rows.filter(row => row.width === width);
const selected = data => data.rows.find(row => row.lesson === 'build-systems' && row.step === 3 &&
  row.beat === 1 && row.width === 1440 && row.theme === 'light');
const px = value => value.toFixed(2);
const percent = value => (100 * value).toFixed(1) + '%';
const counts = data => ({
  failures: data.rows.filter(row => row.problems.length),
  omitted: data.rows.filter(row => row.omittedLabels?.length),
  overflow: data.rows.filter(row => row.pageOverflow),
});
const screenshotRows = samples.map(([name, file]) => '| ' + name + ' | [Before](before/' + file + ') | [After](after/' + file + ') |');
const report = [
  '# CI/CD interactive diagrams verification',
  '',
  'Software Delivery Basics was resized and checked first. Beat-follow framing and controls were verified there before the other four lessons opted in. All 32 steps keep their original wording, routes, sidebar order and progress data.',
  '',
  '## Before and after',
  '',
  '| Measurement | Before | After | Target |',
  '| --- | ---: | ---: | ---: |',
];
for (const [width, height, limit] of [[1440, 900, 12], [1280, 720, 11], [390, 844, 10]]) {
  report.push('| Smallest SVG text at ' + width + ' × ' + height + ' | ' + px(minimum(forWidth(before,width))) + ' px | ' +
    px(minimum(forWidth(after,width))) + ' px | ≥ ' + limit + ' px |');
}
const prior = selected(before);
const next = selected(after);
report.push(
  '| Diagram at 1440 × 900 | 810 × 315 px | 810 × 558 px | About 62% of viewport height |',
  '| Diagram at 1280 × 720 | 650 × 255 px | 650 × 375 px | Playback controls fit |',
  '| Typical node width at 1440 × 900 | ' + px(median(forWidth(before,1440).map(row => row.typicalNodeWidth))) + ' px | ' +
    px(median(forWidth(after,1440).map(row => row.typicalNodeWidth))) + ' px | ≥ 140 px |',
  '| Fullscreen diagram height at 1440 × 900 | 487 px | 645 px | Available card height |',
  '| Build Systems /3 first beat node width as a share of canvas | ' + percent(prior.nodeFill) + ' | ' + percent(next.nodeFill) + ' | — |',
  '| Build Systems /3 first beat centre offset | ' + Math.abs(prior.centreOffset).toFixed(1) + ' px left | ' + Math.abs(next.centreOffset).toFixed(1) + ' px right | — |',
  '',
  'SVG text is measured in CSS pixels using the transform from SVG coordinates to the viewport. Typical node width is the median of the per-frame node-outline medians. The reference was rendered in Chromium at 1440 × 900 and measured 804 × 536 px. [Reference screenshot](before/reference.png) · [Request Lifecycle reference](https://designed-to-scale.vercel.app/#/request-lifecycle/3)',
  '',
  '## Screenshots',
  '',
  '| Scene | Original | Updated |',
  '| --- | --- | --- |',
  ...screenshotRows,
  '',
  '[Keyboard-opened node card](after/node-card.png)',
  '',
  '## Browser and build checks',
  '',
);

assert.equal(before.rows.length, 384);
assert.equal(after.rows.length, 384);
assert.equal(extended.rows.length, 1224);
for (const [set, label] of [[after, 'First and last beat'], [extended, 'Every beat']]) {
  const c = counts(set);
  report.push('- **' + label + '** · ' + set.rows.length + ' views at all three sizes in light and dark, ' +
    c.failures.length + ' with geometry issues, ' + c.omitted.length + ' with omitted connector labels, ' +
    c.overflow.length + ' with horizontal page overflow and ' + set.errors.length + ' console errors.');
  for (const row of [...new Set([...c.failures, ...c.omitted])]) {
    report.push('  - ' + row.lesson + ' /' + row.step + ' beat ' + row.beat + ' at ' + row.width + ' × ' + row.height + ' ' +
      row.theme + ' · ' + [...row.problems, ...row.omittedLabels.map(label => 'omitted ' + label)].join(', '));
  }
}
report.push(
  '- At 1280 × 720, the first- and last-beat playback bars end at or above y = 707 px with the page at the top.',
  '- Keyboard-only navigation, card open and close, replay, seek, speed, animated camera follow, wheel scrolling, modifier-wheel zoom, drag, touch pinch, Fit, fullscreen, transcript persistence and reduced motion passed in Chromium.',
  '- Jenkins /1 was checked against the original screenshot. The shared diagram changes are enabled only for sections 1–5.',
  '- All 187 tests passed. The existing 660 × 300 envelope check stayed in place. The two-row test now checks the compact 216 px spacing for the enhanced lessons.',
  '- Vite built to an external temporary directory. It reported warnings for Tailwind content configuration and an entry bundle over 500 kB.',
  '- Browser verification used Chromium. Physical touch devices, Safari and Firefox were outside this run.',
  '',
  '[Original measurements](before/all.json) · [Updated first and last beats](after/all.json) · [Updated all beats](after/all-extended.json)',
  '',
  'Source backup lives at `/tmp/learnhub-cicd-before.xJ1uYO/cicd`.',
  '',
);
writeFileSync(new URL('verification.md', root), report.join('\n'));
