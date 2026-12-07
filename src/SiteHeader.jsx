import React, { useSyncExternalStore } from 'react';
import { glitchAudioEnabled, subscribeGlitchAudio, supportsGlitchAudio, toggleGlitchAudio } from './glitch-audio.js';
import { media, siteLink } from './media.js';
import './site-header.css';

export const sections = [['top', 'Home'], ['work', 'Work'], ['about', 'About'], ['experience', 'Experience'], ['hall-of-fame', 'Hall of Fame'], ['contact', 'Contact']];

export function SiteHeader({ active, insideProfile = false }) {
  const sound = useSyncExternalStore(subscribeGlitchAudio, glitchAudioEnabled);
  const anchor = (id) => insideProfile ? siteLink(`#${id}`) : `#${id}`;
  const current = (id) => active === id ? (insideProfile ? 'page' : 'location') : undefined;

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a className="site-brand" href={insideProfile ? siteLink() : '#top'} aria-label="Portofolio home" aria-current={current('top')}>
          <img src={media('pixel-head.png')} width="37" height="37" alt="" />
          <span>Portofolio</span>
        </a>
        <nav className="site-header-nav" aria-label="Main navigation">
          {sections.slice(1, -1).map(([id, label]) => (
            <a key={id} href={id === 'about' ? siteLink('about/') : anchor(id)} aria-current={current(id)}>{label}</a>
          ))}
        </nav>
        <div className="site-header-actions">
          {supportsGlitchAudio && (
            <button type="button" className="site-header-sound" onClick={toggleGlitchAudio} aria-pressed={sound} aria-label="Glitch sound" title={sound ? 'Mute glitch sound' : 'Enable glitch sound'}>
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
