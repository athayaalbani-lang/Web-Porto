import clipUrl from './glitch-transition.mp3';
import alternateClipUrl from './glitch-transition-alt.mp3';
import { media } from './media.js';

const AudioEngine = window.AudioContext ?? window.webkitAudioContext;
const preferenceKey = 'portfolio-glitch-audio-session';
const listeners = new Set();
let enabled = Boolean(AudioEngine);
let context;
let output;
const clips = [{ url: clipUrl }, { url: alternateClipUrl, maxDuration: 1.25 }];
const gateClip = { url: media('audio/hall-gate.mp3') };
let nextClip = 0;
let currentSource;
let currentEnvelope;
let currentDirection;
let startedAt = 0;
let gateSource;
let pendingGateUntil = 0;

try {
  enabled = Boolean(AudioEngine) && sessionStorage.getItem(preferenceKey) !== 'off';
} catch {
  // Audio remains available for the current page when preferences cannot be saved.
}

export const supportsGlitchAudio = Boolean(AudioEngine);
export const glitchAudioEnabled = () => enabled;

export function setGlitchAudioOrder(alternate) {
  nextClip = alternate ? 1 : 0;
}

export function subscribeGlitchAudio(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function unlockGlitchAudio() {
  if (!enabled || !AudioEngine) return false;
  try {
    if (!context) {
      context = new AudioEngine();
      output = context.createGain();
      output.gain.value = 0;
      output.connect(context.destination);
    }
    if (context.state !== 'running') await context.resume();
    if (!enabled) return false;
    output.gain.setTargetAtTime(.24, context.currentTime, .008);
    clips.forEach(loadSample);
    if (pendingGateUntil > Date.now()) {
      pendingGateUntil = 0;
      playGateAudio();
    }
    return context.state === 'running';
  } catch {
    return false;
  }
}

function loadSample(clip) {
  if (clip.buffer) return Promise.resolve();
  clip.loading ??= fetch(clip.url)
    .then((response) => {
      if (!response.ok) throw new Error('Glitch audio unavailable');
      return response.arrayBuffer();
    })
    .then((bytes) => context.decodeAudioData(bytes))
    .then((buffer) => { clip.buffer = buffer; })
    .catch(() => {})
    .finally(() => { clip.loading = undefined; });
  return clip.loading;
}

export function playGlitchAudio(direction) {
  if (!enabled || context?.state !== 'running' || document.hidden) return;
  const now = context.currentTime;
  if (currentSource && (!direction || direction === currentDirection || now - startedAt < .26)) return;
  const clipIndex = clips[nextClip].buffer ? nextClip : 1 - nextClip;
  const clip = clips[clipIndex];
  if (!clip.buffer) return;

  const start = currentSource ? now + .025 : now;
  if (currentSource) {
    const gain = currentEnvelope.gain;
    if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(now);
    else gain.cancelScheduledValues(now);
    gain.linearRampToValueAtTime(0, start);
    currentSource.stop(start);
  }
  const duration = Math.min(clip.buffer.duration, clip.maxDuration ?? Infinity);
  const source = context.createBufferSource();
  source.buffer = clip.buffer;
  const envelope = context.createGain();
  envelope.gain.setValueAtTime(1, start);
  envelope.gain.setValueAtTime(1, start + Math.max(0, duration - .09));
  envelope.gain.linearRampToValueAtTime(0, start + duration);
  source.connect(envelope);
  envelope.connect(output);
  source.addEventListener('ended', () => {
    source.disconnect();
    envelope.disconnect();
    if (currentSource === source) currentSource = currentEnvelope = undefined;
  }, { once: true });
  currentSource = source;
  currentEnvelope = envelope;
  currentDirection = direction;
  startedAt = start;
  source.start(start, 0, duration);
  nextClip = 1 - clipIndex;
}

export async function playGateAudio() {
  if (!enabled || !AudioEngine) return;
  if (context?.state !== 'running') {
    pendingGateUntil = Date.now() + 2200;
    return;
  }
  await loadSample(gateClip);
  if (!enabled || context?.state !== 'running' || !gateClip.buffer) return;

  const source = context.createBufferSource();
  const envelope = context.createGain();
  source.buffer = gateClip.buffer;
  envelope.gain.value = .9;
  source.connect(envelope);
  envelope.connect(output);
  source.addEventListener('ended', () => {
    source.disconnect();
    envelope.disconnect();
    if (gateSource === source) gateSource = undefined;
  }, { once: true });
  gateSource = source;
  source.start();
}

export async function setGlitchAudioEnabled(nextEnabled) {
  if (!AudioEngine) return;
  enabled = Boolean(nextEnabled);
  try { sessionStorage.setItem(preferenceKey, enabled ? 'on' : 'off'); } catch {}
  for (const listener of listeners) listener();

  if (!enabled) {
    pendingGateUntil = 0;
    if (output) output.gain.setTargetAtTime(0, context.currentTime, .008);
    currentSource?.stop();
    gateSource?.stop();
    currentSource = currentEnvelope = undefined;
    gateSource = undefined;
    return;
  }
  if (await unlockGlitchAudio()) {
    await loadSample(clips[nextClip]);
    playGlitchAudio();
  }
}

export async function toggleGlitchAudio() {
  return setGlitchAudioEnabled(!enabled);
}
