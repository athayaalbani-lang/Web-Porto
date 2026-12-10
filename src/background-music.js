import { media } from './media.js';

const preferenceKey = 'portfolio-background-music-session';
const listeners = new Set();
const player = typeof Audio === 'undefined' ? null : new Audio(media('backsound.mpeg'));
let enabled = true;
let playbackStatus = player ? 'starting' : 'unavailable';

try {
  enabled = sessionStorage.getItem(preferenceKey) !== 'off';
} catch {
  // Background music stays enabled if the browser cannot save preferences.
}

if (player) {
  player.loop = true;
  player.autoplay = true;
  player.preload = 'auto';
  player.volume = 0.2;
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
  if (document.hidden) return;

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
  enabled = Boolean(nextEnabled);
  try { sessionStorage.setItem(preferenceKey, enabled ? 'on' : 'off'); } catch {}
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
  window.addEventListener('pointerdown', play, { capture: true });
  window.addEventListener('keydown', play, { capture: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });
}
