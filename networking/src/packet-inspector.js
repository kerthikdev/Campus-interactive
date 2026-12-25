export function createPacketInspector(card, label, svg, speedControl, escape) {
  let signature = '';
  let previousFields = new Map();
  const place = ({ x, y, text }) => {
    label.textContent = text;
    const matrix = svg.getScreenCTM();
    if (!matrix || !svg.clientWidth) {
      label.classList.remove('is-floating');
      return;
    }
    const stage = label.closest('.stage').getBoundingClientRect();
    const diagram = svg.getBoundingClientRect();
    const point = new DOMPoint(x,y).matrixTransform(matrix);
    const obstacles = [...svg.querySelectorAll('.node:not(.is-hidden) :is(.pill,.node__label), .labels .pill')]
      .map(node => node.getBoundingClientRect());
    const width = label.getBoundingClientRect().width, height = label.offsetHeight;
    const left = Math.max(diagram.left + 4, Math.min(diagram.right - width - 4, point.x - width/2));
    const offsets = [-52, 10, -76, 34, -100, 58, -124, 82];
    const top = offsets.map(offset => point.y + offset).find(y => y >= diagram.top + 4 && y + height <= diagram.bottom - 4 &&
      obstacles.every(r => left + width + 24 <= r.left || left - 24 >= r.right || y + height + 24 <= r.top || y - 24 >= r.bottom));
    label.classList.toggle('is-floating', top !== undefined);
    if (top !== undefined) {
      label.style.left = (left-stage.left) + 'px';
      label.style.top = (top-stage.top) + 'px';
    }
  };
  const update = (state, lesson, reduced) => {
    card.hidden = label.hidden = speedControl.hidden = !state;
    if (!state) {
      signature = '';
      previousFields.clear();
      label.classList.remove('is-floating');
      return;
    }
    if (!lesson?.nodes) return;
    const { flow, hop, stopped, arrived } = state;
    const key = [flow.info.what, hop, stopped, arrived].join('|');
    if (signature === key) return;
    signature = key;
    const id = flow.path[hop];
    const current = lesson.nodes[id].label;
    const next = lesson.nodes[flow.path[hop + 1]]?.label;
    const notes = flow.hops[id] ?? (arrived && flow.info.action ? flow.info.action : arrived ? 'Delivered to the destination' : 'Starts the exchange');
    const layers = flow.layers;
    const rewrite = layers?.rewriteAt?.filter(id => flow.path.indexOf(id) < hop).length ?? 0;
    const mac = layers?.mac?.[rewrite];
    const rows = [
      ['From',flow.info.from], ['To',flow.info.to], ['Now at',stopped || reduced ? current : current + ' → ' + next],
      ['Action',notes], ['Carries',flow.info.carries], ['Size',flow.info.size],
      ['PDU',layers?.pdu],['Source MAC',mac?.src],['Destination MAC',mac?.dst],['EtherType',layers?.etherType],
      ['IP source',layers?.ip?.src],['IP destination',layers?.ip?.dst],
      ['TTL',layers?.ttl?.[hop]],['Ports',layers?.ports ? layers.ports.src + ' → ' + layers.ports.dst : undefined],
    ];
    label.textContent = (arrived ? (flow.kind === 'fail' && flow.info.action ? '✗ ' : '✓ ') : flow.kind === 'response' ? '← ' : '→ ') + flow.info.what;
    const changed = new Set(rows.filter(([name, value]) => previousFields.has(name) && previousFields.get(name) !== value).map(([name]) => name));
    previousFields = new Map(rows);
    card.dataset.hop = hop;
    card.innerHTML = `<strong>${escape(flow.info.what)} · ${hop ? 'Hop ' + hop + ' of ' + (flow.path.length-1) : 'At source'}</strong><dl>${rows.filter(([,value])=>value!==undefined).map(([name,value]) =>
      `<div${['TTL','Source MAC','Destination MAC'].includes(name) && changed.has(name) ? ' class="packet-field-changed"' : ''}><dt>${escape(name)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>`;
  };
  return { place, update };
}
