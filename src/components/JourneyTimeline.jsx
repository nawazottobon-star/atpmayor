import { useEffect, useRef, useState } from 'react';
import { TIMELINE, GALLERY_PANELS } from '../data.js';

// Reverse order: most recent achievement (Mayor) at the top, earliest at the bottom
const ORDERED_TIMELINE = [...TIMELINE].reverse();

// Smooth top-to-bottom curve in 1000x820 SVG space (matches .jtt-stage 820px height 1:1)
const getCurvePoint = (u) => {
  const inv = 1 - u;
  const x = inv * inv * 85 + 2 * inv * u * 440 + u * u * 890;
  const y = inv * inv * 82 + 2 * inv * u * 355 + u * u * 525;
  return { x, y };
};

export default function JourneyTimeline({ visible, lang }) {
  const stageRef = useRef(null);
  const [entered, setEntered] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    if (visible) {
      const id = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(id);
    }
  }, [visible]);

  // Auto-advance spotlight beam every 2 seconds unless paused by clicking a card
  useEffect(() => {
    if (!visible || isPaused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % ORDERED_TIMELINE.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [visible, isPaused]);

  const handleMouseMove = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ rx: -ny * 1.8, ry: nx * 1.8 });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0 });

  const activeU = activeIdx / (ORDERED_TIMELINE.length - 1);
  const targetPt = getCurvePoint(activeU);
  const targetCenterX = targetPt.x;
  const targetCenterY = targetPt.y + 85;

  // Clock hub at (845, 145)
  const hubX = 845;
  const hubY = 145;
  const dx = targetCenterX - hubX;
  const dy = targetCenterY - hubY;
  const len = Math.hypot(dx, dy) || 1;
  const perpX = (-dy / len) * 68;
  const perpY = (dx / len) * 68;

  const longHandAngle = -90 + activeIdx * 55;
  const shortHandAngle = 150 + activeIdx * 24;

  return (
    <div
      ref={stageRef}
      className={`jtt-stage ${entered ? 'is-entered' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => {
        if (isPaused) setIsPaused(false);
      }}
    >
      {/* LEFT COLUMN: Title + Bottom-Left Ramesh & Jagan Photo */}
      <div className="jtt-left-col">
        <div>
          <span className="jtt-eyebrow">03 / 2026 – 2004</span>
          <h2 className="serif-display jtt-title">
            A<br />JOURNEY<br />THROUGH<br />TIME
          </h2>
        </div>

        <div
          className="jtt-left-photo-card"
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src="assets/images/event-jagan-meeting-1.jpg"
            alt="Chitlur Ramesh Goud with Y. S. Jagan Mohan Reddy"
          />
          <div className="jtt-left-photo-cap">
            {lang === 'en'
              ? 'With Party President Y. S. Jagan Mohan Reddy'
              : 'వైఎస్ జగన్ మోహన్ రెడ్డితో చిట్లూరు రమేష్ గౌడ్'}
          </div>
        </div>
      </div>

      {/* RIGHT 3D STAGE */}
      <div
        className="jtt-right-stage"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
        }}
      >
        {/* Clock Dial + Sweeping Spotlight Beam + YSRCP Ribbon */}
        <svg
          className="jtt-arc-svg"
          viewBox="0 0 1000 820"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="jttBeamBlueFade" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2e7bff" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#0b4ea2" stopOpacity="0.16" />
            </linearGradient>
            <linearGradient id="jttBeamWhiteFade" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.18" />
            </linearGradient>
            <linearGradient id="jttBeamGreenFade" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#00e68a" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#008751" stopOpacity="0.16" />
            </linearGradient>
            <clipPath id="jttClockClip">
              <circle r="96" />
            </clipPath>
            <radialGradient id="jttClockVignette" cx="50%" cy="50%" r="50%">
              <stop offset="72%" stopColor="#050a14" stopOpacity="0" />
              <stop offset="94%" stopColor="#050a14" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#02040a" stopOpacity="0.85" />
            </radialGradient>
            <linearGradient id="jttBezelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b8bff" />
              <stop offset="32%" stopColor="#f5c451" />
              <stop offset="68%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#00e68a" />
            </linearGradient>
            <linearGradient id="jttGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffe08a" />
              <stop offset="50%" stopColor="#f5c451" />
              <stop offset="100%" stopColor="#b87d14" />
            </linearGradient>
            <filter id="jttGlow">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="jttBeamSoft" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="9" />
            </filter>
          </defs>

          {/* Soft Volumetric 3-Band YSRCP Spotlight Beam */}
          <g filter="url(#jttBeamSoft)">
            <polygon
              points={`${hubX},${hubY} ${targetCenterX + perpX * 1.15},${targetCenterY + perpY * 1.15} ${targetCenterX + perpX * 0.32},${targetCenterY + perpY * 0.32}`}
              fill="url(#jttBeamBlueFade)"
              opacity="0.62"
              style={{ transition: 'all 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
            <polygon
              points={`${hubX},${hubY} ${targetCenterX + perpX * 0.32},${targetCenterY + perpY * 0.32} ${targetCenterX - perpX * 0.32},${targetCenterY - perpY * 0.32}`}
              fill="url(#jttBeamWhiteFade)"
              opacity="0.58"
              style={{ transition: 'all 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
            <polygon
              points={`${hubX},${hubY} ${targetCenterX - perpX * 0.32},${targetCenterY - perpY * 0.32} ${targetCenterX - perpX * 1.15},${targetCenterY - perpY * 1.15}`}
              fill="url(#jttBeamGreenFade)"
              opacity="0.62"
              style={{ transition: 'all 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </g>

          {/* Upper-Right Royal Grand Chronograph Clock (Center Portrait Unobstructed) */}
          <g className="jtt-clock" transform={`translate(${hubX}, ${hubY})`}>
            {/* Outer Royal Halo & Double Bezel */}
            <circle r="148" fill="none" stroke="rgba(245, 196, 81, 0.22)" strokeWidth="1" />
            <circle r="142" fill="none" stroke="rgba(59, 139, 255, 0.28)" strokeWidth="1.2" />
            <circle r="136" fill="#060c18" stroke="url(#jttBezelGrad)" strokeWidth="3.5" filter="url(#jttGlow)" />
            <circle r="129" fill="none" stroke="url(#jttGoldGrad)" strokeWidth="1" opacity="0.65" />

            {/* Clear YSR Portrait & Wheel inside Inner Gold Ring */}
            <image
              href="assets/images/ysr-clock-wheel.jpg"
              x="-98"
              y="-98"
              width="196"
              height="196"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#jttClockClip)"
              opacity="0.96"
            />
            <circle r="96" fill="url(#jttClockVignette)" />
            <circle r="96" fill="none" stroke="url(#jttGoldGrad)" strokeWidth="2" />

            {/* 60-tick Precision Chapter Ring */}
            {Array.from({ length: 60 }).map((_, idx) => {
              const a = (idx / 60) * Math.PI * 2 - Math.PI / 2;
              const isHour = idx % 5 === 0;
              const r1 = isHour ? 118 : 122;
              const r2 = 127;
              return (
                <line
                  key={idx}
                  x1={Math.cos(a) * r1}
                  y1={Math.sin(a) * r1}
                  x2={Math.cos(a) * r2}
                  y2={Math.sin(a) * r2}
                  stroke={isHour ? '#ffe08a' : 'rgba(200, 215, 240, 0.48)'}
                  strokeWidth={isHour ? '2.2' : '1'}
                />
              );
            })}

            {/* Royal Roman Numerals (XII / III / VI / IX) */}
            {[
              { lbl: 'XII', x: 0, y: -103 },
              { lbl: 'III', x: 109, y: 5 },
              { lbl: 'VI', x: 0, y: 113 },
              { lbl: 'IX', x: -109, y: 5 }
            ].map((n) => (
              <text
                key={n.lbl}
                x={n.x}
                y={n.y}
                textAnchor="middle"
                fill="#ffe08a"
                fontSize="13"
                fontWeight="700"
                fontFamily="Cormorant Garamond, Georgia, serif"
                letterSpacing="1"
              >
                {n.lbl}
              </text>
            ))}

            {/* Peripheral Orbital Hour Hand (sits on outer ring, never crosses portrait) */}
            <g transform={`rotate(${shortHandAngle})`} style={{ transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)' }}>
              <polygon points="-5,-97 5,-97 0,-118" fill="#00e68a" stroke="#ffffff" strokeWidth="1" filter="url(#jttGlow)" />
            </g>

            {/* Peripheral Orbital Minute Hand (sits on outer ring, never crosses portrait) */}
            <g transform={`rotate(${longHandAngle})`} style={{ transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)' }}>
              <polygon points="-3.5,-97 3.5,-97 0,-127" fill="#ffffff" stroke="#3b8bff" strokeWidth="1" filter="url(#jttGlow)" />
            </g>
          </g>

          {/* 3-Strand YSRCP Party-Colour Curved Ribbon connecting all 6 cards */}
          <path
            className="jtt-spline-path"
            d="M 85 76 Q 440 349 890 519"
            fill="none"
            stroke="#2e7bff"
            strokeWidth="3.2"
            filter="url(#jttGlow)"
          />
          <path
            className="jtt-spline-path"
            d="M 85 82 Q 440 355 890 525"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.2"
          />
          <path
            className="jtt-spline-path"
            d="M 85 88 Q 440 361 890 531"
            fill="none"
            stroke="#00e68a"
            strokeWidth="3.2"
            filter="url(#jttGlow)"
          />
        </svg>

        {/* Non-Overlapping Cards Centered Dead-On Each Timeline Dot */}
        <div className="jtt-cards-row">
          {ORDERED_TIMELINE.map((item, idx) => {
            const u = idx / (ORDERED_TIMELINE.length - 1);
            const pt = getCurvePoint(u);
            const isFocus = activeIdx === idx;
            const dist = Math.abs(activeIdx - idx);
            const photo = GALLERY_PANELS[(ORDERED_TIMELINE.length - 1 - idx) % GALLERY_PANELS.length]?.img;

            const leftPct = (pt.x / 1000) * 100;
            const topPct = (pt.y / 820) * 100;

            return (
              <div
                key={item.year}
                className={`jtt-node-col ${isFocus ? 'is-active' : ''}`}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  '--stagger': idx,
                  zIndex: isFocus ? 30 : 10 + idx,
                  opacity: isFocus ? 1 : Math.max(0.55, 0.85 - dist * 0.06)
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx(idx);
                  setIsPaused(true);
                }}
              >
                <div className="jtt-node-label">{item.year}</div>
                <div className="jtt-milestone-dot" />

                <article className="jtt-card">
                  <div className="jtt-card-img-wrap">
                    <img
                      src={photo}
                      alt={item[lang].title}
                      loading="lazy"
                      style={
                        photo?.includes('event-press-ysrcp-scarf')
                          ? { objectPosition: '56% 34%' }
                          : undefined
                      }
                    />
                  </div>
                  <div className="jtt-card-body">
                    <div className="jtt-card-year">{item.year}</div>
                    <h3 className="jtt-card-title">{item[lang].title}</h3>
                    <p className="jtt-card-desc">{item[lang].desc}</p>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
