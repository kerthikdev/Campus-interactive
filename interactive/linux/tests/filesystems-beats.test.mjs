import test from 'node:test';
import assert from 'node:assert/strict';
import foundations from '../src/lessons/ch01-foundations.js';
import storage from '../src/lessons/ch04-storage.js';
import { validateFoundationLesson } from '../scripts/validate-foundations.mjs';
import { LEGACY_SECTIONS as SECTIONS } from '../src/sections.js';
import { migrateLearnLink } from '../src/lesson-order.js';
import labs from '../src/practice-data/filesystems.json' with { type: 'json' };

const { filesystems: lesson } = storage;

test('File System Management uses the foundations layout and all 12 ordered steps', () => {
  assert.equal(lesson.diagram, 'landscape');
  assert.equal(lesson.gridFade, true);
  assert.deepEqual(lesson.nodes.you, foundations.basics.nodes.you);
  assert.deepEqual(lesson.nodes.shell, foundations.basics.nodes.shell);
  assert.equal(lesson.steps.length, 12);
  assert.deepEqual(lesson.learn.map(({ at }) => at), lesson.steps.map((_, index) => index));
  const [, , items] = SECTIONS.find(([id]) => id === 'filesystems');
  assert.deepEqual(items, lesson.steps.slice(1, -1).map(({ short }, index) => [short, index + 1]));
  validateFoundationLesson('filesystems', lesson);
});

test('every beat has a synchronized caption, transcript, metrics, and valid diagram nodes', () => {
  for (const [stepIndex, step] of lesson.steps.entries()) {
    const frames = [step, ...step.reveal];
    const metrics = step.metricDefinitions.map(({ id }) => id);
    const tour = stepIndex >= 1 && stepIndex <= 4;
    assert.deepEqual(metrics, tour ? ['directory', 'purpose', 'exit'] : ['cmd', 'device', 'use', 'exit']);
    assert.ok(step.reveal.length >= 3 && step.reveal.length <= 6, step.short);
    assert.equal(step.beatLabels.length, frames.length);
    assert.equal(new Set(step.beatLabels).size, frames.length);
    assert.ok(step.beatLabels.every((label) => label.trim()));
    let last = 0;
    for (const [index, frame] of frames.entries()) {
      assert.ok(frame.show.includes('you') && frame.show.includes('shell'), frame.caption);
      assert.ok(frame.show.every((id) => lesson.nodes[id]), frame.caption);
      assert.ok(frame.edges.every(({ from, to }) => frame.show.includes(from) && frame.show.includes(to)), frame.caption);
      assert.ok(frame.flows.every(({ path }) => path.every((id) => frame.show.includes(id))), frame.caption);
      assert.ok(metrics.every((id) => frame.metrics[id]), frame.caption);
      const { lines } = frame.panels.find(({ term }) => term);
      assert.ok(lines[0].startsWith('$ ') && lines.length <= 6, frame.caption);
      assert.ok(lines.includes('$ ' + frame.metrics.cmd), frame.caption);
      assert.match(frame.caption, new RegExp(`^<b>${index + 1} · .+</b> — `));
      if (index) {
        assert.ok(frame.after - last >= 2600 && frame.after - last <= 3800, frame.caption);
        last = frame.after;
      }
    }
  }
});

test('the directory tour introduces and draws every named top-level directory', () => {
  const frames = lesson.steps.slice(1, 5).flatMap((step) => [step, ...step.reveal]);
  for (const name of 'bin sbin lib lib64 usr etc var home root opt srv proc sys dev run tmp boot mnt media lost+found'.split(' ')) {
    const id = '/' + name;
    assert.ok(frames.some((frame) => frame.show.includes(id) &&
      (frame.caption.includes('<code>' + id + '</code>') || frame.caption.includes('· ' + id + '</b>'))), id);
  }
});

test('directory and operations labs have the required coverage and filesystem state grading', () => {
  const checked = labs.filter(({ id }) => id.startsWith('learn-filesystems-'));
  assert.equal(checked.length, 30);
  for (let route = 2; route <= 12; route++) {
    const count = checked.filter(({ learnLink }) => learnLink === migrateLearnLink('#/filesystems/' + route)).length;
    assert.ok(count >= (route <= 5 || route === 12 ? 2 : 3), 'route ' + route);
  }
  assert.ok(checked.every(({ hints, checks, verify, commonMistake }) =>
    commonMistake && verify.length && hints.length === checks.length && hints.every((levels) => levels.length === 3)));
  const fstabLab = checked.find(({ title }) => title === 'Write and test a UUID fstab entry');
  const predicates = fstabLab.checks.flatMap(({ checks }) => checks);
  assert.ok(predicates.some(({ kind, path }) => kind === 'file' && path === '/etc/fstab'));
  assert.ok(predicates.some(({ kind, path }) => kind === 'state' && path.join('/') === 'mounts//mnt/data'));
});
