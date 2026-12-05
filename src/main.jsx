import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { aboutIntro, aboutStories, experienceIntro, experienceNotes, experienceStories, projects } from './content.jsx';
import { media } from './media.js';
import './style.css';
import './scroll-story.css';

const name = "Athaya Ra'uf Al - Albani";
const sections = [['top', 'Home'], ['work', 'Work'], ['about', 'About'], ['experience', 'Experience'], ['contact', 'Contact']];

function useScrollStory(progressRef) {
  const [active, setActive] = useState('top');
  useEffect(() => {
    const chapters = sections.map(([id]) => document.getElementById(id));
    let frame = 0;
    function paint() {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressRef.current.style.transform = `scaleX(${progress})`;
      const chapter = chapters.findLast((item) => item.getBoundingClientRect().top <= window.innerHeight * .42);
      setActive(progress >= .995 ? 'contact' : chapter?.id ?? 'top');
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    addEventListener('scroll', schedule, { passive: true });
    paint();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      removeEventListener('scroll', schedule);
    };
  }, [progressRef]);
  return active;
}

function Opening({ finished, onFinish }) {
  const [percentage, setPercentage] = useState(0);
  useEffect(() => {
    if (finished) return;
    const started = performance.now();
    const portrait = document.querySelector('.portrait-frame img');
    let ready = !portrait;
    let disposed = false;
    let frame;
    portrait?.decode().catch(() => {}).finally(() => { ready = true; });
    function tick(now) {
      const elapsed = now - started;
      if ((ready && elapsed >= 820) || elapsed >= 1550) {
        setPercentage(100);
        if (!disposed) onFinish();
        return;
      }
      setPercentage(Math.min(98, Math.floor(100 * (1 - Math.pow(1 - Math.min(1, elapsed / 820), 1.6)))));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => { disposed = true; cancelAnimationFrame(frame); };
  }, [finished, onFinish]);
  return <div className={`opening${finished ? ' opening-done' : ''}`} aria-hidden="true">
    <div className="opening-inner"><span>ATHAYA / PORTFOLIO</span><strong>{percentage}<small>%</small></strong><i style={{ '--loaded': percentage / 100 }} /></div>
  </div>;
}

function Header({ active }) {
  return (
    <header className="header">
      <div className="shell nav">
        <a className="brand" href="#top" aria-label={`${name} home`} aria-current={active === 'top' ? 'location' : undefined}>
          <span className="mark" aria-hidden="true">AA</span><span>Athaya<br />Al - Albani</span>
        </a>
        <nav aria-label="Main navigation">
          {sections.slice(1, -1).map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>{label}</a>
          ))}
        </nav>
        <a className="nav-contact" href="#contact" aria-current={active === 'contact' ? 'location' : undefined}>Contact <span aria-hidden="true">↗</span></a>
      </div>
    </header>
  );
}

function Home() {
  const portrait = useRef(null);
  function aimLight(event) {
    if (event.pointerType !== 'mouse' || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
    const target = portrait.current;
    const bounds = target.getBoundingClientRect();
    target.classList.add('is-lit');
    target.style.setProperty('--light-x', `${event.clientX - bounds.left}px`);
    target.style.setProperty('--light-y', `${event.clientY - bounds.top}px`);
    target.style.setProperty('--portrait-x', `${((event.clientX - bounds.left) / bounds.width - .5) * -13}px`);
    target.style.setProperty('--portrait-y', `${((event.clientY - bounds.top) / bounds.height - .5) * -13}px`);
  }
  function resetLight() {
    const target = portrait.current;
    target.classList.remove('is-lit');
    target.style.removeProperty('--portrait-x');
    target.style.removeProperty('--portrait-y');
  }
  return (
    <section id="top" className="hero" aria-labelledby="hero-title" onPointerMove={aimLight} onPointerLeave={resetLight}>
      <div className="shell hero-inner">
        <div className="hero-copy">
          <figure className="hero-portrait" ref={portrait}>
            <div className="portrait-frame"><img src={media('athaya-portrait.jpeg')} width="1066" height="1600" alt={`${name} in his Universitas Brawijaya blazer`} fetchPriority="high" /></div>
            <span className="portrait-light" aria-hidden="true" />
          </figure>
          <p className="eyebrow hero-label">Software development &amp; cybersecurity</p>
          <h1 id="hero-title"><span className="name-line">Athaya Ra'uf <em>Al - Albani</em></span></h1>
        </div>
        <div className="hero-rail">
          <p className="hero-description">Informatics Engineering student at Universitas Brawijaya.</p>
          <a className="hero-scroll" href="#work"><span aria-hidden="true">↓</span> View projects</a>
          <p className="hero-location">Malang, Indonesia</p>
        </div>
      </div>
    </section>
  );
}

function Work() {
  const [filter, setFilter] = useState('All');
  const visible = projects.filter((project) => filter === 'All' || filter.toLowerCase() === project.category);
  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <div className="shell">
        <div className="section-intro" data-reveal>
          <h2 id="work-title" className="page-heading">Selected <em>work.</em></h2>
          <div className="filters" aria-label="Filter projects">
            {['All', 'Web', 'Mobile', 'Game'].map((item) => (
              <button key={item} type="button" aria-pressed={item === filter} onClick={() => setFilter(item)}>{item}</button>
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{visible.length} {visible.length === 1 ? 'project' : 'projects'} shown</p>
        <div className="project-gallery">
          {visible.map((project) => (
            <article key={project.id} className="gallery-card">
              <figure className="gallery-image">
                <img src={media(project.image)} alt={project.alt} width="1250" height="703" loading="lazy" />
                <figcaption>Concept illustration</figcaption>
              </figure>
              <details name="portfolio-projects" className="project">
                <summary>
                  <span className="row-identity"><span className="project-type">{project.type}</span><span className="project-name">{project.title}</span></span>
                  <span className="toggle-glyph" aria-hidden="true" />
                </summary>
                <div className="project-body">{project.body}</div>
              </details>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function StoryTabs({ id, label, items, initial, vertical = false, children }) {
  const [selected, setSelected] = useState(() => Math.max(0, items.findIndex((item) => item.id === initial)));
  const tabs = useRef([]);

  function keydown(event) {
    const previous = vertical ? 'ArrowUp' : 'ArrowLeft';
    const next = vertical ? 'ArrowDown' : 'ArrowRight';
    const moves = { [previous]: (selected + items.length - 1) % items.length, [next]: (selected + 1) % items.length, Home: 0, End: items.length - 1 };
    if (!Object.hasOwn(moves, event.key)) return;
    event.preventDefault();
    setSelected(moves[event.key]);
    tabs.current[moves[event.key]]?.focus();
  }

  return children(
    <div className={`story-tabs ${id}-tabs`} role="tablist" aria-label={label} aria-orientation={vertical ? 'vertical' : 'horizontal'} onKeyDown={keydown}>
      {items.map((item, position) => (
        <button key={item.id} ref={(node) => { tabs.current[position] = node; }} id={`${id}-tab-${item.id}`} type="button" role="tab" aria-controls={`${id}-${item.id}`} aria-selected={position === selected} tabIndex={position === selected ? 0 : -1} onClick={() => setSelected(position)}>
          {vertical ? <><span className="experience-tab-name">{item.label}</span><span className="experience-tab-date">{item.date}</span></> : item.label}
        </button>
      ))}
    </div>,
    <div className={`${id}-story-panels`}>
      {items.map((item, position) => (
        <article key={item.id} className={`${id}-story story-panel`} hidden={position !== selected} id={`${id}-${item.id}`} role="tabpanel" aria-labelledby={`${id}-tab-${item.id}`} tabIndex={0}>
          {position === selected ? item.content : null}
        </article>
      ))}
    </div>
  );
}

function About() {
  return (
    <section id="about" className="about section" aria-labelledby="about-title">
      <div className="shell about-layout" data-reveal>
        {aboutIntro}
        <div className="about-stories"><StoryTabs id="about" label="Explore how I work" items={aboutStories}>{(tabs, panels) => <>{tabs}{panels}</>}</StoryTabs></div>
      </div>
    </section>
  );
}

function Experience({ detail }) {
  return (
    <section id="experience" className="experience section" aria-labelledby="experience-title">
      <div className="shell" data-reveal>
        {experienceIntro}
        <div className="experience-stage"><StoryTabs key={detail} id="experience" label="Explore my experience" items={experienceStories} initial={detail} vertical>{(tabs, panels) => <>{tabs}{panels}</>}</StoryTabs></div>
        {experienceNotes}
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="contact section" aria-labelledby="contact-title">
      <div className="shell contact-inner" data-reveal>
        <div><h2 className="page-heading" id="contact-title">Let’s <em>talk.</em></h2><p>For internship opportunities, project collaborations, or a conversation about web development and cybersecurity.</p></div>
        <div className="contact-links"><a className="button primary" href="mailto:athayaalbani16@gmail.com">Email me</a><a className="button outline" href="https://www.linkedin.com/in/athayaalbani/">LinkedIn</a><a className="button outline" href="https://github.com/athayaalbani-lang">GitHub</a></div>
      </div>
    </section>
  );
}

function App() {
  const mainRef = useRef(null);
  const progress = useRef(null);
  const active = useScrollStory(progress);
  const [opened, setOpened] = useState(() => Boolean(location.hash) || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [detail, setDetail] = useState(() => location.hash.startsWith('#experience/') ? location.hash.split('/')[1] : undefined);
  const finishOpening = React.useCallback(() => setOpened(true), []);

  useEffect(() => {
    function followHash() {
      const hash = location.hash;
      if (hash.startsWith('#experience/')) {
        setDetail(hash.split('/')[1]);
        document.getElementById('experience').scrollIntoView();
      } else if (hash) {
        document.getElementById(hash.slice(1))?.scrollIntoView();
      }
    }
    followHash();
    addEventListener('hashchange', followHash);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('entered');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    mainRef.current.querySelectorAll('[data-reveal]').forEach((item) => observer.observe(item));
    return () => { removeEventListener('hashchange', followHash); observer.disconnect(); };
  }, []);
  return (
    <div className={`site-layout${opened ? ' site-open' : ''}`}>
      <Opening finished={opened} onFinish={finishOpening} />
      <a className="skip" href="#main" onClick={(event) => { event.preventDefault(); mainRef.current?.focus(); }}>Skip to content</a>
      <div className="scroll-progress" ref={progress} aria-hidden="true" />
      <Header active={active} />
      <main id="main" ref={mainRef} tabIndex={-1}>
        <Home />
        <Work />
        <About />
        <Experience detail={detail} />
        <Contact />
      </main>
      <footer className="shell footer"><span>© 2026 {name}</span><button type="button" onClick={() => window.scrollTo({ top: 0 })}>Back to top</button></footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
