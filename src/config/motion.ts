export const motion = {
  duration: { feedback: .16, reveal: .28, settle: .5, introduction: .7, packet: .85 },
  ease: { settle: 'power3.out', travel: 'power2.inOut' },
  reveal: { distance: 12, stagger: .045 },
  mobile: '(max-width: 680px)', reduced: '(prefers-reduced-motion: reduce)',
} as const;
export const reduceMotion = () => window.matchMedia(motion.reduced).matches;
