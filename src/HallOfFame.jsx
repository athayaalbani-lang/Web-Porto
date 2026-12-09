import React, { useEffect, useRef, useState } from 'react';
import { achievements } from './content.jsx';
import { media } from './media.js';

export function HallOfFame({ heading: Heading = 'h2' }) {
  const dialog = useRef(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (selected && !dialog.current.open) dialog.current.showModal();
  }, [selected]);

  return (
    <section id="hall-of-fame" className="honors section" aria-labelledby="honors-title">
      <div className="shell">
        <div className="honors-intro" data-scroll-fragment>
          <Heading className="page-heading" id="honors-title">Hall of <em>Fame.</em></Heading>
          <p>Selected awards, competitions, and certifications.</p>
        </div>
        <ul className="honors-grid">
          {achievements.map((item) => (
            <li className="honor" key={item.image} data-scroll-fragment="card">
              <button type="button" className="honor-frame" aria-haspopup="dialog" aria-label={`View certificate: ${item.title}, ${item.distinction}`} onClick={() => setSelected(item)}>
                <img src={media(item.image)} alt="" loading="lazy" decoding="async" />
                <span className="honor-expand" aria-hidden="true">↗</span>
              </button>
              <div className="honor-caption">
                <h3>{item.title}</h3>
                <p>{item.distinction} · {item.issuer}</p>
                <p>{item.date}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <dialog ref={dialog} className="certificate-dialog" aria-labelledby="certificate-title" onClose={() => setSelected(null)}>
        {selected && <>
          <header>
            <div>
              <h3 id="certificate-title">{selected.title}</h3>
              <p>{selected.distinction} · {selected.date}</p>
            </div>
            <form method="dialog"><button type="submit" aria-label="Close certificate">×</button></form>
          </header>
          <img src={media(selected.image)} alt={`${selected.distinction} certificate for ${selected.title}`} />
          <a href={media(selected.image)} target="_blank" rel="noopener noreferrer">Open full-size image ↗</a>
        </>}
      </dialog>
    </section>
  );
}
