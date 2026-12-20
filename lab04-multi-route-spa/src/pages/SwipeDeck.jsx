import { useCallback, useEffect, useState } from 'react'
import { defaultSwipeProfiles } from '../data/swipeProfiles.js'

const SCORE_DELTAS = {
  LIKE: 10,
  PASS: -5,
  SUPERLIKE: 15,
}

const SWIPE_THRESHOLD = 50

export default function SwipeDeck() {
  const [profiles, setProfiles] = useState(defaultSwipeProfiles)
  const [history, setHistory] = useState([])
  const [startPos, setStartPos] = useState(null)

  // Single source of truth: currentIndex & asymmetric score are derived from history
  const currentIndex = history.length
  const activeProfile = profiles[currentIndex] || null
  const score = history.reduce((total, entry) => total + entry.delta, 0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadProfiles() {
      try {
        const res = await fetch('/api/profiles', { signal: controller.signal })
        if (!res.ok) return
        const data = await res.json()
        if (
          !controller.signal.aborted &&
          Array.isArray(data.profiles) &&
          data.profiles.length > 0
        ) {
          setProfiles(data.profiles)
        }
      } catch {
        // Fallback silently to defaultSwipeProfiles when offline
      }
    }

    loadProfiles()

    return () => {
      controller.abort()
    }
  }, [])

  const recordSwipe = useCallback(
    (action) => {
      if (!activeProfile) return
      const delta = SCORE_DELTAS[action]
      if (delta === undefined) return

      setHistory((prev) => [
        ...prev,
        {
          profileId: activeProfile._id,
          name: activeProfile.name,
          action,
          delta,
        },
      ])

      fetch('/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: activeProfile._id,
          action,
          player: 'Nguyen Ha Linh (24520963)',
        }),
      }).catch(() => {
        // Keep optimistic LIFO history when backend is offline
      })
    },
    [activeProfile],
  )

  const handleUndo = useCallback(() => {
    setHistory((prev) => (prev.length > 0 ? prev.slice(0, -1) : prev))
  }, [])

  useEffect(() => {
    function handleKeyDown(event) {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        recordSwipe('LIKE')
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        recordSwipe('PASS')
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        recordSwipe('SUPERLIKE')
      } else if (event.key === 'Backspace') {
        event.preventDefault()
        handleUndo()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [recordSwipe, handleUndo])

  function handlePointerDown(event) {
    setStartPos({ x: event.clientX, y: event.clientY })
  }

  function handlePointerUp(event) {
    if (!startPos) return

    const dx = event.clientX - startPos.x
    const dy = event.clientY - startPos.y
    setStartPos(null)

    if (dx >= SWIPE_THRESHOLD) {
      recordSwipe('LIKE')
    } else if (dx <= -SWIPE_THRESHOLD) {
      recordSwipe('PASS')
    } else if (dy <= -SWIPE_THRESHOLD) {
      recordSwipe('SUPERLIKE')
    }
  }

  return (
    <section className="swipe-page" aria-label="Hẹn Hò Nhưng Không Yêu SwipeDeck">
      <header className="swipe-header">
        <div>
          <h2>HW2 — &ldquo;Hẹn Hò Nhưng Không Yêu&rdquo; SwipeDeck</h2>
          <p className="muted-text">Player: Nguyen Ha Linh (24520963)</p>
        </div>

        <div className="swipe-stats">
          <div className="stat-box">
            <span>Điểm Asymmetric</span>
            <output data-testid="swipe-score" className="stat-value">
              {score}
            </output>
          </div>
          <div className="stat-box">
            <span>Tiến độ</span>
            <strong className="stat-value">
              {Math.min(currentIndex, profiles.length)} / {profiles.length}
            </strong>
          </div>
        </div>
      </header>

      {activeProfile ? (
        <article
          data-testid="active-swipe-card"
          className="swipe-card"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          <div className="swipe-card-top">
            <h3>
              {activeProfile.name}, {activeProfile.age}
            </h3>
            <span className="team-badge">{activeProfile.major}</span>
          </div>
          <p>{activeProfile.bio}</p>
          <div className="swipe-tags">
            {activeProfile.tags.map((tag) => (
              <span key={tag} className="nav-pill">
                #{tag}
              </span>
            ))}
          </div>
          <p className="muted-text swipe-hint">
            Kéo trái/phải/lên (±50px) hoặc dùng phím ← (Pass -5), → (Like +10),
            ↑ (Superlike +15), Backspace (Undo).
          </p>
        </article>
      ) : (
        <div className="placeholder-card">
          <h3>Đã duyệt hết hồ sơ!</h3>
          <p>
            Điểm tổng kết: <strong>{score}</strong>. Nhấn Undo (Backspace) để
            quay lại hồ sơ trước.
          </p>
        </div>
      )}

      <div className="swipe-controls" role="group" aria-label="Điều khiển Swipe">
        <button
          type="button"
          className="btn-secondary"
          aria-label="Pass hồ sơ (-5 điểm)"
          disabled={!activeProfile}
          onClick={() => recordSwipe('PASS')}
        >
          ✕ Pass (-5)
        </button>
        <button
          type="button"
          className="btn-secondary"
          aria-label="Hoàn tác lượt vừa chọn (LIFO Undo)"
          disabled={history.length === 0}
          onClick={handleUndo}
        >
          ↩ Undo
        </button>
        <button
          type="button"
          className="btn-primary"
          aria-label="Superlike hồ sơ (+15 điểm)"
          disabled={!activeProfile}
          onClick={() => recordSwipe('SUPERLIKE')}
        >
          ★ Superlike (+15)
        </button>
        <button
          type="button"
          className="btn-primary"
          aria-label="Like hồ sơ (+10 điểm)"
          disabled={!activeProfile}
          onClick={() => recordSwipe('LIKE')}
        >
          ♥ Like (+10)
        </button>
      </div>
    </section>
  )
}
