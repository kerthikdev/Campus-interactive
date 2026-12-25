import { photos } from './history-fixture.js';
export const HTTPS = 'https://github.com/ada/notes-app.git';
export const SSH = 'git@github.com:ada/notes-app.git';
export const DEMO_TOKEN = 'github_pat_DEMO_ONLY_NOT_A_CREDENTIAL';
export const DEMO_PUBLIC = 'ssh-ed25519 DEMOONLY ada@example.com';
export const DEMO_CODE = 'DEMO-1234';
export const FINGERPRINT = 'SHA256:DEMOONLY-ED25519-host-fingerprint';
export const SECRET_WARNING = 'That looks like a real secret. Never paste real tokens or keys into websites or chat. Revoke it if it was real.';
export const looksSecret = value => /-----BEGIN [^-\r\n]*PRIVATE KEY-----|\b(?:gh[pousr]_[a-z0-9]{20,}|github_pat_[a-z0-9_]{30,})\b/i.test(value);
export const passwordFailure = [
  "Username for 'https://github.com': ada",
  "Password for 'https://ada@github.com':",
  'remote: Support for password authentication was removed on August 13, 2021.',
  'remote: Please see https://docs.github.com/get-started/getting-started-with-git/about-remote-repositories#cloning-with-https-urls for information on currently recommended modes of authentication.',
  `fatal: Authentication failed for '${HTTPS}/'`,
];
const forbidden = ['remote: Permission to ada/notes-app.git denied to ada.',
  `fatal: unable to access '${HTTPS}/': The requested URL returned error: 403`];
const denied = 'git@github.com: Permission denied (publickey).';
const accepted = "Hi ada! You've successfully authenticated, but GitHub does not provide shell access.";
const head = photos.at(-1).fullHash;
const remoteLines = [head+'\tHEAD',head+'\trefs/heads/main'];
export const remoteCases = [
  ['The SSH address reaches GitHub, but Ada has only a token.',SSH,true,false],
  ['The HTTPS address asks for a pass, but Ada has only an SSH key.',HTTPS,false,true],
  ['The SSH address is correct. GitHub has never seen Ada’s public key.',SSH,false,false],
  ['The HTTPS address is correct. The pass has expired.',HTTPS,false,false],
];
export function authState(kind) {
  return {kind,method:kind==='recap'?'token':kind,matched:{},token:null,reveal:false,wallet:false,
    localKey:kind==='cli',agent:false,registered:false,knownHosts:[],hostPrompt:false,compared:false,connected:false,
    cli:{phase:'idle',protocol:'https',user:null,checked:false,usedHttps:false},remote:{origin:HTTPS},round:0,remoteVerified:false};
}

const response=(state,lines,text='',ok=true)=>({state,lines,text,ok});
const safeToken=s=>s.token?.repo==='notes-app'&&s.token.scope==='write'&& !s.token.expired;
const setupRound=(s,index)=>{
  const [,origin,token,key]=remoteCases[index];
  return {...s,round:index,remote:{origin},token:token||index===3?{repo:'notes-app',scope:'write',expired:!token}:null,
    wallet:token,localKey:key||index===2,agent:key||index===2,registered:key,
    knownHosts:index===2||key?['github.com']:[],compared:false,hostPrompt:false,connected:false};
};
export const startAuth = kind => kind==='remote'?setupRound(authState(kind),0):authState(kind);

export function authAction(s,id,fields={}) {
  const say=(lines,text='',ok=true)=>response(s,lines,text,ok);
  const update=(changes,lines,text='',ok=true)=>response({...s,...changes,
    remoteVerified:changes.connected===false?false:s.remoteVerified},lines,text,ok);
  if (id==='method' && ['token','ssh','cli'].includes(fields.method)) return update({method:fields.method,connected:false},[],'Selected '+fields.method+'.');
  if (id==='match') {
    const fits=[['cli'],['ssh','wallet'],['token']];
    if(!fits[fields.scenario]?.includes(fields.door)) return say(['# Match the constraint to the connection method.'],'Try another method.',false);
    return update({matched:{...s.matched,[fields.scenario]:fields.door}},['# '+['Use a browser sign-in.','Reuse your key or a pass saved in a credential helper.','Scope the token to one repository with read-only access.'][fields.scenario]],'Matched.');
  }
  if(id==='password') return update({connected:false},passwordFailure,'Account passwords do not authenticate Git over HTTPS.',false);
  if(id==='issue') {
    if(!['notes-app','other','all'].includes(fields.repo)||!['read','write'].includes(fields.scope)||!['7','30','90'].includes(fields.expiry)) return say([],'Choose repository, permissions, and expiration.',false);
    return update({token:{repo:fields.repo,scope:fields.scope,expires:Number(fields.expiry),expired:false},reveal:true,connected:false},
      ['# Demo token generated. The form shows its value once.'],fields.repo==='all'?'All repositories is broader than this exercise needs.':'Token issued.');
  }
  if(id==='hide') return update({reveal:false},['# The demo value is hidden.']);
  if(id==='expire') return s.token ? update({token:{...s.token,expired:true},connected:false,reveal:false},passwordFailure.slice(-1),'The token expired.',false):say([],'Generate a demo token first.',false);
  if(id==='wallet') {
    if(!s.connected||!safeToken(s)) return say([],'Test the scoped token before saving it.',false);
    return update({wallet:true,reveal:false},['$ git config --global credential.helper osxkeychain','# macOS example. Windows can use Git Credential Manager.'],'Credential helper enabled in this simulation.');
  }
  if(id==='keygen') return update({localKey:true},[
    '$ ssh-keygen -t ed25519 -C "ada@example.com"',
    'Generating public/private ed25519 key pair.',
    'Enter file in which to save the key (/home/ada/.ssh/id_ed25519):',
    'Enter passphrase (empty for no passphrase):',
    'Enter same passphrase again:',
    'Your identification has been saved in /home/ada/.ssh/id_ed25519',
    'Your public key has been saved in /home/ada/.ssh/id_ed25519.pub',
    'The key fingerprint is:', 'SHA256:DEMOONLY ada@example.com',
  ],'Demo key pair generated. Keep the private key on the laptop.');
  if(id==='agent') return s.localKey?update({agent:true},['$ eval "$(ssh-agent -s)"','Agent pid 59566',
    '$ ssh-add ~/.ssh/id_ed25519','Identity added: /home/ada/.ssh/id_ed25519 (ada@example.com)'],'Demo key loaded into the agent.'):say([],'Generate a key pair first.',false);
  if(id==='public') return s.localKey?say(['$ cat ~/.ssh/id_ed25519.pub',DEMO_PUBLIC],'This public key can be uploaded.'):say([],'Generate a key pair first.',false);
  if(id==='upload-private') return say(['# Choose the public file ending in .pub.'],'Keep the private key on the laptop.',false);
  if(id==='upload') return s.localKey?update({registered:true},['# New SSH key · Authentication Key'],'Demo public key registered.'):say([],'Generate a public key first.',false);
  if(id==='compare') return s.hostPrompt?update({compared:true},['# The example host fingerprint matches the training reference.'],'Fingerprint checked.'):say([],'Open the first-connection prompt first.',false);
  if(id==='mismatch') return update({hostPrompt:false,compared:false,connected:false},['WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!','Host key verification failed.'],'Stop and verify the host independently.',false);
  if(id==='no') return update({hostPrompt:false,compared:false,connected:false},['Host key verification failed.'],'Host key verification failed.',false);
  if(id==='yes'){
    if(!s.hostPrompt||!s.compared) return say([],'Compare the host fingerprint before trusting it.',false);
    const connected=s.registered&&s.localKey;
    return update({hostPrompt:false,knownHosts:['github.com'],connected},
      ["Warning: Permanently added 'github.com' (ED25519) to the list of known hosts.",connected?accepted:denied],
      connected?'SSH identity verified.':'Register your public key.',connected);
  }
  if(id==='ssh-test'){
    if(!s.knownHosts.includes('github.com')) return update({hostPrompt:true,compared:false,connected:false},[
      '$ ssh -T git@github.com',"The authenticity of host 'github.com (192.0.2.1)' can't be established.",
      'ED25519 key fingerprint is '+FINGERPRINT+'.','Are you sure you want to continue connecting (yes/no/[fingerprint])?'],
      'Compare the example fingerprint before you accept.');
    const connected=s.localKey&&s.registered;
    return update({connected},['$ ssh -T git@github.com',connected?accepted:denied],connected?'SSH identity verified.':'Register your public key.',connected);
  }
  if(id==='login'){
    const protocol=fields.protocol==='ssh'?'ssh':'https';
    return update({cli:{...s.cli,phase:'code',protocol,user:null,checked:false},connected:false},[
      '$ gh auth login','? Where do you use GitHub? GitHub.com',
      '? What is your preferred protocol for Git operations on this host? '+protocol.toUpperCase(),
      ...(protocol==='https'?['? Authenticate Git with your GitHub credentials? Yes']:[]),
      '? How would you like to authenticate GitHub CLI? Login with a web browser',
      '! First copy your one-time code: '+DEMO_CODE,'Press Enter to open github.com in your browser...','# Offline simulation · wording may vary by gh version.',
    ],'Authorize the practice code in the mini browser.');
  }
  if(id==='authorize'){
    if(s.cli.phase!=='code'||fields.code!==DEMO_CODE) return say([],'Enter the displayed demo code.',false);
    return update({cli:{...s.cli,phase:'logged-in',user:'ada'},connected:true},
      ['✓ Authentication complete.','✓ Logged in as ada'],'Signed in to the simulated CLI.');
  }
  if(id==='status'){
    if(!s.cli.user) return say(['$ gh auth status','You are not logged into any GitHub hosts.'],'Sign in first.',false);
    return update({cli:{...s.cli,checked:true,usedHttps:s.cli.usedHttps||s.cli.protocol==='https'}},[
      '$ gh auth status','github.com','  ✓ Logged in to github.com account ada','  - Git operations protocol: '+s.cli.protocol,
      '  - Token: gho_DEMO_****','# Format may vary by gh version.',
    ],'Active account checked.');
  }
  if(id==='logout') return update({cli:{...s.cli,phase:'idle',user:null,checked:false},connected:false},['$ gh auth logout','✓ Logged out of github.com account ada'],'Signed out.');
  if(id==='remote') return say(['$ git remote -v',`origin\t${s.remote.origin} (fetch)`,`origin\t${s.remote.origin} (push)`],'Fetch and push URLs displayed.');
  if(id==='url') {
    const origin=fields.protocol==='ssh'?SSH:HTTPS;
    return update({remote:{origin},connected:false},['$ git remote set-url origin '+origin],'Origin updated.');
  }
  if(id==='connect'){
    const ssh=s.remote.origin===SSH;
    let lines=[...(ssh||s.wallet?[]:passwordFailure.slice(0,2))],text='Remote access verified.',ok=true;
    if(ssh&&!s.knownHosts.includes('github.com')) {lines=['Host key verification failed.'];text='Run the SSH host check first.';ok=false;}
    else if(ssh&&!(s.localKey&&s.registered)) {lines=[denied];text='Register the demo public key.';ok=false;}
    else if(!ssh&&!s.token&&!(s.cli.user&&s.cli.protocol==='https')||!ssh&&s.token?.expired) {
      lines.push(passwordFailure.at(-1));text='A valid HTTPS credential is required.';ok=false;
    } else if(!ssh&&s.token?.repo==='other') {lines.push(...forbidden);text='The token cannot access notes-app.';ok=false;}
    else lines.push(...remoteLines);
    const next={...s,connected:ok,remoteVerified:ok,reveal:false};
    if(ok&&s.kind==='remote'&&s.round<4) return response(s.round===3?{...next,round:4}:setupRound(next,s.round+1),
      ['$ git ls-remote origin',...lines],s.round===3?'All four connections verified.':'Connection verified. Next setup loaded.');
    return response(next,['$ git ls-remote origin',...lines],text,ok);
  }
  return say([],'Choose an action.',false);
}
