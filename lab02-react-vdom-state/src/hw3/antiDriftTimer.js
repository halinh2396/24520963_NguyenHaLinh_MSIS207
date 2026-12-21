/**
 * Format remaining milliseconds as MM:SS.d for countdown display.
 *
 * @param {number} remainingMs
 * @returns {string}
 */
export function formatCountdown(remainingMs) {
  const clamped = Math.max(0, remainingMs);
  const totalSeconds = Math.floor(clamped / 1000);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  const tenths = Math.floor((clamped % 1000) / 100);
  return `${minutes}:${seconds}.${tenths}`;
}

/**
 * Create a drift-free countdown timer driven by Date.now() and requestAnimationFrame.
 * Never uses setInterval.
 *
 * @param {number} durationMs
 * @param {(remainingMs: number) => void} [onTick]
 * @param {() => void} [onExpire]
 * @returns {() => void} Cancel function to stop the timer cleanly.
 */
export function createAntiDriftTimer(durationMs, onTick = () => {}, onExpire = () => {}) {
  const safeDuration = Math.max(0, Number(durationMs) || 0);
  const deadline = Date.now() + safeDuration;

  const scheduleFrame =
    typeof globalThis.requestAnimationFrame === 'function'
      ? (cb) => globalThis.requestAnimationFrame(cb)
      : (cb) => globalThis.setTimeout(cb, 16);

  const cancelFrame =
    typeof globalThis.cancelAnimationFrame === 'function'
      ? (id) => globalThis.cancelAnimationFrame(id)
      : (id) => globalThis.clearTimeout(id);

  let rafId = null;
  let cancelled = false;
  let expired = false;

  const tick = () => {
    if (cancelled || expired) {
      return;
    }

    const remainingMs = Math.max(0, deadline - Date.now());
    onTick(remainingMs);

    if (remainingMs <= 0) {
      expired = true;
      rafId = null;
      onExpire();
      return;
    }

    rafId = scheduleFrame(tick);
  };

  if (safeDuration === 0) {
    onTick(0);
    expired = true;
    onExpire();
  } else {
    onTick(safeDuration);
    rafId = scheduleFrame(tick);
  }

  return () => {
    cancelled = true;
    if (rafId !== null) {
      cancelFrame(rafId);
      rafId = null;
    }
  };
}
