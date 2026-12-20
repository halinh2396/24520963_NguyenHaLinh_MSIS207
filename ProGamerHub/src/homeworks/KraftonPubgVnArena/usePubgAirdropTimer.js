import { useEffect, useState } from 'react';

function formatCountdown(remainingMs) {
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (value) => String(value).padStart(2, '0');
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Zero-drift countdown hook anchored to epoch timestamps (`targetEpochMs`)
 * and optional `serverOffsetMs`, resyncing immediately on `visibilitychange`.
 *
 * @param {number} targetEpochMs
 * @param {number} [serverOffsetMs=0]
 * @returns {{ remainingMs: number, formatted: string, isDropped: boolean }}
 */
export function usePubgAirdropTimer(targetEpochMs, serverOffsetMs = 0) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const syncClock = () => {
      setNowMs(Date.now());
    };

    const intervalId = setInterval(syncClock, 250);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncClock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [targetEpochMs, serverOffsetMs]);

  const remainingMs = Math.max(0, targetEpochMs - (nowMs + serverOffsetMs));
  const isDropped = remainingMs === 0;
  const formatted = formatCountdown(remainingMs);

  return { remainingMs, formatted, isDropped };
}
