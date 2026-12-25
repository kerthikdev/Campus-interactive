import test from 'node:test';
import assert from 'node:assert/strict';
import {completion} from '../src/completion.js';

test('progress distinguishes an empty account from early activity', () => {
  assert.equal(completion(0,0),0);
  assert.equal(completion(0,2574),0);
  assert.equal(completion(2,2574),0.08);
});

test('only completed courses show 100 percent', () => {
  assert.equal(completion(2573,2574),99.9);
  assert.equal(completion(2574,2574),100);
  assert.equal(completion(3,4),75);
});
