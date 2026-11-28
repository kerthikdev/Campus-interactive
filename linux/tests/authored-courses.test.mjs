import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import test from 'node:test';
import { SECTIONS } from '../src/sections.js';

test('every course section has an authored lesson and no placeholder text', async () => {
  const dir = new URL('../src/lessons/', import.meta.url);
  const files = (await readdir(dir)).filter(name => /^ch.*\.js$/.test(name));
  const chapters = await Promise.all(files.map(async name => (await import(new URL(name, dir))).default));
  const lessons = Object.assign({}, ...chapters);
  assert.equal(SECTIONS.length, 32);
  for (const [id] of SECTIONS) {
    assert.ok(lessons[id]?.steps.length, id + ' requires an authored lesson');
    assert.doesNotMatch(JSON.stringify(lessons[id].steps), /coming soon/i, id);
  }
});
