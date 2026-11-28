import assert from 'node:assert/strict';
import test from 'node:test';
import { lessonById } from '../src/course.js';
import { iso } from '../src/stage.js';

const topics = {
  jenkins: ['Overview', 'Install', 'Jenkinsfile', 'Agents', 'Credentials', 'Shared libraries', 'Recap'],
  'github-actions': ['Overview', 'Workflow file', 'Actions', 'Secrets', 'Matrix', 'Reusable', 'Recap'],
  'gitlab-ci': ['Overview', 'Stages', 'Runners', 'Rules', 'Environments', 'Recap'],
  'other-ci-tools': ['Overview', 'CircleCI', 'Azure DevOps', 'Bitbucket Pipelines', 'Tekton and Argo Workflows', 'Choosing a tool', 'Recap'],
  'pipeline-as-code': ['Overview', 'YAML essentials', 'Templates, includes and anchors', 'Linting pipelines', 'Running pipelines locally', 'Recap'],
};

const githubFirstBeat = {
  Overview: 'Unchecked', 'Workflow file': 'Race', Actions: 'Moving ref', Secrets: 'No secret',
  Matrix: 'Gap', Reusable: 'Drift', Recap: 'Failure',
};
const gitlabFirstBeat = {
  Overview: 'No pipeline', Stages: 'Slow path', Runners: 'Stuck',
  Rules: 'Wrong deploy', Environments: 'Collision', Recap: 'Failure',
};
const otherToolsFirstBeat = {
  Overview: 'Copy fails', CircleCI: 'Early deploy', 'Azure DevOps': 'No agent',
  'Bitbucket Pipelines': 'Untested', 'Tekton and Argo Workflows': 'Files lost',
  'Choosing a tool': 'Blocked', Recap: 'Failure',
};

for (const [id, labels] of Object.entries(topics)) {
  const lesson = lessonById(id);
  if (!lesson.interactiveDiagram) continue;
  test(`${id} keeps the existing routes and step labels`, () => {
    assert.deepEqual(lesson.steps.map(step => step.short), labels);
  });
  for (const step of lesson.steps) {
    test(`${id}/${step.short} teaches a failure, recovery and verification`, () => {
      const frames = [step, ...step.reveal];
      assert.equal(frames.length, 6);
      const firstBeat = {
        'github-actions': githubFirstBeat, 'gitlab-ci': gitlabFirstBeat, 'other-ci-tools': otherToolsFirstBeat,
      }[id]?.[step.short];
      assert.equal(step.beatLabels[0], firstBeat ?? 'Error');
      assert.equal(step.metrics.status.tone, 'bad');
      assert.ok(Object.entries(step.badges).some(([node, badge]) => badge.text && step.states[node] === 'down'));
      assert.equal(frames.at(-1).metrics.status.tone, 'good');
      assert.equal(new Set(frames.map(frame => frame.metrics.status.v)).size, frames.length);
      assert.ok(frames.some(frame => frame.show.length >= 5));
      const visible = new Set(frames.flatMap(frame => frame.show));
      const rows = new Set([...visible].map(id => {
        const { x, y } = lesson.nodes[id];
        return Math.round(iso(x, y)[1]);
      }));
      assert.deepEqual([...rows].sort((a, b) => a - b), firstBeat ? [-105, 105] : [-108, 108]);
      const prefixes = new Set();
      for (const [i, frame] of frames.entries()) {
        assert.equal(frame.after ?? 0, i * 2600);
        assert.ok(frame.caption.startsWith(`<b>${i + 1} · ${step.beatLabels[i]}</b>`));
        const lines = frame.panels[0].lines;
        assert.ok(lines.length <= 8);
        assert.match(lines[1], /^# Example output · checkout 1\.4\.1/);
        assert.equal(lines.filter(line => line.startsWith('$ ')).length, 1);
        assert.ok(step.commandGuide[lines[0].slice(2)]?.length > 30);
        prefixes.add(lines[0].slice(2));
        for (const { path } of frame.flows) {
          for (const [index, from] of path.slice(0, -1).entries()) {
            assert.ok(frame.edges.some(edge => edge.from === from && edge.to === path[index + 1]));
          }
        }
      }
      assert.ok(step.panels[0].lines.some(line => line.startsWith('! ')));
      assert.deepEqual(Object.keys(step.commandGuide), [...prefixes]);
    });
  }
}

test('the Jenkins recap follows the five release checks in order', () => {
  const recap = lessonById('jenkins').steps.at(-1);
  assert.equal(recap.callout.text, 'Reviewed code, eligible agent, scoped secret, pinned library, checked result.');
  assert.deepEqual(recap.beatLabels, ['Error', 'Review', 'Agent', 'Bind', 'Library', 'Verify']);
});

test('GitLab runner registration uses its authentication token and project-side tags', () => {
  const runners = lessonById('gitlab-ci').steps.find(step => step.short === 'Runners');
  const registration = Object.keys(runners.commandGuide).find(command => command.startsWith('gitlab-runner register'));
  assert.match(registration, /--token "\$RUNNER_TOKEN"/);
  assert.doesNotMatch(registration, /--tag-list|--registration-token/);
  assert.ok(runners.reveal.some(frame => frame.panels[0].lines.includes('tags: [docker, private]')));
});

test('the tool comparison supplies configuration, execution, reuse and hosting for each tool', () => {
  const { comparison } = lessonById('other-ci-tools').steps.find(step => step.short === 'Choosing a tool');
  assert.deepEqual(comparison.columns, ['Tool', 'Configuration', 'Runner term', 'Reuse', 'Hosting']);
  assert.deepEqual(comparison.rows.map(([tool]) => tool),
    ['CircleCI', 'Azure Pipelines', 'Bitbucket Pipelines', 'Tekton', 'Argo Workflows']);
  assert.ok(comparison.rows.every(row => row.length === comparison.columns.length && row.every(Boolean)));
});

test('GitHub Actions reveals the six storyboard nodes in snake order and highlights documented YAML', () => {
  const lesson = lessonById('github-actions');
  assert.equal(lesson.steps.length,7);
  const expectedSlots = [[-230,-105],[0,-105],[230,-105],[230,105],[0,105],[-230,105]];
  for (const step of lesson.steps) {
    const frames = [step, ...step.reveal];
    const introduced = frames.map(frame => frame.show.at(-1));
    assert.equal(new Set(introduced).size,6,step.short);
    for (const [index, frame] of frames.entries()) {
      assert.deepEqual(frame.show,introduced.slice(0,index+1),step.short);
      const {x,y} = lesson.nodes[introduced[index]];
      assert.deepEqual(iso(x,y).map(Math.round),expectedSlots[index],step.short);
      for (const i of frame.panels[0].highlights ?? []) {
        assert.ok(i>=2 && i<frame.panels[0].lines.length);
      }
      const yaml = step.nodeYaml[introduced[index]];
      if (yaml) assert.ok(yaml.key && yaml.explanation.length>30);
    }
    for (const metric of ['event','stage','status','time']) {
      assert.equal(new Set(frames.map(frame => JSON.stringify(frame.metrics[metric]))).size,6,step.short);
    }
    assert.ok(frames.some(frame => frame.panels[0].highlights?.length),step.short);
  }
  const recap=lesson.steps.at(-1);
  assert.equal(recap.title,'From pull request to safe deploy');
  assert.equal(recap.callout.text,'Ordered jobs, pinned actions, protected secrets, tested versions, checked result.');
});

test('GitLab CI teaches each fix in a six-node snake with current YAML and a distinct omitted job', () => {
  const lesson = lessonById('gitlab-ci');
  assert.equal(lesson.steps.length, 6);
  const slots = [[-230, -105], [0, -105], [230, -105], [230, 105], [0, 105], [-230, 105]];
  for (const step of lesson.steps) {
    const frames = [step, ...step.reveal];
    const introduced = frames.map(frame => frame.show.at(-1));
    assert.equal(new Set(introduced).size, slots.length, step.short);
    assert.ok(step.changes.length >= 1 && step.changes.length <= 3, step.short);
    assert.ok(frames.some(frame => frame.panels[0].highlights?.length), step.short);
    for (const [index, frame] of frames.entries()) {
      assert.deepEqual(frame.show, introduced.slice(0, index + 1), step.short);
      const { x, y } = lesson.nodes[introduced[index]];
      assert.deepEqual(iso(x, y).map(Math.round), slots[index], step.short);
      for (const line of frame.panels[0].highlights ?? []) {
        assert.ok(line >= 2 && line < frame.panels[0].lines.length, step.short);
        assert.ok(step.nodeYaml[introduced[index]].explanation.length > 30, step.short);
      }
    }
    for (const metric of ['event', 'stage', 'status', 'time']) {
      assert.equal(new Set(frames.map(frame => frame.metrics[metric].v ?? frame.metrics[metric])).size, 6, step.short);
    }
  }
  const rules = lesson.steps.find(step => step.short === 'Rules');
  const [feature, main] = rules.reveal.slice(-2);
  const omitted = feature.show.at(-1);
  assert.equal(feature.states[omitted], 'omitted');
  assert.equal(main.states[omitted], 'omitted');
  assert.equal(main.states[main.show.at(-1)], 'ok');
  assert.ok([feature, main].every(frame => frame.flows.every(flow => !flow.path.includes(omitted))));
  assert.equal(lesson.steps.at(-1).title, 'From push to tracked deploy');
});

test('Other CI/CD Tools reveals seven six-beat stories with named examples and independent Kubernetes lanes', () => {
  const lesson = lessonById('other-ci-tools');
  assert.equal(lesson.steps.length, 7);
  const slots = [[-230, -105], [0, -105], [230, -105], [230, 105], [0, 105], [-230, 105]];
  for (const step of lesson.steps) {
    const frames = [step, ...step.reveal];
    const introduced = frames.map(frame => frame.show.at(-1));
    assert.equal(new Set(introduced).size, 6, step.short);
    assert.ok(step.changes.length >= 1 && step.changes.length <= 3, step.short);
    for (const [index, frame] of frames.entries()) {
      assert.deepEqual(frame.show, introduced.slice(0, index + 1), step.short);
      const { x, y } = lesson.nodes[introduced[index]];
      assert.deepEqual(iso(x, y).map(Math.round), slots[index], step.short);
      const { lines, title, highlights } = frame.panels[0];
      if (!highlights?.length) continue;
      assert.match(title, /^Example transcript · [\w./-]+\.ya?ml$/);
      assert.ok(highlights.every(line => line >= 2 && line < lines.length));
      assert.ok(step.nodeYaml[introduced[index]].explanation.length > 30);
    }
    for (const metric of ['event', 'stage', 'status', 'time']) {
      assert.equal(new Set(frames.map(frame => frame.metrics[metric].v ?? frame.metrics[metric])).size, 6, step.short);
    }
  }
  for (const step of lesson.steps.slice(0, 5)) {
    assert.ok(step.reveal.some(frame => frame.panels[0].highlights?.length), step.short);
  }
  const engines = lesson.steps.find(step => step.short === 'Tekton and Argo Workflows');
  const final = engines.reveal.at(-1);
  const tekton = final.show.slice(0, 3);
  const argo = final.show.slice(3);
  assert.equal(lesson.nodes[tekton[0]].sub, 'Tekton');
  assert.equal(lesson.nodes[argo[0]].sub, 'Argo');
  assert.deepEqual(final.edges.map(edge => [edge.from, edge.to]),
    [[tekton[0], tekton[1]], [tekton[1], tekton[2]], [argo[0], argo[1]], [argo[1], argo[2]]]);
  assert.equal(lesson.steps.at(-1).title, 'Carry the same evidence between tools');
});
