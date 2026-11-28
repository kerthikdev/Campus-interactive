import assert from 'node:assert/strict';
import test from 'node:test';
import { readdirSync } from 'node:fs';
import { OUTLINES } from '../src/outlines.js';

const dir = new URL('../src/lessons/', import.meta.url);
for (const name of readdirSync(dir).filter(name => /^ch0[6-8]-.*\.js$/.test(name))) {
  const { default: chapter } = await import(new URL(name, dir));
  for (const [id, lesson] of Object.entries(chapter)) {
    test(id + ' preserves the outline and has complete visual beats', () => {
      assert.deepEqual(lesson.steps.map(({ short, title }) => [short, title]), OUTLINES[id].map(row => row.slice(0, 2)));
      for (const [index, step] of lesson.steps.entries()) {
        if (id !== 'ssh') {
          assert.equal(step.scene, undefined);
          assert.ok(step.sceneNodes && step.shapes && step.extendedShapes);
        } else assert.ok(step.sshScene);
        const frames = [step, ...step.reveal];
        assert.equal(frames.length, step.beatLabels.length);
        assert.ok(frames.length >= (index === 0 || index === lesson.steps.length - 1 ? 4 : 5) && frames.length <= 7);
        assert.equal(step.body.length, 2);
        for (const [phase, frame] of frames.entries()) {
          assert.equal(frame.phase, phase);
          if (id !== 'ssh') {
            const { show, edges, flows } = frame.stageFrame;
            assert.ok(show.every(node => step.sceneNodes[node]?.description));
            assert.ok(edges.every(({ from, to }) => show.includes(from) && show.includes(to)));
            assert.ok(flows.every(flow => flow.cargoText && flow.path.every(node => show.includes(node))));
          }
          assert.ok(frame.cards.length);
          assert.ok(frame.cards.every(card => card[0] && card[1]));
          assert.ok(frame.caption && frame.metrics.status);
          if (phase) assert.equal(frame.after, phase * 3900);
        }
      }
    });
  }
}
