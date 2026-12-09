import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { experienceNotes, experienceStories, projects } from './content.jsx';
import { ProfileTerminal } from './AboutEffects.jsx';
import { media, siteLink } from './media.js';
import { sections, SiteHeader } from './SiteHeader.jsx';
import { HallOfFame } from './HallOfFame.jsx';
import { ScrollFragments } from './ScrollFragments.jsx';
import { PhotoSlides } from './PhotoSlides.jsx';
import { GameplayPreview } from './GameplayPreview.jsx';
import { AboutLanyard } from './AboutLanyard.jsx';
import { LandingHero } from './LandingHero.jsx';
import { PageOpening } from './PageOpening.jsx';
import { ExperienceScene } from './ExperienceScene.jsx';
import './style.css';
import './scroll-story.css';
import './lanyard-gallery.css';
import './about-pages.css';

const name = "Athaya Ra'uf Al - Albani";
const pages = { work: Work, experience: ExperienceScene, 'hall-of-fame': HallOfFame };
const page = document.body.dataset.portfolioPage;
const Page = pages[page];

function useScrollStory(progressRef) {
  const [active, setActive] = useState('top');
  useEffect(() => {
    const chapters = sections.map(([id]) => document.getElementById(id)).filter(Boolean);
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
    let frame;
    function tick(now) {
      const elapsed = now - started;
      if (elapsed >= 640) {
        setPercentage(100);
        onFinish();
        return;
      }
      setPercentage(Math.min(98, Math.floor(100 * (1 - Math.pow(1 - Math.min(1, elapsed / 640), 1.6)))));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [finished, onFinish]);
  return <div className={`opening${finished ? ' opening-done' : ''}`} aria-hidden="true">
    <span className="opening-curtain" aria-hidden="true" />
    <span className="opening-curtain" aria-hidden="true" />
    <div className="opening-inner"><span>ATHAYA / PORTFOLIO</span><strong>{percentage}<small>%</small></strong><i style={{ '--loaded': percentage / 100 }} /></div>
  </div>;
}

function Work({ heading: Heading = 'h2' }) {
  const [filter, setFilter] = useState('All');
  const visible = projects.filter((project) => filter === 'All' || filter.toLowerCase() === project.category);
  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <div className="shell">
        <div className="section-intro" data-scroll-fragment>
          <Heading id="work-title" className="page-heading">Selected <em>work.</em></Heading>
          <div className="filters" aria-label="Filter projects">
            {['All', 'Web', 'Mobile', 'Game'].map((item) => (
              <button key={item} type="button" aria-pressed={item === filter} onClick={() => setFilter(item)}>{item}</button>
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{visible.length} {visible.length === 1 ? 'project' : 'projects'} shown</p>
        <div className="project-gallery">
          {visible.map((project) => (
            <article key={project.id} className="gallery-card" data-scroll-fragment="card">
              <figure className="gallery-image" data-screenshot={project.video ? '' : undefined}>
                <img src={media(project.image)} alt={project.alt} width="1250" height="703" loading="lazy" />
                <figcaption>{project.caption ?? 'Concept illustration'}</figcaption>
              </figure>
              <details name="portfolio-projects" className="project" onToggle={project.video ? (event) => {
                const details = event.currentTarget;
                if (!details.open) details.querySelector('video')?.pause();
              } : undefined}>
                <summary>
                  <span className="row-identity"><span className="project-type">{project.type}</span><span className="project-name">{project.title}</span></span>
                  <span className="toggle-glyph" aria-hidden="true" />
                </summary>
                <div className="project-body">
                  {project.body}
                  {project.video && <GameplayPreview title={project.title} image={project.image} video={project.video} />}
                </div>
              </details>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="profile-site home-about" aria-labelledby="about-title">
      <div className="profile-shell profile-hero" data-scroll-fragment>
        <div className="profile-intro">
          <p className="profile-label">About / Malang, Indonesia</p>
          <h2 id="about-title">Athaya Ra'uf <em>Al - Albani</em></h2>
          <p className="profile-role">Informatics Engineering student</p>
          <p className="profile-description">I study at Universitas Brawijaya and build web apps, interactive software, and cybersecurity learning tools.</p>
          <a className="profile-jump" href={siteLink('about/')}><span aria-hidden="true">↗</span> Explore my About page</a>
          <ProfileTerminal />
        </div>
        <AboutLanyard />
      </div>
    </section>
  );
}

function Experience({ heading: Heading = 'h2' }) {
  return (
    <section id="experience" className="experience section" aria-labelledby="experience-title">
      <div className="shell">
        <header className="experience-intro" data-scroll-fragment>
          <div><p className="eyebrow">Experience</p><Heading className="page-heading" id="experience-title">Beyond the <em>code.</em></Heading></div>
          <p>Teaching PHP, leading community outreach, and working with student teams at Brawijaya.</p>
        </header>
        <div className="experience-gallery">
          {experienceStories.map((item) => (
            <article key={item.id} id={`experience/${item.id}`} className="experience-story" data-scroll-fragment="card">
              {item.photos.length > 0
                ? <PhotoSlides photos={item.photos} label="Rainusa teaching photos" />
                : <div className={`experience-photo experience-photo--${item.id}`} aria-hidden="true" />}
              <div className="experience-caption">
                <p className="experience-meta">{item.context}</p>
                <p className="experience-date">{item.date}</p>
              </div>
              <div className="experience-copy">{item.content}</div>
            </article>
          ))}
        </div>
        {experienceNotes}
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="contact section" aria-labelledby="contact-title">
      <div className="shell contact-inner" data-scroll-fragment>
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
  const [opened, setOpened] = useState(() => (!Page && Boolean(location.hash)) || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const finishOpening = React.useCallback(() => setOpened(true), []);

  useEffect(() => {
    function followHash() {
      if (page === 'experience' && location.hash.startsWith('#experience/')) return;
      const hash = location.hash;
      if (!hash) return;
      const target = document.getElementById(hash.slice(1));
      (target ?? (hash.startsWith('#experience/') ? document.getElementById('experience') : null))?.scrollIntoView();
    }
    followHash();
    addEventListener('hashchange', followHash);
    return () => removeEventListener('hashchange', followHash);
  }, []);
  return (
    <div className={`site-layout${opened ? ' site-open' : ''}`}>
      <ScrollFragments alternateSound={page === 'experience'} />
      {Page ? (!opened && <PageOpening page={page} onFinish={finishOpening} />) : <Opening finished={opened} onFinish={finishOpening} />}
      <a className="skip" href="#main" onClick={(event) => { event.preventDefault(); mainRef.current?.focus(); }}>Skip to content</a>
      <div className="scroll-progress" ref={progress} aria-hidden="true" />
      <SiteHeader active={Page ? page : active} standalone={Boolean(Page)} />
      <main id="main" ref={mainRef} tabIndex={-1} inert={Boolean(Page) && !opened}>
        {Page ? <Page heading="h1" ready={opened} /> : (
          <>
            <LandingHero name={name} />
            <Work />
            <About />
            <Experience />
            <HallOfFame />
            <Contact />
          </>
        )}
      </main>
      <footer className="shell footer" data-scroll-fragment><span>© 2026 {name}</span><button type="button" onClick={() => window.scrollTo({ top: 0 })}>Back to top</button></footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
