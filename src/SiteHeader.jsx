import React, { useSyncExternalStore } from 'react';
import { backgroundMusicEnabled, backgroundMusicStatus, setBackgroundMusicEnabled, subscribeBackgroundMusic, supportsBackgroundMusic } from './background-music.js';
import { glitchAudioEnabled, setGlitchAudioEnabled, subscribeGlitchAudio, supportsGlitchAudio } from './glitch-audio.js';
import { media, siteLink } from './media.js';
import './site-header.css';

export const sections = [['top', 'Home'], ['work', 'Work'], ['about', 'About'], ['experience', 'Experience'], ['hall-of-fame', 'Hall of Fame'], ['contact', 'Contact']];

export function SiteHeader({ active, standalone = false }) {
  const sound = useSyncExternalStore(subscribeBackgroundMusic, backgroundMusicEnabled);
  const musicStatus = useSyncExternalStore(subscribeBackgroundMusic, backgroundMusicStatus);
  const effects = useSyncExternalStore(subscribeGlitchAudio, glitchAudioEnabled);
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
          {(supportsBackgroundMusic || supportsGlitchAudio) && (
            <details className="site-audio-menu">
              <summary className="site-header-sound" aria-label={musicStatus === 'blocked' ? 'Audio settings. Background music blocked; open to start' : 'Audio settings'} title={musicStatus === 'blocked' ? 'Background music needs a tap to start' : 'Audio settings'}>
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 9v6h4l5 4V5L8 9Z" />
                  {sound || effects ? <path className="sound-waves" d="M16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" /> : <path d="m16 10 4 4m0-4-4 4" />}
                </svg>
              </summary>
              <div className="site-audio-options" role="group" aria-label="Audio settings">
                {supportsBackgroundMusic && <button type="button" onClick={() => setBackgroundMusicEnabled(musicStatus === 'blocked' ? true : !sound)} aria-pressed={sound} data-playback={musicStatus}><span>Background music</span><strong>{musicStatus === 'blocked' ? 'Tap to start' : sound ? 'On' : 'Off'}</strong></button>}
                {supportsGlitchAudio && <button type="button" onClick={() => setGlitchAudioEnabled(!effects)} aria-pressed={effects}><span>Sound effects</span><strong>{effects ? 'On' : 'Off'}</strong></button>}
              </div>
            </details>
          )}
          <a className="site-header-contact" href={anchor('contact')} aria-current={current('contact')}>Contact <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </header>
  );
}
