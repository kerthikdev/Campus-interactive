import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { bibleHref } from '../../shared/course/navigation.js';

const syllabus = JSON.parse(readFileSync(new URL('../src/bible/syllabus.json', import.meta.url)));
test('Linux syllabus preserves the approved 24-domain, 400-topic sequence', () => {
  const [linux] = syllabus;
  assert.equal(linux.id, 'linux');
  assert.equal(linux.number, 1);
  assert.deepEqual(linux.domains.map(domain => domain.number), Array.from({ length: 24 }, (_, i) => i + 1));
  assert.equal(linux.domains.flatMap(domain => domain.topics).length, 400);
  const originalSequence = linux.domains.map(domain => [domain.number, domain.title, domain.topics.map(topic => topic.title)]);
  assert.equal(createHash('sha256').update(JSON.stringify(originalSequence)).digest('hex'), '2e2e6ccdcf03e150041e211d7964ae73616406b07059d54e0c9456848b19f1d8');
});

test('Networking syllabus preserves all 30 domains and 491 topics in order', () => {
  const networking = syllabus.find(course => course.id === 'networking');
  assert.equal(networking.number, 2);
  assert.equal(networking.domains.length, 30);
  assert.equal(networking.domains.flatMap(domain => domain.topics).length, 491);
  const sequence = networking.domains.map(domain => [domain.number, domain.title, domain.topics.map(topic => topic.title)]);
  assert.equal(createHash('sha256').update(JSON.stringify(sequence)).digest('hex'), 'd58a57ead6dca3673a1619b7508a8b2fe9aa203e07c2950b373943c6511f35e2');
});

test('Git & GitHub preserves all 25 domains and 376 topics in source order', () => {
  const git = syllabus.find(course => course.id === 'git');
  assert.equal(git.number, 3);
  assert.equal(git.domains.length, 25);
  assert.equal(git.domains.flatMap(domain => domain.topics).length, 376);
  const sequence = git.domains.map(domain => [domain.number, domain.title, domain.topics.map(topic => topic.title)]);
  assert.equal(createHash('sha256').update(JSON.stringify(sequence)).digest('hex'), '43bcf534371d31b6758b4d647044460955fefac0dda4e4d3037086660d9d6007');
});

test('Shell Scripting preserves all 25 domains and 409 topics in source order', () => {
  const course = syllabus.find(item => item.id === 'shell-scripting');
  assert.equal(course.number, 4);
  assert.equal(course.domains.length, 25);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 409);
  const sequence = course.domains.map(domain => [domain.number, domain.title, domain.topics.map(topic => topic.title)]);
  assert.equal(createHash('sha256').update(JSON.stringify(sequence)).digest('hex'), '24763aef7e2b89b4c906855cf509b0a794ff4b8868e460a4a60e4d9d48eade96');
});

test('Python for DevOps preserves all 30 domains and 480 topics in source order', () => {
  const course = syllabus.find(item => item.id === 'python');
  assert.equal(course.number, 5);
  assert.equal(course.domains.length, 30);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 480);
  const sequence = course.domains.map(domain => [domain.number, domain.title, domain.topics.map(topic => topic.title)]);
  assert.equal(createHash('sha256').update(JSON.stringify(sequence)).digest('hex'), '1dfdfe346c887a0c65c6a3f87f76ebd568e0ea8b7961f7d9c59fcc1313d7a095');
});

test('CI/CD preserves all 30 domains and 472 topics in source order', () => {
  const course = syllabus.find(item => item.id === 'cicd');
  assert.equal(course.number, 6);
  assert.equal(course.domains.length, 30);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 472);
  const sequence = course.domains.map(domain => [domain.number, domain.title, domain.topics.map(topic => topic.title)]);
  assert.equal(createHash('sha256').update(JSON.stringify(sequence)).digest('hex'), 'ef0b788286cd2c669a810a9c7dea6cb5eaa1ce3be24dadc196d3e10d4c0f70c8');
});

test('Docker preserves all 30 domains, 446 topics, project headings and notes in source order', () => {
  const course = syllabus.find(item => item.id === 'docker');
  assert.equal(course.number, 7);
  assert.equal(course.domains.length, 30);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 446);
  const sequence = course.domains.map(domain => [domain.number, domain.title, domain.topics.map(topic => [topic.title, topic.group ?? null]), domain.note ?? null]);
  assert.equal(createHash('sha256').update(JSON.stringify(sequence)).digest('hex'), '45a0bec5e608caf1374a5eef3c7ba3c425e7b95f032f9e4d6e618d5cfcbae431');
});

test('Docker Compose preserves its 30 domains, checklist and supporting examples', () => {
  const course = syllabus.find(item => item.id === 'docker-compose');
  assert.equal(course.number, 8);
  assert.equal(course.domains.length, 30);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 405);
  assert.equal(createHash('sha256').update(JSON.stringify(course.domains)).digest('hex'), '5f9eed4e2d77bd56ac3e07dfcf53291cceca0dd38d4b506dfe5ef79034eaaa94');
});

test('Kubernetes preserves its overview and all 35 domains and 570 checklist items', () => {
  const course = syllabus.find(item => item.id === 'kubernetes');
  assert.equal(course.number, 9);
  assert.equal(course.domains.length, 35);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 570);
  assert.equal(createHash('sha256').update(JSON.stringify([course.intro, course.domains])).digest('hex'), '98eb4f81d2ee620a395f23bd64a56be3e8173c7d3673f830ae56126da6a8a843');
});

test('Helm preserves its overview and all 30 domains and 475 checklist items', () => {
  const course = syllabus.find(item => item.id === 'helm');
  assert.equal(course.number, 10);
  assert.equal(course.domains.length, 30);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 475);
  assert.equal(createHash('sha256').update(JSON.stringify([course.intro, course.domains])).digest('hex'), 'bba088183eb2020fcac55e2b290992ed8157e2b07225b122689189b397349f5b');
});

test('AWS preserves its overview, 40 domains and 879 checklist items', () => {
  const course = syllabus.find(item => item.id === 'aws');
  assert.equal(course.number, 11);
  assert.equal(course.domains.length, 40);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 879);
  assert.equal(createHash('sha256').update(JSON.stringify([course.intro, course.domains])).digest('hex'), 'eb9d74957b081f5746bb5d0ff9dffd28b5bc985db73d63eae5d71fcfdd8ca6d5');
});

test('Terraform preserves its overview, 40 domains and 736 checklist items', () => {
  const course = syllabus.find(item => item.id === 'terraform');
  assert.equal(course.number, 12);
  assert.equal(course.domains.length, 40);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 736);
  assert.equal(createHash('sha256').update(JSON.stringify([course.intro, course.domains])).digest('hex'), 'afc89fb698a17f9f8e83aac06ee88b479c7da81ecba554f1824509332888f178');
});

test('Ansible preserves its overview, 40 domains and 731 checklist items', () => {
  const course = syllabus.find(item => item.id === 'ansible');
  assert.equal(course.number, 13);
  assert.equal(course.domains.length, 40);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 731);
  assert.equal(createHash('sha256').update(JSON.stringify([course.intro, course.domains])).digest('hex'), '08fbc6d1cce07b2458a709b52e7d6a05d60f39f55a1515fca648b71a29221d01');
});

test('Monitoring and Observability preserves its overview, 40 domains and 787 checklist items', () => {
  const course = syllabus.find(item => item.id === 'monitoring');
  assert.equal(course.number, 14);
  assert.equal(course.domains.length, 40);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 787);
  assert.equal(createHash('sha256').update(JSON.stringify([course.intro, course.domains])).digest('hex'), '27b96f747dd8535857a0c26388b6536b21153da9202ea7aa3efdf4f8aec2a9f9');
});

test('Logging and Distributed Tracing preserves 40 domains, 825 topics and source examples', () => {
  const course = syllabus.find(item => item.id === 'logging-tracing');
  assert.equal(course.number, 15);
  assert.equal(course.domains.length, 40);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 825);
  assert.equal(createHash('sha256').update(JSON.stringify(course.domains)).digest('hex'), '8372571e7e34100d22c33c0ea1d4d8ca6052841b6799d13c1bc2a0bdf2943926');
});

test('DevSecOps preserves 45 domains, 984 checklist items and source examples', () => {
  const course = syllabus.find(item => item.id === 'security-secrets');
  assert.equal(course.number, 16);
  assert.equal(course.domains.length, 45);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 984);
  assert.equal(createHash('sha256').update(JSON.stringify(course.domains)).digest('hex'), 'acc4f315737753ca54957b375bc77511c18dfa4fde7082518c835ffbf76fa7a4');
});

test('Performance Testing preserves 25 domains, 449 checklist items and project descriptions', () => {
  const course = syllabus.find(item => item.id === 'performance-testing');
  assert.equal(course.number, 17);
  assert.equal(course.domains.length, 25);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 449);
  assert.equal(createHash('sha256').update(JSON.stringify(course.domains)).digest('hex'), 'd4c415b1e6defc365d907d29a68a2024e872cf62d581c6d0bece99917e639a52');
});

test('GitOps preserves 27 domains, 467 checklist items and source examples', () => {
  const course = syllabus.find(item => item.id === 'gitops');
  assert.equal(course.number, 18);
  assert.equal(course.domains.length, 27);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 467);
  assert.equal(createHash('sha256').update(JSON.stringify(course.domains)).digest('hex'), '32f8cd7fc5a41ab87449622bdcf8be3eb6e2a9ada796c6ca3101effe392c6b7d');
});

test('Service Mesh preserves 32 domains, 640 checklist items and source references', () => {
  const course = syllabus.find(item => item.id === 'service-mesh');
  assert.equal(course.number, 19);
  assert.equal(course.domains.length, 32);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 640);
  assert.equal(createHash('sha256').update(JSON.stringify(course.domains)).digest('hex'), 'c53247a6f7c1094983eb1c8705d346d5b8eff3a7b0a28863ff13f638979d759a');
});

test('Chaos Engineering preserves 32 domains, 670 checklist items and source references', () => {
  const course = syllabus.find(item => item.id === 'chaos-engineering');
  assert.equal(course.number, 20);
  assert.equal(course.domains.length, 32);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 670);
  assert.equal(createHash('sha256').update(JSON.stringify(course.domains)).digest('hex'), '3334e3e7d157612b39df47f71bb722a3b1fbd84583f66d3ad0733592741631c7');
});


test('OT syllabus matches the OT learning path in order', async () => {
  const { SECTIONS } = await import('../../dashboard/ot/sections.js');
  const course = syllabus.find(item => item.id === 'ot');
  assert.equal(course.number, 21);
  assert.equal(course.domains.length, 30);
  assert.equal(course.domains.flatMap(domain => domain.topics).length, 331);
  assert.deepEqual(course.domains.map(domain => [domain.title, domain.topics.map(topic => topic.title)]),
    SECTIONS.map(([, title, , , , , topics]) => [title, topics.map(([name]) => name)]));
  assert.equal(bibleHref('ot'), '../linux/#/bible/ot');
});

test('the shared Bible links open the authored syllabus or the Bible overview', () => {
  for (const { id } of syllabus) {
    const route = id === 'linux' ? '#/bible' : '#/bible/' + id;
    assert.equal(bibleHref(id), '../linux/' + route, id);
  }
  for (const id of ['ai', 'cloud', 'sre', 'sre-concepts', 'system-design']) {
    assert.equal(bibleHref(id), '../linux/#/bible', id);
  }
});
