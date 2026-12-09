import { useEffect } from 'react';
import { playGlitchAudio, setGlitchAudioOrder, unlockGlitchAudio } from './glitch-audio.js';
import './scroll-fragments.css';

const surfaceSelector = '[data-scroll-fragment]';

function mosaicFrames() {
  const columns = 14;
  const cell = 8;
  const size = columns * cell;
  const phases = Array.from({ length: 7 }, () => []);
  for (let row = 0; row < columns; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      // Mix the coordinates so neighboring pixels reveal in different frames.
      const hash = Math.imul(column + 1, 0x45d9f3b) ^ Math.imul(row + 1, 0x27d4eb2d);
      const phase = (hash >>> 0) % phases.length;
      phases[phase].push(`M${column * cell} ${row * cell}h${cell}v${cell}h-${cell}z`);
    }
  }
  return phases.map((_, index) => {
    const path = phases.slice(0, index + 1).flat().join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><path d="${path}"/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  });
}

export function ScrollFragments({ alternateSound = false }) {
  useEffect(() => {
    setGlitchAudioOrder(alternateSound);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const entryDirections = new WeakMap();
    const root = document.getElementById('root');
    const frames = mosaicFrames();

    const entries = new IntersectionObserver((observations) => {
      let soundDirection;
      for (const { isIntersecting, target, boundingClientRect, rootBounds } of observations) {
        if (!target.isConnected) continue;
        if (!isIntersecting) {
          const fromAbove = boundingClientRect.bottom <= (rootBounds?.top ?? 0);
          entryDirections.set(target, fromAbove ? 'up' : 'down');
          target.setAttribute('data-fragment-state', 'waiting');
          continue;
        }
        if (target.getAttribute('data-fragment-state') !== 'waiting') continue;
        if (target.matches(':focus-within')) {
          target.removeAttribute('data-fragment-state');
          continue;
        }
        target.setAttribute('data-fragment-state', 'assembling');
        soundDirection ??= entryDirections.get(target);
      }
      if (soundDirection) playGlitchAudio(soundDirection);
    }, { rootMargin: '5% 0px 5% 0px' });

    function observe(surface) {
      entries.observe(surface);
    }

    const changes = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.removedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          if (node.matches(surfaceSelector)) entries.unobserve(node);
          node.querySelectorAll(surfaceSelector).forEach((surface) => entries.unobserve(surface));
        }
        for (const node of record.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE || !node.isConnected) continue;
          if (node.matches(surfaceSelector)) observe(node);
          node.querySelectorAll(surfaceSelector).forEach(observe);
        }
      }
    });

    function finish(event) {
      if (event.animationName === 'fragment-assemble' && event.target.getAttribute('data-fragment-state') === 'assembling') {
        event.target.removeAttribute('data-fragment-state');
      }
    }

    function revealFocused(event) {
      const surface = event.target.closest('[data-fragment-state]');
      if (!surface) return;
      surface.removeAttribute('data-fragment-state');
    }

    function syncPreference() {
      if (motion.matches) {
        entries.disconnect();
        changes.disconnect();
        document.querySelectorAll('[data-fragment-state]').forEach((surface) => surface.removeAttribute('data-fragment-state'));
        return;
      }

      frames.forEach((frame, index) => root.style.setProperty(`--fragment-frame-${index + 1}`, frame));
      root.querySelectorAll(surfaceSelector).forEach(observe);
      changes.observe(root, { childList: true, subtree: true });
    }

    syncPreference();
    motion.addEventListener('change', syncPreference);
    document.addEventListener('animationend', finish);
    document.addEventListener('focusin', revealFocused);
    const unlockOnGesture = async () => {
      const unlocked = await unlockGlitchAudio();
      if (!unlocked) return;
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('wheel', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };
    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('wheel', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture);

    return () => {
      entries.disconnect();
      changes.disconnect();
      motion.removeEventListener('change', syncPreference);
      document.removeEventListener('animationend', finish);
      document.removeEventListener('focusin', revealFocused);
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('wheel', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
      document.querySelectorAll('[data-fragment-state]').forEach((surface) => surface.removeAttribute('data-fragment-state'));
      frames.forEach((_, index) => root.style.removeProperty(`--fragment-frame-${index + 1}`));
    };
  }, [alternateSound]);

  return null;
}
