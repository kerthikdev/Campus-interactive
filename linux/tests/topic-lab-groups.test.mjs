import test from 'node:test';
import assert from 'node:assert/strict';
import { groupTopicLabs } from '../src/practice/topic-lab-groups.js';

test('topic lab grouping uses the detailed lesson link and orders steps ahead of unmatched labs', () => {
  const lesson = { id: 'basics', steps: [{ title: 'First' }, { title: 'Second' }] };
  const labs = [
    { id: 'step-two', step: 2 }, { id: 'canonical', step: 2 }, { id: 'unlinked' }, { id: 'wrong-topic', step: 1 },
  ];
  const details = [
    { id: 'canonical', learnLink: '#/basics/1', scenario: 'Real scenario' },
    { id: 'wrong-topic', learnLink: '#/commands/1' },
  ];
  const groups = groupTopicLabs(labs, details, lesson);
  assert.deepEqual(groups.map(({ step }) => step), [1, 2, 0]);
  assert.deepEqual(groups.map(group => group.labs.map(({ id }) => id)),
    [['canonical'], ['step-two'], ['unlinked', 'wrong-topic']]);
  assert.deepEqual(groups.flatMap(group => group.labs.map(({ id }) => id)).sort(), labs.map(({ id }) => id).sort());
  assert.equal(groups[0].labs[0].description, 'Real scenario');
});

test('every Linux topic groups its catalog labs exactly once in ascending lesson order', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  const { SECTIONS } = await import('../src/sections.js');
  const read = name => {
    const file = new URL('../src/' + name + '.json', import.meta.url);
    return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
  };
  const { guidedLabCatalog, guidedLabByTopic } = await import('../src/practice/guided-labs.js');
  const rows = [...guidedLabCatalog, ...read('practice/labs'), ...read('practice/legacy-labs')];
  for (const [id, title, items] of SECTIONS) {
    const labs = rows.filter(lab => lab.topic === id);
    const length = Math.max(0, ...items.map(([, index]) => index)) + 1;
    const lesson = { id, steps: Array.from({ length }, () => ({ title })) };
    const groups = groupTopicLabs(labs, read('practice-data/' + id), lesson);
    assert.deepEqual(groups.flatMap(group => group.labs.map(lab => lab.id)).sort(),
      labs.map(lab => lab.id).sort(), id);
    assert.equal(new Set(labs.map(lab => lab.id)).size, labs.length, id);
    assert.ok(groups.find(group => group.step === 1)?.labs.some(lab => lab.id === guidedLabByTopic.get(id)?.id), id);
    const numbered = groups.map(group => group.step).filter(Boolean);
    assert.deepEqual(numbered, [...numbered].sort((a, b) => a - b), id);
    assert.ok(groups.findIndex(group => group.step === 0) === -1 || groups.at(-1).step === 0, id);
  }
});
