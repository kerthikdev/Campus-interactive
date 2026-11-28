import test from 'node:test';
import assert from 'node:assert/strict';
import { SECTIONS, LEGACY_SECTIONS } from '../src/sections.js';
import { expandLesson } from '../src/lessons/_expanded.js';
import { OUTLINES } from '../src/outlines.js';
import ch01 from '../src/lessons/ch01-foundations.js';
import ch02 from '../src/lessons/ch02-users.js';
import ch03 from '../src/lessons/ch03-processes.js';
import ch04 from '../src/lessons/ch04-storage.js';

const AUTHORED = { ...ch01, ...ch02, ...ch03, ...ch04 };
// step titles per topic, from the full lesson or from its outline
const stepsOf = (id) => AUTHORED[id] ? expandLesson(id, AUTHORED[id]).steps.map((s) => s.title) : OUTLINES[id]?.map(([, t]) => t);

test('the course has 32 unique sections', () => {
  assert.equal(SECTIONS.length, 32);
  assert.equal(new Set(SECTIONS.map(([id]) => id)).size, 32);
});

test('File Management has one sidebar destination per step, including Overview and Recap', () => {
  const [, , items] = LEGACY_SECTIONS.find(([id]) => id === 'files');
  assert.deepEqual([['Overview', 0], ...items], ch01.files.steps.map(({ short }, index) => [short, index]));
});

test('User Management keeps its seven topics and teaches with the Foundations grid', () => {
  const { users } = ch02;
  const [, , items] = LEGACY_SECTIONS.find(([id]) => id === 'users');
  assert.deepEqual(items, [['useradd & passwd', 1], ['su & sudo -u', 2], ['usermod', 3], ['Locking accounts', 4], ['userdel', 5]]);
  assert.deepEqual(users.steps.map(({ short }) => short), ['Accounts', 'useradd', 'Switch', 'usermod', 'Lock', 'userdel', 'Recap']);
  assert.deepEqual(users.learn.map(({ at }) => at), [0, 1, 3, 4]);
  assert.equal(users.diagram, 'landscape');
  assert.equal(users.gridFade, true);
  for (const id of ['you', 'shell']) assert.deepEqual(users.nodes[id], ch01.basics.nodes[id]);
  for (const { short, ...step } of users.steps) {
    assert.equal(step.fixedCamera, true, short);
    assert.equal(step.beatLabels.length, step.reveal.length + 1, short);
    assert.ok(step.changes.length <= 3, short);
    for (const frame of [step, ...step.reveal]) {
      assert.ok(frame.caption && frame.show.length, short);
      assert.match(frame.metrics.exit.v, /^\d+$/, short);
      assert.equal(frame.metrics.exit.tone, frame.metrics.exit.v === '0' ? 'good' : 'bad', short);
      assert.ok(frame.metrics.user && frame.metrics.detail, short);
      assert.ok(frame.edges.every(({ from, to }) => frame.show.includes(from) && frame.show.includes(to)), short);
      assert.ok(frame.flows.every(({ path }) => path.every(id => frame.show.includes(id))), short);
      for (const line of frame.panels[0].lines.filter(line => line.startsWith('$ '))) {
        assert.ok(step.commandGuide[line.slice(2)], `${short}: ${line}`);
      }
    }
  }
});

test('Group Management has seven distinct destinations and ordered beginner guides', () => {
  const { groups } = ch02;
  const [, , items] = LEGACY_SECTIONS.find(([id]) => id === 'groups');
  const names = ['Overview', 'groupadd', 'usermod -aG', 'groupmod', 'Shared directories', 'groupdel', 'Recap'];
  assert.deepEqual([['Overview', 0], ...items], names.map((name, index) => [name, index]));
  assert.deepEqual(groups.steps.map(step => step.short), names);
  assert.deepEqual(groups.learn.map(item => item.at), names.map((_, index) => index));
  assert.equal(groups.diagram, 'landscape');
  assert.equal(groups.gridFade, true);
  for (const key of ['you', 'shell']) assert.deepEqual(groups.nodes[key], ch02.users.nodes[key]);
  for (const step of groups.steps) {
    assert.equal(step.fixedCamera, true, step.short);
    assert.equal(step.beatLabels.length, step.reveal.length + 1, step.short);
    assert.deepEqual(step.body.slice(0, 5).map(p => p.match(/^<b>(.*?)<\/b>/)?.[1]),
      ['Why', 'Syntax', 'How it works', 'Example and verification', 'Common mistake']);
    assert.ok(step.callout && step.changes.length <= 3, step.short);
    for (const frame of [step, ...step.reveal]) {
      assert.ok(frame.caption && frame.metrics.user && frame.metrics.detail, step.short);
      assert.match(frame.metrics.exit.v, /^\d+$/, step.short);
      assert.equal(frame.metrics.exit.tone, frame.metrics.exit.v === '0' ? 'good' : 'bad');
      assert.ok(frame.show.every(id => groups.nodes[id]), step.short);
      assert.ok(frame.edges.every(({ from, to }) => frame.show.includes(from) && frame.show.includes(to)), step.short);
      assert.ok(frame.flows.every(({ path }) => path.every(id => frame.show.includes(id))), step.short);
      for (const id of frame.show) {
        const tag = frame.tags?.[id];
        assert.ok((Array.isArray(tag) ? tag.length : Number(Boolean(tag))) + Number(Boolean(frame.badges?.[id])) <= 1);
      }
      for (const line of frame.panels[0].lines.filter(value => value.startsWith('$ '))) {
        assert.ok(step.commandGuide[line.slice(2)], `${step.short}: ${line}`);
      }
    }
  }
  assert.equal(groups.steps[2].metrics.exit.v, '0', 'group replacement without -a succeeds');
  assert.equal(groups.steps[2].states.sudoGroup, 'hidden');
  assert.deepEqual(groups.steps.map(step => step.metrics.exit.v), ['1', '9', '0', '9', '1', '8', '3']);
});

test('File Permissions keeps its destinations and teaches verified metadata', () => {
  const { permissions } = ch02;
  const [, , items] = LEGACY_SECTIONS.find(([id]) => id === 'permissions');
  assert.deepEqual(items, [['Permission denied', 1], ['chmod', 2], ['Executable scripts', 3], ['chown & chgrp', 4], ['umask & special bits', 5]]);
  assert.deepEqual(permissions.steps.map(step => step.short), ['rwx', 'Denied', 'chmod', 'Execute', 'chown', 'umask', 'Recap']);
  assert.deepEqual(permissions.learn.map(item => item.at), [0, 2, 4, 5]);
  assert.equal(permissions.diagram, 'landscape');
  assert.equal(permissions.gridFade, true);
  for (const id of ['you', 'shell']) assert.deepEqual(permissions.nodes[id], ch02.groups.nodes[id]);
  const exitCodes = new Set();
  for (const step of permissions.steps) {
    assert.equal(step.fixedCamera, true, step.short);
    assert.equal(step.beatLabels.length, step.reveal.length + 1, step.short);
    assert.deepEqual(step.body.slice(0, 5).map(p => p.match(/^<b>(.*?)<\/b>/)?.[1]),
      ['Why', 'Syntax', 'How it works', 'Example and verification', 'Common mistake']);
    assert.ok(step.callout && step.changes.length <= 3);
    assert.notEqual(step.metrics.exit.v, '0', step.short);
    for (const frame of [step, ...step.reveal]) {
      assert.ok(frame.caption && frame.show.every(id => permissions.nodes[id]));
      assert.match(frame.metrics.mode, /^[-d][rwxstST-]{9}$/);
      assert.match(frame.metrics.octal, /^[0-7]{3,4}$/);
      assert.match(frame.metrics.owner, /^\w+:\w+$/);
      assert.match(frame.metrics.exit.v, /^\d+$/);
      assert.equal(frame.metrics.exit.tone, frame.metrics.exit.v === '0' ? 'good' : 'bad');
      exitCodes.add(frame.metrics.exit.v);
      assert.ok(frame.edges.every(({from,to}) => frame.show.includes(from) && frame.show.includes(to)));
      assert.ok(frame.flows.every(({path}) => path.every(id => frame.show.includes(id))));
      for (const line of frame.panels[0].lines.filter(line => line.startsWith('$ '))) {
        assert.ok(step.commandGuide[line.slice(2)], `${step.short}: ${line}`);
      }
    }
  }
  for (const exit of ['0', '1', '126', '127']) assert.ok(exitCodes.has(exit));
});

for (const [id, title, items] of SECTIONS) {
  test(`${title}: every sub-topic maps to exactly one real step`, () => {
    const steps = stepsOf(id);
    assert.ok(steps, `no lesson or outline for ${id}`);
    const idx = items.map(([, st]) => st);
    idx.forEach((st, i) => {
      assert.ok(Number.isInteger(st) && st >= 0 && st < steps.length, `${items[i][0]} → step ${st} out of range`);
      if (i) assert.ok(st > idx[i - 1], `${items[i][0]} is not after ${items[i - 1][0]}`);
    });
    // every step between the overview and the recap is listed in the sidebar
    for (let st = 1; st < steps.length - 1; st++) {
      assert.ok(idx.includes(st), `step ${st} “${steps[st]}” has no sub-topic`);
    }
    assert.equal(new Set(items.map(([l]) => l.toLowerCase())).size, items.length, 'duplicate labels');
  });
}

test('the two isolation sections appear between Web Server Management and Containers', () => {
  const ids = SECTIONS.map(([id]) => id);
  const index = ids.indexOf('webserver');
  assert.deepEqual(ids.slice(index), ['webserver', 'namespaces', 'cgroups', 'containers', 'automation']);
  assert.equal(OUTLINES.namespaces.length, 9);
  assert.equal(OUTLINES.cgroups.length, 10);
});
