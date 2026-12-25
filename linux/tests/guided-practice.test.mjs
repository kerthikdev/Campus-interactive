import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SECTIONS } from '../src/sections.js';
import { guidedLabs, allGuidedLabs, guidedLabByTopic, guidedLabCatalog } from '../src/practice/guided-labs.js';
import { guidedProjects, guidedProjectByTopic } from '../src/practice/guided-projects.js';
import { gradeLab, openLab } from '../src/shell/checks.js';

const read = path => JSON.parse(readFileSync(new URL('../src/' + path, import.meta.url), 'utf8'));

test('each Theory section links to a discoverable guided lab and project', () => {
  const topics = SECTIONS.map(([id]) => id);
  assert.deepEqual(guidedLabs.map(({ section }) => section), topics);
  assert.deepEqual([...guidedProjectByTopic.keys()].sort(), [...topics].sort());
  const labs = [...guidedLabCatalog, ...read('practice/labs.json'), ...read('practice/legacy-labs.json')];
  assert.equal(new Set(labs.map(({ id }) => id)).size, labs.length);
  for (const topic of topics) assert.ok(labs.filter(lab => lab.topic === topic && !lab.brief).length >= 6, topic);
  const projects = [...guidedProjects, ...read('practice/projects.json'), ...read('practice-data/index.json').projects];
  assert.equal(new Set(projects.map(({ id }) => id)).size, projects.length);
  assert.equal(guidedProjects.filter(project => !project.extra).flatMap(project => project.sections).length, topics.length);
  for (const project of guidedProjects) {
    assert.equal(project.requirements.length, project.guidance.length, project.id);
    assert.ok(project.guidance.every(instruction => instruction.length > 30), project.id);
    assert.deepEqual(project.preparation.map(({ id }) => id),
      project.sections.map(section => guidedLabByTopic.get(section).id));
  }
});

for (const lab of allGuidedLabs) {
  test(lab.id + ' progresses in order and replays from a clean shell', () => {
    assert.equal(lab.goals.length, lab.solution.length);
    assert.equal(lab.hints.length, lab.goals.length);
    assert.equal(lab.checks.length, lab.goals.length);
    const shell = openLab(lab);
    assert.ok(gradeLab(lab, shell).every(passed => !passed));
    shell.run(lab.solution.at(-1));
    if (lab.id === 'lin-001-server-provisioning') {
      // The report is graded independently of the provisioning tasks.
      assert.deepEqual(gradeLab(lab, shell), lab.goals.map((_, i) => i === lab.goals.length - 1));
    } else {
      assert.equal(gradeLab(lab, shell).at(-1), false);
    }
    for (const run of [openLab(lab), openLab(lab)]) {
      lab.solution.forEach((command, index) => {
        assert.equal(lab.hints[index].at(-1), command);
        assert.equal(run.run(command).code, 0, command);
        assert.deepEqual(gradeLab(lab, run), lab.goals.map((_, goal) => goal <= index));
      });
    }
  });
}
