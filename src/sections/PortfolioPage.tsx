import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ArrowUpRight, ExternalLink, Github, Linkedin, Mail, Menu, Minus, Phone, Plus, X } from 'lucide-react';
import { ArchitectureDemo } from '../components/ArchitectureDemo';
import { EngineeringMap } from '../components/EngineeringMap';
import { GeometricSignal } from '../components/GeometricSignal';
import { ThemeToggle } from '../components/ThemeToggle';
import { IntentSequence } from '../components/IntentSequence';
import { achievements, articles, education, labProjects, profile, projects, toolkit } from '../content/portfolio';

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
  const [labFilter, setLabFilter] = useState('All');
  const [labQuery, setLabQuery] = useState('');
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
      gsap.to('.reading-progress span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.25 } });
      gsap.fromTo('.reveal', { yPercent: 9, opacity: 0.75 }, { yPercent: 0, opacity: 1, duration: 0.68, stagger: 0.055, ease: 'power3.out', clearProps: 'transform,opacity' });
      const hero = root.current?.querySelector<HTMLElement>('.hero');
      if (hero) {
        const scene = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.45 } });
        scene.to('.hero-title', { yPercent: -18 }, 0)
          .to('.signal-stage', { yPercent: -13, scale: 0.87, rotate: -7 }, 0)
          .to('.hero-footnote', { yPercent: -25, opacity: 0.3 }, 0.2);
      }
      gsap.utils.toArray<HTMLElement>('[data-project-feature]').forEach((feature, index) => {
        const visual = feature.querySelector<HTMLElement>('.project-visual');
        const copy = feature.querySelector<HTMLElement>('.project-copy');
        const art = feature.querySelector<SVGElement>('.project-visual-art svg');
        const scene = gsap.timeline({ scrollTrigger: { trigger: feature, start: 'top 92%', end: 'bottom 18%', scrub: 0.55 } });
        if (visual) scene.fromTo(visual, { yPercent: 7, scale: 0.92, clipPath: 'inset(8% 2% 8% 2%)' }, { yPercent: -5, scale: 1, clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' }, 0);
        if (art) scene.fromTo(art, { yPercent: 9, rotate: index % 2 ? 5 : -5 }, { yPercent: -5, rotate: 0, ease: 'none' }, 0);
        if (copy) scene.fromTo(copy, { yPercent: 5, opacity: 0.68 }, { yPercent: 0, opacity: 1, ease: 'none' }, 0.1);
      });
      const timeline = root.current?.querySelector<HTMLElement>('.education-timeline');
      if (timeline) gsap.fromTo(timeline, { '--timeline-progress': '0%' }, { '--timeline-progress': '100%', ease: 'none', scrollTrigger: { trigger: timeline, start: 'top 76%', end: 'bottom 50%', scrub: 0.3 } });
      gsap.utils.toArray<HTMLElement>('.achievement-row').forEach((row) => {
        gsap.fromTo(row, { xPercent: 5, opacity: 0.55 }, { xPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: row, start: 'top 92%', end: 'top 48%', scrub: 0.4 } });
      });
      const divider = root.current?.querySelector<HTMLElement>('.liquid-divider svg');
      if (divider) gsap.fromTo(divider, { scaleY: 0.45, transformOrigin: 'bottom center' }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: divider, start: 'top bottom', end: 'bottom 55%', scrub: true } });
      const contact = root.current?.querySelector<HTMLElement>('.contact-inner');
      if (contact) gsap.fromTo(contact, { yPercent: 9, opacity: 0.65 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: contact, start: 'top 95%', end: 'top 40%', scrub: 0.4 } });
    });
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 681px)', () => {
      const header = root.current?.querySelector<HTMLElement>('.site-header');
      if (header) ScrollTrigger.create({ trigger: '.hero', start: 'top -100px', end: 'max', onToggle: (self) => setCompactNav(self.isActive) });
    });
    return () => mm.revert();
  }, { scope: root });

  const filters = ['All', 'AI & machine learning', 'Full-stack & backend', 'Mobile applications', 'Developer tools', 'Automation', 'Experiments'];
  const visibleLabProjects = labProjects.filter((project) => {
    const matchesFilter = labFilter === 'All' || project.categories.includes(labFilter);
    const matchesQuery = `${project.name} ${project.type} ${project.note}`.toLowerCase().includes(labQuery.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  const scrollTo = (href: string) => {
    setMenuOpen(false);
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    document.querySelector(href)?.scrollIntoView({ behavior, block: 'start' });
  };

  return (
    <div className="site-shell" ref={root}>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className={compactNav ? 'site-header is-compact' : 'site-header'}>
        <a className="wordmark" href="#top" aria-label="Pruthviraj Gavhane home">Pruthviraj <span>Gavhane</span></a>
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
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-role reveal">{profile.role}</p>
            <h1 id="hero-title" className="hero-name reveal">{profile.name}</h1>
            <p className="hero-title reveal" aria-hidden="true"><span>Engineering</span><em>with intent.</em></p>
            <p className="hero-typewriter" aria-label="Ideas become systems."><span aria-hidden="true">Ideas become systems.</span></p>
            <p className="hero-intro reveal">{profile.statement}</p>
            <div className="hero-actions reveal">
              <a className="button button-primary" href="#work" onClick={(event) => { event.preventDefault(); scrollTo('#work'); }}>Explore my work <ArrowDownRight size={17} /></a>
              <a className="button button-quiet" href={profile.links.resume}>View resume <ArrowUpRight size={16} /></a>
            </div>
            <div className="hero-links reveal" aria-label="Professional profiles">
              <a href={profile.links.github} target="_blank" rel="noreferrer"><Github size={16} /> GitHub</a>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16} /> LinkedIn</a>
              <a href={profile.links.medium} target="_blank" rel="noreferrer">Medium</a>
            </div>
          </div>
          <GeometricSignal />
          <div className="hero-footnote reveal"><span>Based in Pune, India</span><span>Building useful systems, one considered decision at a time.</span></div>
        </section>

        <IntentSequence />
        <section className="section work-section" id="work" aria-labelledby="work-title">
          <div className="section-heading" data-scroll-reveal>
            <div><p className="section-label">Selected engineering work</p><h2 id="work-title">Systems built to be useful.</h2></div>
            <p className="section-lede">Four projects that show how I move from a real problem to a working system — with the trade-offs left visible.</p>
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
            <div><p className="section-label">Architecture playground</p><h2 id="systems-title">See the thinking move.</h2></div>
            <p className="section-lede">A small, local illustration of how each system changes an input into a useful outcome.</p>
          </div>
          <ArchitectureDemo projects={projects} />
        </section>

        <section className="section toolkit-section" id="toolkit" aria-labelledby="toolkit-title">
          <div className="section-heading" data-scroll-reveal>
            <div><p className="section-label">Engineering toolkit</p><h2 id="toolkit-title">Tools are relationships, not badges.</h2></div>
            <p className="section-lede">Choose a layer to see the technologies and real projects it connects to.</p>
          </div>
          <EngineeringMap toolkit={toolkit} projects={projects} labProjects={labProjects} />
        </section>

        <section className="section recognition-section" id="recognition" aria-labelledby="recognition-title">
          <div className="recognition-intro" data-scroll-reveal>
            <p className="section-label">Achievements & recognition</p>
            <h2 id="recognition-title">The work has travelled beyond the repository.</h2>
            <p>Recognition is included as reported in my resume. Certificates and event imagery will be added only when the original assets are approved.</p>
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
          <div className="education-lead" data-scroll-reveal><p className="section-label">Educational journey</p><h2 id="education-title">A foundation in computing and intelligent systems.</h2></div>
          <div className="education-timeline">
            {education.map((item) => <article className="education-item" key={item.period} data-scroll-reveal><div className="education-dot" /><p className="mono-label">{item.period}</p><h3>{item.title}</h3><p>{item.institution}</p><strong>{item.result}</strong><span>{item.detail}</span></article>)}
          </div>
        </section>

        <section className="section lab-section" id="lab" aria-labelledby="lab-title">
          <div className="section-heading" data-scroll-reveal>
            <div><p className="section-label">Engineering lab</p><h2 id="lab-title">A working archive, not a graveyard.</h2></div>
            <p className="section-lede">Other meaningful work stays discoverable without asking every experiment to perform like a flagship.</p>
          </div>
          <div className="lab-controls" role="search">
            <label className="search-label" htmlFor="lab-search">Search the lab</label>
            <input id="lab-search" value={labQuery} onChange={(event) => setLabQuery(event.target.value)} placeholder="Try ‘offline’, ‘AI’ or ‘extension’" />
            <div className="filter-list" aria-label="Filter lab projects">
              {filters.map((filter) => <button key={filter} type="button" className={labFilter === filter ? 'filter-button is-active' : 'filter-button'} onClick={() => setLabFilter(filter)}>{filter}</button>)}
            </div>
          </div>
          <p className="lab-results" role="status" aria-live="polite">{visibleLabProjects.length} {visibleLabProjects.length === 1 ? 'project' : 'projects'} shown</p>
          <div className="lab-list" aria-live="polite">
            {visibleLabProjects.map((project, index) => <a className="lab-row" href={project.repo} target="_blank" rel="noreferrer" key={project.name}><span className="lab-index">{String(index + 1).padStart(2, '0')}</span><span><strong>{project.name}</strong><small>{project.type}</small></span><span className="lab-note">{project.note}</span><ExternalLink size={16} /></a>)}
            {visibleLabProjects.length === 0 && <p className="empty-state">No lab entry matches that filter yet.</p>}
          </div>
        </section>

        <section className="section journal-section" id="writing" aria-labelledby="writing-title">
          <div className="journal-lead" data-scroll-reveal><p className="section-label">Technical writing</p><h2 id="writing-title">Notes from the build.</h2><p>A small selection from my Medium profile — product notes, experiments and the lessons between them.</p><a className="text-link" href={profile.links.medium} target="_blank" rel="noreferrer">Visit the complete journal <ArrowUpRight size={16} /></a></div>
          <div className="article-list">
            {articles.map((article, index) => <a className="article-row" href={article.url} target="_blank" rel="noreferrer" key={article.title} data-scroll-reveal><span className="article-number">{String(index + 1).padStart(2, '0')}</span><span><small>{article.kind} · {article.date}</small><h3>{article.title}</h3><p>{article.note}</p></span><ArrowUpRight size={18} /></a>)}
          </div>
        </section>

        <section className="section profiles-section" id="about" aria-labelledby="profiles-title">
          <div className="profiles-copy" data-scroll-reveal><p className="section-label">About & problem-solving</p><h2 id="profiles-title">The quiet discipline behind the visible work.</h2><p>I’m interested in building intelligent software that earns its complexity by making something genuinely more useful. My resume reports 300+ DSA problems across LeetCode and GeeksforGeeks; the figure is a static snapshot, not a live API chart.</p></div>
          <div className="profile-links"><a href={profile.links.github} target="_blank" rel="noreferrer"><Github size={19} /><span>GitHub<small>Repositories, source and history</small></span><ArrowUpRight size={17} /></a><a href={profile.links.leetcode} target="_blank" rel="noreferrer"><span className="profile-mark">LC</span><span>LeetCode<small>Problem-solving profile</small></span><ArrowUpRight size={17} /></a><a href={profile.links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={19} /><span>LinkedIn<small>Professional profile</small></span><ArrowUpRight size={17} /></a></div>
        </section>

        <section className="contact-section" id="contact" aria-labelledby="contact-title">
          <div className="contact-inner">
            <p className="section-label">About & contact</p>
            <h2 id="contact-title">Have a useful problem in mind?</h2>
            <p>I’m interested in building intelligent software that earns its complexity by making something genuinely more useful.</p>
            <div className="contact-actions"><a className="button button-light" href={`mailto:${profile.email}`}><Mail size={17} /> {profile.email}</a><a className="button button-outline-light" href={`tel:${profile.phone.replaceAll(' ', '')}`}><Phone size={17} /> {profile.phone}</a></div>
          </div>
        </section>
      </main>

      <footer className="site-footer"><a className="wordmark" href="#top">Pruthviraj <span>Gavhane</span></a><p>AI & Software Engineer · Pune, India</p><div><a href={profile.links.github} target="_blank" rel="noreferrer">GitHub</a><a href={profile.links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={profile.links.medium} target="_blank" rel="noreferrer">Medium</a></div></footer>
    </div>
  );
}

function ProjectFeature({ project, open, onToggle }: { project: (typeof projects)[number]; open: boolean; onToggle: () => void }) {
  return (
    <article className={`project-feature project-${project.id}`} data-project-feature>
      <div className="project-visual">
        <div className="project-visual-top"><span>{project.number}</span><span>{project.status}</span></div>
        <div className="project-visual-art" aria-hidden="true"><ProjectDiagram id={project.id} /></div>
        <div className="project-visual-bottom"><span>{project.type}</span><span>Architecture illustration</span></div>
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
        <div className="project-stack">{project.stack.map((item) => <span key={item}>{item}</span>)}</div>
        <button type="button" className="project-toggle" onClick={onToggle} aria-expanded={open} aria-controls={`${project.id}-details`}><span>{open ? 'Close case study' : 'Read case study'}</span>{open ? <Minus size={18} /> : <Plus size={18} />}</button>
        <div id={`${project.id}-details`} className={open ? 'case-study is-open' : 'case-study'} hidden={!open}>
          <div><span className="mono-label">The problem</span><p>{project.problem}</p></div>
          <div><span className="mono-label">My contribution</span><p>{project.contribution}</p></div>
          <div><span className="mono-label">Engineering approach</span><p>{project.approach}</p></div>
          <div><span className="mono-label">Trade-off</span><p>{project.tradeoff}</p></div>
          {project.metrics && <div className="project-metrics">{project.metrics.map((metric) => <div key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span><small>{metric.note}</small></div>)}</div>}
          <a className="text-link" href={project.repo} target="_blank" rel="noreferrer">Inspect repository <Github size={15} /></a>
        </div>
      </div>
    </article>
  );
}

function ProjectDiagram({ id }: { id: string }) {
  if (id === 'blucare') return <svg viewBox="0 0 380 250"><path d="M28 125H352M190 25v200" /><circle cx="190" cy="125" r="42" /><circle cx="28" cy="125" r="8" /><circle cx="352" cy="125" r="8" /><circle cx="190" cy="25" r="8" /><circle cx="190" cy="225" r="8" /><text x="190" y="130">RAG</text></svg>;
  if (id === 'signvision') return <svg viewBox="0 0 380 250"><path d="M30 172C92 40 130 40 190 125s98 84 160-48" /><path d="M30 78c58 76 100 76 160 0s101-75 160 0" /><circle cx="190" cy="125" r="16" /><text x="190" y="130">ISL</text></svg>;
  if (id === 'bookmymark') return <svg viewBox="0 0 380 250"><rect x="30" y="72" width="72" height="110" rx="3" /><rect x="154" y="72" width="72" height="110" rx="3" /><rect x="278" y="72" width="72" height="110" rx="3" /><path d="M102 127h52M226 127h52" /><circle cx="127" cy="127" r="5" /><circle cx="251" cy="127" r="5" /><text x="190" y="218">save / enrich / sync</text></svg>;
  return <svg viewBox="0 0 380 250"><path d="M26 125h326" /><rect x="36" y="92" width="70" height="66" rx="3" /><rect x="155" y="92" width="70" height="66" rx="3" /><rect x="274" y="92" width="70" height="66" rx="3" /><path d="M106 125h49M225 125h49" /><circle cx="125" cy="125" r="6" /><circle cx="244" cy="125" r="6" /><text x="190" y="203">local / queue / sync</text></svg>;
}
