import { useEffect } from 'react';

export const DRUM_KEY_MAP = Object.freeze({
  KeyW: 'kick',
  KeyA: 'snare',
  KeyS: 'hihat',
  KeyD: 'clap',
  KeyJ: 'tom',
  KeyK: 'crash',
  KeyL: 'ride',
});

const IGNORED_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

function isFormControlTarget(target) {
  return Boolean(target && IGNORED_TAGS.has(target.tagName));
}

/**
 * Listens for physical keyboard `keydown` and `keyup` events via `e.code`
 * (avoiding `keyCode`/`keypress` for Vietnamese UniKey compatibility).
 *
 * @param {object} options
 * @param {(padId: string) => void} options.onTrigger
 * @param {(padId: string) => void} [options.onRelease]
 * @param {boolean} [options.enabled=true]
 */
export function useDrumKeyboard({ onTrigger, onRelease, enabled = true }) {
  useEffect(() => {
    if (!enabled) return undefined;

    function handleKeyDown(e) {
      if (e.repeat) return;
      if (isFormControlTarget(e.target)) return;

      const padId = DRUM_KEY_MAP[e.code];
      if (!padId) return;

      onTrigger?.(padId);
    }

    function handleKeyUp(e) {
      if (isFormControlTarget(e.target)) return;

      const padId = DRUM_KEY_MAP[e.code];
      if (!padId) return;

      onRelease?.(padId);
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [enabled, onTrigger, onRelease]);
}
