import React, { useEffect } from 'react';
import './page-opening.css';

const openings = {
  work: { label: 'Work', duration: 1080 },
  experience: { label: 'Experience', duration: 1210 },
  'hall-of-fame': { label: 'Choose Your Packs', duration: 1440 },
};

export function PageOpening({ page, onFinish }) {
  const { label, duration } = openings[page];

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const finishForReducedMotion = (event) => {
      if (!event.matches) return;
      onFinish();
    };
    const timer = setTimeout(onFinish, duration);
    motion.addEventListener('change', finishForReducedMotion);
    return () => {
      clearTimeout(timer);
      motion.removeEventListener('change', finishForReducedMotion);
    };
  }, [duration, onFinish]);

  return (
    <div className={`page-opening page-opening--${page}`} style={{ '--intro-time': `${duration}ms` }} aria-hidden="true">
      {page === 'work' && (
        <div className="opening-scan">
          <div className="opening-tiles"><i /><i /><i /><i /></div>
          <span>{label}</span>
        </div>
      )}
      {page === 'experience' && (
        <div className="opening-timeline">
          <span>{label}</span>
          <div className="opening-track"><i /><i /><i /></div>
        </div>
      )}
      {page === 'hall-of-fame' && (
        <div className="opening-packs">
          <div className="opening-pixel-cards"><i /><i /><i /></div>
          <b>{label}</b>
          <span className="opening-pixel-cursor" />
        </div>
      )}
    </div>
  );
}
