import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {writeJsonAtomic} from './atomic-json.mjs';
test('catalog readers always see one complete JSON snapshot during regeneration',async()=>{
 const folder=await mkdtemp(join(tmpdir(),'campus-catalog-'));const target=join(folder,'catalog.json');
 try{
  await writeJsonAtomic(target,{version:0,content:'original'});let finished=false,reads=0;
  const writer=(async()=>{for(let version=1;version<=15;version++)await writeJsonAtomic(target,{version,content:'lesson content '.repeat(100000)});})().finally(()=>{finished=true;});
  const reader=(async()=>{while(!finished){const value=JSON.parse(await readFile(target,'utf8'));assert.equal(typeof value.version,'number');assert.ok(value.content);reads++;}})();
  const results=await Promise.allSettled([writer,reader]);for(const result of results)if(result.status==='rejected')throw result.reason;
  assert.ok(reads>0);assert.equal(JSON.parse(await readFile(target,'utf8')).version,15);
 }finally{await rm(folder,{recursive:true,force:true});}
});
