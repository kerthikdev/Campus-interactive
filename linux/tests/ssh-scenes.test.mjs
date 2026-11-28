import assert from 'node:assert/strict';
import test from 'node:test';
import { ssh } from '../src/lessons/_ssh.js';
import { renderSshScene, sshSceneIds } from '../src/scenes/ssh.js';

class Element {
  constructor(name, doc) {
    this.name = name;
    this.ownerDocument = doc;
    this.attrs = {};
    this.children = [];
    this.style = { setProperty: (k, v) => { this.attrs[k] = v; } };
  }
  setAttribute(key, value) { this.attrs[key] = String(value); }
  append(child) { this.children.push(child); }
}

function render(step, frame) {
  const doc = { createElementNS: (_, name) => new Element(name, doc) };
  const root = new Element('svg', doc);
  const shape = g => g.append(new Element('path', doc));
  renderSshScene(root, { ...step, ...frame }, {
    iso: (x, y, z) => [x - y, (x + y) / 2 - z],
    client: shape, terminal: shape, file: shape, folder: shape,
  });
  return root.children[0];
}

const find = (root, selector) => [root, ...root.children.flatMap(child => find(child, () => true))].filter(selector);

test('all SSH beats use the authored isometric scenes and retain keyboard object descriptions', () => {
  assert.deepEqual(ssh.steps.map(step => step.sshScene), sshSceneIds);
  for (const step of ssh.steps) {
    for (const frame of [step, ...step.reveal]) {
      const diagram = render(step, frame);
      assert.equal(diagram.attrs['data-phase'], String(frame.phase));
      const objects = find(diagram, node => node.attrs['data-object']);
      assert.ok(objects.length > 0);
      assert.ok(objects.every(node => node.attrs.tabindex === '0' && node.attrs['aria-label']));
      assert.equal(find(diagram, node => node.attrs.class?.includes('lvm-tile')).length, 0);
    }
  }
});

test('key installation moves the public key, and authentication moves only a signature', () => {
  const step = ssh.steps[2];
  const frames = [step, ...step.reveal];
  for (const [phase, cargo] of [[2, 'public'], [3, 'signature']]) {
    const diagram = render(step, frames[phase]);
    const privateKey = find(diagram, node => node.attrs['aria-label']?.startsWith('Private key'))[0];
    assert.equal(privateKey.attrs.transform, 'translate(62,150)');
    assert.deepEqual(find(diagram, node => node.attrs['data-cargo']).map(node => node.attrs['data-cargo']), [cargo]);
  }
});

test('the scp upload and download move file payloads in opposite directions', () => {
  const step = ssh.steps[3];
  const [upload] = find(render(step, step.reveal[0]), n => n.attrs['data-cargo'] === 'file');
  const [download] = find(render(step, step.reveal[2]), n => n.attrs['data-cargo'] === 'file');
  assert.ok(parseFloat(upload.attrs['--ssh-travel']) < 0);
  assert.ok(parseFloat(download.attrs['--ssh-travel']) > 0);
});
