import { useEffect, useState } from 'react'

function formatDuration(secondsLeft) {
  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function useAppealSlaTimer(deadlineMs) {
  const [remainingMs, setRemainingMs] = useState(() =>
    Math.max(0, deadlineMs - Date.now()),
  )

  useEffect(() => {
    function syncRemaining() {
      setRemainingMs(Math.max(0, deadlineMs - Date.now()))
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        syncRemaining()
      }
    }

    syncRemaining()
    const intervalId = setInterval(syncRemaining, 1000)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [deadlineMs])

  const secondsLeft = Math.ceil(remainingMs / 1000)
  return {
    remainingMs,
    secondsLeft,
    isExpired: remainingMs <= 0,
    formatted: formatDuration(secondsLeft),
  }
}
