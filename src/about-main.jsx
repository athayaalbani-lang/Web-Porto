import React, { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { media, siteLink } from './media.js';
import { SiteHeader } from './SiteHeader.jsx';
import { AboutBoot, ProfileTerminal } from './AboutEffects.jsx';
import { ScrollFragments } from './ScrollFragments.jsx';
import { PhotoSlides, teachingPhotos } from './PhotoSlides.jsx';
import { AboutLanyard } from './AboutLanyard.jsx';
import { warvaMedia } from './warva-media.js';
import { GameplayPreview } from './GameplayPreview.jsx';
import './style.css';
import './about-pages.css';

const name = "Athaya Ra'uf Al - Albani";
const stories = {
  build: {
    label: 'Build',
    subject: 'Interactive software',
    title: 'Software people can try.',
    intro: 'I build projects around what people can do with them, from running a virtual warung to learning how to spot phishing.',
    image: warvaMedia.image,
    alt: warvaMedia.alt,
    caption: 'WARVA · In-game screenshot',
    entries: [
      ['Identity Detection Lab', 'I built a Python lab that correlates sign-ins, ranks suspicious activity with supporting evidence, and evaluates alert thresholds on synthetic logs.'],
      ['WARVA', 'I implemented staff hiring, customer vehicles, parking revenue, and dynamic weather and lighting for a 3D warung simulation.'],
      ['ALETHIA', 'Our team built a bilingual web platform for practicing phishing recognition. I also contributed to the Android app.'],
      ['SiTandur', 'I built a PHP marketplace where farm managers can post short-term jobs and workers can find available slots.'],
    ],
    links: [['View Identity Detection Lab', 'work/#project-identity-detection-lab'], ['Explore selected projects', 'work/'], ['Visit WARVA on GitHub', 'https://github.com/Khelvinad/warva']],
  },
  teach: {
    label: 'Teach',
    subject: 'PHP web programming',
    title: 'Learn by doing.',
    intro: 'At PT Rainusa, I taught PHP web programming remotely and mentored learners as they worked through the material.',
    photos: teachingPhotos,
    entries: [
      ['The role', 'PHP Web Programming Instructor at PT Rainusa, from August to September 2026.'],
      ['What teaching taught me', 'Explaining code to learners gave me practice breaking a technical idea into steps someone else can follow.'],
    ],
    links: [['See the Rainusa experience', 'experience/#experience/rainusa'], ['Browse certificates', 'hall-of-fame/']],
  },
  lead: {
    label: 'Lead',
    subject: 'Team and community work',
    title: 'Working with people.',
    intro: 'I led Team PTIhhhh at HackNusa 2026, bringing the team together to build and present ALETHIA.',
    image: 'experience/hacknusa-team.jpeg',
    alt: 'Athaya and his teammates at the HackNusa national hackathon',
    caption: 'Team PTIhhhh · HackNusa 2026',
    entries: [
      ['HackNusa', 'I led Team PTIhhhh in building ALETHIA. The team placed in the Top 30 at HackNusa 2026.'],
    ],
    links: [['See the HackNusa experience', 'experience/#experience/hacknusa'], ['See the HackNusa certificate', 'hall-of-fame/']],
  },
};

function ProfileNavigation({ current }) {
  return (
    <nav className="profile-subnav profile-shell" aria-label="Profile pages">
      <a href={siteLink('about/')} aria-current={current === 'about' ? 'page' : undefined}>About</a>
      {Object.entries(stories).map(([id, story]) => (
        <a key={id} href={siteLink(`about/${id}/`)} aria-current={current === id ? 'page' : undefined}>{story.label}</a>
      ))}
    </nav>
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
      <section className="profile-hero profile-shell" data-scroll-fragment aria-labelledby="profile-title">
        <div className="profile-intro">
          <p className="profile-label">About / Malang, Indonesia</p>
          <h1 id="profile-title">Athaya Ra'uf <em>Al - Albani</em></h1>
          <p className="profile-role">Informatics Engineering student</p>
          <p className="profile-description">I study at Universitas Brawijaya and build web apps, interactive software, and cybersecurity learning tools. I’m interested in internships in software development and cybersecurity.</p>
          <a className="profile-jump" href="#how-i-work"><span aria-hidden="true">↓</span> How I work</a>
          <ProfileTerminal />
        </div>
        <AboutLanyard />
      </section>
      <section id="how-i-work" className="profile-details profile-shell" data-scroll-fragment aria-labelledby="work-style-title">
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
      <section className="profile-story-hero profile-shell" data-scroll-fragment aria-labelledby="story-title">
        <div className="profile-intro">
          <a className="profile-label profile-back" href={siteLink('about/')}>← About</a>
          <p className="profile-label profile-topic">{story.label} / {story.subject}</p>
          <h1 id="story-title">{story.title}</h1>
          <p className="profile-description">{story.intro}</p>
        </div>
        {story.photos ? <PhotoSlides photos={story.photos} label="Rainusa teaching photos" priority /> : (
          <figure className="profile-story-image" data-screenshot={current === 'build' ? '' : undefined}>
            <img src={media(story.image)} alt={story.alt} fetchPriority="high" />
            <figcaption>{story.caption}</figcaption>
          </figure>
        )}
      </section>
      <section className="profile-details profile-shell" data-scroll-fragment aria-labelledby="story-details-title">
        <div className="profile-section-heading"><h2 id="story-details-title">{current === 'build' ? 'Selected projects.' : current === 'teach' ? 'At Rainusa.' : 'Teams I led.'}</h2></div>
        <dl className="profile-entries">
          {story.entries.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
        </dl>
        {current === 'build' && <GameplayPreview title="WARVA" image={warvaMedia.image} video={warvaMedia.video} />}
        <div className="profile-story-links">
          {story.links.map(([label, href]) => <a key={href} href={siteLink(href)}>{label} <span aria-hidden="true">↗</span></a>)}
        </div>
      </section>
      <div className="profile-shell profile-related" data-scroll-fragment><StoryDirectory current={current} /></div>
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
    <ScrollFragments alternateSound={current !== 'build'} />
    <a className="skip" href="#profile-main">Skip to content</a>
    <SiteHeader active="about" standalone />
    <ProfileNavigation current={current} />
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
