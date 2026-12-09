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

export const dokoPhotos = [
  {
    image: 'experience/doko-team.jpeg',
    alt: 'Mahasiswa Membangun Desa team with village staff in Doko',
    caption: 'The team presenting completed work with village staff',
    position: 'center 72%',
  },
  {
    image: 'experience/doko-outreach.jpeg',
    alt: 'Students listening to a lesson during the Doko community outreach program',
    caption: 'Community outreach with students in Doko',
  },
  {
    image: 'experience/doko-presentation.jpeg',
    alt: 'A student presents to residents at a Doko village gathering',
    caption: 'Presenting the Mahasiswa Membangun Desa program',
  },
  {
    image: 'experience/doko-award.jpeg',
    alt: 'The student team lead receives an appreciation plaque from a Doko village representative',
    caption: 'Receiving appreciation from the village',
  },
];

export const hacknusaPhotos = [
  {
    image: 'experience/hacknusa-team.jpeg',
    alt: 'Athaya with his teammates at the HackNusa national hackathon',
    caption: 'Team PTIhhhh at HackNusa 2026',
  },
  {
    image: 'experience/hacknusa-demo.jpeg',
    alt: 'Team PTIhhhh presenting its ALETHIA project at HackNusa',
    caption: 'Presenting ALETHIA at HackNusa',
  },
  {
    image: 'experience/hacknusa-team-portrait.jpeg',
    alt: 'Athaya and teammates pose together at the HackNusa event',
    caption: 'Team PTIhhhh after the competition',
  },
];

export function PhotoSlides({ photos, label, priority = false }) {
  const [selected, setSelected] = useState(0);
  const drag = useRef(null);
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

  function startDrag(event) {
    if (!multiple || !event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function trackDrag(event) {
    const start = drag.current;
    if (event.pointerId !== start?.id) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) > Math.abs(y)) {
      event.currentTarget.style.setProperty('--photo-drag', `${Math.max(-72, Math.min(72, x * .35))}px`);
    }
  }

  function endDrag(event) {
    const start = drag.current;
    if (event.pointerId !== start?.id) return;
    drag.current = null;
    event.currentTarget.style.removeProperty('--photo-drag');
    if (event.type !== 'pointerup') return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.35) move(x < 0 ? 1 : -1);
  }

  return (
    <figure className="photo-slides" role="group" aria-roledescription="carousel" aria-label={label} onKeyDown={onKeyDown}>
      <div className="photo-slides-stage" data-draggable={multiple || undefined} tabIndex={multiple ? 0 : undefined} aria-label={multiple ? 'Drag, swipe, or use the arrow keys to browse photos' : undefined} onPointerDown={startDrag} onPointerMove={trackDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
        <img key={photo.image} src={media(photo.image)} alt={photo.alt} style={photo.position ? { objectPosition: photo.position } : undefined} loading={priority && selected === 0 ? 'eager' : 'lazy'} fetchPriority={priority && selected === 0 ? 'high' : undefined} decoding="async" draggable={false} />
      </div>
      <figcaption className="photo-slides-footer">
        <span className="photo-slides-caption" aria-live="polite">
          {multiple && <span className="sr-only">Photo {selected + 1} of {photos.length}. </span>}
          {photo.caption}
        </span>
        {multiple && <span className="photo-slides-count" aria-hidden="true">{selected + 1} / {photos.length}</span>}
      </figcaption>
    </figure>
  );
}
