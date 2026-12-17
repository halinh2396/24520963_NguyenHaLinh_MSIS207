import { useMemo } from 'react';

const ZONE_OFFSETS = {
  'SEA-VN': 0.0,
  APAC: 0.4,
  'KR-JP': -0.3,
};

function calcZoneDelta(verticalRecoilDeg, zone) {
  const offset = ZONE_OFFSETS[zone] ?? 0;
  return Number((verticalRecoilDeg + offset).toFixed(2));
}

/**
 * Homework 1: Derived Telemetry Metric HUD Overlay (60fps Target).
 * Displays NOMINAL (>= 59.4), MARGINAL (>= 55), or DESYNC (< 55) badge
 * and regional recoil variance computed via pure useMemo.
 */
export function RecoilTelemetryHud({ telemetry, zone = 'SEA-VN' }) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry;

  const regionalVariance = useMemo(
    () => calcZoneDelta(verticalRecoilDeg, zone),
    [verticalRecoilDeg, zone]
  );

  const badgeState =
    fps >= 59.4 ? 'NOMINAL' : fps >= 55 ? 'MARGINAL' : 'DESYNC';

  return (
    <div className="hud-overlay-canvas" aria-label="Recoil Telemetry HUD">
      <span className={`telemetry-badge badge-${badgeState.toLowerCase()}`}>
        {badgeState} · {fps.toFixed(1)} FPS
      </span>
      <span className="hud-metric">
        Recoil: <strong>{verticalRecoilDeg.toFixed(1)}°</strong> ({zone}: {regionalVariance}°)
      </span>
      <span className="hud-metric">
        Sync: <strong>{syncOffsetMs}ms</strong>
      </span>
    </div>
  );
}
