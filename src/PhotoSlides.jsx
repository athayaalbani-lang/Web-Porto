import React, { useRef, useState } from 'react';
import { media } from './media.js';
import './photo-slides.css';

export const teachingPhotos = [
  {
    image: 'teaching/php-operators.jpeg',
    alt: 'Online PHP class slide reviewing operators and introducing conditional logic',
    caption: 'PHP operators recap and introduction to conditional logic',
  },
  {
    image: 'teaching/php-branching.jpeg',
    alt: 'Online PHP class slide reviewing conditional statements and practice assignments',
    caption: 'Conditional logic review and practice assignments',
  },
  {
    image: 'teaching/php-security.jpeg',
    alt: 'Athaya presents a database security awareness slide during an online PHP class',
    caption: 'Database security awareness for PHP learners',
  },
];

export function PhotoSlides({ photos, label, priority = false }) {
  const [selected, setSelected] = useState(0);
  const touchStart = useRef(null);
  const photo = photos[selected];
  const multiple = photos.length > 1;

  function move(direction) {
    setSelected((current) => (current + direction + photos.length) % photos.length);
  }

  function onKeyDown(event) {
    if (!multiple || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }

  function onTouchStart(event) {
    touchStart.current = event.touches.length === 1 ? event.touches[0] : null;
  }

  function onTouchEnd(event) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!multiple || !start || event.touches.length) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - start.clientX;
    const y = touch.clientY - start.clientY;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.35) move(x < 0 ? 1 : -1);
  }

  return (
    <figure className="photo-slides" role="group" aria-roledescription="carousel" aria-label={label} onKeyDown={onKeyDown}>
      <div className="photo-slides-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={() => { touchStart.current = null; }}>
        <img key={photo.image} src={media(photo.image)} alt={photo.alt} loading={priority && selected === 0 ? 'eager' : 'lazy'} fetchPriority={priority && selected === 0 ? 'high' : undefined} decoding="async" draggable={false} />
      </div>
      <figcaption className="photo-slides-footer">
        <span className="photo-slides-caption" aria-live="polite">
          {multiple && <span className="sr-only">Photo {selected + 1} of {photos.length}. </span>}
          {photo.caption}
        </span>
        {multiple && (
          <div className="photo-slides-controls">
            <button type="button" aria-label="Previous photo" onClick={() => move(-1)}>←</button>
            <span className="photo-slides-count" aria-hidden="true">{selected + 1} / {photos.length}</span>
            <button type="button" aria-label="Next photo" onClick={() => move(1)}>→</button>
          </div>
        )}
      </figcaption>
    </figure>
  );
}
