import { useCallback, useEffect, useState } from 'react';
import {
  PROFILE,
  PILLARS,
  TIMELINE,
  MANDATE_STATS,
  GALLERY_PANELS,
  PRESS_CLIPPINGS,
  BROADCAST_CLIPS
} from './data.js';
import SceneCanvas from './components/SceneCanvas.jsx';
import AuraHero from './components/AuraHero.jsx';
import JourneyTimeline from './components/JourneyTimeline.jsx';
import PressClippingsStage from './components/PressClippingsStage.jsx';
import VideoReelStage from './components/VideoReelStage.jsx';

const UI = {
  en: {
    loaderSub: 'ANANTAPUR MAYORAL PORTAL',
    hudRole: 'AMC MAYOR',
    hudCenter: 'WELCOME TO MY WORLD',
    nav: [
      { id: 0, label: 'HOME', target: 0.0 },
      { id: 1, label: 'UNIVERSE', target: 0.21 },
      { id: 2, label: 'JOURNEY', target: 0.42 },
      { id: 3, label: 'ARCHIVE', target: 0.62 },
      { id: 4, label: 'REEL', target: 0.80 },
      { id: 5, label: 'CONNECT', target: 0.97 }
    ],
    heroCta: 'SCROLL TO ENTER ↓',
    universeTitleTop: 'THE PEOPLE’S',
    universeTitleBottom: 'UNIVERSE',
    universeHint: 'Click any orbiting 3D tile to inspect',
    timelineTitleTop: 'A JOURNEY',
    timelineTitleBottom: 'THROUGH TIME',
    timelineHint: '2004 – 2026 • Click any curved 3D card',
    mandateLabel: 'MANDATE & ARCHIVE',
    mandateSub: '62,219 Votes • +5,981 Margin • 62 Wards',
    openPressBtn: 'PRESS & BROADCAST ARCHIVE ↗',
    oathBadge: 'OATH OF OFFICE • NOV 23, 2026',
    pressHeading: 'HEADLINE PRESS CLIPPINGS (OCT – DEC 2026)',
    broadcastHeading: 'BROADCAST CLIPS & OATH SPEECH',
    watchYoutube: 'WATCH ON YOUTUBE ↗'
  },
  te: {
    loaderSub: 'అనంతపురం మేయర్ పోర్టల్',
    hudRole: 'అనంతపురం మేయర్',
    hudCenter: 'ప్రజా సేవలో నా ప్రయాణం',
    nav: [
      { id: 0, label: 'హోమ్', target: 0.0 },
      { id: 1, label: 'బాధ్యతలు', target: 0.21 },
      { id: 2, label: 'ప్రయాణం', target: 0.42 },
      { id: 3, label: 'ఆర్కైవ్', target: 0.62 },
      { id: 4, label: 'వీడియోలు', target: 0.80 },
      { id: 5, label: 'సంప్రదించండి', target: 0.97 }
    ],
    heroCta: 'ప్రయాణం చూడండి ↓',
    universeTitleTop: 'ప్రజా ఆశీర్వాద',
    universeTitleBottom: 'విశ్వం',
    universeHint: 'వివరాల కోసం 3D కార్డ్‌పై క్లిక్ చేయండి',
    timelineTitleTop: 'కాలంతో పాటు',
    timelineTitleBottom: 'ప్రయాణం',
    timelineHint: '2004 – 2026 • 3D కార్డ్‌పై క్లిక్ చేయండి',
    mandateLabel: 'ప్రజా తీర్పు & ఆర్కైవ్',
    mandateSub: '62,219 ఓట్లు • +5,981 మెజారిటీ • 62 డివిజన్లు',
    openPressBtn: 'వార్తలు & వీడియోలు ↗',
    oathBadge: 'ప్రమాణ స్వీకారం • నవంబర్ 23, 2026',
    pressHeading: 'ప్రధాన పత్రికా వార్తలు (అక్టోబర్ – డిసెంబర్ 2026)',
    broadcastHeading: 'ప్రసార వీడియోలు & ప్రమాణ స్వీకారం',
    watchYoutube: 'యూట్యూబ్‌లో చూడండి ↗'
  }
};

export default function App() {
  const [lang, setLang] = useState('en');
  const [loaded, setLoaded] = useState(false);
  const [scrollP, setScrollP] = useState(0);
  const [selectedPanel, setSelectedPanel] = useState(null);
  const [pressOpen, setPressOpen] = useState(false);

  const [isLiteMode, setIsLiteMode] = useState(() => {
    const prefersReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowCores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2;
    return Boolean(prefersReduced || lowCores);
  });

  const handleFallback = useCallback(() => setIsLiteMode(true), []);
  const handleSelectPanel = useCallback((panel) => setSelectedPanel(panel), []);
  const handleScrollProgress = useCallback((p) => setScrollP(p), []);

  useEffect(() => {
    document.documentElement.lang = lang === 'te' ? 'te' : 'en';
  }, [lang]);

  useEffect(() => {
    document.body.classList.toggle('fallback-2d', isLiteMode);
  }, [isLiteMode]);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 450);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isLiteMode) return;
    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollP(maxScroll > 0 ? window.scrollY / maxScroll : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isLiteMode]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSelectedPanel(null);
        setPressOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const scrollToRatio = (ratio) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: ratio * maxScroll, behavior: 'smooth' });
  };

  const activeIndex =
    scrollP < 0.14
      ? 0
      : scrollP < 0.34
      ? 1
      : scrollP < 0.54
      ? 2
      : scrollP < 0.72
      ? 3
      : scrollP < 0.88
      ? 4
      : 5;

  const t = UI[lang];

  // Clean non-overlapping section windows (zero double-exposure ghosting between sections)
  const plateau = (p, start, fadeInEnd, fadeOutStart, end) => {
    if (p <= start || p >= end) return 0;
    if (p < fadeInEnd) return (p - start) / (fadeInEnd - start);
    if (p > fadeOutStart) return (end - p) / (end - fadeOutStart);
    return 1;
  };

  const heroVis = Math.max(0, Math.min(1, (0.14 - scrollP) / 0.03));
  const universeVis = plateau(scrollP, 0.14, 0.17, 0.30, 0.33);
  const timelineVis = plateau(scrollP, 0.33, 0.36, 0.51, 0.54);
  const galleryVis = plateau(scrollP, 0.54, 0.57, 0.71, 0.74);
  const reelVis = plateau(scrollP, 0.74, 0.77, 0.87, 0.90);
  const closingVis = Math.max(0, Math.min(1, (scrollP - 0.90) / 0.03));

  return (
    <>
      {/* Loading Screen */}
      <div className={`loader ${loaded ? 'is-done' : ''}`} role="status" aria-live="polite">
        <div className="loader-inner">
          <div className="loader-brand">RAMESH</div>
          <div className="loader-sub">{t.loaderSub}</div>
          <div className="loader-bar-track">
            <div className="loader-bar-fill" style={{ width: loaded ? '100%' : '55%' }} />
          </div>
          <div className="ysrcp-tribar" aria-hidden="true">
            <span className="tri-blue" />
            <span className="tri-white" />
            <span className="tri-green" />
          </div>
        </div>
      </div>

      {/* Three.js 3D Stage */}
      <SceneCanvas
        isLiteMode={isLiteMode}
        onFallback={handleFallback}
        onSelectPanel={handleSelectPanel}
        onScrollProgress={handleScrollProgress}
      />

      {/* 2D Lite Backdrop */}
      <div className="lite-backdrop" aria-hidden="true">
        <div className="lite-orb lite-orb-blue" />
        <div className="lite-orb lite-orb-green" />
        <div className="lite-rings" />
      </div>

      {/* Fixed Minimal Top HUD */}
      <header className="hud-top">
        <button type="button" className="brand-lockup" onClick={() => scrollToRatio(0)}>
          <span className="brand-word">RAMESH</span>
          <span className="ysrcp-pill">
            <span className="dot-blue" />
            <span className="dot-white" />
            <span className="dot-green" />
            <span>{t.hudRole}</span>
          </span>
        </button>

        <div className="hud-actions" aria-hidden="true" />
      </header>

      {/* Left Chapter Nav (AURA ▶ style) */}
      <nav className="chapter-nav" aria-label="Section navigation">
        {t.nav.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`chapter-link ${activeIndex === item.id ? 'active' : ''}`}
            onClick={() => scrollToRatio(item.target)}
          >
            <span className="tri">▶</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Pinned 600vh Cinema Scroll Track */}
      <div className="cinema-track">
        <div className="cinema-viewport">
          {/* STAGE 1: AURA SOUTH INDIAN HERO INTRO */}
          <section
            className="stage-layer stage-hero"
            style={{
              opacity: heroVis,
              pointerEvents: heroVis > 0.2 ? 'auto' : 'none'
            }}
          >
            <AuraHero
              scrollP={scrollP}
              lang={lang}
              fullName={PROFILE.fullName[lang]}
              title={PROFILE.title[lang]}
              onEnter={() => scrollToRatio(0.25)}
            />
          </section>

          {/* STAGE 2: THE PEOPLE'S UNIVERSE */}
          <section
            className="stage-layer stage-corner"
            style={{
              opacity: universeVis,
              transform: `translateY(${(1 - universeVis) * 24}px)`,
              pointerEvents: universeVis > 0.2 ? 'auto' : 'none'
            }}
          >
            <span className="eyebrow">02 / YSRCP BC CELL &amp; AMC</span>
            <h2 className="serif-display serif-line">
              {t.universeTitleTop} {t.universeTitleBottom}
            </h2>
          </section>

          {/* STAGE 3: A JOURNEY THROUGH TIME (3D Spatial Perspective Stage) */}
          <section
            className="stage-layer"
            style={{
              opacity: timelineVis,
              transform: `scale(${0.96 + timelineVis * 0.04})`,
              pointerEvents: timelineVis > 0.2 ? 'auto' : 'none'
            }}
          >
            <JourneyTimeline visible={timelineVis > 0.15} lang={lang} />
          </section>

          {/* STAGE 4: PRESS & PAPER CLIPPINGS */}
          <section
            className="stage-layer"
            style={{
              opacity: galleryVis,
              transform: `scale(${0.96 + galleryVis * 0.04})`,
              pointerEvents: galleryVis > 0.2 ? 'auto' : 'none'
            }}
          >
            <PressClippingsStage lang={lang} />
          </section>

          {/* STAGE 5: MAYOR IN ACTION (VIDEO REEL) */}
          <section
            className="stage-layer"
            style={{
              opacity: reelVis,
              transform: `scale(${0.96 + reelVis * 0.04})`,
              pointerEvents: reelVis > 0.2 ? 'auto' : 'none'
            }}
          >
            <VideoReelStage lang={lang} />
          </section>

          {/* STAGE 5: CLOSING HERO & CONTACT */}
          <section
            className="stage-layer stage-closing"
            style={{
              opacity: Math.min(1, closingVis),
              transform: `scale(${0.94 + Math.min(1, closingVis) * 0.06})`,
              pointerEvents: closingVis > 0.2 ? 'auto' : 'none'
            }}
          >
            <div className="closing-giant-text" aria-hidden="true">RAMESH</div>
            <div className="closing-card">
              <img
                src="assets/images/mayor-closing.jpg"
                alt="Mayor Chitlur Ramesh Goud wearing YSRCP scarf"
                className="closing-photo"
              />
              <div className="closing-info">
                <span className="eyebrow">{t.oathBadge}</span>
                <blockquote className="closing-quote">{PROFILE.heroQuote[lang]}</blockquote>
                <p className="closing-oath">{PROFILE.oathQuote[lang]}</p>
                <div className="verified-bio">
                  <div>{PROFILE.parents[lang]}</div>
                  <div>{PROFILE.educationAffidavit[lang]}</div>
                  <div>{PROFILE.contact.office[lang]}</div>
                </div>
                <div className="contact-links">
                  <a href={PROFILE.contact.phoneHref} className="contact-chip">
                    📞 {PROFILE.contact.phone}
                  </a>
                  <a
                    href={PROFILE.contact.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-chip"
                  >
                    Instagram
                  </a>
                  <a
                    href={PROFILE.contact.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-chip"
                  >
                    Facebook
                  </a>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* 2D Lite Mode Fallback Content (visible only in 2D LITE mode) */}
      {isLiteMode && (
        <div className="lite-content">
          <div className="lite-grid">
            {PILLARS.map((p) => (
              <article key={p.id} className="glass-card">
                <div className="eyebrow">{p.code}</div>
                <h3>{p[lang].title}</h3>
                <p>{p[lang].sub}</p>
              </article>
            ))}
          </div>
          <div className="lite-grid">
            {TIMELINE.map((item) => (
              <article key={item.year} className="glass-card">
                <div className="eyebrow">{item.year}</div>
                <h3>{item[lang].title}</h3>
                <p>{item[lang].desc}</p>
              </article>
            ))}
          </div>
          <div className="lite-grid">
            {MANDATE_STATS.map((s) => (
              <article key={s.en.label} className="glass-card">
                <div className="eyebrow">{s.prefix || ''}{s.value.toLocaleString('en-IN')}</div>
                <h3>{s[lang].label}</h3>
                <p>{s[lang].sub}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Interactive 3D Panel Detail Modal */}
      {selectedPanel && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedPanel(null);
          }}
        >
          <button
            className="lightbox-close"
            type="button"
            aria-label="Close"
            onClick={() => setSelectedPanel(null)}
          >
            ✕
          </button>
          {selectedPanel.type === 'photo' ? (
            <>
              <img src={selectedPanel.data.img} alt={selectedPanel.data[lang].title} />
              <div className="lightbox-caption">
                <strong>{selectedPanel.data[lang].title}</strong> — {selectedPanel.data[lang].desc}
              </div>
            </>
          ) : (
            <div className="modal-card">
              <span className="eyebrow">
                {selectedPanel.data.year || selectedPanel.data.code || `${selectedPanel.data.prefix || ''}${selectedPanel.data.value?.toLocaleString('en-IN')}`}
              </span>
              <h3 className="serif-display" style={{ fontSize: '2.2rem', marginBottom: '0.6rem' }}>
                {selectedPanel.data[lang]?.title || selectedPanel.data[lang]?.label}
              </h3>
              <p style={{ color: '#b4c6e7' }}>
                {selectedPanel.data[lang]?.desc || selectedPanel.data[lang]?.sub}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Press & Broadcast Slide-Over Drawer */}
      {pressOpen && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPressOpen(false);
          }}
        >
          <aside className="drawer-panel">
            <div className="drawer-head">
              <h3>{t.pressHeading}</h3>
              <button type="button" className="hud-btn" onClick={() => setPressOpen(false)}>
                ✕
              </button>
            </div>
            <div className="drawer-list">
              {PRESS_CLIPPINGS.map((p) => (
                <article key={p.date + p.outlet} className="press-item">
                  <div className="press-meta">
                    <span>{p.outlet}</span>
                    <span>{p.date}</span>
                  </div>
                  <p>{p[lang].title} — {p[lang].body}</p>
                </article>
              ))}
            </div>

            <h3 style={{ marginTop: '1.8rem' }}>{t.broadcastHeading}</h3>
            <div className="drawer-list">
              {BROADCAST_CLIPS.map((b) => (
                <a
                  key={b.url}
                  className="broadcast-card"
                  href={b.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="press-meta">
                    <span>{b.outlet}</span>
                    <span>{b.date}</span>
                  </div>
                  <strong>{b[lang].title}</strong>
                  <p>{b[lang].desc}</p>
                  <span className="broadcast-watch">{t.watchYoutube}</span>
                </a>
              ))}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
