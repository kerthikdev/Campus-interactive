import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { basicsDiagrams as theoryDiagrams } from '../src/practice/theory-diagram-maps/basics.js';
import { courseGuideSelection } from '../src/practice/course-guide-selection.js';
import foundations from '../src/lessons/ch01-foundations.js';

const read = path => JSON.parse(readFileSync(new URL('../src/' + path, import.meta.url)));
test('every Basics Theory page has a unique diagram with a valid source', () => {
  const guide = read('theory-data/foundations.json');
  const notes = read('practice/theory.json').find(module => module.id === 'basics');
  const selectedParts = courseGuideSelection.basics[0].slice(1);
  const routes = [
    ...guide.parts.filter(part => selectedParts.includes(part.id)).flatMap(part =>
      part.topics.map(topic => 'basics/guide/foundations/' + topic.route)),
    ...notes.topics.map(topic => 'basics/' + topic.id),
  ];
  assert.deepEqual(Object.keys(theoryDiagrams).filter(route => route.startsWith('basics/')).sort(), routes.sort());
  const signatures = new Set();
  for (const [route, diagram] of Object.entries(theoryDiagrams)) {
    assert.ok(diagram.title && diagram.caption, route);
    let signature;
    if (diagram.lesson === 'basics') {
      const step = foundations[diagram.lesson]?.steps[diagram.step];
      assert.ok(step?.beatLabels?.[diagram.beat], route);
      signature = [diagram.lesson, diagram.step, diagram.beat].join(':');
    } else if (diagram.lesson) {
      signature = [diagram.lesson, diagram.step, diagram.beat].join(':');
    } else {
      assert.ok(diagram.nodes.length >= 2, route);
      signature = JSON.stringify(diagram.nodes);
    }
    assert.ok(!signatures.has(signature), route);
    signatures.add(signature);
  }
});

test('every User Management Theory route has a distinct authored diagram', async () => {
  const { usersDiagrams } = await import('../src/practice/theory-diagram-maps/users.js');
  const guide = read('theory-data/m01.json');
  const notes = read('practice/theory.json').find(module => module.id === 'users');
  const routes = [
    ...Object.keys(guide.pages).map(route => 'users/guide/' + route),
    ...notes.topics.map(topic => 'users/' + topic.id),
  ];
  assert.deepEqual(Object.keys(usersDiagrams).sort(), routes.sort());
  const signatures = new Set();
  for (const [route, { title, caption, nodes }] of Object.entries(usersDiagrams)) {
    assert.ok(title && caption && nodes.length >= 2 && nodes.length <= 8, route);
    const signature = JSON.stringify(nodes);
    assert.ok(!signatures.has(signature), route);
    signatures.add(signature);
  }
});

test('Group Management covers its notes and the selected guide chapters', async () => {
  const { groupsDiagrams } = await import('../src/practice/theory-diagram-maps/groups.js');
  const { usersDiagrams } = await import('../src/practice/theory-diagram-maps/users.js');
  const [guideId, ...parts] = courseGuideSelection.groups[0];
  const guide = read('theory-data/' + guideId + '.json');
  const notes = read('practice/theory.json').find(module => module.id === 'groups');
  const guideRoutes = Object.keys(guide.pages).filter(route => parts.includes(route.split('/')[1]));
  assert.deepEqual(Object.keys(groupsDiagrams).sort(), [
    ...guideRoutes.map(route => 'groups/guide/' + route),
    ...notes.topics.map(topic => 'groups/' + topic.id),
  ].sort());
  for (const route of guideRoutes) {
    assert.equal(groupsDiagrams['groups/guide/' + route], usersDiagrams['users/guide/' + route]);
  }
  assert.equal(new Set(Object.values(groupsDiagrams).map(diagram => JSON.stringify(diagram.nodes))).size,
    Object.keys(groupsDiagrams).length);
});

test('File Permissions covers every Theory route with a distinct diagram', async () => {
  const { permissionsDiagrams } = await import('../src/practice/theory-diagram-maps/permissions.js');
  const [[guideId]] = courseGuideSelection.permissions;
  const guide = read('theory-data/' + guideId + '.json');
  const notes = read('practice/theory.json').find(module => module.id === 'permissions');
  assert.deepEqual(Object.keys(permissionsDiagrams).sort(), [
    ...Object.keys(guide.pages).map(route => 'permissions/guide/' + route),
    ...notes.topics.map(topic => 'permissions/' + topic.id),
  ].sort());
  const signatures = new Set();
  for (const [route, { title, caption, nodes }] of Object.entries(permissionsDiagrams)) {
    assert.ok(title && caption && nodes.length >= 2 && nodes.length <= 8, route);
    const signature = JSON.stringify(nodes);
    assert.ok(!signatures.has(signature), route);
    signatures.add(signature);
  }
});

test('LVM diagrams cover the selected storage guide chapters and all LVM notes', async () => {
  const { lvmDiagrams } = await import('../src/practice/theory-diagram-maps/lvm.js');
  const [[guideId, ...parts]] = courseGuideSelection.lvm;
  const guide = read('theory-data/' + guideId + '.json');
  const notes = read('practice/theory.json').find(module => module.id === 'lvm');
  assert.deepEqual(Object.keys(lvmDiagrams).sort(), [
    ...Object.keys(guide.pages).filter(route => parts.includes(route.split('/')[1]))
      .map(route => 'lvm/guide/' + route),
    ...notes.topics.map(topic => 'lvm/' + topic.id),
  ].sort());
  const signatures = new Set();
  for (const [route, { title, caption, nodes }] of Object.entries(lvmDiagrams)) {
    assert.ok(title && caption && nodes.length >= 2 && nodes.length <= 8, route);
    const signature = JSON.stringify(nodes);
    assert.ok(!signatures.has(signature), route);
    signatures.add(signature);
  }
});

for (const section of ['monitoring', 'security', 'firewall', 'boot', 'kernel', 'swap',
  'backup', 'text', 'env', 'troubleshooting', 'webserver', 'namespaces', 'cgroups', 'containers', 'automation', 'scheduling', 'logs', 'scripting']) {
  test(`${section} diagrams cover every masterclass and notes route`, async () => {
    const diagrams = (await import(`../src/practice/theory-diagram-maps/${section}.js`))[`${section}Diagrams`];
    const guide = read(`theory-data/${section}.json`);
    const notes = read('practice/theory.json').find(module => module.id === section);
    const selectedGuides = (courseGuideSelection[section] ?? []).flatMap(([id, ...parts]) =>
      Object.keys(read(`theory-data/${id}.json`).pages)
        .filter(route => !parts.length || parts.includes(route.split('/')[1]))
        .map(route => `${section}/guide/${route}`));
    assert.deepEqual(Object.keys(diagrams).sort(), [
      ...guide.parts.flatMap(part => part.topics.map(topic => topic.route)),
      ...selectedGuides,
      ...(notes?.topics ?? [{ id: "overview" }]).map(topic => `${section}/${topic.id}`),
    ].sort());
    const signatures = new Set();
    for (const [route, { title, caption, nodes }] of Object.entries(diagrams)) {
      assert.ok(title && caption && nodes.length >= 2 && nodes.length <= 8, route);
      const signature = JSON.stringify(nodes);
      assert.ok(!signatures.has(signature), route);
      signatures.add(signature);
    }
  });
}

test('explicit comparison paths are numbered independently and have room for links', async () => {
  const { authoredScene } = await import('../src/practice/theory-diagram-scene.js');
  const { bootDiagrams } = await import('../src/practice/theory-diagram-maps/boot.js');
  const diagram = bootDiagrams['boot/masterclass/chapter-2'];
  const [lesson, step] = authoredScene(diagram);
  assert.deepEqual(step.edges, [
    { from: 'node0', to: 'node1', label: '1', tone: 'theory-step' },
    { from: 'node2', to: 'node3', label: '1', tone: 'theory-step' },
  ]);
  assert.ok(lesson.nodes.node1.x - lesson.nodes.node0.x > 5);
  assert.notDeepEqual(lesson.nodes.node0, lesson.nodes.node2);
  assert.deepEqual(authoredScene({ nodes: diagram.nodes })[1].edges, []);
});
