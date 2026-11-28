import assert from 'node:assert/strict';
import test from 'node:test';
import lessons from '../src/lessons/ch01-foundations.js';
import { expandLesson } from '../src/lessons/_expanded.js';

const { steps } = expandLesson('commands', lessons.commands);

test('listing beats use their transcripts and reveal only listed nodes', () => {
  const listing = steps[1];
  assert.deepEqual(listing.reveal.map(beat => beat.listingMotion), ['path', 'entries', 'columns', 'hidden', 'sizes']);
  assert.ok(listing.reveal.every(beat => beat.flows.length === 0));
  assert.deepEqual(Object.keys(listing.reveal[1].nodeCues), ['notes', 'projects']);
  assert.deepEqual(Object.keys(listing.reveal[3].nodeCues), ['dotfile']);
  assert.ok(listing.reveal[4].panels[0].lines.some(line => line.includes('1.5K')));
});

test('cd starts in /etc on failure and moves only along authored tree links', () => {
  const movement = steps[2];
  assert.deepEqual([movement, ...movement.reveal].map(beat => beat.directoryRoute), [
    ['etc'], ['etc', 'root', 'home'], ['home', 'alex'], ['alex', 'home'], ['home', 'alex'], ['alex', 'home'],
  ]);
  for (const beat of [movement, ...movement.reveal]) {
    assert.deepEqual(beat.flows, []);
    assert.equal(beat.states[beat.directoryRoute.at(-1)], 'ok');
    for (const [i, from] of beat.directoryRoute.slice(0, -1).entries()) {
      const to = beat.directoryRoute[i + 1];
      assert.ok(beat.edges.some(edge => edge.from === from && edge.to === to || edge.from === to && edge.to === from));
    }
  }
  assert.ok(steps.filter((_, i) => i !== 1 && i !== 2).every(step =>
    [step, ...step.reveal ?? []].every(beat => !beat.directoryRoute && !beat.listingMotion)));
});
