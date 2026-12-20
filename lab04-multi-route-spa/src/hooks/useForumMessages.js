import { useCallback, useEffect, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE || ''

export function useForumMessages(forumId) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!forumId) return undefined

    const controller = new AbortController()
    setLoading(true)
    setError(null)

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
          setMessages(Array.isArray(data.messages) ? data.messages : [])
        }
      } catch (err) {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setError(err.message || 'Lỗi kết nối máy chủ')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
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
      setMessages((prev) => [...prev, created])
      return created
    },
    [forumId],
  )

  return { messages, loading, error, postMessage }
}
