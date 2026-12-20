import { useCallback, useEffect, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE || ''

export function useForumMessages(forumId) {
  const [state, setState] = useState({
    loadedForum: null,
    messages: [],
    error: null,
  })

  useEffect(() => {
    if (!forumId) return undefined

    const controller = new AbortController()

    async function loadMessages() {
      try {
        const res = await fetch(`${API_BASE}/api/messages/${forumId}`, {
          signal: controller.signal,
        })
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: Không thể tải tin nhắn`)
        }
        const data = await res.json()
        if (!controller.signal.aborted) {
          setState({
            loadedForum: forumId,
            messages: Array.isArray(data.messages) ? data.messages : [],
            error: null,
          })
        }
      } catch (err) {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setState({
            loadedForum: forumId,
            messages: [],
            error: err.message || 'Lỗi kết nối máy chủ',
          })
        }
      }
    }

    loadMessages()

    return () => {
      controller.abort()
    }
  }, [forumId])

  const postMessage = useCallback(
    async ({ author, text }) => {
      const res = await fetch(`${API_BASE}/api/messages/${forumId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author, text }),
      })

      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}))
        throw new Error(errPayload.error || `HTTP ${res.status}: Gửi thất bại`)
      }

      const created = await res.json()
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, created],
      }))
      return created
    },
    [forumId],
  )

  const loading = Boolean(forumId) && state.loadedForum !== forumId
  return {
    messages: state.messages,
    loading,
    error: state.error,
    postMessage,
  }
}
