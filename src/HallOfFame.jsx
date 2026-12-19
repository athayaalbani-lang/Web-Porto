import React, { useEffect, useRef, useState } from 'react';
import { achievements } from './content.jsx';
import { media } from './media.js';
import './hall-of-fame.css';

const packDesigns = [
  { name: 'HackNusa', mark: '30', foil: '#72eac2', theme: 'hacknusa' },
  { name: 'TEKRA', mark: 'III', foil: '#c49eff', theme: 'tekra' },
  { name: 'Rainusa', mark: 'PHP', foil: '#ff8b48', theme: 'rainusa' },
  { name: 'TryHards', mark: 'CTF', foil: '#d9f548', theme: 'tryhards' },
  { name: 'HackNusa', mark: 'HN', foil: '#8fd9c3', theme: 'hacknusa' },
];

const packCount = packDesigns.length;
const wrap = (index) => ((index % packCount) + packCount) % packCount;

function Pack({ design, item }) {
  return (
    <span className="hall-wrapper" aria-hidden="true">
      <span className="hall-wrapper-body">
        <span className="hall-pack-name">{design.name}</span>
        <span className="hall-pack-art"><span className="hall-pack-mark">{design.mark}</span></span>
        <span className="hall-pack-distinction">{item.distinction}</span>
      </span>
      <span className="hall-wrapper-seal" />
    </span>
  );
}

export function HallOfFame({ heading: Heading = 'h2' }) {
  const [selected, setSelected] = useState(null);
  const [phase, setPhase] = useState('browse');
  const [progress, setProgress] = useState(0);
  const [center, setCenter] = useState(0);
  const [offset, setOffset] = useState(0);
  const [imageReady, setImageReady] = useState(false);
  const orbitFrame = useRef(0);
  const orbitOffset = useRef(0);
  const orbitTarget = useRef(null);
  const wheelDrag = useRef(null);
  const dragged = useRef(false);
  const drag = useRef(null);
  const tearButton = useRef(null);
  const revealTitle = useRef(null);
  const packButtons = useRef([]);
  const stageRef = useRef(null);
  const wheelRef = useRef(null);
  const canvasRef = useRef(null);
  const item = achievements[selected];

  useEffect(() => () => cancelAnimationFrame(orbitFrame.current), []);

  useEffect(() => {
    const stage = stageRef.current;
    const wheel = wheelRef.current;
    const canvas = canvasRef.current;
    const controller = new AbortController();
    let dispose;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import('./hall-pack-scene.js')
        .then(({ createPackScene }) => {
          if (controller.signal.aborted) return;
          return createPackScene(stage, wheel, canvas, achievements.map(({ image }) => (
            media(`packs/${image.split('/').pop().replace(/\.jpeg$/, '.glb')}`)
          )), controller.signal);
        })
        .then((cleanup) => {
          if (controller.signal.aborted) cleanup?.();
          else dispose = cleanup;
        })
        .catch(() => { /* The HTML pack art remains available if the 3D scene cannot be loaded. */ });
    }, { rootMargin: '320px' });
    observer.observe(stage);
    return () => {
      controller.abort();
      observer.disconnect();
      dispose?.();
    };
  }, []);

  useEffect(() => {
    if (phase !== 'tearing') return;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => setPhase('revealed'), reducedMotion ? 0 : 570);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'sealed') tearButton.current?.focus({ preventScroll: true });
    if (phase === 'revealed') revealTitle.current?.focus({ preventScroll: true });
    if (phase === 'browse' && selected !== null) packButtons.current[selected]?.focus({ preventScroll: true });
  }, [phase, selected]);

  function choose(index) {
    cancelAnimationFrame(orbitFrame.current);
    orbitTarget.current = null;
    moveOrbit(0);
    setImageReady(false);
    setSelected(index);
    setCenter(index);
    setPhase('sealed');
    const certificate = new Image();
    certificate.src = media(achievements[index].image);
  }

  function moveOrbit(next) {
    orbitOffset.current = next;
    setOffset(next);
  }

  function settleOrbit(target) {
    cancelAnimationFrame(orbitFrame.current);
    orbitTarget.current = target;
    const from = orbitOffset.current;
    const start = performance.now();
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420;

    function animate(now) {
      const fraction = duration ? Math.min(1, (now - start) / duration) : 1;
      if (fraction < 1) {
        moveOrbit(from + (target - from) * (1 - (1 - fraction) ** 3));
        orbitFrame.current = requestAnimationFrame(animate);
      } else {
        setCenter((index) => wrap(index + target));
        moveOrbit(0);
        orbitTarget.current = null;
      }
    }

    orbitFrame.current = requestAnimationFrame(animate);
  }

  function stepOrbit(direction) {
    settleOrbit((orbitTarget.current ?? Math.round(orbitOffset.current)) + direction);
  }

  function grabWheel(event) {
    if (phase !== 'browse' || !event.isPrimary || event.button !== 0) return;
    dragged.current = false;
    cancelAnimationFrame(orbitFrame.current);
    orbitTarget.current = null;
    wheelDrag.current = { id: event.pointerId, x: event.clientX, step: Math.max(56, event.currentTarget.clientWidth * .105), offset: orbitOffset.current };
  }

  function turnWheel(event) {
    const start = wheelDrag.current;
    if (start?.id !== event.pointerId) return;
    const distance = start.x - event.clientX;
    if (!dragged.current && Math.abs(distance) < 8) return;
    if (!dragged.current) event.currentTarget.setPointerCapture(event.pointerId);
    dragged.current = true;
    moveOrbit(start.offset + distance / start.step);
  }

  function releaseWheel(event) {
    const start = wheelDrag.current;
    if (start?.id !== event.pointerId) return;
    if (event.type === 'lostpointercapture' && event.target !== event.currentTarget) return;
    wheelDrag.current = null;
    const position = dragged.current && event.type === 'pointerup'
      ? start.offset + (start.x - event.clientX) / start.step
      : orbitOffset.current;
    settleOrbit(Math.round(position));
  }

  function reset() {
    drag.current = null;
    setProgress(0);
    setPhase('browse');
  }

  function tear(direction = 1) {
    if (phase !== 'sealed') return;
    drag.current = null;
    setProgress(direction);
    setPhase('tearing');
  }

  function grabSeal(event) {
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, distance: event.currentTarget.offsetWidth * .65 };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pullSeal(event) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    const pulled = (event.clientX - start.x) / start.distance;
    if (Math.abs(pulled) >= 1) tear(Math.sign(pulled));
    else setProgress(pulled);
  }

  function releaseSeal(event) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setProgress(0);
  }

  return (
    <section id="hall-of-fame" className="honors section" aria-labelledby="honors-title">
      <div className="shell">
        <div className="honors-intro" data-scroll-fragment>
          <Heading className="page-heading" id="honors-title">Hall of <em>Fame.</em></Heading>
          <p>Selected awards, competitions, and certifications.</p>
        </div>

        <div ref={stageRef} className="hall-stage" data-phase={phase} onKeyDown={(event) => {
          if (event.key === 'Escape' && phase !== 'browse') reset();
          if (phase === 'browse' && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
            event.preventDefault();
            stepOrbit(event.key === 'ArrowRight' ? 1 : -1);
          }
        }}>
          <div className="hall-pack-layer" aria-hidden="true">
            <canvas ref={canvasRef} className="hall-pack-canvas" />
          </div>
          <ul ref={wheelRef} className="hall-packs" aria-label="Certificate packs" data-dragging={offset !== 0}
            onPointerDown={grabWheel} onPointerMove={turnWheel} onPointerUp={releaseWheel}
            onPointerCancel={releaseWheel} onLostPointerCapture={releaseWheel}>
            {achievements.map((achievement, index) => {
              const angle = (index - center - offset) * 2 * Math.PI / packCount;
              const depth = (1 - Math.cos(angle)) / 2;
              const design = packDesigns[index];
              return (
              <li className="hall-pack-slot" key={achievement.image} data-selected={phase !== 'browse' && selected === index}
                data-theme={design.theme} data-effect={index} data-front={index === wrap(center + Math.round(offset))}
                style={{
                  '--foil': design.foil, '--tear': selected === index ? Math.abs(progress) : 0,
                  '--tear-side': Math.sign(progress) || 1,
                  '--x': Math.sin(angle), '--depth': depth,
                  '--yaw': `${Math.sin(angle) * -48}deg`, '--roll': `${Math.sin(angle) * 8}deg`,
                  '--layer': Math.round((1 - depth) * 100),
                  '--holo-shift': `${50 - Math.sin(angle) * 48}%`,
                }}>
                <button className="hall-pack-button" type="button" ref={(element) => { packButtons.current[index] = element; }}
                  tabIndex={phase === 'browse' ? 0 : -1} aria-hidden={phase !== 'browse' || undefined}
                  aria-label={`Select ${achievement.title}, ${achievement.distinction}`} onClick={(event) => {
                    if (!dragged.current || event.detail === 0) choose(index);
                  }}>
                  <Pack design={design} item={achievement} />
                </button>
                {selected === index && phase === 'sealed' && (
                  <button ref={tearButton} className="hall-tear" type="button" aria-label="Tear seal" aria-describedby="hall-instructions"
                    onPointerDown={grabSeal} onPointerMove={pullSeal} onPointerUp={releaseSeal}
                    onPointerCancel={releaseSeal} onLostPointerCapture={releaseSeal}
                    onClick={(event) => { if (event.detail === 0) tear(); }}>
                    <span className="hall-swipe-track" aria-hidden="true"><i /></span>
                  </button>
                )}
              </li>
              );
            })}
          </ul>

          {phase === 'revealed' && (
            <article className="hall-reveal" style={{ '--foil': packDesigns[selected].foil }}>
              <figure className="hall-certificate" data-ready={imageReady}>
                <img src={media(item.image)} alt={`${item.distinction} certificate for ${item.title}`} onLoad={() => setImageReady(true)} />
              </figure>
              <h3 ref={revealTitle} tabIndex={-1}>{item.title}</h3>
              <p>{item.distinction} · {item.issuer} · {item.date}</p>
              <a href={media(item.image)} target="_blank" rel="noopener noreferrer">View full certificate ↗</a>
            </article>
          )}

          <div className="hall-stage-controls">
            <p id="hall-instructions" aria-live="polite">
              {phase === 'browse' && 'Swipe or drag to rotate. Select a pack to open it.'}
              {phase === 'sealed' && <span className="sr-only">Swipe along the dotted line or press Enter to tear the wrapper.</span>}
            </p>
            {phase === 'browse' && <div className="hall-wheel-controls">
              <button type="button" aria-label="Previous pack" onClick={() => stepOrbit(-1)}>←</button>
              <span aria-live="polite">{packDesigns[center].name} · {achievements[center].distinction}</span>
              <button type="button" aria-label="Next pack" onClick={() => stepOrbit(1)}>→</button>
            </div>}
            {phase !== 'browse' && phase !== 'tearing' && (
              <button className="hall-reset" type="button" onClick={reset}>← Choose another pack</button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
