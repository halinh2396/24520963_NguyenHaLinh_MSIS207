/**
 * Web Audio API Drum Synthesizer for HW1 DrumMachine.
 * Synthesizes Kick, Snare, Hi-Hat, Clap, Tom, Crash, and Ride
 * and disconnects all audio nodes cleanly after playback.
 */

export const DRUM_PADS = Object.freeze([
  Object.freeze({ id: 'kick', label: 'Kick', code: 'KeyW', keyHint: 'W' }),
  Object.freeze({ id: 'snare', label: 'Snare', code: 'KeyA', keyHint: 'A' }),
  Object.freeze({ id: 'hihat', label: 'Hi-Hat', code: 'KeyS', keyHint: 'S' }),
  Object.freeze({ id: 'clap', label: 'Clap', code: 'KeyD', keyHint: 'D' }),
  Object.freeze({ id: 'tom', label: 'Tom', code: 'KeyJ', keyHint: 'J' }),
  Object.freeze({ id: 'crash', label: 'Crash', code: 'KeyK', keyHint: 'K' }),
  Object.freeze({ id: 'ride', label: 'Ride', code: 'KeyL', keyHint: 'L' }),
]);

let sharedAudioCtx = null;
let cachedNoiseBuffer = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;

  const AudioCtx = window.AudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
    cachedNoiseBuffer = null;
  }

  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }

  return sharedAudioCtx;
}

export function closeDrumAudioContext() {
  if (sharedAudioCtx && sharedAudioCtx.state !== 'closed') {
    sharedAudioCtx.close().catch(() => {});
  }
  sharedAudioCtx = null;
  cachedNoiseBuffer = null;
}

function getNoiseBuffer(ctx) {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }

  const length = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }

  cachedNoiseBuffer = buffer;
  return buffer;
}

function disconnectNodes(nodes) {
  for (const node of nodes) {
    try {
      node.disconnect();
    } catch {
      // Node may already be disconnected
    }
  }
}

function scheduleCleanup(primarySource, nodes) {
  primarySource.onended = () => {
    disconnectNodes(nodes);
  };
}

function synthKick(ctx, output, now) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

  gain.gain.setValueAtTime(1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

  osc.connect(gain);
  gain.connect(output);

  scheduleCleanup(osc, [osc, gain, output]);
  osc.start(now);
  osc.stop(now + 0.36);
}

function synthSnare(ctx, output, now) {
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(1200, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.85, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(output);

  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.exponentialRampToValueAtTime(85, now + 0.1);

  oscGain.gain.setValueAtTime(0.7, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  osc.connect(oscGain);
  oscGain.connect(output);

  scheduleCleanup(noise, [noise, filter, noiseGain, osc, oscGain, output]);
  noise.start(now);
  noise.stop(now + 0.19);
  osc.start(now);
  osc.stop(now + 0.13);
}

function synthHiHat(ctx, output, now) {
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(7000, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.55, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(output);

  scheduleCleanup(noise, [noise, filter, gain, output]);
  noise.start(now);
  noise.stop(now + 0.09);
}

function synthClap(ctx, output, now) {
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1350, now);
  filter.Q.setValueAtTime(1.4, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.9, now + 0.01);
  gain.gain.linearRampToValueAtTime(0.15, now + 0.025);
  gain.gain.linearRampToValueAtTime(0.85, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(output);

  scheduleCleanup(noise, [noise, filter, gain, output]);
  noise.start(now);
  noise.stop(now + 0.23);
}

function synthTom(ctx, output, now) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(165, now);
  osc.frequency.exponentialRampToValueAtTime(68, now + 0.22);

  gain.gain.setValueAtTime(0.9, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

  osc.connect(gain);
  gain.connect(output);

  scheduleCleanup(osc, [osc, gain, output]);
  osc.start(now);
  osc.stop(now + 0.29);
}

function synthCrash(ctx, output, now) {
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(4200, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.7, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(output);

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const oscGain = ctx.createGain();

  osc1.type = 'square';
  osc2.type = 'square';
  osc1.frequency.setValueAtTime(312, now);
  osc2.frequency.setValueAtTime(468, now);

  oscGain.gain.setValueAtTime(0.14, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

  osc1.connect(oscGain);
  osc2.connect(oscGain);
  oscGain.connect(filter);

  scheduleCleanup(noise, [noise, filter, gain, osc1, osc2, oscGain, output]);
  noise.start(now);
  noise.stop(now + 0.86);
  osc1.start(now);
  osc1.stop(now + 0.46);
  osc2.start(now);
  osc2.stop(now + 0.46);
}

function synthRide(ctx, output, now) {
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(6200, now);
  filter.Q.setValueAtTime(1.8, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.45, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(output);

  const bell1 = ctx.createOscillator();
  const bell2 = ctx.createOscillator();
  const bellGain = ctx.createGain();

  bell1.type = 'sine';
  bell2.type = 'triangle';
  bell1.frequency.setValueAtTime(587, now);
  bell2.frequency.setValueAtTime(880, now);

  bellGain.gain.setValueAtTime(0.22, now);
  bellGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

  bell1.connect(bellGain);
  bell2.connect(bellGain);
  bellGain.connect(output);

  scheduleCleanup(noise, [noise, filter, noiseGain, bell1, bell2, bellGain, output]);
  noise.start(now);
  noise.stop(now + 0.56);
  bell1.start(now);
  bell1.stop(now + 0.49);
  bell2.start(now);
  bell2.stop(now + 0.49);
}

const SYNTH_BY_ID = Object.freeze({
  kick: synthKick,
  snare: synthSnare,
  hihat: synthHiHat,
  clap: synthClap,
  tom: synthTom,
  crash: synthCrash,
  ride: synthRide,
});

/**
 * Triggers a synthesized drum sound by pad ID.
 * @param {string} padId
 * @param {number} [volume=0.8]
 * @returns {boolean}
 */
export function playDrumSound(padId, volume = 0.8) {
  const synthFn = SYNTH_BY_ID[padId];
  if (!synthFn) return false;

  const ctx = getAudioContext();
  if (!ctx) return false;

  const clampedVolume = Math.min(1, Math.max(0, Number.isFinite(volume) ? volume : 0.8));
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(clampedVolume, ctx.currentTime);
  masterGain.connect(ctx.destination);

  synthFn(ctx, masterGain, ctx.currentTime);
  return true;
}
