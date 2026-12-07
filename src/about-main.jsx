import React, { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { media, siteLink } from './media.js';
import { AboutBoot, ProfilePortrait, ProfileTerminal } from './AboutEffects.jsx';
import './style.css';
import './about-pages.css';

const name = "Athaya Ra'uf Al - Albani";
const stories = {
  build: {
    label: 'Build',
    subject: 'Interactive software',
    title: 'Software people can try.',
    intro: 'I build projects around what people can do with them, from running a virtual warung to learning how to spot phishing.',
    image: 'warva.webp',
    alt: 'Concept illustration of a Javanese warung from WARVA',
    caption: 'WARVA · Concept illustration',
    entries: [
      ['WARVA', 'I implemented staff hiring, customer vehicles, parking revenue, and dynamic weather and lighting for a 3D warung simulation.'],
      ['ALETHIA', 'Our team built a bilingual web platform for practicing phishing recognition. I also contributed to the Android app.'],
      ['SiTandur', 'I built a PHP marketplace where farm managers can post short-term jobs and workers can find available slots.'],
    ],
    links: [['Explore selected projects', '#work'], ['Visit WARVA on GitHub', 'https://github.com/Khelvinad/warva']],
  },
  teach: {
    label: 'Teach',
    subject: 'PHP web programming',
    title: 'Learn by doing.',
    intro: 'At PT Rainusa, I taught PHP web programming remotely and mentored learners as they worked through the material.',
    image: 'certificates/rainusa-php-trainer.jpeg',
    alt: 'Rainusa certificate for Athaya as a PHP web programming trainer',
    caption: 'Rainusa Training Center & Certification · September 2026',
    entries: [
      ['The role', 'PHP Web Programming Instructor at PT Rainusa, from August to September 2026.'],
      ['What teaching taught me', 'Explaining code to learners gave me practice breaking a technical idea into steps someone else can follow.'],
    ],
    links: [['See the Rainusa experience', '#experience/rainusa'], ['Browse certificates', '#hall-of-fame']],
  },
  lead: {
    label: 'Lead',
    subject: 'Team and community work',
    title: 'Working with people.',
    intro: 'I’ve led a hackathon team and coordinated a university outreach team. Both roles involved keeping people aligned while the work was underway.',
    image: 'alethia.webp',
    alt: 'Concept illustration of the ALETHIA phishing-awareness project',
    caption: 'ALETHIA · Concept illustration',
    entries: [
      ['HackNusa', 'I led Team PTIhhhh in building ALETHIA. The team placed in the Top 30 at HackNusa 2026.'],
      ['Doko outreach', 'I led a student team for Mahasiswa Membangun Desa and coordinated with faculty advisors and village stakeholders.'],
    ],
    links: [['See the Doko experience', '#experience/doko'], ['See the HackNusa certificate', '#hall-of-fame']],
  },
};

function ProfileNavigation({ current }) {
  return (
    <nav className="profile-nav" aria-label="Profile pages">
      <a href={siteLink('about/')} aria-current={current === 'about' ? 'page' : undefined}>About</a>
      {Object.entries(stories).map(([id, story]) => (
        <a key={id} href={siteLink(`about/${id}/`)} aria-current={current === id ? 'page' : undefined}>{story.label}</a>
      ))}
    </nav>
  );
}

function ProfileHeader({ current }) {
  return (
    <header className="profile-header">
      <div className="profile-shell">
        <a className="profile-home" href={siteLink()} aria-label="Portfolio home">
          <img src={media('pixel-head.png')} alt="" width="34" height="34" />
          <span>Athaya <span>Al - Albani</span></span>
        </a>
        <ProfileNavigation current={current} />
        <a className="profile-contact" href={siteLink('#contact')}>Contact <span aria-hidden="true">↗</span></a>
      </div>
    </header>
  );
}

function StoryDirectory({ current }) {
  return (
    <nav className="profile-directory" aria-label="Explore how I work">
      {Object.entries(stories).filter(([id]) => id !== current).map(([id, story]) => (
        <a key={id} href={siteLink(`about/${id}/`)}>
          <span><strong>{story.label}</strong><small>{story.subject}</small></span>
          <span className="profile-arrow" aria-hidden="true">↗</span>
        </a>
      ))}
    </nav>
  );
}

function AboutPage() {
  return (
    <>
      <section className="profile-hero profile-shell" aria-labelledby="profile-title">
        <div className="profile-intro">
          <p className="profile-label">About / Malang, Indonesia</p>
          <h1 id="profile-title">Athaya Ra'uf <em>Al - Albani</em></h1>
          <p className="profile-role">Informatics Engineering student</p>
          <p className="profile-description">I study at Universitas Brawijaya and build web apps, interactive software, and cybersecurity learning tools. I’m interested in internships in software development and cybersecurity.</p>
          <a className="profile-jump" href="#how-i-work"><span aria-hidden="true">↓</span> How I work</a>
          <ProfileTerminal />
        </div>
        <ProfilePortrait priority />
      </section>
      <section id="how-i-work" className="profile-details profile-shell" aria-labelledby="work-style-title">
        <div className="profile-section-heading"><h2 id="work-style-title">How I <em>work.</em></h2></div>
        <StoryDirectory />
        <div className="profile-skills">
          <h3 className="profile-label">Skills</h3>
          <p>PHP · C++ · Java · HTML &amp; CSS · Git &amp; GitHub · Web development · Team leadership</p>
        </div>
      </section>
    </>
  );
}

function StoryPage({ current, story }) {
  return (
    <>
      <section className="profile-story-hero profile-shell" aria-labelledby="story-title">
        <div className="profile-intro">
          <a className="profile-label profile-back" href={siteLink('about/')}>← About</a>
          <p className="profile-label profile-topic">{story.label} / {story.subject}</p>
          <h1 id="story-title">{story.title}</h1>
          <p className="profile-description">{story.intro}</p>
        </div>
        <figure className={`profile-story-image profile-story-image--${current}`}>
          <img src={media(story.image)} alt={story.alt} fetchPriority="high" />
          <figcaption>{story.caption}</figcaption>
        </figure>
      </section>
      <section className="profile-details profile-shell" aria-labelledby="story-details-title">
        <div className="profile-section-heading"><h2 id="story-details-title">{current === 'build' ? 'Selected projects.' : current === 'teach' ? 'At Rainusa.' : 'Teams I led.'}</h2></div>
        <dl className="profile-entries">
          {story.entries.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
        </dl>
        <div className="profile-story-links">
          {story.links.map(([label, href]) => <a key={href} href={href.startsWith('#') ? siteLink(href) : href}>{label} <span aria-hidden="true">↗</span></a>)}
        </div>
      </section>
      <div className="profile-shell profile-related"><StoryDirectory current={current} /></div>
    </>
  );
}

const current = document.body.dataset.aboutPage;
const story = stories[current];

function ProfileApp() {
  const [loading, setLoading] = useState(() => current === 'about' && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const finishLoading = useCallback(() => setLoading(false), []);

  useEffect(() => {
    if (!loading && current === 'about' && location.hash === '#how-i-work') {
      document.getElementById('how-i-work')?.scrollIntoView();
    }
  }, [loading]);

  if (loading) return <AboutBoot onFinish={finishLoading} />;
  return (
  <div className="profile-site">
    <a className="skip" href="#profile-main">Skip to content</a>
    <ProfileHeader current={current} />
    <main id="profile-main">
      {story ? <StoryPage current={current} story={story} /> : <AboutPage />}
    </main>
    <footer className="profile-shell profile-footer">
      <a href={siteLink()}>← Back to portfolio</a>
      <span>{name}</span>
    </footer>
  </div>
  );
}

createRoot(document.getElementById('root')).render(<ProfileApp />);
