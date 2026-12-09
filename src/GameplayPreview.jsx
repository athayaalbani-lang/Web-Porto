import React, { useEffect, useRef } from 'react';
import { media } from './media.js';
import './gameplay-preview.css';

export function GameplayPreview({ title, image, video }) {
  const playerRef = useRef(null);

  useEffect(() => {
    const player = playerRef.current;
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .35) {
        if (!player.ended) player.play().catch(() => {});
      } else {
        player.pause();
      }
    }, { threshold: .35 });
    visibility.observe(player);
    return () => visibility.disconnect();
  }, []);

  return (
    <figure className="project-gameplay">
      <figcaption>{title} gameplay preview</figcaption>
      <video ref={playerRef} controls muted playsInline preload="none" poster={media(image)} aria-label={`${title} gameplay preview`}>
        <source src={media(video)} type="video/mp4" />
        <a href={media(video)}>Open gameplay video</a>
      </video>
    </figure>
  );
}
