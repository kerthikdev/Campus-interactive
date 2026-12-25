import { renderOsiConcept } from './network-concepts.js';
import { layers } from './lessons/osi.js';

const tcpLayers = [['Link',1], ['Internet',3], ['Transport',4], ['Application',7]];
const osiColors = [1, 1, 3, 4, 7, 7, 7];

function mapping(active) {
  const rows = layers.map((name, i) => `<li data-layer="${i+1}" class="tcpip-map-row">
    <span>${i+1} · ${name}</span><span data-layer="${osiColors[i]}">
    ${tcpLayers.find(([, layer]) => layer === osiColors[i])[0]}</span></li>`).reverse().join('');
  return `<div class="tcpip-mapping"><div><strong>OSI</strong><strong>TCP/IP</strong></div><ol>${rows}</ol>
    <p>${active === 7 ? 'L7 load balancer → Application' : 'Follow the matching colors across the models.'}</p></div>`;
}

export function drawOsiStack(element, scene, escape) {
  element.hidden = !scene;
  if (!scene) {
    element.replaceChildren();
    return;
  }
  element.dataset.scene = scene.scene;
  if (scene.scene === 'tcpip-mapping') {
    element.innerHTML = mapping(scene.active);
    return;
  }
  if (scene.scene === 'tcpip-history') {
    element.innerHTML = `<ol class="tcpip-timeline">${scene.fields.map(field => {
      const [date, milestone] = field.split(' · ');
      return `<li><strong>${escape(date)}</strong><span>${escape(milestone)}</span></li>`;
    }).join('')}</ol>`;
    return;
  }
  const model = scene.model === 'tcpip' ? tcpLayers : layers.map((name, i) => [name, i + 1]);
  const stack = (name, side) => {
    const selected = scene.side === side || scene.side === 'both';
    const slabs = model.slice(0, scene.count).map(([label, layer], i) =>
      `<li data-layer="${layer}" class="${selected && (scene.focusLayer ?? scene.active) === layer ? 'is-active' : ''}">
        <span>${i + 1}</span> ${label}</li>`).reverse().join('');
    const direction = scene.cargo.startsWith('↓') ? 'down' : scene.cargo.startsWith('↑') ? 'up' : '';
    const marker = selected && direction ? `<li class="osi-travel osi-travel--${direction}" aria-hidden="true"></li>` : '';
    return `<div class="osi-stack"><strong>${name}</strong>${slabs ? `<ol reversed start="${scene.count}">${slabs}${marker}</ol>` : '<p class="osi-single">One delivery</p>'}</div>`;
  };
  const intermediary = (name, count) => `<div class="osi-intermediary"><span>${name}</span>
    ${Array.from({ length: count }, (_, i) => `<b data-layer="${i + 1}">L${i + 1}</b>`).join('')}</div>`;
  const single = scene.scene === 'tcpip-layers';
  const wrap = (items, content, index = 0) => index === items.length ? content
    : `<div class="osi-envelope" data-layer="${items[index][0]}">${items[index][1]}${wrap(items, content, index+1)}</div>`;
  const center = scene.scene === 'tcpip-headers'
    ? wrap([[1,'Ethernet · 14 B + 4 B FCS'],[3,'IPv4 · 20 B'],[4,'TCP · 20 B'],[7,'HTTP']], `<details><summary>Frame fields</summary><ol>${scene.fields.map(field => `<li>${escape(field)}</li>`).join('')}</ol></details>`,
      scene.active === 7 ? 3 : scene.active === 3 ? 1 : 0)
    : renderOsiConcept(scene, escape);
  element.innerHTML = `${stack(single ? 'TCP/IP stack' : 'Asha’s laptop', 'sender')}
    <div class="osi-payload ${scene.failed ? 'is-failed' : ''}" data-layer="${scene.active}">
      <strong>${escape(scene.cargo)}</strong>
      ${center}
      ${['journey','frames','routing'].includes(scene.scene) ? intermediary('Switch', 2) + intermediary('Router', 3) : ''}
    </div>${single ? '' : stack('Web server', 'receiver')}`;
}
