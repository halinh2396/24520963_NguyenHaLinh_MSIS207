import { midiToFrequency } from './pianoUtils.js';

export const MAX_POLYPHONY = 8;
const RELEASE_SECONDS = 0.04;
const STOP_MARGIN_SECONDS = 0.005;

function waitWithAbort(ms, signal) {
  if (ms <= 0) {
    return signal?.aborted
      ? Promise.reject(new DOMException('Replay aborted', 'AbortError'))
      : Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Replay aborted', 'AbortError'));
      return;
    }

    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    function onAbort() {
      clearTimeout(timerId);
      reject(new DOMException('Replay aborted', 'AbortError'));
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * 8-Voice FIFO Polyphonic Web Audio Synthesizer with Recording & Abortable Replay.
 */
export class PolyphonicSynth {
  constructor() {
    this.ctx = null;
    this.voices = new Map();
    this.waveform = 'triangle';
    this.masterVolume = 0.65;

    this.isRecording = false;
    this.recordStartTime = 0;
    this.lastEventTime = 0;
    this.activeRecordings = new Map();
    this.recordedQueue = [];
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;

    const AudioCtx = window.AudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  setWaveform(waveform) {
    this.waveform = waveform;
  }

  setMasterVolume(volume) {
    const clamped = Math.min(1, Math.max(0, Number.isFinite(volume) ? volume : 0.65));
    this.masterVolume = clamped;
  }

  /**
   * Starts a voice for the given MIDI note, stealing the oldest FIFO voice
   * when active voices reach MAX_POLYPHONY (8).
   * @param {number} midi
   * @param {number} [freqHz]
   */
  noteOn(midi, freqHz = midiToFrequency(midi)) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.voices.has(midi)) {
      this.noteOff(midi);
    }

    if (this.voices.size >= MAX_POLYPHONY) {
      const oldestMidi = this.voices.keys().next().value;
      if (oldestMidi !== undefined) {
        this.noteOff(oldestMidi);
      }
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = this.waveform;
    osc.frequency.setValueAtTime(freqHz, now);

    const peakGain = Math.max(0.001, this.masterVolume * 0.35);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.012);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Already disconnected
      }
    };

    osc.start(now);
    this.voices.set(midi, { osc, gain, freqHz, startedAt: now });

    if (this.isRecording) {
      const perfNow = performance.now();
      const deltaMs =
        this.recordedQueue.length === 0 && this.activeRecordings.size === 0
          ? 0
          : Math.max(0, Math.round(perfNow - this.lastEventTime));
      this.lastEventTime = perfNow;
      this.activeRecordings.set(midi, {
        midi,
        freqHz,
        deltaMs,
        startedAtMs: perfNow,
      });
    }
  }

  /**
   * Smoothly ramps gain down over 40ms before stopping the oscillator
   * to prevent audio popping.
   * @param {number} midi
   */
  noteOff(midi) {
    const voice = this.voices.get(midi);
    if (voice && this.ctx && this.ctx.state !== 'closed') {
      const now = this.ctx.currentTime;
      const { osc, gain } = voice;

      try {
        gain.gain.cancelScheduledValues(now);
        const currentValue = Math.max(0.0001, gain.gain.value);
        gain.gain.setValueAtTime(currentValue, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + RELEASE_SECONDS);
        osc.stop(now + RELEASE_SECONDS + STOP_MARGIN_SECONDS);
      } catch {
        // Oscillator may have already stopped
      }

      this.voices.delete(midi);
    }

    if (this.isRecording && this.activeRecordings.has(midi)) {
      const pending = this.activeRecordings.get(midi);
      this.activeRecordings.delete(midi);
      const durationMs = Math.max(60, Math.round(performance.now() - pending.startedAtMs));
      const event = Object.freeze({
        midi: pending.midi,
        freqHz: pending.freqHz,
        durationMs,
        deltaMs: pending.deltaMs,
      });
      this.recordedQueue = [...this.recordedQueue, event];
    }
  }

  stopAllNotes() {
    const activeMidis = Array.from(this.voices.keys());
    for (const midi of activeMidis) {
      this.noteOff(midi);
    }
  }

  startRecording() {
    this.recordedQueue = [];
    this.activeRecordings.clear();
    this.recordStartTime = performance.now();
    this.lastEventTime = this.recordStartTime;
    this.isRecording = true;
  }

  stopRecording() {
    const openMidis = Array.from(this.activeRecordings.keys());
    for (const midi of openMidis) {
      this.noteOff(midi);
    }
    this.isRecording = false;
    return [...this.recordedQueue];
  }

  getRecordedQueue() {
    return [...this.recordedQueue];
  }

  /**
   * Asynchronously replays a FIFO note queue at 0.5x, 1.0x, or 2.0x speed.
   * Aborts immediately when AbortSignal triggers.
   *
   * @param {readonly object[]} queue
   * @param {object} [options]
   * @param {number} [options.speed=1.0]
   * @param {AbortSignal} [options.signal]
   * @param {(midi: number) => void} [options.onNoteOn]
   * @param {(midi: number) => void} [options.onNoteOff]
   */
  async replayQueue(queue, { speed = 1.0, signal, onNoteOn, onNoteOff } = {}) {
    const safeSpeed = speed > 0 ? speed : 1.0;

    try {
      for (const item of queue) {
        if (signal?.aborted) {
          throw new DOMException('Replay aborted', 'AbortError');
        }

        const waitMs = Math.round((item.deltaMs ?? 0) / safeSpeed);
        if (waitMs > 0) {
          await waitWithAbort(waitMs, signal);
        }

        this.noteOn(item.midi, item.freqHz);
        onNoteOn?.(item.midi);

        const holdMs = Math.max(40, Math.round((item.durationMs ?? 240) / safeSpeed));
        waitWithAbort(holdMs, signal)
          .then(() => {
            this.noteOff(item.midi);
            onNoteOff?.(item.midi);
          })
          .catch(() => {
            this.noteOff(item.midi);
            onNoteOff?.(item.midi);
          });
      }

      // Wait for the final note's duration before resolving replay
      const lastItem = queue[queue.length - 1];
      if (lastItem) {
        const tailMs = Math.max(40, Math.round((lastItem.durationMs ?? 240) / safeSpeed));
        await waitWithAbort(tailMs, signal);
      }
    } catch (err) {
      this.stopAllNotes();
      if (err?.name === 'AbortError') {
        return;
      }
      throw err;
    }
  }

  dispose() {
    this.isRecording = false;
    this.activeRecordings.clear();
    this.stopAllNotes();
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close().catch(() => {});
    }
    this.ctx = null;
  }
}
