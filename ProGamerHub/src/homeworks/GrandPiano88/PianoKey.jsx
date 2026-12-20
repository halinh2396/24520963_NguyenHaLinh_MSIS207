import { memo } from 'react';
import styles from './GrandPiano88.module.css';

function PianoKeyComponent({
  midi,
  noteName,
  isBlack,
  whiteIndex,
  isPressed,
  freqHz,
  showLabel,
  onNoteOn,
  onNoteOff,
}) {
  const keyClass = isBlack ? styles.blackKey : styles.whiteKey;
  const pressedClass = isPressed ? styles.keyPressed : '';

  const handlePointerDown = (e) => {
    e.preventDefault();
    onNoteOn(midi, freqHz);
  };

  const handlePointerUp = () => {
    if (isPressed) {
      onNoteOff(midi);
    }
  };

  const handleKeyDown = (e) => {
    if (e.repeat) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onNoteOn(midi, freqHz);
    }
  };

  const handleKeyUp = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onNoteOff(midi);
    }
  };

  return (
    <button
      type="button"
      aria-label={`${noteName} (${freqHz.toFixed(1)} Hz)`}
      aria-pressed={isPressed}
      className={`${keyClass} ${pressedClass}`}
      style={isBlack ? { '--white-index': whiteIndex } : undefined}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
    >
      {showLabel && (
        <span className={styles.keyLabel}>
          {noteName}
        </span>
      )}
    </button>
  );
}

const PianoKey = memo(PianoKeyComponent);

export default PianoKey;
