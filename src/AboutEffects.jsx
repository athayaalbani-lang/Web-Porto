import React, { useEffect, useRef, useState } from 'react';
import { media } from './media.js';
import './about-effects.css';

const commands = [
  'open ./about',
  'focus --software --cybersecurity',
  'list build teach lead',
];

function useVisible(ref, once = false) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = ref.current;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (once && entry.isIntersecting) observer.disconnect();
    }, { threshold: .22 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, once]);
  return visible;
}

export function ProfileTerminal() {
  const terminal = useRef(null);
  const started = useVisible(terminal, true);
  const [play, setPlay] = useState(0);
  return (
    <div className={`profile-terminal${started ? ' is-running' : ''}`} ref={terminal}>
      <div className="profile-terminal-bar">
        <span>Terminal</span>
        <button type="button" onClick={() => setPlay((value) => value + 1)} aria-label="Replay terminal animation">Replay <span aria-hidden="true">↻</span></button>
      </div>
      <div className="profile-terminal-code" key={play} aria-hidden="true">
        {commands.map((command, index) => (
          <div className="profile-terminal-line" key={command} style={{ '--chars': command.length, '--delay': `${index * 610}ms` }}>
            <span className="profile-prompt">$</span>
            <span className="profile-command">{command}</span>
          </div>
        ))}
        <div className="profile-terminal-ready">✓ Profile ready <span aria-hidden="true">▌</span></div>
      </div>
    </div>
  );
}

const glyphs = Array.from('01アイエオカキサシタナラ{}[]<>/');
const streams = Array.from({ length: 15 }, (_, column) => ({
  speed: 4300 + column * 283 % 3200,
  offset: column * 1253 % 5100 + 900,
  text: Array.from({ length: 16 }, (_, row) => glyphs[(column * 17 + row * 7) % glyphs.length]),
}));

export function ProfilePortrait({ priority = false }) {
  const portrait = useRef(null);
  const visible = useVisible(portrait);
  return (
    <figure className="profile-portrait" ref={portrait}>
      <img src={media('athaya-id-portrait.jpeg')} width="900" height="1600" alt="Athaya Ra'uf Al - Albani in his Universitas Brawijaya blazer" loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
      <div className={`profile-matrix${visible ? ' is-running' : ''}`} aria-hidden="true">
        {streams.map((stream, column) => (
          <span className="profile-stream" key={column} style={{
            '--column': `${3 + column * 6.65}%`,
            '--speed': `${stream.speed}ms`,
            '--offset': `-${stream.offset}ms`,
          }}>
            {stream.text.map((glyph, row) => <span key={row}>{glyph}</span>)}
          </span>
        ))}
      </div>
      <figcaption>Universitas Brawijaya</figcaption>
    </figure>
  );
}
