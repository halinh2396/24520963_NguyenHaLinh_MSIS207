import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAppealSlaTimer } from '../useAppealSlaTimer.js'

describe('HW3 — useAppealSlaTimer (Zero-Drift System Clock & visibilitychange)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-21T03:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('computes remaining time from deadlineMs - Date.now() without drift on visibilitychange', () => {
    const deadlineMs = Date.now() + 60_000 // 60 seconds from now

    const { result, unmount } = renderHook(() => useAppealSlaTimer(deadlineMs))
    expect(result.current.secondsLeft).toBe(60)
    expect(result.current.isExpired).toBe(false)

    // Simulate tab sleeping for 25s without interval firing, then becoming visible
    act(() => {
      vi.setSystemTime(new Date('2026-12-21T03:00:25.000Z'))
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        value: 'visible',
      })
      document.dispatchEvent(new Event('visibilitychange'))
    })

    expect(result.current.secondsLeft).toBe(35)

    // Advance past deadline
    act(() => {
      vi.setSystemTime(new Date('2026-12-21T03:01:05.000Z'))
      vi.advanceTimersByTime(1000)
    })

    expect(result.current.secondsLeft).toBe(0)
    expect(result.current.isExpired).toBe(true)

    unmount()
  })
})
