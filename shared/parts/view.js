// The part view of a lesson page: player, speed, part buttons, notes and questions.
// The page provides the elements (see docker/src/main.js) and a render function.
import './parts.css';
import { createPartPlayer } from './player.js';
import { mountPartPractice } from './practice.js';

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.5];

export function createPartView({ $, esc, icon, store, scenes, render }) {
  const player = createPartPlayer($('#part-svg'));
  let part = 0, speed = SPEEDS.includes(store.get('speed', 1)) ? store.get('speed', 1) : 1;
  const setSpeed = (value) => {
    speed = value;
    player.setSpeed(value);
    store.set('speed', value);
    $('#speed-value').textContent = `${value}×`;
    $('#speed-down').disabled = value === SPEEDS[0];
    $('#speed-up').disabled = value === SPEEDS.at(-1);
  };
  const turn = (by) => setSpeed(SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, SPEEDS.indexOf(speed) + by))]);
  setSpeed(speed);
  $('#speed-down').onclick = () => turn(-1);
  $('#speed-up').onclick = () => turn(1);
  window.__scene = (fraction) => player.seek(fraction); // used by the layout check
  $('#part-bar').addEventListener('click', (event) => {
    const chip = event.target.closest('[data-part]');
    if (!chip) return;
    part = Number(chip.dataset.part);
    render();
    $(`#part-bar [data-part="${part}"]`)?.focus({ preventScroll: true });
  });

  const termLine = (line) => line.startsWith('$ ') || line.startsWith('# ') ? `${line[0]} <b>${esc(line.slice(2))}</b>`
    : line.startsWith('! ') ? `<i>${esc(line.slice(2))}</i>` : esc(line);

  return {
    get active() { return document.body.classList.contains('view-parts'); },
    get index() { return part; },
    /** Start a topic at its first part, or at its last one when the learner goes back. */
    enter(atEnd) { part = atEnd ? Infinity : 0; },
    /** Move inside the topic. Returns false when the topic has no part there. */
    move(step, by) {
      if (!step.parts?.[part + by]) return false;
      part += by;
      render();
      return true;
    },
    /** Show the current part of a step, or leave the part view. Returns the part. */
    show(lesson, step) {
      const { parts } = step;
      document.body.classList.toggle('view-parts', Boolean(parts));
      $('#part-speed').hidden = $('#part-title').hidden = !parts;
      mountPartPractice($('#part-questions'), step.questions);
      if (!parts) { player.close(); return null; }
      part = Math.min(part, parts.length - 1);
      const now = parts[part];
      $('#part-title').innerHTML = `<b>Part ${part + 1} of ${parts.length}</b> ${esc(now.title)}`;
      $('#part-svg').setAttribute('aria-label', `Animation: ${now.title}`);
      $('#part-bar').innerHTML = parts.map((p, k) => `<button type="button" class="part-chip ${k < part ? 'is-seen' : ''}" data-part="${k}"${k === part ? ' aria-current="step"' : ''}><b>${k + 1}</b>${esc(p.label)}</button>`).join('');
      player.open(lesson, now, scenes[lesson.id]);
      return now;
    },
    leave() { document.body.classList.remove('view-parts'); player.close(); },
    notes: (step, now) => `<p class="part-of">${esc(step.title)} · part ${part + 1} of ${step.parts.length}</p>`
      + now.body.map((text) => `<p>${text}</p>`).join('')
      + `<div class="callout callout--key"><span class="callout__icon">${icon('sparkles', 15)}</span><div><span class="eyebrow">Key idea</span><div class="callout__text">${now.key}</div></div></div>`
      + (now.term ? `<figure class="part-term"><figcaption>Try it in the terminal</figcaption><pre>${now.term.map(termLine).join('\n')}</pre></figure>` : '')
      + `<div class="part-example"><span class="eyebrow">On the job</span><p>${now.example}</p></div>`,
    replay: () => player.replay(),
    setPaused: (value) => player.setPaused(value),
  };
}
