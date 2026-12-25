import { addressInfo, networkAddress, renderAddressStrip, blockSize, prefixToMask, vlsmPlan } from './ip-strip.js';
import { base, needs } from './lessons/subnetting.js';
import { presets } from './lessons/ip-addressing.js';

const deliveryDiagram = `<svg class="ip-diagram" viewBox="0 0 420 115" role="img" aria-label="Unicast to one, broadcast to all, multicast to two group members">
${[[0],[0,1,2],[0,2]].map((receivers,i)=>{
 const x=70+140*i;
 return `<g><text x="${x}" y="16">${['Unicast','Broadcast','Multicast'][i]}</text>
 <rect x="${x-12}" y="27" width="24" height="16" rx="3"/>
 ${[0,1,2].map(j=>{
 const end=x+36*(j-1);
 return `<path class="${receivers.includes(j)?'ip-route':'ip-muted'}" d="M${x} 45 L${end} 77"/>
 <circle class="${receivers.includes(j)?'ip-receiver':'ip-muted'}" cx="${end}" cy="89" r="9"/>`;
 }).join('')}</g>`;
}).join('')}</svg>`;

export function drawIpLesson(container, scene) {
  container.hidden = !scene;
  if (!scene) return container.replaceChildren();
  const fragment = document.createDocumentFragment();
  for (const strip of scene.strips) {
    const row = document.createElement('div');
    renderAddressStrip(row,strip);
    fragment.append(row);
  }
  if (scene.facts.length) {
    const list = document.createElement('ul');
    list.className = 'ip-facts ip-facts--'+scene.scene;
    for (const value of scene.facts) {
      const item = document.createElement('li');
      item.textContent = value;
      if (value.startsWith('✗')) item.classList.add('ip-invalid');
      list.append(item);
    }
    fragment.append(list);
  }
  if (scene.scene==='delivery'&&scene.facts.length===3) {
    const diagram=document.createElement('div');
    diagram.className='ip-concept';
    diagram.innerHTML=deliveryDiagram;
    fragment.append(diagram);
  }
  if (scene.scene==='bounds'&&scene.facts.length===3) {
    const ruler=document.createElement('div');
    ruler.className='ip-range';
    ruler.setAttribute('aria-label','Network, 254 usable hosts, broadcast');
    for(const value of ['.0','.1–.254','.255']){
      const cell=document.createElement('span');
      cell.textContent=value;
      ruler.append(cell);
    }
    fragment.append(ruler);
  }
  if (scene.scene==='classes'&&scene.facts.length===6) {
    const ruler=document.createElement('div');
    ruler.className='ip-class-ruler';
    ruler.setAttribute('aria-label','Historical first octet bands, A through E');
    for(const [label,count] of [['A',128],['B',64],['C',32],['D',16],['E',16]]){
      const band=document.createElement('span');
      band.style.flexGrow=count;
      band.textContent=label;
      ruler.append(band);
    }
    fragment.append(ruler);
  }
  if (scene.scene==='private'&&scene.facts.length===4) {
    const diagram=document.createElement('div');
    diagram.className='ip-private-map';
    diagram.innerHTML='<div><b>Office A</b><b>Office B</b><b>Office C</b></div><div><span>192.168.1.0/24 ↓ Router A</span><span>192.168.1.0/24 ↓ Router B</span><span>192.168.1.0/24 ↓ Router C</span></div><strong>✗ Public internet boundary</strong>';
    fragment.append(diagram);
  }
  if (scene.scene==='scale'&&scene.facts.length===3) {
    const pools=document.createElement('div');
    pools.className='ip-pools';
    pools.innerHTML='<div><strong>IPv4</strong><span>Central free pool exhausted · 2011</span></div><div><strong>IPv6</strong><span>2¹²⁸ address space</span></div>';
    fragment.append(pools);
  }
  drawSubnetVisual(fragment, scene);
  container.replaceChildren(fragment);
}

export function mountAddressClassifier(container) {
  container.innerHTML = `<form class="ip-classifier"><h3>Read an address</h3>
    <label for="ip-input">IPv4 or IPv6 address</label>
    <input id="ip-input" name="address" autocomplete="off" spellcheck="false" required>
    <button class="btn btn--sm" type="submit">Inspect</button>
    <label for="ip-preset">Try an example</label>
    <select id="ip-preset"><option value="">Choose an address</option></select>
    <p id="ip-result" role="status"></p><div id="ip-example"></div></form>`;
  const form=container.querySelector('form');
  const input=form.elements.address;
  const select=form.querySelector('select');
  const result=form.querySelector('#ip-result');
  const visual=form.querySelector('#ip-example');
  for(const address of presets) select.add(new Option(address,address));
  const descriptions={
    private:'An address reusable inside private networks.', public:'Outside the common special ranges covered here. Check its allocation and routing separately.',
    'public-doc':'Reserved for examples and documentation.', documentation:'Reserved for IPv6 documentation.',
    loopback:'Stays on the local host.', 'link-local':'Used on the local link.', multicast:'Targets a joined group.',
    broadcast:'Targets the IPv4 broadcast domain.', network:'Identifies a subnet with this prefix.',
    'shared-cgnat':'Shared address space for provider NAT.', 'unique-local':'Used within privately routed IPv6 networks.',
    unspecified:'Indicates that an address has not been specified.', global:'Falls in the commonly used global unicast block.', reserved:'Falls outside the ordinary unicast ranges covered here.',
  };
  function inspect() {
    try {
      const {address,prefix,version,full,type}=addressInfo(input.value);
      const subnet=version===4&&prefix!==undefined ? ' Network '+networkAddress(address,prefix)+'/'+prefix+'.' : '';
      result.textContent=`IPv${version} · ${type}. ${descriptions[type]}${subnet} ${full}`;
      renderAddressStrip(visual,{address,prefix,bits:version===4});
    } catch(error) {
      visual.replaceChildren();
      result.textContent=error.message;
    }
  }
  form.onsubmit=event=>{event.preventDefault();inspect();};
  select.onchange=()=>{if(select.value){input.value=select.value;inspect();}};
  input.value=presets[0];
  inspect();
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function drawPlan(container, plan, revealed = plan.allocations.length) {
  const bar = element('div', undefined, 'subnet-bar');
  const legend = element('ul', undefined, 'subnet-legend');
  let remaining = plan.total;
  plan.allocations.slice(0,revealed).forEach(({name,cidr,size,hosts},i)=>{
    const segment = element('span',String(i+1),'subnet-segment');
    segment.style.flexBasis = (100*size/plan.total)+'%';
    segment.dataset.band = i%5;
    segment.title = name+' · '+cidr;
    if (size/plan.total < 0.04) segment.textContent = '';
    bar.append(segment);
    legend.append(element('li',`${i+1}. ${name} · ${cidr} · ${hosts} usable`));
    remaining -= size;
  });
  if (remaining) {
    const free = element('span',undefined,'subnet-free');
    free.style.flexBasis = (100*remaining/plan.total)+'%';
    bar.append(free);
    legend.append(element('li',revealed === plan.allocations.length && plan.freeFirst
      ? `Free · ${plan.freeFirst}–${plan.freeLast} (${remaining})`
      : `${remaining} unallocated addresses`));
  }
  bar.setAttribute('aria-hidden','true');
  container.append(bar,legend);
}

function drawSubnetVisual(fragment, scene) {
  if (scene.ruler) {
    const {size,octet} = blockSize(scene.prefix);
    const address = Number(scene.ruler.split('.')[octet]);
    const ruler = element('div',undefined,'subnet-ruler');
    for (let start=0; start<256; start+=size) {
      const cell = element('span',String(start));
      if (address >= start && address < start+size) cell.className = 'subnet-current-block';
      ruler.append(cell);
    }
    const pin = element('strong',String(address),'subnet-pin');
    pin.style.left = (100*(address+0.5)/256)+'%';
    ruler.append(pin);
    fragment.append(ruler);
  }
  if (scene.range) {
    const card = element('div',undefined,'subnet-range');
    const entries = [['Network','network'],['First usable','first'],['Last usable','last'],['Broadcast','broadcast']];
    for (const [label, field] of entries) {
      if (scene.rangeEnds && (field==='first' || field==='last')) continue;
      const section = element('div');
      section.append(element('strong',label+' · '+scene.range[field]));
      const strip = element('div');
      renderAddressStrip(strip,{address:scene.range[field],prefix:scene.prefix,bits:true});
      section.append(strip);
      card.append(section);
    }
    fragment.append(card);
  }
  if (scene.dots) {
    const slots = element('div',undefined,'subnet-dots');
    slots.setAttribute('role','img');
    slots.setAttribute('aria-label','64 address slots: network and broadcast are reserved. 62 are usable.');
    for (let i=0;i<64;i++) slots.append(element('span',i===0 || i===63?'×':'●'));
    fragment.append(slots);
  }
  if (scene.plan) drawPlan(fragment,scene.plan,scene.revealed);
  if (scene.routes) {
    const routeRow = element('div',undefined,'subnet-routes');
    scene.routes.forEach(route=>routeRow.append(element('span',route)));
    if (scene.aggregate) routeRow.append(element('strong','↓ '+scene.aggregate.cidr));
    fragment.append(routeRow);
  }
  if (scene.ladder) {
    const ladder = element('div',undefined,'subnet-routes');
    for (let prefix=1;prefix<=8;prefix++) ladder.append(element('span',`${prefix} → ${prefixToMask(prefix).split('.')[0]}`));
    fragment.append(ladder);
  }
}

export function mountSubnetPractice(container, step) {
  container.replaceChildren();
  if (step.planner) return mountSubnetPlanner(container);
  const card = element('section',undefined,'ip-classifier subnet-practice');
  card.append(element('h3','Try it'));
  step.questions.forEach(({prompt,answer,working})=>{
    const label = element('label',prompt);
    const input = element('input');
    input.autocomplete = 'off';
    input.spellcheck = false;
    label.append(input);
    const result = element('p');
    result.setAttribute('role','status');
    const details = element('details');
    details.append(element('summary','Show working'),element('p',working+' Answer: '+answer));
    input.addEventListener('input',()=>{
      const value=input.value.trim().toLowerCase();
      const correct = value === answer || (/^\d+$/.test(answer) && value === '/'+answer && prompt.toLowerCase().includes('prefix'));
      result.textContent = !value ? '' : correct ? '✓ Correct' : '✗ Try again or show working';
    });
    card.append(label,result,details);
  });
  container.append(card);
}

function mountSubnetPlanner(container) {
  const form = element('form',undefined,'ip-classifier subnet-practice');
  form.append(element('h3','Office subnet planner'));
  const field = (label,value,type='text')=>{
    const wrapper=element('label',label);
    const input=element('input');
    input.type=type;
    input.value=value;
    wrapper.append(input);
    return {wrapper,input};
  };
  const network=field('Base IPv4 network',base);
  form.append(network.wrapper);
  const rows=needs.map(({name,hosts},i)=>{
    const nameField=field(`Department ${i+1}`,name);
    const count=field(`Hosts for department ${i+1}`,hosts,'number');
    const row=element('div',undefined,'subnet-fields');
    row.append(nameField.wrapper,count.wrapper);
    form.append(row);
    return {name:nameField.input,count:count.input};
  });
  const submit=element('button','Plan','btn btn--sm');
  submit.type='submit';
  const status=element('p');
  status.setAttribute('role','status');
  const result=element('div',undefined,'subnet-plan-result');
  form.append(submit,status,result);
  container.append(form);
  function run() {
    result.replaceChildren();
    try {
      const plan=vlsmPlan(network.input.value,rows.map(({name,count})=>({name:name.value.trim(),hosts:count.valueAsNumber})));
      status.textContent=`${plan.allocations.length} subnets · ${plan.free} free addresses`;
      drawPlan(result,plan);
      const wrapper=element('div',undefined,'subnet-table-scroll');
      wrapper.tabIndex=0;
      wrapper.setAttribute('role','region');
      wrapper.setAttribute('aria-label','Subnet allocations');
      const table=element('table');
      const header=table.createTHead().insertRow();
      ['Department','CIDR','Mask','First usable / gateway¹','Usable range','Broadcast','Spare hosts'].forEach(label=>header.append(element('th',label)));
      for (const a of plan.allocations) {
        const row=table.insertRow();
        [a.name,a.cidr,prefixToMask(a.prefix),a.first,a.first+'–'+a.last,a.broadcast,a.hosts-a.requested]
          .forEach(text=>row.append(element('td',String(text))));
      }
      wrapper.append(table);
      result.append(wrapper,element('p','¹ Department gateway convention. On the WAN, both usable addresses belong to router interfaces.'));
    } catch(error) {
      status.textContent=error.message;
    }
  }
  form.onsubmit=event=>{event.preventDefault();run();};
  run();
}
