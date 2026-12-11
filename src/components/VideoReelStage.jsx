import { useRef, useState } from 'react';
import { VIDEO_REEL } from '../data.js';

export default function VideoReelStage({ lang }) {
  const [unmutedIdx, setUnmutedIdx] = useState(null);
  const videoRefs = useRef([]);

  const toggleSound = (idx) => {
    const nextIdx = unmutedIdx === idx ? null : idx;
    setUnmutedIdx(nextIdx);
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      v.muted = i !== nextIdx;
      if (i === nextIdx) v.play().catch(() => {});
    });
  };

  return (
    <div className="vr-stage">
      <div className="vr-header">
        <span className="eyebrow">05 / ON THE GROUND</span>
        <h2 className="vr-title">
          {lang === 'en' ? 'Mayor ' : 'మేయర్ '}
          <em>{lang === 'en' ? 'In Action' : 'కార్యాచరణ'}</em>
        </h2>
      </div>

      {/* Side-by-Side 9:16 Vertical Reels (Autoplay, Muted, Loop) */}
      <div className="vr-reels-grid">
        {VIDEO_REEL.map((item, idx) => {
          const isSoundOn = unmutedIdx === idx;
          return (
            <div
              key={item.id}
              className={`vr-reel-card ${isSoundOn ? 'is-unmuted' : ''}`}
              onClick={() => toggleSound(idx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleSound(idx);
                }
              }}
              aria-label={`${item[lang]} — ${isSoundOn ? 'Mute' : 'Unmute'}`}
            >
              <video
                ref={(el) => {
                  videoRefs.current[idx] = el;
                }}
                src={item.src}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="vr-reel-video"
              />
              <div className="vr-reel-overlay">
                <span className="vr-sound-tag">
                  {isSoundOn ? '🔊' : '🔇'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
