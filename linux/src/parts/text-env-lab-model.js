// Lesson-scoped virtual data only. No host filesystem, shell or environment.
const ok = (out='') => ({code:0,out});
const miss = () => ({code:1,out:''});
const reject = (err='Unsupported bounded virtual command.') => ({code:127,err});
const has = (o,k) => Object.hasOwn(o,k);
const fixture = {'records.txt':'beta:4\nalpha:2\nalpha:3\n','names.txt':'beta\nalpha\nbeta\n'};
const lines = s => s ? s.replace(/\n$/,'').split('\n') : [];
const stream = rows => rows.length ? rows.join('\n')+'\n' : '';
const file = name => fixture[name.replace(/^(?:\.\/|~\/|\/home\/alex\/)/,'')];
function tokenize(s) {
  const stages=[[]]; let q='', word='', started=false;
  const flush=()=>{if(started)stages.at(-1).push(word);word='';started=false;};
  for(const c of s) {
    if(q){if(c===q)q='';else word+=c;}
    else if(c==="'"||c==='"'){q=c;started=true;}
    else if(c==='|'){flush();stages.push([]);}
    else if(c==='<'){flush();stages.at(-1).push('<');}
    else if(/\s/.test(c))flush();
    else {if(';>&\\'.includes(c)||c.charCodeAt(0)===96)return null;word+=c;started=true;}
  }
  flush(); return q||stages.some(a=>!a.length)||stages.length>6?null:stages;
}
function matcher(p) {
  const m=/^(\^?)([A-Za-z0-9_: -]{1,48})(\$?)$/.exec(p);
  if(!m)return null;
  const [,a,v,b]=m;
  return r=>a&&b?r===v:a?r.startsWith(v):b?r.endsWith(v):r.includes(v);
}
function textModel(){
  let badge='Streams ready';
  return {status:()=>['Read-only fixtures',badge],run(cmd){
    const stages=tokenize(cmd);if(!stages)return reject();
    let input=null,result;
    for(const [name,...args] of stages){
      function source(rest){
        if(rest.length===2&&rest[0]==='<'&&input===null)rest=rest.slice(1);
        if(rest.length===0&&input!==null)return input;
        if(rest.length!==1||input!==null)throw Error('Supply one virtual file or stream.');
        const f=file(rest[0]);if(typeof f!=='string')throw Error('Virtual file not found: '+rest[0]);return f;
      }
      try{
        let rows,flag,n;
        switch(name){
          case 'cat':result=ok(source(args));break;
          case 'head':case 'tail':
            n=10;if(args[0]==='-n'){args.shift();if(!/^\d{1,2}$/.test(args[0]??''))return reject();n=Number(args.shift());}
            rows=lines(source(args));result=ok(stream(name==='head'?rows.slice(0,n):n?rows.slice(-n):[]));break;
          case 'wc':{
            flag=args.shift();if(!['-l','-w','-c'].includes(flag))return reject();
            const data=source(args);
            n=flag==='-l'?(data.match(/\n/g)??[]).length:flag==='-w'?(data.match(/\S+/g)??[]).length:data.length;
            result=ok(String(n)+(args.length===1?' '+args[0]:'')+'\n');break;
          }
          case 'grep':{
            flag=['-v','-n','-c'].includes(args[0])?args.shift():'';
            const match=matcher(args.shift()??'');if(!match)return reject('Use literal text with optional ^ or $ anchors.');
            rows=lines(source(args)).map((r,i)=>({r,i})).filter(({r})=>flag==='-v'?!match(r):match(r));
            result={code:rows.length?0:1,out:flag==='-c'?rows.length+'\n':stream(rows.map(({r,i})=>flag==='-n'?(i+1)+':'+r:r))};break;
          }
          case 'cut':{
            const d=/^-d(.)$/.exec(args.shift()??''),f=/^-f([1-9])$/.exec(args.shift()??'');
            if(!d||!f)return reject();
            result=ok(stream(lines(source(args)).map(r=>r.includes(d[1])?r.split(d[1])[Number(f[1])-1]??'':r)));break;
          }
          case 'sort':
            flag=args[0]==='-r'&&!!args.shift();rows=lines(source(args)).sort();result=ok(stream(flag?rows.reverse():rows));break;
          case 'uniq':{
            flag=args[0]==='-c'&&!!args.shift();const groups=[];
            for(const r of lines(source(args))){if(groups.at(-1)?.r===r)groups.at(-1).n++;else groups.push({r,n:1});}
            result=ok(stream(groups.map(g=>flag?String(g.n).padStart(7)+' '+g.r:g.r)));break;
          }
          case 'awk':{
            if(args.shift()!=='-F:')return reject();
            const expr=args.shift()??'',project=/^\{print \$([012])\}$/.exec(expr),sum=/^\$1=="([A-Za-z0-9_-]+)" \{s\+=\$2\} END \{print s\}$/.exec(expr);
            if(!project&&!sum)return reject('Use the demonstrated field or sum expression.');
            rows=lines(source(args));
            if(project)result=ok(stream(rows.map(r=>project[1]==='0'?r:r.split(':')[Number(project[1])-1]??'')));
            else {const matches=rows.filter(r=>r.split(':')[0]===sum[1]);result=ok(matches.length?String(matches.reduce((s,r)=>s+(Number(r.split(':')[1])||0),0))+'\n':'\n');}
            break;
          }
          case 'sed':{
            const m=/^s\/([^/]+)\/([A-Za-z0-9_: -]*)\/$/.exec(args.shift()??'');
            if(!m||!matcher(m[1]))return reject('Only preview substitution with literal text and anchors is supported.');
            const p=m[1],match=matcher(p),needle=p.replace(/^\^/,'').replace(/\$$/,'');
            result=ok(stream(lines(source(args)).map(r=>{if(!match(r))return r;const i=p.endsWith('$')?r.length-needle.length:r.indexOf(needle);return r.slice(0,i)+m[2]+r.slice(i+needle.length);})));break;
          }
          default:return reject();
        }
      }catch(e){return {code:1,err:e.message};}
      input=result.out;
    }
    badge=stages.length+' stage(s) • '+lines(result.out).length+' output lines';
    return {...result,out:result.out.replace(/\n$/,'')};
  }};
}
const profiles={
  '~/.bashrc':'# Lab interactive setting\nexport COURSE=linux',
  '~/.profile':'# Reviewed login settings\nexport COURSE=linux',
  '/etc/profile':'# Virtual system login profile'
};
function environmentModel(stepNo){
  const values={HOME:'/home/alex',USER:'alex',SHELL:'/bin/bash',PATH:'/usr/local/bin:/usr/bin:/bin'};
  const exported=new Set(Object.keys(values));
  if([2,6].includes(stepNo)){values.COURSE=stepNo===2?'linux':'parent';exported.add('COURSE');}
  const child=()=>Object.fromEntries([...exported].filter(k=>has(values,k)).map(k=>[k,values[k]]));
  const read=(o,k)=>has(o,k)?ok(o[k]):miss();
  const mark=value=>{if(value!==undefined)values.COURSE=value;exported.add('COURSE');return ok();};
  const apply=(data,target)=>{for(const row of data.split('\n')){const m=/^export COURSE=([A-Za-z0-9_-]+)$/.exec(row);if(m)target(m[1]);}};
  let badge='No child launched';
  return {status:()=>[has(values,'COURSE')?'COURSE='+values.COURSE+(exported.has('COURSE')?' • exported':' • local'):'COURSE unset',badge],run(cmd){
    let m;
    if((m=/^COURSE=([A-Za-z0-9_-]{1,24})$/.exec(cmd))){values.COURSE=m[1];return ok();}
    if((m=/^export COURSE(?:=([A-Za-z0-9_-]{1,24}))?$/.exec(cmd)))return mark(m[1]);
    if(cmd==='unset COURSE'){delete values.COURSE;exported.delete('COURSE');return ok();}
    if((m=/^printenv (HOME|USER|SHELL|PATH|COURSE)$/.exec(cmd)))return read(child(),m[1]);
    if((m=/^echo (?:"\$(HOME|USER|SHELL|PATH|COURSE)"|\$(HOME|USER|SHELL|PATH|COURSE))$/.exec(cmd)))return ok(values[m[1]??m[2]]??'');
    if(cmd==='env'||cmd==='printenv')return ok(Object.entries(child()).map(([k,v])=>k+'='+v).join('\n'));
    if((m=/^env COURSE=([A-Za-z0-9_-]{1,24}) printenv COURSE$/.exec(cmd))){badge='One-command override';return read({...child(),COURSE:m[1]},'COURSE');}
    if(cmd==='env -u COURSE printenv COURSE'){badge='Child COURSE removed';return miss();}
    if((m=/^(env -u COURSE )?bash -(c|lc|ic) '((?:export COURSE=[A-Za-z0-9_-]{1,24}; )?printenv (?:COURSE|HOME|USER|SHELL|PATH))'$/.exec(cmd))){
      const env=child();if(m[1])delete env.COURSE;
      if(m[2]==='lc'){
        apply(profiles['/etc/profile'],v=>env.COURSE=v);
        const p=['~/.bash_profile','~/.bash_login','~/.profile'].find(k=>has(profiles,k));
        if(p)apply(profiles[p],v=>env.COURSE=v);
        badge='Login child: .profile';
      }else if(m[2]==='ic'){apply(profiles['~/.bashrc'],v=>env.COURSE=v);badge='Interactive child: .bashrc';}
      else badge='Noninteractive child';
      const set=/^export COURSE=([A-Za-z0-9_-]+); /.exec(m[3]);
      if(set)env.COURSE=set[1];return read(env,m[3].split(' ').at(-1));
    }
    if((m=/^cat (~\/\.(?:bashrc|profile|bash_profile|bash_login)|\/etc\/profile)$/.exec(cmd)))return has(profiles,m[1])?ok(profiles[m[1]]):{code:1,err:'Virtual file not found: '+m[1]};
    if(cmd==='source ~/.bashrc'||cmd==='source ~/.profile'){apply(profiles[cmd.slice(7)],mark);badge='Settings sourced in parent';return ok();}
    if(cmd==='ls -a ~')return ok('.\n..\n'+Object.keys(profiles).filter(k=>k.startsWith('~/')).map(k=>k.slice(2)).join('\n'));
    if((m=/^command -v (grep|bash|cat|wc|printenv|env)$/.exec(cmd))){
      const installed={'/usr/bin':['grep','cat','wc','printenv','env'],'/bin':['bash','grep']};
      const p=values.PATH.split(':').find(dir=>installed[dir]?.includes(m[1]));return p?ok(p+'/'+m[1]):miss();
    }
    return reject();
  }};
}
export function textEnvLab(id,stepNo,entry){
  const model=id==='text'?textModel():environmentModel(stepNo);
  const commands=entry.cards.map(card=>card.cmd);let cursor=0;
  const done=()=>cursor===commands.length;
  return {
    goal:entry.goal+' Commands operate on a virtual fixture only.',commands,
    status:()=>[id==='text'?'Virtual stream shell':'Virtual environment','Completed '+cursor+'/'+commands.length,done()?'Verified':'Awaiting next check',...model.status()],
    run(input){
      const cmd=String(input??'').trim();
      if(cmd.length>256||/[\r\n]/.test(cmd))return {...reject(),solved:false};
      if(cmd==='help')return {...ok(commands.join('\n')),solved:false};
      if(done()&&id==='env'&&/^(COURSE=|export COURSE(?:=|$)|unset COURSE$|source )/.test(cmd))return {code:1,err:'Verified parent state preserved. Reset to try another change.',solved:false};
      const planned=!done()&&cmd===commands[cursor];
      if(!planned&&!done()&&commands.slice(cursor+1).includes(cmd))return {code:1,err:'Complete the preceding check before this command.',hint:'Next: '+commands[cursor],solved:false};
      const result=model.run(cmd);
      if(!planned)return {...result,solved:false,hint:result.code===127?'Only bounded virtual fixture commands are supported.':'Exploration only. Complete the next guided check.'};
      const card=entry.cards[cursor];
      if(result.code!==card.code||(result.out??'').trim()!==card.out.trim())return {...result,solved:false,hint:'Unexpected fixture state. Restore the expected value or reset.'};
      cursor++;return {...result,solved:done(),hint:card.code?'Observed expected nonzero status. Continue the exercise.':''};
    }
  };
}
