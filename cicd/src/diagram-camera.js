export function zoomView(view, fitted, factor, anchor) {
  const [x, y, width, height] = view;
  const nextWidth = Math.max(fitted[2] / 3.5, Math.min(fitted[2] * 2, width / factor));
  const ratio = nextWidth / width;
  return [anchor[0] + (x - anchor[0]) * ratio, anchor[1] + (y - anchor[1]) * ratio, nextWidth, height * ratio];
}
