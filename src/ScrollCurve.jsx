import React, { useEffect, useRef } from 'react';
import './scroll-curve.css';

// Red stays neutral so the map bends the image vertically across its width.
const displacement = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="16">
  <defs><linearGradient id="arc">
    <stop stop-color="#803380"/><stop offset=".15" stop-color="#808080"/>
    <stop offset=".32" stop-color="#80b680"/><stop offset=".5" stop-color="#80c980"/>
    <stop offset=".68" stop-color="#80b680"/><stop offset=".85" stop-color="#808080"/>
    <stop offset="1" stop-color="#803380"/>
  </linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#arc)"/>
</svg>`;
const mapUrl = `data:image/svg+xml,${encodeURIComponent(displacement)}`;

export function ScrollCurve() {
  const filter = useRef(null);

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const compact = matchMedia('(max-width: 760px)');
    const root = document.documentElement;
    const map = filter.current;
    let frame = 0;
    let lastY = window.scrollY;
    let lastTime = 0;
    let bend = 0;

    function paint(now) {
      frame = 0;
      const elapsed = lastTime ? Math.max(8, now - lastTime) : 16.7;
      const y = window.scrollY;
      const velocity = (y - lastY) / elapsed;
      const limit = compact.matches ? 27 : 58;
      const target = Math.max(-limit, Math.min(limit, velocity * (compact.matches ? 16 : 26)));
      lastY = y;
      lastTime = now;
      bend += (target - bend) * (1 - Math.exp(-elapsed / (target ? 28 : 125)));
      const active = Math.abs(bend) >= .3 || Math.abs(target) >= .3;
      map.setAttribute('scale', active ? bend.toFixed(2) : '0');
      root.classList.toggle('scroll-curve-live', active);
      if (active) frame = requestAnimationFrame(paint);
      else lastTime = bend = 0;
    }

    function schedule() {
      if (motion.matches) {
        cancelAnimationFrame(frame);
        frame = lastTime = bend = 0;
        root.classList.remove('scroll-curve-live');
      }
      if (!frame) lastY = motion.matches ? window.scrollY : lastY;
      if (!motion.matches && !frame) frame = requestAnimationFrame(paint);
    }

    addEventListener('scroll', schedule, { passive: true });
    motion.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      root.classList.remove('scroll-curve-live');
      removeEventListener('scroll', schedule);
      motion.removeEventListener('change', schedule);
    };
  }, []);

  return (
    <svg className="scroll-curve-definitions" aria-hidden="true" width="0" height="0">
      <defs>
        <filter id="portfolio-scroll-curve" x="0%" y="-20%" width="100%" height="140%" colorInterpolationFilters="sRGB">
          <feImage href={mapUrl} preserveAspectRatio="none" result="curveMap" />
          <feDisplacementMap ref={filter} in="SourceGraphic" in2="curveMap" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
