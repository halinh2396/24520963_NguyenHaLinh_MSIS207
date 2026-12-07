import { memo } from 'react';
import { Activity, Award, ShieldCheck, Video } from 'lucide-react';

export const EvidenceCard = memo(function EvidenceCard({ data, onSelectReel, onEndorse }) {
  const badgeState =
    data.fps >= 59.4 ? 'NOMINAL' : data.fps >= 55 ? 'MARGINAL' : 'DESYNC';

  return (
    <article className="evidence-card" data-status={badgeState}>
      <header className="evidence-card-header">
        <span className="player-tag">{data.player}</span>
        <span className={`telemetry-badge badge-${badgeState.toLowerCase()}`}>
          {badgeState} · {data.fps.toFixed(1)} FPS
        </span>
      </header>

      <h3 className="evidence-card-title">{data.title}</h3>
      <p className="evidence-card-stage">{data.stage}</p>
      <p className="evidence-card-summary">{data.summary}</p>

      <dl className="evidence-metrics">
        <div>
          <dt>Recoil</dt>
          <dd>{data.verticalRecoilDeg}°</dd>
        </div>
        <div>
          <dt>Sync Offset</dt>
          <dd>{data.syncOffsetMs}ms</dd>
        </div>
        <div>
          <dt>Endorsements</dt>
          <dd>{data.endorsements}</dd>
        </div>
      </dl>

      <footer className="evidence-card-actions">
        <button
          type="button"
          className="btn-secondary touch-target"
          onClick={() => onSelectReel(data._id)}
          aria-label={`Watch 60fps handcam reel for ${data.title}`}
        >
          <Video size={16} aria-hidden="true" />
          <span>Watch POV</span>
        </button>

        <button
          type="button"
          className="btn-primary touch-target"
          onClick={() => onEndorse(data._id)}
          aria-label={`Endorse ${data.title}, current count ${data.endorsements}`}
        >
          <Award size={16} aria-hidden="true" />
          <span>Endorse ({data.endorsements})</span>
        </button>
      </footer>

      <div className="evidence-meta-footer">
        <ShieldCheck size={14} aria-hidden="true" />
        <span>ID: {data._id.slice(-6)}</span>
        <Activity size={14} aria-hidden="true" />
        <span>{new Date(data.date).toLocaleDateString('vi-VN')}</span>
      </div>
    </article>
  );
});
