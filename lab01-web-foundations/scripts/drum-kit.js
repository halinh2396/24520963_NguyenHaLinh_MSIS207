'use strict';

const activeVoices = new Set();
const ACTIVE_DURATION_MS = 100;

let isRecording = false;
let recordStartTime = 0;
let recordedQueue = [];
let playbackTimers = [];

function clearPlaybackTimers() {
  for (const timerId of playbackTimers) {
    window.clearTimeout(timerId);
  }
  playbackTimers = [];
}

function updateRecorderUI(recordBtn, playBtn, clearBtn, statusEl, message) {
  if (recordBtn) {
    recordBtn.setAttribute('aria-pressed', String(isRecording));
    recordBtn.textContent = isRecording ? 'Stop Recording' : 'Record';
  }
  const hasBeats = recordedQueue.length > 0;
  if (playBtn) {
    playBtn.disabled = isRecording || !hasBeats;
  }
  if (clearBtn) {
    clearBtn.disabled = !isRecording && !hasBeats && playbackTimers.length === 0;
  }
  if (statusEl && typeof message === 'string') {
    statusEl.textContent = message;
  }
}

function playSound(key, shouldRecord = true) {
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

  if (isRecording && shouldRecord) {
    const offsetMs = Math.max(0, Math.round(performance.now() - recordStartTime));
    recordedQueue.push({ key: normalizedKey, offsetMs });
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
  const recordBtn = document.getElementById('record-btn');
  const playBtn = document.getElementById('play-btn');
  const clearBtn = document.getElementById('clear-btn');
  const statusEl = document.getElementById('recorder-status');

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

  if (recordBtn) {
    recordBtn.addEventListener('click', () => {
      if (!isRecording) {
        clearPlaybackTimers();
        recordedQueue = [];
        isRecording = true;
        recordStartTime = performance.now();
        updateRecorderUI(recordBtn, playBtn, clearBtn, statusEl, 'Recording... Play drum pads now.');
      } else {
        isRecording = false;
        const count = recordedQueue.length;
        const message = count > 0
          ? `Recorded ${count} hit${count === 1 ? '' : 's'}. Press Play to listen.`
          : 'Recording stopped. No hits were captured.';
        updateRecorderUI(recordBtn, playBtn, clearBtn, statusEl, message);
      }
    });
  }

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      if (isRecording || recordedQueue.length === 0) {
        return;
      }

      clearPlaybackTimers();
      let maxOffset = 0;

      for (const item of recordedQueue) {
        if (item.offsetMs > maxOffset) {
          maxOffset = item.offsetMs;
        }
        const timerId = window.setTimeout(() => {
          playSound(item.key, false);
        }, item.offsetMs);
        playbackTimers.push(timerId);
      }

      const endTimerId = window.setTimeout(() => {
        playbackTimers = [];
        updateRecorderUI(recordBtn, playBtn, clearBtn, statusEl, 'Playback finished.');
      }, maxOffset + ACTIVE_DURATION_MS);
      playbackTimers.push(endTimerId);

      updateRecorderUI(recordBtn, playBtn, clearBtn, statusEl, 'Playing recorded beat...');
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      clearPlaybackTimers();
      stopAllSounds();
      isRecording = false;
      recordedQueue = [];
      updateRecorderUI(recordBtn, playBtn, clearBtn, statusEl, 'Recorded beat cleared.');
    });
  }
}

initDrumKit();
