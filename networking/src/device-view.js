import { drawArt3D } from './art3d.js';
import lesson, { buildSlots } from './lessons/devices.js';

const svgNS='http://www.w3.org/2000/svg';
function html(tag,text,cls) {
  const el=document.createElement(tag);
  if(text!==undefined) el.textContent=text;
  if(cls) el.className=cls;
  return el;
}
function svg(tag,attrs,parent) {
  const el=document.createElementNS(svgNS,tag);
  for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
  parent.append(el);
  return el;
}
export function deviceIcon(node,size=64) {
  const fragment=document.createDocumentFragment();
  const icon=svg('svg',{viewBox:'-114 -106 228 170',width:size,height:size,'aria-hidden':'true'},fragment);
  const art=drawArt3D(icon,svg,node.kind,node);
  if(art) art.root.querySelector('.net-name').remove();
  return icon;
}

export function drawDeviceLesson(container,scene) {
  container.hidden=!scene;
  if(!scene) return container.replaceChildren();
  const fragment=document.createDocumentFragment();
  const badge=html('strong',scene.layer,'device-layer');
  badge.dataset.layer=scene.layer.match(/^L\d/)?.[0]??'other';
  fragment.append(badge);
  if(scene.ladder) {
    const ladder=html('div',undefined,'device-ladder');
    for(const [label,...ids] of scene.ladder){
      const group=html('div',undefined,'device-ladder-group');
      group.append(html('strong',label));
      group.classList.toggle('device-map',Boolean(scene.deviceLayers));
      for(const id of ids) {
        const {kind,label}=lesson.nodes[id];
        const figure=html('figure');
        figure.append(deviceIcon({kind,label}),html('figcaption',label));
        if(scene.deviceLayers?.[kind]) figure.append(html('small',scene.deviceLayers[kind],'device-map-layer'));
        group.append(figure);
      }
      ladder.append(group);
    }
    fragment.append(ladder);
  }
  if(scene.wave) {
    const wave=svg('svg',{viewBox:'0 0 400 45',class:'device-wave',role:'img','aria-label':'Signal amplitude along the link'},fragment);
    for(const [i,amplitude] of scene.wave.entries()){
      const x=i*400/scene.wave.length;
      svg('path',{d:`M${x+5} 23q11 -${amplitude} 22 0t22 0t22 0`,class:'net-wave'},wave);
    }
  }
  if(scene.table) {
    const table=html('table',undefined,'device-table');
    const head=table.createTHead().insertRow();
    scene.table.headers.forEach(title=>head.append(html('th',title)));
    const body=table.createTBody();
    scene.table.rows.forEach((row,index)=>{
      const tr=body.insertRow();
      if(index===scene.table.selected) tr.className='device-match';
      row.forEach((value,column)=>tr.append(html('td',(column===0&&index===scene.table.selected?'▶ ':'')+value)));
    });
    fragment.append(table);
  }
  if(scene.facts?.length) {
    const facts=html('ul',undefined,'ip-facts');
    scene.facts.forEach(fact=>facts.append(html('li',fact,fact.startsWith('✗')?'ip-invalid':undefined)));
    fragment.append(facts);
  }
  container.replaceChildren(fragment);
}

function choice(prompt,options,answer,why) {
  const row=html('div',undefined,'device-choice');
  const label=html('label',prompt);
  const select=html('select');
  select.append(new Option('Choose an answer',''),...options.map(option=>new Option(option,option)));
  const status=html('p');
  status.setAttribute('role','status');
  const explain=html('details');
  explain.append(html('summary','Show why'),html('p',why));
  select.onchange=()=>{
    status.textContent=select.value===''?'':select.value===answer?'✓ Correct':'✗ Not this one. '+why;
    if(select.value && select.value!==answer) explain.open=true;
  };
  label.append(select);
  row.append(label,status,explain);
  return row;
}

export function mountDevicePractice(container,step) {
  const fragment=document.createDocumentFragment();
  if(step.buildDevices) {
    const build=html('section',undefined,'ip-classifier subnet-practice');
    build.append(html('h3','Build it'));
    const options=[...new Set(buildSlots.map(([, , device])=>device))];
    for(const [network,prompt,device] of buildSlots) {
      build.append(choice(network+' · '+prompt,options,device,'The '+device.toLowerCase()+' does this job.'));
    }
    fragment.append(build);
  }
  if(step.deviceQuestions?.length) {
    const quiz=html('section',undefined,'ip-classifier subnet-practice');
    quiz.append(html('h3','Try it'));
    step.deviceQuestions.forEach(q=>quiz.append(choice(q.prompt,q.options,q.answer,q.why)));
    fragment.append(quiz);
  }
  container.replaceChildren(fragment);
}
