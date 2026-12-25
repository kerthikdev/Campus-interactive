import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source = readFileSync(new URL('../progress-client.js',import.meta.url),'utf8');

function launch(fetch, location) {
  const window = {addEventListener(){}};
  const button = {style:{},setAttribute(){}};
  const document = {
    getElementById:()=>({textContent:JSON.stringify({name:'Test',owner:'user-1',entries:[['nw:last','"intro"']]}),remove(){}}),
    createElement:()=>button,addEventListener(){}
  };
  vm.runInNewContext(source,{window,document,location,fetch,Blob,setTimeout(){}});
  return {storage:window.campusStorage,button};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));

test('a snapshot loads before the course and saves only changed values',async()=>{
  const calls=[];
  const {storage}=launch(async (_,init)=>{calls.push(init);return {status:204}});
  assert.equal(storage.getItem('nw:last'),'"intro"');
  assert.equal(storage.getItem('git:last'),null);
  storage.setItem('nw:last','"intro"');
  storage.setItem('nw:last','"dns"');
  storage.setItem('nw:last','"tcp"');
  await tick();
  assert.equal(calls.length,2);
  assert.equal(calls[0].headers['X-Campus-Owner'],'user-1');
  assert.equal(JSON.parse(calls[1].body).value,'"tcp"');
});
test('failed save is visible and retried',async()=>{
  let count=0;
  const {storage,button}=launch(async()=>({status:++count===1?503:204}));
  storage.setItem('nw:progress','{"intro":1}');
  await tick();
  assert.match(button.textContent,/Retry/);
  button.onclick();
  await tick();
  assert.equal(count,2);
  assert.match(button.textContent,/saved/);
});
test('refresh detects an account change before replacing records',async()=>{
  let reloaded=false;
  const {storage}=launch(async()=>({ok:true,json:async()=>({owner:'user-2',entries:[]})}),{reload(){reloaded=true}});
  await storage.refresh();
  assert.ok(reloaded);
  assert.equal(storage.getItem('nw:last'),'"intro"');
});
