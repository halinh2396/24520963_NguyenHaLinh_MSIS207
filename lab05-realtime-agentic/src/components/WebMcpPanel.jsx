import { useState } from 'react';
import { Bot, CheckCircle2, FileText, Play, ShieldAlert, XCircle } from 'lucide-react';
import { useAppState } from '../context/appContexts';

export function WebMcpPanel() {
  const { mcpLogs, evidenceList } = useAppState();
  const [playerQuery, setPlayerQuery] = useState('Himass');
  const [selectedReelId, setSelectedReelId] = useState(evidenceList[0]?._id || '');
  const [roomTarget, setRoomTarget] = useState('appeal-hub');
  const [appealText, setAppealText] = useState(
    'Verified 60fps handcam POV & 0ms sync offset for #JusticeForHimassTanVuu (Auditor: Nguyễn Hà Linh - 24520963).'
  );
  const [toolOutput, setToolOutput] = useState(null);
  const [toolError, setToolError] = useState('');

  const invokeTool = async (name, params) => {
    setToolError('');
    try {
      const res = await navigator.modelContext.invokeTool(name, params);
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
              <h2>Read-Only Tools (Ex 3.1 & HW 2)</h2>
              <p>`readOnlyHint: true` — autonomous inspection without mutations.</p>
            </div>
          </header>

          <div className="webmcp-form-row">
            <label htmlFor="mcp-player-select">Player Filter (`searchEvidenceClips`)</label>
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

          <div className="webmcp-form-row">
            <label htmlFor="mcp-reel-select">Target Reel (`queryEvidenceTelemetry` / `compareBanTimeline`)</label>
            <select
              id="mcp-reel-select"
              value={selectedReelId}
              onChange={(e) => setSelectedReelId(e.target.value)}
            >
              {evidenceList.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.player} — {r.stage} ({r.fps}fps)
                </option>
              ))}
            </select>
          </div>

          <div className="consent-actions" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-primary touch-target"
              onClick={() => invokeTool('searchEvidenceClips', { player: playerQuery })}
            >
              <Play size={16} aria-hidden="true" />
              <span>searchEvidenceClips</span>
            </button>
            <button
              type="button"
              className="btn-secondary touch-target"
              onClick={() => invokeTool('queryEvidenceTelemetry', { reelId: selectedReelId })}
            >
              <Play size={16} aria-hidden="true" />
              <span>queryEvidenceTelemetry</span>
            </button>
            <button
              type="button"
              className="btn-secondary touch-target"
              onClick={() => invokeTool('compareBanTimeline', { reelId: selectedReelId })}
            >
              <Play size={16} aria-hidden="true" />
              <span>compareBanTimeline</span>
            </button>
          </div>
        </article>

        <article className="webmcp-card">
          <header className="webmcp-card-header">
            <ShieldAlert size={20} aria-hidden="true" />
            <div>
              <h2>Mutating Tools with HITL Consent (Ex 3.2 & HW 2)</h2>
              <p>Enforces `client.requestUserInteraction()` before any state mutation.</p>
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
            <label htmlFor="mcp-appeal-text">Appeal Message / Verified Summary</label>
            <textarea
              id="mcp-appeal-text"
              rows={3}
              value={appealText}
              onChange={(e) => setAppealText(e.target.value)}
            />
          </div>

          <div className="consent-actions" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-primary touch-target"
              onClick={() =>
                invokeTool('draftCommunityAppeal', {
                  reelId: selectedReelId,
                  verifiedSummary: appealText,
                })
              }
            >
              <ShieldAlert size={16} aria-hidden="true" />
              <span>draftCommunityAppeal (HITL)</span>
            </button>
            <button
              type="button"
              className="btn-secondary touch-target"
              onClick={() =>
                invokeTool('sendSupportMessage', {
                  roomId: roomTarget,
                  messageContent: appealText,
                })
              }
            >
              <ShieldAlert size={16} aria-hidden="true" />
              <span>sendSupportMessage (HITL)</span>
            </button>
          </div>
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
