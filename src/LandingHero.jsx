import React, { useRef, useState } from 'react';
import { media, siteLink } from './media.js';
import './landing-hero.css';

const bands = [
  'Software developer · Cybersecurity',
  "Athaya Ra’uf · Al - Albani",
  'Universitas Brawijaya · Malang',
  'Web development · Cybersecurity',
];
const columns = 104;
const rows = 60;

export function LandingHero({ name }) {
  const [dark, setDark] = useState(false);
  const menu = useRef(null);
  const portrait = useRef(null);
  const pixels = useRef(null);
  const photo = useRef(null);
  const touchPointer = useRef(null);

  function preparePixels() {
    const sampler = document.createElement('canvas');
    sampler.width = columns;
    sampler.height = rows;
    const ctx = sampler.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(photo.current, 0, 0, columns, rows);
    pixels.current = ctx.getImageData(0, 0, columns, rows).data;
  }

  function clearPortrait() {
    const canvas = portrait.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
  }

  function tracePortrait(event, moveCard = false) {
    if (!pixels.current) return;
    const card = event.currentTarget;
    if (moveCard) {
      const { left, top, width, height } = card.getBoundingClientRect();
      const x = (event.clientX - left) / width - .5;
      const y = (event.clientY - top) / height - .5;
      card.style.setProperty('--hero-x', `${x * 22}px`);
      card.style.setProperty('--hero-y', `${y * 12}px`);
    }

    const canvas = portrait.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const box = canvas.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width * columns;
    const py = (event.clientY - box.top) / box.height * rows;
    const cellW = canvas.width / columns;
    const cellH = canvas.height / rows;
    const radius = 10;
    const accent = getComputedStyle(card).getPropertyValue('--accent').trim();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 9px monospace';
    for (let row = Math.max(0, Math.floor(py - radius)); row < Math.min(rows, py + radius); row += 1) {
      for (let column = Math.max(0, Math.floor(px - radius)); column < Math.min(columns, px + radius); column += 1) {
        const distance = Math.hypot(column - px, row - py);
        const index = (row * columns + column) * 4;
        if (distance >= radius || pixels.current[index + 3] < 150) continue;
        const light = pixels.current[index];
        ctx.globalAlpha = Math.min(1, (radius - distance) / 3);
        ctx.fillStyle = '#151515';
        ctx.fillRect(column * cellW, row * cellH, cellW + .5, cellH + .5);
        ctx.fillStyle = light > 190 ? accent : '#e2e2e2';
        if (light > 45) ctx.fillText((column + row + (light > 128 ? 1 : 0)) % 2, (column + .5) * cellW, (row + .5) * cellH);
      }
    }
    ctx.globalAlpha = 1;
  }

  function endTrace(event) {
    if (touchPointer.current !== event.pointerId) return;
    touchPointer.current = null;
    clearPortrait();
  }

  return (
    <section id="top" className="landing-hero" aria-labelledby="hero-title">
      <div className="landing-bands" aria-hidden="true">
        {bands.map((line) => (
          <div className="landing-band" key={line}>
            {Array.from({ length: 4 }, (_, index) => <span key={index}>{line} ·&nbsp;</span>)}
          </div>
        ))}
      </div>
      <div className="landing-plate" data-dark={dark} onPointerDown={(event) => {
        const hitArea = event.target.closest('.landing-portrait');
        if (!hitArea || !event.isPrimary || !['touch', 'pen'].includes(event.pointerType)) return;
        touchPointer.current = event.pointerId;
        hitArea.setPointerCapture(event.pointerId);
        tracePortrait(event);
      }} onPointerMove={(event) => {
        if (touchPointer.current === event.pointerId) tracePortrait(event);
        else if (event.pointerType === 'mouse' && !matchMedia('(prefers-reduced-motion: reduce)').matches) tracePortrait(event, true);
      }} onPointerUp={endTrace} onPointerCancel={endTrace} onLostPointerCapture={endTrace} onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse') return;
        event.currentTarget.style.removeProperty('--hero-x');
        event.currentTarget.style.removeProperty('--hero-y');
        clearPortrait();
      }}>
        <h1 id="hero-title" className="sr-only">{name}</h1>
        <span className="landing-wordmark" aria-hidden="true">ATHAYA</span>
        <div className="landing-portrait">
          <img ref={photo} crossOrigin="anonymous" src={media('landing-portrait.png')} width="962" height="838" alt="Athaya in white sunglasses holding a phone" fetchPriority="high" onLoad={preparePixels} draggable={false} />
          <canvas ref={portrait} width="832" height="600" aria-hidden="true" />
        </div>
        <div className="landing-toolbar">
          <div className="landing-actions">
            <a href="#contact" className="landing-talk">Let’s talk</a>
            <button type="button" className="landing-theme" aria-label="Dark portrait theme" aria-pressed={dark} onClick={() => setDark(!dark)}><span /></button>
            <button type="button" className="landing-menu-button" onClick={() => menu.current.showModal()} aria-haspopup="dialog">Menu <span aria-hidden="true">☰</span></button>
          </div>
        </div>
        <p className="landing-caption">Informatics Engineering student at Universitas Brawijaya.</p>
        <a className="landing-work" href={siteLink('work/')}>View work <span aria-hidden="true">↘</span></a>
      </div>
      <dialog className="landing-menu" ref={menu} aria-label="Portfolio menu">
        <form method="dialog"><button type="submit">Close <span aria-hidden="true">×</span></button></form>
        <nav aria-label="Portfolio">
          <a href={siteLink('work/')} onClick={() => menu.current.close()}>Work</a>
          <a href={siteLink('about/')}>About</a>
          <a href={siteLink('experience/')} onClick={() => menu.current.close()}>Experience</a>
          <a href={siteLink('hall-of-fame/')} onClick={() => menu.current.close()}>Hall of Fame</a>
          <a href="#contact" onClick={() => menu.current.close()}>Contact</a>
        </nav>
      </dialog>
    </section>
  );
}
