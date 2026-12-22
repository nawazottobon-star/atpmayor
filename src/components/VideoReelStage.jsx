import { useEffect, useRef, useState } from 'react';
import { VIDEO_REEL } from '../data.js';

const YT_RSS_PROXY =
  'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.youtube.com%2Ffeeds%2Fvideos.xml%3Fchannel_id%3DUClMlhhH0Yd2to49k3y239hg';

export default function VideoReelStage({ lang }) {
  const [reels, setReels] = useState(VIDEO_REEL);
  const [unmutedIdx, setUnmutedIdx] = useState(null);
  const iframeRefs = useRef([]);

  useEffect(() => {
    let active = true;

    const loadLatestShorts = async () => {
      try {
        const res = await fetch('/api/shorts');
        if (res.ok) {
          const data = await res.json();
          if (active && Array.isArray(data?.shorts) && data.shorts.length > 0) {
            setReels((prev) =>
              data.shorts.slice(0, 4).map((item, idx) => ({
                ...(prev[idx] || prev[0]),
                id: item.id || `0${idx + 1}`,
                youtubeId: item.youtubeId
              }))
            );
            return;
          }
        }
      } catch {
        // Fallback for static hosting (e.g. Hostinger) or local Vite dev
      }

      try {
        const rssRes = await fetch(YT_RSS_PROXY);
        if (!rssRes.ok) return;
        const rssData = await rssRes.json();
        const items = (rssData?.items || [])
          .map((entry) => {
            const match = (entry.link || entry.guid || '').match(/([A-Za-z0-9_-]{11})$/);
            return match ? { youtubeId: match[1], title: entry.title } : null;
          })
          .filter(Boolean)
          .slice(0, 4);

        if (active && items.length > 0) {
          setReels((prev) =>
            items.map((item, idx) => ({
              ...(prev[idx] || prev[0]),
              id: `0${idx + 1}`,
              youtubeId: item.youtubeId,
              en: item.title || prev[idx]?.en || 'Mayor In Action'
            }))
          );
        }
      } catch {
        // Keep built-in fallback list silently
      }
    };

    loadLatestShorts();
    return () => {
      active = false;
    };
  }, []);

  const sendPlayerCommand = (iframe, func) => {
    if (!iframe?.contentWindow) return;
    iframe.contentWindow.postMessage(
      JSON.stringify({ event: 'command', func, args: '' }),
      '*'
    );
  };

  const toggleSound = (idx) => {
    const nextIdx = unmutedIdx === idx ? null : idx;
    setUnmutedIdx(nextIdx);
    iframeRefs.current.forEach((frame, i) => {
      sendPlayerCommand(frame, i === nextIdx ? 'unMute' : 'mute');
      if (i === nextIdx) sendPlayerCommand(frame, 'playVideo');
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

      {/* 4 Side-by-Side 9:16 Vertical Shorts (Autoplay, Muted, Loop) */}
      <div className="vr-reels-grid">
        {reels.slice(0, 4).map((item, idx) => {
          const isSoundOn = unmutedIdx === idx;
          const embedSrc = `https://www.youtube-nocookie.com/embed/${item.youtubeId}?autoplay=1&mute=1&loop=1&playlist=${item.youtubeId}&controls=0&playsinline=1&modestbranding=1&rel=0&iv_load_policy=3&enablejsapi=1`;

          return (
            <div
              key={`${item.id}-${item.youtubeId}`}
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
              aria-label={`${item[lang] || item.en} — ${isSoundOn ? 'Mute' : 'Unmute'}`}
            >
              <iframe
                ref={(el) => {
                  iframeRefs.current[idx] = el;
                }}
                src={embedSrc}
                title={item[lang] || item.en}
                allow="autoplay; encrypted-media; picture-in-picture"
                className="vr-reel-iframe"
                loading="lazy"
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
