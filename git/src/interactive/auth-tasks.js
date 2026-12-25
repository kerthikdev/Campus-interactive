import { authAction,startAuth,DEMO_TOKEN,DEMO_CODE,FINGERPRINT,looksSecret,SECRET_WARNING,remoteCases,HTTPS,SSH } from '../sim/auth-sim.js';

const steps=[
 ['overview','Match each situation to a way into GitHub.','All three choices fit Ada’s needs.',s=>Object.keys(s.matched).length===3,
  'Why does Ada need an alternative to her account password?',['GitHub removed account password authentication for Git over HTTPS.','Her repository is private.'],0],
 ['token','Generate a scoped notes-app token, test it, then enable the demo wallet.','The scoped pass works and the demo wallet is enabled.',
  s=>s.connected&&s.wallet&&s.token?.repo==='notes-app'&&s.token.scope==='write'&&!s.token.expired,
  'A real token appeared in chat. What should you do?',['Rename the repository.','Revoke the token and replace it.'],1],
 ['ssh','Generate and load the demo key. Register its public half. Verify the host and test SSH.','Ada is authenticated and github.com is in the simulated known hosts list.',
  s=>s.connected&&s.agent&&s.registered&&s.knownHosts.includes('github.com'),
  'Which file can Ada upload?',['id_ed25519.pub','id_ed25519'],0],
 ['cli','Sign in with HTTPS and check status. Sign out, then sign in with SSH and check status.','You checked both protocols and confirmed the final SSH account.',
  s=>s.cli.user==='ada'&&s.cli.protocol==='ssh'&&s.cli.checked&&s.cli.usedHttps,
  'What does the device code do?',['It replaces your repository URL.','It links your browser approval to the CLI session.'],1],
 ['remote','Read the symptom, inspect origin, and repair all four connections.','All four remote connections passed.',
  s=>s.round===4,'Which credential does git@github.com: use?',['An SSH key','An HTTPS token'],0],
 ['recap','Choose any connection method and test origin. Use scoped credentials and verify the SSH host when needed.',
  'The new laptop can read notes-app. The next topic covers pushing.',
  s=>s.connected&&s.remoteVerified&&(!s.token||s.token.repo==='notes-app'&&!s.token.expired)&&
    (s.remote.origin===SSH?s.registered&&s.knownHosts.includes('github.com'):!!s.token||s.cli.user==='ada'),
  'What does git ls-remote confirm?',['That you pushed a commit.','That you can read references from the remote.'],1],
];
export const authTasks=steps.map(([kind,hint,success,goal,question,options,answer])=>({
 kind:'auth-'+kind,start:()=>startAuth(kind),hint,success,goal:s=>!!goal(s),check:{question,options,answer},
}));

const btn=(id,label)=>`<button type="button" class="btn btn--sm" data-action="auth-${id}">${label}</button>`;
const option=(value,name)=>`<option value="${value}">${name}</option>`;
const window=(title,content)=>`<section class="github-window" aria-label="Simplified GitHub view"><header><strong>Simplified GitHub view</strong><span>${title}</span><small>Offline simulation</small></header><div class="github-window__body">${content}</div></section>`;
const tokenForm=()=>window('Settings / Developer settings / Fine-grained tokens',`<form class="github-form" data-auth-form="issue">
 <h3>Generate new token</h3><p>Token name · notes-app demo</p><p>Resource owner · ada</p>
 <label>Expiration <select name="expiry" aria-label="Expiration">${[[30,'30 days'],[7,'7 days'],[90,'90 days']].map(([a,b])=>option(a,b)).join('')}</select></label>
 <label>Repository access <select name="repo" aria-label="Repository access">${[['notes-app','Only select repositories · notes-app'],['other','Only select repositories · recipes'],['all','All repositories']].map(([a,b])=>option(a,b)).join('')}</select></label>
 <label>Contents permission <select name="scope" aria-label="Contents permission">${option('write','Read and write')}${option('read','Read-only')}</select></label>
 <button class="btn btn--primary btn--sm" type="submit">Generate demo token</button>
 <small>Classic tokens use broader scopes. This lesson uses a fine-grained token.</small></form>`);
const sshTools=s=>btn('keygen','Generate demo key pair')+btn('agent','Start agent and add key')+btn('public','Read id_ed25519.pub')+
 window('Settings / SSH and GPG keys', '<h3>New SSH key</h3><p>Title · Ada’s laptop · Authentication Key</p>'+btn('upload','Add demo public key')+' '+btn('upload-private','Try the demo private file'))+
 btn('ssh-test','Test SSH')+(s.hostPrompt? `<section class="auth-host" aria-label="Verify host identity">
 <strong>First connection · example fingerprint</strong><p>Compare the terminal fingerprint with this training reference.</p><code>${FINGERPRINT}</code>
 <div>${btn('compare','Compare fingerprint')}${btn('mismatch','Simulate a fingerprint mismatch')}${btn('yes','Trust example host')}${btn('no','Reject host')}</div>
 <small>For a real connection, use GitHub’s published host fingerprints.</small></section>`:'');
const cliTools=s=>`<form class="github-form" data-auth-form="login"><fieldset><legend>Git operations protocol</legend>
 <label><input type="radio" name="protocol" value="https" ${s.cli.protocol==='https'?'checked':''}> HTTPS</label>
 <label><input type="radio" name="protocol" value="ssh" ${s.cli.protocol==='ssh'?'checked':''}> SSH</label>
 </fieldset><button type="submit" class="btn btn--sm">Run gh auth login</button></form>`+
 (s.cli.phase==='code'?window('Device activation',`<form class="github-form" data-auth-form="authorize" autocomplete="off">
 <h3>Authorize practice device</h3><p>One-time code <code>${DEMO_CODE}</code></p>
 <label>Demo device code <input name="code" autocomplete="off" spellcheck="false" maxlength="9" required></label>
 <button class="btn btn--primary btn--sm" type="submit">Authorize demo device</button></form>`):'')+
 (s.cli.user&&s.cli.protocol==='ssh'&&s.localKey?btn('upload','Upload existing demo public key'):'')+
 btn('status','Run gh auth status')+btn('logout','Run gh auth logout');
const urls=()=>`<div class="auth-buttons">${btn('remote','Inspect origin')}${btn('https-url','Set HTTPS origin')}${btn('ssh-url','Set SSH origin')}${btn('connect','Test git ls-remote origin')}</div>`;
const tokenTools=s=>btn('password','Try account password')+tokenForm()+
 (s.reveal?`<section class="auth-host"><strong>Shown once</strong><p><code>${DEMO_TOKEN}</code></p>${btn('hide','Hide demo value')}</section>`:'')+
 btn('connect','Test git ls-remote origin')+btn('wallet','Enable demo wallet')+btn('expire','Simulate expiry');
const comparison=()=>`<div class="auth-table"><table><caption>Connection methods at a glance</caption><thead><tr><th>Method</th><th>When to use it</th><th>Keep private</th><th>Revoke access</th></tr></thead>
 <tbody><tr><th>HTTPS token</th><td>Scoped access</td><td>The token</td><td>Revoke the token</td></tr><tr><th>SSH</th><td>Recurring laptop access</td><td>The private key</td><td>Remove the public key</td></tr>
 <tr><th>GitHub CLI</th><td>Browser sign-in</td><td>The device code and stored credential</td><td>Revoke the authorization</td></tr></tbody></table></div>`;
export function authControls(s,completed=[]) {
 const board=`<ul class="undo-board" aria-label="Connection keyring">${['HTTPS pass','SSH key','CLI sign-in'].map((label,i)=>`<li data-fixed="${!!completed[i+1]}">${label}<small>${completed[i+1]?'✓ Verified':'Open'}</small></li>`).join('')}
 <li data-fixed="${s.connected}">Connection<small>${s.connected?'✓ Verified':'Waiting for test'}</small></li></ul>`;
 const match=(text,i)=>`<form class="github-form" data-auth-form="match"><input type="hidden" name="scenario" value="${i}">
 <label>${text}<select name="door">${option('','Choose a method')}${option('token','Scoped token')}${option('ssh','SSH key')}${option('wallet','Token with wallet')}${option('cli','GitHub CLI')}</select></label>
 <button class="btn btn--sm" type="submit">${s.matched[i]?'✓ Matched':'Check match'}</button></form>`;
 if(s.kind==='overview') return board+btn('password','Try account password')+`<div class="auth-match">${[
  'Quick setup with a browser login','Reuse access on this laptop','Read-only CI access to one repo',
 ].map(match).join('')}</div>`;
 if(s.kind==='remote') return board+(s.round===4?'<p>✓ Four connections verified.</p>':`<p><strong>Setup ${s.round+1} of 4</strong> · ${remoteCases[s.round][0]}</p>`+
   urls()+(s.round===2?btn('upload','Register demo public key'):'')+(s.round===3?tokenForm():''));
 const tools={token:tokenTools,ssh:sshTools,cli:cliTools};
 if(s.kind==='recap') return board+comparison()+`<div class="auth-buttons">${btn('use-token','Use HTTPS token')}${btn('use-ssh','Use SSH')}${btn('use-cli','Use GitHub CLI')}</div>`+
   tools[s.method](s)+urls()+(s.connected?'<p>✓ Connection checked. Next, learn to push and pull.</p>':'');
 return board+tools[s.kind](s);
}

export function dispatchAuth(s,id,fields) {
 if(id.startsWith('use-')) return authAction(s,'method',{method:id.slice(4)});
 if(id.endsWith('-url')) return authAction(s,'url',{protocol:id.split('-')[0]});
 return authAction(s,id,fields);
}

// Intercept pasted secrets before the browser inserts them in any field.
export function protectAuthInputs(root, warn, signal) {
 const clear = event=>{
  const pasted=event.clipboardData?.getData('text/plain')??event.data??'';
  if (!looksSecret(pasted)||pasted===DEMO_TOKEN) return;
  event.preventDefault();
  if(event.target.matches?.('input,textarea')) event.target.value='';
  warn(SECRET_WARNING);
 };
 root.addEventListener('paste',clear,{signal});
 root.addEventListener('beforeinput',clear,{signal});
 root.addEventListener('input',event=>{
  if(looksSecret(event.target.value??'')&&event.target.value!==DEMO_TOKEN) {
   event.target.value='';
   warn(SECRET_WARNING);
  }
 },{signal});
}

export const authScenes={overview:['laptop','gate','keyring'],token:['wallet','pass','desk'],ssh:['keyPair','badge','gate'],
 cli:['concierge','code','gate'],remote:['laptop','address','gate'],recap:['recapRing','lamp','gate']};
export function authPicture(s,action,ok=true) {
 const show=authScenes[s.kind];
 const order=s.kind==='overview'?['laptop','keyring','gate']:show;
 const edges=order.slice(1).map((id,i)=>({from:order[i],to:id,route:'straight'}));
 const badges={};
 if(show.includes('gate')) badges.gate={text:s.connected?'Verified':'Waiting',tone:s.connected?'green':'amber'};
 if(show.includes('pass')&&s.token) badges.pass={text:s.token.expired?'Expired':s.token.repo+' · '+s.token.scope,tone:s.token.expired?'red':'green'};
 if(show.includes('address')) badges.address={text:s.remote.origin===SSH?'SSH':'HTTPS',tone:'green'};
 return {show,edges,badges,stamp:action?[{node:show[1],effect:ok?'pop':'shake'}]:[],items:[],say:[],ghost:[]};
}

export function mountAuthLab(container) {
 const instructions=container.querySelector('.practice-steps');
 if(!instructions) return;
 const area=document.createElement('section');
 area.className='git-try';
 instructions.before(area);
 let state=startAuth('recap');
 const eventLog=document.createElement('pre');
 eventLog.className='term-card__body';
 eventLog.setAttribute('aria-live','polite');
 eventLog.tabIndex=0;
 const actions=document.createElement('div');
 actions.className='git-actions';
 area.append(actions,eventLog);
 const draw=()=>{actions.innerHTML=authControls(state);};
 const run=(id,fields)=>{
  const result=dispatchAuth(state,id,fields);
  state=result.state;
  eventLog.textContent=[...result.lines,result.text].filter(Boolean).join('\n');
  draw();
  (actions.querySelector('[data-action="auth-'+CSS.escape(id)+'"]')??actions.querySelector('button'))?.focus({preventScroll:true});
 };
 protectAuthInputs(area,message=>{eventLog.textContent=message;});
 area.addEventListener('click',event=>{
  const id=event.target.closest('[data-action]')?.dataset.action;
  if(id?.startsWith('auth-')) run(id.slice(5));
 });
 area.addEventListener('submit',event=>{
  const id=event.target.dataset.authForm;
  if(!id) return;
  event.preventDefault();
  run(id,Object.fromEntries(new FormData(event.target)));
 });
 draw();
}
