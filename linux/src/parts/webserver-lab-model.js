// Bounded virtual HTTP servers; no sockets, host commands, keys or host files.
const ok=(out='')=>({code:0,out});
const err=(code,message)=>({code,out:'',err:message});
const request='curl -i http://127.0.0.1/';
const statusCmd='systemctl status nginx --no-pager';
const testCmd='sudo nginx -t';
const reloadCmd='sudo systemctl reload nginx';
const vhostCmd='sudo apachectl -S';
const apacheTest='sudo apachectl configtest';
const hostA="curl -H 'Host: a.example.com' http://127.0.0.1/";
const hostB="curl -H 'Host: b.example.com' http://127.0.0.1/";
const upstream='curl -i http://127.0.0.1:8080/';
const access='tail -n 1 /var/log/nginx/access.log';
const proxyLog='tail -n 1 /var/log/nginx/error.log';
const sni='openssl s_client -connect 127.0.0.1:443 -servername lab.example';
const tls='curl -i --resolve lab.example:443:127.0.0.1 https://lab.example/';
const renewal='sudo certbot renew --dry-run';
const conf='/etc/nginx/nginx.conf';
const plans=[[request,access],[statusCmd,testCmd,reloadCmd,request],
 [vhostCmd,apacheTest,hostA,hostB],[upstream,request,request,proxyLog],
 [sni,tls,renewal],[testCmd,reloadCmd,request]];
const html='text/html',json='application/json';
function reply(status,type,body=''){
 const reason={200:'OK',404:'Not Found',502:'Bad Gateway'}[status];
 return ok('HTTP/1.1 '+status+' '+reason+'\nContent-Type: '+type+(body?'\n\n'+body:''));
}
const campus='<h1>Campus</h1>';
const nginxConfig=(body,rev)=>({rev,port:80,route:'/',body,type:html,
 text:'events {}\nhttp {\n  server {\n    listen 80;\n    location / { return 200 "'+body+'"; }\n  }\n}\n'});
function nginx(){
 const candidate=nginxConfig(campus,2),previous=nginxConfig(campus,1);
 // Revisions differ in metadata only; the guided request must keep its body.
 candidate.text='# Reviewed candidate revision 2\n'+candidate.text;
 return {candidate,previous,active:previous,tested:null,logs:[],access:[]};
}
function valid(c){return c.port===80&&c.route==='/'&&c.text.includes('listen 80;')&&c.text.includes('return 200 "'+c.body+'";');}
const apache={hosts:[['a.example.com','<h1>Site A</h1>'],['b.example.com','<h1>Site B</h1>']]};
const certificates=new Map([['lab.example',{subject:'lab.example',issuer:'Lab CA',trusted:true}],['default.example',{subject:'default.example',issuer:'Lab CA',trusted:true}]]);
const refusal='connect() failed (111: Connection refused) while connecting to upstream';
export function createWebserverLab(stepNo,goal,commands){
 const plan=plans[stepNo-1];
 if(!plan||commands.length!==plan.length||commands.some((c,i)=>c!==plan[i]))throw new RangeError('Invalid webserver fixture');
 let cursor=0,failedUpstream=false,renewed=false;
 const web=nginx(),proxyErrors=[];
 const localHost=stepNo===3?'apache2':'nginx';
 const addAccess=(status)=>web.access.push('127.0.0.1 - - [27/Dec/2026:12:32:00 +0000] "GET / HTTP/1.1" '+status);
 const result=(cmd,guided)=>{
  if(cmd===statusCmd&&[1,2,4,6].includes(stepNo))return ok('nginx.service - A high performance web server\n   Active: active (running)');
  if(cmd==='systemctl is-active '+localHost)return ok('active');
  if(cmd==='ss -ltn'){
   const ports=stepNo===5?[443]:stepNo===4&&!failedUpstream?[80,8080]:[80];
   return ok('State Local Address:Port\n'+ports.map(port=>'LISTEN 127.0.0.1:'+port).join('\n'));
  }
  if([1,2,6].includes(stepNo)){
   if(cmd==='cat '+conf)return ok(web.candidate.text);
   if(cmd==='journalctl -u nginx -n 5 --no-pager')return ok(web.logs.join('\n'));
   if(cmd===testCmd||cmd==='nginx -t'){
    if(!valid(web.candidate))return err(1,'nginx: configuration file '+conf+' test failed');
    if(guided)web.tested=web.candidate.rev;
    return ok('nginx: the configuration file '+conf+' syntax is ok\nnginx: configuration file '+conf+' test is successful');
   }
   if(cmd===reloadCmd){
    if(!guided||web.tested!==web.candidate.rev)return err(1,'Validate the reviewed candidate at the required checkpoint before reload.');
    web.active=web.candidate;web.logs.push('nginx.service: Reloaded configuration revision '+web.active.rev+'.');
    return ok();
   }
   if(cmd===request||cmd==='curl -I http://127.0.0.1/'){
    if(cmd===request)addAccess(200);
    return reply(200,web.active.type,cmd===request?web.active.body:'');
   }
   if(cmd===access)return ok(web.access.at(-1)??'');
  }
  if(stepNo===3){
   if(cmd===vhostCmd||cmd==='apachectl -S')return ok('VirtualHost configuration:\n*:80 is a NameVirtualHost\n  default server '+apache.hosts[0][0]+'\n'+apache.hosts.map(([name])=>'  port 80 namevhost '+name).join('\n'));
   if(cmd===apacheTest||cmd==='apachectl configtest')return ok('Syntax OK');
   const match=/^curl -H 'Host: ([A-Za-z0-9.-]+)' http:\/\/127\.0\.0\.1\/$/.exec(cmd);
   if(match||cmd===request||cmd==='curl http://127.0.0.1/'){
    const name=match?.[1]?.toLowerCase(),site=apache.hosts.find(([host])=>host===name)??apache.hosts[0];
    return cmd===request?reply(200,html,site[1]):ok(site[1]);
   }
  }
  if(stepNo===4){
   if(cmd===upstream)return failedUpstream?err(7,'curl: (7) Failed to connect to 127.0.0.1 port 8080'):reply(200,json,'{"status":"ready"}');
   if(cmd===request||cmd==='curl --fail -i http://127.0.0.1/'){
    if(!failedUpstream)return reply(200,json,'{"status":"ready"}');
    proxyErrors.push(refusal);
    if(cmd.startsWith('curl --fail'))return err(22,'curl: (22) The requested URL returned error: 502');
    return reply(502,html);
   }
   if(cmd===proxyLog)return ok(proxyErrors.at(-1)??'');
  }
  if(stepNo===5){
   const select=/^openssl s_client -connect 127\.0\.0\.1:443(?: -servername ([A-Za-z0-9.-]+))?(?: -verify_hostname ([A-Za-z0-9.-]+))?$/.exec(cmd);
   if(select){
    const cert=certificates.get(select[1])??certificates.get('default.example');
    const code=select[2]&&select[2]!==cert.subject?62:cert.trusted?0:20;
    // s_client without -verify_return_error reports verification failures but
    // may exit zero; the hostname is independent from the requested SNI.
    return ok('subject=CN='+cert.subject+'\nissuer=CN='+cert.issuer+'\nVerify return code: '+code+' ('+(code===0?'ok':'hostname mismatch')+')');
   }
   const secure=/^curl -i --resolve ([A-Za-z0-9.-]+):443:127\.0\.0\.1 https:\/\/([A-Za-z0-9.-]+)\/$/.exec(cmd);
   if(secure&&secure[1]===secure[2]){
    const cert=certificates.get(secure[2])??certificates.get('default.example');
    if(!cert.trusted||cert.subject!==secure[2])return err(60,'curl: (60) SSL: certificate subject name does not match target hostname');
    return reply(200,html,secure[2]==='lab.example'?'<h1>Campus secure</h1>':'<h1>Default secure</h1>');
   }
   if(cmd==='curl -i https://127.0.0.1/')return err(60,'curl: (60) SSL: certificate does not match IP address 127.0.0.1');
   if(cmd===renewal){
    if(!guided)return err(1,'Complete the TLS checks before the separate staged renewal rehearsal.');
    renewed=true; // no served certificate change; independent staged account.
    return ok('All simulated renewals succeeded.');
   }
  }
  return null;
 };
 const label=()=>stepNo===4?(failedUpstream?'Separate failed upstream':'Healthy upstream'):stepNo===5?(renewed?'ACME rehearsal verified':'TLS certificate fixture'):[2,6].includes(stepNo)?'Nginx active revision '+web.active.rev:stepNo===3?'Apache named sites':'Local HTTP server';
 return {
  goal:goal+' Commands operate on a virtual fixture only.',commands:[...commands],
  status:()=>[label(),'Completed '+cursor+'/'+plan.length,cursor===plan.length?'Verified':'Awaiting next check'],
  run(input){
   const cmd=String(input??'').trim(),guided=cursor<plan.length&&cmd===plan[cursor];
   if(cmd==='help')return {...ok(commands.join('\n')),solved:false};
   // Only expected checkpoints authorize changes; exploration never advances.
   const r=result(cmd,guided);
   if(!r)return {...err(127,'Only supported local virtual commands are available.'),solved:false};
   if(!guided||r.code!==0)return {...r,solved:false};
   cursor++;
   let hint='';
   if(stepNo===4&&cursor===2){failedUpstream=true;hint='Next: separate prepared failure snapshot; upstream is now unavailable.';}
   if(stepNo===5&&cursor===2)hint='Next: separate staged ACME renewal example, not the local CA certificate.';
   return {...r,solved:cursor===plan.length,hint};
  },
 };
}
