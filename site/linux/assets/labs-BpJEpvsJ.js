const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-CSHwZaZJ.js","assets/index-Bh5ef2r1.css"])))=>i.map(i=>d[i]);
import{a as H,s as N,_ as r,i as C,p as ft,o as et,c as at,b as bt,l as rt,d as st,g as _t}from"./index-CSHwZaZJ.js";const gt=Object.assign({"./practice-data/automation.json":()=>r(()=>import("./automation-K6fnWhzg.js"),[]).then(t=>t.default),"./practice-data/backup.json":()=>r(()=>import("./backup-DUlgaZHc.js"),[]).then(t=>t.default),"./practice-data/basics.json":()=>r(()=>import("./basics-BuE3drXy.js"),[]).then(t=>t.default),"./practice-data/boot.json":()=>r(()=>import("./boot-DxQQ-IRT.js"),[]).then(t=>t.default),"./practice-data/commands.json":()=>r(()=>import("./commands-CMjDX0Iu.js"),[]).then(t=>t.default),"./practice-data/containers.json":()=>r(()=>import("./containers-K6fnWhzg.js"),[]).then(t=>t.default),"./practice-data/disks.json":()=>r(()=>import("./disks-CT8-fifp.js"),[]).then(t=>t.default),"./practice-data/env.json":()=>r(()=>import("./env-7DB_4gRn.js"),[]).then(t=>t.default),"./practice-data/files.json":()=>r(()=>import("./files-Buwbhrnq.js"),[]).then(t=>t.default),"./practice-data/filesystems.json":()=>r(()=>import("./filesystems-SP7kg_YX.js"),[]).then(t=>t.default),"./practice-data/firewall.json":()=>r(()=>import("./firewall-BnSs8DOV.js"),[]).then(t=>t.default),"./practice-data/groups.json":()=>r(()=>import("./groups-6JjhToYL.js"),[]).then(t=>t.default),"./practice-data/kernel.json":()=>r(()=>import("./kernel-879rk_ov.js"),[]).then(t=>t.default),"./practice-data/logs.json":()=>r(()=>import("./logs-BecCehSI.js"),[]).then(t=>t.default),"./practice-data/lvm.json":()=>r(()=>import("./index-CSHwZaZJ.js").then(t=>t.h),__vite__mapDeps([0,1])).then(t=>t.default),"./practice-data/monitoring.json":()=>r(()=>import("./monitoring-DPDPYc0j.js"),[]).then(t=>t.default),"./practice-data/networking.json":()=>r(()=>import("./networking-vYJvPbw6.js"),[]).then(t=>t.default),"./practice-data/packages.json":()=>r(()=>import("./packages-UNby1PIS.js"),[]).then(t=>t.default),"./practice-data/permissions.json":()=>r(()=>import("./permissions-DXHzHlHr.js"),[]).then(t=>t.default),"./practice-data/processes.json":()=>r(()=>import("./processes-Cy_ahlmL.js"),[]).then(t=>t.default),"./practice-data/scheduling.json":()=>r(()=>import("./scheduling-ChjxWKnx.js"),[]).then(t=>t.default),"./practice-data/scripting.json":()=>r(()=>import("./scripting-WBoeBl0w.js"),[]).then(t=>t.default),"./practice-data/security.json":()=>r(()=>import("./security-Bh0PbGrY.js"),[]).then(t=>t.default),"./practice-data/services.json":()=>r(()=>import("./services-DY5kwQqL.js"),[]).then(t=>t.default),"./practice-data/ssh.json":()=>r(()=>import("./ssh-Zi86jVlm.js"),[]).then(t=>t.default),"./practice-data/swap.json":()=>r(()=>import("./swap-B8dTfWck.js"),[]).then(t=>t.default),"./practice-data/text.json":()=>r(()=>import("./text-K6fnWhzg.js"),[]).then(t=>t.default),"./practice-data/troubleshooting.json":()=>r(()=>import("./troubleshooting-C3daKE3O.js"),[]).then(t=>t.default),"./practice-data/users.json":()=>r(()=>import("./users-8vGv_HAt.js"),[]).then(t=>t.default),"./practice-data/webserver.json":()=>r(()=>import("./webserver-Id6sFHAw.js"),[]).then(t=>t.default)}),nt=new Map(H.map(t=>[t.id,t])),U=new Map,l=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),ot=()=>N.get("lab-progress",{})??{},T=(t,e)=>rt(e,{topic:t}),W=t=>"lab-session:"+t.id,lt=(t,e)=>{var d,p;return(d=e[t.id])!=null&&d.completed?"Done":(p=e[t.id])!=null&&p.started?"In progress":"Not started"},$t=(t,e)=>Object.values(e).filter(d=>d.section===t&&d.completed).length,ct=t=>({"Not started":"new","In progress":"active",Done:"done"})[t],dt=[["Guided",t=>t.kind==="guided"],["Independent",t=>t.kind==="independent"],["Daily tickets",t=>t.kind==="task"&&t.track!=="troubleshooting"],["Troubleshooting",t=>t.track==="troubleshooting"],["Checkpoint",t=>t.kind==="checkpoint"],["Capstone",t=>t.kind==="capstone"],["Course exercises",t=>!t.kind]],vt=t=>{var e;return(e=dt.find(([,d])=>d(t)))==null?void 0:e[0]},it=({section:t,id:e,goal:d})=>rt(e,{topic:t,goal:d==null?void 0:d+1});function ut(t,e,d,p){return H.map((h,m)=>{const c=h.id===t,o=$t(h.id,p);return`<li class="lab-section${c?" lab-section--open":""}">
      <a class="lab-section__link" href="${T(h.id)}"${c&&!e?' aria-current="page"':""}>
        <span class="topic-num">${String(m+1).padStart(2,"0")}</span>
        <span class="lab-section__title">${l(h.title)}</span><span class="lab-count">${o}/${h.count}</span>
        <progress aria-label="${l(h.title)} labs complete" max="${h.count||1}" value="${o}"></progress>
      </a>
      ${c&&d.length?`<ul class="lab-section__items">${d.map(g=>{const v=lt(g,p);return`<li><a href="${T(h.id,g.id)}"${g.id===e?' aria-current="page"':""}>
          <span>${l(g.title)}</span><span class="lab-state lab-state--${ct(v)}">${v}</span></a></li>`}).join("")}</ul>`:""}
    </li>`}).join("")}function Et(t,e,d,p,h){const m=c=>`<ul class="lab-library">${c.map(o=>{const g=lt(o,p);return`<li><a href="${T(t.id,o.id)}"><span>
        <strong>${l(o.title)}</strong><small>${l(o.level)} · ${o.goals.length} ${o.goals.length===1?"goal":"goals"}${o.transcripts?" · Guided simulation":""}</small>
        </span><span class="lab-state lab-state--${ct(g)}">${g}</span>${C("right",13)}</a></li>`}).join("")}</ul>`;return`<section class="card lab-sheet">
    <div class="lab-goal-head lab-list-heading"><h2>${l(t.title)}</h2>
      ${h?`<a class="btn btn--sm" href="${T(t.id)}">Show all section labs</a>`:""}</div>
    ${h?`<p>Exercises linked to step ${h}.</p>`:""}
    ${d.length?`<details class="lab-briefs">
      <summary>Course briefs <span class="lab-count">${d.length}</span></summary>
      <p>Read the original task or assignment and complete it in a Linux environment.</p>
      <ul class="lab-library">${d.map(c=>`<li><a href="${T(t.id,c.id)}">
        <strong>${l(c.title)}</strong><span class="lab-state">${c.source==="c1-task"?"Task":"Assignment"}</span>${C("right",13)}</a></li>`).join("")}</ul>
    </details>`:""}
    ${e.length?e.some(c=>c.kind)?dt.map(([c,o])=>{const g=e.filter(o);return g.length?`<section class="lab-track"><h3>${c} <span class="lab-count">${g.length}</span></h3>${m(g)}</section>`:""}).join(""):m(e):`<p>There are no runnable exercises for ${h?"this step":"this section"} yet.</p>
      <a class="btn btn--sm" href="#/${t.id}/${h||1}">Review the lesson</a>`}

  </section>`}function yt(t,e){return`<article class="card lab-sheet lab-source-brief">
    <div class="lab-brief__meta"><a href="${T(t.id)}">${C("left",13)} ${l(t.title)}</a>
      <span class="tag tag--technique">Course brief</span></div>
    <h2>${l(e.title)}</h2><p>${l(e.scenario)}</p>
    <h3>Requirements</h3><ol>${e.requirements.map(({text:d})=>`<li>${l(d)}</li>`).join("")}</ol>
    ${e.expectedOutput?`<h3>Expected result</h3><p>${l(e.expectedOutput)}</p>`:""}
    <p>Complete this activity in a Linux environment. It has no automatic checks in Practice.</p>
    <a class="btn btn--sm" href="${l(e.learnLink)}">Review the lesson</a>
  </article>`}async function xt(t,e,d,p){const h=ot();t.setAttribute("aria-busy","true");const m=nt.get(e)??nt.get("files");let c;try{U.has(m.id)||U.set(m.id,await gt[`./practice-data/${m.id}.json`]()),c=U.get(m.id)}catch{t.innerHTML='<p role="alert">Could not load the labs. Reload this page to try again.</p>',t.removeAttribute("aria-busy");return}if(!t.isConnected)return;const o=c.filter(({mode:f})=>f!=="brief"),g=c.filter(({mode:f})=>f==="brief"),v=o.find(({id:f})=>f===d),L=g.find(({id:f})=>f===d),k=/^[1-9]\d*$/.test(p.get("step")??"")?Number(p.get("step")):null,x=f=>!k||f.learnLink===`#/${m.id}/${k}`,j=o.filter(x);t.innerHTML=`<div class="lab-layout">
    <details class="card lab-catalog"${v||L?"":" open"}>
      <summary>Browse sections <span class="lab-count">${H.length}</span></summary>
      <nav aria-label="Linux practice sections"><ol>${ut(m.id,(v==null?void 0:v.id)??(L==null?void 0:L.id),j,h)}</ol></nav>
    </details>
    <div class="lab-main">${v?'<div class="lab-workspace"></div>':L?yt(m,L):Et(m,j,g.filter(x),h,k)}</div>
  </div>`,t.removeAttribute("aria-busy");const w=t.querySelector(".lab-catalog");matchMedia("(min-width: 751px)").matches&&(w.open=!0);const y=t.querySelector(".lab-section--open");y&&w.open&&(w.querySelector("nav").scrollTop=Math.max(0,y.offsetTop-w.querySelector("ol").offsetTop-46)),v&&kt(t,v,o,m,p.get("goal"))}function kt(t,e,d,p,h){var X,Y,tt;const m=t.querySelector(".lab-workspace"),c=N.get(W(e),{})??{},o=e.kind==="capstone",g=o&&ft.find(({id:a})=>a===e.id),v=Number(h)-1,L=o&&Number.isInteger(v)&&v>=0&&v<e.goals.length?v:-1,k=(X=e.variantFixtures)!=null&&X.length?Number.isInteger(c.variant)?c.variant:Math.floor(Math.random()*e.variantFixtures.length):void 0;k!==void 0&&c.variant!==k&&N.set(W(e),{...c,variant:k});let x=c.startedAt??null,j=c.finishedAt??null,w=[],y=Array.isArray(c.entered)?c.entered.filter(a=>typeof a=="string"):[],f=Object.fromEntries(Object.entries(c.hints??{}).filter(([a,n])=>/^\d+$/.test(a)&&+a<e.goals.length&&Number.isInteger(n)&&n>=1&&n<=3)),_=et(e,k);const K=d[d.indexOf(e)+1],z=H.slice(H.indexOf(p)+1).find(({count:a})=>a>0),pt=K?T(p.id,K.id):z?T(z.id):"#/practice/lab";m.innerHTML=`
    <section class="card lab-sheet lab-brief" aria-labelledby="lab-title">
      <div class="lab-brief__meta">
        <a href="${o?"#/practice/projects":T(p.id)}">${C("left",13)} ${l(o?"Projects":p.title)}</a>
        ${e.transcripts||e.kind?`<span class="tag tag--technique">${e.transcripts?"Guided simulation":vt(e)}</span>`:""}
      </div>
      <h2 id="lab-title">${l(e.title)}</h2><p class="lab-state">${l(e.level)} · ${Math.max(10,e.goals.length*5)} min estimated</p><p>${l(e.brief??e.scenario)}</p>
      ${g?`<p class="lab-architecture">${l(g.architecture)}</p>`:""}
      ${e.variantFixtures?'<p class="lab-timer">Elapsed <time id="lab-timer" datetime="PT0S">0:00</time></p>':""}
      ${e.budget?'<p id="lab-budget" aria-live="polite"></p>':""}
      <div class="lab-goal-head"><h3>${o?"Milestones":"Goals"}</h3><span id="lab-goal-count"></span></div>
      <ol class="lab-goals">${e.goals.map((a,n)=>`<li${L===n?' aria-current="step"':""}><span aria-hidden="true" class="lab-goal-check"></span><span>${o?`<a href="${it({section:p.id,id:e.id,goal:n})}">${l(a)}</a>`:l(a)}</span><span class="sr-only lab-goal-state"></span></li>`).join("")}</ol>
    </section>
    <details class="card lab-guide">
      <summary>Lab guide</summary>
      <div class="lab-guide__body">
        <label for="lab-hint-goal">Goal to get help with</label>
        <select id="lab-hint-goal">${e.goals.map((a,n)=>`<option value="${n}">${n+1}. ${l(a)}</option>`).join("")}</select>
        <div id="lab-hint-text" aria-live="polite"></div>
        <button type="button" class="btn btn--sm" id="lab-hint">Show a nudge</button>
        <details class="lab-details"><summary>Verify and review</summary>
          ${e.verify.length?`<h3>Verification commands</h3>${at(e.verify.join(`
`))}`:""}
          <h3>Expected result</h3><pre>${l(e.expectedOutput)}</pre>
          ${e.commonMistake?`<h3>Common mistake</h3><pre>$ ${l(e.commonMistake.command)}${e.commonMistake.message?`
`+l(e.commonMistake.message):""}
Exit ${e.commonMistake.code}</pre>
            ${(Y=e.commonMistake.unmetGoals)!=null&&Y.length?`<p>Goals still open</p><ul>${e.commonMistake.unmetGoals.map(a=>`<li>${l(a)}</li>`).join("")}</ul>`:""}`:""}
          ${e.requirements?`<h3>Course requirements</h3><ol>${e.requirements.map(({text:a,checked:n})=>`<li>${l(a)}
            ${n?"":'<span class="lab-requirement-note">Complete separately</span>'}</li>`).join("")}</ol>`:(tt=e.manual)!=null&&tt.length?`<h3>Discuss or try on a Linux machine</h3><ul>${e.manual.map(a=>`<li>${l(a)}</li>`).join("")}</ul>`:""}
        </details>
        <details class="lab-details" id="lab-solution"><summary>Solution</summary>
          ${at(e.solution.join(`
`))}
        </details>
      </div>
    </details>
    <section class="term lab-terminal" aria-label="Lab terminal">
      <div class="term__bar"><i></i><i></i><i></i><span>${e.transcripts?"Guided simulation":"Virtual Linux"} · bash</span></div>
      <div class="term__screen lab-terminal__output" tabindex="0" aria-label="Terminal output"></div>
      <form class="lab-terminal__form t-input" autocomplete="off">
        <span class="t-user"></span><span class="t-path"></span>
        <textarea aria-label="Lab shell input" rows="1" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea>
        <button type="submit" class="lab-run">Run</button>
      </form>
    </section>
    ${e.whyItWorks?`<aside class="card lab-review" id="lab-review" hidden><h3>${o?"What a real team would do next":"Why it works"}</h3><p>${l(e.whyItWorks)}</p></aside>`:""}
    <footer class="lab-actions">
      <div class="lab-actions__status" role="status" id="lab-status"></div>
      <div class="lab-actions__buttons">
        <button class="btn btn--sm" id="lab-check">Check</button>
        <button class="btn btn--sm" id="lab-reset">Reset lab</button>
        <a class="btn btn--sm" href="${l(e.learnLink)}">Review the lesson</a>
        <a class="btn btn--sm btn--primary" id="lab-next" href="${o?"#/practice/projects":pt}">${o?"All projects":"Next lab"} ${C("right",13)}</a>
      </div>
    </footer>
    <dialog class="card lab-dialog"><form method="dialog"><h3>Reset this lab?</h3><p>This clears the virtual workspace, command history and progress for this lab.</p><div>
      <button class="btn btn--sm" value="cancel">Cancel</button><button class="btn btn--sm btn--primary" value="reset">Reset lab</button>
    </div></form></dialog>
    <dialog class="card lab-dialog lab-crontab"><form>
      <h3>Edit crontab</h3><p>Use one schedule per line. Jobs are saved in this lab’s virtual crontab.</p>
      <textarea aria-label="Crontab entries" rows="6" spellcheck="false"></textarea>
      <div><button class="btn btn--sm" type="button" id="lab-editor-cancel">Cancel</button>
      <button class="btn btn--sm btn--primary" type="submit">Save crontab</button></div>
    </form></dialog>`;const i=a=>m.querySelector(a);bt(m),matchMedia("(min-width: 751px)").matches&&(i(".lab-guide").open=!0);const E=i(".lab-terminal textarea"),D=i(".lab-terminal__output"),V=i("#lab-hint-goal");let S=y.length,O="crontab",M=L>=0;M&&(V.value=String(L));const q=i("#lab-timer"),F=()=>{if(!q)return;const a=x?Math.max(0,Math.floor(((j??Date.now())-x)/1e3)):0;q.textContent=`${Math.floor(a/60)}:${String(a%60).padStart(2,"0")}`,q.dateTime=`PT${a}S`};if(q){F();const a=setInterval(()=>{!m.isConnected||m.closest("[hidden]")?clearInterval(a):F()},1e3)}const A=(a,n="")=>{const s=document.createElement("div");for(s.className="t-line "+n,s.textContent=a,D.append(s);D.childElementCount>240;)D.firstElementChild.remove();D.scrollTop=D.scrollHeight},Z=()=>{var a;return((a=_.inspect("/etc/hostname"))==null?void 0:a.content.trim())||"web01"},mt=()=>`${_.state.user}@${Z()}:${_.pretty(_.state.cwd)}${_.state.user==="root"?"#":"$"} `,ht=()=>{i(".t-input .t-user").textContent=_.state.user+"@"+Z()+":",i(".t-input .t-path").textContent=_.pretty(_.state.cwd)+(_.state.user==="root"?"# ":"$ ")},J=()=>{D.replaceChildren(),A(e.transcripts?"Run the matching command to advance the recorded scenario.":"Try the commands in this lab. All changes stay in this sandbox.","t-dim")},Q=(a,n=!1)=>{A(mt()+a,"lab-terminal__command");const s=_.run(a);if(o&&(w=st(e,_,w)),s.clear&&D.replaceChildren(),s.out&&!s.editor&&A(s.out),s.err&&A(s.err,"t-err"),s.editor&&n){O=s.editor;const u=i(".lab-crontab"),$=O==="crontab";u.querySelector("h3").textContent=$?"Edit crontab":"Edit "+O.target,u.querySelector("p").textContent=$?"Use one schedule per line.":"Edit the file in the virtual workspace.",u.querySelector("textarea").setAttribute("aria-label",$?"Crontab entries":"File contents"),u.querySelector("textarea").value=s.out??"",u.querySelector('button[type="submit"]').textContent=$?"Save crontab":"Save file",u.showModal()}s.foreground?A("Foreground job running. Press Ctrl+Z to suspend.","t-dim"):A(`exit ${s.code}`,s.code?"t-err":"t-dim")},B=()=>{const a=+V.value,n=f[a]??0,s=document.createElement("pre");n&&(s.textContent=e.hints[a][n-1]),i("#lab-hint-text").replaceChildren(...n?[s]:[]),i("#lab-hint").textContent=["Show a nudge","Show command shape","Show full answer","Answer peeked"][n],i("#lab-hint").disabled=n===3},R=(a=!1,n=!1)=>{const s=o?st(e,_,w):_t(e,_),u=s.filter(Boolean).length,$=u===e.goals.length;if(e.budget){const b=Math.min(e.budget,_.state.events.length);i("#lab-budget").textContent=`${b}/${e.budget} investigation commands used`+(b===e.budget&&!$?". Reset this lab to try another sequence.":".")}x&&$&&!j&&(j=Date.now()),$||(j=null),F();const I=Object.values(f).includes(3);if(a){N.set(W(e),{entered:y,hints:f,...k!==void 0&&{variant:k,startedAt:x,finishedAt:j}});const b=ot();y.length||Object.keys(f).length?b[e.id]={section:p.id,started:!0,completed:$,goals:s,hints:f,peeked:I}:delete b[e.id],N.set("lab-progress",b),t.querySelector(".lab-catalog ol").innerHTML=ut(p.id,e.id,d,b)}if(i(".lab-goals").querySelectorAll("li").forEach((b,P)=>{b.classList.toggle("lab-goal--done",s[P]),b.firstElementChild.innerHTML=s[P]?C("check",13):"",b.lastElementChild.textContent=s[P]?"Complete":"Incomplete"}),i("#lab-goal-count").textContent=`${u}/${e.goals.length} complete`,i("#lab-status").textContent=$?`Lab complete${I?" · answer peeked":""}`:`${n?"Checked · ":""}${u}/${e.goals.length} goals complete${I?" · answer peeked":""}`,i("#lab-status").classList.toggle("lab-complete",$),i("#lab-review")&&(i("#lab-review").hidden=!$),o){const b=s.indexOf(!1),P=i("#lab-next");P.href=b===-1?"#/practice/projects":it({section:p.id,id:e.id,goal:b}),P.innerHTML=`${b===-1?"All projects":"Go to next milestone"} ${C("right",13)}`}M||(V.value=String(Math.max(0,s.indexOf(!1)))),B(),ht()};J();for(const a of y)Q(a);R(),V.addEventListener("change",()=>{M=!0,B()}),i("#lab-hint").addEventListener("click",()=>{const a=+V.value;f[a]=Math.min(3,(f[a]??0)+1),M=!0,R(!0)});const G=a=>{q&&!x&&(x=Date.now()),y.push(a),Q(a,!0),S=y.length,R(!0)};i("#lab-editor-cancel").addEventListener("click",()=>i(".lab-crontab").close()),i(".lab-crontab form").addEventListener("submit",a=>{a.preventDefault();const n=i(".lab-crontab textarea").value.replace(/\r\n/g,`
`).trimEnd();if(n.length>3700){A("The virtual editor accepts up to 3,700 characters.","t-err");return}let s="CRONTAB";for(;n.split(`
`).includes(s);)s+="_";if(i(".lab-crontab").close(),O!=="crontab"){const u=b=>"'"+b.replaceAll("'","'\\''")+"'",$="printf '%b\\n' "+u(n.replaceAll("\\","\\\\").replaceAll(`
`,"\\n")),I=u(O.target);if(O.tool==="systemctl"){const b=u(O.target.slice(0,O.target.lastIndexOf("/")));G("sudo mkdir -p "+b+" && "+$+" | sudo tee "+I+" && sudo systemctl daemon-reload")}else G($+" | tee "+I);E.focus();return}G(`crontab - <<'${s}'
${n}
${s}`),E.focus()}),i("#lab-solution").addEventListener("toggle",a=>{a.currentTarget.open&&(f=Object.fromEntries(e.goals.map((n,s)=>[s,3])),B(),R(!0))}),i(".lab-terminal__form").addEventListener("submit",a=>{a.preventDefault();const n=E.value.trim();if(n.length>4e3){A("This terminal accepts up to 4,000 characters per command.","t-err");return}n&&(G(n),E.value="",E.focus())}),E.addEventListener("keydown",a=>{if(a.ctrlKey&&a.key.toLowerCase()==="z"&&_.state.foreground)a.preventDefault(),G("^Z");else if(a.key==="Enter"&&!a.shiftKey)a.preventDefault(),i(".lab-terminal__form").requestSubmit();else if(a.key==="ArrowUp"||a.key==="ArrowDown"){if(E.value.includes(`
`))return;a.preventDefault(),S=Math.max(0,Math.min(y.length,S+(a.key==="ArrowUp"?-1:1))),E.value=y[S]??""}else if(a.key==="Tab"&&E.value&&!a.shiftKey){const n=E.value.split(" "),s=n.pop(),u=n.length||s.includes("/")?_.completePath(s):_.commands().filter($=>$.startsWith(s));if(!u.length)return;a.preventDefault(),u.length===1&&u[0]!==s?E.value=[...n,u[0]].join(" "):u.length>1&&A(u.join("  "),"t-dim")}}),i("#lab-check").addEventListener("click",()=>R(!0,!0)),i("#lab-reset").addEventListener("click",()=>{const a=i(".lab-dialog");a.returnValue="cancel",a.showModal()}),i(".lab-dialog").addEventListener("close",a=>{a.target.returnValue==="reset"&&(_=et(e,k),y=[],f={},w=[],x=null,j=null,S=0,M=!1,E.value="",J(),R(!0),E.focus())})}export{xt as renderLinuxLab};
