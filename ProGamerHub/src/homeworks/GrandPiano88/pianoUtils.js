/**
 * GrandPiano88 — 88-Key Programmatic Generator & Demo Preset
 * Range: A0 (MIDI 21) to C8 (MIDI 108) -> 52 white keys + 36 black keys.
 */

const NOTE_NAMES = Object.freeze([
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
]);

const BLACK_NOTE_INDICES = new Set([1, 3, 6, 8, 10]);

export const MIN_MIDI = 21; // A0
export const MAX_MIDI = 108; // C8
export const TOTAL_KEYS = MAX_MIDI - MIN_MIDI + 1; // 88

/**
 * Computes equal-temperament frequency in Hz for a MIDI note number.
 * @param {number} midi
 * @returns {number}
 */
export function midiToFrequency(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}

/**
 * Generates all 88 piano keys programmatically without hardcoding.
 * @returns {readonly object[]}
 */
export function generate88PianoKeys() {
  let whiteCount = 0;

  return Object.freeze(
    Array.from({ length: TOTAL_KEYS }, (_, index) => {
      const midi = MIN_MIDI + index;
      const semitone = midi % 12;
      const octave = Math.floor(midi / 12) - 1;
      const pitchClass = NOTE_NAMES[semitone];
      const isBlack = BLACK_NOTE_INDICES.has(semitone);
      const freqHz = midiToFrequency(midi);
      const noteName = `${pitchClass}${octave}`;

      const whiteIndex = isBlack ? whiteCount - 1 : whiteCount;
      if (!isBlack) {
        whiteCount += 1;
      }

      return Object.freeze({
        midi,
        noteName,
        pitchClass,
        octave,
        isBlack,
        freqHz,
        whiteIndex,
      });
    })
  );
}

export const PIANO_88_KEYS = generate88PianoKeys();

export const PIANO_KEY_BY_MIDI = new Map(
  PIANO_88_KEYS.map((key) => [key.midi, key])
);

const NOCTURNE_SEQUENCE = Object.freeze([
  { midi: 64, durationMs: 360, deltaMs: 0 }, // E4
  { midi: 67, durationMs: 320, deltaMs: 380 }, // G4
  { midi: 71, durationMs: 420, deltaMs: 340 }, // B4
  { midi: 69, durationMs: 320, deltaMs: 440 }, // A4
  { midi: 67, durationMs: 320, deltaMs: 340 }, // G4
  { midi: 66, durationMs: 360, deltaMs: 340 }, // F#4
  { midi: 67, durationMs: 420, deltaMs: 380 }, // G4
  { midi: 64, durationMs: 520, deltaMs: 440 }, // E4
  { midi: 60, durationMs: 360, deltaMs: 560 }, // C4
  { midi: 64, durationMs: 340, deltaMs: 380 }, // E4
  { midi: 67, durationMs: 420, deltaMs: 360 }, // G4
  { midi: 72, durationMs: 580, deltaMs: 440 }, // C5
]);

export const DEMO_PRESET = Object.freeze({
  id: 'linh-nocturne-24520963',
  name: "24520963 - Linh's Nocturne",
  events: Object.freeze(
    NOCTURNE_SEQUENCE.map((step) =>
      Object.freeze({
        midi: step.midi,
        freqHz: midiToFrequency(step.midi),
        durationMs: step.durationMs,
        deltaMs: step.deltaMs,
      })
    )
  ),
});
