import { useState } from 'react';
import { Bot, CheckCircle2, FileText, Play, ShieldAlert, XCircle } from 'lucide-react';
import { useAppState } from '../context/appContexts';

export function WebMcpPanel() {
  const { mcpLogs } = useAppState();
  const [playerQuery, setPlayerQuery] = useState('Himass');
  const [roomTarget, setRoomTarget] = useState('appeal-hub');
  const [appealText, setAppealText] = useState(
    'Verified 60fps handcam POV & 0ms sync offset for #JusticeForHimassTanVuu (Auditor: Nguyễn Hà Linh - 24520963).'
  );
  const [toolOutput, setToolOutput] = useState(null);
  const [toolError, setToolError] = useState('');

  const runReadOnlyTool = async () => {
    setToolError('');
    try {
      const res = await navigator.modelContext.invokeTool('searchEvidenceClips', {
        player: playerQuery,
      });
      setToolOutput(res);
    } catch (err) {
      setToolError(err.message);
    }
  };

  const runMutatingTool = async () => {
    setToolError('');
    try {
      const res = await navigator.modelContext.invokeTool('sendSupportMessage', {
        roomId: roomTarget,
        messageContent: appealText,
      });
      setToolOutput(res);
    } catch (err) {
      setToolError(err.message);
    }
  };

  return (
    <section className="webmcp-panel" aria-label="W3C WebMCP Agentic Copilot">
      <div className="webmcp-grid">
        <article className="webmcp-card">
          <header className="webmcp-card-header">
            <Bot size={20} aria-hidden="true" />
            <div>
              <h2>Exercise 3.1: Read-Only Tool (`searchEvidenceClips`)</h2>
              <p>Registered with `readOnlyHint: true` — executes autonomously.</p>
            </div>
          </header>

          <div className="webmcp-form-row">
            <label htmlFor="mcp-player-select">Player Filter</label>
            <select
              id="mcp-player-select"
              value={playerQuery}
              onChange={(e) => setPlayerQuery(e.target.value)}
            >
              <option value="Himass">Himass</option>
              <option value="TanVuu">TanVuu</option>
              <option value="">All Players</option>
            </select>
          </div>

          <button type="button" className="btn-primary touch-target" onClick={runReadOnlyTool}>
            <Play size={16} aria-hidden="true" />
            <span>Invoke searchEvidenceClips</span>
          </button>
        </article>

        <article className="webmcp-card">
          <header className="webmcp-card-header">
            <ShieldAlert size={20} aria-hidden="true" />
            <div>
              <h2>Exercise 3.2: Mutating Tool (`sendSupportMessage`)</h2>
              <p>Enforces `client.requestUserInteraction()` Human-in-the-Loop consent.</p>
            </div>
          </header>

          <div className="webmcp-form-row">
            <label htmlFor="mcp-room-select">Target Room</label>
            <select
              id="mcp-room-select"
              value={roomTarget}
              onChange={(e) => setRoomTarget(e.target.value)}
            >
              <option value="appeal-hub">appeal-hub (#JusticeForHimassTanVuu)</option>
              <option value="hen-ho">hen-ho (Hẹn Hò Nhưng Không Yêu)</option>
            </select>
          </div>

          <div className="webmcp-form-row">
            <label htmlFor="mcp-appeal-text">Appeal Message</label>
            <textarea
              id="mcp-appeal-text"
              rows={3}
              value={appealText}
              onChange={(e) => setAppealText(e.target.value)}
            />
          </div>

          <button type="button" className="btn-primary touch-target" onClick={runMutatingTool}>
            <ShieldAlert size={16} aria-hidden="true" />
            <span>Invoke sendSupportMessage (HITL)</span>
          </button>
        </article>
      </div>

      <div className="webmcp-meta-bar">
        <a href="/llms.txt" target="_blank" rel="noreferrer" className="llms-link">
          <FileText size={16} aria-hidden="true" />
          <span>Inspect /public/llms.txt Agent Contract</span>
        </a>
        <a href="/robots.txt" target="_blank" rel="noreferrer" className="llms-link">
          <FileText size={16} aria-hidden="true" />
          <span>Inspect /public/robots.txt</span>
        </a>
      </div>

      {toolError && (
        <div className="mcp-alert" role="alert">
          <XCircle size={18} aria-hidden="true" />
          <span>{toolError}</span>
        </div>
      )}

      {toolOutput && (
        <div className="mcp-output">
          <h3>Last Tool Execution Result</h3>
          <pre>{JSON.stringify(toolOutput, null, 2)}</pre>
        </div>
      )}

      <div className="mcp-logs">
        <h3>Agent Execution Audit Log</h3>
        {mcpLogs.length === 0 ? (
          <p className="muted-text">No WebMCP invocations recorded yet.</p>
        ) : (
          <ul>
            {mcpLogs.map((log) => (
              <li key={log.id} className="mcp-log-item">
                <CheckCircle2 size={15} aria-hidden="true" />
                <strong>{log.tool}</strong>
                <span className="log-status">{log.status}</span>
                <span>{log.detail}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
