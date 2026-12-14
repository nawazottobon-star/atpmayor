import { useCallback, useEffect, useRef, useState } from 'react';
import {
  PROFILE,
  PILLARS,
  TIMELINE,
  MANDATE_STATS,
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
    nav: [
      { id: 'hero', label: 'HOME' },
      { id: 'universe', label: 'UNIVERSE' },
      { id: 'timeline', label: 'JOURNEY' },
      { id: 'archive', label: 'ARCHIVE' },
      { id: 'reel', label: 'REEL' },
      { id: 'connect', label: 'CONNECT' }
    ],
    universeTitleTop: 'THE PEOPLE’S',
    universeTitleBottom: 'UNIVERSE',
    oathBadge: 'OATH OF OFFICE • NOV 23, 2026',
    pressHeading: 'HEADLINE PRESS CLIPPINGS (OCT – DEC 2026)',
    broadcastHeading: 'BROADCAST CLIPS & OATH SPEECH',
    watchYoutube: 'WATCH ON YOUTUBE ↗'
  },
  te: {
    loaderSub: 'అనంతపురం మేయర్ పోర్టల్',
    hudRole: 'అనంతపురం మేయర్',
    nav: [
      { id: 'hero', label: 'హోమ్' },
      { id: 'universe', label: 'బాధ్యతలు' },
      { id: 'timeline', label: 'ప్రయాణం' },
      { id: 'archive', label: 'ఆర్కైవ్' },
      { id: 'reel', label: 'వీడియోలు' },
      { id: 'connect', label: 'సంప్రదించండి' }
    ],
    universeTitleTop: 'ప్రజా ఆశీర్వాద',
    universeTitleBottom: 'విశ్వం',
    oathBadge: 'ప్రమాణ స్వీకారం • నవంబర్ 23, 2026',
    pressHeading: 'ప్రధాన పత్రికా వార్తలు (అక్టోబర్ – డిసెంబర్ 2026)',
    broadcastHeading: 'ప్రసార వీడియోలు & ప్రమాణ స్వీకారం',
    watchYoutube: 'యూట్యూబ్‌లో చూడండి ↗'
  }
};

export default function App() {
  const [lang] = useState('en');
  const [loaded, setLoaded] = useState(false);
  const [activeId, setActiveId] = useState('hero');
  const [timelineVisible, setTimelineVisible] = useState(false);
  const [selectedPanel, setSelectedPanel] = useState(null);
  const [pressOpen, setPressOpen] = useState(false);

  const universeRef = useRef(null);

  const [isLiteMode, setIsLiteMode] = useState(() => {
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowCores =
      typeof navigator !== 'undefined' && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2;
    return Boolean(prefersReduced || lowCores);
  });

  const handleFallback = useCallback(() => setIsLiteMode(true), []);
  const handleSelectPanel = useCallback((panel) => setSelectedPanel(panel), []);

  useEffect(() => {
    document.documentElement.lang = lang === 'te' ? 'te' : 'en';
  }, [lang]);

  useEffect(() => {
    document.body.classList.toggle('fallback-2d', isLiteMode);
  }, [isLiteMode]);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 420);
    return () => clearTimeout(timer);
  }, []);

  // Observe natural vertical sections for active left nav & JourneyTimeline entrance
  useEffect(() => {
    const sections = document.querySelectorAll('.flow-section');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setActiveId(entry.target.id);
          if (entry.target.id === 'timeline') {
            setTimelineVisible(true);
          }
        });
      },
      { threshold: 0.25 }
    );
    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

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

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const t = UI[lang];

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

      {/* Fixed Minimal Top HUD */}
      <header className="hud-top">
        <button type="button" className="brand-lockup" onClick={() => scrollToSection('hero')}>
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

      {/* Left Chapter Nav */}
      <nav className="chapter-nav" aria-label="Section navigation">
        {t.nav.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`chapter-link ${activeId === item.id ? 'active' : ''}`}
            onClick={() => scrollToSection(item.id)}
          >
            <span className="tri">▶</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Continuous Vertical Document Flow */}
      <main className="page-flow">
        {/* SECTION 1: HERO */}
        <section id="hero" className="flow-section flow-hero">
          <AuraHero
            lang={lang}
            fullName={PROFILE.fullName[lang]}
            title={PROFILE.title[lang]}
            onEnter={() => scrollToSection('universe')}
          />
        </section>

        {/* SECTION 2: THE PEOPLE'S UNIVERSE (3D Walk-Through Corridor in normal flow) */}
        <section id="universe" ref={universeRef} className="flow-section flow-universe">
          <div className="universe-sticky-stage">
            <SceneCanvas
              isLiteMode={isLiteMode}
              onFallback={handleFallback}
              onSelectPanel={handleSelectPanel}
              sectionRef={universeRef}
            />

            <div className="stage-corner">
              <span className="eyebrow">02 / YSRCP BC CELL &amp; AMC</span>
              <h2 className="serif-display serif-line">
                {t.universeTitleTop} {t.universeTitleBottom}
              </h2>
            </div>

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
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: A JOURNEY THROUGH TIME */}
        <section id="timeline" className="flow-section flow-timeline">
          <JourneyTimeline visible={timelineVisible} lang={lang} />
        </section>

        {/* SECTION 4: PRESS & PAPER CLIPPINGS */}
        <section id="archive" className="flow-section flow-archive">
          <PressClippingsStage lang={lang} />
        </section>

        {/* SECTION 5: MAYOR IN ACTION (REEL) */}
        <section id="reel" className="flow-section flow-reel">
          <VideoReelStage lang={lang} />
        </section>

        {/* SECTION 6: CONNECT & CLOSING */}
        <section id="connect" className="flow-section flow-closing">
          <div className="closing-card">
            <img
              src="assets/images/mayor-closing.jpg"
              alt="Mayor Chitlur Ramesh Goud wearing YSRCP scarf"
              className="closing-photo"
              loading="lazy"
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
      </main>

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
                {selectedPanel.data.year ||
                  selectedPanel.data.code ||
                  `${selectedPanel.data.prefix || ''}${selectedPanel.data.value?.toLocaleString('en-IN')}`}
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
                  <p>
                    {p[lang].title} — {p[lang].body}
                  </p>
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
