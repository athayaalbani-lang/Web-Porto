import React from 'react';
import { achievements } from './content.jsx';
import { media } from './media.js';

export function HallOfFame() {
  return (
    <section id="hall-of-fame" className="honors section" aria-labelledby="honors-title">
      <div className="shell">
        <div className="honors-intro" data-reveal>
          <h2 className="page-heading" id="honors-title">Hall of <em>Fame.</em></h2>
          <p>Selected awards, competitions, and certifications.</p>
        </div>
        <ul className="honors-grid">
          {achievements.map((item) => (
            <li className="honor" key={item.title} data-reveal>
              <div className="honor-frame">
                {item.image ? (
                  <a href={media(item.image)} target="_blank" rel="noopener noreferrer" aria-label={`Open certificate for ${item.title} in a new tab`}>
                    <img src={media(item.image)} alt={`Certificate for ${item.title}`} loading="lazy" />
                  </a>
                ) : (
                  <div className="honor-plaque">
                    <span>{item.category}</span>
                    <strong>{item.distinction || item.category}</strong>
                    <span>{item.year}</span>
                  </div>
                )}
              </div>
              <div className="honor-caption">
                <h3>{item.title}</h3>
                <p>{item.issuer}</p>
                <p>{item.date}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
