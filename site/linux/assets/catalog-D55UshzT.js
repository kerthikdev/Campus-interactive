import{e as u,l as C,p as P}from"./index-ezWkMBAH.js";const L={"not-started":"Not started","in-progress":"In progress",done:"Done"},T={"not-started":"○","in-progress":"◐",done:"✓"},k=s=>`<span class="practice-catalog__status" data-state="${s}">
  <span aria-hidden="true">${T[s]}</span> ${L[s]}</span>`,S=(s,c,g,r=!1)=>`<a class="btn btn--sm${r?" btn--primary":""}" href="${u(s)}" aria-label="${u(c+" "+g)}">${c} <span aria-hidden="true">→</span></a>`,m=s=>(s==null?void 0:s.completed)===!0,q=s=>s==="hard"?"Hard":s;function A(s,c,g,r){return c?`<div class="practice-catalog__meter">
    <progress value="${s}" max="${c}" aria-label="${u(g+" progress")}"></progress>
    <small>${s} / ${c} ${r}</small>
  </div>`:""}function B({labs:s,topicTitles:c,labCounts:g,progress:r,store:$}){const o=r.labs(),d=s.filter(a=>!a.brief),l=new Map;for(const a of d)l.has(a.topic)||l.set(a.topic,[]),l.get(a.topic).push(a);const t=[...c].map(([a,e],v)=>{const f=l.get(a)??[],y=f.filter(_=>m(o[_.id])).length,M=y&&y===f.length?"done":f.some(_=>{var j;return((j=o[_.id])==null?void 0:j.started)||m(o[_.id])})?"in-progress":"not-started";return{id:a,title:e,number:v+1,count:g.get(a),done:y,status:M}}).filter(a=>a.count),n=$.get("practice-last-lab",null),b=d.find(a=>a.id===(n==null?void 0:n.id)&&a.topic===(n==null?void 0:n.topic)),i=b&&!m(o[b.id])?b:[...Object.keys(o)].reverse().map(a=>d.find(e=>e.id===a)).find(a=>{var e;return a&&((e=o[a.id])==null?void 0:e.started)&&!m(o[a.id])}),h=t.reduce((a,e)=>a+e.count,0),p=t.reduce((a,e)=>a+e.done,0);return{title:"Lab topics",subtitle:"Browse labs by Linux section.",rows:t,metric:`${p} / ${h} labs done`,resume:i&&`<aside class="card practice-catalog__resume" aria-labelledby="practice-resume-title">
      <div><h3 id="practice-resume-title">Continue where you left off</h3>
        <strong>${u(i.title)}</strong><p>${u(c.get(i.topic))}</p></div>
      ${S(C(i.id,{topic:i.topic}),"Continue lab",i.title,!0)}
    </aside>`,render:a=>E(a.map(e=>`<article class="card practice-catalog__card">
      <div class="practice-catalog__card-top"><span class="practice-catalog__number" aria-label="Section ${e.number}">${String(e.number).padStart(2,"0")}</span>${k(e.status)}</div>
      <h3>${u(e.title)}</h3>
      <div class="practice-catalog__card-bottom">
        ${A(e.done,e.count,e.title,e.count===1?"lab done":"labs done")}
        ${S(C(null,{topic:e.id}),e.status==="done"?"Review":e.status==="in-progress"?"Continue":"Start",e.title)}
      </div>
    </article>`))}}function H({projects:s,progress:c,store:g}){const r=c.projects(),$=c.labs(),o=g.get("project-checks",{})??{},d=s.map(t=>{const n=t.stages??[],b=new Set(Array.isArray(o[t.id])?o[t.id]:[]),i=t.requirements??[],h=n.length>0;return{...t,status:P(t,r,$),mini:t.id.startsWith("mp_"),done:h?n.filter(({id:p,goal:a})=>{var e,v;return a==null?m($[p]):(v=(e=$[p])==null?void 0:e.goals)==null?void 0:v[a]}).length:i.filter((p,a)=>b.has(a)).length,total:h?n.length:i.length,unit:h?"labs done":"requirements checked"}}),l=t=>`<article class="card practice-catalog__card practice-catalog__project">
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
  </article>`;return{title:"Projects",subtitle:"Apply Linux skills to practical scenarios.",rows:d,levels:[...new Set(d.map(t=>t.level).filter(Boolean))],metric:`${d.filter(t=>t.status==="done").length} / ${d.length} projects done`,render:t=>[["Projects and capstones",!1],["Mini projects",!0]].map(([n,b])=>{const i=t.filter(h=>h.mini===b);return i.length?`<section class="practice-catalog__group"><h3>${n} <span>${i.length}</span></h3>${E(i.map(l))}</section>`:""}).join("")}}const E=s=>`<div class="practice-catalog__grid">${s.join("")}</div>`;function O(s,c,g){var h;const r=s==="labs"?B(g):H(g),$=s==="labs"?"lab topics":"projects";c.innerHTML=`<section class="practice-catalog" aria-labelledby="practice-catalog-title">
    <header class="practice-catalog__header">
      <div><h2 id="practice-catalog-title">${r.title}</h2><p>${r.subtitle}</p></div>
      <p class="practice-catalog__metric">${r.metric}</p>
    </header>
    ${r.resume||""}
    <div class="card practice-catalog__filters">
      <label><span id="practice-catalog-search-label">Search ${$}</span><input aria-labelledby="practice-catalog-search-label" type="search" data-catalog-query placeholder="${s==="labs"?"Search by topic":"Search by title or scenario"}"></label>
      ${(h=r.levels)!=null&&h.length?`<label><span id="practice-catalog-level-label">Difficulty</span><select aria-labelledby="practice-catalog-level-label" data-catalog-level><option value="">All difficulties</option>
        ${r.levels.map(p=>`<option value="${u(p)}">${u(q(p))}</option>`).join("")}</select></label>`:""}
      <label><span id="practice-catalog-status-label">Status</span><select aria-labelledby="practice-catalog-status-label" data-catalog-status><option value="">All statuses</option>
        ${Object.entries(L).map(([p,a])=>`<option value="${p}">${a}</option>`).join("")}</select></label>
      <button type="button" class="btn btn--sm" data-catalog-clear hidden>Clear filters</button>
    </div>
    <p role="status" class="practice-catalog__results" data-catalog-count></p>
    <div data-catalog-results></div>
  </section>`;const o=c.querySelector("[data-catalog-query]"),d=c.querySelector("[data-catalog-status]"),l=c.querySelector("[data-catalog-level]"),t=c.querySelector("[data-catalog-clear]"),n=c.querySelector("[data-catalog-count]"),b=c.querySelector("[data-catalog-results]"),i=()=>{const p=o.value.trim().toLowerCase(),a=r.rows.filter(e=>(!d.value||e.status===d.value)&&(!(l!=null&&l.value)||e.level===l.value)&&(!p||[e.title,e.scenario,...Array.isArray(e.skills)?e.skills:[]].join(" ").toLowerCase().includes(p)));t.hidden=!o.value&&!d.value&&!(l!=null&&l.value),n.textContent=`${a.length} of ${r.rows.length} ${$}`,b.innerHTML=a.length?r.render(a):'<div class="card practice-catalog__empty"><h3>No matches</h3><p>Try another search or clear the filters.</p></div>'};o.addEventListener("input",i),d.addEventListener("change",i),l==null||l.addEventListener("change",i),t.addEventListener("click",()=>{o.value=d.value="",l&&(l.value=""),i(),o.focus()}),i()}export{O as renderPracticeCatalog};
