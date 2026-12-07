import React from 'react';
import { media, siteLink } from './media.js';
import './site-header.css';

export const sections = [['top', 'Home'], ['work', 'Work'], ['about', 'About'], ['experience', 'Experience'], ['hall-of-fame', 'Hall of Fame'], ['contact', 'Contact']];

export function SiteHeader({ active, insideProfile = false }) {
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
        <a className="site-header-contact" href={anchor('contact')} aria-current={current('contact')}>Contact <span aria-hidden="true">↗</span></a>
      </div>
    </header>
  );
}
