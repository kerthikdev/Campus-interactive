export function createCapturePlayer({ stage, stageSvg, sequenceSvg, controls, panel, card, status, osi, esc, navigate, reducedMotion }) {
  let lesson, step, packet, sequence = false, playing = false, timer, queued, speed = 1;
  const cancel = () => clearTimeout(timer);
  const stepsFor = no => lesson.steps.findIndex(item => item.packets.includes(no));
  const before = index => Math.max(0, ...lesson.steps.slice(0, index).flatMap(item => item.packets));
  const endpoint = ip => Object.keys(lesson.hosts).find(id => lesson.hosts[id].ip === ip);
  const isFinished = () => step === lesson.steps.length - 1;

  function select(index, no) {
    if (index !== step) {
      queued = { index, no };
      navigate(index);
    } else {
      packet = no;
      draw();
      schedule();
    }
  }

  function advance(delta) {
    if (!lesson) return;
    if (delta > 0 && step === 0 && !packet) return select(1, 0);
    if (delta < 0 && isFinished()) return select(stepsFor(lesson.capture.length), lesson.capture.length);
    if (delta < 0 && packet <= 1) return select(0, 0);
    const next = packet + delta;
    if (next > lesson.capture.length) {
      playing = false;
      return select(lesson.steps.length - 1, lesson.capture.length);
    }
    if (next > 0) select(stepsFor(next), next);
  }

  function schedule() {
    cancel();
    if (playing && !isFinished()) timer = setTimeout(() => advance(1), 1700 / speed);
  }

  function setPlaying(value) {
    playing = value;
    if (playing && isFinished()) select(0, 0);
    else {
      draw();
      schedule();
    }
  }

  function reset() {
    playing = false;
    cancel();
    select(0, 0);
  }

  function drawSequence() {
    const width = 680;
    const height = 278;
    const x = id => 96 + lesson.sequence.indexOf(id) * 244;
    const lifelines = lesson.sequence.map(id => {
      const { name, ip } = lesson.hosts[id];
      return `<text x="${x(id)}" y="19" class="capture-sequence__host">${esc(name)}</text>
        <text x="${x(id)}" y="37">${esc(ip)}</text><line x1="${x(id)}" x2="${x(id)}" y1="48" y2="${height - 9}" class="capture-lifeline"/>`;
    }).join('');
    const arrows = lesson.capture.slice(0, packet).map(item => {
      const a = x(endpoint(item.src)), b = x(endpoint(item.dst));
      const y = 76 + (item.no - 1) * 30;
      return `<g class="capture-arrow capture--${item.kind} ${item.no === packet ? 'is-current' : ''}">
        <title>${esc(item.info)}</title>
        <text x="${(a + b) / 2}" y="${y - 6}">${item.no}. ${esc(item.info)}</text>
        <line x1="${a}" x2="${b}" y1="${y}" y2="${y}"/>
        <path d="M ${b - Math.sign(b-a)*8} ${y-4} L ${b} ${y} L ${b-Math.sign(b-a)*8} ${y+4}" />
      </g>`;
    }).join('');
    sequenceSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    sequenceSvg.innerHTML = lifelines + arrows;
  }

  const columns = ['No.', 'Time', 'Source', 'Destination', 'Protocol', 'Info', 'Size'];
  function draw() {
    const current = lesson.steps[step];
    const active = lesson.capture[packet - 1];
    const onWire = active && current.packets.includes(packet) ? active : null;
    stageSvg.toggleAttribute('hidden', sequence);
    sequenceSvg.toggleAttribute('hidden', !sequence);
    if (sequence) drawSequence();
    if (!sequence) {
      stage.setPaused(!playing || reducedMotion.matches);
      const source = onWire && endpoint(onWire.src);
      const hops = (lesson.transit ?? []).filter(id => current.show.includes(id));
      const path = onWire ? [source, ...hops, endpoint(onWire.dst)] : [];
      const edges = path.slice(1).map((to, i) => ({
        from: path[i], to, route: 'straight',
        label: !playing && i === path.length - 2 ? onWire.info : undefined,
      }));
      stage.show({
        show: current.show, staged: true, still: reducedMotion.matches,
        edges,
        flows: onWire && playing && !reducedMotion.matches ? [{ path, kind: onWire.kind, cargo: onWire.label, keepEnvelopeVisible: true, dur: 1450 / speed, period: 1700 / speed }] : [],
        artStates: isFinished() || (reducedMotion.matches && step === 0) ? { client: { page: 'complete' } } : {},
      }, { instant: true });
    }
    stageSvg.setAttribute('aria-label', onWire?.info ?? current.title);
    status.hidden = !onWire;
    if (onWire) status.textContent = onWire.info;
    for (const button of controls.querySelectorAll('[data-view]')) button.setAttribute('aria-pressed', String(button.dataset.view === (sequence ? 'sequence' : 'network')));
    const now = panel.querySelector('[data-action="play"]');
    now.textContent = playing ? 'Pause' : isFinished() ? 'Replay' : 'Play';
    panel.querySelector('[data-action="back"]').disabled = !packet;
    panel.querySelector('[data-action="step"]').disabled = isFinished();
    const body = panel.querySelector('tbody');
    const activeRow = document.activeElement?.dataset.packet;
    body.innerHTML = packet ? lesson.capture.slice(0, packet).map(item => `<tr class="capture--${item.kind}" data-row="${item.no}" ${packet === item.no ? 'aria-current="step"' : ''}>
      <th scope="row"><button class="capture-packet-number" data-packet="${item.no}" aria-label="Jump to packet ${item.no}">${item.no}</button></th>
      ${[item.t, item.src, item.dst, item.proto, item.info, item.size].map(value => `<td>${esc(value)}</td>`).join('')}</tr>`).join('')
      : '<tr><td colspan="7">Press Play or Step to start the trace.</td></tr>';
    if (activeRow) body.querySelector(`[data-packet="${activeRow}"]`)?.focus({ preventScroll: true });
    card.hidden = !onWire;
    if (onWire) card.innerHTML = `<h3>${esc(onWire.label)}</h3><p>${esc(lesson.hosts[endpoint(onWire.src)].name)} → ${esc(lesson.hosts[endpoint(onWire.dst)].name)}</p><pre>${onWire.payload.map(esc).join('\n')}</pre>
      <small>Packet ${onWire.no} of ${lesson.capture.length} · ${esc(onWire.proto)} · ${esc(onWire.size)}</small>`;
  }

  controls.addEventListener('click', event => {
    const view = event.target.closest('[data-view]')?.dataset.view;
    if (view) { sequence = view === 'sequence'; draw(); }
  });
  panel.addEventListener('click', event => {
    const row = event.target.closest('[data-row]');
    if (row) {
      playing = false;
      const no = Number(row.dataset.row);
      select(stepsFor(no), no);
      return;
    }
    const action = event.target.closest('button')?.dataset.action;
    if (action === 'play') setPlaying(!playing);
    if (action === 'reset') reset();
    if (action === 'step' || action === 'back') {
      playing = false;
      advance(action === 'step' ? 1 : -1);
    }
  });
  panel.addEventListener('change', event => {
    if (!event.target.matches('select')) return;
    speed = Number(event.target.value);
    draw();
    schedule();
  });

  return {
    open(next, index) {
      if (lesson !== next) {
        sequence = false;
        panel.innerHTML = `<header class="capture-toolbar"><h2>Packet flow</h2><div class="capture-actions">
          <label>Speed <select aria-label="Playback speed"><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select></label>
          <button class="btn btn--sm" data-action="back">Back</button><button class="btn btn--sm btn--primary" data-action="play">Play</button>
          <button class="btn btn--sm" data-action="step">Step</button><button class="btn btn--sm" data-action="reset">Reset</button>
          </div></header><div class="capture-legend">${next.legend.map(item => `<span class="capture--${item.kind}"><i></i>${esc(item.label)}</span>`).join('')}<small>${esc(next.footnote)}</small></div>
          <div class="capture-scroll" tabindex="0" role="region" aria-label="Packet trace"><table aria-label="Captured packets"><thead><tr>${columns.map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead><tbody></tbody></table></div>`;
        speed = 1;
      }
      lesson = next;
      step = index;
      controls.hidden = panel.hidden = osi.hidden = false;
      osi.innerHTML = Array.from({ length: 7 }, (_, i) => `<span ${i + 1 === lesson.layer ? 'aria-current="true"' : ''}>${i + 1}</span>`).join('');
      if (queued?.index === index) packet = queued.no;
      else {
        playing = false;
        packet = (reducedMotion.matches ? lesson.steps[index].packets.at(-1) : lesson.steps[index].packets[0]) ?? before(index);
        if (reducedMotion.matches && index === 0) packet = lesson.capture.length;
      }
      queued = undefined;
      draw();
      schedule();
    },
    close() {
      cancel();
      queued = lesson = undefined;
      playing = false;
      controls.hidden = panel.hidden = osi.hidden = sequenceSvg.hidden = status.hidden = true;
      stageSvg.hidden = false;
    },
    key(key) {
      if (!lesson) return false;
      if (key === ' ') setPlaying(!playing);
      else if (key === 'r') reset();
      else if (key === 'n' || key === 's') { sequence = key === 's'; draw(); }
      else return false;
      return true;
    },
  };
}
