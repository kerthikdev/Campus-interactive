import assert from 'node:assert/strict';
import test from 'node:test';
import { drawArt3D, drawNetworkPacket, NETWORK_ART } from '../src/art3d.js';
import http from '../src/lessons/http.js';

function create(tag, attrs, parent) {
  const element = { tag, attrs, children: [] };
  parent.children.push(element);
  return element;
}

for (const kind of NETWORK_ART) test(kind + ' draws a projected outlined model and label without a DOM', () => {
  const parent = {children:[]};
  const art = drawArt3D(parent, create, kind, {label:'Example',address:'example.com',page:'complete'});
  const children = art.root.children;
  assert.ok(children.some(element => element.attrs.class === 'net-solid net-top net-paper'));
  assert.ok(children.some(element => element.attrs.class === 'net-solid net-mid net-paper'));
  assert.ok(children.some(element => element.attrs.class === 'net-solid net-dark net-paper'));
  assert.ok(children.some(element => element.attrs.class === 'pill net-name'));
  assert.doesNotMatch(JSON.stringify(parent), /NaN|Infinity/);
});

test('HTTP steps each introduce a visualization distinct from the preceding step', () => {
  const signature = step => JSON.stringify([step.show, step.packets, step.tag]);
  for (let i = 1; i < http.steps.length; i++) {
    assert.notEqual(signature(http.steps[i]), signature(http.steps[i - 1]), http.steps[i].title);
  }
});

test('a failed packet carries an error seal and a readable label', () => {
  const parent={children:[]};
  drawNetworkPacket(parent,create,'fail','404 Not Found');
  assert.match(JSON.stringify(parent),/net-envelope-bad.*404 Not Found/);
});

test('router, provider building, and internet cloud have distinct silhouettes', () => {
  for (const kind of NETWORK_ART) {
    const art = drawArt3D({children:[]}, create, kind, {label:kind});
    assert.equal(art.root.attrs['aria-label'], kind);
    assert.equal(art.root.children.some(part => part.attrs.class === 'net-cloud'), kind === 'cloud');
  }
});

test('device artwork has distinct silhouettes and lighting hooks', async () => {
  const { DEVICE_ART } = await import('../src/art3d.js');
  const signatures=new Set();
  for(const kind of DEVICE_ART){
    const parent={children:[]};
    const {root}=drawArt3D(parent,create,kind,{label:'Device'});
    assert.ok(root.children.some(node=>node.attrs.class?.split(' ').includes('net-'+kind)),kind);
    signatures.add(JSON.stringify(root.children.map(({tag,attrs})=>[tag,attrs.points,attrs.d,attrs.r,attrs.rx])));
  }
  assert.equal(signatures.size,DEVICE_ART.length);
  for(const kind of ['hub','switch']){
    const {root}=drawArt3D({children:[]},create,kind,{label:kind,activePorts:[2,4]});
    assert.equal(root.children.filter(node=>node.attrs.class?.includes('net-port-active')).length,2);
  }
});
