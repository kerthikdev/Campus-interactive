import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { topicOrder, orderedSteps, topicRoute, topicTheoryRoute, migrateStep, migrateLabLink, promotedLabTopics } from '../src/lesson-order.js';
import { SECTIONS } from '../src/sections.js';
import { openLab, gradeLab } from '../src/shell/checks.js';
import { progress } from '../src/store.js';
import { expandLesson } from '../src/lessons/_expanded.js';
import ch01 from '../src/lessons/ch01-foundations.js';
import ch02 from '../src/lessons/ch02-users.js';
import ch03 from '../src/lessons/ch03-processes.js';
import ch04 from '../src/lessons/ch04-storage.js';

const base = { ...ch01, ...ch02, ...ch03, ...ch04 };
const theoryPages = readSupplementaryPages();
function readSupplementaryPages() {
  return Object.assign({}, ...Object.values(JSON.parse(readFileSync(
    new URL('../src/theory-data/supplements.json', import.meta.url)))));
}


const read = (name, dir = 'practice-data') => JSON.parse(readFileSync(new URL('../src/' + dir + '/' + name + '.json', import.meta.url)));
const theory = read('index', 'theory-data').modules.flatMap(module => module.parts.flatMap(part => part.topics.map(topic => topic.route)));

for (const [section, additions] of Object.entries(topicOrder)) {
  test(section + ' new topics have individual routes, matching theory and three gradable lab modes', () => {
    const sidebar = SECTIONS.find(([id]) => id === section)[2];
    assert.equal(sidebar.length, orderedSteps(section).length - 1);
    assert.equal(sidebar.at(-1)[0], 'Recap');
    const labs = read(section);
    const expanded = expandLesson(section, base[section]);
    assert.deepEqual(expanded.learn.map(entry => entry.at), expanded.steps.map((_, i) => i));
    for (const [label, step] of sidebar) {
      const link = '#/' + section + '/' + (step + 1);
      assert.ok(labs.filter(lab => lab.learnLink === link && lab.mode !== 'brief').length >= 3, label);
    }
    for (const lab of labs.filter(lab => lab.learnLinkBeforeTopics)) {
      assert.equal(lab.learnLink, migrateLabLink(lab.id, lab.learnLinkBeforeTopics), lab.id);
      const old = Number(lab.learnLinkBeforeTopics.split('/').at(-1)) - 1;
      const current = Number(lab.learnLink.split('/').at(-1)) - 1;
      const companion = promotedLabTopics[lab.id] || section === 'permissions' && old === 5;
      if (!companion) assert.equal(expanded.steps[current].short, base[section].steps[old].short, lab.id);
    }
    for (const [, id, label, theoryRoute] of additions) {
      const link = topicRoute(section, id);
      assert.equal(sidebar[Number(link.split('/').at(-1)) - 2][0], label);
      assert.ok(theory.includes(theoryRoute), theoryRoute);
      const step = expanded.steps[Number(link.split('/').at(-1)) - 1];
      assert.equal(step.title, label);
      assert.equal(step.theory, topicTheoryRoute(section, id));
      assert.ok(theoryPages[step.theory].html.includes('href="' + link + '"'));
      assert.ok(step.body.length >= 2 && step.body.length <= 3);
      assert.equal(step.reveal.length, 3);
      assert.equal(new Set(step.beatLabels).size, 4);
      const frames = [step, ...step.reveal];
      for (const [number, frame] of frames.entries()) {
        assert.equal(frame.after ?? 0, number * 3000);
        assert.match(frame.caption, new RegExp('^<b>' + (number + 1) + ' · .+</b> — '));
        assert.ok(frame.show.every(key => expanded.nodes[key]) && frame.show.includes('you') && frame.show.includes('shell'));
        assert.ok(frame.panels[0].lines.length <= 6 && frame.panels[0].lines[0].startsWith('$ '));
      }
      const matching = labs.filter(lab => lab.source === 'subtopic' && lab.learnLink === link);
      assert.deepEqual(matching.map(lab => lab.track), ['guided', 'independent', 'troubleshooting'], link);
      for (const lab of matching) {
        const shell = openLab(lab);
        assert.ok(!gradeLab(lab, shell).every(Boolean), lab.id);
        for (const command of lab.solution) shell.run(command);
        assert.ok(gradeLab(lab, shell).every(Boolean), lab.id);
      }
    }
  });
}

test('progress from old step numbers migrates once and keeps lab sessions', () => {
  const data = new Map([['lx:progress', JSON.stringify({ users: 5, filesWithOverview: 7, groupsWithRecap: 6, lvm: 4 })],
    ['lx:lab-session:existing', JSON.stringify({ entered: ['pwd'] })]]);
  const previous = globalThis.localStorage;
  globalThis.localStorage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
  try {
    assert.deepEqual(progress.all(), { users: migrateStep('users', 5), files: migrateStep('files', 7), groups: migrateStep('groups', 6), lvm: 4 });
    progress.mark('users', migrateStep('users', 6));
    assert.equal(progress.reached('users'), migrateStep('users', 6));
    assert.equal(progress.reached('files'), migrateStep('files', 7));
    assert.equal(data.get('lx:lab-session:existing'), '{"entered":["pwd"]}');
  } finally {
    globalThis.localStorage = previous;
  }
});
