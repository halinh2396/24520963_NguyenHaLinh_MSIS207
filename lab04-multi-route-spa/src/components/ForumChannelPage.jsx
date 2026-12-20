import { Fragment, useState } from 'react'
import { useForumMessages } from '../hooks/useForumMessages.js'
import InputField from './InputField.jsx'

const CHANNELS = [
  { id: 'nasa', label: '#nasa' },
  { id: 'esports-tribunal', label: '#esports-tribunal' },
  { id: 'notNasa', label: '#notNasa' },
]

export default function ForumChannelPage() {
  const [activeForum, setActiveForum] = useState('nasa')
  const [author, setAuthor] = useState('Nguyen Ha Linh (24520963)')
  const [text, setText] = useState('')
  const [submitError, setSubmitError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const { messages, loading, error, postMessage } = useForumMessages(activeForum)

  const canSubmit = author.trim().length > 0 && text.trim().length > 0 && !submitting

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSubmit) return

    setSubmitting(true)
    setSubmitError(null)
    try {
      await postMessage({ author: author.trim(), text: text.trim() })
      setText('')
    } catch (err) {
      setSubmitError(err.message || 'Không thể gửi tin nhắn')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="forum-page" aria-label="Forum Messages">
      <header className="forum-header">
        <h2>Sprint 3 — Forum Channel Messages</h2>
        <div className="forum-tabs" role="tablist" aria-label="Chọn kênh">
          {CHANNELS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              role="tab"
              aria-selected={activeForum === ch.id}
              className={
                activeForum === ch.id ? 'nav-pill active' : 'nav-pill'
              }
              onClick={() => setActiveForum(ch.id)}
            >
              {ch.label}
            </button>
          ))}
        </div>
      </header>

      {loading && (
        <p aria-busy="true" aria-live="polite" className="muted-text">
          Đang tải tin nhắn kênh #{activeForum}...
        </p>
      )}

      {error && (
        <div role="alert" className="alert-404">
          {error}
        </div>
      )}

      {!loading && !error && (
        <dl className="forum-messages-dl">
          {messages.map((msg) => (
            <Fragment key={msg.id}>
              <dt>
                <strong>{msg.author}</strong>{' '}
                <time dateTime={String(msg.timestamp)}>
                  {new Date(msg.timestamp).toLocaleTimeString('vi-VN')}
                </time>
              </dt>
              <dd>{msg.text}</dd>
            </Fragment>
          ))}
        </dl>
      )}

      <form className="forum-form" onSubmit={handleSubmit} noValidate>
        <InputField
          label="Tác giả"
          name="author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Nguyen Ha Linh (24520963)"
        />
        <InputField
          label="Nội dung tin nhắn"
          name="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Gửi tin nhắn vào #${activeForum}...`}
        />
        {submitError && (
          <p role="alert" className="field-error">
            {submitError}
          </p>
        )}
        <button type="submit" className="btn-primary" disabled={!canSubmit}>
          {submitting ? 'Đang gửi...' : 'Gửi tin nhắn'}
        </button>
      </form>
    </section>
  )
}
