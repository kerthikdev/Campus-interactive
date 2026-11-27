/** Start the configured Campus API and Vite together; never create a replacement DB. */
import {spawn,spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {get} from 'node:http';
import {connect} from 'node:net';
import {networkInterfaces} from 'node:os';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
export function apiHealthy(target){return new Promise(accept=>{const request=get(new URL('/api/health',target),response=>{let body='';response.on('data',chunk=>{body+=chunk;if(body.length>10000)request.destroy();});response.on('end',()=>{try{const data=JSON.parse(body);accept(response.statusCode===200&&data.status==='healthy'&&data.platform==='OrivianCampus');}catch{accept(false);}});});request.setTimeout(1500,()=>request.destroy());request.on('error',()=>accept(false));});}
function portOpen(){return new Promise(accept=>{const socket=connect({host:'127.0.0.1',port:8000});socket.once('connect',()=>{socket.destroy();accept(true);});socket.once('error',()=>accept(false));});}
export async function main(){
 const environment={...process.env},target=environment.VITE_API_PROXY_TARGET||'http://127.0.0.1:8000';
 const children=new Set();let stopping=false,api=null,restarts=0;
 const start=(command,args,env=environment)=>{const child=spawn(command,args,{cwd:root,env,stdio:'inherit'});children.add(child);child.on('exit',()=>children.delete(child));child.on('error',error=>{console.error('Could not start '+command+': '+error.message);stop(1);});return child;};
 const stop=(code=0)=>{if(stopping)return;stopping=true;for(const child of children)child.kill('SIGTERM');process.exitCode=code;};
 for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>stop());
 const pythonBin=existsSync(resolve(root,'backend/venv/bin/python'))?resolve(root,'backend/venv/bin/python'):'python3';
 const check=spawnSync(pythonBin,['scripts/run-local-api.py','--check'],{cwd:root,env:environment,stdio:'inherit'});if(check.status!==0)throw new Error('Local API configuration is invalid. Frontend was not started.');
 const startApi=()=>{
  api=start(pythonBin,['scripts/run-local-api.py']);
  api.on('exit',()=>{if(stopping)return;if(++restarts>3){console.error('API repeatedly stopped. Fix the startup error above, then run npm run dev again.');stop(1);return;}console.error('Local API stopped; restarting it.');setTimeout(()=>{if(!stopping)startApi();},1000);});
 };
 if(!await apiHealthy(target)){
  if(target!=='http://127.0.0.1:8000')throw new Error('Configured VITE_API_PROXY_TARGET is not a healthy Campus API. Frontend was not started.');
  if(await portOpen())throw new Error('Port 8000 is occupied but is not a healthy Campus API. Resolve the conflict first.');
  startApi();
 }
 const deadline=Date.now()+45000;
 while(!stopping&&!await apiHealthy(target)){if(Date.now()>deadline){stop(1);throw new Error('API did not become healthy within 45 seconds. Inspect its startup error.');}await new Promise(accept=>setTimeout(accept,500));}
 if(stopping)return;
 for(const script of ['prepare-classroom-assets.mjs','build-admin-catalog.mjs']){const result=spawnSync(process.execPath,['scripts/'+script],{cwd:root,env:environment,stdio:'inherit'});if(result.status!==0){stop(1);throw new Error('Frontend asset preparation failed.');}}
 console.log('Campus API is healthy. Starting Campus on http://localhost:5173. Keep this terminal running.');
 for(const addresses of Object.values(networkInterfaces()))for(const address of addresses||[]){if(address.family==='IPv4'&&!address.internal)console.log('Local network: http://'+address.address+':5173');}
 const vite=start(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--strictPort']);vite.on('exit',code=>stop(code||0));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(error=>{console.error(error.message);process.exitCode=1;});
