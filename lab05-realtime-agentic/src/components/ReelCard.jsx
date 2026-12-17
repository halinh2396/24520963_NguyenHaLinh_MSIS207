import { useEffect, useRef, useState } from 'react';
import { Award, Check, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { RecoilTelemetryHud } from './RecoilTelemetryHud';

/**
 * Exercise 1.1 & Homework 1: 60fps Vertical ReelCard with IntersectionObserver({ threshold: 0.75 }),
 * RecoilTelemetryHud overlay, and idempotent signature petition button.
 */
export function ReelCard({ reel, onEndorse }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isEndorsing, setIsEndorsing] = useState(false);
  const [zone, setZone] = useState('SEA-VN');
  const [signatureStatus, setSignatureStatus] = useState('');

  useEffect(() => {
    const videoEl = videoRef.current;
    const containerEl = containerRef.current;
    if (!videoEl || !containerEl) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoEl
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {
              videoEl.muted = true;
              setIsMuted(true);
              videoEl.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
            });
        } else {
          videoEl.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.75 }
    );

    observer.observe(containerEl);
    return () => observer.disconnect();
  }, []);

  const togglePlayback = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (videoEl.paused) {
      videoEl
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      videoEl.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.muted = !videoEl.muted;
    setIsMuted(videoEl.muted);
  };

  const handleEndorseClick = async () => {
    setIsEndorsing(true);
    try {
      await onEndorse(reel._id);
    } finally {
      setIsEndorsing(false);
    }
  };

  const handleSignPetition = async () => {
    setIsEndorsing(true);
    try {
      const res = await fetch(`/api/v2/reels/${reel._id}/signatures`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-student-uid': '24520963',
        },
        body: JSON.stringify({ voterUid: '24520963' }),
      });
      if (res.status === 409) {
        setSignatureStatus('409: Already Signed');
        return;
      }
      if (res.ok) {
        setSignatureStatus('Signed (201)');
        await onEndorse(reel._id, { skipNetwork: true, updated: await res.json() });
      }
    } catch {
      setSignatureStatus('Offline Demo');
    } finally {
      setIsEndorsing(false);
    }
  };

  return (
    <article ref={containerRef} className="reel-card" aria-label={reel.title}>
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        muted={isMuted}
        loop
        playsInline
        preload="metadata"
      />

      <div className="reel-overlay">
        <div className="reel-hud-top">
          <RecoilTelemetryHud telemetry={reel} zone={zone} />

          <div className="reel-hud-top-right">
            <label className="sr-only" htmlFor={`zone-${reel._id}`}>
              Server Zone
            </label>
            <select
              id={`zone-${reel._id}`}
              className="zone-select"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
            >
              <option value="SEA-VN">SEA-VN</option>
              <option value="APAC">APAC</option>
              <option value="KR-JP">KR-JP</option>
            </select>
            <span className="reel-stage-pill">{reel.stage}</span>
          </div>
        </div>

        <div className="reel-hud-bottom">
          <div className="reel-info">
            <h3 className="reel-title">{reel.title}</h3>
            <p className="reel-summary">{reel.summary}</p>
            <div className="ticker-viewport" aria-label="Live telemetry ticker">
              <div className="ticker-track">
                <span>
                  #{reel.player} · Recoil: {reel.verticalRecoilDeg}° · Sync: {reel.syncOffsetMs}ms ·
                  Verified by Nguyễn Hà Linh (24520963) ·&nbsp;
                </span>
                <span aria-hidden="true">
                  #{reel.player} · Recoil: {reel.verticalRecoilDeg}° · Sync: {reel.syncOffsetMs}ms ·
                  Verified by Nguyễn Hà Linh (24520963) ·&nbsp;
                </span>
              </div>
            </div>
          </div>

          <div className="reel-controls">
            <button
              type="button"
              className="reel-action-btn touch-target"
              aria-pressed={isPlaying}
              aria-label="Toggle reel playback"
              onClick={togglePlayback}
            >
              {isPlaying ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              className="reel-action-btn touch-target"
              aria-pressed={!isMuted}
              aria-label={isMuted ? 'Unmute reel audio' : 'Mute reel audio'}
              onClick={toggleMute}
            >
              {isMuted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
              <span>{isMuted ? 'Muted' : 'Sound'}</span>
            </button>

            <button
              type="button"
              className="reel-action-btn endorse-btn touch-target"
              disabled={isEndorsing}
              onClick={handleEndorseClick}
              aria-label={`Endorse reel ${reel.title}, ${reel.endorsements} endorsements`}
            >
              <Award size={20} aria-hidden="true" />
              <span>{reel.endorsements}</span>
            </button>

            <button
              type="button"
              className="reel-action-btn touch-target"
              disabled={isEndorsing}
              onClick={handleSignPetition}
              aria-label={`Sign idempotent petition for ${reel.title}`}
            >
              <Check size={18} aria-hidden="true" />
              <span>{signatureStatus || 'Sign'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
