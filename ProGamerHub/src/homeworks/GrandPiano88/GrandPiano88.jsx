import { useCallback, useEffect, useId, useRef, useState } from 'react';
import PianoKey from './PianoKey.jsx';
import { DEMO_PRESET, PIANO_88_KEYS, PIANO_KEY_BY_MIDI } from './pianoUtils.js';
import { MAX_POLYPHONY, PolyphonicSynth } from './PolyphonicSynth.js';
import styles from './GrandPiano88.module.css';

const SPEED_OPTIONS = Object.freeze([
  { value: '0.5', label: '0.5x (Slow)' },
  { value: '1', label: '1.0x (Normal)' },
  { value: '2', label: '2.0x (Fast)' },
]);

const WAVEFORM_OPTIONS = Object.freeze([
  { value: 'triangle', label: 'Triangle (Warm)' },
  { value: 'sine', label: 'Sine (Pure)' },
  { value: 'sawtooth', label: 'Sawtooth (Bright)' },
]);

export default function GrandPiano88() {
  const speedSelectId = useId();
  const waveformSelectId = useId();
  const volumeRangeId = useId();
  const labelsToggleId = useId();

  const synthRef = useRef(null);
  const replayAbortRef = useRef(null);

  const getSynth = useCallback(() => {
    if (synthRef.current == null) {
      synthRef.current = new PolyphonicSynth();
    }
    return synthRef.current;
  }, []);

  const [pressedMidis, setPressedMidis] = useState(() => new Set());
  const [isRecording, setIsRecording] = useState(false);
  const [isReplaying, setIsReplaying] = useState(false);
  const [recordedQueue, setRecordedQueue] = useState(() => DEMO_PRESET.events);
  const [replaySpeed, setReplaySpeed] = useState('1');
  const [waveform, setWaveform] = useState('triangle');
  const [volume, setVolume] = useState(0.65);
  const [showAllLabels, setShowAllLabels] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    `Loaded preset "${DEMO_PRESET.name}" (${DEMO_PRESET.events.length} notes).`
  );

  const handleNoteOn = useCallback(
    (midi, freqHz) => {
      const synth = getSynth();
      synth.noteOn(midi, freqHz);
    setPressedMidis((prev) => {
      if (prev.has(midi) && prev.size <= MAX_POLYPHONY) {
        return prev;
      }
      const next = new Set(prev);
      next.add(midi);
      // Mirror 8-voice FIFO cap in UI state
      if (next.size > MAX_POLYPHONY) {
        const oldest = next.values().next().value;
        if (oldest !== undefined) {
          next.delete(oldest);
        }
      }
      return next;
    });
    },
    [getSynth]
  );

  const handleNoteOff = useCallback((midi) => {
    const synth = synthRef.current;
    if (synth) {
      synth.noteOff(midi);
    }
    setPressedMidis((prev) => {
      if (!prev.has(midi)) return prev;
      const next = new Set(prev);
      next.delete(midi);
      return next;
    });
  }, []);

  const handleStopAll = useCallback(() => {
    if (replayAbortRef.current) {
      replayAbortRef.current.abort();
      replayAbortRef.current = null;
    }

    const synth = synthRef.current;
    if (synth) {
      if (synth.isRecording) {
        const captured = synth.stopRecording();
        setRecordedQueue(captured);
      }
      synth.stopAllNotes();
    }

    setIsRecording(false);
    setIsReplaying(false);
    setPressedMidis(new Set());
    setStatusMessage('Playback and recording stopped.');
  }, []);

  const handleStartRecord = () => {
    if (isReplaying) {
      handleStopAll();
    }
    const synth = getSynth();
    synth.setWaveform(waveform);
    synth.setMasterVolume(volume);
    synth.startRecording();
    setIsRecording(true);
    setStatusMessage('Recording FIFO note queue...');
  };

  const handleClearQueue = () => {
    handleStopAll();
    setRecordedQueue([]);
    setStatusMessage('FIFO queue cleared.');
  };

  const handleLoadDemo = () => {
    handleStopAll();
    setRecordedQueue(DEMO_PRESET.events);
    setStatusMessage(`Loaded preset "${DEMO_PRESET.name}" (${DEMO_PRESET.events.length} notes).`);
  };

  const handleReplay = async () => {
    if (recordedQueue.length === 0) return;
    const synth = getSynth();
    synth.setWaveform(waveform);
    synth.setMasterVolume(volume);

    if (isRecording) {
      const captured = synth.stopRecording();
      setRecordedQueue(captured);
      setIsRecording(false);
    }

    if (replayAbortRef.current) {
      replayAbortRef.current.abort();
    }

    const controller = new AbortController();
    replayAbortRef.current = controller;
    setIsReplaying(true);
    setStatusMessage(`Replaying ${recordedQueue.length} notes at ${replaySpeed}x speed...`);

    try {
      await synth.replayQueue(recordedQueue, {
        speed: Number(replaySpeed),
        signal: controller.signal,
        onNoteOn: (midi) => {
          setPressedMidis((prev) => {
            const next = new Set(prev);
            next.add(midi);
            return next;
          });
        },
        onNoteOff: (midi) => {
          setPressedMidis((prev) => {
            if (!prev.has(midi)) return prev;
            const next = new Set(prev);
            next.delete(midi);
            return next;
          });
        },
      });

      if (!controller.signal.aborted) {
        setStatusMessage('Replay finished.');
      }
    } finally {
      if (replayAbortRef.current === controller) {
        replayAbortRef.current = null;
        setIsReplaying(false);
        setPressedMidis(new Set());
      }
    }
  };

  const handleWaveformChange = (e) => {
    const nextWave = e.target.value;
    setWaveform(nextWave);
    synthRef.current?.setWaveform(nextWave);
  };

  const handleVolumeChange = (e) => {
    const nextVol = e.target.valueAsNumber;
    setVolume(nextVol);
    synthRef.current?.setMasterVolume(nextVol);
  };

  useEffect(() => {
    const synth = synthRef.current;
    return () => {
      if (replayAbortRef.current) {
        replayAbortRef.current.abort();
        replayAbortRef.current = null;
      }
      synth?.dispose();
    };
  }, []);

  const activeCount = Math.min(MAX_POLYPHONY, pressedMidis.size);
  const activeNames = Array.from(pressedMidis)
    .map((midi) => PIANO_KEY_BY_MIDI.get(midi)?.noteName ?? `MIDI ${midi}`)
    .join(', ');

  return (
    <section className={styles.pianoShell} aria-labelledby="grand-piano-title">
      <header className={styles.header}>
        <h2 id="grand-piano-title" className={styles.title}>
          GrandPiano88 • 8-Voice FIFO Sequencer
        </h2>
        <p className={styles.subtitle}>
          A0 (MIDI 21) – C8 (MIDI 108) • 52 White / 36 Black Keys • Nguyen Ha Linh (24520963)
        </p>
      </header>

      <section className={styles.toolbar} aria-label="Sequencer and synth controls">
        <article className={styles.buttonGroup}>
          <button
            type="button"
            className={`${styles.actionBtn} ${isRecording ? styles.recordActive : ''}`}
            onClick={handleStartRecord}
            disabled={isRecording}
          >
            {isRecording ? 'Recording...' : 'Record'}
          </button>
          <button
            type="button"
            className={styles.actionBtn}
            onClick={handleStopAll}
          >
            Stop
          </button>
          <button
            type="button"
            className={styles.actionBtn}
            onClick={handleClearQueue}
          >
            Clear
          </button>
          <button
            type="button"
            className={styles.actionBtn}
            onClick={handleLoadDemo}
          >
            Demo Nocturne
          </button>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.replayBtn}`}
            onClick={handleReplay}
            disabled={isReplaying || recordedQueue.length === 0}
          >
            {isReplaying ? 'Replaying...' : 'Replay'}
          </button>
        </article>

        <article className={styles.formControls}>
          <div className={styles.field}>
            <label htmlFor={speedSelectId} className={styles.fieldLabel}>
              Replay Speed
            </label>
            <select
              id={speedSelectId}
              className={styles.select}
              value={replaySpeed}
              onChange={(e) => setReplaySpeed(e.target.value)}
            >
              {SPEED_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor={waveformSelectId} className={styles.fieldLabel}>
              Oscillator
            </label>
            <select
              id={waveformSelectId}
              className={styles.select}
              value={waveform}
              onChange={handleWaveformChange}
            >
              {WAVEFORM_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor={volumeRangeId} className={styles.fieldLabel}>
              Volume ({Math.round(volume * 100)}%)
            </label>
            <input
              id={volumeRangeId}
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={handleVolumeChange}
              className={styles.range}
            />
          </div>

          <div className={styles.fieldCheckbox}>
            <label htmlFor={labelsToggleId} className={styles.checkboxLabel}>
              <input
                id={labelsToggleId}
                type="checkbox"
                checked={showAllLabels}
                onChange={(e) => setShowAllLabels(e.target.checked)}
              />
              <span>Show All 88 Labels</span>
            </label>
          </div>
        </article>
      </section>

      <output className={styles.statusBar} role="status" aria-live="polite">
        <dl className={styles.statusMetrics}>
          <div className={styles.metricItem}>
            <dt className={styles.metricDt}>Active Voices</dt>
            <dd className={styles.metricDd}>
              {activeCount} / {MAX_POLYPHONY}
            </dd>
          </div>
          <div className={styles.metricItem}>
            <dt className={styles.metricDt}>FIFO Queue</dt>
            <dd className={styles.metricDd}>{recordedQueue.length} notes</dd>
          </div>
          <div className={styles.metricItem}>
            <dt className={styles.metricDt}>Pressed</dt>
            <dd className={styles.metricDd}>{activeNames || 'None'}</dd>
          </div>
        </dl>
        <p className={styles.statusText}>{statusMessage}</p>
      </output>

      <section className={styles.keyboardViewport} aria-label="88-key piano keyboard">
        <div className={styles.keyboardTrack}>
          {PIANO_88_KEYS.map((pianoKey) => {
            const shouldShowLabel =
              showAllLabels || (!pianoKey.isBlack && pianoKey.pitchClass === 'C');
            return (
              <PianoKey
                key={pianoKey.midi}
                midi={pianoKey.midi}
                noteName={pianoKey.noteName}
                isBlack={pianoKey.isBlack}
                whiteIndex={pianoKey.whiteIndex}
                isPressed={pressedMidis.has(pianoKey.midi)}
                freqHz={pianoKey.freqHz}
                showLabel={shouldShowLabel}
                onNoteOn={handleNoteOn}
                onNoteOff={handleNoteOff}
              />
            );
          })}
        </div>
      </section>
    </section>
  );
}
