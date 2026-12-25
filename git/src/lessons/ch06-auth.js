import {authTasks,authPicture} from '../interactive/auth-tasks.js';
import {authAction,DEMO_CODE} from '../sim/auth-sim.js';
import {LEGEND,term} from './_kit.js';

const point=(kind,x,y,label)=>({kind,x:(x/29.44+y/17)/2,y:(y/17-x/29.44)/2,label});
const nodes={
 laptop:point('desk',-310,55,'Ada’s laptop'),gate:point('authGate',310,55,'GitHub entrance'),
 keyring:point('authRing',0,-45,'Connection keyring'),recapRing:point('authRing',-310,55,'Connection keyring'),wallet:point('authWallet',-310,55,'Credential helper'),
 pass:point('authPass',0,55,'Guest pass'),desk:point('authDesk',310,55,'HTTPS front desk'),
 keyPair:point('authPair',-310,55,'SSH key pair'),badge:point('authBadge',0,55,'Host identity'),
 concierge:point('authGuide',-310,55,'GitHub CLI'),code:point('authPass',0,55,'Device code'),
 address:point('authAddress',0,55,'Origin address'),lamp:point('lamp',0,55,'Connection light'),
};
const [overview,token,ssh,cli,remote,recap]=authTasks;
function frame(task,beatLabel,caption,steps=[],details={}) {
 let state=task.start();
 let output=[];
 for(const [id,params] of steps) {
  const result=authAction(state,id,params);
  state=result.state;
  output=[...output,...result.lines,''];
 }
 const picture=authPicture(state,steps.at(-1)?.[0]);
 return {illustrated:true,beatLabel,caption,...picture,states:{},
  metrics:{cmd:beatLabel,where:state.connected?'Verified':'Waiting',protocol:state.remote.origin.startsWith('https:')?'HTTPS':'SSH'},
  panels:[term(output.length?output:['# '+caption],{title:'Offline example'})],...details};
}
const motion=(from,to,label)=>[{id:'auth-move',from,to,label,look:'sheet',at:120,dur:1100}];
const issue=['issue',{repo:'notes-app',scope:'write',expiry:'30'}];
const pair=[['keygen'],['agent'],['public'],['upload']];
const host=[['ssh-test'],['compare'],['yes']];
const login=[['login',{protocol:'https'}],['authorize',{code:DEMO_CODE}]];
const rows=[
 ['Overview','First trip to the cloud',['GitHub checks your identity before granting access.','Git over HTTPS uses a token or credential helper. SSH uses a key pair.'],'Choose a connection method that suits the work.',[
  frame(overview,'The door stays closed','Ada’s account password fails. She needs another way to authenticate.',[['password']],{stamp:[{node:'gate',effect:'shake'}]}),
  frame(overview,'Pick a method','Use a scoped token, an SSH key, or a browser sign-in with GitHub CLI.',[],{stamp:[{node:'keyring',effect:'pop'}]}),
 ]],
 ['HTTPS · token','Get a scoped guest pass',['A token is a secret that grants specific access.','Choose the repository, permissions, and expiration before generating it.'],'Revoke a leaked token. Keep real tokens out of chat and code.',[
  frame(token,'Account password fails','The HTTPS prompt requires a supported credential.',[['password']],{stamp:[{node:'desk',effect:'shake'}]}),
  frame(token,'Issue a pass','The mini browser issues a 30-day token for notes-app with Contents read and write.',[issue],{items:motion('pass','desk','Scoped token'),authPreview:{title:'Generate new token',fields:['Token name: notes-app demo','Expiration: 30 days','Repository access: notes-app','Contents: Read and write','Demo value shown once']}}),
  frame(token,'Test and save','Test the scoped pass, then enable the credential helper on this laptop.',[issue,['connect'],['wallet']],{items:motion('pass','wallet','Credential helper')}),
  frame(token,'The pass expires','An expired pass can no longer read the remote.',[issue,['connect'],['wallet'],['expire']],{stamp:[{node:'pass',effect:'shake'}]}),
 ]],
 ['SSH keys','A padlock and a private key',['An SSH key pair has a public part and a private part.','Register the public part. Keep the private part on your laptop.'],'Protect the private key with a passphrase. Verify the host against <a href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints">GitHub’s published fingerprints</a> before trusting it.',[
  frame(ssh,'Make a pair','The generator creates two files. Only the file ending in .pub goes to GitHub.',[['keygen']]),
  frame(ssh,'Register the public file','The agent holds the local key. GitHub receives only the public key.',pair,{items:motion('keyPair','gate','Public key'),authPreview:{title:'New SSH key',fields:['Title: Ada’s laptop','Key type: Authentication Key','Key: id_ed25519.pub','Private file stays on the laptop']}}),
  frame(ssh,'Compare the host fingerprint','Compare the example fingerprint before adding the host to known_hosts.',[...pair,...host],{items:motion('badge','gate','Host verified')}),
 ]],
 ['gh auth','Sign in with the CLI',['GitHub CLI can send you to your browser to approve a sign-in.','Match the one-time code and verify the active account.'],'Only authorize a device code from a sign-in you started.',[
  frame(cli,'Start the sign-in','Choose GitHub.com and a Git protocol. The CLI shows a one-time code.',login.slice(0,1),{items:motion('concierge','code','One-time code')}),
  frame(cli,'Approve and inspect','Authorize the demo code, then check the active account and protocol.',[...login,['status']],{items:motion('code','gate','Approval'),authPreview:{title:'Device activation',fields:['Code: DEMO-1234','Action: Authorize demo device','Signed in as ada']}}),
 ]],
 ['Remote URLs','The address decides which door',['A remote is a named address. The default is usually origin.','An HTTPS address uses HTTPS credentials. An SSH address uses an SSH key.'],'If port 22 is blocked, GitHub documents SSH over port 443.',[
  frame(remote,'Inspect the address','Git lists the fetch and push addresses for origin.',[['remote']]),
  frame(remote,'Match address and credential','Set origin to HTTPS so Ada can use the token she already has.',[['url',{protocol:'https'}],['remote'],['connect']],{items:motion('address','gate','HTTPS request')}),
 ]],
 ['Recap','Check the new laptop',['Choose a method, verify the account, and check the remote.','A successful ls-remote shows that the refs are readable. A public repository can allow anonymous reads.'],'Next, learn how to fetch, pull, and push.',[
  frame(recap,'Review the keyring','Use a scoped pass, a local SSH key, or GitHub CLI browser sign-in.'),
  frame(recap,'Confirm access','Ada verifies that origin responds. Her commits are ready for the next lesson.',[issue,['connect']],{items:motion('lamp','gate','Read remote')}),
 ]],
];

export default {auth:{
 subtitle:'Help Ada connect her laptop to notes-app.',minutes:23,level:'Beginner',nodes,legend:LEGEND,
 metrics:[{id:'cmd',label:'Action',icon:'terminal'},{id:'where',label:'Connection',icon:'folder'},{id:'protocol',label:'Origin',icon:'layers'}],
 learn:['Create a scoped token','Verify an SSH connection','Check your CLI account','Repair a remote URL'].map((text,i)=>({text,at:i+1})),
 steps:rows.map(([short,title,body,text,frames],i)=>({short,title,body,tag:i===0?'setup':i===5?'recap':'technique',
  callout:{type:[1,2,3].includes(i)?'warn':'key',text},try:authTasks[i],...frames[0],
  reveal:frames.slice(1).map((entry,j)=>({...entry,after:(j+1)*Math.min(2500,Math.floor(6900/(frames.length-1)))}))})),
}};
