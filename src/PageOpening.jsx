import React, { useEffect } from 'react';
import { playGateAudio } from './glitch-audio.js';
import './page-opening.css';

const openings = {
  work: { label: 'Work', duration: 1080 },
  experience: { label: 'Experience', duration: 1210 },
  'hall-of-fame': { label: 'Hall of Fame', duration: 1520 },
};

export function PageOpening({ page, onFinish }) {
  const { label, duration } = openings[page];

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const gateSound = page === 'hall-of-fame' && !motion.matches
      ? setTimeout(playGateAudio, Math.round(duration * .46))
      : undefined;
    const finishForReducedMotion = (event) => {
      if (!event.matches) return;
      clearTimeout(gateSound);
      onFinish();
    };
    const timer = setTimeout(onFinish, duration);
    motion.addEventListener('change', finishForReducedMotion);
    return () => {
      clearTimeout(timer);
      clearTimeout(gateSound);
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
        <>
          <div className="opening-gate opening-gate--left"><i /></div>
          <div className="opening-gate opening-gate--right"><i /></div>
          <div className="opening-gate-lock"><i /><b>{label}</b></div>
        </>
      )}
    </div>
  );
}
