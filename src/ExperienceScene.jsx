import React, { useEffect, useRef, useState } from 'react';
import { experienceNotes, experienceStories } from './content.jsx';
import { media } from './media.js';
import { PhotoSlides } from './PhotoSlides.jsx';
import './experience-scene.css';

const cards = {
  rainusa: { label: 'PT Rainusa', role: 'PHP Instructor', art: '</>' },
  doko: { label: 'MMD · Doko', role: 'Outreach Team Lead', art: 'DOKO' },
  hacknusa: { label: 'HACKNUSA · 2026', role: 'Hacknusa National Team Lead', art: 'HN' },
};
const glyphs = ' .:-=+*#%@';
const cellSize = 8;

function FloatingPortrait({ standalone }) {
  const canvas = useRef(null);
  const pixels = useRef(null);
  const touchPointer = useRef(null);
  const [latched, setLatched] = useState(false);

  function samplePortrait(event) {
    const image = event.currentTarget;
    const grid = { columns: 52, rows: Math.round(52 * image.naturalHeight / image.naturalWidth) };
    const sample = document.createElement('canvas');
    sample.width = grid.columns;
    sample.height = grid.rows;
    const context = sample.getContext('2d');
    if (!context) return;
    context.drawImage(image, 0, 0, grid.columns, grid.rows);
    pixels.current = { ...grid, data: context.getImageData(0, 0, grid.columns, grid.rows).data };
  }

  function paint(event, entirePortrait = false) {
    const grid = pixels.current;
    if (!grid || !canvas.current) return;
    const layer = canvas.current;
    const bounds = layer.getBoundingClientRect();
    const x = entirePortrait ? 0 : (event.clientX - bounds.left) / bounds.width * grid.columns;
    const y = entirePortrait ? 0 : (event.clientY - bounds.top) / bounds.height * grid.rows;
    layer.width = grid.columns * cellSize;
    layer.height = grid.rows * cellSize;
    const context = layer.getContext('2d');
    if (!context) return;
    const radius = grid.columns * 0.27;
    context.font = 'bold 9px monospace';
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    for (let row = 0; row < grid.rows; row += 1) {
      for (let column = 0; column < grid.columns; column += 1) {
        const distance = Math.hypot(column + 0.5 - x, row + 0.5 - y);
        if (!entirePortrait && distance >= radius) continue;
        const offset = (row * grid.columns + column) * 4;
        const [red, green, blue, alpha] = grid.data.subarray(offset, offset + 4);
        if (alpha < 125) continue;
        const brightness = (red * 0.2126 + green * 0.7152 + blue * 0.0722) / 255;
        const glyph = glyphs[Math.min(9, 1 + Math.floor(brightness * 8))];
        const left = column * cellSize;
        const top = row * cellSize;
        context.globalAlpha = entirePortrait ? 1 : Math.min(1, (radius - distance) / 3);
        context.fillStyle = '#171917';
        context.fillRect(left, top, cellSize, cellSize);
        context.fillStyle = brightness > 0.45 ? '#d7ff3a' : '#919c73';
        context.fillText(glyph, left + cellSize / 2, top + cellSize / 2);
      }
    }
  }

  function clear() {
    const layer = canvas.current;
    layer?.getContext('2d')?.clearRect(0, 0, layer.width, layer.height);
  }

  function endTrace(event) {
    if (touchPointer.current !== event.pointerId) return;
    touchPointer.current = null;
    clear();
  }

  return (
    <div className="experience-portrait-position">
      <button
        type="button"
        className="experience-portrait"
        aria-label="Toggle ASCII portrait of Athaya"
        aria-pressed={latched}
        onPointerDown={(event) => {
          if (!event.isPrimary || !['touch', 'pen'].includes(event.pointerType)) return;
          touchPointer.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          setLatched(false);
          paint(event);
        }}
        onPointerMove={(event) => {
          if (touchPointer.current === event.pointerId || (!latched && event.pointerType === 'mouse')) paint(event);
        }}
        onPointerUp={endTrace}
        onPointerCancel={endTrace}
        onLostPointerCapture={endTrace}
        onPointerLeave={(event) => { if (!latched && event.pointerType === 'mouse') clear(); }}
        onClick={(event) => {
          if (['touch', 'pen'].includes(event.nativeEvent.pointerType) || event.nativeEvent.sourceCapabilities?.firesTouchEvents) return;
          if (!pixels.current) return;
          if (latched) clear();
          else paint(event, true);
          setLatched(!latched);
        }}
      >
        <img
          crossOrigin="anonymous"
          src={media('experience/floating-athaya.webp')}
          alt=""
          onLoad={samplePortrait}
          loading={standalone ? 'eager' : 'lazy'}
          fetchPriority={standalone ? 'high' : 'auto'}
          draggable="false"
        />
        <canvas ref={canvas} aria-hidden="true" />
      </button>
    </div>
  );
}

function ExperienceCard({ story, onOpen }) {
  const { label, role, art } = cards[story.id];
  return (
    <div className={`experience-float-position experience-float-position--${story.id}`}>
      <button type="button" className="experience-float-card" aria-haspopup="dialog" onClick={() => onOpen(story.id)}>
        <span className="experience-card-art" aria-hidden="true">
          {story.photos.length
            ? <img src={media(story.photos[0].image)} alt="" style={story.photos[0].position ? { objectPosition: story.photos[0].position } : undefined} loading="lazy" draggable="false" />
            : <strong>{art}</strong>}
        </span>
        <span className="experience-card-caption">
          <span><small>{label}</small><strong>{role}</strong></span>
          <span className="experience-card-arrow" aria-hidden="true">↗</span>
        </span>
      </button>
    </div>
  );
}

const experienceHash = (id) => `#experience/${id}`;
const readStory = () => experienceStories.find(({ id }) => location.hash === experienceHash(id))?.id ?? null;

export function ExperienceScene({ heading: Heading = 'h2', ready }) {
  const standalone = Heading === 'h1';
  const [selected, setSelected] = useState(readStory);
  const dialog = useRef(null);
  const opener = useRef(null);
  const story = experienceStories.find(({ id }) => id === selected);

  useEffect(() => {
    const onHashChange = () => setSelected(readStory());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const modal = dialog.current;
    if (ready && selected && !modal.open) modal.showModal();
    if (!selected && modal.open) modal.close();
  }, [ready, selected]);

  function openStory(id) {
    opener.current = document.activeElement;
    history.replaceState(history.state, '', experienceHash(id));
    setSelected(id);
  }

  function closeStory() {
    if (readStory()) {
      const closedUrl = standalone ? `${location.pathname}${location.search}` : '#experience';
      history.replaceState(history.state, '', closedUrl);
    }
    setSelected(null);
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  }

  function shiftStage(event) {
    if (event.pointerType === 'touch') return;
    const stage = event.currentTarget;
    const { left, top, width, height } = stage.getBoundingClientRect();
    stage.style.setProperty('--orbit-x', `${(event.clientX - left) / width - 0.5}`);
    stage.style.setProperty('--orbit-y', `${(event.clientY - top) / height - 0.5}`);
  }

  return (
    <section id="experience" className="experience-scene" aria-labelledby="experience-title">
      <div className="experience-stage" onPointerMove={shiftStage} onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty('--orbit-x');
        event.currentTarget.style.removeProperty('--orbit-y');
      }}>
        <header className="experience-scene-heading" data-scroll-fragment={standalone ? undefined : ''}>
          <Heading id="experience-title">Experience<span>.</span></Heading>
          <p>Teaching, outreach &amp; campus life</p>
        </header>
        <div className="experience-orbits" aria-hidden="true" />
        <div className="experience-shadow" aria-hidden="true" />
        <FloatingPortrait standalone={standalone} />
        <div className="experience-float-cards">
          {experienceStories.map((item) => <ExperienceCard key={item.id} story={item} onOpen={openStory} />)}
        </div>
        <p className="experience-stage-hint">Open a card to explore</p>
      </div>
      <div className="shell experience-scene-notes">{experienceNotes}</div>
      <dialog ref={dialog} className="experience-modal" aria-labelledby="experience-modal-title" onClose={closeStory}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}>
        {story && (
          <div className="experience-modal-body" key={story.id}>
            <div className="experience-modal-bar">
              <h2 id="experience-modal-title">{cards[story.id].role}</h2>
              <button type="button" aria-label="Close experience" onClick={() => dialog.current.close()}>×</button>
            </div>
            <div className="experience-caption">
              <p className="experience-meta">{story.context}</p>
              <p className="experience-date">{story.date}</p>
            </div>
            <div className="experience-copy">{story.content}</div>
            {story.photos.length > 0 && <PhotoSlides photos={story.photos} label={`${story.context} photos`} />}
          </div>
        )}
      </dialog>
    </section>
  );
}
