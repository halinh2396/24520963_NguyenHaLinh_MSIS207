export const DEFAULT_FOCUS_TRACKS = [
  {
    id: 'focus-track-01',
    title: 'Deep Focus Sine (220 Hz)',
    frequency: 220,
    durationSec: 2.0,
    url: null,
  },
  {
    id: 'focus-track-02',
    title: 'UIT Study Chime (330 Hz)',
    frequency: 330,
    durationSec: 2.0,
    url: null,
  },
  {
    id: 'focus-track-03',
    title: 'MSIS207 Flow State (440 Hz)',
    frequency: 440,
    durationSec: 2.0,
    url: null,
  },
  {
    id: 'focus-track-04',
    title: 'Calm Recall Tone (528 Hz)',
    frequency: 528,
    durationSec: 2.0,
    url: null,
  },
];

/**
 * Generate an offline Web Audio synth buffer with smooth fade-in/out.
 * Avoids external MP3 network or CORS failures.
 *
 * @param {AudioContext} audioContext
 * @param {{ frequency?: number, durationSec?: number }} [options]
 * @returns {AudioBuffer}
 */
export function createSynthBuffer(audioContext, { frequency = 440, durationSec = 2.0 } = {}) {
  const sampleRate = audioContext.sampleRate || 44100;
  const frameCount = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = audioContext.createBuffer(1, frameCount, sampleRate);
  const channelData = buffer.getChannelData(0);
  const fadeSamples = Math.min(Math.floor(sampleRate * 0.08), Math.floor(frameCount / 4));

  for (let i = 0; i < frameCount; i++) {
    const t = i / sampleRate;
    const fundamental = Math.sin(2 * Math.PI * frequency * t);
    const overtone = 0.25 * Math.sin(2 * Math.PI * (frequency * 1.5) * t);

    let envelope = 1;
    if (i < fadeSamples) {
      envelope = i / fadeSamples;
    } else if (i > frameCount - fadeSamples) {
      envelope = (frameCount - i) / fadeSamples;
    }

    channelData[i] = (fundamental + overtone) * 0.25 * envelope;
  }

  return buffer;
}

/**
 * Concurrent FIFO Audio Task Queue with AbortController cancellation
 * and explicit AudioBufferSourceNode cleanup.
 */
export class AudioTaskQueue {
  /**
   * @param {{
   *   onStateChange?: (snapshot: object) => void,
   *   createAudioContext?: () => AudioContext,
   *   fetchImpl?: typeof fetch
   * }} [options]
   */
  constructor({ onStateChange = () => {}, createAudioContext, fetchImpl } = {}) {
    this.queueName = "Linh's Focus Audio Queue (24520963)";
    this.onStateChange = onStateChange;
    this.createAudioContext =
      createAudioContext ??
      (() => {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        return new AudioCtx();
      });
    this.fetchImpl = fetchImpl ?? ((...args) => globalThis.fetch(...args));

    this.queue = [];
    this.currentTask = null;
    this.audioContext = null;
    this.analyser = null;
    this.activeSource = null;
    this.activeResolve = null;
    this.isProcessing = false;
  }

  /**
   * Lazily initialize AudioContext and AnalyserNode.
   *
   * @returns {Promise<AudioContext>}
   */
  async ensureAudioGraph() {
    if (!this.audioContext) {
      this.audioContext = this.createAudioContext();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.connect(this.audioContext.destination);
    }

    if (this.audioContext.state === 'suspended' && typeof this.audioContext.resume === 'function') {
      await this.audioContext.resume();
    }

    return this.audioContext;
  }

  /**
   * Return the active AnalyserNode for visualizers.
   *
   * @returns {AnalyserNode | null}
   */
  getAnalyserNode() {
    return this.analyser;
  }

  /**
   * Return a read-only snapshot of the queue state.
   */
  getSnapshot() {
    return {
      queueName: this.queueName,
      status: this.currentTask?.status ?? 'IDLE',
      currentTrack: this.currentTask?.track ?? null,
      queue: [...this.queue],
    };
  }

  notify() {
    this.onStateChange(this.getSnapshot());
  }

  /**
   * Add a track to the end of the FIFO queue and start playback if idle.
   *
   * @param {{ id?: string, title: string, frequency?: number, durationSec?: number, url?: string | null }} track
   */
  enqueue(track) {
    const fallbackId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `track-${Date.now()}-${performance.now().toString(36)}`;
    const normalizedTrack = {
      id: track.id ?? fallbackId,
      title: track.title ?? 'Untitled Tone',
      frequency: track.frequency ?? 440,
      durationSec: track.durationSec ?? 2.0,
      url: track.url ?? null,
    };

    this.queue.push(normalizedTrack);
    this.notify();

    if (!this.isProcessing) {
      void this.processNext();
    }
  }

  /**
   * Stop and disconnect the active AudioBufferSourceNode cleanly.
   */
  cleanupSource() {
    if (this.activeSource) {
      this.activeSource.onended = null;
      try {
        this.activeSource.stop();
      } catch {
        // Source may already be stopped.
      }
      try {
        this.activeSource.disconnect();
      } catch {
        // Source may already be disconnected.
      }
      this.activeSource = null;
    }

    if (this.activeResolve) {
      const resolve = this.activeResolve;
      this.activeResolve = null;
      resolve();
    }
  }

  /**
   * Cancel only the currently loading or playing track and move to the next queued item.
   */
  cancelCurrent() {
    if (!this.currentTask) {
      return;
    }
    this.currentTask.controller.abort();
    this.cleanupSource();
    this.notify();
  }

  /**
   * Clear all pending tracks and cancel the current track.
   */
  cancelAll() {
    this.queue = [];
    this.cancelCurrent();
    this.notify();
  }

  /**
   * Decode an audio track from URL (with AbortSignal) or fall back to synth buffer.
   *
   * @param {AudioContext} audioContext
   * @param {object} track
   * @param {AbortSignal} signal
   * @returns {Promise<AudioBuffer>}
   */
  async loadTrackBuffer(audioContext, track, signal) {
    if (track.url) {
      try {
        const response = await this.fetchImpl(track.url, { signal });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        if (signal.aborted) {
          throw new DOMException('Aborted', 'AbortError');
        }
        return await audioContext.decodeAudioData(arrayBuffer);
      } catch (err) {
        if (err?.name === 'AbortError' || signal.aborted) {
          throw err;
        }
        // Offline / CORS fallback to built-in synth buffer
      }
    }

    return createSynthBuffer(audioContext, {
      frequency: track.frequency,
      durationSec: track.durationSec,
    });
  }

  /**
   * Process the next track in strict FIFO order.
   */
  async processNext() {
    if (this.isProcessing || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;
    const track = this.queue.shift();
    const controller = new AbortController();
    this.currentTask = { track, controller, status: 'LOADING' };
    this.notify();

    try {
      const audioContext = await this.ensureAudioGraph();
      if (controller.signal.aborted) {
        return;
      }

      const audioBuffer = await this.loadTrackBuffer(audioContext, track, controller.signal);
      if (controller.signal.aborted) {
        return;
      }

      this.cleanupSource();

      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.analyser);
      this.activeSource = source;
      this.currentTask.status = 'PLAYING';
      this.notify();

      await new Promise((resolve) => {
        this.activeResolve = resolve;
        source.onended = () => {
          this.activeResolve = null;
          resolve();
        };
        source.start(0);
      });
    } catch (err) {
      if (err?.name !== 'AbortError') {
        console.error('AudioTaskQueue playback error:', err);
      }
    } finally {
      this.cleanupSource();
      this.currentTask = null;
      this.isProcessing = false;
      this.notify();

      if (this.queue.length > 0) {
        void this.processNext();
      }
    }
  }
}
