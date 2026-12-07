import { useEffect, useRef, useState } from 'react';
import { Award, Pause, Play, Volume2, VolumeX } from 'lucide-react';

/**
 * Exercise 1.1: 60fps Vertical ReelCard with IntersectionObserver({ threshold: 0.75 }),
 * guarded video.play().catch(), offscreen pause(), and WCAG 2.2 AA semantic controls.
 */
export function ReelCard({ reel, onEndorse }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isEndorsing, setIsEndorsing] = useState(false);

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
              // Autoplay blocked: fallback to muted and retry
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

  const badgeState =
    reel.fps >= 59.4 ? 'NOMINAL' : reel.fps >= 55 ? 'MARGINAL' : 'DESYNC';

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
          <span className={`telemetry-badge badge-${badgeState.toLowerCase()}`}>
            {badgeState} · {reel.fps.toFixed(1)} FPS
          </span>
          <span className="reel-stage-pill">{reel.stage}</span>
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
          </div>
        </div>
      </div>
    </article>
  );
}
