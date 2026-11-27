import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const checks=[['Production build','npm',['run','build']],['UI checks','npm',['run','test:ui']],['Course catalog','npm',['run','test:courses']],['Backend workflow and permissions','backend/venv/bin/python',['backend/tests/run_v5_coverage.py']],['Hosted backend parity','backend/venv/bin/python',['backend/tests/run_v5_coverage.py'],{SSH_TEST_BACKEND:resolve('appsail'),V5_COVERAGE_REPORT:'tmp/v5-validation/hosted-api-coverage.json'}]];
mkdirSync('tmp/v5-validation',{recursive:true});const results=[];
for(const [name,command,args,env] of checks){process.stdout.write(`\nRunning ${name}…\n`);const start=Date.now();const result=spawnSync(command,args,{env:{...process.env,...env},encoding:'utf8',maxBuffer:20*1024*1024});writeFileSync(`tmp/v5-validation/${results.length+1}.log`,(result.stdout||'')+(result.stderr||'')+(result.error?.message||''));const row={name,passed:result.status===0,seconds:Math.round((Date.now()-start)/1000)};results.push(row);console.log(row.passed?'PASS':'FAIL',name);}
writeFileSync('tmp/v5-validation/results.json',JSON.stringify({at:new Date().toISOString(),checks:results},null,2));if(results.some(r=>!r.passed))process.exitCode=1;
