import React, { useSyncExternalStore } from 'react';
import { backgroundMusicEnabled, setBackgroundMusicEnabled, subscribeBackgroundMusic, supportsBackgroundMusic } from './background-music.js';
import { setGlitchAudioEnabled } from './glitch-audio.js';
import { media, siteLink } from './media.js';
import './site-header.css';

export const sections = [['top', 'Home'], ['work', 'Work'], ['about', 'About'], ['experience', 'Experience'], ['hall-of-fame', 'Hall of Fame'], ['contact', 'Contact']];

export function SiteHeader({ active, standalone = false }) {
  const sound = useSyncExternalStore(subscribeBackgroundMusic, backgroundMusicEnabled);
  const toggleSound = () => {
    const next = !sound;
    setBackgroundMusicEnabled(next);
    setGlitchAudioEnabled(next);
  };
  const anchor = (id) => standalone ? siteLink(`#${id}`) : `#${id}`;
  const current = (id) => active === id ? (standalone ? 'page' : 'location') : undefined;

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a className="site-brand" href={standalone ? siteLink() : '#top'} aria-label="Portofolio home" aria-current={current('top')}>
          <img src={media('pixel-head.png')} width="37" height="37" alt="" />
          <span>Portofolio</span>
        </a>
        <nav className="site-header-nav" aria-label="Main navigation">
          {sections.slice(1, -1).map(([id, label]) => (
            <a key={id} href={siteLink(`${id}/`)} aria-current={current(id)}>{label}</a>
          ))}
        </nav>
        <div className="site-header-actions">
          {supportsBackgroundMusic && (
            <button type="button" className="site-header-sound" onClick={toggleSound} aria-pressed={sound} aria-label="Background music" title={sound ? 'Mute background music' : 'Enable background music'}>
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 9v6h4l5 4V5L8 9Z" />
                {sound ? <path className="sound-waves" d="M16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" /> : <path d="m16 10 4 4m0-4-4 4" />}
              </svg>
            </button>
          )}
          <a className="site-header-contact" href={anchor('contact')} aria-current={current('contact')}>Contact <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </header>
  );
}
