import{e as u,l as C,p as P}from"./index-CiQDyudM.js";const L={"not-started":"Not started","in-progress":"In progress",done:"Done"},T={"not-started":"○","in-progress":"◐",done:"✓"},k=s=>`<span class="practice-catalog__status" data-state="${s}">
  <span aria-hidden="true">${T[s]}</span> ${L[s]}</span>`,S=(s,c,g,r=!1)=>`<a class="btn btn--sm${r?" btn--primary":""}" href="${u(s)}" aria-label="${u(c+" "+g)}">${c} <span aria-hidden="true">→</span></a>`,b=s=>(s==null?void 0:s.completed)===!0,q=s=>s==="hard"?"Hard":s;function A(s,c,g,r){return c?`<div class="practice-catalog__meter">
    <progress value="${s}" max="${c}" aria-label="${u(g+" progress")}"></progress>
    <small>${s} / ${c} ${r}</small>
  </div>`:""}function B({labs:s,topicTitles:c,labCounts:g,progress:r,store:m}){const o=r.labs(),d=s.filter(e=>!e.brief),l=new Map;for(const e of d)l.has(e.topic)||l.set(e.topic,[]),l.get(e.topic).push(e);const t=[...c].map(([e,a],v)=>{const f=l.get(e)??[],y=f.filter(_=>b(o[_.id])).length,M=y&&y===f.length?"done":f.some(_=>{var j;return((j=o[_.id])==null?void 0:j.started)||b(o[_.id])})?"in-progress":"not-started";return{id:e,title:a,number:v+1,count:g.get(e),done:y,status:M}}).filter(e=>e.count),n=m.get("practice-last-lab",null),$=d.find(e=>e.id===(n==null?void 0:n.id)&&e.topic===(n==null?void 0:n.topic)),i=$&&!b(o[$.id])?$:[...Object.keys(o)].reverse().map(e=>d.find(a=>a.id===e)).find(e=>{var a;return e&&((a=o[e.id])==null?void 0:a.started)&&!b(o[e.id])}),h=t.reduce((e,a)=>e+a.count,0),p=t.reduce((e,a)=>e+a.done,0);return{title:"Lab topics",subtitle:"Browse labs by Linux section.",rows:t,metric:`${p} / ${h} labs done`,resume:i&&`<aside class="card practice-catalog__resume" aria-labelledby="practice-resume-title">
      <div><h3 id="practice-resume-title">Continue where you left off</h3>
        <strong>${u(i.title)}</strong><p>${u(c.get(i.topic))}</p></div>
      ${S(C(i.id,{topic:i.topic}),"Continue lab",i.title,!0)}
    </aside>`,render:e=>E(e.map(a=>`<article class="card practice-catalog__card">
      <div class="practice-catalog__card-top"><span class="practice-catalog__number" aria-label="Section ${a.number}">${String(a.number).padStart(2,"0")}</span>${k(a.status)}</div>
      <h3>${u(a.title)}</h3>
      <div class="practice-catalog__card-bottom">
        ${A(a.done,a.count,a.title,a.count===1?"lab done":"labs done")}
        ${S(C(null,{topic:a.id}),a.status==="done"?"Review":a.status==="in-progress"?"Continue":"Start",a.title)}
      </div>
    </article>`))}}function H({projects:s,progress:c,store:g}){const r=c.projects(),m=c.labs(),o=g.get("project-checks",{})??{},d=s.map(t=>{const n=t.stages??[],$=new Set(Array.isArray(o[t.id])?o[t.id]:[]),i=t.requirements??[],h=n.length>0;return{...t,status:P(t,r,m),mini:t.id.startsWith("mp_"),done:h?n.filter(({id:p,goal:e})=>{var a,v;return e==null?b(m[p]):(v=(a=m[p])==null?void 0:a.goals)==null?void 0:v[e]}).length:i.filter((p,e)=>$.has(e)).length,total:h?n.length:i.length,unit:h?"labs done":"requirements checked"}}),l=t=>`<article class="card practice-catalog__card practice-catalog__project">
    <div class="practice-catalog__card-top">
      <div class="practice-catalog__tags">${[q(t.level),t.minutes&&t.minutes+" min"].filter(Boolean).map(n=>`<span>${u(n)}</span>`).join("")}</div>
      ${k(t.status)}
    </div>
    <h4>${u(t.title)}</h4>
    ${t.scenario?`<p class="practice-catalog__scenario">${u(t.scenario)}</p>`:""}
    ${Array.isArray(t.skills)&&t.skills.length?`<ul class="practice-catalog__skills" aria-label="Skills">${t.skills.map(n=>`<li>${u(n)}</li>`).join("")}</ul>`:""}
    <div class="practice-catalog__card-bottom">
      ${A(t.done,t.total,t.title,t.unit)}
      ${S("#/practice/projects/"+t.id,t.status==="done"?"Review":t.status==="in-progress"?"Continue":"Open project",t.title)}
    </div>
  </article>`;return{title:"Projects",subtitle:"Apply Linux skills to practical scenarios.",rows:d,levels:[...new Set(d.map(t=>t.level).filter(Boolean))],metric:`${d.filter(t=>t.status==="done").length} / ${d.length} projects done`,render:t=>[["Projects and capstones",!1],["Mini projects",!0]].map(([n,$])=>{const i=t.filter(h=>h.mini===$);return i.length?`<section class="practice-catalog__group"><h3>${n} <span>${i.length}</span></h3>${E(i.map(l))}</section>`:""}).join("")}}const E=s=>`<div class="practice-catalog__grid">${s.join("")}</div>`;function O(s,c,g){var h;const r=s==="labs"?B(g):H(g),m=s==="labs"?"lab topics":"projects";c.innerHTML=`<section class="practice-catalog" aria-labelledby="practice-catalog-title">
    <header class="practice-catalog__header">
      <div><h2 id="practice-catalog-title">${r.title}</h2><p>${r.subtitle}</p></div>
      <p class="practice-catalog__metric">${r.metric}</p>
    </header>
    ${r.resume||""}
    <div class="card practice-catalog__filters">
      <label>Search ${m}<input type="search" data-catalog-query placeholder="${s==="labs"?"Search by topic":"Search by title or scenario"}"></label>
      ${(h=r.levels)!=null&&h.length?`<label>Difficulty<select data-catalog-level><option value="">All difficulties</option>
        ${r.levels.map(p=>`<option value="${u(p)}">${u(q(p))}</option>`).join("")}</select></label>`:""}
      <label>Status<select data-catalog-status><option value="">All statuses</option>
        ${Object.entries(L).map(([p,e])=>`<option value="${p}">${e}</option>`).join("")}</select></label>
      <button type="button" class="btn btn--sm" data-catalog-clear hidden>Clear filters</button>
    </div>
    <p role="status" class="practice-catalog__results" data-catalog-count></p>
    <div data-catalog-results></div>
  </section>`;const o=c.querySelector("[data-catalog-query]"),d=c.querySelector("[data-catalog-status]"),l=c.querySelector("[data-catalog-level]"),t=c.querySelector("[data-catalog-clear]"),n=c.querySelector("[data-catalog-count]"),$=c.querySelector("[data-catalog-results]"),i=()=>{const p=o.value.trim().toLowerCase(),e=r.rows.filter(a=>(!d.value||a.status===d.value)&&(!(l!=null&&l.value)||a.level===l.value)&&(!p||[a.title,a.scenario,...Array.isArray(a.skills)?a.skills:[]].join(" ").toLowerCase().includes(p)));t.hidden=!o.value&&!d.value&&!(l!=null&&l.value),n.textContent=`${e.length} of ${r.rows.length} ${m}`,$.innerHTML=e.length?r.render(e):'<div class="card practice-catalog__empty"><h3>No matches</h3><p>Try another search or clear the filters.</p></div>'};o.addEventListener("input",i),d.addEventListener("change",i),l==null||l.addEventListener("change",i),t.addEventListener("click",()=>{o.value=d.value="",l&&(l.value=""),i(),o.focus()}),i()}export{O as renderPracticeCatalog};
