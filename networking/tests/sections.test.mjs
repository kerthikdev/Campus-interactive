import test from 'node:test';
import assert from 'node:assert/strict';
import { SECTIONS } from '../src/sections.js';
import { CHAPTERS, LESSONS, GROUPS, DEEP_DIVES, lessonById, resolveStep } from '../src/course.js';

// The requested outline: [title, group, topic count], in sidebar order.
const OUTLINE = [
  ['Networking Fundamentals', 'basics', 14], ['OSI Model', 'basics', 14], ['TCP/IP Model', 'basics', 9],
  ['IP Addressing', 'basics', 18], ['Subnetting', 'basics', 13], ['Network Devices', 'basics', 16],
  ['Ethernet and Data Link Layer', 'basics', 14],
  ['Switching', 'core', 14], ['VLAN', 'core', 14], ['Routing', 'core', 15], ['Dynamic Routing Protocols', 'core', 18],
  ['TCP and UDP', 'core', 14], ['Ports and Protocols', 'core', 22], ['DNS (Domain Name System)', 'core', 23],
  ['DHCP', 'core', 13], ['ARP and ICMP', 'core', 15],
  ['Network Security', 'advanced', 20], ['Firewall Management', 'advanced', 16], ['NAT and PAT', 'advanced', 12],
  ['VPN and Tunneling', 'advanced', 13], ['Wireless Networking', 'advanced', 17], ['Load Balancing', 'advanced', 17],
  ['High Availability and Redundancy', 'advanced', 15], ['Network Protocols – Advanced', 'advanced', 18],
  ['Network Monitoring and Troubleshooting', 'advanced', 22], ['Network Hardware and Physical Layer', 'advanced', 20],
  ['WAN and Enterprise Networking', 'advanced', 12], ['Data Center Networking', 'advanced', 13],
  ['Cloud Networking', 'advanced', 21], ['DevOps and Kubernetes Networking', 'advanced', 29],
];

test('the course has the 30 requested sections, groups and topic counts, in order', () => {
  assert.equal(SECTIONS.length, 30);
  assert.deepEqual(SECTIONS.map(([, title, , group, , , topics]) => [title, group, topics.length]), OUTLINE);
  assert.deepEqual(GROUPS.map(([id]) => id), ['all', 'basics', 'core', 'advanced']);
  assert.equal(SECTIONS.reduce((n, s) => n + s[6].length, 0), 491);
});

test('ids are unique and every topic has a title and a description', () => {
  assert.equal(new Set(SECTIONS.map(s => s[0])).size, 30);
  for (const [id, , , , , cast, topics] of SECTIONS) {
    assert.equal(cast.length, 3, id);
    assert.equal(new Set(topics.map(([t]) => t)).size, topics.length, `duplicate topic in ${id}`);
    for (const [t, d] of topics) assert.ok(t && d && !d.endsWith('.'), `${id}: ${t}`);
  }
});

test('each section is one lesson: overview plus one step per topic, wired to the sidebar', () => {
  assert.equal(LESSONS.length, 30);
  LESSONS.forEach((lesson, i) => {
    const topics = SECTIONS[i][6];
    assert.equal(lesson.id, SECTIONS[i][0]);
    assert.equal(lesson.steps.length, topics.length + 1);
    assert.deepEqual(lesson.steps.slice(1).map(s => s.title), topics.map(([t]) => t));
    assert.deepEqual(CHAPTERS[i].items.map(([t, at]) => [t, lesson.steps[at].title]), topics.map(([t]) => [t, t]));
    assert.equal(CHAPTERS[i].number, String(i + 1).padStart(2, '0'));
    for (let k = 0; k < lesson.steps.length; k++) {
      const s = resolveStep(lesson, k);
      if (s.parts) { assert.ok(s.parts.every(part => part.scene && part.cast)); continue; }
      assert.ok(s.show.every(id => lesson.nodes[id]));
      assert.ok(s.edges.every(e => s.show.includes(e.from) && s.show.includes(e.to)));
    }
  });
});

test('HTTP and HTTPS walkthroughs are deep dives linked from Ports and Protocols', () => {
  const ports = lessonById('ports-protocols');
  for (const id of ['http', 'https']) {
    const deep = DEEP_DIVES.find(l => l.id === id);
    assert.ok(deep && lessonById(id) === deep);
    assert.equal(deep.deepOf.id, 'ports-protocols');
    assert.equal(ports.steps[deep.deepOf.step].deep.id, id);
    assert.equal(deep.chapter, ports.chapter);
  }
});
