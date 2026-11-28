import assert from 'node:assert/strict';
import test from 'node:test';
import { OUTLINES } from '../src/outlines.js';
import { scripting } from '../src/lessons/_scripting.js';
import schedulingChapter from '../src/lessons/ch09-scheduling.js';
import logsChapter from '../src/lessons/ch10-logs.js';

import monitoringChapter from '../src/lessons/ch11-monitoring.js';
import securityChapter from '../src/lessons/ch12-security.js';
import firewallChapter from '../src/lessons/ch13-firewall.js';

import bootChapter from '../src/lessons/ch14-boot.js';
import kernelChapter from '../src/lessons/ch15-kernel.js';
import swapChapter from '../src/lessons/ch16-swap.js';

import backupChapter from '../src/lessons/ch17-backup.js';
import textChapter from '../src/lessons/ch18-text.js';
import envChapter from '../src/lessons/ch19-env.js';
import troubleshootingChapter from '../src/lessons/ch20-troubleshooting.js';

import webserverChapter from '../src/lessons/ch21-webserver.js';
import containersChapter from '../src/lessons/ch22-containers.js';
import automationChapter from '../src/lessons/ch23-automation.js';

import namespacesChapter from '../src/lessons/ch24-namespaces.js';
import cgroupsChapter from '../src/lessons/ch25-cgroups.js';

for (const [id, lesson] of Object.entries({ scripting, ...schedulingChapter, ...logsChapter, ...monitoringChapter, ...securityChapter, ...firewallChapter, ...bootChapter, ...kernelChapter, ...swapChapter, ...backupChapter, ...textChapter, ...envChapter, ...troubleshootingChapter, ...webserverChapter, ...containersChapter, ...automationChapter, ...namespacesChapter, ...cgroupsChapter })) {
  test(id + ' keeps its outline and renders every beat on the shared stage', () => {
    assert.deepEqual(lesson.steps.map(({ short, title }) => [short, title]), OUTLINES[id].map(row => row.slice(0, 2)));
    for (const [index, step] of lesson.steps.entries()) {
      assert.equal(step.scene, undefined);
      assert.ok(step.sceneNodes && step.shapes && step.extendedShapes);
      assert.doesNotMatch(JSON.stringify(step), /coming soon/i);
      assert.equal(step.body.length, 2);
      const frames = [step, ...step.reveal];
      const min = index === 0 || index === lesson.steps.length - 1 ? 4 : 5;
      assert.ok(frames.length >= min && frames.length <= 7);
      assert.equal(frames.length, step.beatLabels.length);
      assert.equal(new Set(frames.map(frame => JSON.stringify(frame.stageFrame))).size, frames.length);
      for (const frame of frames) {
        assert.ok(frame.caption && frame.metrics.status && frame.panels.length);
        const { show, edges, flows } = frame.stageFrame;
        assert.ok(show.every(node => step.sceneNodes[node]?.description));
        assert.ok(edges.every(({ from, to }) => show.includes(from) && show.includes(to)));
        assert.ok(flows.every(({ path, cargoText }) => cargoText && path.slice(1).every((to, i) =>
          edges.some(edge => edge.from === path[i] && edge.to === to ||
            edge.heads === 'both' && edge.from === to && edge.to === path[i]))));
      }
    }
  });
}

test('the next script line and first output travel along separate paths', () => {
  const { sceneNodes, reveal } = scripting.steps[0];
  const { flows } = reveal[2].stageFrame;
  assert.deepEqual(flows.map(flow => flow.path), [['start', 'terminal'], ['bash', 'done']]);
  const horizontal = node => node.x - node.y;
  assert.ok(horizontal(sceneNodes.terminal) < horizontal(sceneNodes.start));
  assert.ok(horizontal(sceneNodes.bash) < horizontal(sceneNodes.done));
});
