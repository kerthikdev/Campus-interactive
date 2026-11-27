import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { SECTIONS } from '../src/sections.js';
import { checkpointProgress, gradeLab, openLab } from '../src/shell/checks.js';

const read = (id) => JSON.parse(readFileSync(new URL('../src/practice-data/' + id + '.json', import.meta.url)));
const catalog = read('index');
const sections = SECTIONS.slice(0, 11);

test('all first eleven sections have a checkpoint and four to six daily tickets', () => {
  for (const [section] of sections) {
    const entries = read(section);
    const tasks = entries.filter(({ kind }) => kind === 'task');
    assert.ok(tasks.length >= 4 && tasks.length <= 6, section);
    assert.ok(tasks.filter(({ track }) => track === 'troubleshooting').length >= 2, section);
    const checkpoints = entries.filter(({ kind }) => kind === 'checkpoint');
    assert.equal(checkpoints.length, 1, section);
    assert.ok(checkpoints[0].goals.length >= 5 && checkpoints[0].goals.length <= 8, section);
  }
});

test('all first eleven section hint solutions and all capstone milestones solve in the virtual machine', () => {
  const seen = new Map();
  for (const [id] of sections) {
    for (const lab of read(id)) {
      seen.set(lab.id, lab);
      if (lab.mode === 'brief') continue;
      const shell = openLab(lab);
      let checkpoints = [];
      assert.equal(gradeLab(lab, shell).every(Boolean), false, lab.id);
      assert.equal(lab.hints.map(hint => hint.at(-1)).join('\n'), lab.solution.join('\n'), lab.id);
      for (const [i, command] of lab.solution.entries()) {
        const response = shell.run(command);
        assert.equal(response.code, lab.steps[i].exitCode, lab.id + ' · ' + command);
        if (lab.kind === 'capstone') checkpoints = checkpointProgress(lab, shell, checkpoints);
      }
      assert.deepEqual(lab.kind === 'capstone' ? checkpoints : gradeLab(lab, shell), lab.goals.map(() => true), lab.id);
      if (lab.kind) {
        const wrong = openLab(lab);
        const response = wrong.run(lab.commonMistake.command);
        assert.equal(response.code, lab.commonMistake.code, lab.id);
        const feedback = [response.err, response.out].filter(Boolean).join('\n');
        assert.ok(feedback.includes(lab.commonMistake.message), lab.id + ' · mistake feedback');
        const wrongResult = gradeLab(lab, wrong);
        assert.equal(wrongResult.every(Boolean), false, lab.id);
        assert.deepEqual(lab.commonMistake.unmetGoals, lab.goals.filter((_, i) => !wrongResult[i]), lab.id);
      }
      for (let variant = 0; variant < (lab.variantFixtures?.length ?? 0); variant++) {
        const variantShell = openLab(lab, variant);
        let progress = [];
        for (const command of lab.solution) {
          variantShell.run(command);
          progress = checkpointProgress(lab, variantShell, progress);
        }
        assert.deepEqual(progress, lab.goals.map(() => true), lab.id + ' variant ' + variant);
      }
    }
  }
  const capstones = catalog.projects.filter(({ kind }) => kind === 'capstone');
  assert.equal(capstones.length, 5);
  for (const project of capstones) {
    const lab = seen.get(project.stages[0].id);
    assert.ok(lab && project.stages.length >= 6 && project.stages.length <= 12, project.id);
    assert.deepEqual(project.stages.map(({ id, goal }) => [id, goal]), lab.goals.map((_, i) => [lab.id, i]));
  }
});

test('state grading accepts equivalent commands and rejects a printed imitation', () => {
  const lab = { fixtures: {}, checks: [{ kind: 'file', path: '/home/alex/work/id', fields: { type: 'file', mode: 'rw-------' } }] };
  const shell = openLab(lab);
  shell.run("echo 'work/id rw-------'");
  assert.deepEqual(gradeLab(lab, shell), [false]);
  shell.run('mkdir work; touch work/id; chmod u=rw,go= work/id');
  assert.deepEqual(gradeLab(lab, shell), [true]);
});

test('actual graded tasks accept equivalent syntax and check the output of the right tool', () => {
  const task = read('groups').find(({ id }) => id === 'work-groups-missing-membership');
  const shell = openLab(task);
  assert.equal(shell.run('sudo gpasswd -a priya dev').code, 0);
  assert.deepEqual(gradeLab(task, shell), [true]);
  const probe = read('basics').find(({ id }) => id === 'guided-basics-running-release');
  const probeShell = openLab(probe);
  probeShell.run('uname --release || echo 6.8.0-45-generic');
  assert.deepEqual(gradeLab(probe, probeShell), [false]);
  probeShell.run('uname --kernel-release');
  assert.deepEqual(gradeLab(probe, probeShell), [true]);
  const offboarding = read('users').find(({ id }) => id === 'work-users-offboard-priya');
  const offboardingShell = openLab(offboarding);
  for (const command of offboarding.solution) {
    offboardingShell.run(command.startsWith('sudo tar') ?
      'sudo tar -czf /home/alex/priya-home.tar.gz -C /home priya' : command);
  }
  assert.deepEqual(gradeLab(offboarding, offboardingShell), [true, true, true]);
});

test('checkpoint progression records successive milestones, including transient state', () => {
  const lab = { fixtures: {}, checks: [
    { kind: 'file', path: '/home/alex/demo', fields: { type: 'file' } },
    { kind: 'all', checks: [{ kind: 'file', path: '/home/alex/demo', absent: true },
      { kind: 'file', path: '/home/alex/done', fields: { type: 'file' } }] },
  ] };
  const shell = openLab(lab);
  assert.deepEqual(checkpointProgress(lab, shell, []), [false, false]);
  shell.run('touch demo');
  const first = checkpointProgress(lab, shell, []);
  assert.deepEqual(first, [true, false]);
  shell.run('mv demo done');
  const passed = checkpointProgress(lab, shell, first);
  assert.deepEqual(passed, [true, true]);
  shell.run('rm done');
  assert.deepEqual(checkpointProgress(lab, shell, passed), [true, false]);
});
