import React, { useEffect, useRef } from 'react';
import { siteLink } from './media.js';
import './about-lanyard.css';

export function AboutLanyard() {
  const frameRef = useRef(null);
  const heroCopy = useRef(null);
  const letter = useRef(null);

  useEffect(() => {
    const frame = frameRef.current;
    const copy = heroCopy.current;
    const anchor = letter.current;
    const heading = anchor.closest('h2');
    let disposed = false;

    function alignAttachment() {
      const frameBounds = frame.getBoundingClientRect();
      const letterBounds = anchor.getBoundingClientRect();
      const style = getComputedStyle(anchor);
      const currentPull = parseFloat(style.translate.split(' ')[1]) || 0;
      const fontSize = parseFloat(style.fontSize);
      const x = letterBounds.left + letterBounds.width * .56;
      const y = letterBounds.bottom - fontSize * .20 - currentPull;
      frame.contentWindow?.postMessage({
        type: 'athaya-card-anchor',
        x: x - frameBounds.left,
        y: y - frameBounds.top,
        travel: Math.min(12, .14 * fontSize),
      }, location.origin);
    }

    function receiveCardMotion(event) {
      if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
      if (event.data === 'athaya-id-card-ready') {
        alignAttachment();
        return;
      }
      if (event.data?.type === 'athaya-card-pull' && Number.isFinite(event.data.amount)) {
        copy.style.setProperty('--letter-pull', `${Math.min(12, Math.max(0, event.data.amount))}px`);
      }
    }

    const resize = new ResizeObserver(alignAttachment);
    resize.observe(copy);
    resize.observe(frame);
    heading.addEventListener('animationend', alignAttachment);
    frame.addEventListener('load', alignAttachment);
    addEventListener('message', receiveCardMotion);
    document.fonts.ready.then(() => { if (!disposed) alignAttachment(); });
    alignAttachment();
    return () => {
      disposed = true;
      resize.disconnect();
      heading.removeEventListener('animationend', alignAttachment);
      frame.removeEventListener('load', alignAttachment);
      removeEventListener('message', receiveCardMotion);
    };
  }, [frameRef]);

  return (
    <section className="profile-shell about-lanyard" aria-labelledby="lanyard-title" ref={heroCopy}>
      <h2 id="lanyard-title">Camp<span className="lanyard-letter" ref={letter}>u</span>s <em>ID.</em></h2>
      <iframe className="lanyard-frame" ref={frameRef} src={siteLink("id-card.html")} loading="lazy" title="Interactive 3D ID card. Drag to move or press Enter to flip." />
    </section>
  );
}
