import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { closeDrumAudioContext, DRUM_PADS, playDrumSound } from './drumSynth.js';
import { useDrumKeyboard } from './useDrumKeyboard.js';
import styles from './DrumMachine.module.css';

const PAD_LEVELS = Object.freeze({
  kick: -2,
  snare: -4,
  hihat: -9,
  clap: -5,
  tom: -6,
  crash: -3,
  ride: -7,
});

const DB_SEGMENTS = Object.freeze([-36, -24, -18, -12, -6, -3, 0]);
const MAX_LOG_ITEMS = 5;

function dbToPercent(db) {
  const clamped = Math.min(0, Math.max(-48, db));
  return Math.round(((clamped + 48) / 48) * 100);
}

export default function DrumMachine() {
  const keyboardToggleId = useId();
  const volumeSliderId = useId();

  const [keyboardEnabled, setKeyboardEnabled] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [activePads, setActivePads] = useState(() => new Set());
  const [dbLevel, setDbLevel] = useState(-48);
  const [hitLog, setHitLog] = useState([]);

  const releaseTimersRef = useRef(new Map());
  const meterTimerRef = useRef(null);
  const hitCounterRef = useRef(0);

  const schedulePadRelease = useCallback((padId) => {
    const existingTimer = releaseTimersRef.current.get(padId);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    const timerId = setTimeout(() => {
      setActivePads((prev) => {
        if (!prev.has(padId)) return prev;
        const next = new Set(prev);
        next.delete(padId);
        return next;
      });
      releaseTimersRef.current.delete(padId);
    }, 140);

    releaseTimersRef.current.set(padId, timerId);
  }, []);

  const triggerPad = useCallback(
    (padId) => {
      const pad = DRUM_PADS.find((item) => item.id === padId);
      if (!pad) return;

      playDrumSound(padId, volume);

      setActivePads((prev) => {
        const next = new Set(prev);
        next.add(padId);
        return next;
      });
      schedulePadRelease(padId);

      const baseDb = PAD_LEVELS[padId] ?? -6;
      const volumeOffset = volume <= 0 ? -48 : 20 * Math.log10(volume);
      const peakDb = Math.max(-48, Math.min(0, Math.round(baseDb + volumeOffset)));
      setDbLevel(peakDb);

      if (meterTimerRef.current) {
        clearTimeout(meterTimerRef.current);
      }
      meterTimerRef.current = setTimeout(() => {
        setDbLevel(-48);
        meterTimerRef.current = null;
      }, 240);

      hitCounterRef.current += 1;
      const entry = {
        seq: hitCounterRef.current,
        id: pad.id,
        label: pad.label,
        keyHint: pad.keyHint,
        db: peakDb,
      };
      setHitLog((prev) => [entry, ...prev].slice(0, MAX_LOG_ITEMS));
    },
    [schedulePadRelease, volume]
  );

  const releasePad = useCallback((padId) => {
    setActivePads((prev) => {
      if (!prev.has(padId)) return prev;
      const next = new Set(prev);
      next.delete(padId);
      return next;
    });
  }, []);

  useDrumKeyboard({
    onTrigger: triggerPad,
    onRelease: releasePad,
    enabled: keyboardEnabled,
  });

  useEffect(() => {
    const timersMap = releaseTimersRef.current;
    return () => {
      for (const timerId of timersMap.values()) {
        clearTimeout(timerId);
      }
      timersMap.clear();
      if (meterTimerRef.current) {
        clearTimeout(meterTimerRef.current);
        meterTimerRef.current = null;
      }
      closeDrumAudioContext();
    };
  }, []);

  const meterPercent = dbToPercent(dbLevel);
  const volumePercent = Math.round(volume * 100);
  const latestHit = hitLog[0] ?? null;

  return (
    <section className={styles.studio} aria-labelledby="drum-studio-title">
      <header className={styles.header}>
        <h2 id="drum-studio-title" className={styles.title}>
          Linh&apos;s Studio Drum Kit • 24520963
        </h2>
        <p className={styles.subtitle}>
          UIT - VNUHCM • Web Audio Synthesizer &amp; Physical Keyboard (W A S D J K L)
        </p>
      </header>

      <section className={styles.controls} aria-label="Drum machine controls">
        <article className={styles.controlItem}>
          <label htmlFor={keyboardToggleId} className={styles.toggleLabel}>
            <input
              id={keyboardToggleId}
              type="checkbox"
              className={styles.checkbox}
              checked={keyboardEnabled}
              onChange={(e) => setKeyboardEnabled(e.target.checked)}
            />
            <span>Keyboard Shortcuts ({keyboardEnabled ? 'ON' : 'OFF'})</span>
          </label>
        </article>

        <article className={styles.controlItem}>
          <label htmlFor={volumeSliderId} className={styles.sliderLabel}>
            <span>Master Volume ({volumePercent}%)</span>
          </label>
          <input
            id={volumeSliderId}
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => setVolume(e.target.valueAsNumber)}
            className={styles.slider}
          />
        </article>
      </section>

      <section className={styles.meterSection} aria-label="Visual decibel meter">
        <dl className={styles.meterMeta}>
          <dt className={styles.meterDt}>Output Peak</dt>
          <dd className={styles.meterDd}>{dbLevel <= -48 ? '-∞ dB' : `${dbLevel} dB`}</dd>
        </dl>

        <meter
          className={styles.nativeMeter}
          min={-48}
          max={0}
          low={-18}
          high={-6}
          optimum={-12}
          value={dbLevel}
          aria-label="Audio output decibel level"
        >
          {dbLevel} dB
        </meter>

        <ul className={styles.meterSegments} aria-hidden="true">
          {DB_SEGMENTS.map((threshold) => {
            const lit = dbLevel >= threshold;
            const isHot = threshold >= -3;
            return (
              <li
                key={threshold}
                className={`${styles.segment} ${lit ? styles.segmentLit : ''} ${
                  lit && isHot ? styles.segmentHot : ''
                }`}
              >
                <span className={styles.segmentLabel}>{threshold}</span>
              </li>
            );
          })}
        </ul>
        <span
          className={styles.meterFill}
          style={{ width: `${meterPercent}%` }}
          aria-hidden="true"
        />
      </section>

      <section className={styles.padGrid} aria-label="Drum pads">
        {DRUM_PADS.map((pad) => {
          const isActive = activePads.has(pad.id);
          return (
            <button
              key={pad.id}
              type="button"
              aria-pressed={isActive}
              className={`${styles.pad} ${isActive ? styles.padActive : ''}`}
              onPointerDown={() => triggerPad(pad.id)}
              onPointerUp={() => releasePad(pad.id)}
              onPointerLeave={() => releasePad(pad.id)}
              onClick={(e) => {
                if (e.detail === 0) {
                  triggerPad(pad.id);
                }
              }}
            >
              <kbd className={styles.keyBadge}>{pad.keyHint}</kbd>
              <strong className={styles.padName}>{pad.label}</strong>
              <span className={styles.padCode}>{pad.code}</span>
            </button>
          );
        })}
      </section>

      <output className={styles.hitOutput} role="status" aria-live="polite">
        <strong className={styles.outputHeading}>
          {latestHit
            ? `Last Hit: ${latestHit.label} [${latestHit.keyHint}] (${latestHit.db} dB)`
            : 'Ready — Click a pad or press W, A, S, D, J, K, L'}
        </strong>
        {hitLog.length > 0 && (
          <ol className={styles.hitList}>
            {hitLog.map((item) => (
              <li key={item.seq} className={styles.hitItem}>
                #{item.seq} {item.label} ({item.keyHint}) • {item.db} dB
              </li>
            ))}
          </ol>
        )}
      </output>
    </section>
  );
}
