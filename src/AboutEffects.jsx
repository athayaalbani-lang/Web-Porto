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

const streams = [
  ['import React;', 'const app = {}', 'await load()', 'return data;', 'git status', '0x00FF'],
  ['npm run build', 'if (!data) {', '  return null;', '}', 'step += 1;', '10110100'],
  ['async function', 'const profile =', '{ ready: true }', 'await render()', 'export default', 'git log -1'],
  ['git diff', 'const node =', 'createRoot(node)', 'Math.min(x, y)', 'return <App />', '0b01010011'],
];

export function ProfilePortrait({ priority = false }) {
  const portrait = useRef(null);
  const visible = useVisible(portrait);
  return (
    <figure className="profile-portrait" ref={portrait} data-scroll-curve>
      <img src={media('athaya-id-portrait.jpeg')} width="900" height="1600" alt="Athaya Ra'uf Al - Albani in his Universitas Brawijaya blazer" loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
      <div className={`profile-matrix${visible ? ' is-running' : ''}`} aria-hidden="true">
        {streams.map((lines, column) => (
          <span className="profile-stream" key={column} style={{
            '--speed': `${5800 + column * 550}ms`,
            '--offset': `-${1300 + column * 1150}ms`,
          }}>
            {lines.map((line) => <span key={line}>{line}</span>)}
          </span>
        ))}
      </div>
      <figcaption>Universitas Brawijaya</figcaption>
    </figure>
  );
}

const bootLog = [
  ['01', '$ cd ~/portfolio/about', ''],
  ['02', '$ load profile metadata', 'OK'],
  ['03', '$ load portrait.jpeg', 'OK'],
  ['04', '$ index build teach lead', 'OK'],
  ['05', '$ render about', 'READY'],
];

export function AboutBoot({ onFinish }) {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 2950);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <main className="about-boot" aria-label="Loading About">
      <section className="about-boot-console" aria-labelledby="about-boot-title">
        <header>
          <h1 id="about-boot-title">Loading About</h1>
          <button type="button" onClick={onFinish}>Skip intro <span aria-hidden="true">↗</span></button>
        </header>
        <ol className="about-boot-log" aria-hidden="true">
          {bootLog.map(([number, command, status], index) => (
            <li key={number} style={{ '--line-delay': `${index * 400 + 140}ms`, '--line-length': command.length }}>
              <span>{number}</span><code>{command}</code><strong>{status}</strong>
            </li>
          ))}
        </ol>
        <div className="about-boot-meter" aria-hidden="true"><span /></div>
      </section>
    </main>
  );
}
