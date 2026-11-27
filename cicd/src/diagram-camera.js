// The minimum frame keeps two nearby beats from zooming in and out abruptly.
export function frameView([left, top, right, bottom], portrait, focus) {
  const width = Math.max(right - left + 38, portrait ? 310 : 510);
  const height = Math.max(bottom - top + 36, portrait ? 245 : 325);
  const middle = [(left + right) / 2, (top + bottom) / 2];
  const centre = middle.map((value, i) => value + (focus ? Math.min(8, Math.max(-8, (focus[i] - value) * 0.12)) : 0));
  return [centre[0] - width / 2, centre[1] - height / 2, width, height];
}

export function zoomView(view, fitted, factor, anchor) {
  const [x, y, width, height] = view;
  const nextWidth = Math.max(fitted[2] / 3.5, Math.min(fitted[2] * 2, width / factor));
  const ratio = nextWidth / width;
  return [anchor[0] + (x - anchor[0]) * ratio, anchor[1] + (y - anchor[1]) * ratio, nextWidth, height * ratio];
}
