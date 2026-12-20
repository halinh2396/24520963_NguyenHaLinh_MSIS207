import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useForumMessages } from '../useForumMessages.js'

describe('Sprint 3 — useForumMessages (AbortController)', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('calls controller.abort() on unmount and on forumId change without setting state after abort', async () => {
    const abortSpies = []
    const OriginalAbortController = globalThis.AbortController

    class SpyAbortController extends OriginalAbortController {
      constructor() {
        super()
        const origAbort = this.abort.bind(this)
        const spy = vi.fn(() => origAbort())
        this.abort = spy
        abortSpies.push(spy)
      }
    }

    vi.stubGlobal('AbortController', SpyAbortController)

    let resolvePendingFetch
    const fetchMock = vi.fn(
      () =>
        new Promise((resolve) => {
          resolvePendingFetch = resolve
        }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {})

    const { result, rerender, unmount } = renderHook(
      ({ forumId }) => useForumMessages(forumId),
      { initialProps: { forumId: 'nasa' } },
    )

    expect(result.current.loading).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal)

    // Changing forumId must abort the previous in-flight request
    rerender({ forumId: 'esports-tribunal' })
    expect(abortSpies[0]).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledTimes(2)

    // Unmounting must abort the active request
    unmount()
    expect(abortSpies[1]).toHaveBeenCalledTimes(1)

    // Resolving the aborted fetch afterward must not trigger React state warnings
    await act(async () => {
      resolvePendingFetch({
        ok: true,
        json: async () => ({
          messages: [{ id: '1', author: 'Test', text: 'Late response' }],
        }),
      })
    })

    expect(consoleErrorSpy).not.toHaveBeenCalled()
  })

  it('loads messages and supports postMessage', async () => {
    const initialMessages = [
      {
        id: 'm1',
        author: 'Nguyen Ha Linh (24520963)',
        text: 'Telemetry online',
        timestamp: '2026-12-21T00:00:00.000Z',
      },
    ]
    const createdMessage = {
      id: 'm2',
      author: 'Nguyen Ha Linh (24520963)',
      text: 'New update',
      timestamp: '2026-12-21T00:05:00.000Z',
    }

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ forum: 'nasa', messages: initialMessages }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => createdMessage,
      })

    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useForumMessages('nasa'))

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.messages).toEqual(initialMessages)

    await act(async () => {
      await result.current.postMessage({
        author: 'Nguyen Ha Linh (24520963)',
        text: 'New update',
      })
    })

    expect(result.current.messages).toHaveLength(2)
    expect(result.current.messages[1]).toEqual(createdMessage)
  })
})
