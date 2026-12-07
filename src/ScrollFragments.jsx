import { useEffect } from 'react';
import './scroll-fragments.css';

const surfaceSelector = '[data-scroll-fragment]';

export function ScrollFragments() {
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const seen = new WeakSet();

    const entries = new IntersectionObserver((observations) => {
      for (const { isIntersecting, target } of observations) {
        if (!isIntersecting) continue;
        entries.unobserve(target);
        seen.add(target);
        target.setAttribute('data-fragment-state', 'assembling');
      }
    }, { rootMargin: '5% 0px 5% 0px' });

    function observe(surface) {
      if (seen.has(surface) || surface.hasAttribute('data-fragment-state')) return;

      const bounds = surface.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < window.innerHeight * .93) {
        seen.add(surface);
        return;
      }
      surface.setAttribute('data-fragment-state', 'waiting');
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
      if (event.animationName === 'fragment-assemble') {
        event.target.removeAttribute('data-fragment-state');
      }
    }

    function revealFocused(event) {
      const surface = event.target.closest('[data-fragment-state]');
      if (!surface) return;
      entries.unobserve(surface);
      seen.add(surface);
      surface.removeAttribute('data-fragment-state');
    }

    function syncPreference() {
      if (motion.matches) {
        entries.disconnect();
        changes.disconnect();
        document.querySelectorAll('[data-fragment-state]').forEach((surface) => surface.removeAttribute('data-fragment-state'));
        return;
      }

      document.querySelectorAll(surfaceSelector).forEach(observe);
      changes.observe(document.getElementById('root'), { childList: true, subtree: true });
    }

    syncPreference();
    motion.addEventListener('change', syncPreference);
    document.addEventListener('animationend', finish);
    document.addEventListener('focusin', revealFocused);

    return () => {
      entries.disconnect();
      changes.disconnect();
      motion.removeEventListener('change', syncPreference);
      document.removeEventListener('animationend', finish);
      document.removeEventListener('focusin', revealFocused);
      document.querySelectorAll('[data-fragment-state]').forEach((surface) => surface.removeAttribute('data-fragment-state'));
    };
  }, []);

  return null;
}
