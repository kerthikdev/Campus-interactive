import test from 'node:test';
import assert from 'node:assert/strict';
import { SECTIONS } from '../src/sections.js';
import { CHEATS } from '../src/cheats.js';
import { AUTHORED as LESSONS } from '../src/lessons/catalog.js';
import { CHAPTERS, lessonById, nextLessonAfter } from '../src/course.js';
import { OUTLINES } from '../src/outlines.js';
import { iso } from '../src/stage.js';

const KINDS = new Set(['server', 'dns', 'db', 'cache', 'lb', 'cdn', 'queue', 'worker', 'gateway', 'auth', 'storage', 'monitor', 'shell', 'kernel', 'hw', 'file', 'dir', 'disk', 'proc', 'service', 'pkg', 'user', 'group', 'container', 'firewall', 'log', 'client', 'users']);
const STATES = new Set(['ok', 'hot', 'down', 'dim', 'dead', 'focus', 'omitted']);
const FLOW_KINDS = new Set(['request', 'response', 'fail', 'handshake']);
const ICONS = new Set(['alert', 'check', 'timer', 'lock', 'key', 'shield', 'package', 'database', 'users', 'layers', 'trash', 'folder', 'file', 'zap']);

test('every authored story fits a 660 × 300 node envelope across all camera beats', () => {
  const violations = [];
  for (const [id, lesson] of Object.entries(LESSONS)) {
    for (const step of lesson.steps) {
      if (!step.commandGuide) continue;
      const frames = [step, ...step.reveal];
      const centers = [...new Set(frames.flatMap(({ show }) => show))].map((nodeId) => {
        const { x, y } = lesson.nodes[nodeId];
        return iso(x, y);
      });
      const [width, height] = [0, 1].map((axis) => {
        const values = centers.map((center) => center[axis]);
        return Math.max(...values) - Math.min(...values);
      });
      const maxVisible = Math.max(...frames.map(({ show }) => show.length));
      const slots = step.short === 'Recap' ? 8 : 6;
      if (width > 660 || height > 300 || maxVisible > slots) {
        violations.push(`${id}/${step.short}: ${width.toFixed(1)} × ${height.toFixed(1)}, ${maxVisible} visible (max ${slots})`);
      }
    }
  }
  assert.deepEqual(violations, []);
});

test('every section has an authored lesson, not an outline stub', () => {
  for (const [id] of SECTIONS) assert.ok(LESSONS[id], id);
  assert.equal(Object.keys(LESSONS).length, SECTIONS.length);
});

test('quality gates bookmarks still resolve outside the active syllabus', () => {
  const archive = lessonById('quality-gates');
  assert.equal(archive.archived, true);
  assert.equal(archive.steps.length, 6);
  assert.equal(archive.steps[2].short, 'Lint');
  assert.equal(CHAPTERS.some(({ id }) => id === archive.id), false);
  assert.equal(nextLessonAfter(archive).id, 'testing-in-ci');
  assert.equal(nextLessonAfter(lessonById('capstone')), undefined);
});

test('the capstone introduces all ten stages, then shows the failed monitor and verified rollback', () => {
  const pipeline = LESSONS.capstone.steps[1];
  const frames = [pipeline, ...pipeline.reveal];
  assert.deepEqual(frames.map(({ show }) => show.length), [2, 4, 6, 8, 10]);
  assert.deepEqual(frames.at(-1).show, [
    'commit', 'build', 'test', 'scan', 'image', 'staging', 'approval', 'production', 'monitor', 'rollback',
  ]);
  assert.equal(frames.at(-1).states.monitor, 'down');
  assert.equal(frames.at(-1).states.rollback, 'ok');
});

for (const [id, title, items] of SECTIONS) {
  const lesson = LESSONS[id];
  test(`${title}: sidebar items are the steps between overview and recap`, () => {
    assert.deepEqual(items.map(([label]) => label), lesson.steps.slice(1, -1).map(({ short }) => short));
    assert.deepEqual(items.map(([, i]) => i), lesson.steps.slice(1, -1).map((_, i) => i + 1));
    assert.equal(lesson.steps[0].short, 'Overview');
    assert.equal(lesson.steps.at(-1).short, 'Recap');
    assert.deepEqual(lesson.steps.map(({ short }) => short), OUTLINES[id].map(([short]) => short));
    assert.equal(new Set(lesson.steps.map(({ short }) => short)).size, lesson.steps.length);
  });
  test(`${title}: learning goals point at real steps in order`, () => {
    let last = -1;
    for (const { text, at } of lesson.learn) {
      assert.ok(text.trim() && at >= 0 && at < lesson.steps.length && at > last, text);
      last = at;
    }
  });
  test(`${title}: every step is complete and references real nodes`, () => {
    for (const [name, node] of Object.entries(lesson.nodes)) {
      assert.ok(KINDS.has(node.kind), `${name}: kind ${node.kind}`);
      assert.ok(Number.isFinite(node.x) && Number.isFinite(node.y), name);
    }
    const ids = new Set(Object.keys(lesson.nodes));
    const metricIds = new Set(lesson.metrics.map(({ id }) => id));
    for (const step of lesson.steps) {
      const where = `${id}/${step.short}`;
      assert.ok(step.title && step.tag && step.callout?.text, where);
      assert.ok(step.body.length === 2 && step.body.every((p) => p.length > 60), where);
      assert.ok(step.panels[0].lines.length >= 1 && step.panels[0].lines.length <= 8, where);
      assert.ok(Object.keys(step.metrics).every((k) => metricIds.has(k)) && Object.values(step.metrics).some(Boolean), where);
      let previous = -1;
      for (const frame of [step, ...(step.reveal ?? [])]) {
        assert.ok(frame.show?.length, where);
        assert.ok(frame.show.every((n) => ids.has(n)), `${where}: show`);
        for (const edge of frame.edges ?? []) {
          assert.ok(frame.show.includes(edge.from) && frame.show.includes(edge.to), `${where}: edge ${edge.from}→${edge.to} not visible`);
        }
        for (const flow of frame.flows ?? []) {
          assert.ok(flow.path.every((n) => frame.show.includes(n)), `${where}: flow path not visible`);
          assert.ok(FLOW_KINDS.has(flow.kind) || flow.kinds?.every((k) => FLOW_KINDS.has(k)), where);
        }
        for (const key of ['states', 'badges', 'tags']) {
          for (const [n, v] of Object.entries(frame[key] ?? {})) {
            assert.ok(frame.show.includes(n), `${where}: ${key}.${n} not visible`);
            if (key === 'states') assert.ok(STATES.has(v), `${where}: state ${v}`);
            if (key === 'badges') assert.ok(v.text && ICONS.has(v.icon), `${where}: badge ${n}`);
          }
        }
        if (frame.after !== undefined) { assert.ok(frame.after > previous, where); previous = frame.after; }
      }
    }
  });
}

test('all 166 steps have captioned beats, matching controls, transcripts and changing metrics', () => {
  assert.equal(Object.values(LESSONS).flatMap((lesson) => lesson.steps).length, 166);
  for (const [id, lesson] of Object.entries(LESSONS)) {
    assert.equal(lesson.diagram, 'landscape');
    assert.equal(lesson.gridFade, true);
    for (const step of lesson.steps) {
      const where = `${id}/${step.short}`;
      const frames = [step, ...step.reveal];
      assert.ok(frames.length >= 3 && frames.length <= (step.commandGuide ? 7 : 6), where);
      assert.equal(step.beatLabels.length, frames.length, where);
      assert.equal(new Set(step.beatLabels).size, frames.length, where);
      assert.ok(step.beatLabels.every((label) => label.trim()), where);
      assert.ok(step.changes.length >= 1 && step.changes.length <= 3, where);
      assert.ok(!/coming soon|\bTODO\b/i.test(JSON.stringify(step)), where);
      const metricChanges = new Set();
      for (const [index, frame] of frames.entries()) {
        assert.ok(frame.caption.startsWith(`<b>${index + 1} · ${step.beatLabels[index]}</b> — `), where);
        assert.match(frame.caption, /^<b>\d+ · .+<\/b> — .+$/);
        assert.equal(frame.panels.length, 1, where);
        assert.ok(frame.panels[0].lines.length > 0 && frame.panels[0].lines.length <= 8, where);
        assert.ok(frame.panels[0].lines.every((line) => typeof line === 'string'), where);
        assert.deepEqual(Object.keys(frame.metrics), ['event', 'stage', 'status', 'time'], where);
        metricChanges.add(JSON.stringify(frame.metrics));
        if (index) {
          const interval = frame.after - (frames[index - 1].after ?? 0);
          assert.ok(interval >= 2600 && interval <= 3800, where);
        }
      }
      assert.equal(metricChanges.size, frames.length, where);
    }
  }
});

test('cheatsheets link to authored topics', () => {
  for (const [, lesson] of CHEATS) assert.ok(LESSONS[lesson], lesson);
});

// ---- layout: nodes that are visible together must not sit on top of each other (and their badges) ----
// Same projection as the diagram stage: one world unit = 34 px, x/y are on the ground plane.
const U = 34, C30 = Math.cos(Math.PI / 6);
const screen = ({ x, y }) => [(x - y) * C30 * U, (x + y) * 0.5 * U];
for (const [id, title] of SECTIONS) {
  test(`${title}: visible nodes keep their distance`, () => {
    const lesson = LESSONS[id];
    for (const step of lesson.steps) {
      for (const frame of [step, ...(step.reveal ?? [])]) {
        const shown = frame.show.map((name) => [name, screen(lesson.nodes[name])]);
        for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) {
          const dx = Math.abs(shown[i][1][0] - shown[j][1][0]), dy = Math.abs(shown[i][1][1] - shown[j][1][1]);
          assert.ok(dx >= 190 || dy >= 125, `${id}/${step.short}: ${shown[i][0]} and ${shown[j][0]} overlap (dx ${Math.round(dx)}, dy ${Math.round(dy)})`);
        }
      }
    }
  });
}
