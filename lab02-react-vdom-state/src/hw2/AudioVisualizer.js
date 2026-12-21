import { createElement, renderToDOM } from '../core/vdom.js';
import { resetCursor, setRenderer, useState } from '../core/state.js';
import { setupEventDelegation } from '../core/events.js';
import { AudioTaskQueue, DEFAULT_FOCUS_TRACKS } from './AudioTaskQueue.js';

/**
 * Draw one frame of frequency bars onto the canvas without touching VDOM state.
 *
 * @param {HTMLCanvasElement | null} canvas
 * @param {AnalyserNode | null} analyser
 */
function drawFrequencyBars(canvas, analyser) {
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  const width = canvas.width;
  const height = canvas.height;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, height);

  if (!analyser) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Audio visualizer idle — enqueue a track to start', width / 2, height / 2);
    return;
  }

  if (analyser.fftSize !== 256) {
    analyser.fftSize = 256;
  }

  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);
  analyser.getByteFrequencyData(dataArray);

  const barCount = Math.min(48, bufferLength);
  const gap = 3;
  const barWidth = Math.max(4, Math.floor((width - gap * (barCount - 1)) / barCount));

  for (let i = 0; i < barCount; i++) {
    const value = dataArray[i] / 255;
    const barHeight = Math.max(4, Math.round(value * (height - 20)));
    const x = i * (barWidth + gap);
    const y = height - barHeight;

    ctx.fillStyle = value > 0.6 ? '#38bdf8' : '#2563eb';
    ctx.fillRect(x, y, barWidth, barHeight);
  }
}

/**
 * Pure view component for the HW2 FIFO Audio Visualizer.
 *
 * @param {{
 *   snapshot: { queueName: string, status: string, currentTrack: object | null, queue: object[] },
 *   selectedPresetIndex: number,
 *   onSelectPreset: (idx: number) => void,
 *   onEnqueue: () => void,
 *   onPlayOrNext: () => void,
 *   onCancelActive: () => void,
 *   onClearQueue: () => void
 * }} props
 */
export function AudioVisualizerView({
  snapshot,
  selectedPresetIndex,
  onSelectPreset,
  onEnqueue,
  onPlayOrNext,
  onCancelActive,
  onClearQueue,
}) {
  return createElement(
    'main',
    { className: 'visualizer-main', 'aria-labelledby': 'visualizer-title' },
    createElement(
      'header',
      { className: 'visualizer-header' },
      createElement('h1', { id: 'visualizer-title' }, snapshot.queueName),
      createElement(
        'p',
        { className: 'visualizer-subtitle' },
        'Concurrent FIFO Audio Queue with 60fps Canvas Analyser'
      ),
      createElement(
        'p',
        { className: 'visualizer-status', 'aria-live': 'polite' },
        snapshot.currentTrack
          ? `Status: ${snapshot.status} — ${snapshot.currentTrack.title}`
          : `Status: ${snapshot.status} — No active track`
      )
    ),
    createElement(
      'section',
      { className: 'visualizer-canvas-section', 'aria-label': 'Audio Frequency Visualizer' },
      createElement('canvas', {
        id: 'audio-visualizer-canvas',
        className: 'visualizer-canvas',
        width: '640',
        height: '200',
        'aria-label': 'Real-time audio frequency bars',
      })
    ),
    createElement(
      'section',
      { className: 'visualizer-controls', 'aria-label': 'Queue Controls' },
      createElement('label', { for: 'track-preset-select' }, 'Track Preset'),
      createElement(
        'select',
        {
          id: 'track-preset-select',
          className: 'track-select',
          value: String(selectedPresetIndex),
          onChange: (event) => onSelectPreset(Number(event.target.value)),
        },
        ...DEFAULT_FOCUS_TRACKS.map((track, idx) =>
          createElement(
            'option',
            { key: track.id, value: String(idx) },
            track.title
          )
        )
      ),
      createElement(
        'button',
        { type: 'button', className: 'viz-btn viz-btn-primary', onClick: onEnqueue },
        'Enqueue Track'
      ),
      createElement(
        'button',
        { type: 'button', className: 'viz-btn viz-btn-secondary', onClick: onPlayOrNext },
        snapshot.currentTrack ? 'Next Track' : 'Play'
      ),
      createElement(
        'button',
        {
          type: 'button',
          className: 'viz-btn viz-btn-warning',
          disabled: !snapshot.currentTrack,
          onClick: onCancelActive,
        },
        'Cancel Active'
      ),
      createElement(
        'button',
        {
          type: 'button',
          className: 'viz-btn viz-btn-danger',
          disabled: !snapshot.currentTrack && snapshot.queue.length === 0,
          onClick: onClearQueue,
        },
        'Clear Queue'
      )
    ),
    createElement(
      'section',
      { className: 'visualizer-queue-section', 'aria-label': 'Queued Tracks' },
      createElement('h2', null, `Pending FIFO Queue (${snapshot.queue.length})`),
      snapshot.queue.length === 0
        ? createElement('p', { className: 'queue-empty' }, 'Queue is empty.')
        : createElement(
            'ul',
            { className: 'queue-list' },
            ...snapshot.queue.map((track) =>
              createElement(
                'li',
                { key: track.id, className: 'queue-item' },
                createElement('span', { className: 'queue-title' }, track.title),
                createElement(
                  'span',
                  { className: 'queue-meta' },
                  `${track.frequency} Hz • ${track.durationSec}s`
                )
              )
            )
          )
    )
  );
}

/**
 * Mount the HW2 AudioVisualizer into a root container and return an unmount cleanup function.
 *
 * @param {HTMLElement} rootContainer
 * @returns {() => void}
 */
export function mountAudioVisualizer(rootContainer) {
  if (!rootContainer) {
    return () => {};
  }

  const cleanupDelegation = setupEventDelegation(rootContainer);
  let rafId = null;
  let presetCounter = 0;

  let latestSnapshot = {
    queueName: "Linh's Focus Audio Queue (24520963)",
    status: 'IDLE',
    currentTrack: null,
    queue: [],
  };

  let setSnapshotState = null;

  const queue = new AudioTaskQueue({
    onStateChange: (snapshot) => {
      latestSnapshot = snapshot;
      if (setSnapshotState) {
        setSnapshotState(snapshot);
      }
      if (snapshot.status === 'IDLE' && snapshot.queue.length === 0) {
        stopAnimationLoop();
        const canvas = rootContainer.querySelector('#audio-visualizer-canvas');
        drawFrequencyBars(canvas, null);
      } else {
        startAnimationLoop();
      }
    },
  });

  function startAnimationLoop() {
    if (rafId !== null) {
      return;
    }

    const tick = () => {
      const canvas = rootContainer.querySelector('#audio-visualizer-canvas');
      drawFrequencyBars(canvas, queue.getAnalyserNode());
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
  }

  function stopAnimationLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function AudioVisualizerHost() {
    const [snapshot, setSnapshot] = useState(latestSnapshot);
    const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
    setSnapshotState = setSnapshot;

    const enqueuePreset = (indexToEnqueue) => {
      const base = DEFAULT_FOCUS_TRACKS[indexToEnqueue] ?? DEFAULT_FOCUS_TRACKS[0];
      presetCounter++;
      queue.enqueue({
        ...base,
        id: `${base.id}-${presetCounter}`,
      });
    };

    const handlePlayOrNext = () => {
      if (queue.getSnapshot().currentTrack) {
        queue.cancelCurrent();
        return;
      }
      enqueuePreset(selectedPresetIndex);
    };

    const handleClearQueue = () => {
      stopAnimationLoop();
      queue.cancelAll();
      const canvas = rootContainer.querySelector('#audio-visualizer-canvas');
      drawFrequencyBars(canvas, null);
    };

    return createElement(AudioVisualizerView, {
      snapshot,
      selectedPresetIndex,
      onSelectPreset: setSelectedPresetIndex,
      onEnqueue: () => enqueuePreset(selectedPresetIndex),
      onPlayOrNext: handlePlayOrNext,
      onCancelActive: () => queue.cancelCurrent(),
      onClearQueue: handleClearQueue,
    });
  }

  const render = () => {
    resetCursor();
    const tree = renderToDOM(createElement(AudioVisualizerHost, null));
    rootContainer.replaceChildren(tree);

    if (rafId === null) {
      const canvas = rootContainer.querySelector('#audio-visualizer-canvas');
      drawFrequencyBars(canvas, queue.getAnalyserNode());
    }
  };

  setRenderer(render);
  render();

  return () => {
    stopAnimationLoop();
    queue.cancelAll();
    const analyser = queue.getAnalyserNode();
    if (analyser) {
      try {
        analyser.disconnect();
      } catch {
        // Analyser may already be disconnected.
      }
    }
    cleanupDelegation();
  };
}
