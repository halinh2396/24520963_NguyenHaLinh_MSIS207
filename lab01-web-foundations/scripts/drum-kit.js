'use strict';

const activeVoices = new Set();
const ACTIVE_DURATION_MS = 100;

function playSound(key) {
  if (typeof key !== 'string' || key.length === 0) {
    return;
  }

  const normalizedKey = key.toLowerCase();
  const pad = document.querySelector(`.drum-pad[data-key="${CSS.escape(normalizedKey)}"]`);
  if (!pad) {
    return;
  }

  const soundSrc = pad.dataset.sound;
  if (!soundSrc) {
    return;
  }

  const audio = new Audio(soundSrc);
  activeVoices.add(audio);

  const cleanup = () => {
    activeVoices.delete(audio);
  };

  audio.addEventListener('ended', cleanup);
  audio.addEventListener('error', cleanup);
  audio.play().catch(cleanup);

  pad.classList.add('active');
  window.setTimeout(() => {
    pad.classList.remove('active');
  }, ACTIVE_DURATION_MS);
}

function stopAllSounds() {
  for (const audio of activeVoices) {
    audio.pause();
    audio.currentTime = 0;
  }
  activeVoices.clear();
}

function initDrumKit() {
  const pads = document.querySelectorAll('.drum-pad');

  for (const pad of pads) {
    pad.addEventListener('click', () => {
      playSound(pad.dataset.key);
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat) {
      return;
    }
    playSound(e.key);
  });
}

initDrumKit();
