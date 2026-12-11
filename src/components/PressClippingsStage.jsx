import { useState } from 'react';
import { PRESS_CLIPPINGS } from '../data.js';

const TILTS = [-3.2, 2.4, -1.8, 2.9, -2.5];

export default function PressClippingsStage({ lang }) {
  const [activeIdx, setActiveIdx] = useState(null);
  const activeClip = activeIdx !== null ? PRESS_CLIPPINGS[activeIdx] : null;

  const stepArticle = (dir) => {
    setActiveIdx((prev) => (prev + dir + PRESS_CLIPPINGS.length) % PRESS_CLIPPINGS.length);
  };

  return (
    <div className="pc-stage">
      <div className="pc-grid-bg" aria-hidden="true" />
      <div className="pc-ambient-glow" aria-hidden="true" />

      {/* Header */}
      <div className="pc-header">
        <h2 className="pc-title">
          Press &amp; <em>Paper Clippings</em>
        </h2>
        <p className="pc-sub">
          {lang === 'en'
            ? 'Cut-out newspaper & media archives of Chitlur Ramesh Goud. Click any clipping to pause the wire and read the full broadsheet.'
            : 'చిట్లూరు రమేష్ గౌడ్ పత్రికా కటింగ్‌ల ఆర్కైవ్. పూర్తిగా చదవడానికి ఏదైనా కటింగ్‌పై క్లిక్ చేయండి.'}
        </p>
      </div>

      {/* Hanging Wire + Pinned Newspaper Clippings */}
      <div className="pc-wire-wrap">
        {/* Taut steel wire positioned directly through the clothespins */}
        <div className="pc-steel-wire" aria-hidden="true" />

        <div className="pc-marquee-viewport">
          <div className={`pc-marquee-track ${activeClip ? 'is-paused' : ''}`}>
            {[...PRESS_CLIPPINGS, ...PRESS_CLIPPINGS].map((clip, idx) => {
              const realIdx = idx % PRESS_CLIPPINGS.length;
              return (
                <button
                  key={`${clip.date}-${idx}`}
                  type="button"
                  className={`np-clipping ${activeIdx === realIdx ? 'is-selected' : ''}`}
                  style={{
                    '--tilt': `${TILTS[idx % TILTS.length]}deg`,
                    '--sway-delay': `${(idx % 5) * -0.85}s`
                  }}
                  onClick={() => setActiveIdx(realIdx)}
                >
                  {/* Wooden / Metallic Clothespin gripping the wire & top of paper */}
                  <span className="np-clothespin" aria-hidden="true">
                    <span className="np-pin-spring" />
                  </span>

                  <div className="np-paper">
                    {/* Newspaper Masthead */}
                    <div className="np-masthead">
                      <span className="np-outlet">{clip.outlet}</span>
                      <span className="np-date">{clip.date}</span>
                    </div>

                    <div className="np-double-rule" />

                    {/* Newspaper Headline */}
                    <h3 className="np-headline">{clip[lang].title}</h3>

                    {/* Photo + Two-Column Newsprint Body */}
                    <div className="np-columns">
                      <div className="np-photo-box">
                        <img
                          src={clip.img}
                          alt={clip[lang].title}
                          className="np-photo"
                          loading="lazy"
                        />
                        <span className="np-stamp">{clip.tag}</span>
                      </div>
                      <p className="np-copy">{clip[lang].body}</p>
                    </div>

                    <div className="np-footer">
                      <span>VOL. XXVI • ANANTAPUR</span>
                      <span className="np-read-link">
                        {lang === 'en' ? 'OPEN CLIPPING ↗' : 'చదవండి ↗'}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Expanded Broadsheet Reader Modal */}
      {activeClip && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveIdx(null);
          }}
        >
          <div className="np-modal pc-modal-pop">
            <button
              className="np-modal-close"
              type="button"
              aria-label="Close"
              onClick={() => setActiveIdx(null)}
            >
              ✕
            </button>

            <div className="np-masthead">
              <span className="np-outlet">{activeClip.outlet}</span>
              <span className="np-date">{activeClip.date}</span>
            </div>
            <div className="np-double-rule" />

            <h3 className="np-modal-headline">{activeClip[lang].title}</h3>

            <div className="np-modal-grid">
              <img src={activeClip.img} alt={activeClip[lang].title} className="np-modal-photo" />
              <div>
                <div className="np-stamp" style={{ position: 'static', display: 'inline-block', marginBottom: '0.6rem' }}>
                  {activeClip.tag}
                </div>
                <p className="np-modal-copy">{activeClip[lang].body}</p>
              </div>
            </div>

            <div className="pc-modal-actions" style={{ marginTop: '1.1rem', paddingTop: '0.9rem', borderTop: '1px solid #c5bca8' }}>
              <div className="pc-modal-nav">
                <button type="button" className="np-nav-btn" onClick={() => stepArticle(-1)}>
                  ← {lang === 'en' ? 'Prev Clipping' : 'మునుపటి'}
                </button>
                <span className="np-modal-count">
                  {activeIdx + 1} / {PRESS_CLIPPINGS.length}
                </span>
                <button type="button" className="np-nav-btn" onClick={() => stepArticle(1)}>
                  {lang === 'en' ? 'Next Clipping' : 'తదుపరి'} →
                </button>
              </div>

              {activeClip.videoUrl && (
                <a
                  href={activeClip.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-pill"
                >
                  {lang === 'en' ? 'WATCH ON YOUTUBE ↗' : 'యూట్యూబ్‌లో చూడండి ↗'}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
