import { useId, useState } from 'react';
import { LogIn, Menu, MessageSquare, Radio, Send, Shield } from 'lucide-react';
import { useAppDispatch, useAppState } from '../context/appContexts';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom';
import { signInWithGoogle } from '../lib/firebase';
import '../styles/ChatWorkspace.css';

const ROOMS = [
  {
    id: 'appeal-hub',
    name: 'Community Appeal Hub',
    subtitle: '#JusticeForHimassTanVuu Verification',
  },
  {
    id: 'hen-ho',
    name: 'Hẹn Hò Nhưng Không Yêu',
    subtitle: 'Khiêm & Hương Giang Tactical Room',
  },
];

export function ChatWorkspace({ onSendMessage }) {
  const { activeRoom, messagesByRoom, user, socketConnectionsCreated } = useAppState();
  const dispatch = useAppDispatch();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const inputId = useId();

  // Exercise 2.1: Leak-free WebSocket subscription scoped strictly to activeRoom
  useRealtimeRoom(activeRoom);

  const messages = messagesByRoom[activeRoom] || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setSending(true);
    try {
      await onSendMessage(activeRoom, text);
      setDraft('');
    } finally {
      setSending(false);
    }
  };

  const handleGoogleAuth = async () => {
    const authUser = await signInWithGoogle();
    dispatch({ type: 'SET_USER', payload: authUser });
  };

  const activeRoomMeta = ROOMS.find((r) => r.id === activeRoom) || ROOMS[0];

  return (
    <section className="chat-workspace-container" aria-label="Real-Time Agentic Chat Workspace">
      <div className="chat-layout">
        <aside
          className="chat-drawer"
          aria-expanded={drawerOpen}
          aria-label="Chat rooms and auth"
        >
          <div className="drawer-section-title">
            <MessageSquare size={16} aria-hidden="true" />
            <span>Tactical Rooms</span>
          </div>

          <div className="room-list" role="tablist" aria-label="Select chat room">
            {ROOMS.map((room) => (
              <button
                key={room.id}
                type="button"
                role="tab"
                aria-selected={activeRoom === room.id}
                className={`room-btn touch-target ${activeRoom === room.id ? 'active' : ''}`}
                onClick={() => {
                  dispatch({ type: 'SET_ACTIVE_ROOM', payload: room.id });
                  setDrawerOpen(false);
                }}
              >
                <strong>{room.name}</strong>
                <span>{room.subtitle}</span>
              </button>
            ))}
          </div>

          <div className="auth-card">
            <div className="auth-user-row">
              <Shield size={16} aria-hidden="true" />
              <span>{user.displayName}</span>
            </div>
            <p className="auth-role">{user.role} · {user.studentId || user.uid}</p>
            <button
              type="button"
              className="btn-secondary touch-target"
              onClick={handleGoogleAuth}
            >
              <LogIn size={16} aria-hidden="true" />
              <span>Firebase v10+ OAuth</span>
            </button>
          </div>
        </aside>

        <div className="chat-main">
          <header className="chat-main-header">
            <button
              type="button"
              className="drawer-toggle touch-target"
              aria-expanded={drawerOpen}
              aria-label="Toggle rooms drawer"
              onClick={() => setDrawerOpen((prev) => !prev)}
            >
              <Menu size={20} aria-hidden="true" />
            </button>

            <div>
              <h2 className="chat-room-title">{activeRoomMeta.name}</h2>
              <p className="chat-room-subtitle">{activeRoomMeta.subtitle}</p>
            </div>

            <div className="ws-status-pill" title="Exercise 2.1 Zero-Leak WebSocket Metric">
              <Radio size={14} aria-hidden="true" />
              <span>1 Active Socket · Mounts: {socketConnectionsCreated}</span>
            </div>
          </header>

          <div className="chat-messages" aria-live="polite" aria-label="Room messages">
            {messages.map((msg) => (
              <article key={msg._id} className="chat-bubble">
                <header className="chat-bubble-meta">
                  <strong>{msg.senderName}</strong>
                  <span>{msg.role}</span>
                </header>
                <p className="chat-bubble-text">{msg.text}</p>
              </article>
            ))}
          </div>

          <form className="chat-composer" onSubmit={handleSubmit}>
            <label htmlFor={inputId} className="sr-only">
              Message to {activeRoomMeta.name}
            </label>
            <input
              id={inputId}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${activeRoomMeta.name} as ${user.displayName}...`}
            />
            <button
              type="submit"
              className="btn-primary chat-send-btn touch-target"
              disabled={sending || !draft.trim()}
              aria-label="Send message"
            >
              <Send size={18} aria-hidden="true" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
