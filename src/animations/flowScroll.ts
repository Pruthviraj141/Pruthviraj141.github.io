import { ScrollTrigger } from './scroll';
import type { createSvgFlow } from './svgFlow';

/** Each node gets a reading window even when the connecting routes have different lengths. */
export function stagePacing(
  progress: number,
  stages: number,
  stageProgress: (index: number) => number,
  hold = .2,
) {
  if (stages < 2) return 0;
  const position = Math.max(0, Math.min(stages - 1, progress * stages - .5));
  const index = Math.min(stages - 2, Math.floor(position));
  const journey = Math.max(0, Math.min(1, (position - index - hold) / (1 - 2 * hold)));
  const eased = journey * journey * (3 - 2 * journey);
  const from = stageProgress(index);
  return from + (stageProgress(index + 1) - from) * eased;
}

export function createFlowScroll({
  root, driver, mobile, stages, visual, trigger, start, end, priority = 0, render,
}: {
  root: HTMLElement;
  driver: ReturnType<typeof createSvgFlow>;
  mobile: boolean;
  stages: number;
  visual: Element;
  trigger: Element;
  start: string;
  end: string;
  priority?: number;
  render: (progress: number) => void;
}) {
  let last = -1;
  const paint = (progress: number) => {
    if (!driver.canScroll()) return;
    const value = stagePacing(progress, stages, driver.stageProgress, mobile ? .2 : .12);
    if (value === last) return;
    last = value;
    render(value);
  };

  const scroll = ScrollTrigger.create({
    trigger: mobile ? visual : trigger,
    start: mobile ? 'top 86%' : start,
    end: mobile ? 'bottom 20%' : end,
    refreshPriority: priority,
    onUpdate: self => paint(self.progress),
    onRefresh: self => {
      root.dataset.scrollStart = String(self.start);
      root.dataset.scrollEnd = String(self.end);
      paint(self.progress);
    },
  });

  return {
    select(value: number) {
      driver.hold();
      last = value;
      render(value);
    },
    destroy() {
      scroll.kill();
      delete root.dataset.scrollStart;
      delete root.dataset.scrollEnd;
    },
  };
}
