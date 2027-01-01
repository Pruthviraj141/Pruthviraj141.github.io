const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** Sample the same responsive SVG paths used to draw the route. */
export function createSvgFlow(root: Element, packet: SVGCircleElement) {
  let distance = 0;
  const routes = Array.from(root.querySelectorAll<SVGPathElement>('[data-flow-edge]'), edge => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const geometry = edge.getAttribute('d') ?? '';
    path.setAttribute('d', geometry);
    const length = path.getTotalLength();
    const count = geometry.includes('Q') ? Math.max(2, Math.ceil(length / 6)) : 1;
    const points = Array.from({ length: count + 1 }, (_, index) => path.getPointAtLength(length * index / count));
    const start = distance;
    distance += length;
    return { edge, path, length, count, points, start, end: distance, drawn: -1 };
  });
  const total = distance || 1;
  let heldAt: number | null = null;
  let previous = -1;
  let step = 0;

  root.querySelectorAll<SVGPathElement>('[data-flow-direction]').forEach((arrow, index) => {
    const { path, length } = routes[index];
    const from = path.getPointAtLength(length * .5 - .5);
    const to = path.getPointAtLength(length * .5 + .5);
    const angle = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;
    arrow.setAttribute('transform', `translate(${(from.x + to.x) / 2} ${(from.y + to.y) / 2}) rotate(${angle})`);
  });

  return {
    hold() { heldAt = window.scrollY; },
    canScroll() {
      if (heldAt !== null && Math.abs(window.scrollY - heldAt) < 2) return false;
      heldAt = null;
      return true;
    },
    stageProgress(stage: number) { return (routes[stage]?.start ?? distance) / total; },
    render(progress: number) {
      const position = clamp(progress) * total;
      if (!routes.length || position === previous) return step;
      previous = position;

      let index = routes.findIndex(route => position <= route.end);
      if (index < 0) index = routes.length - 1;
      const route = routes[index];
      const local = clamp((position - route.start) / route.length);
      const sample = local * route.count;
      const lower = Math.min(route.count - 1, Math.floor(sample));
      const blend = sample - lower;
      const a = route.points[lower];
      const b = route.points[lower + 1];
      packet.setAttribute('transform', `translate(${a.x + (b.x - a.x) * blend} ${a.y + (b.y - a.y) * blend})`);

      for (const segment of routes) {
        const drawn = clamp((position - segment.start) / segment.length);
        if (drawn === segment.drawn) continue;
        segment.drawn = drawn;
        segment.edge.style.strokeDashoffset = String(1 - drawn);
      }

      step = index + (local >= .5 ? 1 : 0);
      return step;
    },
  };
}
