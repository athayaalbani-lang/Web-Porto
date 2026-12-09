import React, { useEffect, useRef } from 'react';
import { siteLink } from './media.js';
import './about-lanyard.css';

export function AboutLanyard() {
  const frameRef = useRef(null);

  useEffect(() => {
    const frame = frameRef.current;
    const stage = frame.parentElement;

    function alignAttachment() {
      frame.contentWindow?.postMessage({
        type: 'athaya-card-anchor',
        x: frame.clientWidth / 2,
        y: 18,
        travel: 8,
      }, location.origin);
    }

    function receiveCardMotion(event) {
      if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
      if (event.data === 'athaya-id-card-ready') alignAttachment();
      if (event.data?.type === 'athaya-card-pull' && Number.isFinite(event.data.amount)) {
        const pull = Math.min(8, Math.max(0, event.data.amount));
        stage.style.setProperty('--pin-pull', pull + 'px');
      }
    }

    const resize = new ResizeObserver(alignAttachment);
    resize.observe(frame);
    frame.addEventListener('load', alignAttachment);
    window.addEventListener('message', receiveCardMotion);
    alignAttachment();

    return () => {
      resize.disconnect();
      frame.removeEventListener('load', alignAttachment);
      window.removeEventListener('message', receiveCardMotion);
    };
  }, []);

  return (
    <div className="about-lanyard">
      <iframe className="lanyard-frame" ref={frameRef} src={siteLink('id-card.html')} loading="lazy" title="Interactive 3D ID card. Drag to move or press Enter to flip." />
    </div>
  );
}
