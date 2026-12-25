const topology = {
  Bus: [[0,1],[1,2],[1,3]],
  Star: [[3,0],[3,1],[3,2],[3,4]],
  Ring: [[0,1],[1,2],[2,4],[4,3],[3,0]],
  Mesh: [[0,1],[1,2],[2,4],[4,3],[3,0],[1,3],[1,4]],
  Hybrid: [[0,1],[1,2],[1,3],[3,4],[4,1]],
};
const points = [[12,19],[50,14],[88,19],[30,50],[72,50]];
function diagrams(breakLinks) {
  return `<div class="net-mini-grid">${Object.entries(topology).map(([name, edges]) => {
    const live = breakLinks ? edges.slice(1) : edges;
    return `<figure><svg viewBox="0 0 100 64" role="img" aria-label="${name} links">
    ${edges.map(([a,b], index) => `<line x1="${points[a][0]}" y1="${points[a][1]}" x2="${points[b][0]}" y2="${points[b][1]}" class="${breakLinks && !index ? 'is-broken' : ''}"/>`).join('')}
    ${points.map(([x,y], id) => edges.some(pair => pair.includes(id)) ? `<circle cx="${x}" cy="${y}" r="5" class="${live.some(pair => pair.includes(id)) ? '' : 'is-isolated'}"/>` : '').join('')}
    </svg><figcaption>${name}</figcaption></figure>`;
  }).join('')}</div>`;
}

const grid = items => `<div class="net-concept-grid">${items.map(([title, detail, glyph]) =>
  `<figure><span aria-hidden="true">${glyph}</span><figcaption><strong>${title}</strong><small>${detail}</small></figcaption></figure>`).join('')}</div>`;

export function renderFundamentalsConcept(visual) {
  switch (visual.scene) {
    case 'services': return grid([['Printer','Print job','▤'],['Office server','Shared files','▰'],['Router','Shared internet','↗']]);
    case 'roles': return grid([['Client → server','Request','→'],['Server → client','Response','←']]);
    case 'reach': return '<div class="net-reach">WAN · countries<div>MAN · city<div>LAN · office<div>PAN · phone + earbuds</div></div></div></div>';
    case 'bandwidth': return `<div class="net-road"><strong>Bandwidth · 100 Mb/s</strong>${[1,2,3,4].map(n=>`<div><i aria-hidden="true"></i>${n < 4 ? 'Data delivered' : 'Unused capacity'}</div>`).join('')}<strong>Throughput · 75 Mb/s</strong> <small>8 bits = 1 byte</small></div>`;
    case 'latency': return `<figure class="net-timer"><svg viewBox="0 0 320 76" role="img" aria-label="Round-trip measurements of 18.2, 24.8, 19.1 and 31.5 milliseconds">
      <circle cx="28" cy="31" r="18"/><path d="M28 12 V7 M24 7 H32 M28 31 V20 M28 31 L36 34"/>
      <path d="M65 42 H305 M130 56 V61 H270 V56"/>
      ${[18.2,24.8,19.1,31.5].map((ms,i)=>`<path d="M${130+(ms-18.2)*10.5} 36 v12"/><text x="${130+(ms-18.2)*10.5}" y="${i===2?22:31}" text-anchor="middle">${ms}</text>`).join('')}
      <text x="200" y="74" text-anchor="middle">13.3 ms spread</text></svg><figcaption>Round-trip time (ms)</figcaption></figure>`;
    case 'packets': return `<div class="net-packet-order"><b>Arrived</b> ${chips([3,1,2,4])}<b>Rebuilt</b> ${chips([1,2,3,4])}<small>MTU · 1500 bytes</small></div>`;
    case 'switching': return '<div class="net-switching"><figure>☎ <i></i> ☎<figcaption>Reserved for the call</figcaption></figure><figure>▣ <span>↗ ① ↘<br>↘ ② ↗</span> ▣<figcaption>Shared packet paths</figcaption></figure></div>';
    case 'topologies': return diagrams(true);
    case 'standards': return grid([['IETF','IP · TCP · HTTP','▤'],['IEEE','Ethernet · Wi-Fi','▥'],['ITU','Telecommunications','✓'],['ISO','International standards','✓']]);
    default: return '';
  }
}
const chips = values => values.map(value => `<span class="net-packet-chip"><small>HDR</small><b>${value}</b></span>`).join('');

const osiJobs = ['Carry bits as signals','Deliver on one link','Route between networks','Deliver to a port','Manage conversations','Represent the data','Exchange application messages'];
const mnemonic = ['Please','Do','Not','Throw','Sausage','Pizza','Away'];
export function renderOsiConcept(scene, escape) {
  const fields = scene.fields.map(escape);
  switch (scene.scene) {
    case 'split': return scene.phase === 0
      ? grid([['One delivery','Write · pack · address · deliver','▧']])
      : grid([['Application','HTTP unchanged ✓','▤'],['Link',scene.phase === 3 ? 'Radio · Wi-Fi' : 'Copper · Ethernet',scene.phase === 3 ? ')))' : '⌁']]);
    case 'layers': return `<ol class="osi-jobs">${osiJobs.slice(0,scene.count).map((job,i)=>`<li data-layer="${i+1}"><b>${mnemonic[i]}</b> · ${job}</li>`).reverse().join('')}</ol>`;
    case 'routing': return scene.phase === 2 ? '<p>Default gateway · 192.168.1.1</p>'
      : `<div class="osi-envelope" data-layer="2">${scene.phase === 0 ? 'Incoming Ethernet · gateway MAC' : 'New outgoing link header'}
      <div class="osi-envelope" data-layer="3">192.168.1.10 → 203.0.113.10<br>TTL ${scene.phase === 0 ? '64' : '63'}</div></div>`;
    case 'http': return `<pre class="osi-message">${scene.phase < 2 ? 'GET / HTTP/1.1\nHost: example.com' : 'HTTP/1.1 200 OK'}</pre>`;
    case 'media': return grid([['Copper','1 0 1 1 · voltage','⌁'],['Fibre','1 0 1 1 · light','✧'],['Radio','1 0 1 1 · waves',')))']]);
    case 'frames': return `<div class="osi-field-bar">${['Dst MAC','Src MAC','0x0800','Payload','FCS'].map((label,i)=>`<b class="${i===0?'is-active':''}">${label}</b>`).join('')}</div><ol><li>Dst · 00:00:5e:00:53:01</li><li>Src · 00:00:5e:00:53:10</li></ol>`;
    case 'ports': return grid([['Browser','Reply → 51514','⇢'],['Other app',':51600','○'],['Web server',':80','▤']]) + '<small>TCP · ordered stream  /  UDP · datagrams</small>';
    case 'session': return `<ol class="osi-pipeline">${['Open','Keep alive','Close'].map((label,i)=>`<li class="${scene.phase===i?'is-active':''}">${label}</li>`).join('')}</ol>`;
    case 'encoding': return '<ol class="osi-pipeline"><li>Héllo</li><li>48 C3 A9 6C 6C 6F</li><li>gzip</li><li class="is-muted">TLS when HTTPS</li></ol>';
    case 'wrap': {
      const wrappers = [[2,'Ethernet · 14 B + 4 B'],[3,'IPv4 · 20 B minimum'],[4,'TCP · 20 B minimum'],[7,'HTTP data']].filter(([n])=> n>=scene.active);
      const wrap = ([first,...rest]) => first ? `<div class="osi-envelope" data-layer="${first[0]}"><b>${first[1]}</b>${wrap(rest)}</div>` : '';
      return wrap(wrappers) + '<small>MSS · 1460 B with minimum headers</small>';
    }
    case 'unwrap': return `<ol class="osi-pipeline">${(scene.failed ? ['✗ L2 · wrong MAC','Frame dropped'] : ['✓ Ethernet', ...(scene.active>=4?['✓ IPv4','✓ TCP']:[]), ...(scene.active===7?['✓ HTTP']:[])]).map(label=>`<li>${label}</li>`).join('')}</ol>`;
    case 'pdu': return `<table class="osi-pdu"><thead><tr><th>Layer</th><th>PDU</th><th>Address</th></tr></thead><tbody>
      ${[['Bits','—'],['Frame','MAC'],['Packet','IP'],['Segment / datagram','Port'],['Data','—'],['Data','—'],['Data','—']].slice(0,scene.active).map(([unit,address],i)=>`<tr data-layer="${i+1}"><th scope="row">L${i+1}</th><td>${unit}</td><td>${address}</td></tr>`).reverse().join('')}</tbody></table>`;
    case 'diagnose': return `<ol class="osi-pipeline">${['ip link','ip neigh','ip route · ping','nc -zv','Session','Presentation','curl -I'].map((cmd,i)=>`<li class="${i>=scene.active?'is-muted':''}">${i+1===scene.active && scene.failed?'✗':i<scene.active?'✓':'○'} L${i+1} · ${cmd}${i>=scene.active?' · not reached':''}</li>`).join('')}</ol>`;
    default: return fields.length ? `<ol>${fields.map(field=>`<li>${field}</li>`).join('')}</ol>` : '';
  }
}
