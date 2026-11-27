import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { lessonById } from '../../interactive/cicd/src/course.js';

const root = new URL('./', import.meta.url);
const sections = [
  ['concepts', 'CI/CD Concepts', 222],
  ['pipelines', 'Pipeline Anatomy', 258],
  ['build-systems', 'Build Systems and Dependencies', 216],
];
const summary = [];
const measurements = [
  '| Section and step | SVG viewBox (W × H) | Reference scale | Measured scale | Beats |',
  '| --- | ---: | ---: | ---: | ---: |',
  '| Software Delivery Basics /2 · SDLC and release flow | 883.2 × 549.1 | 0.519 | 0.574 | — |',
];

for (const [topic, name, expectedViews] of sections) {
  const rows = JSON.parse(readFileSync(new URL(topic + '/browser-results.json', root), 'utf8'));
  assert.equal(rows.length, expectedViews);
  assert.ok(rows.every(row => !row.problems.length && !row.omittedLabels.length));
  const lesson = lessonById(topic);
  const desktop = rows.filter(({ width, theme, beat }) => width === 1500 && theme === 'light' && beat === 1);
  for (const { viewWidth, viewHeight, scale, stepNo } of desktop) {
    const step = lesson.steps[stepNo - 1];
    const reference = Math.min(870 / viewWidth, 285 / viewHeight);
    assert.ok(reference >= 0.5);
    const columns = [
      name + ' /' + stepNo + ' · ' + step.short,
      viewWidth.toFixed(1) + ' × ' + viewHeight.toFixed(1),
      reference.toFixed(3),
      scale.toFixed(3),
      step.reveal.length + 1,
    ];
    measurements.push('| ' + columns.join(' | ') + ' |');
  }
  summary.push('- **' + name + '** · ' + expectedViews / 6 + ' beats, ' + expectedViews + ' browser views. [Desktop light](' + topic + '-1500.jpg) · [Phone dark](' + topic + '-390.jpg)');
}

const report = [
  '# CI/CD Learn verification',
  '',
  'The Learn tab uses fixed cameras and straight connectors. The authored steps use two rows 290 px apart and columns up to 620 px apart. The CI/CD Concepts, Pipeline Anatomy and Build Systems routes retain their existing sidebar labels and step numbers.',
  '',
  '## Diagram measurements',
  '',
  'All measurements below come from Chromium at 1500 × 900. Reference scale uses the requested `min(870 / width, 285 / height)` formula. Measured scale uses the actual SVG viewport. The camera stays fixed through every beat of each step.',
  '',
  ...measurements,
  '',
  '## Browser coverage',
  '',
  'Playwright checked all 116 beats at 1500 × 900, 1280 × 800 and 390 × 844, in light and dark, for 696 beat views. The checks found zero overlaps, clipped elements, connectors through nodes, omitted connector labels, split status words or console errors. Checks also covered the selected sidebar step, caption, status, terminal transcript, command guide, replay, pause, keyboard beat selection and the link to the next topic.',
  '',
  ...summary,
  '',
  'The screenshot galleries cover every diagram beat on desktop light and phone dark. Full stage samples also show metrics, captions, beat controls and the terminal at 1280 × 800. [Manual approval](concepts-1280-light.png) · [Parallel checks](pipelines-1280-dark.png) · [Artifact promotion](build-systems-1280-light.png)',
  '',
  '## Tests and scope',
  '',
  '- `npm test` passed all 183 tests. The regression checks cover the shared node envelope, two-row layout, labelled paths, beat timing, failure states and command guides.',
  '- `npx vite build` succeeded. Vite reported a Tailwind content configuration warning and a 570 kB minified entry chunk.',
  '- Browser verification used Chromium emulation. Physical phones, Safari and Firefox were outside the verification. The commands and outputs are simulated lesson examples.',
  '',
  '## Teaching references',
  '',
  '- The DORA scenes show four measures with illustrative checkout values and introduce the newer deployment rework measure. [DORA metrics history](https://dora.dev/insights/dora-metrics-history/)',
  '- The deployment scene models a workflow that calls rollback after its health rule fires. [Kubernetes rollout undo](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/kubectl_rollout_undo/)',
  '- Pipeline and build examples follow the documented job dependency, cache and lockfile semantics. [GitHub Actions workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) · [npm ci](https://docs.npmjs.com/cli/commands/npm-ci/)',
  '',
];
writeFileSync(new URL('verification.md', root), report.join('\n'));
