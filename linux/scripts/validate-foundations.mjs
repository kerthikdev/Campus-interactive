import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function validateFoundationLesson(id, lesson, { withNotes = false } = {}) {
  assert.ok(lesson.metrics.length >= 3 && lesson.metrics.length <= 5);
  assert.equal(lesson.steps[0].tag, id === 'basics' ? 'setup' : 'problem');
  assert.equal(lesson.steps.at(-1).tag, 'recap');
  assert.ok(lesson.steps.slice(1, -1).some(step => step.tag === 'tradeoff'));
  for (const step of lesson.steps) {
    const name = `${id}: ${step.short}`;
    assert.ok(step.title.trim().split(/\s+/).length <= 8, name);
    assert.ok(step.body.length >= 2 && step.body.length <= (withNotes ? 3 : 2), name);
    assert.ok(step.callout?.text && step.changes?.length, name);
    assert.ok(step.metrics.cmd && (step.overviewMap || step.metrics.cmd !== '—'), name);
    const definitions = step.metricDefinitions ?? lesson.metrics;
    assert.ok(definitions.every(({ id }) => step.metrics[id]), name);
    assert.ok(Object.values(step.metrics).some(value => value?.tone), name);
    const examples = new Set();
    for (const frame of [step, ...step.reveal]) {
      assert.ok(definitions.every(({ id }) => frame.metrics?.[id] ?? step.metrics[id]), name);
      assert.ok(frame.show?.length && frame.show.every(node => lesson.nodes[node]), name);
      const term = (frame.panels ?? step.panels).find(panel => panel.term);
      assert.ok(term && term.lines.length <= 6, name);
      for (const line of term.lines) if (line.startsWith('$ ')) examples.add(line.slice(2).trim());
    }
    assert.ok(examples.size, name);
    for (const command of examples) assert.ok(step.commandGuide[command], `${name}: explain ${command}`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [{ default: foundations }, { processes }, { services }, { packages }, { disks }, { filesystems }, { expandLesson }] = await Promise.all([
    import('../src/lessons/ch01-foundations.js'), import('../src/lessons/_process-management.js'), import('../src/lessons/_service-management.js'),
    import('../src/lessons/_package-management.js'),
    import('../src/lessons/_disk-management.js'), import('../src/lessons/_filesystem-management.js'),
    import('../src/lessons/_expanded.js'),
  ]);
  for (const [id, lesson] of Object.entries({ ...foundations, processes, services, packages, disks, filesystems })) {
    validateFoundationLesson(id, lesson);
    validateFoundationLesson(id, expandLesson(id, lesson), { withNotes: true });
    console.log(id + ': valid');
  }
}
