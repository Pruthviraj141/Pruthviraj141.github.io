import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ArrowUpRight, Github, Linkedin, Mail, Menu, Minus, Phone, Plus, X } from 'lucide-react';
import { ArchitectureExhibition } from '../components/ArchitectureExhibition';
import { EngineeringMap, markSrc, marks } from '../components/EngineeringMap';
import { HeroArtwork } from '../components/HeroArtwork';
import { HERO_VARIANT } from '../content/hero';
import { WorkflowExhibit } from '../components/WorkflowExhibit';
import { ThemeToggle } from '../components/ThemeToggle';
import { MediumIcon } from '../components/MediumIcon';
import { BrandMark } from '../components/BrandMark';
import { BoxingCursor } from '../components/BoxingCursor';
import '../styles/exhibition.css';
import '../styles/refinements.css';
import '../styles/cinematic.css';
import { ActivityCalendars, ProjectArchive, ScrollCoordinator, TypingIntro } from '../components/PortfolioExtras';
import articles from '../content/blogs.json';
import { achievements, education, labProjects, profile, projects, toolkit } from '../content/portfolio';

const navItems = [
  { label: 'Work', href: '#work' },
  { label: 'Toolkit', href: '#toolkit' },
  { label: 'Writing', href: '#writing' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];
gsap.registerPlugin(useGSAP, ScrollTrigger);

export function PortfolioPage() {
  const root = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openProject, setOpenProject] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState('');
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const [compactNav, setCompactNav] = useState(false);

  useEffect(() => {
    const sections = navItems
      .map((item) => document.querySelector<HTMLElement>(item.href))
      .filter((section): section is HTMLElement => Boolean(section));
    if (!sections.length) return;

    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
      if (visible[0]) setActiveSection(visible[0].target.id);
    }, { rootMargin: '-18% 0px -68% 0px', threshold: [0, 0.1] });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const focusFrame = requestAnimationFrame(() => navigationRef.current?.querySelector<HTMLAnchorElement>('a')?.focus());
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => { cancelAnimationFrame(focusFrame); document.removeEventListener('keydown', handleKeyDown); };
  }, [menuOpen]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 680px)');
    const syncMenuAccessibility = () => {
      const navigation = navigationRef.current;
      if (!navigation) return;
      const hidden = media.matches && !menuOpen;
      navigation.toggleAttribute('inert', hidden);
      if (media.matches) navigation.setAttribute('aria-hidden', String(hidden));
      else navigation.removeAttribute('aria-hidden');
    };
    syncMenuAccessibility();
    media.addEventListener('change', syncMenuAccessibility);
    return () => media.removeEventListener('change', syncMenuAccessibility);
  }, [menuOpen]);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to('.reading-progress span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true } });
      gsap.fromTo('.reveal', { yPercent: 9, opacity: 0.75 }, { yPercent: 0, opacity: 1, duration: 0.68, stagger: 0.055, ease: 'power3.out', clearProps: 'transform,opacity' });
      gsap.fromTo('.work-section > .section-heading', { y: 20, opacity: .75 }, { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.work-section', start: 'top 95%', end: 'top 55%', scrub: true } });
      const hero = root.current?.querySelector<HTMLElement>('.hero');
      if (hero) {
        if (HERO_VARIANT === 'laptop') {
          const scene = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
          scene.to('.hero-line:last-child b', { xPercent: 5 }, 0);
        }
        gsap.from('.hero-line b', { yPercent: 102, stagger: 0.08, duration: 0.68, ease: 'power3.out', clearProps: 'transform' });
      }
      gsap.utils.toArray<HTMLElement>('[data-project-feature]').forEach((feature, index) => {
        const visual = feature.querySelector<HTMLElement>('.project-visual');
        const copy = feature.querySelector<HTMLElement>('.project-copy');
        const art = feature.querySelector<SVGElement>('.project-visual-art svg');
        const scene = gsap.timeline({ scrollTrigger: { trigger: feature, start: 'top 92%', end: 'bottom 18%', scrub: true } });
        void visual;
        if (art) {
          scene.fromTo(art.querySelectorAll('.project-trace'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none' }, 0);
          scene.fromTo(art.querySelectorAll('.project-stage'), { opacity: 0.25 }, { opacity: 1, stagger: .12, ease: 'none' }, .1);
        }
        if (art) scene.fromTo(art, { yPercent: 9, rotate: index % 2 ? 5 : -5 }, { yPercent: -5, rotate: 0, ease: 'none' }, 0);
        void copy;
      });
      const timeline = root.current?.querySelector<HTMLElement>('.education-timeline');
      if (timeline) gsap.fromTo(timeline, { '--timeline-progress': '0%' }, { '--timeline-progress': '100%', ease: 'none', scrollTrigger: { trigger: timeline, start: 'top 76%', end: 'bottom 50%', scrub: true } });
      gsap.utils.toArray<HTMLElement>('.achievement-row').forEach((row) => {
        gsap.fromTo(row, { xPercent: 5, opacity: 0.55 }, { xPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: row, start: 'top 92%', end: 'top 48%', scrub: true } });
      });
      const divider = root.current?.querySelector<HTMLElement>('.liquid-divider svg');
      if (divider) gsap.fromTo(divider, { scaleY: 0.45, transformOrigin: 'bottom center' }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: divider, start: 'top bottom', end: 'bottom 55%', scrub: true } });
      const contact = root.current?.querySelector<HTMLElement>('.contact-inner');
      if (contact) gsap.fromTo(contact, { yPercent: 9, opacity: 0.65 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: contact, start: 'top 95%', end: 'top 40%', scrub: true } });
    });
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 681px)', () => {
      const header = root.current?.querySelector<HTMLElement>('.site-header');
      if (header) ScrollTrigger.create({ trigger: '.hero', start: 'top -100px', end: 'max', onToggle: (self) => setCompactNav(self.isActive) });
    });
    return () => mm.revert();
  }, { scope: root });

  const scrollTo = (href: string) => {
    setMenuOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  };

  return (
    <div className="site-shell" ref={root}>
      <ScrollCoordinator />
      <BoxingCursor />
      <a className="skip-link" href="#main">Skip to content</a>
      <header className={compactNav ? 'site-header is-compact' : 'site-header'}>
        <a className="wordmark" href="#top" aria-label="Pruthviraj Gavhane home"><BrandMark /><span className="header-location">Pune, India</span></a>
        <nav ref={navigationRef} id="primary-navigation" className={menuOpen ? 'site-nav is-open' : 'site-nav'} aria-label="Primary navigation">
          <span className="nav-active-rail" aria-hidden="true" />
          {navItems.map((item) => <a key={item.href} href={item.href} aria-current={activeSection === item.href.slice(1) ? 'location' : undefined} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
        </nav>
        <div className="header-actions">
          <a className="header-resume" href={profile.links.resume}>Resume <ArrowUpRight size={15} strokeWidth={1.5} /></a>
          <ThemeToggle />
          <button ref={menuButtonRef} className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen((value) => !value)}>
            <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>
      <div className="reading-progress" aria-hidden="true"><span /></div>

      <main id="main">
        <section className={`hero${HERO_VARIANT === 'boxing' ? ' hero-boxing' : ''}`} id="top" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-role reveal">{profile.role}</p>
            <h1 id="hero-title" className="exhibit-name" aria-label={profile.name}><span className="hero-line"><b>Pruthviraj</b></span><span className="hero-line"><b>Gavhane</b></span></h1>
            <TypingIntro />
            <p className="hero-intro">I build AI tools and apps that solve everyday problems.</p>
            <div className="hero-actions reveal">
              <a className="button button-primary" href="#work" onClick={(event) => { event.preventDefault(); scrollTo('#work'); }}>View projects <ArrowDownRight size={17} /></a>
              <a className="button button-quiet" href={profile.links.resume}>View resume <ArrowUpRight size={16} /></a>
            </div>
            <div className="hero-links reveal" aria-label="Professional profiles">
              <a href={profile.links.github} target="_blank" rel="noreferrer"><Github size={16} /> GitHub</a>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16} /> LinkedIn</a>
              <a href={profile.links.medium} target="_blank" rel="noreferrer"><MediumIcon width={16} height={16} /> Medium</a>
            </div>
          </div>
          <HeroArtwork />
          <div className="hero-footnote reveal"><span>Based in Pune, India</span><a href="#work">Selected work ↓</a></div>
        </section>

        
        <section className="section work-section" id="work" aria-labelledby="work-title">
          <div className="section-heading" data-scroll-reveal>
            <div><p className="section-label">Selected engineering work</p><h2 id="work-title">My Projects</h2></div>
            <p className="section-lede">The problem, how I built it and the choices behind each project.</p>
          </div>
          <div className="project-list">
            {projects.map((project) => (
              <ProjectFeature key={project.id} project={project} open={openProject === project.id} onToggle={() => setOpenProject(openProject === project.id ? null : project.id)} />
            ))}
          </div>
        </section>

        <div className="liquid-divider" aria-hidden="true"><svg viewBox="0 0 1200 48" preserveAspectRatio="none"><path d="M0 33C128 4 228 47 347 28S560 6 688 30s252 17 348-7c66-16 117-13 164-3v28H0Z" /></svg></div>
        <section className="section architecture-section" id="systems" aria-labelledby="systems-title">
          <div className="section-heading section-heading-light" data-scroll-reveal>
            <div><p className="section-label">System walkthroughs</p><h2 id="systems-title">How It Works</h2></div>
            <p className="section-lede">Follow the main steps behind each project.</p>
          </div>
          <ArchitectureExhibition projects={projects} />
        </section>

        <section className="section toolkit-section" id="toolkit" aria-labelledby="toolkit-title">
          <div className="section-heading" data-scroll-reveal>
            <div><p className="section-label">Engineering toolkit</p><h2 id="toolkit-title">Technical Skills</h2></div>
            <p className="section-lede">Choose an area to see the tools and projects I’ve used.</p>
          </div>
          <EngineeringMap toolkit={toolkit} projects={projects} labProjects={labProjects} />
        </section>

        <section className="section recognition-section" id="recognition" aria-labelledby="recognition-title">
          <div className="recognition-intro" data-scroll-reveal>
            <p className="section-label">Achievements & recognition</p>
            <h2 id="recognition-title">Achievements</h2>
            <p>A few hackathons and project competitions.</p>
          </div>
          <div className="achievement-list">
            {achievements.map((achievement, index) => (
              <article className={`achievement-row achievement-${achievement.tone}`} key={achievement.detail} data-scroll-reveal>
                <span className="achievement-number">{String(index + 1).padStart(2, '0')}</span>
                <h3>{achievement.title}</h3>
                <p>{achievement.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section education-section" id="education" aria-labelledby="education-title">
          <div className="education-lead" data-scroll-reveal><p className="section-label">Educational journey</p><h2 id="education-title">Education</h2></div>
          <div className="education-timeline">
            {education.map((item) => <article className="education-item" key={item.period} data-scroll-reveal><div className="education-dot" /><p className="mono-label">{item.period}</p><h3>{item.title}</h3><p>{item.institution}</p><strong>{item.result}</strong><span>{item.detail}</span></article>)}
          </div>
        </section>

        <section className="section lab-section" id="lab" aria-labelledby="lab-title">
          <div className="section-heading" data-scroll-reveal>
            <div><p className="section-label">Engineering lab</p><h2 id="lab-title">Project Arena</h2></div>
            <p className="section-lede">More apps, tools and experiments.</p>
          </div>
          <ProjectArchive />
        </section>

        <section className="section journal-section" id="writing" aria-labelledby="writing-title">
          <div className="journal-lead" data-scroll-reveal><p className="section-label">Writing</p><h2 id="writing-title">Blogs</h2><p>Notes on projects and things I’m learning.</p><a className="text-link" href={profile.links.medium} target="_blank" rel="noreferrer"><MediumIcon width={16} height={16} /> Read all posts <ArrowUpRight size={16} /></a></div>
          <div className="article-list">
            {articles.map((article, index) => <a className="article-row" href={article.url} target="_blank" rel="noreferrer" key={article.title} data-scroll-reveal><span className="article-number">{String(index + 1).padStart(2, '0')}</span><span><small><MediumIcon className="social-brand-icon" width={13} height={13} /> Medium · {article.kind} · {article.date}</small><h3>{article.title}</h3></span><ArrowUpRight size={18} /></a>)}
          </div>
        </section>

        <section className="section profiles-section" id="about" aria-labelledby="profiles-title">
          <div className="profiles-copy" data-scroll-reveal><p className="section-label">About</p><h2 id="profiles-title">About Me</h2><p>I enjoy building useful apps and learning how they work. My resume lists 300+ DSA problems across LeetCode and GeeksforGeeks.</p></div>
          <div className="profile-links"><a href={profile.links.github} target="_blank" rel="noreferrer"><Github size={19} /><span>GitHub<small>My code and projects</small></span><ArrowUpRight size={17} /></a><a href={profile.links.leetcode} target="_blank" rel="noreferrer"><span className="profile-mark">LC</span><span>LeetCode<small>Problem-solving profile</small></span><ArrowUpRight size={17} /></a><a href={profile.links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={19} /><span>LinkedIn<small>Work and education</small></span><ArrowUpRight size={17} /></a></div>
        </section>

        <section className="section activity-chapter"><ActivityCalendars /></section>
        <section className="contact-section" id="contact" aria-labelledby="contact-title">
          <div className="contact-inner">
            <p className="section-label">Contact</p>
            <h2 id="contact-title">Contact Me</h2>
            <p>Have a project in mind? Get in touch.</p>
            <div className="contact-actions"><a className="button button-light" href={`mailto:${profile.email}`}><Mail size={17} /> {profile.email}</a><a className="button button-outline-light" href={`tel:${profile.phone.replaceAll(' ', '')}`}><Phone size={17} /> {profile.phone}</a></div>
          </div>
        </section>
      </main>

      <footer className="site-footer"><a className="wordmark" href="#top" aria-label="Pruthviraj Gavhane home"><BrandMark /></a><p>AI & Software Engineer · Pune, India</p><div><a href={profile.links.github} target="_blank" rel="noreferrer"><Github size={14} /> GitHub</a><a href={profile.links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={14} /> LinkedIn</a><a href={profile.links.medium} target="_blank" rel="noreferrer"><MediumIcon width={14} height={14} /> Medium</a></div></footer>
    </div>
  );
}

function ProjectFeature({ project, open, onToggle }: { project: (typeof projects)[number]; open: boolean; onToggle: () => void }) {
  const root = useRef<HTMLElement>(null), control = useRef<HTMLButtonElement>(null);
  const stop = useRef<(() => void) | null>(null), savedScroll = useRef(0), busy = useRef(false);
  useEffect(() => () => { stop.current?.(); }, []);
  const toggle = async () => {
    if (busy.current || !root.current) return;
    busy.current = true;
    try {
      const module = await import('../animations/caseStudy').catch(() => null);
      if (!root.current) return;
      if (!module) { flushSync(onToggle); if (open) control.current?.focus({ preventScroll: true }); return; }
      const { transitionCaseStudy } = module;
      stop.current?.();
      if (!open) savedScroll.current = window.scrollY;
      stop.current = transitionCaseStudy(root.current, () => flushSync(onToggle), open, savedScroll.current);
      if (open) control.current?.focus({ preventScroll: true });
    } finally { busy.current = false; }
  };
  return (
    <article ref={root} id={`exhibit-${project.id}`} className={`project-feature project-${project.id}${open ? ' project-expanded' : ''}`} data-project-feature onKeyDown={e => { if (open && e.key === 'Escape') { e.preventDefault(); void toggle(); } }}>
      <div className="project-visual">
        <div className="project-visual-top"><span>{project.number}</span><span>{project.status}</span></div>
        <WorkflowExhibit project={project} expanded={open} />
        <div className="project-visual-bottom"><span>{project.type}</span><a href={project.repo} target="_blank" rel="noreferrer">View source ↗</a></div>
      </div>
      <div className="project-copy">
        <p className="project-index">{project.number} / {project.type}</p>
        <h3>{project.name}</h3>
        <p className="project-summary">{project.summary}</p>
        <div className="project-proof" aria-label={`${project.name} evidence at a glance`}>
          <span className="mono-label">Evidence at a glance</span>
          <strong>{project.metrics?.[0]?.value ?? 'Implementation'}</strong>
          <span>{project.metrics?.[0]?.note ?? project.status.replace(' · ', ' — ')}</span>
        </div>
        <div className="project-stack">{project.stack.map((item) => <span key={item}>{marks[item]&&<img src={markSrc(marks[item])} width="20" height="20" loading="lazy" alt=""/>}{item}</span>)}</div>
        {project.stackUsage && <div className="project-stack-usage" aria-label="How the technologies are used">{project.stackUsage.map((item) => <p key={item.label}><strong>{item.label}</strong><span>{item.detail}</span></p>)}</div>}
        <button ref={control} type="button" className="project-toggle" onClick={() => void toggle()} aria-expanded={open} aria-controls={`${project.id}-details`}><span>{open ? 'Close case study' : 'Read case study'}</span>{open ? <Minus size={18} /> : <Plus size={18} />}</button>
        <div id={`${project.id}-details`} className={open ? 'case-study is-open' : 'case-study'} hidden={!open} role="region" aria-label={`${project.name} case study`}>
          <div><span className="mono-label">The problem</span><p>{project.problem}</p></div>
          <div><span className="mono-label">My contribution</span><p>{project.contribution}</p></div>
          <div><span className="mono-label">Engineering approach</span><p>{project.approach}</p></div>
          <div><span className="mono-label">Trade-off</span><p>{project.tradeoff}</p></div>
          {project.metrics && <div className="project-metrics">{project.metrics.map((metric) => <div key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span><small>{metric.note}</small></div>)}</div>}
          <a className="text-link" href={project.repo} target="_blank" rel="noreferrer">Inspect repository <Github size={15} /></a>
          <button type="button" className="case-study-close" onClick={() => void toggle()}>Close case study ↑</button>
        </div>
      </div>
    </article>
  );
}


