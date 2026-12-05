import React, { useEffect, useRef } from 'react';
import { media } from './media.js';

const portrait = media('athaya-id-portrait.jpeg');
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

export function Lanyard({ portraitRef, name, opened }) {
  const stage = useRef(null);
  const card = useRef(null);
  const input = useRef(null);

  useEffect(() => {
    const scene = stage.current;
    const badge = card.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const state = { x: 0, y: 0, vx: 0, vy: 0 };
    let frame = 0;
    let lastFrame = 0;
    let drag;
    let reach;

    function measure() {
      reach = { side: scene.clientWidth * .29, down: scene.clientHeight * .15, pivot: scene.clientHeight * .25 };
    }

    function render() {
      const angle = Math.atan2(state.x, Math.max(12, reach.pivot + state.y));
      const length = Math.hypot(state.x, reach.pivot + state.y);
      scene.style.setProperty('--lanyard-x', `${state.x}px`);
      scene.style.setProperty('--lanyard-y', `${state.y}px`);
      scene.style.setProperty('--lanyard-turn', `${-angle * .62}rad`);
      scene.style.setProperty('--strap-turn', `${-angle}rad`);
      scene.style.setProperty('--strap-length', `${length}px`);
    }

    function tick(now) {
      frame = 0;
      const step = Math.min((now - lastFrame) / 16.67, 2);
      lastFrame = now;
      state.vx = (state.vx - state.x * .043 * step) * .925 ** step;
      state.vy = (state.vy - state.y * .085 * step) * .88 ** step;
      state.x += state.vx * step;
      state.y += state.vy * step;
      if (Math.hypot(state.x, state.y, state.vx, state.vy) < .22) {
        Object.assign(state, { x: 0, y: 0, vx: 0, vy: 0 });
        render();
        return;
      }
      render();
      frame = requestAnimationFrame(tick);
    }

    function settle() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (reduced.matches) {
        Object.assign(state, { x: 0, y: 0, vx: 0, vy: 0 });
        render();
        return;
      }
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function start(event) {
      if (event.button !== 0 || drag) return;
      cancelAnimationFrame(frame);
      frame = 0;
      badge.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, x: event.clientX - state.x, y: event.clientY - state.y, time: event.timeStamp };
      state.vx = 0;
      state.vy = 0;
      scene.dataset.dragging = '';
    }

    function move(event) {
      if (drag?.id !== event.pointerId) return;
      const x = clamp(event.clientX - drag.x, reach.side);
      const y = clamp(event.clientY - drag.y, reach.down);
      const elapsed = Math.max(8, event.timeStamp - drag.time);
      state.vx = clamp((x - state.x) * 16.67 / elapsed, 18);
      state.vy = clamp((y - state.y) * 16.67 / elapsed, 12);
      state.x = x;
      state.y = y;
      drag.time = event.timeStamp;
      render();
    }

    function release(event) {
      if (drag?.id !== event.pointerId) return;
      if (event.type !== 'pointerup' || event.timeStamp - drag.time > 70) {
        state.vx = 0;
        state.vy = 0;
      }
      drag = undefined;
      delete scene.dataset.dragging;
      settle();
    }

    input.current = (key) => {
      if (drag) return;
      const nudge = { ArrowLeft: [-25, 0], ArrowRight: [25, 0], ArrowUp: [0, -16], ArrowDown: [0, 16], Enter: [25, 0], ' ': [25, 0] }[key];
      if (!nudge && key !== 'Escape') return;
      const [x, y] = nudge ?? [0, 0];
      Object.assign(state, { x, y, vx: 0, vy: 0 });
      render();
      if (!reduced.matches) settle();
    };

    const observer = new ResizeObserver(() => { measure(); render(); });
    measure();
    if (opened && !reduced.matches) state.x = Math.min(reach.side, 48);
    render();
    if (state.x) settle();
    observer.observe(scene);
    badge.addEventListener('pointerdown', start);
    badge.addEventListener('pointermove', move);
    badge.addEventListener('pointerup', release);
    badge.addEventListener('pointercancel', release);
    badge.addEventListener('lostpointercapture', release);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      badge.removeEventListener('pointerdown', start);
      badge.removeEventListener('pointermove', move);
      badge.removeEventListener('pointerup', release);
      badge.removeEventListener('pointercancel', release);
      badge.removeEventListener('lostpointercapture', release);
    };
  }, [opened]);

  return (
    <div className="lanyard-layout">
      <div className="lanyard-scene" ref={stage}>
        <div className="lanyard-eye" aria-hidden="true" />
        <div className="lanyard-strap" aria-hidden="true" />
        <div className="lanyard-drop">
          <button className="lanyard-card" type="button" ref={card} aria-label={`Interactive ID card for ${name}`} aria-describedby="lanyard-tip" onClick={(event) => { if (event.detail === 0) input.current?.('Enter'); }} onKeyDown={(event) => {
            if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Escape'].includes(event.key)) return;
            event.preventDefault();
            input.current?.(event.key);
          }}>
            <span className="lanyard-top"><img className="pixel-mark" src={media('pixel-head.png')} width="512" height="512" alt="" draggable="false" /><span>UNIVERSITAS<br />BRAWIJAYA</span></span>
            <span className="lanyard-photo"><img ref={portraitRef} src={portrait} width="900" height="1600" alt="" fetchPriority="high" draggable="false" /></span>
            <span className="lanyard-name">{name}</span>
            <span className="lanyard-role">Informatics Engineering</span>
          </button>
        </div>
      </div>
      <p id="lanyard-tip" className="lanyard-tip">Drag the card <span aria-hidden="true">↔</span><span className="sr-only"> or use the arrow keys. Press Escape to reset.</span></p>
    </div>
  );
}
