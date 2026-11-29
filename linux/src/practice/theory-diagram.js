import { Stage } from '../stage.js';
import { lessonById, resolveStep } from '../course.js';
import { esc } from '../../../shared/practice/model.js';
import { loadTheoryDiagram } from './theory-diagram-map.js';

import { authoredScene } from './theory-diagram-scene.js';

function draw(svg, diagram) {
  const source = diagram.lesson && lessonById(diagram.lesson);
  const [lesson, step] = source ? [source, resolveStep(source, diagram.step)] : authoredScene(diagram);
  const stage = new Stage(svg, { still: true });
  stage.load(lesson, step);
  stage.show(step, { replay: true, startAt: diagram.beat ?? 0 });
  stage.destroy();
  svg.querySelectorAll('[tabindex]').forEach(node => node.removeAttribute('tabindex'));
  for (const child of svg.children) child.setAttribute('aria-hidden', 'true');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', diagram.title + '. ' + diagram.caption);
}

export async function mountTheoryDiagram(content, route, signal) {
  const diagram = await loadTheoryDiagram(route);
  const prose = content.querySelector('.theory-prose');
  if (!diagram || !prose || !content.isConnected || signal.aborted) return;
  const image = '<svg class="theory-diagram__svg" xmlns="http://www.w3.org/2000/svg"></svg>';
  const figure = document.createElement('figure');
  figure.className = 'theory-diagram';
  figure.dataset.theoryRoute = route;
  figure.dataset.expectedArrows = String(diagram.paths?.reduce((count, path) => count + path.length - 1, 0) ?? 0);
  figure.innerHTML = `<figcaption><strong>${esc(diagram.title)}</strong><span>${esc(diagram.caption)}</span></figcaption>
    ${image}<div class="theory-diagram__actions"><button class="btn btn--sm" type="button">Enlarge</button>
    ${diagram.lesson ? `<a href="#/${diagram.lesson}/${diagram.step + 1}">Watch animation</a>` : ''}</div>
    <dialog class="card theory-diagram__dialog" aria-label="${esc(diagram.title)}">
      <form method="dialog"><button class="btn btn--sm">Close</button></form>${image}
      <p>${esc(diagram.caption)}</p></dialog>`;
  const intro = prose.firstElementChild;
  if (intro?.matches('p')) intro.after(figure);
  else prose.prepend(figure);
  draw(figure.querySelector('svg'), diagram);
  const dialog = figure.querySelector('dialog');
  figure.querySelector('.theory-diagram__actions button').onclick = () => {
    dialog.showModal();
    if (!dialog.querySelector('svg').hasChildNodes()) draw(dialog.querySelector('svg'), diagram);
  };
  signal.addEventListener('abort', () => dialog.close(), { once: true });
}
