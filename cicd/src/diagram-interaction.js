export function bindDiagramInteraction(stage) {
  const { svg } = stage;
  const points = new Map();
  let dragged = false;
  let ignoreClickUntil = 0;
  const nodeOf = target => target?.closest('.node:not(.is-hidden)')?.dataset.id;
  const world = ({ clientX, clientY }) => {
    const p = new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [p.x, p.y];
  };
  const distance = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  const midpoint = (a, b) => ({ clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 });
  const pan = (previous, current) => {
    const [ax, ay] = world(previous);
    const [bx, by] = world(current);
    stage.pan(ax - bx, ay - by);
  };

  svg.addEventListener('wheel', event => {
    if (!stage.interactive || (!event.ctrlKey && !event.metaKey)) return;
    event.preventDefault();
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    stage.zoom(Math.exp(-delta * 0.003), world(event));
  }, { passive: false });

  svg.addEventListener('pointerdown', event => {
    if (!stage.interactive || event.button !== 0) return;
    if (!points.size) dragged = false;
    points.set(event.pointerId, event);
    if (!nodeOf(event.target)) svg.setPointerCapture(event.pointerId);
  });
  svg.addEventListener('pointermove', event => {
    const previous = points.get(event.pointerId);
    if (!stage.interactive || !previous) return;
    if (!dragged && points.size === 1 && distance(previous, event) < 6) return;
    dragged = true;
    if (!svg.hasPointerCapture(event.pointerId)) svg.setPointerCapture(event.pointerId);
    const other = [...points].find(([id]) => id !== event.pointerId)?.[1];
    if (other) {
      const anchor = midpoint(event, other);
      pan(midpoint(previous, other), anchor);
      stage.zoom(distance(event, other) / Math.max(1, distance(previous, other)), world(anchor));
    } else {
      pan(previous, event);
    }
    points.set(event.pointerId, event);
  });
  const end = event => {
    if (points.delete(event.pointerId) && dragged) {
      ignoreClickUntil = performance.now() + 200;
      if (!points.size) dragged = false;
    }
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  svg.addEventListener('lostpointercapture', end);
  svg.addEventListener('pointerleave', event => {
    if (!svg.hasPointerCapture(event.pointerId)) end(event);
    if (stage.interactive) stage.highlightNode(stage.selectedNode || nodeOf(document.activeElement));
  });

  svg.addEventListener('pointerover', event => {
    if (stage.interactive && !dragged) stage.highlightNode(nodeOf(event.target) || stage.selectedNode || nodeOf(document.activeElement));
  });
  svg.addEventListener('focusin', event => {
    if (stage.interactive) stage.highlightNode(nodeOf(event.target));
  });
  svg.addEventListener('focusout', event => {
    if (stage.interactive) stage.highlightNode(nodeOf(event.relatedTarget ?? svg) || stage.selectedNode);
  });
  svg.addEventListener('click', event => {
    const id = nodeOf(event.target);
    if (stage.interactive && id && performance.now() >= ignoreClickUntil) stage.onInspect?.(id);
  });
  svg.addEventListener('keydown', event => {
    const id = nodeOf(event.target);
    if (!stage.interactive || !id || !['Enter', ' '].includes(event.key)) return;
    event.stopPropagation();
    event.preventDefault();
    stage.onInspect?.(id);
  });
}

export function relatedCommand(frames, beat, id, guide) {
  const ordered = [frames[beat], ...frames];
  const command = frame => frame.panels?.find(panel => panel.term)?.lines.find(line => line.startsWith('$ '))?.slice(2);
  const withCommand = ordered.filter(frame => frame?.show.includes(id) && guide[command(frame)]);
  const relevant = withCommand.find(frame => frame.tags?.[id] || frame.badges?.[id] || frame.flows?.some(flow => flow.path.includes(id)));
  return command(relevant ?? withCommand[0] ?? {});
}
