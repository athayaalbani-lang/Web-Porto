import { media } from './media.js';

const preferenceKey = 'portfolio-background-music-session';
const persistentKey = 'portfolio-background-music';
const listeners = new Set();
const player = typeof Audio === 'undefined' ? null : new Audio(media('backsound.mpeg'));
let enabled = readPreference();
let playbackStatus = player ? 'starting' : 'unavailable';

function readPreference() {
  try {
    const saved = localStorage.getItem(persistentKey);
    if (saved !== null) return saved !== 'off';
  } catch {}
  try { return sessionStorage.getItem(preferenceKey) !== 'off'; } catch { return true; }
}

if (player) {
  player.loop = true;
  player.preload = 'auto';
  player.volume = 0.2;
  if (!enabled) playbackStatus = 'off';
}

export const supportsBackgroundMusic = Boolean(player);
export const backgroundMusicEnabled = () => enabled;
export const backgroundMusicStatus = () => playbackStatus;

export function subscribeBackgroundMusic(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function play() {
  if (!player) return;
  if (!enabled) {
    playbackStatus = 'off';
    for (const listener of listeners) listener();
    return;
  }
  if (document.hidden || !player.paused) return;

  playbackStatus = 'starting';
  for (const listener of listeners) listener();
  player.play().then(() => {
    if (enabled && !player.paused) playbackStatus = 'playing';
    for (const listener of listeners) listener();
  }).catch(() => {
    if (enabled) playbackStatus = 'blocked';
    for (const listener of listeners) listener();
  });
}

export function setBackgroundMusicEnabled(nextEnabled) {
  if (!player) return;
  const value = nextEnabled ? 'on' : 'off';
  try { localStorage.setItem(persistentKey, value); } catch {}
  try { sessionStorage.setItem(preferenceKey, value); } catch {}
  applyPreference(Boolean(nextEnabled));
}

function applyPreference(nextEnabled) {
  enabled = nextEnabled;
  for (const listener of listeners) listener();

  if (enabled) play();
  else {
    player.pause();
    playbackStatus = 'off';
    for (const listener of listeners) listener();
  }
}

if (player) {
  // Try autoplay on entry; browsers that block it are retried after the visitor's first gesture.
  play();
  function retryAfterGesture(event) {
    if (!event.target.closest?.('.site-audio-options')) play();
  }
  window.addEventListener('click', retryAfterGesture, { capture: true });
  window.addEventListener('keydown', retryAfterGesture, { capture: true });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) applyPreference(readPreference());
  });
  window.addEventListener('storage', (event) => {
    if (event.key === persistentKey) applyPreference(readPreference());
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });
}
