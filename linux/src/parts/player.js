// Plays the "part" animations. Every part of a topic is one scene from shared/scenes/kit.js.
// This is the small stage those scenes need: an SVG, a clock, pause, replay and speed.
import { openScene, mountTips } from '../../../shared/scenes/kit.js';

const NS = 'http://www.w3.org/2000/svg';
const add = (tag, attrs, parent) => {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return parent.appendChild(node);
};

export function createPartPlayer(svg) {
  const pattern = add('pattern', { id: 'part-floor', width: 118, height: 68, patternUnits: 'userSpaceOnUse' }, add('defs', {}, svg));
  add('path', { d: 'M0 34L59 0L118 34L59 68Z', class: 'part-floor' }, pattern);
  add('rect', { x: -2000, y: -2000, width: 4000, height: 4000, fill: 'url(#part-floor)' }, svg);
  const nodes = add('g', {}, svg);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = {
    svg, layers: { nodes }, nodeEls: {}, lesson: { nodes: {} }, time: 0, speed: 1, onFrame: null,
    load(lesson) { stage.lesson = lesson; }, show() {},
  };
  const tips = mountTips(svg);
  let close = null, paused = false, last = 0, request = 0;
  const loop = (now) => {
    request = close ? requestAnimationFrame(loop) : 0;
    const step = Math.min(64, Math.max(0, now - last)); // a hidden tab must not jump ahead
    last = now;
    if (!paused) stage.time += step * stage.speed;
    stage.onFrame?.();
  };
  return {
    open(lesson, part, scenes) {
      this.close();
      stage.time = 0;
      close = openScene(stage, lesson, part, scenes, { still: reduced.matches });
      last = performance.now();
      request = requestAnimationFrame(loop);
    },
    close() { close?.(); close = null; cancelAnimationFrame(request); tips.hide(); },
    replay() { stage.time = 0; stage.panX = undefined; },
    setPaused(value) { paused = value; },
    setSpeed(value) { stage.speed = value; },
    /** Jump to a fraction of the scene (used by scripts/check-parts.mjs). */
    seek(fraction) { stage.seek?.(fraction); },
  };
}
