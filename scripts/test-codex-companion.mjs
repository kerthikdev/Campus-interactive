import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {PassThrough} from 'node:stream';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {CodexCompanion,companionServer,sameToken} from './codex-companion.mjs';
async function fixture(){
 const folder=await mkdtemp(join(tmpdir(),'campus-codex-test-')),calls=[],responses=[];let options,args,child;
 const companion=new CodexCompanion({workspace:folder,privateDir:join(folder,'private'),spawnProcess:(binary,argv,opts)=>{
  options=opts;args=argv;child=new EventEmitter();child.stdin=new PassThrough();child.stdout=new PassThrough();child.stderr=new PassThrough();child.kill=()=>{};
  child.stdin.on('data',buffer=>{for(const line of buffer.toString().trim().split('\n')){const value=JSON.parse(line);calls.push(value);if(!value.method){responses.push(value);continue;}if(value.id===undefined)continue;
   const result=value.method==='account/read'?{account:{type:'chatgpt',email:'fixture@example.test',planType:'plus'}}:value.method==='thread/start'?{thread:{id:'fixture-thread'}}:value.method==='turn/start'?{turn:{id:'fixture-turn'}}:value.method==='model/list'?{data:[{id:'fixture-model',model:'fixture-model',displayName:'Fixture',isDefault:true}]}:value.method==='account/login/start'?{type:'chatgptDeviceCode',verificationUrl:'https://auth.openai.com/codex/device',userCode:'SYNTHETIC',loginId:'fixture-login'}:{};
   queueMicrotask(()=>child.stdout.write(JSON.stringify({id:value.id,result})+'\n'));
  }});return child;
 }});
 return {companion,folder,calls,responses,get options(){return options;},get args(){return args;},get child(){return child;},cleanup:async()=>{companion.close();await rm(folder,{recursive:true,force:true});}};
}
test('app server initializes with dedicated per-account credentials and rejects another Campus account',async()=>{
 const f=await fixture();try{
  const status=await f.companion.action('student-a',{action:'status'});assert.equal(status.account.planType,'plus');assert.equal(f.calls[0].method,'initialize');assert.equal(f.calls[1].method,'initialized');
  assert.equal(f.options.cwd,f.folder);assert.match(f.options.env.CODEX_HOME,/private/);assert.equal(f.options.env.OPENAI_API_KEY,undefined);assert.ok(f.args.includes('cli_auth_credentials_store="file"'));
  await assert.rejects(()=>f.companion.action('student-b',{action:'status'}),/another Campus account/);
 }finally{await f.cleanup();}
});
test('turns use the fixed workspace, require explicit edit mode, and prevent concurrent turns',async()=>{
 const f=await fixture();try{
  await f.companion.action('student-a',{action:'send',text:'Explain this code.'});
  const start=f.calls.find(c=>c.method==='thread/start');assert.equal(start.params.cwd,f.folder);assert.equal(start.params.sandbox,'read-only');assert.equal(start.params.approvalPolicy,'untrusted');
  await assert.rejects(()=>f.companion.action('student-a',{action:'send',text:'Another turn'}),/already running/);
  await f.companion.action('student-a',{action:'stop'});assert.ok(f.calls.some(c=>c.method==='turn/interrupt'));
  f.companion.receive({method:'turn/completed',params:{turn:{status:'completed'}}});
  await f.companion.action('student-a',{action:'newChat'});
  await f.companion.action('student-a',{action:'send',text:'Edit the sample.',editing:true,model:'fixture-model'});
  assert.equal(f.calls.filter(c=>c.method==='thread/start').at(-1).params.sandbox,'workspace-write');
  await assert.rejects(()=>f.companion.action('student-a',{action:'command/exec',command:'bad'}),/Unsupported/);
 }finally{await f.cleanup();}
});
test('streamed messages, reviewable file changes and one-time approvals stay within the paired process',async()=>{
 const f=await fixture();try{
  await f.companion.action('student-a',{action:'status'});
  f.companion.receive({method:'item/agentMessage/delta',params:{itemId:'a',delta:'Hello'}});
  f.companion.receive({method:'item/started',params:{item:{type:'fileChange',id:'file',changes:[{path:'/fixture/example.py',diff:'+print("hello")'}]}}});
  f.companion.receive({id:999,method:'item/fileChange/requestApproval',params:{itemId:'file',reason:'Write example',grantRoot:'/fixture'}});
  const approval=f.companion.events.find(e=>e.type==='approval');assert.equal(approval.changes[0].path,'/fixture/example.py');assert.equal(approval.grantRoot,'/fixture');
  await assert.rejects(()=>f.companion.action('student-a',{action:'approval',approvalId:approval.approvalId,decision:'acceptForSession'}),/Allow once/);
  await f.companion.action('student-a',{action:'approval',approvalId:approval.approvalId,decision:'decline'});assert.deepEqual(f.responses.at(-1),{id:999,result:{decision:'decline'}});
  await assert.rejects(()=>f.companion.action('student-a',{action:'approval',approvalId:approval.approvalId,decision:'accept'}),/no longer pending/);
  f.companion.receive({id:1000,method:'unknown/interaction',params:{}});assert.equal(f.responses.at(-1).error.code,-32601);
  const data=await f.companion.action('student-a',{action:'events',after:0});assert.ok(data.events.some(e=>e.text==='Hello'));
 }finally{await f.cleanup();}
});
async function httpRequest(server,{origin,authorization,host='127.0.0.1:8766',method='POST',url='/action',account='student-a',body={action:'status'}}={}){
 return new Promise(accept=>{
  const req={headers:{origin,authorization,host,'x-campus-account':account},method,url,async *[Symbol.asyncIterator](){yield Buffer.from(JSON.stringify(body));}};
  const res={headers:{},setHeader(k,v){this.headers[k]=v;},writeHead(status,headers){this.status=status;Object.assign(this.headers,headers);},end(data){accept({status:this.status,body:data,headers:this.headers});}};
  server.emit('request',req,res);
 });
}
test('loopback bridge rejects other origins, invalid pairing tokens and DNS rebinding hosts',async()=>{
 let called=0;const server=companionServer({companion:{action:async()=>{called++;return {connected:true};}},token:'fixture-private-token',origins:['http://localhost:5173'],port:8766});
 assert.equal((await httpRequest(server,{origin:'https://evil.example',authorization:'Bearer fixture-private-token'})).status,403);
 assert.equal((await httpRequest(server,{origin:'http://localhost:5173',authorization:'Bearer wrong'})).status,403);
 assert.equal((await httpRequest(server,{origin:'http://localhost:5173',authorization:'Bearer fixture-private-token',host:'evil.example:8766'})).status,403);
 assert.equal(called,0);
 assert.equal((await httpRequest(server,{origin:'http://localhost:5173',authorization:'Bearer fixture-private-token'})).status,200);assert.equal(called,1);
 const page=await httpRequest(server,{method:'GET',url:'/'});assert.equal(page.status,200);assert.match(page.headers['Content-Security-Policy'],/frame-ancestors 'none'/);
 const blocked=await httpRequest(server,{method:'GET',url:'/',origin:'https://evil.example'});assert.equal(blocked.status,403);assert.doesNotMatch(blocked.body,/fixture-private-token/);
 assert.equal(sameToken('Bearer a','Bearer a'),true);assert.equal(sameToken('short','Bearer a'),false);
});

test('conversations persist locally, reopen with Codex context, and allow a different model',async()=>{
 const f=await fixture();try{
  await f.companion.action('student-a',{action:'send',text:'hi',model:'first-model'});
  f.companion.receive({method:'item/completed',params:{item:{type:'agentMessage',id:'greeting',text:'Hi! How can I help?'}}});
  f.companion.receive({method:'turn/completed',params:{turn:{status:'completed'}}});await f.companion.saveQueue;
  const {readFile}=await import('node:fs/promises');const saved=JSON.parse(await readFile(f.companion.storage,'utf8'));
  assert.equal(saved[0].entries[0].text,'hi');assert.equal(saved[0].entries[1].text,'Hi! How can I help?');
  const list=await f.companion.action('student-a',{action:'history'});assert.equal(list.chats[0].title,'hi');
  await f.companion.action('student-a',{action:'newChat'});
  const opened=await f.companion.action('student-a',{action:'openChat',threadId:list.chats[0].id});assert.equal(opened.entries.length,2);assert.ok(f.calls.some(c=>c.method==='thread/resume'));
  await f.companion.action('student-a',{action:'send',text:'Continue',model:'second-model'});
  assert.equal(f.calls.filter(c=>c.method==='turn/start').at(-1).params.model,'second-model');
  await assert.rejects(()=>f.companion.action('student-b',{action:'history'}),/another Campus account/);
  f.companion.receive({method:'turn/completed',params:{turn:{status:'completed'}}});
  await assert.rejects(()=>f.companion.action('student-a',{action:'openChat',threadId:'not-owned'}),/not found/);
  await f.companion.saveQueue;
 }finally{await f.cleanup();}
});

test('failed turns expose actionable usage and model errors without leaking credentials',async()=>{
 const {codexError}=await import('./codex-companion.mjs');
 assert.match(codexError({codexErrorInfo:'usageLimitExceeded'}),/usage limit/);
 assert.match(codexError({codexErrorInfo:'modelNotFound'}),/Choose another model/);
 assert.match(codexError({message:'You’ve hit your usage limit. Try again at 3:46 AM.'}),/3:46 AM/);
 assert.doesNotMatch(codexError({message:'Bearer secret-value sk-private-token'}),/secret-value|sk-private-token/);
 const f=await fixture();try{
  await f.companion.action('student-a',{action:'status'});
  f.companion.receive({method:'error',params:{error:{codexErrorInfo:'usageLimitExceeded',message:'Usage limit reached. Try later.'},willRetry:false}});
  f.companion.receive({method:'turn/completed',params:{turn:{status:'failed'}}});
  assert.match(f.companion.events.at(-1).error,/Usage limit reached/);
 }finally{await f.cleanup();}
});

test('editing an earlier prompt branches history and preserves the original conversation',async()=>{
 const f=await fixture();try{
  await f.companion.action('student-a',{action:'send',text:'Original question'});
  f.companion.receive({method:'item/completed',params:{item:{type:'agentMessage',id:'first-answer',text:'Original answer'}}});
  f.companion.receive({method:'turn/completed',params:{turn:{status:'completed'}}});await f.companion.saveQueue;
  const original=f.companion.chats[0];original.id='original-thread';f.companion.threadId=original.id;
  const changed=await f.companion.action('student-a',{action:'editMessage',userIndex:0,text:'Revised question'});
  assert.equal(original.entries[0].text,'Original question');assert.equal(original.entries[1].text,'Original answer');
  assert.equal(changed.entries[0].text,'Revised question');assert.equal(changed.entries.length,1);assert.equal(f.companion.chats.length,2);
  f.companion.receive({method:'turn/completed',params:{turn:{status:'completed'}}});
  await assert.rejects(()=>f.companion.action('student-a',{action:'editMessage',userIndex:5,text:'Bad index'}),/no longer available/);
  await f.companion.saveQueue;
 }finally{await f.cleanup();}
});

test('restart restores the active thread and continues with its original Codex context',async()=>{
 const f=await fixture();let restarted;try{
  await f.companion.action('student-a',{action:'send',text:'Remember my project uses Python.'});
  f.companion.receive({method:'item/completed',params:{item:{type:'agentMessage',id:'memory-answer',text:'I will use Python for this project.'}}});
  f.companion.receive({method:'turn/completed',params:{turn:{status:'completed'}}});await f.companion.saveQueue;
  restarted=new CodexCompanion({workspace:f.folder,privateDir:join(f.folder,'private'),spawnProcess:f.companion.spawnProcess});
  const status=await restarted.action('student-a',{action:'status'});assert.equal(status.threadId,'fixture-thread');
  const snapshot=await restarted.action('student-a',{action:'snapshot'});assert.equal(snapshot.entries.length,2);assert.match(snapshot.entries[0].text,/Python/);
  assert.ok(f.calls.some(c=>c.method==='thread/resume'&&c.params.threadId==='fixture-thread'));
  await restarted.action('student-a',{action:'send',text:'What language did I choose?'});
  assert.equal(f.calls.filter(c=>c.method==='thread/start').length,1);
  assert.equal(f.calls.filter(c=>c.method==='turn/start').at(-1).params.threadId,'fixture-thread');
  restarted.receive({method:'item/agentMessage/delta',params:{itemId:'partial-memory',delta:'You chose Python.'}});
  const live=await restarted.action('student-a',{action:'snapshot'});assert.equal(live.turnId,'fixture-turn');assert.equal(live.entries.at(-1).text,'You chose Python.');
  restarted.receive({method:'turn/completed',params:{turn:{status:'interrupted'}}});await restarted.saveQueue;
  const {readFile}=await import('node:fs/promises');assert.match(await readFile(restarted.storage,'utf8'),/You chose Python/);
  await restarted.action('student-a',{action:'newChat'});assert.equal(JSON.parse(await readFile(restarted.storage+'.active','utf8')).threadId,null);
 }finally{restarted?.close();await f.cleanup();}
});

test('delete saved chat archives the owned Codex thread and removes its local transcript',async()=>{
 const f=await fixture();try{
  await f.companion.action('student-a',{action:'send',text:'A disposable test conversation'});
  await assert.rejects(()=>f.companion.action('student-a',{action:'deleteChat',threadId:'fixture-thread'}),/Stop the active turn/);
  f.companion.receive({method:'turn/completed',params:{turn:{status:'completed'}}});await f.companion.saveQueue;
  await assert.rejects(()=>f.companion.action('student-b',{action:'deleteChat',threadId:'fixture-thread'}),/another Campus account/);
  await assert.rejects(()=>f.companion.action('student-a',{action:'deleteChat',threadId:'unknown'}),/not found/);
  const result=await f.companion.action('student-a',{action:'deleteChat',threadId:'fixture-thread'});
  assert.equal(result.deleted,true);assert.equal(result.activeThreadId,null);assert.equal(f.companion.chats.length,0);
  assert.ok(f.calls.some(c=>c.method==='thread/archive'&&c.params.threadId==='fixture-thread'));
  const {readFile}=await import('node:fs/promises');assert.deepEqual(JSON.parse(await readFile(f.companion.storage,'utf8')),[]);
 }finally{await f.cleanup();}
});
