import { useCallback, useEffect } from 'react';
import { Bot, Film, LayoutGrid, MessageSquare, ShieldCheck } from 'lucide-react';
import { AppProvider } from './context/AppProvider';
import { useAppDispatch, useAppState } from './context/appContexts';
import { ThemeToggle } from './components/ThemeToggle';
import { EvidenceGrid } from './components/EvidenceGrid';
import { ReelsFeed } from './components/ReelsFeed';
import { ChatWorkspace } from './components/ChatWorkspace';
import { WebMcpPanel } from './components/WebMcpPanel';
import { useEvidenceMcp } from './hooks/useEvidenceMcp';
import { useWebMcpChatTools } from './hooks/useWebMcpChatTools';
import { useWebMcpCopilot } from './hooks/useWebMcpCopilot';
import { ensureWebMcpPolyfill, setWebMcpInteractionHandler } from './lib/webmcpPolyfill';
import './styles/App.css';

ensureWebMcpPolyfill();

const TABS = [
  { id: 'evidence', label: 'Evidence Grid (Ex 0.2)', icon: LayoutGrid },
  { id: 'reels', label: '60fps Reels (Ex 1.1–1.2)', icon: Film },
  { id: 'chat', label: 'Real-Time Chat (Ex 2.1–2.2)', icon: MessageSquare },
  { id: 'webmcp', label: 'WebMCP Agent (Ex 3.1–3.2)', icon: Bot },
];

function DashboardShell() {
  const { activeTab, user, pendingConsent } = useAppState();
  const dispatch = useAppDispatch();

  useEvidenceMcp();
  useWebMcpCopilot();

  // Wire Human-in-the-Loop consent modal to navigator.modelContext.requestUserInteraction
  useEffect(() => {
    setWebMcpInteractionHandler((options) => {
      return new Promise((resolve) => {
        dispatch({
          type: 'SET_PENDING_CONSENT',
          payload: {
            reason: options?.reason || 'Confirm AI agent mutation?',
            toolName: options?.toolName || 'sendSupportMessage',
            resolve,
          },
        });
      });
    });
    return () => setWebMcpInteractionHandler(null);
  }, [dispatch]);

  const handleEndorseReel = useCallback(
    async (id, options = {}) => {
      if (options.skipNetwork && options.updated) {
        dispatch({
          type: 'UPDATE_ENDORSEMENT',
          payload: { id, endorsements: options.updated.endorsements },
        });
        return;
      }
      try {
        const res = await fetch(`/api/v2/reels/${id}/endorse`, {
          method: 'PATCH',
        });
        if (res.ok) {
          const updated = await res.json();
          dispatch({
            type: 'UPDATE_ENDORSEMENT',
            payload: { id, endorsements: updated.endorsements },
          });
          return;
        }
      } catch {
        // Offline fallback if Express server is not running
      }
      dispatch({ type: 'UPDATE_ENDORSEMENT', payload: { id } });
    },
    [dispatch]
  );

  const handleSendMessage = useCallback(
    async (roomId, text) => {
      const token = user?.idToken || 'uit-demo-token-24520963';
      try {
        const res = await fetch('/api/v2/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            roomId,
            text,
            senderName: `${user.displayName} (${user.studentId || user.uid})`,
            role: user.role,
          }),
        });
        if (res.ok) {
          const created = await res.json();
          dispatch({ type: 'APPEND_MESSAGE', payload: created });
          return created;
        }
      } catch {
        // Offline fallback if Express server is not running
      }

      const fallbackMsg = {
        _id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        roomId,
        senderUid: user.uid,
        senderName: `${user.displayName} (${user.studentId || user.uid})`,
        role: user.role,
        text,
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'APPEND_MESSAGE', payload: fallbackMsg });
      return fallbackMsg;
    },
    [dispatch, user]
  );

  useWebMcpChatTools(handleSendMessage);

  const resolveConsent = (approved) => {
    if (pendingConsent?.resolve) {
      pendingConsent.resolve(approved);
    }
    dispatch({ type: 'SET_PENDING_CONSENT', payload: null });
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-block">
          <div className="brand-badge">
            <ShieldCheck size={20} aria-hidden="true" />
            <span>UIT-S3T LAB 5 · #JusticeForHimassTanVuu</span>
          </div>
          <p className="student-meta">
            Student: <strong>Nguyễn Hà Linh</strong> · MSSV: <strong>24520963</strong> · MSIS207
          </p>
        </div>

        <ThemeToggle />
      </header>

      <nav className="app-tabs" aria-label="Lab 5 Exercises">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`tab-btn touch-target ${activeTab === id ? 'active' : ''}`}
            aria-pressed={activeTab === id}
            onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', payload: id })}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <main className="app-main">
        {activeTab === 'evidence' && <EvidenceGrid onEndorseReel={handleEndorseReel} />}
        {activeTab === 'reels' && <ReelsFeed onEndorseReel={handleEndorseReel} />}
        {activeTab === 'chat' && <ChatWorkspace onSendMessage={handleSendMessage} />}
        {activeTab === 'webmcp' && <WebMcpPanel />}
      </main>

      {pendingConsent && (
        <div className="consent-backdrop" role="dialog" aria-modal="true" aria-labelledby="consent-title">
          <div className="consent-modal">
            <h2 id="consent-title">Human-in-the-Loop WebMCP Consent</h2>
            <p className="consent-tool">
              Tool: <code>{pendingConsent.toolName}</code>
            </p>
            <p className="consent-reason">{pendingConsent.reason}</p>
            <div className="consent-actions">
              <button
                type="button"
                className="btn-secondary touch-target"
                onClick={() => resolveConsent(false)}
              >
                Cancel / Reject
              </button>
              <button
                type="button"
                className="btn-primary touch-target"
                onClick={() => resolveConsent(true)}
              >
                Approve & Execute
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <DashboardShell />
    </AppProvider>
  );
}
