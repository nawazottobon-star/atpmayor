import { useEffect, useRef, useState } from 'react';
import { TIMELINE, GALLERY_PANELS } from '../data.js';

// Deeper, more aesthetic curve points in 1000x600 SVG space
const getCurvePoint = (u) => {
  const inv = 1 - u;
  // Quadratic Bezier: P0(95, 58) -> P1(310, 360) -> P2(885, 415)
  const x = inv * inv * 95 + 2 * inv * u * 310 + u * u * 885;
  const y = inv * inv * 58 + 2 * inv * u * 360 + u * u * 415;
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
      setActiveIdx((prev) => (prev + 1) % TIMELINE.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [visible, isPaused]);

  const handleMouseMove = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ rx: -ny * 2, ry: nx * 2 });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0 });

  // Target coordinates on the curve for the active card's spotlight beam
  const activeU = activeIdx / (TIMELINE.length - 1);
  const targetPt = getCurvePoint(activeU);
  const targetCenterX = targetPt.x;
  const targetCenterY = targetPt.y + 70;

  // Clock hub at (835, 138)
  const hubX = 835;
  const hubY = 138;
  const dx = targetCenterX - hubX;
  const dy = targetCenterY - hubY;
  const len = Math.hypot(dx, dy) || 1;
  const perpX = (-dy / len) * 68;
  const perpY = (dx / len) * 68;

  // Long & short clock hand angles (advance smoothly with activeIdx)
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
          <span className="jtt-eyebrow">03 / 2004 – 2026</span>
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
        {/* Clock Dial (Long & Short Hands) + Sweeping Spotlight Beam + Deeper YSRCP Ribbon */}
        <svg
          className="jtt-arc-svg"
          viewBox="0 0 1000 600"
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
              <circle r="108" />
            </clipPath>
            <radialGradient id="jttClockVignette" cx="50%" cy="50%" r="50%">
              <stop offset="55%" stopColor="#050a14" stopOpacity="0" />
              <stop offset="88%" stopColor="#050a14" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#02040a" stopOpacity="0.92" />
            </radialGradient>
            <linearGradient id="jttBezelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b8bff" />
              <stop offset="50%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#00e68a" />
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

          {/* Soft Volumetric 3-Band YSRCP Spotlight Beam (Blue | White | Green) */}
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

          {/* Larger Luxury Chronograph Clock Dial in Upper-Right */}
          <g className="jtt-clock" transform={`translate(${hubX}, ${hubY})`}>
            {/* Outer ambient halo */}
            <circle r="142" fill="none" stroke="rgba(46, 123, 255, 0.18)" strokeWidth="1" />
            {/* Dark watch case */}
            <circle r="134" fill="#060c18" stroke="url(#jttBezelGrad)" strokeWidth="3" filter="url(#jttGlow)" />

            {/* YSR Wheel inside dial with soft dark rim vignette */}
            <image
              href="assets/images/ysr-clock-wheel.jpg"
              x="-110"
              y="-110"
              width="220"
              height="220"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#jttClockClip)"
              opacity="0.72"
            />
            <circle r="108" fill="url(#jttClockVignette)" />

            {/* 60-tick precision chronograph chapter ring */}
            {Array.from({ length: 60 }).map((_, idx) => {
              const a = (idx / 60) * Math.PI * 2 - Math.PI / 2;
              const isHour = idx % 5 === 0;
              const r1 = isHour ? 112 : 117;
              const r2 = 123;
              return (
                <line
                  key={idx}
                  x1={Math.cos(a) * r1}
                  y1={Math.sin(a) * r1}
                  x2={Math.cos(a) * r2}
                  y2={Math.sin(a) * r2}
                  stroke={isHour ? '#ffffff' : 'rgba(180, 200, 235, 0.45)'}
                  strokeWidth={isHour ? '2.2' : '1'}
                />
              );
            })}

            {/* Bold 12 / 3 / 6 / 9 Clock Numerals */}
            {[
              { lbl: '12', x: 0, y: -96 },
              { lbl: '3', x: 98, y: 5 },
              { lbl: '6', x: 0, y: 105 },
              { lbl: '9', x: -98, y: 5 }
            ].map((n) => (
              <text
                key={n.lbl}
                x={n.x}
                y={n.y}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="14"
                fontWeight="700"
                fontFamily="Space Grotesk, sans-serif"
                style={{ textShadow: '0 2px 6px rgba(0,0,0,0.95)' }}
              >
                {n.lbl}
              </text>
            ))}

            {/* Tapered Short Hour Hand */}
            <g transform={`rotate(${shortHandAngle})`} style={{ transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)' }}>
              <polygon points="-4,12 4,12 1.5,-66 -1.5,-66" fill="#00e68a" stroke="#04120c" strokeWidth="1" />
            </g>
            {/* Tapered Long Minute Hand */}
            <g transform={`rotate(${longHandAngle})`} style={{ transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)' }}>
              <polygon points="-3,14 3,14 1,-102 -1,-102" fill="#ffffff" stroke="#081020" strokeWidth="1" />
            </g>
            {/* Center Crown Pin */}
            <circle r="9" fill="#0b4ea2" stroke="#ffffff" strokeWidth="2.5" filter="url(#jttGlow)" />
          </g>

          {/* Deeper 3-Strand YSRCP Party-Colour Curved Ribbon */}
          <path
            className="jtt-spline-path"
            d="M 95 52 Q 310 354 885 409"
            fill="none"
            stroke="#2e7bff"
            strokeWidth="3.2"
            filter="url(#jttGlow)"
          />
          <path
            className="jtt-spline-path"
            d="M 95 58 Q 310 360 885 415"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.2"
          />
          <path
            className="jtt-spline-path"
            d="M 95 64 Q 310 366 885 421"
            fill="none"
            stroke="#00e68a"
            strokeWidth="3.2"
            filter="url(#jttGlow)"
          />
        </svg>

        {/* Cards Stacked Along the Deeper Curve */}
        <div className="jtt-cards-row">
          {TIMELINE.map((item, idx) => {
            const u = idx / (TIMELINE.length - 1);
            const pt = getCurvePoint(u);
            const isFocus = activeIdx === idx;
            const dist = Math.abs(activeIdx - idx);
            const photo = GALLERY_PANELS[idx % GALLERY_PANELS.length]?.img;

            // Convert 1000x600 SVG coords to % and center horizontally
            const leftPct = (pt.x / 1000) * 100 - 7.5;
            const topPct = (pt.y / 600) * 100 - 5.2;

            return (
              <div
                key={item.year}
                className={`jtt-node-col ${isFocus ? 'is-active' : ''}`}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  '--stagger': idx,
                  zIndex: isFocus ? 30 : 10 + idx,
                  opacity: isFocus ? 1 : Math.max(0.48, 0.8 - dist * 0.08)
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
                    <img src={photo} alt={item[lang].title} loading="lazy" />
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
