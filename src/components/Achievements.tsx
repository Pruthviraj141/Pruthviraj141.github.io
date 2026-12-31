import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { requestScrollRefresh } from '../animations/scroll';
import { stickyHeaderBottom } from '../config/scroll';
import { achievements } from '../content/portfolio';
import './Achievements.css';

const pinClearance = 12;

export function Achievements() {
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const root = section.current;
    const exhibit = panel.current;
    const frame = viewport.current;
    const rail = track.current;
    if (!root || !exhibit || !frame || !rail || !indicator.current) return;

    const media = gsap.matchMedia();
    media.add('(min-height: 540px) and (prefers-reduced-motion: no-preference)', () => {
      let animation: gsap.Context | undefined;
      const top = () => Math.ceil(stickyHeaderBottom() + pinClearance);
      const travel = () => Math.max(0, rail.scrollWidth - frame.clientWidth);
      const fits = () => travel() > 1 && exhibit.scrollHeight + top() <= document.documentElement.clientHeight - pinClearance;

      const reconcile = () => {
        if (animation) {
          if (fits()) return;
          animation.revert();
          animation = undefined;
          delete root.dataset.layout;
          delete root.dataset.scrollStart;
          delete root.dataset.scrollEnd;
          requestScrollRefresh();
          return;
        }

        root.dataset.layout = 'horizontal';
        if (!fits()) {
          delete root.dataset.layout;
          return;
        }

        animation = gsap.context(() => {
          const sequence = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              id: 'achievements',
              trigger: exhibit,
              start: () => `top ${top()}px`,
              end: () => `+=${Math.round(travel() * 1.16 + 190)}`,
              pin: true,
              scrub: true,
              invalidateOnRefresh: true,
              onRefresh: ({ start, end }) => {
                root.dataset.scrollStart = String(start);
                root.dataset.scrollEnd = String(end);
              },
            },
          });

          // Keep the first and last cards in place briefly at either end of the track.
          sequence.to(rail, { x: () => -travel(), duration: 1 }, .08);
          sequence.to(indicator.current, { scaleX: 1, duration: 1.18 }, 0);
        }, root);
        requestScrollRefresh();
      };

      reconcile();
      const resize = new ResizeObserver(() => {
        reconcile();
        if (animation) requestScrollRefresh();
      });
      resize.observe(exhibit);
      window.addEventListener('resize', reconcile);
      return () => {
        resize.disconnect();
        window.removeEventListener('resize', reconcile);
        animation?.revert();
        delete root.dataset.layout;
        delete root.dataset.scrollStart;
        delete root.dataset.scrollEnd;
        requestScrollRefresh();
      };
    });
    return () => media.revert();
  }, { scope: section });

  return (
    <section className="recognition-section" id="recognition" aria-labelledby="recognition-title" ref={section}>
      <div className="recognition-panel" ref={panel}>
        <div className="recognition-intro">
          <div>
            <p className="section-label">Achievements &amp; recognition</p>
            <h2 id="recognition-title">Achievements</h2>
          </div>
          <p>A few hackathons and project competitions.</p>
        </div>
        <div className="achievement-viewport" ref={viewport}>
          <ol className="achievement-list" ref={track} role="list">
            {achievements.map((achievement, index) => (
              <li className={`achievement-row achievement-${achievement.tone}`} key={achievement.detail}>
                <span className="achievement-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <h3>{achievement.title}</h3>
                <p>{achievement.detail}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="achievement-progress" aria-hidden="true"><span ref={indicator} /></div>
      </div>
    </section>
  );
}
