import test from 'node:test';
import assert from 'node:assert/strict';
import foundations from '../src/lessons/ch01-foundations.js';
import chapter from '../src/lessons/ch03-processes.js';
import serviceLabs from '../src/practice-data/services.json' with { type: 'json' };
import { LEGACY_SECTIONS as SECTIONS } from '../src/sections.js';
import { migrateLearnLink } from '../src/lesson-order.js';
import { validateFoundationLesson } from '../scripts/validate-foundations.mjs';

const { services } = chapter;

test('Service Management preserves the sidebar destinations and shares the Basics layout', () => {
  assert.equal(services.diagram, 'landscape');
  assert.equal(services.gridFade, true);
  assert.deepEqual(services.nodes.you, foundations.basics.nodes.you);
  assert.deepEqual(services.nodes.shell, foundations.basics.nodes.shell);
  assert.equal(services.steps.length, 7);
  assert.deepEqual(services.learn.map(({ at }) => at), [0, 1, 2, 3, 4, 5, 6]);
  const [, , items] = SECTIONS.find(([id]) => id === 'services');
  for (const [label, index] of items) assert.equal(services.steps[index].short, label);
  validateFoundationLesson('services', services);
});

test('each Service Management beat has independent content and uses the established timing', () => {
  for (const step of services.steps) {
    const frames = [step, ...step.reveal];
    assert.ok(step.reveal.length >= 3 && step.reveal.length <= 6, step.short);
    assert.equal(step.beatLabels.length, frames.length);
    assert.equal(new Set(step.beatLabels).size, frames.length);
    assert.ok(step.beatLabels.every((label) => label.trim()));
    let last = 0;
    for (const [index, frame] of frames.entries()) {
      assert.ok(frame.show.includes('you') && frame.show.includes('shell'));
      assert.ok(frame.show.every((id) => services.nodes[id]), frame.caption);
      assert.ok(frame.flows.every(({ path }) => path.every((id) => frame.show.includes(id))), frame.caption);
      assert.ok(services.metrics.every(({ id }) => frame.metrics[id]), frame.caption);
      const lines = frame.panels.find(({ term }) => term).lines;
      assert.ok(lines[0].startsWith('$ ') && lines.length <= 6, frame.caption);
      assert.match(frame.caption, new RegExp(`^<b>${index + 1} · .+</b> — `));
      assert.ok(lines.includes('$ ' + frame.metrics.cmd), frame.caption);
      if (index) {
        assert.ok(frame.after - last >= 2600 && frame.after - last <= 3800);
        last = frame.after;
      }
    }
  }
});

test('the outage episode goes from failed status to an active service and HTTP 200', () => {
  const { reveal, metrics } = services.steps.at(-1);
  assert.equal(metrics.state.v, 'failed');
  assert.equal(metrics.exit.v, '3');
  assert.match(reveal[0].panels[0].lines.join('\n'), /Address already in use/);
  assert.deepEqual(reveal.at(-1).metrics, {
    cmd: 'curl -I localhost', service: 'nginx.service', state: { v: 'active', tone: 'good' }, exit: { v: '0', tone: 'good' },
  });
  assert.ok(reveal.at(-1).panels[0].lines.includes('HTTP/1.1 200 OK'));
});

test('each service topic has checked labs and the recap includes an outage lab', () => {
  const labs = serviceLabs.filter(({ id }) => id.startsWith('learn-services-'));
  assert.deepEqual(labs.map(({ id }, i) => id === 'learn-services-' + (i + 1)), labs.map(() => true));
  for (const step of [2, 3, 4, 5, 6, 7]) {
    const count = labs.filter(({ learnLink }) => learnLink === migrateLearnLink('#/services/' + step)).length;
    assert.ok(count >= (step === 7 ? 1 : 2));
  }
  assert.ok(labs.every(({ hints, commonMistake }) => commonMistake && hints.every((levels) => levels.length === 3)));
});
