import{i as H}from"./index-Bh4tkbK7.js";function we({modules:I,root:N,store:k,title:z,description:se,libraryHref:ee,libraryLabel:ie="All DevOps theory",courseHref:te,loadModule:le,loadSearch:ce,workspace:g=!1,autoRead:de=!0}){const O=new Map,C=I.flatMap(e=>e.parts.flatMap(t=>t.topics.map(r=>({...r,part:t,module:e})))),R=new Map(C.map((e,t)=>[e.route,t])),l=e=>String(e??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),j=e=>N+"/"+e.route,x=()=>{const e=k.get("theory-read",[]);return new Set(Array.isArray(e)?e.filter(t=>R.has(t)):[])},D=(e,t)=>e.parts.flatMap(r=>r.topics).reduce((r,a)=>r+Number(t.has(a.route)),0),ue=e=>e.parts[0].topics[0],F=e=>C[R.get(e)],re=(e,t)=>F(k.get("theory-module:"+e.id,null))??e.parts.flatMap(r=>r.topics).find(r=>!t.has(r.route))??ue(e);let V;function ae(e,t){return`<nav class="theory-tree" aria-label="Theory modules"><a class="theory-tree__home" href="${N}">All modules</a>
    ${I.map(r=>`<details${r===(e==null?void 0:e.module)?" open":""}>
      <summary><span>${String(r.number).padStart(2,"0")}. ${l(r.title)}</span>
      <span class="theory-tree__count" data-theory-module="${r.id}">${D(r,t)}/${r.topics}</span></summary>
      ${r.parts.map(a=>`<details class="theory-part"${a===(e==null?void 0:e.part)?" open":""}>
        <summary>${l(a.title)}</summary><ul>${a.topics.map(o=>`<li>
          <a href="${j(o)}"${o.route===(e==null?void 0:e.route)?' aria-current="page"':""}>
            <span data-theory-tick="${o.route}" class="theory-tick" aria-label="${t.has(o.route)?"Read":"Unread"}">${t.has(o.route)?"✓":"○"}</span>
            <span>${l(o.title)}</span>
          </a></li>`).join("")}</ul>
      </details>`).join("")}
    </details>`).join("")}</nav>`}function he(e){const t=F(k.get("theory-last",null));return`<div class="theory-home">
      <p class="theory-total" role="status">${e.size} / ${C.length} read</p>
      ${t?`<section class="card theory-resume">
        <div><h2>Continue where you left off</h2><p>${l(t.module.title)} · ${l(t.title)}</p></div>
        <a class="btn btn--sm btn--primary" href="${j(t)}">Continue ${H("right",14)}</a>
      </section>`:""}
      <div class="theory-grid">${I.map(r=>{const a=D(r,e),o=a||k.get("theory-module:"+r.id,null);return`<section class="card theory-module">
          <span class="eyebrow">Module ${String(r.number).padStart(2,"0")}</span>
          <h2>${l(r.title)}</h2>
          <p>${r.parts.filter(({id:d})=>d!=="overview").length} parts · ${r.topics} topics · ${r.minutes} min</p>
          <div class="theory-module__progress"><progress aria-label="${l(r.title)} reading progress" max="${r.topics}" value="${a}"></progress>
          <small>${a}/${r.topics} read</small></div>
          <a class="btn btn--sm" href="${j(re(r,e))}">${o?"Continue":"Start"} ${H("right",13)}</a>
        </section>`}).join("")}</div>
    </div>`}function Y(e){return e.related?`<div class="theory-crosslinks">
      <details><summary>Learn this</summary><ul>${e.related.map(({id:t,title:r})=>`<li><a href="#/${t}/1">${l(r)}</a></li>`).join("")}</ul></details>
      <details><summary>Practise this</summary><ul>${e.related.filter(({count:t})=>t).map(({id:t,title:r,count:a,practiceHref:o})=>`<li><a href="${l(o??`#/practice/lab?topic=${t}`)}">${l(r)} · ${a} labs</a></li>`).join("")||'<li><a href="#/practice/lab">Browse labs</a></li>'}</ul></details>
    </div>`:te?`<div class="theory-crosslinks"><a href="${l(te)}">Open interactive course ${H("right",12)}</a></div>`:""}function oe(e,t,r){return e?`<a class="btn theory-page-${r}" href="${j(e)}">
      <span>${t}</span><strong>${l(e.title)}</strong>
    </a>`:""}function U(e){var t;return(t=e==null?void 0:e.keyNotes)!=null&&t.length?`<aside class="card theory-note" aria-label="Key notes" data-key-notes>
      <h3>Key notes</h3><ul>${e.keyNotes.map(r=>`<li>${l(r)}</li>`).join("")}</ul>
    </aside>`:""}function G(e){const t=(e==null?void 0:e.takeaways)??(e!=null&&e.takeaway?[e.takeaway]:[]);return t.length?`<section class="card theory-note theory-takeaway" data-takeaway>
      <h3>${t.length===1?"Takeaway":"Takeaways"}</h3>
      ${t.length===1?`<p>${l(t[0])}</p>`:`<ul>${t.map(r=>`<li>${l(r)}</li>`).join("")}</ul>`}
      ${e.remember?`<div class="theory-remember"><code>${l(e.remember)}</code>
        <button type="button" class="btn btn--sm" data-copy-theory aria-label="Copy the takeaway command">Copy</button></div>`:""}
    </section>`:""}function W(e,t=!1){if(!e.headings.length&&!g)return"";const a=e.headings.map(({id:o,label:d,depth:s})=>`<button type="button" class="theory-jump theory-jump--${s}" data-heading="${l(o)}">${l(d)}</button>`).join("")||'<button type="button" class="theory-jump" data-heading="theory-topic-title">Beginning of topic</button>';return t?`<details class="card theory-outline theory-outline--dropdown"><summary>On this page</summary><nav aria-label="On this page">${a}</nav></details>`:`<aside class="card theory-outline" aria-label="On this page"><nav aria-label="On this page"><h3>On this page</h3>${a}</nav></aside>`}function ye(e,t,r,a){var d;const o=R.get(e.route);return`<div class="theory-layout${g?" theory-layout--workspace":""}">
      <aside class="card theory-desktop-contents"${g?' tabindex="0" aria-label="Theory contents"':""}>${ae(e,r)}</aside>
      ${g?`<div class="theory-compact">
        ${(d=a==null?void 0:a.keyNotes)!=null&&d.length?`<details class="card theory-compact__notes" open><summary>Key notes &amp; takeaway</summary>
          <div>${U(a)}${G(a)}</div></details>`:""}
        ${W(t,!0)}</div>
        <div class="theory-phone">${U(a)}${W(t,!0)}</div>`:""}
      <article id="theory-reading" class="card theory-reading" aria-labelledby="theory-topic-title" tabindex="${g?"0":"-1"}">
        ${g?'<progress class="theory-reading-progress" aria-label="Reading progress" max="100" value="0"></progress><div class="theory-reading__inner">':""}
        <header class="theory-reading__head">
          <nav class="theory-breadcrumbs" aria-label="Breadcrumb"><a href="${N}">Theory</a>
            <span aria-hidden="true">›</span><a href="${N}/${e.module.id}">${l(e.module.title)}</a>
            ${e.title===e.part.title?"":`<span aria-hidden="true">›</span><span>${l(e.part.title)}</span>`}
          </nav>
          <h2 id="theory-topic-title"${g?' tabindex="-1"':""}>${l(e.title)}</h2>
          <div class="theory-reading__meta"><span>${e.minutes} min read</span>
            ${g?`<span>Topic ${e.part.topics.findIndex(s=>s.route===e.route)+1} of ${e.part.topics.length}</span>`:""}
            <span id="theory-status" role="status">${r.has(e.route)?"✓ Read":"In progress"}</span>
            ${g?`<button type="button" class="btn btn--sm" data-mark-theory ${r.has(e.route)?"hidden":""}>Mark as read</button>`:""}</div>
          ${g?"":Y(e.module)}
        </header>
        <div class="theory-prose">${t.html}</div>
        <div class="theory-end" aria-hidden="true"></div>
        ${g?`<div class="theory-phone">${G(a)}</div>`:""}
        <nav class="theory-pager" aria-label="Next and previous theory topics">
          ${oe(C[o-1],"← Previous","prev")}
          ${oe(C[o+1],"Next →","next")}
        </nav>
        ${g?`<div class="theory-narrow-links">${Y(e.module)}</div></div>`:""}
      </article>
      ${g?`<div class="theory-rail" tabindex="0" role="region" aria-label="Study notes">
        ${U(a)}${G(a)}${W(t)}${Y(e.module)}
      </div>`:W(t)}
    </div>`}function pe(e,t){const r=e.querySelector("#theory-search"),a=e.querySelector(".theory-results");let o=0;return r.addEventListener("input",async()=>{const d=++o,s=r.value.trim().toLowerCase();if(a.hidden=s.length<2,a.hidden)return;a.textContent="Searching…";let y;try{V??(V=ce().catch(c=>{throw V=null,c})),y=await V}catch{d===o&&!t.aborted&&(a.textContent="Search is unavailable. Try again.");return}if(d!==o||t.aborted)return;const h=[];for(const c of y){const u=C[R.get(c.route)];if(!u)continue;const $=[c.title,u.part.title,u.module.title].join(" ").toLowerCase(),p=c.body.toLowerCase().indexOf(s);if(!$.includes(s)&&p<0)continue;const b=Math.max(0,p-44),L=(b?"…":"")+c.body.slice(b,b+145)+(b+145<c.body.length?"…":"");h.push({topic:u,snippet:L,score:c.title.toLowerCase().includes(s)?2:p>=0?1:0})}h.sort((c,u)=>u.score-c.score),a.innerHTML=h.length?`<ul>${h.slice(0,12).map(({topic:c,snippet:u})=>`<li><a href="${j(c)}">
        <strong>${l(c.title)}</strong><span>${l(c.module.title)}</span><small>${l(u)}</small>
      </a></li>`).join("")}</ul>`:"<p>No topics match your search.</p>"},{signal:t}),{input:r,results:a}}function J(e,t){const r=x();r.add(t.route);const a=k.get("theory-read",[]);k.set("theory-read",[...new Set([...Array.isArray(a)?a:[],t.route])]);const o=e.querySelector("[data-mark-theory]");o&&(document.activeElement===o&&e.querySelector("#theory-topic-title").focus({preventScroll:!0}),o.hidden=!0),e.querySelector("#theory-status").textContent="✓ Read",e.querySelectorAll("[data-theory-tick]").forEach(d=>{d.dataset.theoryTick===t.route&&(d.textContent="✓",d.setAttribute("aria-label","Read"))}),e.querySelectorAll("[data-theory-module]").forEach(d=>{d.dataset.theoryModule===t.module.id&&(d.textContent=D(t.module,r)+"/"+t.module.topics)})}function me(e,t,r){if(x().has(t.route))return;let a=!1,o=!1;const d=()=>{r.aborted||!a||!o||document.hidden||(J(e,t),a=!1,s.disconnect())},s=new IntersectionObserver(([h])=>{a=h.isIntersecting,d()});s.observe(e.querySelector(".theory-end"));const y=setTimeout(()=>{o=!0,d()},3e3);document.addEventListener("visibilitychange",d,{signal:r}),r.addEventListener("abort",()=>{clearTimeout(y),s.disconnect()},{once:!0})}function fe(e,t){if(CSS.supports("selector(::-webkit-scrollbar)"))return;const r=e.parentElement,a=[".theory-desktop-contents",".theory-reading",".theory-rail"],o=matchMedia("(min-width: 1024px)");for(const[d,s]of a.entries()){const y=r.querySelector(s),h=document.createElement("div");h.className="theory-scroll-indicator theory-scroll-indicator--"+d,h.setAttribute("aria-hidden","true");const c=h.appendChild(document.createElement("span"));r.append(h);const u=()=>{const{clientHeight:p,offsetWidth:b,clientWidth:L,scrollHeight:w,scrollTop:q}=y,E=getComputedStyle(y),v=parseFloat(E.borderLeftWidth)+parseFloat(E.borderRightWidth);if(h.hidden=!o.matches||p<1||w<=p||b-L-v>2,h.hidden)return;const A=h.clientHeight,n=Math.max(20,A*p/w);c.style.height=n+"px",c.style.transform="translateY("+(A-n)*q/(w-p)+"px)"},$=new ResizeObserver(u);$.observe(y);for(const p of y.children)$.observe(p);y.addEventListener("scroll",u,{passive:!0,signal:t}),t.addEventListener("abort",()=>$.disconnect(),{once:!0}),u()}}function ge(e,t,r){var f,_;const a=e.querySelector("#theory-reading"),o=a.querySelector("#theory-topic-title"),d=a.querySelector(".theory-reading-progress"),s=a.querySelector(".theory-end"),y=[...e.querySelectorAll("[data-heading]")],h=[...new Set(y.map(i=>i.dataset.heading))].map(i=>document.getElementById(i)).filter(Boolean),c=e.closest(".main"),u=c==null?void 0:c.closest(".layout"),$=[a,c,u].filter(Boolean),p=()=>$.find(i=>/auto|scroll/.test(getComputedStyle(i).overflowY))??a,b="theory-scroll:"+t.route;let L,w=x().has(t.route);a.querySelector("[data-mark-theory]").addEventListener("click",()=>{w=!0,J(e,t)},{signal:r});let q=!1,E,v=Number(k.get(b,0));(!Number.isFinite(v)||v<0)&&(v=0);function A(i){!i||i===E||(E=i,y.forEach(S=>{S.dataset.heading===E.id?S.setAttribute("aria-current","location"):S.removeAttribute("aria-current")}))}function n(){const i=p(),S=i.getBoundingClientRect(),M=i.scrollTop,Q=i!==a?a.getBoundingClientRect().top-S.top+M:0,be=s.getBoundingClientRect().bottom-S.top+M,K=Math.max(0,be-i.clientHeight),X=Math.min(Q,K),ne=K>X?Math.max(0,Math.min(1,(M-X)/(K-X))):+(M>=K-1);d.value=Math.round(ne*100);const ve=M>0&&M>=i.scrollHeight-i.clientHeight-1?h.findLast(Z=>Z.getBoundingClientRect().top<S.bottom):h.findLast(Z=>Z.getBoundingClientRect().top<=S.top+56);A(ve??h[0]),de&&!w&&q&&!document.hidden&&ne>=.999&&(w=!0,J(e,t))}(f=document.activeElement)!=null&&f.matches('[role="tab"]')||o.focus({preventScroll:!0});const m=e.querySelector(".theory-desktop-contents");m.clientWidth&&((_=m.querySelector('[aria-current="page"]'))==null||_.scrollIntoView({block:"nearest"})),p().scrollTop=v,fe(a,r);const T=[...a.querySelectorAll(".theory-prose pre, .theory-table")],B=()=>{for(const i of T)i.scrollWidth>i.clientWidth?(i.tabIndex=0,i.setAttribute("aria-label",i.classList.contains("theory-table")?"Scrollable table":"Scrollable code")):(i.removeAttribute("tabindex"),i.removeAttribute("aria-label"));n()};B();for(const i of $)i.addEventListener("scroll",()=>{i===p()&&(v=i.scrollTop,clearTimeout(L),L=setTimeout(()=>k.set(b,v),120),n())},{passive:!0,signal:r});e.querySelector(".theory-drawer").addEventListener("close",n,{signal:r}),window.addEventListener("resize",B,{signal:r}),document.addEventListener("visibilitychange",n,{signal:r});const P=setTimeout(()=>{q=!0,n()},3e3);return r.addEventListener("abort",()=>{clearTimeout(P),clearTimeout(L),k.set(b,v)},{once:!0}),i=>{const S=p(),M=i.getBoundingClientRect().top-S.getBoundingClientRect().top,Q=matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth";A(i),S.scrollTo({top:S.scrollTop+M-24,behavior:Q})}}async function $e(e,t){var q,E,v,A;const r=new AbortController,{signal:a}=r;window.addEventListener("hashchange",()=>r.abort(),{once:!0,signal:a});const o=x(),d=I.find(({id:n})=>n===t[0]),s=t.length>1?F(t.join("/")):d?C[R.get(re(d,o).route)]:null,y=g&&s&&((q=e.closest(".labs"))==null?void 0:q.querySelector(".theory-toolbar__tools"));y||(E=e.closest(".labs"))==null||E.classList.remove("labs--theory-topic");const h=`<div class="theory-controls">
      <div><h2>${l(z)}</h2><p>${l(se)}</p>
        ${ee?`<a class="theory-library-link" href="${l(ee)}">${l(ie)} ${H("right",12)}</a>`:""}</div>
      <button type="button" class="btn btn--sm theory-contents-button">${H("list",14)} Contents</button>
      <div class="theory-search"><label for="theory-search">Search theory</label>
        <input id="theory-search" type="search" placeholder="${y?"Search theory":"Search topics or commands…"}" autocomplete="off" />
        <div class="card theory-results" aria-live="polite" hidden></div>
      </div>
    </div>`;y&&(y.innerHTML=h),e.innerHTML=`<section class="theory" aria-label="${l(z)}">
      <a class="theory-skip" href="#theory-reading">Skip to reading</a>
      ${y?"":h}
      <dialog class="card theory-drawer" aria-label="Theory contents">
        <form method="dialog"><button class="btn btn--sm">Close</button></form>
        ${ae(s,o)}
      </dialog>
      <div class="theory-content"></div>
    </section>`,e.removeAttribute("aria-busy");const c=e.closest(".main");c==null||c.scrollTo(0,0),(v=c==null?void 0:c.closest(".layout"))==null||v.scrollTo(0,0);const u=e.querySelector(".theory-drawer");a.addEventListener("abort",()=>{u.open&&u.close()},{once:!0}),u.addEventListener("click",n=>{n.target.closest("a")&&u.close()},{signal:a});const $=e.querySelector(".theory-content"),p=y||e,{input:b,results:L}=pe(p,a);p.querySelector(".theory-contents-button").onclick=()=>{var n;u.showModal(),(n=u.querySelector('[aria-current="page"]'))==null||n.scrollIntoView({block:"nearest"})},e.querySelector(".theory-skip").addEventListener("click",n=>{n.preventDefault(),(e.querySelector(g?"#theory-topic-title":"#theory-reading")??b).focus()});let w;if(!s)t.length&&($.innerHTML='<p role="status">That theory topic could not be found.</p>'),$.insertAdjacentHTML("beforeend",he(o));else{$.textContent="Loading topic…";let n,m;try{const T=s.module.id;if(O.has(T)||O.set(T,await le(T)),n=O.get(T).pages[s.route],m=(A=O.get(T).notes)==null?void 0:A[s.route],!n)throw Error("Missing topic")}catch{a.aborted||($.innerHTML='<p role="alert">Could not open this topic. Reload the page to try again.</p>');return}if(a.aborted||!e.isConnected||e.closest("[hidden]"))return;$.innerHTML=ye(s,n,o,m),document.title=s.title+" — "+z,k.set("theory-last",s.route),k.set("theory-module:"+s.module.id,s.route),g?w=ge(e,s,a):me(e,s,a)}e.addEventListener("click",async n=>{var T,B,P;const m=n.target.closest("button");if(m){if(m.dataset.heading){const f=document.getElementById(m.dataset.heading);f&&w?w(f):f==null||f.scrollIntoView({block:"start"}),f==null||f.setAttribute("tabindex","-1"),f==null||f.focus({preventScroll:!0})}if(m.hasAttribute("data-copy-theory")){const f=(T=m.closest(".theory-code, .theory-remember"))==null?void 0:T.querySelector("code");if(!f)return;try{await navigator.clipboard.writeText(f.textContent),m.textContent="Copied",m.closest(".theory-remember")&&m.setAttribute("aria-label","Takeaway command copied")}catch{const _=document.createRange();_.selectNodeContents(f),(B=getSelection())==null||B.removeAllRanges(),(P=getSelection())==null||P.addRange(_),m.textContent="Text selected"}}}},{signal:a}),document.addEventListener("keydown",n=>{if(!(n.defaultPrevented||u.open||e.closest("[hidden]")||!e.isConnected||n.metaKey||n.ctrlKey||n.altKey)){if(n.key==="Escape"){L.hidden=!0;return}if(!n.target.closest("input, textarea, select, button, a, [contenteditable], pre, .theory-table")&&(n.key==="/"&&(n.preventDefault(),b.focus()),s&&["ArrowLeft","ArrowRight",...g?["j","k"]:[]].includes(n.key))){const m=R.get(s.route)+(["ArrowLeft","k"].includes(n.key)?-1:1);if(!C[m])return;n.preventDefault(),location.hash=j(C[m])}}},{signal:a})}return $e}export{we as c};
